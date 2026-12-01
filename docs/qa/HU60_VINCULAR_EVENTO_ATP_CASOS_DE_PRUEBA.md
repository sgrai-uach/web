# Informe y Matriz de Casos de Prueba (QA): HU-60 — Vincular y Desvincular Entidades a Evento ATP (Frontend Web)

> **Documento Oficial de Aseguramiento de Calidad (QA) — Frontend Web**  
> **Proyecto:** Sistema de Gestión de Recursos para Atención de Incidentes (SGRAI) — Dirección de Gestión de Riesgos de Desastres, Municipalidad de Valdivia.  
> **Módulo:** Eventos ATP / Centro de Mando / Asistencia Social (`sgrai-web` - `/gestion/admin/eventos-atp`, `/gestion/centro-incidentes`, `/gestion/asistente-social`).  
> **Historia de Usuario:** HU-60 — *"Como Encargado Quiero vincular y desvincular incidentes, eventos de prevención, operativos de recuperación y casos de asistencia social a una Alerta Temprana Preventiva (ATP) activa Para mantener una trazabilidad integral y clasificar todo el despliegue operativo y social desencadenado a partir de un mismo fenómeno o amenaza climática comunal."*  
> **Desarrollador Asignado:** Jonagu1  
> **Servicio Web Auditado:** `sgrai-web` (Next.js 16.3.4 App Router + React 19 + TypeScript + Vitest v3.2.7 + Testing Library + `openapi-fetch`).  
> **Rama Git Evaluada:** `feature/H60-vincular-evento-atp`  
> **Commits Evaluados (Conventional Commits):**  
> * `feat(eventos-atp): agregar catalogo, detalle y vinculacion de entidades (H60)`  
> * `docs(eventos-atp): documentar manual y casos de prueba de vinculacion (H60)`  
> * `merge: integrar develop en feature/H60-vincular-evento-atp`  
> * `fix(asistencia-social): propagar filtro eventoAtpId al servicio y al mock`  
> * `fix(eventos-atp): sincronizar vinculo ATP en modal social y drawer de incidente`  
> * `fix(eventos-atp): aplicar RBAC fail-closed y bloqueo de eventos no activos`  
> * `feat(eventos-atp): filtro ATP en misiones, prevencion y recuperacion con tiempo real`  
> * `test(eventos-atp): cubrir RBAC, bloqueo y filtros; limpiar act y casts`  
>  
> **Fecha de Auditoría Inicial QA:** 18 de Noviembre de 2026 23:40  
> **Fecha de Re-Test QA:** 01 de Diciembre de 2026 13:18  
> **Estado de Certificación:** 🔴 **RE-TEST PARCIAL / CAMBIOS SOLICITADOS EN CODE REVIEW (21/24 ÍTEMS APROBADOS O CORREGIDOS — 3 DEFECTOS ABIERTOS)**

---

## 1. Resumen Ejecutivo de Auditoría QA y Re-Test

Durante el ciclo de **Re-Test de Aseguramiento de Calidad** ejecutado el `01/12/2026 13:18` sobre la rama `feature/H60-vincular-evento-atp` de `sgrai-web`, se verificaron las correcciones aplicadas tras el primer Code Review y se amplió la evaluación a los nuevos componentes incorporados en los módulos de Prevención, Recuperación y Misiones (**24 casos evaluados**: `5` defectos de auditoría + `19` casos funcionales, contractuales, RBAC y de regresión).

Los defectos **`BUG-H60-WEB-01`** (Crítica) y **`BUG-H60-WEB-02`** (Alta) quedaron **subsanados y verificados (`CORREGIDO`)**. Asimismo, se validó la incorporación de bloqueos de botón sobre Eventos ATP no activos en el detalle en lote, la política *Fail-Closed* en `usePuedeVincularEventoAtp`, el filtro `eventoAtpId` en `MisionesFiltros`/`useMisiones`, los paneles `VinculoEventoAtpPanel` en los drawers de Prevención y Recuperación, la eliminación de casteos `as never` en servicios productivos, la limpieza de warnings `act(...)` en `KanbanFiltros.test.tsx`, `npm run lint` con `0` advertencias, `npx tsc --noEmit` sin errores y `npm run build` compilando `51/51` rutas.

No obstante, persisten hallazgos funcionales, de sincronización en tiempo real, de control *Fail-Closed* en páginas administrativas, de limpieza en consola de pruebas y de sincronización con el avance más reciente de `origin/develop` (`BUG-H60-WEB-03`, `BUG-H60-WEB-04` y `BUG-H60-WEB-05`), por lo que la certificación permanece observada (**`21/24` aprobados o corregidos — `87.5%`**) hasta completar las correcciones restantes.

| Métrica de Calidad | Auditoría Inicial (`18/11/2026 23:40`) | Re-Test (`01/12/2026 13:18`) | Observaciones de Re-Test |
|---|:---:|:---:|---|
| **Total de Ítems Evaluados en Matriz** | **20** | **24** | 5 Defectos de Auditoría + 19 Casos Funcionales/Técnicos |
| **Ítems Aprobados / Corregidos** | **15** | **21** (`19` Aprobados + `2` Corregidos) | Subsanados `BUG-H60-WEB-01` y `BUG-H60-WEB-02`; 4 nuevos casos aprobados (`CP-H60-WEB-16` a `19`) |
| **Defectos Abiertos (`ABIERTO`)** | **5** | **3** | Permanecen abiertos `BUG-H60-WEB-03` (Alta), `BUG-H60-WEB-04` (Alta) y `BUG-H60-WEB-05` (Media) |
| **Casos Bloqueados (`BLOQUEADO`)** | **0** | **0** | Sin bloqueos técnicos de verificación |
| **Tasa de Aprobación (% Pass)** | **75.0%** | **87.5%** | Requiere cierre de los 3 defectos restantes para alcanzar 100% |
| **Suites Específicas HU-60 (Vitest)** | 🟢 **33/33** (`5` archivos) | 🟢 **51/51** (`9` archivos, `2.06s`) | `0` warnings `act(...)` en las 9 suites HU-60; `8` nuevos warnings `act(...)` detectados en `EventosPrevencionFiltros.test.tsx` (`6`) y `OperativosRecuperacionFiltros.test.tsx` (`2`) |
| **Suite Completa del Repositorio Web** | 🟢 **820/820** (`129` archivos) | 🟢 **1190/1190** (`164` archivos, `28.76s`) | Ejecución íntegra sin fallos ni regresiones |
| **Análisis Estático (`npm run lint`)** | 🟡 **0 errores / 11 warnings** | 🟢 **0 errores / 0 warnings** | Limpieza total tanto en archivos HU-60 como en el repositorio completo |
| **Chequeo de Tipos (`npx tsc --noEmit`)** | 🟢 **0 errores** | 🟢 **0 errores** | Sin casteos `as never` en servicios productivos; `.next/types` regenerado |
| **Compilación de Producción (`npm run build`)** | 🟢 **Exitosa** | 🟢 **Exitosa (`51/51` rutas)** | Next.js 16.3.4 (webpack) compila rutas `/admin/eventos-atp*` y `/gestion/admin/eventos-atp*` |
| **Sincronización con `origin/develop`** | 🔴 **Desfasada (`5` conflictos)** | 🟡 **Merge previo aplicado; nueva divergencia** | Rama integró `develop` (`aa38321`), pero `origin/develop` avanzó (`H68`) generando 2 conflictos en `useEncargadoKanbanSocket.ts` y `usePrevencionSocket.ts` |

---

## 2. Registro Técnico de Defectos Detectados en Auditoría y Seguimiento de Re-Test

