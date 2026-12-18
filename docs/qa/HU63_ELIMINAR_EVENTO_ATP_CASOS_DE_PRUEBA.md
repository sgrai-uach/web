# Informe de Auditoría Técnica y Matriz de Casos de Prueba (QA): HU-63 — Baja Lógica de Eventos ATP (Frontend Web)

> **Documento Oficial de Aseguramiento de Calidad (QA) — Frontend Web**  
> **Proyecto:** Sistema de Gestión de Recursos para Atención de Incidentes (SGRAI) — Dirección de Gestión de Riesgos de Desastres, Municipalidad de Valdivia.  
> **Módulo:** Administración y Gestión Territorial / Eventos de Alerta Temprana Preventiva (`sgrai-web` — `/gestion/admin/eventos-atp`, `/gestion/admin/eventos-atp/[id]`, `/admin/eventos-atp`, `/admin/eventos-atp/[id]` y consumidores reactivos en Centro de Mando, Misiones, Prevención, Recuperación y Asistencia Social).  
> **Historia de Usuario:** HU-63 — *"Como Administrador quiero eliminar mediante baja lógica un evento ATP que haya sido registrado por error o ya no sea requerido para mantener el sistema con registros depurados y consistentes, preservando la trazabilidad histórica e impidiendo la eliminación accidental de alertas con operaciones activas."*  
> **Desarrollador Asignado:** Jonagu1  
> **Aplicación Cliente Auditada:** `sgrai-web` (`@0.10.0`, Next.js 16.3.4 App Router + React 19 + TypeScript + CSS Modules + Vitest v3.2.7 + Testing Library + `openapi-fetch` + `socket.io-client`).  
> **Rama Git Evaluada:** `feature/h63-eliminar-evento-atp`  
> **Commits Evaluados:**  
> * `feat(web): agregar accion y modal de baja de eventos ATP (H63)`  
> * `test(web): cubrir modal, permisos y socket de baja ATP (H63)`  
> * `docs(web): documentar manual y QA de baja de eventos ATP (H63)`  
> * `fix(web): evitar apertura del drawer al usar acciones de fila ATP (H63)`  
> * `fix(web): corregir residuos QA de eventos ATP (H60/H62/H63)`  
> * `fix(web): mostrar evento ATP vinculado en selector`  
> * `fix(web): listar vinculos bloqueantes en baja de ATP`  
> * `Eliminar redundancia para el QA`  
> * `docs(qa): actualizar casos de prueba`  
> * `chore(web): integrar origin/develop en la rama HU-63 y regenerar contrato`  
> * `fix(web): corregir deduplicacion de baja ATP, reactividad de filtros y estandar visual (H63)`  
> * `docs(web): alinear referencias de la migracion H63 con el correlativo 101`  
> * `docs(qa): documentar casos de prueba`  
> * `chore(web): integrar origin/develop y resolver conflictos de baja logica ATP (H63)`  
>  
> **Fecha de Auditoría Inicial QA:** 14 de Diciembre de 2026 02:07  
> **Fecha de Re-Test Intermedio:** 16 de Diciembre de 2026 19:00  
> **Fecha de Re-Test Final:** 17 de Diciembre de 2026 21:28  
> **Estado de Dictamen:** 🟢 **RE-TEST FINAL SATISFACTORIO EN FRONTEND Y CONTRATO (`5/5` Defectos Cerrados, `18/18` Casos Ejecutables Aprobados/Corregidos, `0` Conflictos con `origin/develop`, `1` E2E HTTP Bloqueado por Entorno)**

---

## 1. Resumen Ejecutivo de Auditoría QA y Re-Test

Durante el **Re-Test Final** ejecutado el `17/12/2026 21:28` sobre la rama `feature/h63-eliminar-evento-atp` de `sgrai-web`, se verificó el cierre definitivo de los **`5` defectos detectados** en los ciclos previos (`BUG-H63-WEB-01` a `BUG-H63-WEB-05`), confirmando además la estabilidad de la integración tras nuevos merges en `origin/develop`:

1. **Sincronización e integración sin conflictos (`BUG-H63-WEB-01` — `CORREGIDO`):** Mediante `chore(web): integrar origin/develop y resolver conflictos de baja logica ATP (H63)`, se integró la base actualizada de `develop` (incluyendo `H19`, `H86` y `H72`) resolviendo los `4` conflictos abiertos sin pérdida funcional:
   - `AsistenciaSocialClient.tsx` y `useEventosAsistenciaSocial.ts` conservan simultáneamente la gestión de permisos y cierre FIBE (`usePermisosAsistenciaSocial`, `modalAbierto`, `eventosConocidos`, `recargar`) de `H72` y la reactividad única ante `evento_atp:eliminado` (sin listener duplicado ni `setData(null)`) de `H63`.
   - `VinculoEventoAtpPanel.tsx` preserva el modo `readOnly` de `H72` y la resolución legible del código del Evento ATP vinculado (cuyo test de respaldo en `VinculoEventoAtpPanel.test.tsx` aprueba `10/10`).
   - `src/types/api-generated.d.ts` conserva íntegro el contrato `DELETE /api/eventos-atp/{id}` (`409` `EVENTO_ATP_CON_OPERACIONES_ACTIVAS` y `200`) junto a las rutas de `H72`.
   - Aun considerando la integración posterior de `H45`/`H51`/`H48` en `origin/develop` (`14` commits propios / `27` atrás), la simulación `git merge-tree --write-tree HEAD origin/develop` resulta **limpia (`0` conflictos)** y preserva intactos `filtrosExternos` + `handleEventoAtpEliminado` (`page: 1`) en `useMisiones.ts` y `/api/dashboard/estadisticas` + `DELETE /api/eventos-atp/{id}` en `src/types/api-generated.d.ts`.
2. **Deduplicación local/WebSocket (`BUG-H63-WEB-02` — `CORREGIDO`):** `EventosAtpPage` (`eliminacionesProcesadasRef`) y `DetalleEventoAtpPage` (`eliminacionProcesadaRef`) discriminan `payload.eliminadoPorId === userId`, evitando avisos falsos de `"dado de baja por otro usuario"`, dobles redirecciones y dobles recargas (`5` pruebas dedicadas aprobadas).
3. **Paginación en Misiones y filtros reactivos (`BUG-H63-WEB-03` — `CORREGIDO`):** `useMisiones.ts` reinicia `page: 1` ante baja del Evento ATP filtrado y `useEventosAtpActivos` sincroniza en vivo `KanbanFiltros`, `MisionesFiltros` y `AsistenciaSocialFiltros`.
4. **Integridad del modal `EventoAtpEliminarModal` (`BUG-H63-WEB-04` — `CORREGIDO`):** Al cerrar `InlineNotice` tras `409 Conflict`, solo se limpia `errorMensaje`, preservando las dependencias bloqueantes y el deshabilitado de `"Sí, dar de baja"`; incluye `eliminandoRef` síncrono y `normalizarDependencias`.
5. **Estándar visual `GEMINI.md` §3, alineación CA-3/CA-5 y preservación de `403` (`BUG-H63-WEB-05` — `CORREGIDO`):** Uso de `<Heading>` y `<Chip>` (`border-radius: 0px`) en Sentence Case, coherencia de bloqueo exclusivo de operaciones activas (CA-3) preservando vínculos históricos (CA-5), conservación de motivos `403` en `eventosAtpService.ts` y referencia a migración `101_evento_atp_baja_logica.ts` en manual y arquitectura.

| Métrica de Calidad | Auditoría Inicial (`14/12/2026 02:07`) | Re-Test Intermedio (`16/12/2026 19:00`) | Re-Test Final (`17/12/2026 21:28`) | Observaciones |
|---|:---:|:---:|:---:|---|
| **Total de Ítems Evaluados en Matriz** | **19** | **19** | **19** | `5` Defectos (`5` Corregidos) + `13` Casos Aprobados + `1` Bloqueado por entorno |
| **Ítems Aprobados / Corregidos** | **13** (`13` Aprobados) | **17** (`13` + `4`) | **18** (`13` Aprobados + `5` Corregidos) | Cierre total de `BUG-H63-WEB-01` a `BUG-H63-WEB-05` |
| **Defectos Abiertos (`ABIERTO`)** | **5** | **1** | **0** | Ningún defecto abierto en código, estilos o merge |
| **Casos Bloqueados (`BLOQUEADO`)** | **1** | **1** | **1** | `CP-H63-WEB-14`: `sgrai-api` inactivo en `http://localhost:3001` (`API_HTTP=000`) |
| **Tasa de Aprobación (% Pass sobre ejecutables)** | **72.2%** (`13/18`) | **94.4%** (`17/18`) | **100.0%** (`18/18`) | `100%` de casos ejecutables aprobados o corregidos |
| **Suites HU-63, H72 y Consumidores (Vitest)** | 🟢 **176/176** (`17` archivos, `5.69s`) | 🟢 **252/252** (`22` archivos, `5.76s`) | 🟢 **299/299** (`26` archivos, `9.77s`) | Incluye suites H72 integradas tras resolver conflictos |
| **Suite Completa del Repositorio Web** | 🟢 **1313/1313** (`175` archivos, `34.82s`) | 🟢 **1628/1628** (`203` archivos, `43.68s`) | 🟢 **1700/1700** (`208` archivos, `57.04s`) | Ejecución íntegra sin errores ni omisiones |
| **Análisis Estático (`npm run lint`)** | 🟡 **0 errores / 3 warnings** | 🟢 **0 errores / 0 warnings** | 🟢 **0 errores / 0 warnings** | Salida completamente limpia |
| **Chequeo de Tipos (`npx tsc --noEmit`)** | 🟢 **0 errores** | 🟢 **0 errores** | 🟢 **0 errores** | `.next/types` regenerado y tipado estricto validado |
| **Compilación de Producción (`npm run build`)** | 🟢 **Exitosa (`51/51` rutas)** | 🟢 **Exitosa (`54/54` rutas)** | 🟢 **Exitosa (`54/54` rutas, `9.5s`)** | Webpack Next.js 16.3.4; `0` imports de `next/font/google` |
| **Sincronización con `origin/develop`** | 🔴 **Desfasada (`12` conflictos)** | 🟡 **Desfase posterior (`4` conflictos)** | 🟢 **Fusión limpia (`0` conflictos)** | `git merge-tree` limpio (`14` propios / `27` atrás contra `origin/develop`) |

---

## 2. Registro Técnico de Defectos Detectados y Seguimiento de Re-Test

| ID Defecto | Título y Descripción Técnica del Defecto / Resolución Verificada | Severidad | Archivo(s) Afectado(s) | Fecha Hallazgo | Estado | Fecha Re-Test | Solución / Commit |
|---|---|:---:|---|:---:|:---:|:---:|---|
| `BUG-H63-WEB-01` | **Desfase y conflictos de fusión frente a `origin/develop`:** En auditoría inicial se detectaron 12 conflictos y regresiones H62; tras el Re-Test Intermedio persistieron 4 conflictos (`AsistenciaSocialClient.tsx`, `VinculoEventoAtpPanel.tsx`, `useEventosAsistenciaSocial.ts`, `api-generated.d.ts`) frente a `H19`/`H86`/`H72`. **Validación Re-Test Final (`17/12/2026 21:28`):** El commit `chore(web): integrar origin/develop y resolver conflictos de baja logica ATP (H63)` integró `develop` (`H72`) preservando `usePermisosAsistenciaSocial`, `modalAbierto`, `eventosConocidos` y `readOnly` junto a las correcciones de `H63` y `DELETE /api/eventos-atp/{id}` en `api-generated.d.ts`; `git merge-tree --write-tree HEAD origin/develop` resulta limpio (`0` conflictos) incluso tras `H45`/`H51` en `origin/develop`, con `299/299` pruebas en `26` suites de módulo/H72 y `1700/1700` en suite global. | **Crítica** | `src/components/asistencia-social/AsistenciaSocialClient.tsx`, `src/components/eventos-atp/VinculoEventoAtpPanel.tsx`, `src/hooks/useEventosAsistenciaSocial.ts`, `src/types/api-generated.d.ts` | 14/12/2026 02:07 | `CORREGIDO` | 17/12/2026 21:28 | `chore(web): integrar origin/develop y resolver conflictos de baja logica ATP (H63)` |
| `BUG-H63-WEB-02` | **Falso toast de "eliminado por otro usuario", doble redirección y doble fetch en el emisor de la baja:** El listener de Socket.io disparaba el aviso remoto y una segunda navegación/consulta tras la baja ejecutada por el propio usuario. **Validación Re-Test (`17/12/2026 21:28`):** `EventosAtpPage` (`eliminacionesProcesadasRef`) y `DetalleEventoAtpPage` (`eliminacionProcesadaRef`) unifican el flujo local y de socket mediante manejadores idempotentes que discriminan `payload.eliminadoPorId === userId`; cubierto por 5 pruebas en `EventosAtpPage.test.tsx` (`15/15`) y `[id]/__tests__/page.test.tsx` (`16/16`). | **Alta** | `src/app/(admin)/admin/eventos-atp/[id]/page.tsx`, `src/app/(admin)/admin/eventos-atp/page.tsx`, `src/app/(admin)/admin/eventos-atp/[id]/__tests__/page.test.tsx`, `src/app/(admin)/admin/eventos-atp/__tests__/EventosAtpPage.test.tsx` | 14/12/2026 02:07 | `CORREGIDO` | 17/12/2026 21:28 | `fix(web): corregir deduplicacion de baja ATP, reactividad de filtros y estandar visual (H63)` |
| `BUG-H63-WEB-03` | **Bug de paginación `pagina: 1` en `useMisiones.ts` y selectores ATP estáticos en Kanban, Misiones y Asistencia Social:** `useMisiones` escribía `pagina: 1` en vez de `page: 1` y los filtros no retiraban Eventos ATP eliminados en vivo; además `useEventosAsistenciaSocial` duplicaba la escucha y vaciaba la tabla con `setData(null)`. **Validación Re-Test (`17/12/2026 21:28`):** Confirmado tras el merge de `H72`: `useMisiones.ts` asigna `page: 1`; `useEventosAtpActivos` sincroniza `KanbanFiltros`, `MisionesFiltros` y `AsistenciaSocialFiltros`; `useEventosAsistenciaSocial.ts` mantiene un único canal sin `setData(null)`. Suites aprobadas (`3/3`, `11/11`, `7/7`, `3/3`, `16/16`). | **Alta** | `src/hooks/useMisiones.ts`, `src/hooks/useEventosAtpActivos.ts`, `src/components/mando/KanbanFiltros.tsx`, `src/components/mando/misiones/MisionesFiltros.tsx`, `src/components/asistencia-social/AsistenciaSocialFiltros.tsx`, `src/components/asistencia-social/AsistenciaSocialClient.tsx`, `src/hooks/useEventosAsistenciaSocial.ts` | 14/12/2026 02:07 | `CORREGIDO` | 17/12/2026 21:28 | `fix(web): corregir deduplicacion de baja ATP, reactividad de filtros y estandar visual (H63)` |
| `BUG-H63-WEB-04` | **Reactivación del botón destructivo al cerrar alerta `409`, ausencia de guarda síncrona anti doble clic y lectura insegura de `totales`:** Cerrar `InlineNotice` borraba `dependencias` re-habilitando `"Sí, dar de baja"`; faltaba `useRef` en `handleConfirmar` y defensa ante `409` sin `totales`. **Validación Re-Test (`17/12/2026 21:28`):** `onClose` de `InlineNotice` limpia solo `errorMensaje` conservando el listado y bloqueo; guarda síncrona `eliminandoRef = useRef(false)` y helper `normalizarDependencias` verificados en `EventoAtpEliminarModal.test.tsx` (`10/10`). | **Alta** | `src/components/admin/eventos-atp/EventoAtpEliminarModal.tsx`, `src/components/admin/eventos-atp/__tests__/EventoAtpEliminarModal.test.tsx` | 14/12/2026 02:07 | `CORREGIDO` | 17/12/2026 21:28 | `fix(web): corregir deduplicacion de baja ATP, reactividad de filtros y estandar visual (H63)` |
| `BUG-H63-WEB-05` | **Incumplimiento visual (`GEMINI.md` §3), contradicción de mensajes frente a CA-3/CA-5 y recorte de motivos `403`:** El modal usaba `<h4>` y `.estadoBadge` con `border-radius: 3px` y enums crudos; el toast contradecía la regla CA-3/CA-5; y `eliminarEventoAtp` descartaba motivos `403` específicos. **Validación Re-Test (`17/12/2026 21:28`):** Modal migrado a `<Heading>` y `<Chip size="sm">` (`border-radius: 0px`) en Sentence Case; copy/regla alineados con bloqueo exclusivo de operaciones activas (CA-3) preservando históricos (CA-5); `eventosAtpService.ts` preserva motivos `403` del servidor; manual y arquitectura citan `101_evento_atp_baja_logica.ts`. | **Media** | `src/components/admin/eventos-atp/EventoAtpEliminarModal.tsx`, `src/components/admin/eventos-atp/EventoAtpEliminarModal.module.css`, `src/services/eventosAtpService.ts`, `docs/manuals/H63-eliminar-evento-atp.md`, `docs/architecture/eventos-atp.md` | 14/12/2026 02:07 | `CORREGIDO` | 17/12/2026 21:28 | `fix(web): corregir deduplicacion de baja ATP, reactividad de filtros y estandar visual (H63)` |

---

## 3. Matriz Consolidada de Casos de Prueba (13 Columnas)