| ID Defecto | Título y Descripción Técnica del Defecto / Hallazgo en Re-Test | Severidad | Archivo(s) Afectado(s) | Fecha Hallazgo | Estado | Fecha Re-Test | Solución / Commit |
|---|---|:---:|---|:---:|:---:|:---:|---|
| `BUG-H60-WEB-01` | **Filtro `eventoAtpId` inoperante en Asistencia Social:** `useEventosAsistenciaSocial` omitía `eventoAtpId` en la desestructuración, llamada y dependencias de `fetchData`, y `filtrarEventosMock` tampoco filtraba por dicho criterio. **Validación Re-Test (`01/12/2026`):** Corregido. El hook desestructura, envía y observa `eventoAtpId`, `asistenciaSocialService` aplica el query param y el filtro mock en memoria, y existen pruebas dedicadas en `useEventosAsistenciaSocial.test.ts` (`3/3`) y `AsistenciaSocialFiltros.test.tsx` (`2/2`). | Crítica | `src/hooks/useEventosAsistenciaSocial.ts`, `src/services/asistenciaSocialService.ts`, `src/hooks/__tests__/useEventosAsistenciaSocial.test.ts`, `src/components/asistencia-social/__tests__/AsistenciaSocialFiltros.test.tsx` | 18/11/2026 23:40 | `CORREGIDO` | 01/12/2026 13:18 | `fix(asistencia-social): propagar filtro eventoAtpId al servicio y al mock` |
| `BUG-H60-WEB-02` | **Desincronización de estado tras vincular/desvincular en `EventoAsistenciaSocialDetalleModal` e `IncidenteDetalleDrawer`:** El modal social no propagaba cambios hacia la tabla ni actualizaba el estado local, y el drawer de incidente no recargaba el Kanban ni resolvía el código `ATP-YYYY-####`. **Validación Re-Test (`01/12/2026`):** Corregido. `EventoAsistenciaSocialDetalleModal` mantiene `eventoAtpIdActual` y propaga `onEventoAtpCambiado` hacia `AsistenciaSocialTabla` y `AsistenciaSocialClient.recargar()`; `VinculoEventoAtpPanel` resuelve `codigoResuelto` vía `obtenerEventoAtp` y dispara `toast?.showSuccess`; `IncidenteDetalleDrawer` invoca `onEventoAtpCambiado` hacia `KanbanBoard` (`recargar()` + `refrescarKpis()`). | Alta | `src/components/asistencia-social/EventoAsistenciaSocialDetalleModal.tsx`, `src/components/asistencia-social/AsistenciaSocialTabla.tsx`, `src/components/asistencia-social/AsistenciaSocialClient.tsx`, `src/components/eventos-atp/VinculoEventoAtpPanel.tsx`, `src/components/mando/IncidenteDetalleDrawer.tsx`, `src/components/mando/KanbanBoard.tsx` | 18/11/2026 23:40 | `CORREGIDO` | 01/12/2026 13:18 | `fix(eventos-atp): sincronizar vinculo ATP en modal social y drawer de incidente` |
| `BUG-H60-WEB-03` | **Brecha *Fail-Closed* residual en páginas `/admin/eventos-atp` durante carga de sesión:** Aunque se implementó el bloqueo del botón `"Vincular seleccionados"` en `FINALIZADO`/`CANCELADO`, la política *Fail-Closed* en `usePuedeVincularEventoAtp` (con `AuthContext`), la inclusión de `eventos_atp:vincular` en `SimulatedSessionContext.obtenerPermisosFallback` y la guarda de `+ Nuevo Evento ATP`, tanto `eventos-atp/page.tsx` (líneas 41-46) como `[id]/page.tsx` (líneas 79-84) mantienen `puedeVer = puedeVincular \|\| puedeCrear \|\| usuarioActivo.rol === 'Administrador' \|\| Boolean(usuarioActivo.esAdmin) \|\| usuarioActivo.id === DEFAULT_ADMIN_USER_ID`. Mientras `!isMounted` o `auth.cargando` es `true` en sesión real, `SimulatedSessionContext` expone temporalmente a `DEFAULT_ADMIN_USER_ID` (`Administrador`), haciendo que `puedeVer` evalúe `true` en el primer render y dispare `cargar()` incluso para usuarios sin permisos (`Informante`/`Call Center`). Además, en `[id]/page.tsx` `!puedeVer` muestra un `<InlineNotice>` en lugar de `<CommonAccesoDenegadoState>`, y ante error `403`/`404` renderiza la botonera y las 4 secciones vacías. | Alta | `src/app/(admin)/admin/eventos-atp/page.tsx`, `src/app/(admin)/admin/eventos-atp/[id]/page.tsx`, `src/hooks/usePuedeVincularEventoAtp.ts` | 18/11/2026 23:40 | `ABIERTO` | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H60-WEB-04` | **Brechas pendientes en tiempo real `evento_atp:vinculado` (CA-7) y sincronización/chips en Prevención y Recuperación (CA-1 / CA-5 / CA-6):** Se agregaron filtros en Misiones, Prevención y Recuperación, `VinculoEventoAtpPanel` en sus drawers y listeners en `useEncargadoKanbanSocket`, `usePrevencionSocket`, `useRecuperacionSocket` y `useEventosAsistenciaSocial`, además de recarga en `handleIncidenteCreado`. Sin embargo, en Re-Test se constató: **(1)** `useEventosAsistenciaSocial.ts` (líneas 117-148) se suscribe a `evento_atp:vinculado` sin unirse a ninguna de las salas emitidas por `sgrai-api` (`encargado`, `sala:encargados`, `supervisor`, `mapa`), por lo que no recibirá el evento al abrir `/gestion/asistente-social` directamente. **(2)** `[id]/page.tsx` (`DetalleEventoAtpPage`), `useMisiones.ts` (`MisionesModal`) y `OperativoRecuperacionDrawer.tsx` no escuchan `evento_atp:vinculado`. **(3)** En `EventoPrevencionDrawer.tsx` + `useEventosPrevencion.ts` (líneas 106-110), al desvincular o reasignar desde el drawer mientras hay filtro `eventoAtpId` activo, `recargar()` excluye el registro de `respuesta.data` y `actualizado \|\| prev` retiene el `eventoAtpId` obsoleto dentro del drawer abierto. **(4)** `EventosPrevencionFiltros.tsx` (líneas 167-227) no renderiza chip removible para `eventoAtpId` (dejando `"Filtros activos:"` vacío si es el único filtro), `EventosPrevencionView.tsx` no sincroniza `eventoAtpId` en URL, `OperativosRecuperacionView.tsx` (líneas 100-107) omite `filtros.eventoAtpId` en `hayFiltrosActivos` (ocultando `"Limpiar filtros"` en `EmptyState` cuando no hay resultados) y `OperativosRecuperacionFiltros.tsx` (línea 99) exhibe el UUID crudo en el chip. | Alta | `src/hooks/useEventosAsistenciaSocial.ts`, `src/app/(admin)/admin/eventos-atp/[id]/page.tsx`, `src/hooks/useMisiones.ts`, `src/components/mando/recuperacion/OperativoRecuperacionDrawer.tsx`, `src/components/mando/prevencion/EventoPrevencionDrawer.tsx`, `src/hooks/useEventosPrevencion.ts`, `src/components/mando/prevencion/EventosPrevencionFiltros.tsx`, `src/components/mando/prevencion/EventosPrevencionView.tsx`, `src/components/mando/recuperacion/OperativosRecuperacionView.tsx`, `src/components/mando/recuperacion/OperativosRecuperacionFiltros.tsx` | 18/11/2026 23:40 | `ABIERTO` | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H60-WEB-05` | **Warnings `act(...)` reintroducidos por `SelectorEventoAtp`, brechas de cobertura automatizada, actualización de manual y conflicto latente con `origin/develop`:** Se resolvió el cumplimiento de `GEMINI.md` §3 (`<Heading>`, `<Input>`, `<Button>`, `useToast`), se eliminaron todos los `as never` productivos y se limpió `KanbanFiltros.test.tsx`. No obstante, persisten: **(1)** Al integrar `SelectorEventoAtp` en los filtros de Prevención y Recuperación, aparecieron **8 nuevos warnings** `An update to SelectorEventoAtp inside a test was not wrapped in act(...)` en `EventosPrevencionFiltros.test.tsx` (`6`) y `OperativosRecuperacionFiltros.test.tsx` (`2`). **(2)** Faltan pruebas unitarias/integración para `VinculoEventoAtpPanel` dentro de los drawers/modales (`IncidenteDetalleDrawer`, `EventoAsistenciaSocialDetalleModal`, `EventoPrevencionDrawer`, `OperativoRecuperacionDrawer`), selección/envío en lote en `[id]/page.test.tsx`, filtros `eventoAtpId` en Misiones/Prevención/Recuperación y recepción de `evento_atp:vinculado` en los hooks de socket. **(3)** `docs/manuals/H60-vincular-evento-atp.md` aún no documenta la vinculación en drawers de Prevención/Recuperación ni los filtros en Misiones, Prevención y Recuperación. **(4)** Tras el avance de `origin/develop` (PR #56 H68), existen 2 conflictos latentes en `useEncargadoKanbanSocket.ts` y `usePrevencionSocket.ts`. | Media | `src/components/mando/prevencion/__tests__/EventosPrevencionFiltros.test.tsx`, `src/components/mando/recuperacion/__tests__/OperativosRecuperacionFiltros.test.tsx`, `src/app/(admin)/admin/eventos-atp/[id]/__tests__/page.test.tsx`, `docs/manuals/H60-vincular-evento-atp.md`, `src/hooks/useEncargadoKanbanSocket.ts`, `src/hooks/usePrevencionSocket.ts` | 18/11/2026 23:40 | `ABIERTO` | (Pendiente) | Pendiente (Rechazado en Code Review) |

---

## 3. Matriz Consolidada de Casos de Prueba (13 Columnas)

| ID Caso | Título del Caso de Prueba | Tipo de Prueba | Nivel | Prioridad | Precondición | Datos de Prueba (Payload / Headers / Query) | Resultado Esperado | Resultado Obtenido | Estado | Fecha / Hora Ejecución | Fecha / Hora Re-Test | Solución / Commit |
|---|---|---|---|---|---|---|---|---|:---:|:---:|:---:|---|
| **BUG-H60-WEB-01** | Filtro `eventoAtpId` en listado de Asistencia Social (`useEventosAsistenciaSocial` y `filtrarEventosMock`) | Funcional / Integración (CA-6) | Hook / Servicio | Crítica | Bandeja de Asistencia Social cargada con filtro `eventoAtpId` seleccionado en `AsistenciaSocialFiltros`. | `filtros = { pagina: 1, limite: 10, estado: 'PENDIENTE', eventoAtpId: '50000000-0000-4000-8000-000000000001' }` | `useEventosAsistenciaSocial` incluye `eventoAtpId` en `fetchData`, reacciona a su cambio y `filtrarEventosMock` filtra por `eventoAtpId`. | Verificado en Re-Test: hook desestructura, envía y observa `eventoAtpId`; `asistenciaSocialService` aplica query param y `filtrarEventosMock`; `useEventosAsistenciaSocial.test.ts` (`3/3`) y `AsistenciaSocialFiltros.test.tsx` (`2/2`) aprueban. | CORREGIDO | 18/11/2026 23:40 | 01/12/2026 13:18 | fix(asistencia-social): propagar filtro eventoAtpId al servicio y al mock |
| **BUG-H60-WEB-02** | Sincronización de estado tras vincular o desvincular en `EventoAsistenciaSocialDetalleModal` e `IncidenteDetalleDrawer` | Funcional / Reactividad (CA-1 / CA-5) | Componente / Vista | Alta | Ficha de asistencia social abierta en `EventoAsistenciaSocialDetalleModal` o incidente abierto en `IncidenteDetalleDrawer` con Kanban filtrado por `eventoAtpId`. | `VinculoEventoAtpPanel` dentro de `EventoAsistenciaSocialDetalleModal` e `IncidenteDetalleDrawer` tras `POST`/`DELETE /api/eventos-atp/{id}/vinculos` | El modal/drawer actualiza `eventoAtpId` y muestra código `ATP-YYYY-####`, habilita/oculta botón `Desvincular` y refresca la tabla o Kanban filtrado. | Verificado en Re-Test: `EventoAsistenciaSocialDetalleModal` mantiene `eventoAtpIdActual` y propaga `onEventoAtpCambiado` a tabla/cliente; `VinculoEventoAtpPanel` resuelve `ATP-YYYY-####` y muestra toast; `IncidenteDetalleDrawer` recarga `KanbanBoard` y KPIs. | CORREGIDO | 18/11/2026 23:40 | 01/12/2026 13:18 | fix(eventos-atp): sincronizar vinculo ATP en modal social y drawer de incidente |
| **BUG-H60-WEB-03** | Bloqueo preventivo para Eventos ATP `FINALIZADO`/`CANCELADO` en `[id]/page.tsx`, RBAC *Fail-Closed* y permisos en catálogo/detalle | Seguridad RBAC / Regla de Negocio (CA-2 / CA-8) | Página / Hook | Alta | Vista `/admin/eventos-atp/[id]` abierta con Evento ATP en estado `FINALIZADO`, o `usePuedeVincularEventoAtp` fuera de proveedores, o acceso con sesión real en carga inicial. | Evento ATP `FINALIZADO`; `usePuedeVincularEventoAtp()` sin contexto; sesión real `auth.cargando=true` con `SimulatedSessionContext` por defecto | Botón `Vincular seleccionados` deshabilitado en eventos no activos, `usePuedeVincularEventoAtp` retorna `false` sin contexto (*Fail-Closed*) y no se ejecutan fetches antes de resolver la sesión real. | Parcialmente subsanado: botón bloqueado en `FINALIZADO`, `usePuedeVincularEventoAtp` *Fail-Closed* y fallback de permisos corregidos; persiste evaluación directa de `DEFAULT_ADMIN_USER_ID` en `puedeVer` de `page.tsx` y `[id]/page.tsx` que dispara `cargar()` durante `auth.cargando`, además de botonera/secciones vacías ante error en `[id]/page.tsx`. | ABIERTO | 18/11/2026 23:40 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **BUG-H60-WEB-04** | Suscripción WebSocket `evento_atp:vinculado` (CA-7) y cobertura CA-1 / CA-6 en Prevención, Recuperación y Misiones | Tiempo Real / Cobertura Funcional (CA-1 / CA-6 / CA-7) | Hook / Módulo | Alta | Cliente conectado a Socket.io en salas `encargado`, `supervisor` y `mapa`, y operación de detalle/listado de prevención, recuperación, asistencia social y misiones. | Evento Socket `evento_atp:vinculado`; desvinculación en `EventoPrevencionDrawer` con filtro `eventoAtpId`; filtros en Prevención/Recuperación/Misiones | Todas las vistas reciben `evento_atp:vinculado` en sus salas, los drawers reflejan cambios incluso filtrados y todos los listados muestran chips/estados coherentes. | Parcialmente implementado: faltan salas en `useEventosAsistenciaSocial`, listener en `[id]/page.tsx`, `useMisiones` y `OperativoRecuperacionDrawer`; `EventoPrevencionDrawer` conserva `eventoAtpId` obsoleto tras desvincular bajo filtro; falta chip ATP en `EventosPrevencionFiltros` y `eventoAtpId` en `OperativosRecuperacionView.hayFiltrosActivos`. | ABIERTO | 18/11/2026 23:40 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **BUG-H60-WEB-05** | Estándares visuales (`GEMINI.md`), eliminación de `as never`, limpieza de warnings `act(...)`, tests faltantes, manual e integración con `develop` | Calidad / Estándares / CI | UI / Servicio / Tests | Media | Auditoría de componentes UI, servicios `openapi-fetch`, consola Vitest, manual H60 y árbol Git frente a `origin/develop`. | `EventosPrevencionFiltros.test.tsx`, `OperativosRecuperacionFiltros.test.tsx`, `[id]/page.test.tsx`, `docs/manuals/H60-vincular-evento-atp.md`, `git merge-tree` | `0` warnings `act(...)`; cobertura de drawers/filtros/socket/lote; manual actualizado; rama alineada a `origin/develop` sin conflictos. | UI `GEMINI.md` §3, `as never` y `KanbanFiltros.test.tsx` corregidos; persisten 8 warnings `act(...)` por `SelectorEventoAtp` en Prevención/Recuperación, brechas de tests de integración/drawers/socket, manual desactualizado frente a `60e2f10` y 2 conflictos con avance `H68` en `origin/develop`. | ABIERTO | 18/11/2026 23:40 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **CP-H60-WEB-01** | Carga exclusiva de Eventos ATP en estado `ACTIVO` en `SelectorEventoAtp` | Funcional (CA-2) | Componente | Crítica | Componente `SelectorEventoAtp` montado en formulario o panel de vinculación. | `GET /api/eventos-atp?estado=ACTIVO&limit=100` | El selector solicita únicamente eventos con `estado: 'ACTIVO'` y `limit: 100`, desplegando opciones `CODIGO · NOMBRE`. | `listarEventosAtp` invocado con `{ estado: 'ACTIVO', limit: 100 }` y opciones renderizadas correctamente en `SelectorEventoAtp.test.tsx` (`4/4`). | APROBADO | 18/11/2026 23:40 | 01/12/2026 13:18 | feat(eventos-atp): agregar catalogo, detalle y vinculacion de entidades (H60) |
| **CP-H60-WEB-02** | Selección de Evento ATP y emisión de `null` al elegir la opción vacía en `SelectorEventoAtp` | Funcional (CA-1 / CA-5) | Componente | Alta | `SelectorEventoAtp` con eventos activos cargados y `permitirVacio=true`. | `fireEvent.change` con `50000000-0000-4000-8000-000000000002` y luego `''` | Al seleccionar un evento emite su UUID; al elegir `"Sin Evento ATP vinculado"` emite `null`. | `onChange` recibe el UUID seleccionado y posteriormente `null` según `SelectorEventoAtp.test.tsx`. | APROBADO | 18/11/2026 23:40 | 01/12/2026 13:18 | feat(eventos-atp): agregar catalogo, detalle y vinculacion de entidades (H60) |
| **CP-H60-WEB-03** | Visualización de texto de ayuda y atributos de accesibilidad ante error en `SelectorEventoAtp` | Validación / A11y | Componente | Media | `SelectorEventoAtp` montado con prop `error` o sin error. | `error="Debe seleccionar un Evento ATP."` | Muestra mensaje de error y marca `aria-invalid="true"`; sin error muestra ayuda `"Solo se muestran Eventos ATP en estado ACTIVO."`. | Renderiza `aria-invalid="true"` y textos esperados en `SelectorEventoAtp.test.tsx`. | APROBADO | 18/11/2026 23:40 | 01/12/2026 13:18 | feat(eventos-atp): agregar catalogo, detalle y vinculacion de entidades (H60) |
| **CP-H60-WEB-04** | Vinculación individual de incidente desde `VinculoEventoAtpPanel` (`POST /api/eventos-atp/{id}/vinculos`) | Funcional / Integración (CA-1 / CA-4) | Componente / Servicio | Crítica | Usuario con permiso `eventos_atp:vincular` en `VinculoEventoAtpPanel` para `tipoEntidad="INCIDENTE"`. | `POST /api/eventos-atp/50000000-0000-4000-8000-000000000001/vinculos` body `{ incidenteIds: ['a0000000-0000-4000-8000-000000000001'] }` | Envía `incidenteIds`, invoca `onCambio(eventoAtpId)` y despliega aviso de éxito. | `vincularEntidadesEventoAtp` invocado con payload exacto, `onCambio` ejecutado y `InlineNotice` de éxito visible (`VinculoEventoAtpPanel.test.tsx` `4/4`). | APROBADO | 18/11/2026 23:40 | 01/12/2026 13:18 | feat(eventos-atp): agregar catalogo, detalle y vinculacion de entidades (H60) |
| **CP-H60-WEB-05** | Desvinculación individual sin eliminar la entidad en `VinculoEventoAtpPanel` (`DELETE /api/eventos-atp/{id}/vinculos`) | Funcional / Integración (CA-5) | Componente / Servicio | Crítica | Entidad previamente vinculada (`eventoAtpId` no nulo) en `VinculoEventoAtpPanel`. | `DELETE /api/eventos-atp/50000000-0000-4000-8000-000000000001/vinculos` body `{ eventoPrevencionIds: ['a0000000-0000-4000-8000-000000000001'] }` | Envía `DELETE` con los IDs a desvincular sin borrar la entidad y ejecuta `onCambio(null)`. | `desvincularEntidadesEventoAtp` ejecutado con `{ eventoPrevencionIds: [entidadId] }` y `onCambio(null)` confirmado. | APROBADO | 18/11/2026 23:40 | 01/12/2026 13:18 | feat(eventos-atp): agregar catalogo, detalle y vinculacion de entidades (H60) |
| **CP-H60-WEB-06** | Manejo de rechazo HTTP `409 Conflict` cuando el Evento ATP no está `ACTIVO` en servicio y panel | Regla de Negocio / Errores | Servicio / Componente | Crítica | Petición de vinculación hacia un Evento ATP en estado `FINALIZADO` o `CANCELADO`. | `POST /api/eventos-atp/{id}/vinculos` -> `409 Conflict` `{ message: 'El Evento ATP no está ACTIVO.' }` | `eventosAtpService` lanza `EventoAtpServiceError` con `statusCode: 409` y `VinculoEventoAtpPanel` despliega el mensaje al usuario. | Error `409` encapsulado en `EventoAtpServiceError` (`eventosAtpService.test.ts` `16/16`) y renderizado en `InlineNotice` de error en Vitest. | APROBADO | 18/11/2026 23:40 | 01/12/2026 13:18 | feat(eventos-atp): agregar catalogo, detalle y vinculacion de entidades (H60) |
| **CP-H60-WEB-07** | Modo solo lectura en `VinculoEventoAtpPanel` cuando `usePuedeVincularEventoAtp` retorna `false` | Seguridad RBAC (CA-8) | Componente | Alta | Usuario autenticado sin permiso `eventos_atp:vincular` dentro de `SimulatedSessionProvider`. | `usePuedeVincularEventoAtp` mockeado a `false`; `eventoAtpCodigo="ATP-2026-0001"` | Oculta el selector y los botones `Vincular` / `Desvincular`, mostrando solo el estado informativo del vínculo. | Botones ausentes en el DOM y texto `"Vinculado al Evento ATP ATP-2026-0001."` renderizado. | APROBADO | 18/11/2026 23:40 | 01/12/2026 13:18 | feat(eventos-atp): agregar catalogo, detalle y vinculacion de entidades (H60) |
| **CP-H60-WEB-08** | Renderizado del catálogo `/admin/eventos-atp` (`/gestion/admin/eventos-atp`), estado vacío y manejo de `403` | Funcional / RBAC | Página | Alta | Acceso al catálogo de Eventos ATP por usuario autorizado o rechazo `403` de API. | `GET /api/eventos-atp?page=1&limit=10&estado=ACTIVO` -> `200 OK` / `[]` / `403 Forbidden` | Muestra tabla con código, nombre, amenaza, alerta, estado, `totalVinculados` y enlace a detalle; muestra aviso vacío o error `403`. | Verificado en `EventosAtpPage.test.tsx` (`3/3` tests aprobados) y rutas compiladas en `npm run build`. | APROBADO | 18/11/2026 23:40 | 01/12/2026 13:18 | feat(eventos-atp): agregar catalogo, detalle y vinculacion de entidades (H60) |
| **CP-H60-WEB-09** | Selección opcional de Evento ATP al crear evento de prevención en `ModalCrearEventoPrevencion` | Funcional / Integración (CA-1) | Componente / Servicio | Alta | Modal `ModalCrearEventoPrevencion` abierto con formulario válido. | `POST /api/eventos-atp/prevencion` body incluyendo `eventoAtpId` seleccionado o `null` | El formulario incorpora `SelectorEventoAtp` y envía `eventoAtpId` en `crearEventoPrevencion`. | Integración verificada en `ModalCrearEventoPrevencion.tsx` y `prevencionService.test.ts` (`12/12` tests aprobados). | APROBADO | 18/11/2026 23:40 | 01/12/2026 13:18 | feat(eventos-atp): agregar catalogo, detalle y vinculacion de entidades (H60) |
| **CP-H60-WEB-10** | Selección opcional de Evento ATP al crear operativo de recuperación en `ModalCrearEventoRecuperacion` | Funcional / Integración (CA-1) | Componente / Servicio | Alta | Modal `ModalCrearEventoRecuperacion` abierto con formulario válido. | `POST /api/eventos-atp/recuperacion` body incluyendo `eventoAtpId` seleccionado o `null` | El formulario incorpora `SelectorEventoAtp` y envía `eventoAtpId` en `crearEventoRecuperacion`. | Integración verificada en `ModalCrearEventoRecuperacion.tsx` y `recuperacionService.test.ts`. | APROBADO | 18/11/2026 23:40 | 01/12/2026 13:18 | feat(eventos-atp): agregar catalogo, detalle y vinculacion de entidades (H60) |
| **CP-H60-WEB-11** | Filtro rápido `eventoAtpId` en `KanbanFiltros` y propagación en `useIncidentesKanban` hacia `GET /api/incidentes` | Funcional (CA-6) | Componente / Hook | Crítica | Tablero Kanban montado con Eventos ATP activos disponibles. | `filtros.eventoAtpId = '50000000-0000-4000-8000-000000000001'` -> `GET /api/incidentes?eventoAtpId=...` | `KanbanFiltros` emite `eventoAtpId`, muestra chip removible y `useIncidentesKanban` envía `eventoAtpId` en carga y `cargarMas`. | Verificado en `KanbanFiltros.test.tsx` (`10/10` sin warnings `act`) y propagación confirmada en `useIncidentesKanban.ts`. | APROBADO | 18/11/2026 23:40 | 01/12/2026 13:18 | feat(eventos-atp): agregar catalogo, detalle y vinculacion de entidades (H60) |
| **CP-H60-WEB-12** | Sincronización de contrato OpenAPI en `api-generated.d.ts` y tipos derivados en `eventoAtp.ts` | Contrato OpenAPI | Tipos / Arquitectura | Crítica | Comparación entre `src/types/api-generated.d.ts`, `src/types/eventoAtp.ts` y `sgrai-api`. | Rutas `/api/eventos-atp`, `/api/eventos-atp/{id}`, `/api/eventos-atp/{id}/vinculos`, `/api/incidentes`, `/api/misiones`, `/prevencion`, `/recuperacion`, `/asistencia-social` | Todos los endpoints, enums de estado (`ACTIVO`, `FINALIZADO`, `CANCELADO`) y campos `eventoAtpId` coinciden con `sgrai-api`. | Esquemas y endpoints alineados con `sgrai-api` tras regenerar OpenAPI; `npx tsc --noEmit` finaliza con `0` errores. | APROBADO | 18/11/2026 23:40 | 01/12/2026 13:18 | merge: integrar develop en feature/H60-vincular-evento-atp |
| **CP-H60-WEB-13** | Entradas de navegación y tarjeta institucional del módulo Eventos ATP en barra lateral y panel de gestión | Navegación / RBAC | Layout / UI | Media | Usuario con permiso `eventos_atp:vincular` o `eventos_atp:crear`. | Inspección de `src/components/layout/navItems.ts` y `src/components/gestion/GestionModulosGrid.tsx` | Ítem y tarjeta `Eventos ATP` apuntan a `/gestion/admin/eventos-atp` con ícono `Siren` (`lucide-react`) y permisos declarados. | Navegación y tarjeta configuradas con permisos y acción secundaria `+ Nuevo Evento ATP` condicionada a `eventos_atp:crear`. | APROBADO | 18/11/2026 23:40 | 01/12/2026 13:18 | feat(eventos-atp): agregar catalogo, detalle y vinculacion de entidades (H60) |
| **CP-H60-WEB-14** | Ejecución completa de la suite Vitest del repositorio, linter y compilación de producción Next.js | Regresión / Build | Suite Global / CI | Crítica | Repositorio limpio en rama `feature/H60-vincular-evento-atp`. | `npx vitest run && npm run lint && npx tsc --noEmit && npm run build` | `100%` de tests existentes y nuevos aprobados sin errores de lint, tipos ni build. | `164/164` archivos y `1190/1190` tests aprobados (`28.76s`); `npm run lint` (`0` problemas); `tsc --noEmit` (`0` errores); `npm run build` exitoso (`51/51` rutas). | APROBADO | 18/11/2026 23:40 | 01/12/2026 13:18 | test(eventos-atp): cubrir RBAC, bloqueo y filtros; limpiar act y casts |
| **CP-H60-WEB-15** | Documentación funcional base para H60 en `docs/manuals/H60-vincular-evento-atp.md` | Documentación | Repositorio | Media | Revisión de `docs/manuals/H60-vincular-evento-atp.md` conforme a `GEMINI.md` §7. | Inspección de estructura, roles, rutas, reglas de negocio y errores documentados | Manual base presente en `/docs/manuals/` cubriendo flujo, RBAC, reglas y errores esperables. | Documento presente con 124 líneas describiendo roles, rutas, vinculación individual/lote, filtros base y códigos HTTP (pendiente ampliar con Prevención/Recuperación/Misiones en `BUG-H60-WEB-05`). | APROBADO | 18/11/2026 23:40 | - | docs(eventos-atp): documentar manual y casos de prueba de vinculacion (H60) |
| **CP-H60-WEB-16** | Bloqueo preventivo de botón `"Vincular seleccionados"` en `[id]/page.tsx` para Eventos ATP `FINALIZADO` / `CANCELADO` | Regla de Negocio (CA-2 / CA-3) | Página | Crítica | Detalle `/admin/eventos-atp/{id}` cargado con Evento ATP en estado `FINALIZADO`. | `obtenerEventoAtp` retorna `estado: 'FINALIZADO'` en `DetalleEventoAtpPage` | Muestra `InlineNotice` de advertencia y deshabilita `"Vincular seleccionados"`, manteniendo operativo `"Desvincular seleccionados"`. | Verificado en `src/app/(admin)/admin/eventos-atp/[id]/__tests__/page.test.tsx` (`2/2` tests aprobados). | APROBADO | 01/12/2026 13:18 | - | fix(eventos-atp): aplicar RBAC fail-closed y bloqueo de eventos no activos |
| **CP-H60-WEB-17** | Política *Fail-Closed* e integración `AuthContext` + `SimulatedSessionContext` en `usePuedeVincularEventoAtp` | Seguridad RBAC (CA-8) | Hook | Crítica | Evaluación de `usePuedeVincularEventoAtp` sin proveedores, en carga (`isMounted=false`/`cargando=true`) y con sesión real o simulada. | Tests unitarios en `usePuedeVincularEventoAtp.test.tsx` (7 escenarios) | Retorna `false` fuera de proveedores y durante carga; retorna `true` solo para `ADMIN` o permiso `eventos_atp:vincular` resuelto. | `7/7` escenarios aprobados en `src/hooks/__tests__/usePuedeVincularEventoAtp.test.tsx`. | APROBADO | 01/12/2026 13:18 | - | fix(eventos-atp): aplicar RBAC fail-closed y bloqueo de eventos no activos |
| **CP-H60-WEB-18** | Filtro por `eventoAtpId` en `MisionesFiltros`, `useMisiones` y `misionesService` (`GET /api/misiones`) | Funcional (CA-6) | Componente / Servicio | Alta | Listado de Misiones abierto en `MisionesModal` con Eventos ATP activos disponibles. | `filtros.eventoAtpId` en `MisionesFiltros.tsx`, `useMisiones.ts` y `misionesService.ts` | Despliega selector `Evento ATP:`, emite `eventoAtpId`, muestra chip removible, resetea a página `1` y envía `query.eventoAtpId` a la API. | Implementación verificada en `MisionesFiltros.tsx`, `useMisiones.ts`, `misionesService.ts` y `MisionesModal.test.tsx` (`3/3`). | APROBADO | 01/12/2026 13:18 | - | feat(eventos-atp): filtro ATP en misiones, prevencion y recuperacion con tiempo real |
| **CP-H60-WEB-19** | Eliminación de casteos `as never` en `eventosAtpService.ts` y tipado directo sobre `openapi-fetch` | Calidad / Tipos | Servicio | Media | Contrato `api-generated.d.ts` sincronizado y verificación de `vincularEntidadesEventoAtp` y `desvincularEntidadesEventoAtp`. | `apiClient.POST('/api/eventos-atp/{id}/vinculos')` y `DELETE` sin `as never` | Ningún servicio productivo requiere `as never`; `tsc --noEmit` valida el contrato OpenAPI de forma estricta. | `0` ocurrencias de `as never` en `src/services/`, `src/components/`, `src/hooks/` y `src/app/`; `tsc --noEmit` limpio. | APROBADO | 01/12/2026 13:18 | - | test(eventos-atp): cubrir RBAC, bloqueo y filtros; limpiar act y casts |

---

## 4. Bloque TSV para Hoja de Cálculo

````tsv
ID Caso	Título del Caso de Prueba	Tipo de Prueba	Nivel	Prioridad	Precondición	Datos de Prueba (Payload / Headers / Query)	Resultado Esperado	Resultado Obtenido	Estado	Fecha / Hora Ejecución	Fecha / Hora Re-Test	Solución / Commit
BUG-H60-WEB-01	Filtro eventoAtpId en listado de Asistencia Social (useEventosAsistenciaSocial y filtrarEventosMock)	Funcional / Integración (CA-6)	Hook / Servicio	Crítica	Bandeja de Asistencia Social cargada con filtro eventoAtpId seleccionado en AsistenciaSocialFiltros.	filtros = { pagina: 1, limite: 10, estado: 'PENDIENTE', eventoAtpId: '50000000-0000-4000-8000-000000000001' }	useEventosAsistenciaSocial incluye eventoAtpId en fetchData, reacciona a su cambio y filtrarEventosMock filtra por eventoAtpId.	Verificado en Re-Test: hook desestructura, envía y observa eventoAtpId; asistenciaSocialService aplica query param y filtrarEventosMock; useEventosAsistenciaSocial.test.ts (3/3) y AsistenciaSocialFiltros.test.tsx (2/2) aprueban.	CORREGIDO	18/11/2026 23:40	01/12/2026 13:18	fix(asistencia-social): propagar filtro eventoAtpId al servicio y al mock
BUG-H60-WEB-02	Sincronización de estado tras vincular o desvincular en EventoAsistenciaSocialDetalleModal e IncidenteDetalleDrawer	Funcional / Reactividad (CA-1 / CA-5)	Componente / Vista	Alta	Ficha de asistencia social abierta en EventoAsistenciaSocialDetalleModal o incidente abierto en IncidenteDetalleDrawer con Kanban filtrado por eventoAtpId.	VinculoEventoAtpPanel dentro de EventoAsistenciaSocialDetalleModal e IncidenteDetalleDrawer tras POST/DELETE /api/eventos-atp/{id}/vinculos	El modal/drawer actualiza eventoAtpId y muestra código ATP-YYYY-####, habilita/oculta botón Desvincular y refresca la tabla o Kanban filtrado.	Verificado en Re-Test: EventoAsistenciaSocialDetalleModal mantiene eventoAtpIdActual y propaga onEventoAtpCambiado a tabla/cliente; VinculoEventoAtpPanel resuelve ATP-YYYY-#### y muestra toast; IncidenteDetalleDrawer recarga KanbanBoard y KPIs.	CORREGIDO	18/11/2026 23:40	01/12/2026 13:18	fix(eventos-atp): sincronizar vinculo ATP en modal social y drawer de incidente
BUG-H60-WEB-03	Bloqueo preventivo para Eventos ATP FINALIZADO/CANCELADO en [id]/page.tsx, RBAC Fail-Closed y permisos en catálogo/detalle	Seguridad RBAC / Regla de Negocio (CA-2 / CA-8)	Página / Hook	Alta	Vista /admin/eventos-atp/[id] abierta con Evento ATP en estado FINALIZADO, o usePuedeVincularEventoAtp fuera de proveedores, o acceso con sesión real en carga inicial.	Evento ATP FINALIZADO; usePuedeVincularEventoAtp() sin contexto; sesión real auth.cargando=true con SimulatedSessionContext por defecto	Botón Vincular seleccionados deshabilitado en eventos no activos, usePuedeVincularEventoAtp retorna false sin contexto (Fail-Closed) y no se ejecutan fetches antes de resolver la sesión real.	Parcialmente subsanado: botón bloqueado en FINALIZADO, usePuedeVincularEventoAtp Fail-Closed y fallback de permisos corregidos; persiste evaluación directa de DEFAULT_ADMIN_USER_ID en puedeVer de page.tsx y [id]/page.tsx que dispara cargar() durante auth.cargando, además de botonera/secciones vacías ante error en [id]/page.tsx.	ABIERTO	18/11/2026 23:40	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H60-WEB-04	Suscripción WebSocket evento_atp:vinculado (CA-7) y cobertura CA-1 / CA-6 en Prevención, Recuperación y Misiones	Tiempo Real / Cobertura Funcional (CA-1 / CA-6 / CA-7)	Hook / Módulo	Alta	Cliente conectado a Socket.io en salas encargado, supervisor y mapa, y operación de detalle/listado de prevención, recuperación, asistencia social y misiones.	Evento Socket evento_atp:vinculado; desvinculación en EventoPrevencionDrawer con filtro eventoAtpId; filtros en Prevención/Recuperación/Misiones	Todas las vistas reciben evento_atp:vinculado en sus salas, los drawers reflejan cambios incluso filtrados y todos los listados muestran chips/estados coherentes.	Parcialmente implementado: faltan salas en useEventosAsistenciaSocial, listener en [id]/page.tsx, useMisiones y OperativoRecuperacionDrawer; EventoPrevencionDrawer conserva eventoAtpId obsoleto tras desvincular bajo filtro; falta chip ATP en EventosPrevencionFiltros y eventoAtpId en OperativosRecuperacionView.hayFiltrosActivos.	ABIERTO	18/11/2026 23:40	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H60-WEB-05	Estándares visuales (GEMINI.md), eliminación de as never, limpieza de warnings act(...), tests faltantes, manual e integración con develop	Calidad / Estándares / CI	UI / Servicio / Tests	Media	Auditoría de componentes UI, servicios openapi-fetch, consola Vitest, manual H60 y árbol Git frente a origin/develop.	EventosPrevencionFiltros.test.tsx, OperativosRecuperacionFiltros.test.tsx, [id]/page.test.tsx, docs/manuals/H60-vincular-evento-atp.md, git merge-tree	0 warnings act(...); cobertura de drawers/filtros/socket/lote; manual actualizado; rama alineada a origin/develop sin conflictos.	UI GEMINI.md §3, as never y KanbanFiltros.test.tsx corregidos; persisten 8 warnings act(...) por SelectorEventoAtp en Prevención/Recuperación, brechas de tests de integración/drawers/socket, manual desactualizado frente a 60e2f10 y 2 conflictos con avance H68 en origin/develop.	ABIERTO	18/11/2026 23:40	(Pendiente)	Pendiente (Rechazado en Code Review)
CP-H60-WEB-01	Carga exclusiva de Eventos ATP en estado ACTIVO en SelectorEventoAtp	Funcional (CA-2)	Componente	Crítica	Componente SelectorEventoAtp montado en formulario o panel de vinculación.	GET /api/eventos-atp?estado=ACTIVO&limit=100	El selector solicita únicamente eventos con estado: 'ACTIVO' y limit: 100, desplegando opciones CODIGO · NOMBRE.	listarEventosAtp invocado con { estado: 'ACTIVO', limit: 100 } y opciones renderizadas correctamente en SelectorEventoAtp.test.tsx (4/4).	APROBADO	18/11/2026 23:40	01/12/2026 13:18	feat(eventos-atp): agregar catalogo, detalle y vinculacion de entidades (H60)
CP-H60-WEB-02	Selección de Evento ATP y emisión de null al elegir la opción vacía en SelectorEventoAtp	Funcional (CA-1 / CA-5)	Componente	Alta	SelectorEventoAtp con eventos activos cargados y permitirVacio=true.	fireEvent.change con 50000000-0000-4000-8000-000000000002 y luego ''	Al seleccionar un evento emite su UUID; al elegir "Sin Evento ATP vinculado" emite null.	onChange recibe el UUID seleccionado y posteriormente null según SelectorEventoAtp.test.tsx.	APROBADO	18/11/2026 23:40	01/12/2026 13:18	feat(eventos-atp): agregar catalogo, detalle y vinculacion de entidades (H60)
CP-H60-WEB-03	Visualización de texto de ayuda y atributos de accesibilidad ante error en SelectorEventoAtp	Validación / A11y	Componente	Media	SelectorEventoAtp montado con prop error o sin error.	error="Debe seleccionar un Evento ATP."	Muestra mensaje de error y marca aria-invalid="true"; sin error muestra ayuda "Solo se muestran Eventos ATP en estado ACTIVO.".	Renderiza aria-invalid="true" y textos esperados en SelectorEventoAtp.test.tsx.	APROBADO	18/11/2026 23:40	01/12/2026 13:18	feat(eventos-atp): agregar catalogo, detalle y vinculacion de entidades (H60)
CP-H60-WEB-04	Vinculación individual de incidente desde VinculoEventoAtpPanel (POST /api/eventos-atp/{id}/vinculos)	Funcional / Integración (CA-1 / CA-4)	Componente / Servicio	Crítica	Usuario con permiso eventos_atp:vincular en VinculoEventoAtpPanel para tipoEntidad="INCIDENTE".	POST /api/eventos-atp/50000000-0000-4000-8000-000000000001/vinculos body { incidenteIds: ['a0000000-0000-4000-8000-000000000001'] }	Envía incidenteIds, invoca onCambio(eventoAtpId) y despliega aviso de éxito.	vincularEntidadesEventoAtp invocado con payload exacto, onCambio ejecutado y InlineNotice de éxito visible (VinculoEventoAtpPanel.test.tsx 4/4).	APROBADO	18/11/2026 23:40	01/12/2026 13:18	feat(eventos-atp): agregar catalogo, detalle y vinculacion de entidades (H60)
CP-H60-WEB-05	Desvinculación individual sin eliminar la entidad en VinculoEventoAtpPanel (DELETE /api/eventos-atp/{id}/vinculos)	Funcional / Integración (CA-5)	Componente / Servicio	Crítica	Entidad previamente vinculada (eventoAtpId no nulo) en VinculoEventoAtpPanel.	DELETE /api/eventos-atp/50000000-0000-4000-8000-000000000001/vinculos body { eventoPrevencionIds: ['a0000000-0000-4000-8000-000000000001'] }	Envía DELETE con los IDs a desvincular sin borrar la entidad y ejecuta onCambio(null).	desvincularEntidadesEventoAtp ejecutado con { eventoPrevencionIds: [entidadId] } y onCambio(null) confirmado.	APROBADO	18/11/2026 23:40	01/12/2026 13:18	feat(eventos-atp): agregar catalogo, detalle y vinculacion de entidades (H60)
CP-H60-WEB-06	Manejo de rechazo HTTP 409 Conflict cuando el Evento ATP no está ACTIVO en servicio y panel	Regla de Negocio / Errores	Servicio / Componente	Crítica	Petición de vinculación hacia un Evento ATP en estado FINALIZADO o CANCELADO.	POST /api/eventos-atp/{id}/vinculos -> 409 Conflict { message: 'El Evento ATP no está ACTIVO.' }	eventosAtpService lanza EventoAtpServiceError con statusCode: 409 y VinculoEventoAtpPanel despliega el mensaje al usuario.	Error 409 encapsulado en EventoAtpServiceError (eventosAtpService.test.ts 16/16) y renderizado en InlineNotice de error en Vitest.	APROBADO	18/11/2026 23:40	01/12/2026 13:18	feat(eventos-atp): agregar catalogo, detalle y vinculacion de entidades (H60)
CP-H60-WEB-07	Modo solo lectura en VinculoEventoAtpPanel cuando usePuedeVincularEventoAtp retorna false	Seguridad RBAC (CA-8)	Componente	Alta	Usuario autenticado sin permiso eventos_atp:vincular dentro de SimulatedSessionProvider.	usePuedeVincularEventoAtp mockeado a false; eventoAtpCodigo="ATP-2026-0001"	Oculta el selector y los botones Vincular / Desvincular, mostrando solo el estado informativo del vínculo.	Botones ausentes en el DOM y texto "Vinculado al Evento ATP ATP-2026-0001." renderizado.	APROBADO	18/11/2026 23:40	01/12/2026 13:18	feat(eventos-atp): agregar catalogo, detalle y vinculacion de entidades (H60)
CP-H60-WEB-08	Renderizado del catálogo /admin/eventos-atp (/gestion/admin/eventos-atp), estado vacío y manejo de 403	Funcional / RBAC	Página	Alta	Acceso al catálogo de Eventos ATP por usuario autorizado o rechazo 403 de API.	GET /api/eventos-atp?page=1&limit=10&estado=ACTIVO -> 200 OK / [] / 403 Forbidden	Muestra tabla con código, nombre, amenaza, alerta, estado, totalVinculados y enlace a detalle; muestra aviso vacío o error 403.	Verificado en EventosAtpPage.test.tsx (3/3 tests aprobados) y rutas compiladas en npm run build.	APROBADO	18/11/2026 23:40	01/12/2026 13:18	feat(eventos-atp): agregar catalogo, detalle y vinculacion de entidades (H60)
CP-H60-WEB-09	Selección opcional de Evento ATP al crear evento de prevención en ModalCrearEventoPrevencion	Funcional / Integración (CA-1)	Componente / Servicio	Alta	Modal ModalCrearEventoPrevencion abierto con formulario válido.	POST /api/eventos-atp/prevencion body incluyendo eventoAtpId seleccionado o null	El formulario incorpora SelectorEventoAtp y envía eventoAtpId en crearEventoPrevencion.	Integración verificada en ModalCrearEventoPrevencion.tsx y prevencionService.test.ts (12/12 tests aprobados).	APROBADO	18/11/2026 23:40	01/12/2026 13:18	feat(eventos-atp): agregar catalogo, detalle y vinculacion de entidades (H60)
CP-H60-WEB-10	Selección opcional de Evento ATP al crear operativo de recuperación en ModalCrearEventoRecuperacion	Funcional / Integración (CA-1)	Componente / Servicio	Alta	Modal ModalCrearEventoRecuperacion abierto con formulario válido.	POST /api/eventos-atp/recuperacion body incluyendo eventoAtpId seleccionado o null	El formulario incorpora SelectorEventoAtp y envía eventoAtpId en crearEventoRecuperacion.	Integración verificada en ModalCrearEventoRecuperacion.tsx y recuperacionService.test.ts.	APROBADO	18/11/2026 23:40	01/12/2026 13:18	feat(eventos-atp): agregar catalogo, detalle y vinculacion de entidades (H60)
CP-H60-WEB-11	Filtro rápido eventoAtpId en KanbanFiltros y propagación en useIncidentesKanban hacia GET /api/incidentes	Funcional (CA-6)	Componente / Hook	Crítica	Tablero Kanban montado con Eventos ATP activos disponibles.	filtros.eventoAtpId = '50000000-0000-4000-8000-000000000001' -> GET /api/incidentes?eventoAtpId=...	KanbanFiltros emite eventoAtpId, muestra chip removible y useIncidentesKanban envía eventoAtpId en carga y cargarMas.	Verificado en KanbanFiltros.test.tsx (10/10 sin warnings act) y propagación confirmada en useIncidentesKanban.ts.	APROBADO	18/11/2026 23:40	01/12/2026 13:18	feat(eventos-atp): agregar catalogo, detalle y vinculacion de entidades (H60)
CP-H60-WEB-12	Sincronización de contrato OpenAPI en api-generated.d.ts y tipos derivados en eventoAtp.ts	Contrato OpenAPI	Tipos / Arquitectura	Crítica	Comparación entre src/types/api-generated.d.ts, src/types/eventoAtp.ts y sgrai-api.	Rutas /api/eventos-atp, /api/eventos-atp/{id}, /api/eventos-atp/{id}/vinculos, /api/incidentes, /api/misiones, /prevencion, /recuperacion, /asistencia-social	Todos los endpoints, enums de estado (ACTIVO, FINALIZADO, CANCELADO) y campos eventoAtpId coinciden con sgrai-api.	Esquemas y endpoints alineados con sgrai-api tras regenerar OpenAPI; npx tsc --noEmit finaliza con 0 errores.	APROBADO	18/11/2026 23:40	01/12/2026 13:18	merge: integrar develop en feature/H60-vincular-evento-atp
CP-H60-WEB-13	Entradas de navegación y tarjeta institucional del módulo Eventos ATP en barra lateral y panel de gestión	Navegación / RBAC	Layout / UI	Media	Usuario con permiso eventos_atp:vincular o eventos_atp:crear.	Inspección de src/components/layout/navItems.ts y src/components/gestion/GestionModulosGrid.tsx	Ítem y tarjeta Eventos ATP apuntan a /gestion/admin/eventos-atp con ícono Siren (lucide-react) y permisos declarados.	Navegación y tarjeta configuradas con permisos y acción secundaria + Nuevo Evento ATP condicionada a eventos_atp:crear.	APROBADO	18/11/2026 23:40	01/12/2026 13:18	feat(eventos-atp): agregar catalogo, detalle y vinculacion de entidades (H60)
CP-H60-WEB-14	Ejecución completa de la suite Vitest del repositorio, linter y compilación de producción Next.js	Regresión / Build	Suite Global / CI	Crítica	Repositorio limpio en rama feature/H60-vincular-evento-atp.	npx vitest run && npm run lint && npx tsc --noEmit && npm run build	100% de tests existentes y nuevos aprobados sin errores de lint, tipos ni build.	164/164 archivos y 1190/1190 tests aprobados (28.76s); npm run lint (0 problemas); tsc --noEmit (0 errores); npm run build exitoso (51/51 rutas).	APROBADO	18/11/2026 23:40	01/12/2026 13:18	test(eventos-atp): cubrir RBAC, bloqueo y filtros; limpiar act y casts
CP-H60-WEB-15	Documentación funcional base para H60 en docs/manuals/H60-vincular-evento-atp.md	Documentación	Repositorio	Media	Revisión de docs/manuals/H60-vincular-evento-atp.md conforme a GEMINI.md §7.	Inspección de estructura, roles, rutas, reglas de negocio y errores documentados	Manual base presente en /docs/manuals/ cubriendo flujo, RBAC, reglas y errores esperables.	Documento presente con 124 líneas describiendo roles, rutas, vinculación individual/lote, filtros base y códigos HTTP (pendiente ampliar con Prevención/Recuperación/Misiones en BUG-H60-WEB-05).	APROBADO	18/11/2026 23:40	-	docs(eventos-atp): documentar manual y casos de prueba de vinculacion (H60)
CP-H60-WEB-16	Bloqueo preventivo de botón "Vincular seleccionados" en [id]/page.tsx para Eventos ATP FINALIZADO / CANCELADO	Regla de Negocio (CA-2 / CA-3)	Página	Crítica	Detalle /admin/eventos-atp/{id} cargado con Evento ATP en estado FINALIZADO.	obtenerEventoAtp retorna estado: 'FINALIZADO' en DetalleEventoAtpPage	Muestra InlineNotice de advertencia y deshabilita "Vincular seleccionados", manteniendo operativo "Desvincular seleccionados".	Verificado en src/app/(admin)/admin/eventos-atp/[id]/__tests__/page.test.tsx (2/2 tests aprobados).	APROBADO	01/12/2026 13:18	-	fix(eventos-atp): aplicar RBAC fail-closed y bloqueo de eventos no activos
CP-H60-WEB-17	Política Fail-Closed e integración AuthContext + SimulatedSessionContext en usePuedeVincularEventoAtp	Seguridad RBAC (CA-8)	Hook	Crítica	Evaluación de usePuedeVincularEventoAtp sin proveedores, en carga (isMounted=false/cargando=true) y con sesión real o simulada.	Tests unitarios en usePuedeVincularEventoAtp.test.tsx (7 escenarios)	Retorna false fuera de proveedores y durante carga; retorna true solo para ADMIN o permiso eventos_atp:vincular resuelto.	7/7 escenarios aprobados en src/hooks/__tests__/usePuedeVincularEventoAtp.test.tsx.	APROBADO	01/12/2026 13:18	-	fix(eventos-atp): aplicar RBAC fail-closed y bloqueo de eventos no activos
CP-H60-WEB-18	Filtro por eventoAtpId en MisionesFiltros, useMisiones y misionesService (GET /api/misiones)	Funcional (CA-6)	Componente / Servicio	Alta	Listado de Misiones abierto en MisionesModal con Eventos ATP activos disponibles.	filtros.eventoAtpId en MisionesFiltros.tsx, useMisiones.ts y misionesService.ts	Despliega selector Evento ATP:, emite eventoAtpId, muestra chip removible, resetea a página 1 y envía query.eventoAtpId a la API.	Implementación verificada en MisionesFiltros.tsx, useMisiones.ts, misionesService.ts y MisionesModal.test.tsx (3/3).	APROBADO	01/12/2026 13:18	-	feat(eventos-atp): filtro ATP en misiones, prevencion y recuperacion con tiempo real
CP-H60-WEB-19	Eliminación de casteos as never en eventosAtpService.ts y tipado directo sobre openapi-fetch	Calidad / Tipos	Servicio	Media	Contrato api-generated.d.ts sincronizado y verificación de vincularEntidadesEventoAtp y desvincularEntidadesEventoAtp.	apiClient.POST('/api/eventos-atp/{id}/vinculos') y DELETE sin as never	Ningún servicio productivo requiere as never; tsc --noEmit valida el contrato OpenAPI de forma estricta.	0 ocurrencias de as never en src/services/, src/components/, src/hooks/ y src/app/; tsc --noEmit limpio.	APROBADO	01/12/2026 13:18	-	test(eventos-atp): cubrir RBAC, bloqueo y filtros; limpiar act y casts
````

---

## 5. Guía de Ejecución Paso a Paso y Evidencias Técnicas Replicables

### 5.1. Ejecución de Suites Automatizadas con Vitest (Re-Test `01/12/2026`)

#### Comando 1: Ejecución consolidada de las 9 suites específicas de HU-60
```bash
npx vitest run \
  src/components/mando/__tests__/KanbanFiltros.test.tsx \
  src/components/asistencia-social/__tests__/AsistenciaSocialFiltros.test.tsx \
  src/hooks/__tests__/usePuedeVincularEventoAtp.test.tsx \
  "src/app/(admin)/admin/eventos-atp/[id]/__tests__/page.test.tsx" \
  "src/app/(admin)/admin/eventos-atp/__tests__/EventosAtpPage.test.tsx" \
  src/components/eventos-atp/__tests__/SelectorEventoAtp.test.tsx \
  src/components/eventos-atp/__tests__/VinculoEventoAtpPanel.test.tsx \
  src/services/__tests__/eventosAtpService.test.ts \
  src/hooks/__tests__/useEventosAsistenciaSocial.test.ts
```

**Evidencia real obtenida en consola:**
```text
 RUN  v3.2.7 /home/ds2fery/Documentos/Proyecto/sgrai-uach/web

 ✓ src/services/__tests__/eventosAtpService.test.ts (16 tests) 17ms
 ✓ src/components/eventos-atp/__tests__/SelectorEventoAtp.test.tsx (4 tests) 75ms
 ✓ src/hooks/__tests__/usePuedeVincularEventoAtp.test.tsx (7 tests) 26ms
 ✓ src/hooks/__tests__/useEventosAsistenciaSocial.test.ts (3 tests) 232ms
 ✓ src/app/(admin)/admin/eventos-atp/[id]/__tests__/page.test.tsx (2 tests) 180ms
 ✓ src/app/(admin)/admin/eventos-atp/__tests__/EventosAtpPage.test.tsx (3 tests) 224ms
 ✓ src/components/eventos-atp/__tests__/VinculoEventoAtpPanel.test.tsx (4 tests) 209ms
 ✓ src/components/asistencia-social/__tests__/AsistenciaSocialFiltros.test.tsx (2 tests) 287ms
 ✓ src/components/mando/__tests__/KanbanFiltros.test.tsx (10 tests) 443ms

 Test Files  9 passed (9)
      Tests  51 passed (51)
   Duration  2.06s
```
*(Consola limpia en estas 9 suites, sin advertencias `act(...)` en `KanbanFiltros.test.tsx`.)*

#### Comando 2: Verificación de módulos afectados en Centro de Mando (`Misiones`, `Prevención`, `Recuperación`, `Drawers`)
```bash
npx vitest run \
  src/components/mando/misiones/__tests__/MisionesModal.test.tsx \
  src/components/mando/prevencion/__tests__/EventosPrevencionFiltros.test.tsx \
  src/components/mando/prevencion/__tests__/EventosPrevencionView.test.tsx \
  src/components/mando/recuperacion/__tests__/OperativosRecuperacionFiltros.test.tsx \
  src/components/mando/recuperacion/__tests__/OperativosRecuperacionView.test.tsx \
  src/components/mando/recuperacion/__tests__/OperativoRecuperacionDrawer.test.tsx \
  src/components/asistencia-social/__tests__/EventoAsistenciaSocialDetalleModal.test.tsx \
  src/components/mando/__tests__/IncidenteDetalleDrawer.test.tsx
```

**Evidencia real obtenida en consola:**
```text
 ✓ src/components/mando/prevencion/__tests__/EventosPrevencionFiltros.test.tsx (6 tests) 252ms
 ✓ src/components/mando/recuperacion/__tests__/OperativosRecuperacionFiltros.test.tsx (2 tests) 260ms
 ✓ src/components/mando/misiones/__tests__/MisionesModal.test.tsx (3 tests) 334ms
 ✓ src/components/mando/recuperacion/__tests__/OperativoRecuperacionDrawer.test.tsx (2 tests) 187ms
 ✓ src/components/asistencia-social/__tests__/EventoAsistenciaSocialDetalleModal.test.tsx (4 tests) 369ms
 ✓ src/components/mando/prevencion/__tests__/EventosPrevencionView.test.tsx (5 tests) 396ms
 ✓ src/components/mando/recuperacion/__tests__/OperativosRecuperacionView.test.tsx (5 tests) 534ms
 ✓ src/components/mando/__tests__/IncidenteDetalleDrawer.test.tsx (30 tests) 1204ms

 Test Files  8 passed (8)
      Tests  57 passed (57)
   Duration  2.96s
```
*(Hallazgo registrado en `stderr` para `BUG-H60-WEB-05`: `EventosPrevencionFiltros.test.tsx` emitió 6 warnings `An update to SelectorEventoAtp inside a test was not wrapped in act(...)` y `OperativosRecuperacionFiltros.test.tsx` emitió 2 warnings equivalentes.)*

#### Comando 3: Ejecución individual de casos de Re-Test con filtro `-t`
```bash
npm test -- src/hooks/__tests__/useEventosAsistenciaSocial.test.ts -t "propagar el filtro eventoAtpId"
npm test -- "src/app/(admin)/admin/eventos-atp/[id]/__tests__/page.test.tsx" -t "bloquea la vinculación"
npm test -- src/hooks/__tests__/usePuedeVincularEventoAtp.test.tsx -t "fuera de los proveedores"
npm test -- src/components/asistencia-social/__tests__/AsistenciaSocialFiltros.test.tsx -t "renderiza el selector de Evento ATP"
```

**Evidencia real obtenida en consola (`01/12/2026 13:18`):**
```text
 ✓ src/hooks/__tests__/useEventosAsistenciaSocial.test.ts (3 tests | 2 skipped) 117ms
   ✓ useEventosAsistenciaSocial > debe propagar el filtro eventoAtpId al servicio y recargar al cambiar 116ms

 ✓ src/app/(admin)/admin/eventos-atp/[id]/__tests__/page.test.tsx (2 tests | 1 skipped) 117ms
   ✓ DetalleEventoAtpPage (H60) > bloquea la vinculación cuando el Evento ATP está FINALIZADO 116ms

 ✓ src/hooks/__tests__/usePuedeVincularEventoAtp.test.tsx (7 tests | 6 skipped) 11ms
   ✓ usePuedeVincularEventoAtp (H60) > debe denegar el acceso fuera de los proveedores de sesión 10ms

 ✓ src/components/asistencia-social/__tests__/AsistenciaSocialFiltros.test.tsx (2 tests | 1 skipped) 173ms
   ✓ AsistenciaSocialFiltros (H60) > renderiza el selector de Evento ATP y emite el cambio 171ms
```

#### Comando 4: Suite de regresión completa del repositorio
```bash
npx vitest run
```

**Evidencia real obtenida en consola:**
```text
 Test Files  164 passed (164)
      Tests  1190 passed (1190)
   Start at  13:06:28
   Duration  28.76s
```

---

### 5.2. Verificación Estática (ESLint, TypeScript), Build y Sincronización Git

```bash
npm run lint
rm -rf .next/types && npx next typegen && npx tsc --noEmit
npm run build
git merge-tree --write-tree HEAD origin/develop
```

**Evidencias reales obtenidas en consola (`01/12/2026 13:18`):**
```text
npm run lint: Exit code 0 (0 errores, 0 warnings en todo el repositorio)
npx next typegen && npx tsc --noEmit: ✓ Types generated successfully; Exit code 0 (0 errores)
npm run build: ✓ Compiled successfully in 8.9s; Finished TypeScript in 9.1s; 51/51 rutas compiladas (webpack)
git merge-tree --write-tree HEAD origin/develop:
  CONFLICTO (contenido): Conflicto de fusión en src/hooks/useEncargadoKanbanSocket.ts
  CONFLICTO (contenido): Conflicto de fusión en src/hooks/usePrevencionSocket.ts
```

---

### 5.3. Comandos cURL Replicables de Validación Contractual contra `sgrai-api`

> **Condición de entorno:** Durante la ejecución del Re-Test en `sgrai-web`, el servidor `sgrai-api` en `http://localhost:3001` no se encontraba levantado (`HTTP 000`). Los siguientes comandos `curl` permiten reproducir la verificación integrada de los contratos consumidos por `eventosAtpService.ts`, `misionesService.ts`, `prevencionService.ts`, `recuperacionService.ts` y `asistenciaSocialService.ts`.

#### Escenario A: Listar Eventos ATP activos (`GET /api/eventos-atp?estado=ACTIVO&limit=100` — HTTP `200 OK`)
```bash
curl -i -X GET "http://localhost:3001/api/eventos-atp?estado=ACTIVO&limit=100" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <TOKEN_JWT_ENCARGADO>"
```
*Respuesta contractual esperada:*
```json
{
  "message": "Listado de Eventos ATP obtenido exitosamente.",
  "data": [
    {
      "id": "50000000-0000-4000-8000-000000000001",
      "codigo": "ATP-2026-0001",
      "nombre": "Sistema Frontal Mayo 2026",
      "tipoAmenaza": "METEOROLOGICA",
      "nivelAlerta": "AMARILLA",
      "estado": "ACTIVO",
      "totalVinculados": 4
    }
  ],
  "meta": { "total": 1, "page": 1, "limit": 100, "totalPages": 1, "hasNext": false, "hasPrev": false }
}
```

#### Escenario B: Vincular entidades en lote a Evento ATP ACTIVO (`POST /api/eventos-atp/{id}/vinculos` — HTTP `200 OK`)
```bash
curl -i -X POST "http://localhost:3001/api/eventos-atp/50000000-0000-4000-8000-000000000001/vinculos" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN_JWT_ENCARGADO>" \
  -d '{
    "incidenteIds": ["a0000000-0000-4000-8000-000000000001"],
    "eventoPrevencionIds": ["b0000000-0000-4000-8000-000000000001"],
    "recuperacionIds": ["c0000000-0000-4000-8000-000000000001"],
    "eventoAsistenciaSocialIds": ["70000000-0000-4000-8000-000000000001"]
  }'
```
*Respuesta contractual esperada:*
```json
{
  "message": "Entidades vinculadas al Evento ATP exitosamente.",
  "data": {
    "eventoAtpId": "50000000-0000-4000-8000-000000000001",
    "accion": "VINCULADO",
    "reasignadas": [],
    "noEncontradas": [],
    "noDesvinculadas": []
  }
}
```

#### Escenario C: Desvincular entidad sin eliminar registro (`DELETE /api/eventos-atp/{id}/vinculos` — HTTP `200 OK`)
```bash
curl -i -X DELETE "http://localhost:3001/api/eventos-atp/50000000-0000-4000-8000-000000000001/vinculos" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN_JWT_ENCARGADO>" \
  -d '{
    "incidenteIds": ["a0000000-0000-4000-8000-000000000001"]
  }'
```

#### Escenario D: Filtros `eventoAtpId` en listados operativos y validación de rechazo `409` / `403`
```bash
# Evento ATP en estado FINALIZADO (HTTP 409 Conflict)
curl -i -X POST "http://localhost:3001/api/eventos-atp/50000000-0000-4000-8000-000000000099/vinculos" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN_JWT_ENCARGADO>" \
  -d '{"incidenteIds":["a0000000-0000-4000-8000-000000000001"]}'

# Usuario Call Center sin permiso eventos_atp:vincular (HTTP 403 Forbidden)
curl -i -X POST "http://localhost:3001/api/eventos-atp/50000000-0000-4000-8000-000000000001/vinculos" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN_JWT_CALL_CENTER>" \
  -d '{"incidenteIds":["a0000000-0000-4000-8000-000000000001"]}'

# Filtros eventoAtpId en Incidentes, Misiones, Prevención, Recuperación y Asistencia Social (HTTP 200 OK)
curl -i -X GET "http://localhost:3001/api/incidentes?eventoAtpId=50000000-0000-4000-8000-000000000001" \
  -H "Authorization: Bearer <TOKEN_JWT_ENCARGADO>"

curl -i -X GET "http://localhost:3001/api/misiones?eventoAtpId=50000000-0000-4000-8000-000000000001" \
  -H "Authorization: Bearer <TOKEN_JWT_ENCARGADO>"

curl -i -X GET "http://localhost:3001/api/eventos-atp/prevencion?eventoAtpId=50000000-0000-4000-8000-000000000001" \
  -H "Authorization: Bearer <TOKEN_JWT_ENCARGADO>"

curl -i -X GET "http://localhost:3001/api/eventos-atp/recuperacion?eventoAtpId=50000000-0000-4000-8000-000000000001" \
  -H "Authorization: Bearer <TOKEN_JWT_ENCARGADO>"

curl -i -X GET "http://localhost:3001/api/eventos-atp/asistencia-social?eventoAtpId=50000000-0000-4000-8000-000000000001" \
  -H "Authorization: Bearer <TOKEN_JWT_ENCARGADO>"
```

---

## 6. Matriz de Trazabilidad de Criterios de Aceptación (CA)

| Criterio de Aceptación (CA) | Casos Asociados | Estado QA | Observaciones Técnicas |
|---|---|:---:|---|
| **CA-1:** En el drawer de detalle de un incidente, evento de prevención, evento de recuperación o evento de asistencia social, el sistema debe proveer un selector para vincular la entidad a un Evento ATP. | `CP-H60-WEB-04`, `CP-H60-WEB-09`, `CP-H60-WEB-10`, `BUG-H60-WEB-02`, `BUG-H60-WEB-04` | 🟡 **PARCIAL** | Implementado en `IncidenteDetalleDrawer`, `EventoAsistenciaSocialDetalleModal`, `EventoPrevencionDrawer` y `OperativoRecuperacionDrawer`. Pendiente sincronizar `EventoPrevencionDrawer` cuando se desvincula con filtro `eventoAtpId` activo. |
| **CA-2:** El selector debe listar únicamente los Eventos ATP que se encuentren en estado `ACTIVO` en la base de datos. | `CP-H60-WEB-01`, `CP-H60-WEB-03`, `CP-H60-WEB-06`, `CP-H60-WEB-16` | 🟢 **CUMPLIDO** | `SelectorEventoAtp` consulta `estado: 'ACTIVO'` y `[id]/page.tsx` bloquea el botón `"Vincular seleccionados"` en eventos `FINALIZADO`/`CANCELADO` con aviso preventivo. |
| **CA-3:** Desde la vista de detalle de un Evento ATP, el sistema también debe permitir la vinculación múltiple/en lote de entidades mediante selectores especializados. | `CP-H60-WEB-16`, `BUG-H60-WEB-03`, `BUG-H60-WEB-05` | 🟡 **OBSERVADO** | La vinculación en lote y el bloqueo `FINALIZADO` operan en `[id]/page.tsx`, con `page.test.tsx` cubriendo bloqueo `FINALIZADO`; falta cubrir selección/envío en lote en tests y corregir render de secciones vacías ante error. |
| **CA-4:** Al confirmar la vinculación, se debe actualizar la columna foránea `evento_atp_id` en la tabla correspondiente (`incidente`, `evento_prevencion`, `recuperacion`, `evento_asistencia_social`). | `CP-H60-WEB-04`, `CP-H60-WEB-09`, `CP-H60-WEB-10`, `CP-H60-WEB-12`, `BUG-H60-WEB-02` | 🟢 **CUMPLIDO** | Contratos `openapi-fetch` sincronizados sin `as never` y feedback inmediato con código `ATP-YYYY-####` y toast en incidente y asistencia social. |
| **CA-5:** El sistema debe permitir desvincular una entidad (estableciendo `evento_atp_id = NULL`), sin afectar ni destruir el registro de la entidad vinculada. | `CP-H60-WEB-02`, `CP-H60-WEB-05`, `BUG-H60-WEB-02`, `BUG-H60-WEB-04` | 🟡 **OBSERVADO** | Desvinculación operativa en todos los módulos y sincronizada en incidente, asistencia social y recuperación; pendiente corregir estado obsoleto en `EventoPrevencionDrawer` al desvincular bajo filtro. |
| **CA-6:** El tablero Kanban de incidentes y los listados del Centro de Mando deben incluir un filtro rápido por `eventoAtpId` para visualizar exclusivamente las operaciones asociadas a una alerta específica. | `CP-H60-WEB-11`, `CP-H60-WEB-18`, `BUG-H60-WEB-01`, `BUG-H60-WEB-04` | 🟡 **PARCIAL** | Operativo en Kanban, Asistencia Social (`BUG-H60-WEB-01` corregido) y Misiones (`CP-H60-WEB-18`). Pendiente chip ATP en `EventosPrevencionFiltros.tsx` y contabilizar `filtros.eventoAtpId` en `OperativosRecuperacionView.hayFiltrosActivos`. |
| **CA-7:** El sistema debe emitir el evento WebSocket `evento_atp:vinculado` a las salas `encargado`, `supervisor` y `mapa`. | `BUG-H60-WEB-04` | 🔴 **PARCIAL / OBSERVADO** | Escuchado en Kanban, Prevención y listado de Recuperación; `useEventosAsistenciaSocial` escucha el evento sin unirse a las salas requeridas y falta suscripción en `[id]/page.tsx`, `useMisiones.ts` y `OperativoRecuperacionDrawer.tsx`. |
| **CA-8:** El endpoint debe requerir el permiso RBAC `eventos_atp:vincular`. | `CP-H60-WEB-07`, `CP-H60-WEB-08`, `CP-H60-WEB-13`, `CP-H60-WEB-17`, `BUG-H60-WEB-03` | 🟡 **OBSERVADO** | `usePuedeVincularEventoAtp` aplica *Fail-Closed* e integra `AuthContext`, y el fallback de `SimulatedSessionContext` incluye `eventos_atp:vincular`; pendiente eliminar bypass `DEFAULT_ADMIN_USER_ID` en `puedeVer` de `page.tsx` y `[id]/page.tsx` durante carga inicial. |