| ID Caso | Título del Caso de Prueba | Tipo de Prueba | Nivel | Prioridad | Precondición | Datos de Prueba (Payload / Headers / Query) | Resultado Esperado | Resultado Obtenido | Estado | Fecha / Hora Ejecución | Fecha / Hora Re-Test | Solución / Commit |
|---|---|---|---|---|---|---|---|---|:---:|:---:|:---:|---|
| **BUG-H63-WEB-01** | Sincronización de rama `feature/h63-eliminar-evento-atp` con `origin/develop` y preservación de correcciones H62/H72/OpenAPI | Integración Git / Regresión | Repositorio / Páginas | Crítica | Rama `feature/h63-eliminar-evento-atp` integrada y comparada contra `origin/develop`. | `git rev-list --left-right --count HEAD...origin/develop` y `git merge-tree --write-tree HEAD origin/develop` | Fusión limpia sin conflictos (`0`), preservando funcionalidades de `H62`/`H72`/`H86`/`H19`, `AsistenciaSocialClient`, `VinculoEventoAtpPanel` (`readOnly`) y `api-generated.d.ts` completo. | Verificado en Re-Test Final: el commit integrador resolvió los 4 conflictos frente a `H72`; `git merge-tree` contra `origin/develop` resulta limpio (`0` conflictos) conservando `useMisiones`, `AsistenciaSocialClient`, `VinculoEventoAtpPanel` y OpenAPI completos (`299/299` y `1700/1700` tests). | CORREGIDO | 14/12/2026 02:07 | 17/12/2026 21:28 | chore(web): integrar origin/develop y resolver conflictos de baja logica ATP (H63) |
| **BUG-H63-WEB-02** | Deduplicación de evento WebSocket `evento_atp:eliminado` para el mismo usuario ejecutor en `[id]/page.tsx` y `EventosAtpPage` | Tiempo Real / UX (CA-6) | Página / Socket | Alta | Usuario Administrador autenticado eliminando un Evento ATP sin operaciones activas desde detalle o listado con conexión Socket.io activa en sala `admin`. | `DELETE /api/eventos-atp/50000000-0000-4000-8000-000000000001` seguido de evento socket `evento_atp:eliminado` con `eliminadoPorId === userId` | Un único toast de éxito, una sola redirección (`router.push`) en detalle y un único refresco de tabla en listado sin falso aviso de "otro usuario". | Verificado en Re-Test Final: `EventosAtpPage` (`eliminacionesProcesadasRef`) y `DetalleEventoAtpPage` (`eliminacionProcesadaRef`) deduplican baja local y eco WebSocket discriminando `eliminadoPorId === userId`; `5/5` casos filtrados aprobados. | CORREGIDO | 14/12/2026 02:07 | 17/12/2026 21:28 | fix(web): corregir deduplicacion de baja ATP, reactividad de filtros y estandar visual (H63) |
| **BUG-H63-WEB-03** | Reinicio de paginación a `page: 1` en `useMisiones` y actualización reactiva de `<select>` de Eventos ATP en filtros de Kanban, Misiones y Asistencia Social | Tiempo Real / Funcional (CA-6) | Hook / Componente | Alta | Operador en página 2 de Misiones o con filtros abiertos en Kanban/Misiones/Asistencia Social mientras se emite `evento_atp:eliminado`. | `socket._trigger('evento_atp:eliminado', { id: '50000000-0000-4000-8000-000000000001', ... })` con `page: 2` y filtro activo | `useMisiones` reinicia `page: 1` y consulta `GET /api/misiones?page=1`; `KanbanFiltros`, `MisionesFiltros` y `AsistenciaSocialFiltros` remueven el evento eliminado de sus opciones `<select>`. | Verificado en Re-Test Final: `useMisiones.ts` asigna `page: 1`; `useEventosAtpActivos` (`3/3`) sincroniza los 3 selectores; `useEventosAsistenciaSocial` (`16/16`) mantiene escucha única sin `setData(null)` tras el merge con `H72`. | CORREGIDO | 14/12/2026 02:07 | 17/12/2026 21:28 | fix(web): corregir deduplicacion de baja ATP, reactividad de filtros y estandar visual (H63) |
| **BUG-H63-WEB-04** | Integridad del estado `409 Conflict` al cerrar `InlineNotice`, bloqueo síncrono anti doble envío (`useRef`) y lectura segura de `totales` en `EventoAtpEliminarModal` | Robustez / Concurrencia (CA-2 / CA-3) | Componente Modal | Alta | `EventoAtpEliminarModal` abierto tras recibir `409 Conflict` con operaciones activas o sometido a doble clic rápido en `"Sí, dar de baja"`. | Clic en `button[aria-label="Cerrar notificación"]` tras `409`; doble clic rápido en `btn-confirmar-eliminar-evento-atp`; payload `409` sin `totales` | Al cerrar el aviso se conserva la lista de dependencias y `"Sí, dar de baja"` permanece deshabilitado; doble clic emite una sola petición `DELETE`; payload parcial no rompe el render. | Verificado en Re-Test Final: `onClose` solo limpia `errorMensaje`, `eliminandoRef` bloquea envíos concurrentes y `normalizarDependencias` calcula el total; `3` casos dedicados aprobados en `EventoAtpEliminarModal.test.tsx`. | CORREGIDO | 14/12/2026 02:07 | 17/12/2026 21:28 | fix(web): corregir deduplicacion de baja ATP, reactividad de filtros y estandar visual (H63) |
| **BUG-H63-WEB-05** | Conformidad visual (`GEMINI.md` §3: `<Heading>`, `<Chip>` `0px`, Sentence Case), preservación de `403` y coherencia CA-3/CA-5 | Estándares UI / Regla de Negocio (CA-3 / CA-5) | UI / Servicio / Docs | Media | Inspección de `EventoAtpEliminarModal`, toasts de confirmación en `page.tsx` / `[id]/page.tsx`, `eventosAtpService.ts` (`403`) y manual `H63`. | Render de dependencias `409` (`EN_ATENCION`, `EN_CURSO`, `ATENCION_CUADRILLA`); mensaje toast de éxito post-baja; respuesta `403` con motivo específico | Uso obligatorio de `<Heading>` y `<Chip>` (`border-radius: 0px`) en Sentence Case; copy coherente con bloqueo exclusivo de operaciones activas (CA-3/CA-5); preservación de motivo `403` y migración `101`. | Verificado en Re-Test Final: modal usa `<Heading>` y `<Chip>` (`En atención`, `En curso`, `Atención de cuadrilla`), copy/manual alineados con CA-3/CA-5 y migración `101`, y `eliminarEventoAtp` preserva motivo `403` del servidor. | CORREGIDO | 14/12/2026 02:07 | 17/12/2026 21:28 | fix(web): corregir deduplicacion de baja ATP, reactividad de filtros y estandar visual (H63) |
| **CP-H63-WEB-01** | Visibilidad de acción "Eliminar" en tabla de listado (`/gestion/admin/eventos-atp` y `/admin/eventos-atp`) sin propagar clic al drawer resumen | Funcional / UI (CA-1) | Componente / Página | Crítica | Usuario autenticado con rol Administrador o permiso `eventos_atp:eliminar` en listado con eventos cargados. | Clic en botón `Eliminar el Evento ATP ATP-2026-0001` (`onEliminar` provisto) | Se renderiza botón `Eliminar` por fila; al pulsarlo se abre `EventoAtpEliminarModal` mediante `stopPropagation` sin abrir `EventoAtpResumenDrawer`. | Verificado en Re-Test Final: `EventosAtpTabla.test.tsx` (`6/6`) y `EventosAtpPage.test.tsx` (`15/15`) aprueban sin abrir drawer al pulsar Eliminar. | APROBADO | 14/12/2026 02:07 | 17/12/2026 21:28 | fix(web): evitar apertura del drawer al usar acciones de fila ATP (H63) |
| **CP-H63-WEB-02** | Visibilidad restringida del botón "Eliminar Evento ATP" en cabecera de detalle (`/gestion/admin/eventos-atp/[id]` y `/admin/eventos-atp/[id]`) | Funcional / RBAC (CA-1) | Página | Crítica | Vista de detalle cargada bajo sesión `Administrador` vs sesión `Encargado` con solo `eventos_atp:leer`. | Evaluación de `usePuedeEliminarEventoAtp()` en `DetalleEventoAtpPage` | El botón `Eliminar Evento ATP` aparece únicamente para Administrador o perfiles con `eventos_atp:eliminar`; permanece oculto para Encargado sin permiso. | Verificado en Re-Test Final: `src/app/(admin)/admin/eventos-atp/[id]/__tests__/page.test.tsx` (`16/16` tests aprobados). | APROBADO | 14/12/2026 02:07 | 17/12/2026 21:28 | feat(web): agregar accion y modal de baja de eventos ATP (H63) |
| **CP-H63-WEB-03** | Política RBAC *Fail-Closed* en `usePuedeEliminarEventoAtp` durante hidratación, carga de permisos, sesión real y simulada | Seguridad RBAC (CA-1 / CA-7) | Hook | Crítica | Contextos `AuthContext` y `SimulatedSessionContext` en estados `isMounted: false`, `cargandoPermisos: true`, `Encargado` sin permiso, permiso `eventos_atp:eliminar` y `ADMIN` real. | Tests unitarios de `usePuedeEliminarEventoAtp` (`5/5`) | Retorna `false` durante carga/hidratación o falta de permiso; retorna `true` únicamente para Administrador (`ADMIN`/`ADMINISTRADOR`) o permiso explícito `eventos_atp:eliminar`. | Verificado en Re-Test Final: `src/hooks/__tests__/usePuedeEliminarEventoAtp.test.tsx` (`5/5` tests aprobados). | APROBADO | 14/12/2026 02:07 | 17/12/2026 21:28 | test(web): cubrir modal, permisos y socket de baja ATP (H63) |
| **CP-H63-WEB-04** | Despliegue de advertencia de impacto, resumen del Evento ATP y cierre limpio al cancelar en `EventoAtpEliminarModal` | Funcional / UI (CA-2) | Componente Modal | Crítica | Modal `EventoAtpEliminarModal` abierto con `isOpen={true}` y objeto `evento`. | `{ id: '50000000-...-0001', codigo: 'ATP-2026-0001', nombre: 'Sistema Frontal Mayo 2026', estado: 'ACTIVO' }`; clic en `Cancelar` | Muestra banner de advertencia de baja lógica con protección de historial, código, nombre y estado del evento; al cancelar invoca `onClose` sin llamar a `eliminarEventoAtp`. | Verificado en Re-Test Final: `EventoAtpEliminarModal.test.tsx` (`10/10` tests aprobados). | APROBADO | 14/12/2026 02:07 | 17/12/2026 21:28 | fix(web): corregir deduplicacion de baja ATP, reactividad de filtros y estandar visual (H63) |
| **CP-H63-WEB-05** | Bloqueo visual e interactivo de botones (`Cancelar` y `Sí, dar de baja` -> `Eliminando...`) durante petición en curso | Robustez / UX (CA-2) | Componente Modal | Alta | Promesa pendiente en `eliminarEventoAtp` tras confirmar la acción. | Promesa diferida sin resolver en `vi.mocked(eventosAtpService.eliminarEventoAtp)` | Ambos botones (`Eliminando...` y `Cancelar`) quedan `disabled` y muestran indicador de carga hasta que la promesa resuelve o rechaza. | Verificado en Re-Test Final: `EventoAtpEliminarModal.test.tsx` confirma bloqueo de botones y guarda síncrona anti doble clic. | APROBADO | 14/12/2026 02:07 | 17/12/2026 21:28 | feat(web): agregar accion y modal de baja de eventos ATP (H63) |
| **CP-H63-WEB-06** | Baja lógica exitosa en `eventosAtpService.eliminarEventoAtp` (`DELETE /api/eventos-atp/{id}`), refresco en listado y redirección desde detalle | Integración / Servicio (CA-4) | Servicio / Páginas | Crítica | Respuesta HTTP `200 OK` del cliente tipado `openapi-fetch` con `{ activo: false, eliminadoPorId, eliminadoEn }`. | `apiClient.DELETE('/api/eventos-atp/{id}', { params: { path: { id } } })` -> `200 OK` | Retorna payload con `activo: false`, cierra modal, recarga listado en `EventosAtpPage` y ejecuta `router.push(basePath)` en `[id]/page.tsx` con toast de éxito. | Verificado en Re-Test Final: `eventosAtpService.test.ts` (`27/27`), `EventoAtpEliminarModal.test.tsx` (`10/10`), `EventosAtpPage.test.tsx` (`15/15`) y `page.test.tsx` (`16/16`). | APROBADO | 14/12/2026 02:07 | 17/12/2026 21:28 | feat(web): agregar accion y modal de baja de eventos ATP (H63) |
| **CP-H63-WEB-07** | Captura y despliegue agrupado de bloqueo `HTTP 409 Conflict` (`EVENTO_ATP_CON_OPERACIONES_ACTIVAS`) en servicio y modal | Regla de Negocio / Errores (CA-3) | Servicio / Modal | Crítica | Evento ATP con operaciones activas vinculadas que provoca respuesta `409 Conflict` con `detalles` agrupados. | `error = { statusCode: 409, codigo: 'EVENTO_ATP_CON_OPERACIONES_ACTIVAS', message: '...', detalles: { incidentes, eventosPrevencion, recuperaciones, eventosAsistenciaSocial, misiones, totales } }` | `eliminarEventoAtp` lanza `EventoAtpServiceError` preservando `statusCode: 409` y `dependenciasActivas`; el modal lista los 5 grupos, el total (`Total de operaciones activas`) y deshabilita `"Sí, dar de baja"`. | Verificado en Re-Test Final: `eventosAtpService.test.ts` y `EventoAtpEliminarModal.test.tsx` (`10/10`). | APROBADO | 14/12/2026 02:07 | 17/12/2026 21:28 | fix(web): corregir deduplicacion de baja ATP, reactividad de filtros y estandar visual (H63) |
| **CP-H63-WEB-08** | Manejo institucional de respuestas `401`, `403`, `404` y errores de red en `eliminarEventoAtp` y despliegue en modal | Manejo de Errores / Seguridad (CA-7) | Servicio / Modal | Alta | Respuestas simuladas `401`, `403`, `404` o `TypeError('Failed to fetch')` en `apiClient.DELETE`. | `status = 401`, `403` (con/sin motivo), `404`, rechazo de red | `401` traduce a sesión expirada; `403` cita `eventos_atp:eliminar` preservando motivos específicos del servidor; `404` indica evento inexistente o ya dado de baja; error de red se encapsula en `EventoAtpServiceError`. | Verificado en Re-Test Final: `eventosAtpService.test.ts` (`27/27`) y `EventoAtpEliminarModal.test.tsx` (`10/10`). | APROBADO | 14/12/2026 02:07 | 17/12/2026 21:28 | fix(web): corregir deduplicacion de baja ATP, reactividad de filtros y estandar visual (H63) |
| **CP-H63-WEB-09** | Suscripción de `useEventoAtpEliminadoSocket` a salas `admin`, `encargado` y `mapa`, escucha de `evento_atp:eliminado` y limpieza | Tiempo Real (CA-6) | Hook | Crítica | Hook montado con `enabled: true` vs `enabled: false` sobre instancia `getSocket()`. | `socket._trigger('evento_atp:eliminado', { id, codigo, nombre, activo: false, eliminadoPorId, eliminadoEn })` | Emite `join`/`unirse` para `admin`, `encargado` y `mapa`, invoca `onEliminado(payload)` al recibir evento y libera listeners/salas al desmontar; no emite cuando `enabled: false`. | Verificado en Re-Test Final: `useEventoAtpEliminadoSocket.test.tsx` (`2/2` tests aprobados). | APROBADO | 14/12/2026 02:07 | 17/12/2026 21:28 | test(web): cubrir modal, permisos y socket de baja ATP (H63) |
| **CP-H63-WEB-10** | Actualización reactiva ante `evento_atp:eliminado` en `SelectorEventoAtp`, `useEventosAtpActivos`, Kanban, Misiones, Prevención, Recuperación, Asistencia Social y detalle remoto | Tiempo Real (CA-6) | Hooks / Componentes / Páginas | Alta | Vistas operativas y detalle abiertas mientras otro cliente emite `evento_atp:eliminado`. | `socket._trigger('evento_atp:eliminado', payload)` sobre `SelectorEventoAtp`, `useEventosAtpActivos`, `useEncargadoKanbanSocket`, `usePrevencionSocket`, `useRecuperacionSocket`, `useMisiones`, `AsistenciaSocialClient`, `[id]/page.tsx` | Selectores recargan y retiran el evento eliminado; hooks operativos limpian filtro (`page: 1`) o recargan; detalle remoto redirige al catálogo. | Verificado en Re-Test Final: `26/26` archivos relacionados (`299/299` tests aprobados, incluyendo `AsistenciaSocialClient.test.tsx` `15/15` y `VinculoEventoAtpPanel.test.tsx` `10/10`). | APROBADO | 14/12/2026 02:07 | 17/12/2026 21:28 | chore(web): integrar origin/develop y resolver conflictos de baja logica ATP (H63) |
| **CP-H63-WEB-11** | Alineación contractual OpenAPI de `DELETE /api/eventos-atp/{id}` entre `src/types/api-generated.d.ts`, `src/types/eventoAtp.ts` y `sgrai-api` | Contrato OpenAPI (CA-3 / CA-4 / CA-7) | Tipos / Contrato | Crítica | Comparación del esquema `paths['/api/eventos-atp/{id}']['delete']` en `api-generated.d.ts` frente a `sgrai-api`. | Respuestas `200`, `400`, `401`, `403`, `404`, `409` (`DependenciasActivasEventoAtpSchema`, `EliminarEventoAtpResponseSchema`) | Esquema de parámetro `id`, payload `200` y payload `409` (`statusCode`, `error`, `codigo`, `message`, `detalles`) coinciden exactamente con el backend `sgrai-api` (`42/42` tests API aprobados). | Verificado en Re-Test Final: contrato `DELETE /api/eventos-atp/{id}` preservado tras el merge (`H72` + `H63`) y alineado con `sgrai-api` (`tsc --noEmit` limpio y `5/5` suites API `42/42`). | APROBADO | 14/12/2026 02:07 | 17/12/2026 21:28 | chore(web): integrar origin/develop y resolver conflictos de baja logica ATP (H63) |
| **CP-H63-WEB-12** | Ejecución integral de suite Vitest del repositorio, linter ESLint, verificación de fuentes locales, `tsc --noEmit` y build Next.js | Regresión / CI / Build | Suite Global | Crítica | Árbol Git limpio en rama `feature/h63-eliminar-evento-atp`. | `npx vitest run && npm run lint && grep -rn "next/font/google" src && npx next typegen && npx tsc --noEmit && npm run build` | `100%` de suites pasan, `0` errores y `0` warnings ESLint, `0` imports `next/font/google`, `0` errores `tsc` y compilación Next.js completa. | Verificado en Re-Test Final: `208/208` archivos (`1700/1700` tests, `57.04s`), `npm run lint` (`0` errores, `0` warnings), `0` Google Fonts, `tsc --noEmit` limpio y `npm run build` exitoso (`54/54` rutas en `9.5s`). | APROBADO | 14/12/2026 02:07 | 17/12/2026 21:28 | chore(web): integrar origin/develop y resolver conflictos de baja logica ATP (H63) |
| **CP-H63-WEB-13** | Revisión de documentación de arquitectura (`docs/architecture/eventos-atp.md`) y manual de usuario (`docs/manuals/H63-eliminar-evento-atp.md`) | Documentación | Repositorio | Media | Inspección de `docs/architecture/eventos-atp.md` §8 y `docs/manuals/H63-eliminar-evento-atp.md` frente a `GEMINI.md` §7 y migración `101`. | Revisión de rol, objetivo, pasos en listado/detalle, permisos, manejo de errores, reglas CA-3/CA-5 y referencia a `101_evento_atp_baja_logica.ts` | Documentación completa, alineada con bloqueo de operaciones activas (CA-3), preservación histórica SENAPRED (CA-5) y migración `101`. | Verificado en Re-Test Final: manual y arquitectura reflejan la regla CA-3/CA-5, la deduplicación de socket, `useEventosAtpActivos` y `101_evento_atp_baja_logica.ts`. | APROBADO | 14/12/2026 02:07 | 17/12/2026 21:28 | docs(web): alinear referencias de la migracion H63 con el correlativo 101 |
| **CP-H63-WEB-14** | Validación E2E HTTP/JSON en vivo de `DELETE /api/eventos-atp/{id}` (`401`, `403`, `404`, `409`, `200`) contra `http://localhost:3001` | Integración E2E | API / Web | Crítica | Servicio `sgrai-api` activo y accesible en `http://localhost:3001` con base de datos PostgreSQL migrada. | `curl -i -X DELETE http://localhost:3001/api/eventos-atp/{id}` sin token, con token Call Center, con operaciones activas y sin operaciones activas | Respuestas reales HTTP `401`, `403`, `404`, `409` y `200` desde `sgrai-api` y recepción en vivo de evento Socket.io `evento_atp:eliminado`. | Entorno `sgrai-api` en `http://localhost:3001` continúa inactivo durante el Re-Test Final (`API_HTTP=000`); validación E2E en vivo pendiente de levantar servicio backend en ambiente integrado (`api` verificado con `42/42` tests unitarios). | BLOQUEADO | 14/12/2026 02:07 | (Pendiente) | Pendiente (Entorno sgrai-api inactivo en localhost:3001) |

---

## 4. Bloque TSV para Hoja de Cálculo

````tsv
ID Caso	Título del Caso de Prueba	Tipo de Prueba	Nivel	Prioridad	Precondición	Datos de Prueba (Payload / Headers / Query)	Resultado Esperado	Resultado Obtenido	Estado	Fecha / Hora Ejecución	Fecha / Hora Re-Test	Solución / Commit
BUG-H63-WEB-01	Sincronización de rama feature/h63-eliminar-evento-atp con origin/develop y preservación de correcciones H62/H72/OpenAPI	Integración Git / Regresión	Repositorio / Páginas	Crítica	Rama feature/h63-eliminar-evento-atp integrada y comparada contra origin/develop.	git rev-list --left-right --count HEAD...origin/develop y git merge-tree --write-tree HEAD origin/develop	Fusión limpia sin conflictos (0), preservando funcionalidades de H62/H72/H86/H19, AsistenciaSocialClient, VinculoEventoAtpPanel (readOnly) y api-generated.d.ts completo.	Verificado en Re-Test Final: el commit integrador resolvió los 4 conflictos frente a H72; git merge-tree contra origin/develop resulta limpio (0 conflictos) conservando useMisiones, AsistenciaSocialClient, VinculoEventoAtpPanel y OpenAPI completos (299/299 y 1700/1700 tests).	CORREGIDO	14/12/2026 02:07	17/12/2026 21:28	chore(web): integrar origin/develop y resolver conflictos de baja logica ATP (H63)
BUG-H63-WEB-02	Deduplicación de evento WebSocket evento_atp:eliminado para el mismo usuario ejecutor en [id]/page.tsx y EventosAtpPage	Tiempo Real / UX (CA-6)	Página / Socket	Alta	Usuario Administrador autenticado eliminando un Evento ATP sin operaciones activas desde detalle o listado con conexión Socket.io activa en sala admin.	DELETE /api/eventos-atp/50000000-0000-4000-8000-000000000001 seguido de evento socket evento_atp:eliminado con eliminadoPorId === userId	Un único toast de éxito, una sola redirección (router.push) en detalle y un único refresco de tabla en listado sin falso aviso de "otro usuario".	Verificado en Re-Test Final: EventosAtpPage (eliminacionesProcesadasRef) y DetalleEventoAtpPage (eliminacionProcesadaRef) deduplican baja local y eco WebSocket discriminando eliminadoPorId === userId; 5/5 casos filtrados aprobados.	CORREGIDO	14/12/2026 02:07	17/12/2026 21:28	fix(web): corregir deduplicacion de baja ATP, reactividad de filtros y estandar visual (H63)
BUG-H63-WEB-03	Reinicio de paginación a page: 1 en useMisiones y actualización reactiva de select de Eventos ATP en filtros de Kanban, Misiones y Asistencia Social	Tiempo Real / Funcional (CA-6)	Hook / Componente	Alta	Operador en página 2 de Misiones o con filtros abiertos en Kanban/Misiones/Asistencia Social mientras se emite evento_atp:eliminado.	socket._trigger('evento_atp:eliminado', { id: '50000000-0000-4000-8000-000000000001', ... }) con page: 2 y filtro activo	useMisiones reinicia page: 1 y consulta GET /api/misiones?page=1; KanbanFiltros, MisionesFiltros y AsistenciaSocialFiltros remueven el evento eliminado de sus opciones select.	Verificado en Re-Test Final: useMisiones.ts asigna page: 1; useEventosAtpActivos (3/3) sincroniza los 3 selectores; useEventosAsistenciaSocial (16/16) mantiene escucha única sin setData(null) tras el merge con H72.	CORREGIDO	14/12/2026 02:07	17/12/2026 21:28	fix(web): corregir deduplicacion de baja ATP, reactividad de filtros y estandar visual (H63)
BUG-H63-WEB-04	Integridad del estado 409 Conflict al cerrar InlineNotice, bloqueo síncrono anti doble envío (useRef) y lectura segura de totales en EventoAtpEliminarModal	Robustez / Concurrencia (CA-2 / CA-3)	Componente Modal	Alta	EventoAtpEliminarModal abierto tras recibir 409 Conflict con operaciones activas o sometido a doble clic rápido en "Sí, dar de baja".	Clic en button[aria-label="Cerrar notificación"] tras 409; doble clic rápido en btn-confirmar-eliminar-evento-atp; payload 409 sin totales	Al cerrar el aviso se conserva la lista de dependencias y "Sí, dar de baja" permanece deshabilitado; doble clic emite una sola petición DELETE; payload parcial no rompe el render.	Verificado en Re-Test Final: onClose solo limpia errorMensaje, eliminandoRef bloquea envíos concurrentes y normalizarDependencias calcula el total; 3 casos dedicados aprobados en EventoAtpEliminarModal.test.tsx.	CORREGIDO	14/12/2026 02:07	17/12/2026 21:28	fix(web): corregir deduplicacion de baja ATP, reactividad de filtros y estandar visual (H63)
BUG-H63-WEB-05	Conformidad visual (GEMINI.md §3: Heading, Chip 0px, Sentence Case), preservación de 403 y coherencia CA-3/CA-5	Estándares UI / Regla de Negocio (CA-3 / CA-5)	UI / Servicio / Docs	Media	Inspección de EventoAtpEliminarModal, toasts de confirmación en page.tsx / [id]/page.tsx, eventosAtpService.ts (403) y manual H63.	Render de dependencias 409 (EN_ATENCION, EN_CURSO, ATENCION_CUADRILLA); mensaje toast de éxito post-baja; respuesta 403 con motivo específico	Uso obligatorio de Heading y Chip (border-radius: 0px) en Sentence Case; copy coherente con bloqueo exclusivo de operaciones activas (CA-3/CA-5); preservación de motivo 403 y migración 101.	Verificado en Re-Test Final: modal usa Heading y Chip (En atención, En curso, Atención de cuadrilla), copy/manual alineados con CA-3/CA-5 y migración 101, y eliminarEventoAtp preserva motivo 403 del servidor.	CORREGIDO	14/12/2026 02:07	17/12/2026 21:28	fix(web): corregir deduplicacion de baja ATP, reactividad de filtros y estandar visual (H63)
CP-H63-WEB-01	Visibilidad de acción "Eliminar" en tabla de listado (/gestion/admin/eventos-atp y /admin/eventos-atp) sin propagar clic al drawer resumen	Funcional / UI (CA-1)	Componente / Página	Crítica	Usuario autenticado con rol Administrador o permiso eventos_atp:eliminar en listado con eventos cargados.	Clic en botón Eliminar el Evento ATP ATP-2026-0001 (onEliminar provisto)	Se renderiza botón Eliminar por fila; al pulsarlo se abre EventoAtpEliminarModal mediante stopPropagation sin abrir EventoAtpResumenDrawer.	Verificado en Re-Test Final: EventosAtpTabla.test.tsx (6/6) y EventosAtpPage.test.tsx (15/15) aprueban sin abrir drawer al pulsar Eliminar.	APROBADO	14/12/2026 02:07	17/12/2026 21:28	fix(web): evitar apertura del drawer al usar acciones de fila ATP (H63)
CP-H63-WEB-02	Visibilidad restringida del botón "Eliminar Evento ATP" en cabecera de detalle (/gestion/admin/eventos-atp/[id] y /admin/eventos-atp/[id])	Funcional / RBAC (CA-1)	Página	Crítica	Vista de detalle cargada bajo sesión Administrador vs sesión Encargado con solo eventos_atp:leer.	Evaluación de usePuedeEliminarEventoAtp() en DetalleEventoAtpPage	El botón Eliminar Evento ATP aparece únicamente para Administrador o perfiles con eventos_atp:eliminar; permanece oculto para Encargado sin permiso.	Verificado en Re-Test Final: src/app/(admin)/admin/eventos-atp/[id]/__tests__/page.test.tsx (16/16 tests aprobados).	APROBADO	14/12/2026 02:07	17/12/2026 21:28	feat(web): agregar accion y modal de baja de eventos ATP (H63)
CP-H63-WEB-03	Política RBAC Fail-Closed en usePuedeEliminarEventoAtp durante hidratación, carga de permisos, sesión real y simulada	Seguridad RBAC (CA-1 / CA-7)	Hook	Crítica	Contextos AuthContext y SimulatedSessionContext en estados isMounted: false, cargandoPermisos: true, Encargado sin permiso, permiso eventos_atp:eliminar y ADMIN real.	Tests unitarios de usePuedeEliminarEventoAtp (5/5)	Retorna false durante carga/hidratación o falta de permiso; retorna true únicamente para Administrador (ADMIN/ADMINISTRADOR) o permiso explícito eventos_atp:eliminar.	Verificado en Re-Test Final: src/hooks/__tests__/usePuedeEliminarEventoAtp.test.tsx (5/5 tests aprobados).	APROBADO	14/12/2026 02:07	17/12/2026 21:28	test(web): cubrir modal, permisos y socket de baja ATP (H63)
CP-H63-WEB-04	Despliegue de advertencia de impacto, resumen del Evento ATP y cierre limpio al cancelar en EventoAtpEliminarModal	Funcional / UI (CA-2)	Componente Modal	Crítica	Modal EventoAtpEliminarModal abierto con isOpen={true} y objeto evento.	{ id: '50000000-...-0001', codigo: 'ATP-2026-0001', nombre: 'Sistema Frontal Mayo 2026', estado: 'ACTIVO' }; clic en Cancelar	Muestra banner de advertencia de baja lógica con protección de historial, código, nombre y estado del evento; al cancelar invoca onClose sin llamar a eliminarEventoAtp.	Verificado en Re-Test Final: EventoAtpEliminarModal.test.tsx (10/10 tests aprobados).	APROBADO	14/12/2026 02:07	17/12/2026 21:28	fix(web): corregir deduplicacion de baja ATP, reactividad de filtros y estandar visual (H63)
CP-H63-WEB-05	Bloqueo visual e interactivo de botones (Cancelar y Sí, dar de baja -> Eliminando...) durante petición en curso	Robustez / UX (CA-2)	Componente Modal	Alta	Promesa pendiente en eliminarEventoAtp tras confirmar la acción.	Promesa diferida sin resolver en vi.mocked(eventosAtpService.eliminarEventoAtp)	Ambos botones (Eliminando... y Cancelar) quedan disabled y muestran indicador de carga hasta que la promesa resuelve o rechaza.	Verificado en Re-Test Final: EventoAtpEliminarModal.test.tsx confirma bloqueo de botones y guarda síncrona anti doble clic.	APROBADO	14/12/2026 02:07	17/12/2026 21:28	feat(web): agregar accion y modal de baja de eventos ATP (H63)
CP-H63-WEB-06	Baja lógica exitosa en eventosAtpService.eliminarEventoAtp (DELETE /api/eventos-atp/{id}), refresco en listado y redirección desde detalle	Integración / Servicio (CA-4)	Servicio / Páginas	Crítica	Respuesta HTTP 200 OK del cliente tipado openapi-fetch con { activo: false, eliminadoPorId, eliminadoEn }.	apiClient.DELETE('/api/eventos-atp/{id}', { params: { path: { id } } }) -> 200 OK	Retorna payload con activo: false, cierra modal, recarga listado en EventosAtpPage y ejecuta router.push(basePath) en [id]/page.tsx con toast de éxito.	Verificado en Re-Test Final: eventosAtpService.test.ts (27/27), EventoAtpEliminarModal.test.tsx (10/10), EventosAtpPage.test.tsx (15/15) y page.test.tsx (16/16).	APROBADO	14/12/2026 02:07	17/12/2026 21:28	feat(web): agregar accion y modal de baja de eventos ATP (H63)
CP-H63-WEB-07	Captura y despliegue agrupado de bloqueo HTTP 409 Conflict (EVENTO_ATP_CON_OPERACIONES_ACTIVAS) en servicio y modal	Regla de Negocio / Errores (CA-3)	Servicio / Modal	Crítica	Evento ATP con operaciones activas vinculadas que provoca respuesta 409 Conflict con detalles agrupados.	error = { statusCode: 409, codigo: 'EVENTO_ATP_CON_OPERACIONES_ACTIVAS', message: '...', detalles: { incidentes, eventosPrevencion, recuperaciones, eventosAsistenciaSocial, misiones, totales } }	eliminarEventoAtp lanza EventoAtpServiceError preservando statusCode: 409 y dependenciasActivas; el modal lista los 5 grupos, el total (Total de operaciones activas) y deshabilita "Sí, dar de baja".	Verificado en Re-Test Final: eventosAtpService.test.ts y EventoAtpEliminarModal.test.tsx (10/10).	APROBADO	14/12/2026 02:07	17/12/2026 21:28	fix(web): corregir deduplicacion de baja ATP, reactividad de filtros y estandar visual (H63)
CP-H63-WEB-08	Manejo institucional de respuestas 401, 403, 404 y errores de red en eliminarEventoAtp y despliegue en modal	Manejo de Errores / Seguridad (CA-7)	Servicio / Modal	Alta	Respuestas simuladas 401, 403, 404 o TypeError('Failed to fetch') en apiClient.DELETE.	status = 401, 403 (con/sin motivo), 404, rechazo de red	401 traduce a sesión expirada; 403 cita eventos_atp:eliminar preservando motivos específicos del servidor; 404 indica evento inexistente o ya dado de baja; error de red se encapsula en EventoAtpServiceError.	Verificado en Re-Test Final: eventosAtpService.test.ts (27/27) y EventoAtpEliminarModal.test.tsx (10/10).	APROBADO	14/12/2026 02:07	17/12/2026 21:28	fix(web): corregir deduplicacion de baja ATP, reactividad de filtros y estandar visual (H63)
CP-H63-WEB-09	Suscripción de useEventoAtpEliminadoSocket a salas admin, encargado y mapa, escucha de evento_atp:eliminado y limpieza	Tiempo Real (CA-6)	Hook	Crítica	Hook montado con enabled: true vs enabled: false sobre instancia getSocket().	socket._trigger('evento_atp:eliminado', { id, codigo, nombre, activo: false, eliminadoPorId, eliminadoEn })	Emite join/unirse para admin, encargado y mapa, invoca onEliminado(payload) al recibir evento y libera listeners/salas al desmontar; no emite cuando enabled: false.	Verificado en Re-Test Final: useEventoAtpEliminadoSocket.test.tsx (2/2 tests aprobados).	APROBADO	14/12/2026 02:07	17/12/2026 21:28	test(web): cubrir modal, permisos y socket de baja ATP (H63)
CP-H63-WEB-10	Actualización reactiva ante evento_atp:eliminado en SelectorEventoAtp, useEventosAtpActivos, Kanban, Misiones, Prevención, Recuperación, Asistencia Social y detalle remoto	Tiempo Real (CA-6)	Hooks / Componentes / Páginas	Alta	Vistas operativas y detalle abiertas mientras otro cliente emite evento_atp:eliminado.	socket._trigger('evento_atp:eliminado', payload) sobre SelectorEventoAtp, useEventosAtpActivos, useEncargadoKanbanSocket, usePrevencionSocket, useRecuperacionSocket, useMisiones, AsistenciaSocialClient, [id]/page.tsx	Selectores recargan y retiran el evento eliminado; hooks operativos limpian filtro (page: 1) o recargan; detalle remoto redirige al catálogo.	Verificado en Re-Test Final: 26/26 archivos relacionados (299/299 tests aprobados, incluyendo AsistenciaSocialClient.test.tsx 15/15 y VinculoEventoAtpPanel.test.tsx 10/10).	APROBADO	14/12/2026 02:07	17/12/2026 21:28	chore(web): integrar origin/develop y resolver conflictos de baja logica ATP (H63)
CP-H63-WEB-11	Alineación contractual OpenAPI de DELETE /api/eventos-atp/{id} entre src/types/api-generated.d.ts, src/types/eventoAtp.ts y sgrai-api	Contrato OpenAPI (CA-3 / CA-4 / CA-7)	Tipos / Contrato	Crítica	Comparación del esquema paths['/api/eventos-atp/{id}']['delete'] en api-generated.d.ts frente a sgrai-api.	Respuestas 200, 400, 401, 403, 404, 409 (DependenciasActivasEventoAtpSchema, EliminarEventoAtpResponseSchema)	Esquema de parámetro id, payload 200 y payload 409 (statusCode, error, codigo, message, detalles) coinciden exactamente con el backend sgrai-api (42/42 tests API aprobados).	Verificado en Re-Test Final: contrato DELETE /api/eventos-atp/{id} preservado tras el merge (H72 + H63) y alineado con sgrai-api (tsc --noEmit limpio y 5/5 suites API 42/42).	APROBADO	14/12/2026 02:07	17/12/2026 21:28	chore(web): integrar origin/develop y resolver conflictos de baja logica ATP (H63)
CP-H63-WEB-12	Ejecución integral de suite Vitest del repositorio, linter ESLint, verificación de fuentes locales, tsc --noEmit y build Next.js	Regresión / CI / Build	Suite Global	Crítica	Árbol Git limpio en rama feature/h63-eliminar-evento-atp.	npx vitest run && npm run lint && grep -rn "next/font/google" src && npx next typegen && npx tsc --noEmit && npm run build	100% de suites pasan, 0 errores y 0 warnings ESLint, 0 imports next/font/google, 0 errores tsc y compilación Next.js completa.	Verificado en Re-Test Final: 208/208 archivos (1700/1700 tests, 57.04s), npm run lint (0 errores, 0 warnings), 0 Google Fonts, tsc --noEmit limpio y npm run build exitoso (54/54 rutas en 9.5s).	APROBADO	14/12/2026 02:07	17/12/2026 21:28	chore(web): integrar origin/develop y resolver conflictos de baja logica ATP (H63)
CP-H63-WEB-13	Revisión de documentación de arquitectura (docs/architecture/eventos-atp.md) y manual de usuario (docs/manuals/H63-eliminar-evento-atp.md)	Documentación	Repositorio	Media	Inspección de docs/architecture/eventos-atp.md §8 y docs/manuals/H63-eliminar-evento-atp.md frente a GEMINI.md §7 y migración 101.	Revisión de rol, objetivo, pasos en listado/detalle, permisos, manejo de errores, reglas CA-3/CA-5 y referencia a 101_evento_atp_baja_logica.ts	Documentación completa, alineada con bloqueo de operaciones activas (CA-3), preservación histórica SENAPRED (CA-5) y migración 101.	Verificado en Re-Test Final: manual y arquitectura reflejan la regla CA-3/CA-5, la deduplicación de socket, useEventosAtpActivos y 101_evento_atp_baja_logica.ts.	APROBADO	14/12/2026 02:07	17/12/2026 21:28	docs(web): alinear referencias de la migracion H63 con el correlativo 101
CP-H63-WEB-14	Validación E2E HTTP/JSON en vivo de DELETE /api/eventos-atp/{id} (401, 403, 404, 409, 200) contra http://localhost:3001	Integración E2E	API / Web	Crítica	Servicio sgrai-api activo y accesible en http://localhost:3001 con base de datos PostgreSQL migrada.	curl -i -X DELETE http://localhost:3001/api/eventos-atp/{id} sin token, con token Call Center, con operaciones activas y sin operaciones activas	Respuestas reales HTTP 401, 403, 404, 409 y 200 desde sgrai-api y recepción en vivo de evento Socket.io evento_atp:eliminado.	Entorno sgrai-api en http://localhost:3001 continúa inactivo durante el Re-Test Final (API_HTTP=000); validación E2E en vivo pendiente de levantar servicio backend en ambiente integrado (api verificado con 42/42 tests unitarios).	BLOQUEADO	14/12/2026 02:07	(Pendiente)	Pendiente (Entorno sgrai-api inactivo en localhost:3001)
````

---

## 5. Guía de Ejecución y Replicabilidad Paso a Paso

### 5.1. Pruebas Automatizadas del Módulo HU-63, H72 y Consumidores Reactivos (Vitest — Re-Test Final `17/12/2026`)

```bash
npx vitest run \
  src/services/__tests__/eventosAtpService.test.ts \
  src/hooks/__tests__/usePuedeEliminarEventoAtp.test.tsx \
  src/hooks/__tests__/usePuedeLeerEventoAtp.test.tsx \
  src/hooks/__tests__/useEventoAtpEliminadoSocket.test.tsx \
  src/hooks/__tests__/useEventosAtpActivos.test.ts \
  src/hooks/__tests__/useEventosAtpListado.test.ts \
  src/hooks/__tests__/useEncargadoKanbanSocket.test.ts \
  src/hooks/__tests__/useEventosAsistenciaSocial.test.ts \
  src/hooks/__tests__/usePrevencionSocket.test.ts \
  src/hooks/__tests__/useRecuperacionSocket.test.ts \
  src/hooks/__tests__/useMisiones.test.ts \
  src/components/admin/eventos-atp/__tests__/EventoAtpEliminarModal.test.tsx \
  src/components/admin/eventos-atp/__tests__/EventosAtpTabla.test.tsx \
  src/components/admin/eventos-atp/__tests__/EventoAtpResumenDrawer.test.tsx \
  src/components/eventos-atp/__tests__/SelectorEventoAtp.test.tsx \
  src/components/eventos-atp/__tests__/VinculoEventoAtpPanel.test.tsx \
  src/components/mando/__tests__/IncidenteDetalleDrawer.test.tsx \
  src/components/mando/__tests__/KanbanFiltros.test.tsx \
  src/components/mando/misiones/__tests__/MisionesModal.test.tsx \
  src/components/asistencia-social/__tests__/AsistenciaSocialFiltros.test.tsx \
  src/components/asistencia-social/__tests__/AsistenciaSocialClient.test.tsx \
  src/components/asistencia-social/__tests__/AsistenciaSocialTabla.test.tsx \
  src/components/asistencia-social/__tests__/EventoAsistenciaSocialDetalleModal.test.tsx \
  src/components/asistencia-social/__tests__/ModalFinalizarCasoSocial.test.tsx \
  "src/app/(admin)/admin/eventos-atp/__tests__/EventosAtpPage.test.tsx" \
  "src/app/(admin)/admin/eventos-atp/[id]/__tests__/page.test.tsx"
```

**Evidencia real obtenida (`17/12/2026`):**
```text
 ✓ src/hooks/__tests__/useEventosAtpActivos.test.ts (3 tests) 180ms
 ✓ src/components/asistencia-social/__tests__/ModalFinalizarCasoSocial.test.tsx (6 tests) 268ms
 ✓ src/components/admin/eventos-atp/__tests__/EventoAtpEliminarModal.test.tsx (10 tests) 443ms
 ✓ src/components/asistencia-social/__tests__/AsistenciaSocialTabla.test.tsx (7 tests) 588ms
 ✓ src/hooks/__tests__/usePuedeEliminarEventoAtp.test.tsx (5 tests) 22ms
 ✓ src/hooks/__tests__/useEventoAtpEliminadoSocket.test.tsx (2 tests) 16ms
 ✓ src/services/__tests__/eventosAtpService.test.ts (27 tests) 17ms
 ✓ src/hooks/__tests__/useEncargadoKanbanSocket.test.ts (31 tests) 86ms
 ✓ src/hooks/__tests__/useEventosAtpListado.test.ts (3 tests) 85ms
 ✓ src/hooks/__tests__/usePrevencionSocket.test.ts (8 tests) 30ms
 ✓ src/hooks/__tests__/useMisiones.test.ts (5 tests) 695ms
 ✓ src/hooks/__tests__/usePuedeLeerEventoAtp.test.tsx (8 tests) 22ms
 ✓ src/hooks/__tests__/useEventosAsistenciaSocial.test.ts (16 tests) 1030ms
 ✓ src/hooks/__tests__/useRecuperacionSocket.test.ts (13 tests) 35ms
 ✓ src/components/asistencia-social/__tests__/AsistenciaSocialFiltros.test.tsx (3 tests) 299ms
 ✓ src/components/asistencia-social/__tests__/EventoAsistenciaSocialDetalleModal.test.tsx (11 tests) 652ms
 ✓ src/components/eventos-atp/__tests__/SelectorEventoAtp.test.tsx (7 tests) 294ms
 ✓ src/components/asistencia-social/__tests__/AsistenciaSocialClient.test.tsx (15 tests) 1304ms
 ✓ src/components/eventos-atp/__tests__/VinculoEventoAtpPanel.test.tsx (10 tests) 331ms
 ✓ src/components/mando/__tests__/KanbanFiltros.test.tsx (11 tests) 562ms
 ✓ src/components/admin/eventos-atp/__tests__/EventosAtpTabla.test.tsx (6 tests) 242ms
 ✓ src/components/admin/eventos-atp/__tests__/EventoAtpResumenDrawer.test.tsx (7 tests) 430ms
 ✓ src/components/mando/misiones/__tests__/MisionesModal.test.tsx (7 tests) 342ms
 ✓ src/app/(admin)/admin/eventos-atp/[id]/__tests__/page.test.tsx (16 tests) 466ms
 ✓ src/app/(admin)/admin/eventos-atp/__tests__/EventosAtpPage.test.tsx (15 tests) 1026ms
 ✓ src/components/mando/__tests__/IncidenteDetalleDrawer.test.tsx (47 tests) 2471ms

 Test Files  26 passed (26)
      Tests  299 passed (299)
   Duration  9.77s
```

#### Ejecución individual de casos de Re-Test (`npm test -- -t "..."`)

```bash
npm test -- "src/app/(admin)/admin/eventos-atp/__tests__/EventosAtpPage.test.tsx" -t "BUG-H63-WEB-02"
npm test -- "src/app/(admin)/admin/eventos-atp/[id]/__tests__/page.test.tsx" -t "BUG-H63-WEB-02"
npm test -- src/hooks/__tests__/useEventosAtpActivos.test.ts -t "BUG-H63-WEB-03"
npm test -- src/components/admin/eventos-atp/__tests__/EventoAtpEliminarModal.test.tsx -t "BUG-H63-WEB-04|BUG-H63-WEB-05"
```

**Evidencia real obtenida en consola (`17/12/2026`):**
```text
 ✓ src/app/(admin)/admin/eventos-atp/__tests__/EventosAtpPage.test.tsx (15 tests | 12 skipped) 297ms
   ✓ Página de Eventos ATP (H62) > BUG-H63-WEB-02: la baja local refresca el listado una sola vez y emite un único toast 210ms
   ✓ Página de Eventos ATP (H62) > BUG-H63-WEB-02: el eco propio del socket no genera aviso de otro usuario ni una segunda consulta 60ms
   ✓ Página de Eventos ATP (H62) > BUG-H63-WEB-02: la baja remota informa el motivo y refresca una sola vez 26ms

 ✓ src/app/(admin)/admin/eventos-atp/[id]/__tests__/page.test.tsx (16 tests | 14 skipped) 168ms
   ✓ DetalleEventoAtpPage (H60) > BUG-H63-WEB-02: la baja local genera un único aviso de éxito y una única redirección 146ms
   ✓ DetalleEventoAtpPage (H60) > BUG-H63-WEB-02: la baja remota avisa que otro usuario realizó la baja 21ms

 ✓ src/hooks/__tests__/useEventosAtpActivos.test.ts (3 tests | 1 skipped) 126ms
   ✓ useEventosAtpActivos (H63) > BUG-H63-WEB-03: retira de inmediato el Evento ATP eliminado en vivo 67ms
   ✓ useEventosAtpActivos (H63) > BUG-H63-WEB-03: recarga el catálogo cuando se crea un Evento ATP 57ms

 ✓ src/components/admin/eventos-atp/__tests__/EventoAtpEliminarModal.test.tsx (10 tests | 6 skipped) 210ms
   ✓ EventoAtpEliminarModal (H63) > BUG-H63-WEB-04: conserva las operaciones activas y el bloqueo al cerrar el aviso del 409 147ms
   ✓ EventoAtpEliminarModal (H63) > BUG-H63-WEB-04: envía una sola petición ante doble clic rápido 15ms
   ✓ EventoAtpEliminarModal (H63) > BUG-H63-WEB-04: renderiza sin errores un 409 con detalle parcial 27ms
   ✓ EventoAtpEliminarModal (H63) > BUG-H63-WEB-05: muestra los estados en Sentence Case con Chip plano 20ms
```

### 5.2. Suite Completa, Análisis Estático, Tipado, Compilación y Sincronización Git

```bash
npx vitest run
grep -rn "next/font/google" src || echo "OK: sin Google Fonts"
npm run lint
rm -rf .next/types && npx next typegen && npx tsc --noEmit
npm run build
git rev-list --left-right --count HEAD...origin/develop
git merge-tree --write-tree HEAD origin/develop >/dev/null 2>&1 && echo "WEB_HEAD_MERGE=CLEAN" || echo "WEB_HEAD_MERGE=CONFLICT"
```

**Evidencias reales obtenidas (`17/12/2026`):**
```text
npx vitest run: Test Files 208 passed (208) | Tests 1700 passed (1700) | Duration 57.04s
grep -rn "next/font/google" src: OK: sin Google Fonts
npm run lint: 0 errors, 0 warnings
npx next typegen && npx tsc --noEmit: ✓ Types generated successfully; Exit code 0
npm run build: ✓ Compiled successfully in 9.5s; Generating static pages (54/54)
git rev-list --left-right --count HEAD...origin/develop: 14	27
git merge-tree --write-tree HEAD origin/develop: WEB_HEAD_MERGE=CLEAN
```

### 5.3. Verificación Contractual en `sgrai-api` y Comandos cURL Replicables

> **Condición de entorno:** Durante la ejecución del Re-Test Final en `sgrai-web`, el servicio `sgrai-api` en `http://localhost:3001` no se encontraba activo (`API_HTTP=000` al consultar `GET /openapi.json`). Se ejecutaron y aprobaron las pruebas automatizadas del endpoint `DELETE /api/eventos-atp/[id]`, servicios, repositorios de validación de baja y eventos Socket.io en el repositorio hermano `api` (`5 test files, 42/42 tests passed` en `644ms`), quedando el caso `CP-H63-WEB-14` en estado `BLOQUEADO` hasta ejecutar la batería cURL en un ambiente integrado con `sgrai-api` + PostgreSQL activos.

```bash
# 1. Autenticación como Administrador
ADMIN_TOKEN=$(curl -s -X POST "http://localhost:3001/api/seguridad/login" \
  -H "Content-Type: application/json" \
  -d '{"identificador":"admin@valdivia.cl","password":"<PASSWORD_ADMIN>"}' \
  | node -e "const d=JSON.parse(require('fs').readFileSync(0,'utf8')); console.log(d.data?.token || d.token || '');")

# 2. Petición anónima sin Authorization (Esperado: HTTP 401 Unauthorized)
curl -i -s -X DELETE "http://localhost:3001/api/eventos-atp/50000000-0000-4000-8000-000000000001"

# 3. Petición con rol sin permiso eventos_atp:eliminar (Esperado: HTTP 403 Forbidden)
curl -i -s -X DELETE "http://localhost:3001/api/eventos-atp/50000000-0000-4000-8000-000000000001" \
  -H "Authorization: Bearer <TOKEN_JWT_CALL_CENTER>"

# 4. Baja de Evento ATP con operaciones activas vinculadas (Esperado: HTTP 409 Conflict)
curl -i -s -X DELETE "http://localhost:3001/api/eventos-atp/50000000-0000-4000-8000-000000000001" \
  -H "Authorization: Bearer $ADMIN_TOKEN"

# 5. Baja lógica exitosa de Evento ATP sin operaciones activas (Esperado: HTTP 200 OK)
curl -i -s -X DELETE "http://localhost:3001/api/eventos-atp/50000000-0000-4000-8000-000000000002" \
  -H "Authorization: Bearer $ADMIN_TOKEN"

# 6. Reintento sobre Evento ATP ya dado de baja (Esperado: HTTP 404 Not Found)
curl -i -s -X DELETE "http://localhost:3001/api/eventos-atp/50000000-0000-4000-8000-000000000002" \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```

**Respuestas contractuales definidas por el esquema OpenAPI (`src/types/api-generated.d.ts`):**
```json
// HTTP 409 Conflict
{
  "statusCode": 409,
  "error": "Conflict",
  "codigo": "EVENTO_ATP_CON_OPERACIONES_ACTIVAS",
  "message": "No es posible dar de baja el Evento ATP 'ATP-2026-0001' porque mantiene operaciones activas vinculadas: ...",
  "detalles": {
    "incidentes": [{ "id": "...", "codigo": "INC-2026-0001", "nombre": "Inundación", "estado": "EN_ATENCION" }],
    "eventosPrevencion": [],
    "recuperaciones": [],
    "eventosAsistenciaSocial": [],
    "misiones": [],
    "totales": { "incidentes": 1, "eventosPrevencion": 0, "recuperaciones": 0, "eventosAsistenciaSocial": 0, "misiones": 0, "total": 1 }
  }
}

// HTTP 200 OK
{
  "message": "Evento ATP dado de baja lógicamente exitosamente.",
  "data": {
    "id": "50000000-0000-4000-8000-000000000002",
    "codigo": "ATP-2026-0002",
    "nombre": "Alerta preventiva de prueba",
    "activo": false,
    "eliminadoPorId": "00000000-0000-4000-8000-000000000001",
    "eliminadoEn": "2026-12-17T21:28:00.000Z"
  }
}
```

---

## 6. Matriz de Trazabilidad de Criterios de Aceptación (CA)

| Criterio de Aceptación (CA) | Casos Asociados | Estado QA | Observaciones Técnicas |
|---|---|:---:|---|
| **CA-1:** El sistema debe proveer una acción de eliminación en el listado y detalle del evento ATP, restringida al rol Administrador. | `CP-H63-WEB-01`, `CP-H63-WEB-02`, `CP-H63-WEB-03`, `BUG-H63-WEB-01` | 🟢 **CUMPLIDO** | Acción implementada en `EventosAtpTabla` y `[id]/page.tsx` con guarda `usePuedeEliminarEventoAtp` (*Fail-Closed*) y conflictos con `origin/develop` resueltos limpiamente (`BUG-H63-WEB-01` cerrado). |
| **CA-2:** Al solicitar la eliminación, debe mostrarse un modal de confirmación advirtiendo sobre el impacto de la acción y solicitando confirmación explícita. | `CP-H63-WEB-04`, `CP-H63-WEB-05`, `BUG-H63-WEB-04`, `BUG-H63-WEB-05` | 🟢 **CUMPLIDO** | `EventoAtpEliminarModal` conserva el detalle `409` al cerrar el banner, aplica `eliminandoRef` síncrono anti doble envío y cumple `GEMINI.md` §3 con `<Heading>` y `<Chip>` planos en Sentence Case. |
| **CA-3:** Validación crítica de negocio en backend: si el evento ATP tiene entidades vinculadas activas (incidentes no en `RESUELTO` o `NO_ABORDABLE`, eventos de recuperación en ejecución o misiones en curso), la API debe rechazar la eliminación con código `409 Conflict` y un mensaje detallado indicando los elementos activos que impiden la baja. | `CP-H63-WEB-07`, `CP-H63-WEB-11`, `CP-H63-WEB-14`, `BUG-H63-WEB-04`, `BUG-H63-WEB-05` | 🟡 **PARCIAL (BLOQUEADO EN VIVO)** | Alineación completa entre `sgrai-api` (`42/42` tests) y `sgrai-web` (`EventoAtpEliminarModal` agrupa los 5 tipos con `normalizarDependencias`); pendiente validación HTTP en vivo (`CP-H63-WEB-14`, `API_HTTP=000`). |
| **CA-4:** Si no existen operaciones activas, la eliminación debe ser estrictamente lógica, aplicando `eliminado_en = CURRENT_TIMESTAMP`, `eliminado_por_id = usuario.id` y `activo = false` en la tabla `evento_atp`. | `CP-H63-WEB-06`, `CP-H63-WEB-11`, `CP-H63-WEB-14` | 🟡 **PARCIAL (BLOQUEADO EN VIVO)** | El cliente `eventosAtpService.eliminarEventoAtp` consume `DELETE /api/eventos-atp/{id}` y procesa `{ activo: false, eliminadoPorId, eliminadoEn }` conforme al contrato OpenAPI y pruebas unitarias de `sgrai-api` (`42/42`); pendiente prueba HTTP en vivo (`CP-H63-WEB-14`). |
| **CA-5:** Las relaciones históricas de incidentes o eventos ya resueltos con el `evento_atp_id` deben preservarse íntegras con fines de auditoría y reportería SENAPRED. | `CP-H63-WEB-06`, `CP-H63-WEB-13`, `BUG-H63-WEB-05` | 🟢 **CUMPLIDO** | `sgrai-api` solo bloquea operaciones activas preservando vínculos históricos cerrados, y `sgrai-web` alinea advertencia del modal, toasts, arquitectura y manual `H63-eliminar-evento-atp.md` (`BUG-H63-WEB-05` cerrado). |
| **CA-6:** El sistema debe emitir el evento WebSocket `evento_atp:eliminado` a las salas `admin`, `encargado` y `mapa` para actualizar las interfaces reactivamente. | `CP-H63-WEB-09`, `CP-H63-WEB-10`, `BUG-H63-WEB-01`, `BUG-H63-WEB-02`, `BUG-H63-WEB-03` | 🟢 **CUMPLIDO (EN CLIENTE Y API UNITARIO)** | Deduplicación de emisor, `page: 1` en `useMisiones`, `useEventosAtpActivos` en los 3 selectores e integración limpia con `H72` (`AsistenciaSocialClient` / `useEventosAsistenciaSocial`) verificados con `26/26` suites web (`299/299`) y `evento-atp.test.ts` en `sgrai-api`. |
| **CA-7:** El endpoint `DELETE /api/eventos-atp/{id}` debe requerir el permiso RBAC `eventos_atp:eliminar`. | `CP-H63-WEB-03`, `CP-H63-WEB-08`, `CP-H63-WEB-11`, `CP-H63-WEB-14` | 🟢 **CUMPLIDO (EN CLIENTE, CONTRATO Y API UNITARIO)** | `usePuedeEliminarEventoAtp` aplica *Fail-Closed*, `eventosAtpService` preserva motivos específicos `403` citando `eventos_atp:eliminar` y el contrato OpenAPI lo exige explícitamente; pendiente prueba HTTP en vivo (`CP-H63-WEB-14`). |
