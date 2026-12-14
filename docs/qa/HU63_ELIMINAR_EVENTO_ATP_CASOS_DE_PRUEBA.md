# Informe de Auditoría Técnica y Matriz de Casos de Prueba (QA): HU-63 — Baja Lógica de Eventos ATP (Frontend Web)

> **Documento Oficial de Aseguramiento de Calidad (QA) — Frontend Web**  
> **Proyecto:** Sistema de Gestión de Recursos para Atención de Incidentes (SGRAI) — Dirección de Gestión de Riesgos de Desastres, Municipalidad de Valdivia.  
> **Módulo:** Administración y Gestión Territorial / Eventos de Alerta Temprana Preventiva (`sgrai-web` — `/gestion/admin/eventos-atp`, `/gestion/admin/eventos-atp/[id]`, `/admin/eventos-atp`, `/admin/eventos-atp/[id]` y consumidores reactivos en Centro de Mando, Misiones, Prevención, Recuperación y Asistencia Social).  
> **Historia de Usuario:** HU-63 — *"Como Administrador quiero eliminar mediante baja lógica un evento ATP que haya sido registrado por error o ya no sea requerido para mantener el sistema con registros depurados y consistentes, preservando la trazabilidad histórica e impidiendo la eliminación accidental de alertas con operaciones activas."*  
> **Desarrollador Asignado:** Jonagu1  
> **Aplicación Cliente Auditada:** `sgrai-web` (Next.js 16.3.4 App Router + React 19 + TypeScript + CSS Modules + Vitest v3.2.7 + Testing Library + `openapi-fetch` + `socket.io-client`).  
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
>  
> **Fecha de Auditoría Inicial QA:** 14 de Diciembre de 2026 02:07  
> **Estado de Dictamen:** 🔴 **RECHAZADO — PENDIENTE DE CORRECCIÓN (5 Defectos Abiertos: 1 Crítico, 3 Altos, 1 Medio — 1 Caso Bloqueado por Entorno)**

---

## 1. Resumen Ejecutivo de Auditoría QA

Durante la auditoría técnica, inspección de rama y ejecución de pruebas sobre `feature/h63-eliminar-evento-atp` en el repositorio `sgrai-web`, se verificó que la suite unitaria del módulo (`17` archivos, `176/176` tests), la suite global del repositorio (`175` archivos, `1313/1313` tests), `npm run lint` (`0` errores), `npx next typegen && npx tsc --noEmit` (`0` errores) y `npm run build` (`51/51` rutas) compilan y ejecutan sin errores en entorno aislado con mocks.

No obstante, la inspección forense de código, flujo de estado, integración con `origin/develop`, contratos WebSocket y reglas de negocio detectó **5 defectos reales abiertos** (`BUG-H63-WEB-01` a `BUG-H63-WEB-05`) que impiden aprobar el Pull Request hacia `develop`:

1. **Rama desfasada frente a `origin/develop` (`BUG-H63-WEB-01` — Crítica):** `feature/h63-eliminar-evento-atp` presenta `197` commits de retraso respecto a `origin/develop` y `12` archivos en conflicto (`git merge-tree`), reintroduciendo regresiones ya resueltas en H62 (`panelPath` hacia rutas inexistentes `/gestion/admin` y `/admin` -> 404, omisión de control `403` y consultas innecesarias en detalle para perfil solo lectura, omisión de `toIsoBoundary` y botón Reintentar en catálogo, y `src/types/api-generated.d.ts` incompleto).
2. **Eco WebSocket propio y doble recarga (`BUG-H63-WEB-02` — Alta):** Al dar de baja un Evento ATP desde `[id]/page.tsx`, la página no distingue si la baja fue ejecutada localmente por el usuario actual, disparando un falso toast de advertencia (`"El Evento ATP ... fue dado de baja por otro usuario"`) junto al toast de éxito y doble `router.push`. En `EventosAtpPage`, la baja local dispara doble petición `GET /api/eventos-atp`.
3. **Bug de paginación en Misiones y selectores sin reactividad ante `evento_atp:eliminado` (`BUG-H63-WEB-03` — Alta):** En `src/hooks/useMisiones.ts`, al eliminarse el Evento ATP filtrado se escribe la propiedad inexistente `pagina: 1` en lugar de `page: 1`, dejando estancada la paginación en páginas posteriores. Adicionalmente, `KanbanFiltros.tsx`, `MisionesFiltros.tsx` y `AsistenciaSocialFiltros.tsx` cargan Eventos ATP solo al montar y nunca limpian de sus opciones `<select>` un Evento ATP eliminado en vivo.
4. **Regresiones funcionales y concurrencia en `EventoAtpEliminarModal.tsx` (`BUG-H63-WEB-04` — Alta):** Al cerrar el `InlineNotice` de error `409 Conflict` (`×`), el manejador ejecuta `setDependencias(null)`, borrando la lista de entidades bloqueantes y **reactivando el botón destructivo `"Sí, dar de baja"`**. Asimismo, falta guarda síncrona (`useRef`) contra doble clic rápido (`double-submit`) y acceso seguro sobre `dependencias.totales`.
5. **Inconsistencia visual (`GEMINI.md` §3) y contradicción textual entre UI/manual y CA-3/CA-5 (`BUG-H63-WEB-05` — Media):** `EventoAtpEliminarModal` utiliza `<h4>` nativo y `.estadoBadge` con `border-radius: 3px` y enums en mayúsculas en vez de `<Heading>` y `<Chip>` con `0px`. Adicionalmente, tras el cambio que bloquea la baja ante cualquier vínculo sin importar estado, los toasts de éxito siguen informando *"Sus vínculos históricos se conservan para auditoría"* cuando el modal exige desvincular todo previamente, generando contradicción directa con CA-3 y CA-5.

| Métrica de Calidad | Resultado Auditoría Inicial (`14/12/2026 02:07`) | Observaciones |
|---|:---:|---|
| **Total de Ítems Evaluados en Matriz** | **19** | `5` Defectos Abiertos + `13` Casos Aprobados + `1` Caso Bloqueado por entorno |
| **Ítems Aprobados (`APROBADO`)** | **13** | Cobertura unitaria/componentes/tipos/build en entorno aislado |
| **Defectos Abiertos (`ABIERTO`)** | **5** | `1` Crítico (`BUG-H63-WEB-01`), `3` Altos (`02`–`04`), `1` Medio (`05`) |
| **Casos Bloqueados (`BLOQUEADO`)** | **1** | `CP-H63-WEB-14`: `sgrai-api` inactivo en `http://localhost:3001` (`API_HTTP=000`) |
| **Tasa de Aprobación (% Pass sobre ejecutables)** | **72.2%** (`13/18`) | Rechazado para merge hasta resolución de defectos y Re-Test |
| **Suites HU-63 y Módulos Afectados (Vitest)** | 🟢 **176/176** (`17` archivos, `5.69s`) | Cobertura unitaria con mocks (avisos `stderr`/`act` previos en `useRecuperacionSocket.test.ts`, `usePrevencionSocket.test.ts`, `EventosAtpTabla.test.tsx` y `EventoAtpResumenDrawer.test.tsx`) |
| **Suite Completa del Repositorio Web** | 🟢 **1313/1313** (`175` archivos, `34.82s`) | Sin regresiones detectadas en pruebas unitarias aisladas |
| **Análisis Estático (`npm run lint`)** | 🟢 **0 errores** | `3` warnings preexistentes en `src/hooks/__tests__/useIncidentesKanban.test.ts` |
| **Chequeo de Tipos (`npx tsc --noEmit`)** | 🟢 **0 errores** | `.next/types` regenerado y verificación estricta sin errores |
| **Compilación de Producción (`npm run build`)** | 🟢 **Exitosa (`51/51` rutas)** | Webpack Next.js 16.3.4; `0` imports de `next/font/google` |
| **Sincronización con `origin/develop`** | 🔴 **Desfasada (`12` conflictos)** | `8` commits propios vs `197` commits en `origin/develop` |

---

## 2. Registro Técnico de Defectos Detectados

| ID Defecto | Título y Descripción Técnica del Defecto | Severidad | Archivo(s) Afectado(s) | Fecha Hallazgo | Estado | Fecha Re-Test | Solución / Commit |
|---|---|:---:|---|:---:|:---:|:---:|---|
| `BUG-H63-WEB-01` | **Rama desfasada respecto a `origin/develop` (`197` commits atrás, `12` conflictos) con regresión 404 y brechas RBAC:** `feature/h63-eliminar-evento-atp` partió de un commit anterior al cierre de H62 y acumuló `12` archivos en conflicto al simular fusión con `origin/develop`. En `src/app/(admin)/admin/eventos-atp/page.tsx` persiste `panelPath` hacia rutas inexistentes `/gestion/admin` y `/admin` (HTTP 404 en lugar de `RUTA_INICIO_GESTION = '/gestion'`), filtro por defecto `'ACTIVO'` en vez de `'TODOS'` y falta de botón "Reintentar" / guarda `!error`. En `src/app/(admin)/admin/eventos-atp/[id]/page.tsx` falta control `403` con `CommonAccesoDenegadoState` y se disparan 4 consultas de candidatos aunque el usuario solo tenga `eventos_atp:leer`. En `EventosAtpTabla.tsx` persiste `role="button"` en `<tr>`, en `useEventosAtpListado.ts` falta `toIsoBoundary` y `src/types/api-generated.d.ts` omite endpoints integrados en `origin/develop`. | **Crítica** | `src/app/(admin)/admin/eventos-atp/page.tsx`, `src/app/(admin)/admin/eventos-atp/[id]/page.tsx`, `src/components/admin/eventos-atp/EventosAtpTabla.tsx`, `src/components/admin/eventos-atp/EventoAtpResumenDrawer.tsx`, `src/hooks/useEventosAtpListado.ts`, `src/types/api-generated.d.ts`, `src/components/asistencia-social/AsistenciaSocialClient.tsx`, `src/hooks/useIncidentesKanban.ts`, `src/hooks/usePrevencionSocket.ts`, `src/services/misionesService.ts`, `docs/architecture/eventos-atp.md`, `docs/qa/HU62_LISTADO_EVENTOS_ATP_CASOS_DE_PRUEBA.md` | 14/12/2026 02:07 | `ABIERTO` | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H63-WEB-02` | **Falso toast de "eliminado por otro usuario", doble redirección y doble fetch en el emisor de la baja:** En `src/app/(admin)/admin/eventos-atp/[id]/page.tsx` (líneas 215–233), el listener `useEventoAtpEliminadoSocket` recibe el eco del evento `evento_atp:eliminado` emitido a la sala `admin` cuando el mismo Administrador ejecuta la baja desde el detalle, disparando simultáneamente `toast.showSuccess(...)` y el falso `toast.showWarning("...fue dado de baja por otro usuario.")` junto a un segundo `router.push(basePath)`. En `src/app/(admin)/admin/eventos-atp/page.tsx` (líneas 66–94), tanto `handleEliminadoExitoso` como el socket invocan `refrescarTrasEliminacion`, provocando doble llamada a `listarEventosAtp`; además, al cerrarse el `EventoAtpResumenDrawer` por baja remota no se informa al usuario el motivo. | **Alta** | `src/app/(admin)/admin/eventos-atp/[id]/page.tsx`, `src/app/(admin)/admin/eventos-atp/page.tsx`, `src/app/(admin)/admin/eventos-atp/[id]/__tests__/page.test.tsx`, `src/app/(admin)/admin/eventos-atp/__tests__/EventosAtpPage.test.tsx` | 14/12/2026 02:07 | `ABIERTO` | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H63-WEB-03` | **Bug de paginación `pagina: 1` en `useMisiones.ts` y selectores ATP estáticos sin reactividad en Kanban, Misiones y Asistencia Social:** En `src/hooks/useMisiones.ts` (línea 150), `handleEventoAtpEliminado` asigna `pagina: 1` sobre `FiltrosMisiones` (cuyo campo real es `page: number`), dejando la consulta atascada en `page >= 2` al limpiarse el filtro por eliminación del Evento ATP. Adicionalmente, `KanbanFiltros.tsx` (líneas 68–81), `MisionesFiltros.tsx` (líneas 63–71) y `AsistenciaSocialFiltros.tsx` (líneas 57–70) cargan `listarEventosAtp` una sola vez al montar y nunca escuchan `evento_atp:eliminado` (a diferencia de `SelectorEventoAtp.tsx`), manteniendo el Evento ATP eliminado visible en el `<select>`. En `AsistenciaSocialClient` + `useEventosAsistenciaSocial`, la eliminación provoca doble fetch y limpieza temporal `setData(null)`. | **Alta** | `src/hooks/useMisiones.ts`, `src/hooks/__tests__/useMisiones.test.ts`, `src/components/mando/KanbanFiltros.tsx`, `src/components/mando/misiones/MisionesFiltros.tsx`, `src/components/asistencia-social/AsistenciaSocialFiltros.tsx`, `src/hooks/useEventosAsistenciaSocial.ts` | 14/12/2026 02:07 | `ABIERTO` | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H63-WEB-04` | **Reactivación del botón destructivo al cerrar alerta `409`, ausencia de guarda síncrona anti doble clic y acceso no defensivo a `totales` en `EventoAtpEliminarModal`:** En `src/components/admin/eventos-atp/EventoAtpEliminarModal.tsx` (líneas 209–214), el callback `onClose` del `InlineNotice` ejecuta `setDependencias(null)`, lo que oculta la sección de entidades bloqueantes tras un `409 Conflict` y vuelve a habilitar `"Sí, dar de baja"`. En `handleConfirmar` (líneas 103–108), la verificación `if (eliminando || dependencias) return;` depende solo de estado asíncrono sin `useRef`, permitiendo doble invocación concurrente de `DELETE /api/eventos-atp/{id}` ante clics rápidos. Además, la línea 264 lee `dependencias.totales.total` sin defensa ante payloads parciales. | **Alta** | `src/components/admin/eventos-atp/EventoAtpEliminarModal.tsx`, `src/components/admin/eventos-atp/__tests__/EventoAtpEliminarModal.test.tsx` | 14/12/2026 02:07 | `ABIERTO` | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H63-WEB-05` | **Incumplimiento de estándar visual (`GEMINI.md` §3) en modal y contradicción textual frente a CA-3 / CA-5:** `EventoAtpEliminarModal.tsx` (líneas 240 y 248) y `EventoAtpEliminarModal.module.css` (líneas 99–108) usan `<h4>` nativo y `<span className={styles.estadoBadge}>` con `border-radius: 3px` y enums técnicos crudos (`EN_ATENCION`, `ATENCION_CUADRILLA`) en lugar de `<Heading>` y `<Chip>` planos (`0px`) en Sentence Case. Asimismo, existe contradicción entre la advertencia/regla que bloquea cualquier vínculo sin importar estado y los toasts de éxito en `page.tsx:91` y `[id]/page.tsx:229` (*"Sus vínculos históricos se conservan para auditoría"*), además de divergir respecto a CA-3 y CA-5 de la HU. En `eventosAtpService.ts` (líneas 489–491), el `403` ignora motivos específicos del servidor. | **Media** | `src/components/admin/eventos-atp/EventoAtpEliminarModal.tsx`, `src/components/admin/eventos-atp/EventoAtpEliminarModal.module.css`, `src/app/(admin)/admin/eventos-atp/page.tsx`, `src/app/(admin)/admin/eventos-atp/[id]/page.tsx`, `src/services/eventosAtpService.ts`, `docs/manuals/H63-eliminar-evento-atp.md` | 14/12/2026 02:07 | `ABIERTO` | (Pendiente) | Pendiente (Rechazado en Code Review) |

---

## 3. Matriz Consolidada de Casos de Prueba (13 Columnas)

| ID Caso | Título del Caso de Prueba | Tipo de Prueba | Nivel | Prioridad | Precondición | Datos de Prueba (Payload / Headers / Query) | Resultado Esperado | Resultado Obtenido | Estado | Fecha / Hora Ejecución | Fecha / Hora Re-Test | Solución / Commit |
|---|---|---|---|---|---|---|---|---|:---:|:---:|:---:|---|
| **BUG-H63-WEB-01** | Sincronización de rama `feature/h63-eliminar-evento-atp` con `origin/develop` y preservación de correcciones H62/OpenAPI | Integración Git / Regresión | Repositorio / Páginas | Crítica | Rama `feature/h63-eliminar-evento-atp` comparada contra `origin/develop`. | `git rev-list --left-right --count HEAD...origin/develop` y `git merge-tree --write-tree HEAD origin/develop` | Fusión limpia sin conflictos (`0`), rutas válidas (`RUTA_INICIO_GESTION = '/gestion'`), control `403` y omisión de candidatos sin `vincular` en `[id]/page.tsx`, y `api-generated.d.ts` completo. | `8 197` commits de divergencia y `12` archivos en conflicto; persiste `panelPath` a `/gestion/admin` y `/admin` (404), faltan manejo `403`, botón Reintentar, `toIsoBoundary` y tipos de `origin/develop`. | ABIERTO | 14/12/2026 02:07 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **BUG-H63-WEB-02** | Deduplicación de evento WebSocket `evento_atp:eliminado` para el mismo usuario ejecutor en `[id]/page.tsx` y `EventosAtpPage` | Tiempo Real / UX (CA-6) | Página / Socket | Alta | Usuario Administrador autenticado eliminando un Evento ATP sin vínculos desde detalle o listado con conexión Socket.io activa en sala `admin`. | `DELETE /api/eventos-atp/50000000-0000-4000-8000-000000000001` seguido de evento socket `evento_atp:eliminado` con `eliminadoPorId === userId` | Un único toast de éxito, una sola redirección (`router.push`) en detalle y un único refresco de tabla en listado sin falso aviso de "otro usuario". | `[id]/page.tsx` no valida origen local ni `eliminadoPorId`, disparando toast de advertencia `"fue dado de baja por otro usuario"` y segundo `router.push`; `EventosAtpPage` dispara doble `listarEventosAtp`. | ABIERTO | 14/12/2026 02:07 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **BUG-H63-WEB-03** | Reinicio de paginación a `page: 1` en `useMisiones` y actualización reactiva de `<select>` de Eventos ATP en filtros de Kanban, Misiones y Asistencia Social | Tiempo Real / Funcional (CA-6) | Hook / Componente | Alta | Operador en página 2 de Misiones o con filtros abiertos en Kanban/Misiones/Asistencia Social mientras se emite `evento_atp:eliminado`. | `socket._trigger('evento_atp:eliminado', { id: '50000000-0000-4000-8000-000000000001', ... })` con `page: 2` y filtro activo | `useMisiones` reinicia `page: 1` y consulta `GET /api/misiones?page=1`; `KanbanFiltros`, `MisionesFiltros` y `AsistenciaSocialFiltros` remueven el evento eliminado de sus opciones `<select>`. | `useMisiones.ts` asigna propiedad inválida `pagina: 1` manteniendo `page: 2`; `KanbanFiltros`, `MisionesFiltros` y `AsistenciaSocialFiltros` no escuchan `evento_atp:eliminado` y mantienen el evento eliminado en el dropdown. | ABIERTO | 14/12/2026 02:07 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **BUG-H63-WEB-04** | Integridad del estado `409 Conflict` al cerrar `InlineNotice`, bloqueo síncrono anti doble envío (`useRef`) y lectura segura de `totales` en `EventoAtpEliminarModal` | Robustez / Concurrencia (CA-2 / CA-3) | Componente Modal | Alta | `EventoAtpEliminarModal` abierto tras recibir `409 Conflict` con dependencias bloqueantes o sometido a doble clic rápido en `"Sí, dar de baja"`. | Clic en `button[aria-label="Cerrar notificación"]` tras `409`; doble clic rápido en `btn-confirmar-eliminar-evento-atp`; payload `409` sin `totales` | Al cerrar el aviso se conserva la lista de dependencias y el botón `"Sí, dar de baja"` permanece deshabilitado; doble clic emite una sola petición `DELETE`; payload parcial no rompe el render. | `onClose` de `InlineNotice` ejecuta `setDependencias(null)`, borra la lista y reactiva `"Sí, dar de baja"`; `handleConfirmar` carece de `useRef` síncrono; `dependencias.totales.total` lanza `TypeError` si falta `totales`. | ABIERTO | 14/12/2026 02:07 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **BUG-H63-WEB-05** | Conformidad visual (`GEMINI.md` §3: `<Heading>`, `<Chip>` `0px`, Sentence Case) y consistencia de copy/documentación respecto a CA-3 y CA-5 | Estándares UI / Regla de Negocio (CA-3 / CA-5) | UI / Servicio / Docs | Media | Inspección de `EventoAtpEliminarModal`, toasts de confirmación en `page.tsx` / `[id]/page.tsx`, `eventosAtpService.ts` (`403`) y manual `H63`. | Render de dependencias `409` (`EN_ATENCION`, `ATENCION_CUADRILLA`); mensaje toast de éxito post-baja; respuesta `403` con motivo específico | Uso obligatorio de `<Heading>` y `<Chip>` (`border-radius: 0px`) en Sentence Case; copy consistente con la regla vigente de vínculos históricos (CA-3/CA-5); preservación de mensaje `403` específico. | Modal usa `<h4>` nativo y `.estadoBadge` con `border-radius: 3px` y enums crudos; toast dice *"Sus vínculos históricos se conservan"* pese al bloqueo total de vínculos; `403` de `eliminarEventoAtp` sobreescribe mensajes específicos. | ABIERTO | 14/12/2026 02:07 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **CP-H63-WEB-01** | Visibilidad de acción "Eliminar" en tabla de listado (`/gestion/admin/eventos-atp` y `/admin/eventos-atp`) sin propagar clic al drawer resumen | Funcional / UI (CA-1) | Componente / Página | Crítica | Usuario autenticado con rol Administrador o permiso `eventos_atp:eliminar` en listado con eventos cargados. | Clic en botón `Eliminar el Evento ATP ATP-2026-0001` (`onEliminar` provisto) | Se renderiza botón `Eliminar` por fila; al pulsarlo se abre `EventoAtpEliminarModal` mediante `stopPropagation` sin abrir `EventoAtpResumenDrawer`. | Verificado en `EventosAtpTabla.test.tsx` (`6/6`) y `EventosAtpPage.test.tsx` (`10/10`): botón visible cuando corresponde, `onEliminar` invocado y `onSeleccionar` no disparado. | APROBADO | 14/12/2026 02:07 | - | fix(web): evitar apertura del drawer al usar acciones de fila ATP (H63) |
| **CP-H63-WEB-02** | Visibilidad restringida del botón "Eliminar Evento ATP" en cabecera de detalle (`/gestion/admin/eventos-atp/[id]` y `/admin/eventos-atp/[id]`) | Funcional / RBAC (CA-1) | Página | Crítica | Vista de detalle cargada bajo sesión `Administrador` vs sesión `Encargado` con solo `eventos_atp:leer`. | Evaluación de `usePuedeEliminarEventoAtp()` en `DetalleEventoAtpPage` | El botón `Eliminar Evento ATP` aparece únicamente para Administrador o perfiles con `eventos_atp:eliminar`; permanece oculto para Encargado sin permiso. | Verificado en `src/app/(admin)/admin/eventos-atp/[id]/__tests__/page.test.tsx` (`12/12` tests aprobados). | APROBADO | 14/12/2026 02:07 | - | feat(web): agregar accion y modal de baja de eventos ATP (H63) |
| **CP-H63-WEB-03** | Política RBAC *Fail-Closed* en `usePuedeEliminarEventoAtp` durante hidratación, carga de permisos, sesión real y simulada | Seguridad RBAC (CA-1 / CA-7) | Hook | Crítica | Contextos `AuthContext` y `SimulatedSessionContext` en estados `isMounted: false`, `cargandoPermisos: true`, `Encargado` sin permiso, permiso `eventos_atp:eliminar` y `ADMIN` real. | Tests unitarios de `usePuedeEliminarEventoAtp` (`5/5`) | Retorna `false` durante carga/hidratación o falta de permiso; retorna `true` únicamente para Administrador (`ADMIN`/`ADMINISTRADOR`) o permiso explícito `eventos_atp:eliminar`. | Verificado en `src/hooks/__tests__/usePuedeEliminarEventoAtp.test.tsx` (`5/5` tests aprobados). | APROBADO | 14/12/2026 02:07 | - | test(web): cubrir modal, permisos y socket de baja ATP (H63) |
| **CP-H63-WEB-04** | Despliegue de advertencia de impacto, resumen del Evento ATP y cierre limpio al cancelar en `EventoAtpEliminarModal` | Funcional / UI (CA-2) | Componente Modal | Crítica | Modal `EventoAtpEliminarModal` abierto con `isOpen={true}` y objeto `evento`. | `{ id: '50000000-...-0001', codigo: 'ATP-2026-0001', nombre: 'Sistema Frontal Mayo 2026', estado: 'ACTIVO' }`; clic en `Cancelar` | Muestra banner de advertencia de baja lógica, código, nombre y estado del evento; al cancelar invoca `onClose` sin llamar a `eliminarEventoAtp`. | Verificado en `EventoAtpEliminarModal.test.tsx` (`6/6` tests aprobados). | APROBADO | 14/12/2026 02:07 | - | feat(web): agregar accion y modal de baja de eventos ATP (H63) |
| **CP-H63-WEB-05** | Bloqueo visual e interactivo de botones (`Cancelar` y `Sí, dar de baja` -> `Eliminando...`) durante petición en curso | Robustez / UX (CA-2) | Componente Modal | Alta | Promesa pendiente en `eliminarEventoAtp` tras confirmar la acción. | Promesa diferida sin resolver en `vi.mocked(eventosAtpService.eliminarEventoAtp)` | Ambos botones (`Eliminando...` y `Cancelar`) quedan `disabled` y muestran indicador de carga hasta que la promesa resuelve o rechaza. | Verificado en `EventoAtpEliminarModal.test.tsx` (`bloquea los botones mientras se procesa la petición`). | APROBADO | 14/12/2026 02:07 | - | feat(web): agregar accion y modal de baja de eventos ATP (H63) |
| **CP-H63-WEB-06** | Baja lógica exitosa en `eventosAtpService.eliminarEventoAtp` (`DELETE /api/eventos-atp/{id}`), refresco en listado y redirección desde detalle | Integración / Servicio (CA-4) | Servicio / Páginas | Crítica | Respuesta HTTP `200 OK` del cliente tipado `openapi-fetch` con `{ activo: false, eliminadoPorId, eliminadoEn }`. | `apiClient.DELETE('/api/eventos-atp/{id}', { params: { path: { id } } })` -> `200 OK` | Retorna payload con `activo: false`, cierra modal, recarga listado en `EventosAtpPage` y ejecuta `router.push(basePath)` en `[id]/page.tsx` con toast de éxito. | Verificado en `eventosAtpService.test.ts`, `EventoAtpEliminarModal.test.tsx`, `EventosAtpPage.test.tsx` y `page.test.tsx`. | APROBADO | 14/12/2026 02:07 | - | feat(web): agregar accion y modal de baja de eventos ATP (H63) |
| **CP-H63-WEB-07** | Captura y despliegue agrupado de bloqueo `HTTP 409 Conflict` (`EVENTO_ATP_CON_OPERACIONES_ACTIVAS`) en servicio y modal | Regla de Negocio / Errores (CA-3) | Servicio / Modal | Crítica | Evento ATP con entidades vinculadas que provoca respuesta `409 Conflict` con `detalles` agrupados. | `error = { statusCode: 409, codigo: 'EVENTO_ATP_CON_OPERACIONES_ACTIVAS', message: '...', detalles: { incidentes, eventosPrevencion, recuperaciones, eventosAsistenciaSocial, misiones, totales } }` | `eliminarEventoAtp` lanza `EventoAtpServiceError` preservando `statusCode: 409` y `dependenciasActivas`; el modal lista los 5 grupos, el total y deshabilita `"Sí, dar de baja"`. | Verificado en `eventosAtpService.test.ts` (`-t "dependencias activas"`) y `EventoAtpEliminarModal.test.tsx` (`-t "409"`). | APROBADO | 14/12/2026 02:07 | - | fix(web): listar vinculos bloqueantes en baja de ATP |
| **CP-H63-WEB-08** | Manejo institucional de respuestas `401`, `403`, `404` y errores de red en `eliminarEventoAtp` y despliegue en modal | Manejo de Errores / Seguridad (CA-7) | Servicio / Modal | Alta | Respuestas simuladas `401`, `403`, `404` o `TypeError('Failed to fetch')` en `apiClient.DELETE`. | `status = 401`, `403`, `404`, rechazo de red | `401` traduce a sesión expirada; `403` cita `eventos_atp:eliminar`; `404` indica evento inexistente o ya dado de baja y se renderiza en el modal; error de red se encapsula en `EventoAtpServiceError`. | Verificado en `eventosAtpService.test.ts` (`22/22`) y `EventoAtpEliminarModal.test.tsx` (`6/6`). | APROBADO | 14/12/2026 02:07 | - | test(web): cubrir modal, permisos y socket de baja ATP (H63) |
| **CP-H63-WEB-09** | Suscripción de `useEventoAtpEliminadoSocket` a salas `admin`, `encargado` y `mapa`, escucha de `evento_atp:eliminado` y limpieza | Tiempo Real (CA-6) | Hook | Crítica | Hook montado con `enabled: true` vs `enabled: false` sobre instancia `getSocket()`. | `socket._trigger('evento_atp:eliminado', { id, codigo, nombre, activo: false, eliminadoPorId, eliminadoEn })` | Emite `join`/`unirse` para `admin`, `encargado` y `mapa`, invoca `onEliminado(payload)` al recibir evento y libera listeners/salas al desmontar; no emite cuando `enabled: false`. | Verificado en `useEventoAtpEliminadoSocket.test.tsx` (`2/2` tests aprobados). | APROBADO | 14/12/2026 02:07 | - | test(web): cubrir modal, permisos y socket de baja ATP (H63) |
| **CP-H63-WEB-10** | Actualización reactiva ante `evento_atp:eliminado` en `SelectorEventoAtp`, Kanban, Prevención, Recuperación, Asistencia Social y detalle remoto | Tiempo Real (CA-6) | Hooks / Componentes / Páginas | Alta | Vistas operativas y detalle abiertas mientras otro cliente emite `evento_atp:eliminado`. | `socket._trigger('evento_atp:eliminado', payload)` sobre `SelectorEventoAtp`, `useEncargadoKanbanSocket`, `usePrevencionSocket`, `useRecuperacionSocket`, `useEventosAsistenciaSocial`, `[id]/page.tsx` | `SelectorEventoAtp` recarga opciones activas; hooks operativos limpian filtro o recargan datos; `[id]/page.tsx` redirige al catálogo ante baja remota. | Verificado en las 17 suites relacionadas (`176/176` tests aprobados). | APROBADO | 14/12/2026 02:07 | - | feat(web): agregar accion y modal de baja de eventos ATP (H63) |
| **CP-H63-WEB-11** | Alineación contractual OpenAPI de `DELETE /api/eventos-atp/{id}` entre `src/types/api-generated.d.ts`, `src/types/eventoAtp.ts` y `sgrai-api` | Contrato OpenAPI (CA-3 / CA-4 / CA-7) | Tipos / Contrato | Crítica | Comparación del esquema `paths['/api/eventos-atp/{id}']['delete']` en `api-generated.d.ts` frente a `sgrai-api`. | Respuestas `200`, `400`, `401`, `403`, `404`, `409` (`DependenciasActivasEventoAtpSchema`, `EliminarEventoAtpResponseSchema`) | Esquema de parámetro `id`, payload `200` y payload `409` (`statusCode`, `error`, `codigo`, `message`, `detalles`) coinciden exactamente con el backend `sgrai-api` (`31/31` tests API aprobados). | Contrato `DELETE /api/eventos-atp/{id}` alineado con `sgrai-api`; derivaciones en `src/types/eventoAtp.ts` compilan sin casts inseguros (`tsc --noEmit` limpio). | APROBADO | 14/12/2026 02:07 | - | fix(web): listar vinculos bloqueantes en baja de ATP |
| **CP-H63-WEB-12** | Ejecución integral de suite Vitest del repositorio, linter ESLint, verificación de fuentes locales, `tsc --noEmit` y build Next.js | Regresión / CI / Build | Suite Global | Crítica | Árbol Git limpio en rama `feature/h63-eliminar-evento-atp`. | `npx vitest run && npm run lint && grep -rn "next/font/google" src && npx next typegen && npx tsc --noEmit && npm run build` | `100%` de suites pasan, `0` errores ESLint, `0` imports `next/font/google`, `0` errores `tsc` y compilación Next.js completa. | `175/175` archivos (`1313/1313` tests, `34.82s`); `npm run lint` (`0` errores, `3` warnings previos); `0` Google Fonts; `tsc --noEmit` limpio; `npm run build` exitoso (`51/51` rutas). | APROBADO | 14/12/2026 02:07 | - | fix(web): listar vinculos bloqueantes en baja de ATP |
| **CP-H63-WEB-13** | Revisión de documentación de arquitectura (`docs/architecture/eventos-atp.md`) y manual de usuario (`docs/manuals/H63-eliminar-evento-atp.md`) | Documentación | Repositorio | Media | Inspección de `docs/architecture/eventos-atp.md` §8 y `docs/manuals/H63-eliminar-evento-atp.md` frente a `GEMINI.md` §7. | Revisión de rol, objetivo, pasos en listado/detalle, permisos, manejo de errores y contrato | Documentación presente con flujo paso a paso, matriz de permisos, tabla de errores y requisitos previos. | Manual y arquitectura documentan el flujo implementado (observación menor: manual sin capturas en `assets/`, alineado con H62; ajuste de copy sujeto a `BUG-H63-WEB-05`). | APROBADO | 14/12/2026 02:07 | - | docs(web): documentar manual y QA de baja de eventos ATP (H63) |
| **CP-H63-WEB-14** | Validación E2E HTTP/JSON en vivo de `DELETE /api/eventos-atp/{id}` (`401`, `403`, `404`, `409`, `200`) contra `http://localhost:3001` | Integración E2E | API / Web | Crítica | Servicio `sgrai-api` activo y accesible en `http://localhost:3001` con base de datos PostgreSQL migrada. | `curl -i -X DELETE http://localhost:3001/api/eventos-atp/{id}` sin token, con token Call Center, con vínculos activos y sin vínculos | Respuestas reales HTTP `401`, `403`, `404`, `409` y `200` desde `sgrai-api` y recepción en vivo de evento Socket.io `evento_atp:eliminado`. | Entorno `sgrai-api` en `http://localhost:3001` inactivo durante la auditoría web (`API_HTTP=000`); ejecución en vivo pendiente de levantar servicio backend en ambiente de pruebas. | BLOQUEADO | 14/12/2026 02:07 | (Pendiente) | Pendiente (Entorno sgrai-api inactivo en localhost:3001) |

---

## 4. Bloque TSV para Hoja de Cálculo

````tsv
ID Caso	Título del Caso de Prueba	Tipo de Prueba	Nivel	Prioridad	Precondición	Datos de Prueba (Payload / Headers / Query)	Resultado Esperado	Resultado Obtenido	Estado	Fecha / Hora Ejecución	Fecha / Hora Re-Test	Solución / Commit
BUG-H63-WEB-01	Sincronización de rama feature/h63-eliminar-evento-atp con origin/develop y preservación de correcciones H62/OpenAPI	Integración Git / Regresión	Repositorio / Páginas	Crítica	Rama feature/h63-eliminar-evento-atp comparada contra origin/develop.	git rev-list --left-right --count HEAD...origin/develop y git merge-tree --write-tree HEAD origin/develop	Fusión limpia sin conflictos (0), rutas válidas (RUTA_INICIO_GESTION = '/gestion'), control 403 y omisión de candidatos sin vincular en [id]/page.tsx, y api-generated.d.ts completo.	8 197 commits de divergencia y 12 archivos en conflicto; persiste panelPath a /gestion/admin y /admin (404), faltan manejo 403, botón Reintentar, toIsoBoundary y tipos de origin/develop.	ABIERTO	14/12/2026 02:07	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H63-WEB-02	Deduplicación de evento WebSocket evento_atp:eliminado para el mismo usuario ejecutor en [id]/page.tsx y EventosAtpPage	Tiempo Real / UX (CA-6)	Página / Socket	Alta	Usuario Administrador autenticado eliminando un Evento ATP sin vínculos desde detalle o listado con conexión Socket.io activa en sala admin.	DELETE /api/eventos-atp/50000000-0000-4000-8000-000000000001 seguido de evento socket evento_atp:eliminado con eliminadoPorId === userId	Un único toast de éxito, una sola redirección (router.push) en detalle y un único refresco de tabla en listado sin falso aviso de "otro usuario".	[id]/page.tsx no valida origen local ni eliminadoPorId, disparando toast de advertencia "fue dado de baja por otro usuario" y segundo router.push; EventosAtpPage dispara doble listarEventosAtp.	ABIERTO	14/12/2026 02:07	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H63-WEB-03	Reinicio de paginación a page: 1 en useMisiones y actualización reactiva de select de Eventos ATP en filtros de Kanban, Misiones y Asistencia Social	Tiempo Real / Funcional (CA-6)	Hook / Componente	Alta	Operador en página 2 de Misiones o con filtros abiertos en Kanban/Misiones/Asistencia Social mientras se emite evento_atp:eliminado.	socket._trigger('evento_atp:eliminado', { id: '50000000-0000-4000-8000-000000000001', ... }) con page: 2 y filtro activo	useMisiones reinicia page: 1 y consulta GET /api/misiones?page=1; KanbanFiltros, MisionesFiltros y AsistenciaSocialFiltros remueven el evento eliminado de sus opciones select.	useMisiones.ts asigna propiedad inválida pagina: 1 manteniendo page: 2; KanbanFiltros, MisionesFiltros y AsistenciaSocialFiltros no escuchan evento_atp:eliminado y mantienen el evento eliminado en el dropdown.	ABIERTO	14/12/2026 02:07	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H63-WEB-04	Integridad del estado 409 Conflict al cerrar InlineNotice, bloqueo síncrono anti doble envío (useRef) y lectura segura de totales en EventoAtpEliminarModal	Robustez / Concurrencia (CA-2 / CA-3)	Componente Modal	Alta	EventoAtpEliminarModal abierto tras recibir 409 Conflict con dependencias bloqueantes o sometido a doble clic rápido en "Sí, dar de baja".	Clic en button[aria-label="Cerrar notificación"] tras 409; doble clic rápido en btn-confirmar-eliminar-evento-atp; payload 409 sin totales	Al cerrar el aviso se conserva la lista de dependencias y el botón "Sí, dar de baja" permanece deshabilitado; doble clic emite una sola petición DELETE; payload parcial no rompe el render.	onClose de InlineNotice ejecuta setDependencias(null), borra la lista y reactiva "Sí, dar de baja"; handleConfirmar carece de useRef síncrono; dependencias.totales.total lanza TypeError si falta totales.	ABIERTO	14/12/2026 02:07	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H63-WEB-05	Conformidad visual (GEMINI.md §3: Heading, Chip 0px, Sentence Case) y consistencia de copy/documentación respecto a CA-3 y CA-5	Estándares UI / Regla de Negocio (CA-3 / CA-5)	UI / Servicio / Docs	Media	Inspección de EventoAtpEliminarModal, toasts de confirmación en page.tsx / [id]/page.tsx, eventosAtpService.ts (403) y manual H63.	Render de dependencias 409 (EN_ATENCION, ATENCION_CUADRILLA); mensaje toast de éxito post-baja; respuesta 403 con motivo específico	Uso obligatorio de Heading y Chip (border-radius: 0px) en Sentence Case; copy consistente con la regla vigente de vínculos históricos (CA-3/CA-5); preservación de mensaje 403 específico.	Modal usa h4 nativo y .estadoBadge con border-radius: 3px y enums crudos; toast dice "Sus vínculos históricos se conservan" pese al bloqueo total de vínculos; 403 de eliminarEventoAtp sobreescribe mensajes específicos.	ABIERTO	14/12/2026 02:07	(Pendiente)	Pendiente (Rechazado en Code Review)
CP-H63-WEB-01	Visibilidad de acción "Eliminar" en tabla de listado (/gestion/admin/eventos-atp y /admin/eventos-atp) sin propagar clic al drawer resumen	Funcional / UI (CA-1)	Componente / Página	Crítica	Usuario autenticado con rol Administrador o permiso eventos_atp:eliminar en listado con eventos cargados.	Clic en botón Eliminar el Evento ATP ATP-2026-0001 (onEliminar provisto)	Se renderiza botón Eliminar por fila; al pulsarlo se abre EventoAtpEliminarModal mediante stopPropagation sin abrir EventoAtpResumenDrawer.	Verificado en EventosAtpTabla.test.tsx (6/6) y EventosAtpPage.test.tsx (10/10): botón visible cuando corresponde, onEliminar invocado y onSeleccionar no disparado.	APROBADO	14/12/2026 02:07	-	fix(web): evitar apertura del drawer al usar acciones de fila ATP (H63)
CP-H63-WEB-02	Visibilidad restringida del botón "Eliminar Evento ATP" en cabecera de detalle (/gestion/admin/eventos-atp/[id] y /admin/eventos-atp/[id])	Funcional / RBAC (CA-1)	Página	Crítica	Vista de detalle cargada bajo sesión Administrador vs sesión Encargado con solo eventos_atp:leer.	Evaluación de usePuedeEliminarEventoAtp() en DetalleEventoAtpPage	El botón Eliminar Evento ATP aparece únicamente para Administrador o perfiles con eventos_atp:eliminar; permanece oculto para Encargado sin permiso.	Verificado en src/app/(admin)/admin/eventos-atp/[id]/__tests__/page.test.tsx (12/12 tests aprobados).	APROBADO	14/12/2026 02:07	-	feat(web): agregar accion y modal de baja de eventos ATP (H63)
CP-H63-WEB-03	Política RBAC Fail-Closed en usePuedeEliminarEventoAtp durante hidratación, carga de permisos, sesión real y simulada	Seguridad RBAC (CA-1 / CA-7)	Hook	Crítica	Contextos AuthContext y SimulatedSessionContext en estados isMounted: false, cargandoPermisos: true, Encargado sin permiso, permiso eventos_atp:eliminar y ADMIN real.	Tests unitarios de usePuedeEliminarEventoAtp (5/5)	Retorna false durante carga/hidratación o falta de permiso; retorna true únicamente para Administrador (ADMIN/ADMINISTRADOR) o permiso explícito eventos_atp:eliminar.	Verificado en src/hooks/__tests__/usePuedeEliminarEventoAtp.test.tsx (5/5 tests aprobados).	APROBADO	14/12/2026 02:07	-	test(web): cubrir modal, permisos y socket de baja ATP (H63)
CP-H63-WEB-04	Despliegue de advertencia de impacto, resumen del Evento ATP y cierre limpio al cancelar en EventoAtpEliminarModal	Funcional / UI (CA-2)	Componente Modal	Crítica	Modal EventoAtpEliminarModal abierto con isOpen={true} y objeto evento.	{ id: '50000000-...-0001', codigo: 'ATP-2026-0001', nombre: 'Sistema Frontal Mayo 2026', estado: 'ACTIVO' }; clic en Cancelar	Muestra banner de advertencia de baja lógica, código, nombre y estado del evento; al cancelar invoca onClose sin llamar a eliminarEventoAtp.	Verificado en EventoAtpEliminarModal.test.tsx (6/6 tests aprobados).	APROBADO	14/12/2026 02:07	-	feat(web): agregar accion y modal de baja de eventos ATP (H63)
CP-H63-WEB-05	Bloqueo visual e interactivo de botones (Cancelar y Sí, dar de baja -> Eliminando...) durante petición en curso	Robustez / UX (CA-2)	Componente Modal	Alta	Promesa pendiente en eliminarEventoAtp tras confirmar la acción.	Promesa diferida sin resolver en vi.mocked(eventosAtpService.eliminarEventoAtp)	Ambos botones (Eliminando... y Cancelar) quedan disabled y muestran indicador de carga hasta que la promesa resuelve o rechaza.	Verificado en EventoAtpEliminarModal.test.tsx (bloquea los botones mientras se procesa la petición).	APROBADO	14/12/2026 02:07	-	feat(web): agregar accion y modal de baja de eventos ATP (H63)
CP-H63-WEB-06	Baja lógica exitosa en eventosAtpService.eliminarEventoAtp (DELETE /api/eventos-atp/{id}), refresco en listado y redirección desde detalle	Integración / Servicio (CA-4)	Servicio / Páginas	Crítica	Respuesta HTTP 200 OK del cliente tipado openapi-fetch con { activo: false, eliminadoPorId, eliminadoEn }.	apiClient.DELETE('/api/eventos-atp/{id}', { params: { path: { id } } }) -> 200 OK	Retorna payload con activo: false, cierra modal, recarga listado en EventosAtpPage y ejecuta router.push(basePath) en [id]/page.tsx con toast de éxito.	Verificado en eventosAtpService.test.ts, EventoAtpEliminarModal.test.tsx, EventosAtpPage.test.tsx y page.test.tsx.	APROBADO	14/12/2026 02:07	-	feat(web): agregar accion y modal de baja de eventos ATP (H63)
CP-H63-WEB-07	Captura y despliegue agrupado de bloqueo HTTP 409 Conflict (EVENTO_ATP_CON_OPERACIONES_ACTIVAS) en servicio y modal	Regla de Negocio / Errores (CA-3)	Servicio / Modal	Crítica	Evento ATP con entidades vinculadas que provoca respuesta 409 Conflict con detalles agrupados.	error = { statusCode: 409, codigo: 'EVENTO_ATP_CON_OPERACIONES_ACTIVAS', message: '...', detalles: { incidentes, eventosPrevencion, recuperaciones, eventosAsistenciaSocial, misiones, totales } }	eliminarEventoAtp lanza EventoAtpServiceError preservando statusCode: 409 y dependenciasActivas; el modal lista los 5 grupos, el total y deshabilita "Sí, dar de baja".	Verificado en eventosAtpService.test.ts (-t "dependencias activas") y EventoAtpEliminarModal.test.tsx (-t "409").	APROBADO	14/12/2026 02:07	-	fix(web): listar vinculos bloqueantes en baja de ATP
CP-H63-WEB-08	Manejo institucional de respuestas 401, 403, 404 y errores de red en eliminarEventoAtp y despliegue en modal	Manejo de Errores / Seguridad (CA-7)	Servicio / Modal	Alta	Respuestas simuladas 401, 403, 404 o TypeError('Failed to fetch') en apiClient.DELETE.	status = 401, 403, 404, rechazo de red	401 traduce a sesión expirada; 403 cita eventos_atp:eliminar; 404 indica evento inexistente o ya dado de baja y se renderiza en el modal; error de red se encapsula en EventoAtpServiceError.	Verificado en eventosAtpService.test.ts (22/22) y EventoAtpEliminarModal.test.tsx (6/6).	APROBADO	14/12/2026 02:07	-	test(web): cubrir modal, permisos y socket de baja ATP (H63)
CP-H63-WEB-09	Suscripción de useEventoAtpEliminadoSocket a salas admin, encargado y mapa, escucha de evento_atp:eliminado y limpieza	Tiempo Real (CA-6)	Hook	Crítica	Hook montado con enabled: true vs enabled: false sobre instancia getSocket().	socket._trigger('evento_atp:eliminado', { id, codigo, nombre, activo: false, eliminadoPorId, eliminadoEn })	Emite join/unirse para admin, encargado y mapa, invoca onEliminado(payload) al recibir evento y libera listeners/salas al desmontar; no emite cuando enabled: false.	Verificado en useEventoAtpEliminadoSocket.test.tsx (2/2 tests aprobados).	APROBADO	14/12/2026 02:07	-	test(web): cubrir modal, permisos y socket de baja ATP (H63)
CP-H63-WEB-10	Actualización reactiva ante evento_atp:eliminado en SelectorEventoAtp, Kanban, Prevención, Recuperación, Asistencia Social y detalle remoto	Tiempo Real (CA-6)	Hooks / Componentes / Páginas	Alta	Vistas operativas y detalle abiertas mientras otro cliente emite evento_atp:eliminado.	socket._trigger('evento_atp:eliminado', payload) sobre SelectorEventoAtp, useEncargadoKanbanSocket, usePrevencionSocket, useRecuperacionSocket, useEventosAsistenciaSocial, [id]/page.tsx	SelectorEventoAtp recarga opciones activas; hooks operativos limpian filtro o recargan datos; [id]/page.tsx redirige al catálogo ante baja remota.	Verificado en las 17 suites relacionadas (176/176 tests aprobados).	APROBADO	14/12/2026 02:07	-	feat(web): agregar accion y modal de baja de eventos ATP (H63)
CP-H63-WEB-11	Alineación contractual OpenAPI de DELETE /api/eventos-atp/{id} entre src/types/api-generated.d.ts, src/types/eventoAtp.ts y sgrai-api	Contrato OpenAPI (CA-3 / CA-4 / CA-7)	Tipos / Contrato	Crítica	Comparación del esquema paths['/api/eventos-atp/{id}']['delete'] en api-generated.d.ts frente a sgrai-api.	Respuestas 200, 400, 401, 403, 404, 409 (DependenciasActivasEventoAtpSchema, EliminarEventoAtpResponseSchema)	Esquema de parámetro id, payload 200 y payload 409 (statusCode, error, codigo, message, detalles) coinciden exactamente con el backend sgrai-api (31/31 tests API aprobados).	Contrato DELETE /api/eventos-atp/{id} alineado con sgrai-api; derivaciones en src/types/eventoAtp.ts compilan sin casts inseguros (tsc --noEmit limpio).	APROBADO	14/12/2026 02:07	-	fix(web): listar vinculos bloqueantes en baja de ATP
CP-H63-WEB-12	Ejecución integral de suite Vitest del repositorio, linter ESLint, verificación de fuentes locales, tsc --noEmit y build Next.js	Regresión / CI / Build	Suite Global	Crítica	Árbol Git limpio en rama feature/h63-eliminar-evento-atp.	npx vitest run && npm run lint && grep -rn "next/font/google" src && npx next typegen && npx tsc --noEmit && npm run build	100% de suites pasan, 0 errores ESLint, 0 imports next/font/google, 0 errores tsc y compilación Next.js completa.	175/175 archivos (1313/1313 tests, 34.82s); npm run lint (0 errores, 3 warnings previos); 0 Google Fonts; tsc --noEmit limpio; npm run build exitoso (51/51 rutas).	APROBADO	14/12/2026 02:07	-	fix(web): listar vinculos bloqueantes en baja de ATP
CP-H63-WEB-13	Revisión de documentación de arquitectura (docs/architecture/eventos-atp.md) y manual de usuario (docs/manuals/H63-eliminar-evento-atp.md)	Documentación	Repositorio	Media	Inspección de docs/architecture/eventos-atp.md §8 y docs/manuals/H63-eliminar-evento-atp.md frente a GEMINI.md §7.	Revisión de rol, objetivo, pasos en listado/detalle, permisos, manejo de errores y contrato	Documentación presente con flujo paso a paso, matriz de permisos, tabla de errores y requisitos previos.	Manual y arquitectura documentan el flujo implementado (observación menor: manual sin capturas en assets/, alineado con H62; ajuste de copy sujeto a BUG-H63-WEB-05).	APROBADO	14/12/2026 02:07	-	docs(web): documentar manual y QA de baja de eventos ATP (H63)
CP-H63-WEB-14	Validación E2E HTTP/JSON en vivo de DELETE /api/eventos-atp/{id} (401, 403, 404, 409, 200) contra http://localhost:3001	Integración E2E	API / Web	Crítica	Servicio sgrai-api activo y accesible en http://localhost:3001 con base de datos PostgreSQL migrada.	curl -i -X DELETE http://localhost:3001/api/eventos-atp/{id} sin token, con token Call Center, con vínculos activos y sin vínculos	Respuestas reales HTTP 401, 403, 404, 409 y 200 desde sgrai-api y recepción en vivo de evento Socket.io evento_atp:eliminado.	Entorno sgrai-api en http://localhost:3001 inactivo durante la auditoría web (API_HTTP=000); ejecución en vivo pendiente de levantar servicio backend en ambiente de pruebas.	BLOQUEADO	14/12/2026 02:07	(Pendiente)	Pendiente (Entorno sgrai-api inactivo en localhost:3001)
````

---

## 5. Guía de Ejecución y Replicabilidad Paso a Paso

### 5.1. Pruebas Automatizadas del Módulo HU-63 y Consumidores Reactivos (Vitest)

```bash
npx vitest run \
  src/services/__tests__/eventosAtpService.test.ts \
  src/hooks/__tests__/usePuedeEliminarEventoAtp.test.tsx \
  src/hooks/__tests__/usePuedeLeerEventoAtp.test.tsx \
  src/hooks/__tests__/useEventoAtpEliminadoSocket.test.tsx \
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
  "src/app/(admin)/admin/eventos-atp/__tests__/EventosAtpPage.test.tsx" \
  "src/app/(admin)/admin/eventos-atp/[id]/__tests__/page.test.tsx"
```

**Evidencia real obtenida (`14/12/2026`):**
```text
 ✓ src/hooks/__tests__/useRecuperacionSocket.test.ts (12 tests) 52ms
 ✓ src/hooks/__tests__/useEventoAtpEliminadoSocket.test.tsx (2 tests) 25ms
 ✓ src/hooks/__tests__/usePrevencionSocket.test.ts (5 tests) 40ms
 ✓ src/services/__tests__/eventosAtpService.test.ts (22 tests) 26ms
 ✓ src/hooks/__tests__/useEncargadoKanbanSocket.test.ts (23 tests) 164ms
 ✓ src/hooks/__tests__/useMisiones.test.ts (3 tests) 324ms
 ✓ src/hooks/__tests__/usePuedeEliminarEventoAtp.test.tsx (5 tests) 57ms
 ✓ src/hooks/__tests__/usePuedeLeerEventoAtp.test.tsx (8 tests) 76ms
 ✓ src/hooks/__tests__/useEventosAsistenciaSocial.test.ts (6 tests) 569ms
 ✓ src/components/eventos-atp/__tests__/SelectorEventoAtp.test.tsx (7 tests) 626ms
 ✓ src/components/admin/eventos-atp/__tests__/EventosAtpTabla.test.tsx (6 tests) 596ms
 ✓ src/components/admin/eventos-atp/__tests__/EventoAtpEliminarModal.test.tsx (6 tests) 746ms
 ✓ src/components/admin/eventos-atp/__tests__/EventoAtpResumenDrawer.test.tsx (5 tests) 781ms
 ✓ src/components/eventos-atp/__tests__/VinculoEventoAtpPanel.test.tsx (10 tests) 571ms
 ✓ src/app/(admin)/admin/eventos-atp/[id]/__tests__/page.test.tsx (12 tests) 518ms
 ✓ src/app/(admin)/admin/eventos-atp/__tests__/EventosAtpPage.test.tsx (10 tests) 666ms
 ✓ src/components/mando/__tests__/IncidenteDetalleDrawer.test.tsx (34 tests) 1918ms

 Test Files  17 passed (17)
      Tests  176 passed (176)
   Duration  5.69s
```

#### Ejecución individual por escenario (`npm test -- -t "..."`)

```bash
npm test -- src/components/admin/eventos-atp/__tests__/EventoAtpEliminarModal.test.tsx -t "409"
npm test -- src/services/__tests__/eventosAtpService.test.ts -t "dependencias activas"
npm test -- src/hooks/__tests__/usePuedeEliminarEventoAtp.test.tsx -t "Administrador"
npm test -- src/hooks/__tests__/useEventoAtpEliminadoSocket.test.tsx -t "admin, encargado y mapa"
```

**Evidencia real obtenida en consola:**
```text
 ✓ src/components/admin/eventos-atp/__tests__/EventoAtpEliminarModal.test.tsx (6 tests | 5 skipped) 242ms
   ✓ EventoAtpEliminarModal (H63) > muestra el 409 con las entidades vinculadas agrupadas y bloquea la confirmación 240ms

 ✓ src/services/__tests__/eventosAtpService.test.ts (22 tests | 21 skipped) 5ms
   ✓ eventosAtpService (H63) - baja lógica > conserva el detalle de dependencias activas en un 409 3ms

 ✓ src/hooks/__tests__/usePuedeEliminarEventoAtp.test.tsx (5 tests | 4 skipped) 12ms
   ✓ usePuedeEliminarEventoAtp (H63) > permite el acceso al rol Administrador 11ms

 ✓ src/hooks/__tests__/useEventoAtpEliminadoSocket.test.tsx (2 tests | 1 skipped) 14ms
   ✓ useEventoAtpEliminadoSocket (H63) > se suscribe a admin, encargado y mapa y entrega el payload al callback 13ms
```

### 5.2. Suite Completa, Análisis Estático, Tipado, Compilación y Sincronización Git

```bash
npx vitest run
grep -rn "next/font/google" src || echo "OK: sin Google Fonts"
npm run lint
rm -rf .next/types && npx next typegen && npx tsc --noEmit
npm run build
git rev-list --left-right --count HEAD...origin/develop
git merge-tree --write-tree HEAD origin/develop >/dev/null 2>&1 && echo "MERGE_TREE=CLEAN" || echo "MERGE_TREE=CONFLICT"
```

**Evidencias reales obtenidas (`14/12/2026`):**
```text
npx vitest run: Test Files 175 passed (175) | Tests 1313 passed (1313) | Duration 34.82s
grep -rn "next/font/google" src: OK: sin Google Fonts
npm run lint: 0 errors, 3 warnings (preexistentes en src/hooks/__tests__/useIncidentesKanban.test.ts)
npx next typegen && npx tsc --noEmit: ✓ Types generated successfully; Exit code 0
npm run build: ✓ Compiled successfully in 5.9s; Generating static pages (51/51)
git rev-list --left-right --count HEAD...origin/develop: 8	197
git merge-tree --write-tree HEAD origin/develop: MERGE_TREE=CONFLICT (12 archivos en conflicto)
```

### 5.3. Verificación Contractual en `sgrai-api` y Comandos cURL Replicables

> **Condición de entorno:** Durante la ejecución de pruebas en `sgrai-web`, el servicio `sgrai-api` en `http://localhost:3001` no se encontraba levantado (`API_HTTP=000` al consultar `GET /openapi.json`). Se verificaron las pruebas unitarias del endpoint `DELETE /api/eventos-atp/[id]` y módulo `eventos-atp` en el repositorio hermano `api` (`3 test files, 31/31 tests passed`), quedando el caso `CP-H63-WEB-14` en estado `BLOQUEADO` hasta ejecutar la batería cURL en un ambiente con `sgrai-api` + PostgreSQL activos.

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

# 4. Baja de Evento ATP con entidades vinculadas (Esperado: HTTP 409 Conflict)
curl -i -s -X DELETE "http://localhost:3001/api/eventos-atp/50000000-0000-4000-8000-000000000001" \
  -H "Authorization: Bearer $ADMIN_TOKEN"

# 5. Baja lógica exitosa de Evento ATP sin entidades vinculadas (Esperado: HTTP 200 OK)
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
  "message": "No es posible dar de baja el Evento ATP 'ATP-2026-0001' porque mantiene entidades vinculadas: ...",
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
    "eliminadoEn": "2026-12-14T05:00:00.000Z"
  }
}
```

---

## 6. Matriz de Trazabilidad de Criterios de Aceptación (CA)

| Criterio de Aceptación (CA) | Casos Asociados | Estado QA | Observaciones Técnicas |
|---|---|:---:|---|
| **CA-1:** El sistema debe proveer una acción de eliminación en el listado y detalle del evento ATP, restringida al rol Administrador. | `CP-H63-WEB-01`, `CP-H63-WEB-02`, `CP-H63-WEB-03`, `BUG-H63-WEB-01` | 🟡 **PARCIAL (OBSERVADO)** | Acción implementada en `EventosAtpTabla` y `[id]/page.tsx` con guarda `usePuedeEliminarEventoAtp` (*Fail-Closed*), pero `feature/h63-eliminar-evento-atp` presenta regresiones 404/RBAC en `page.tsx` y `[id]/page.tsx` por desfase frente a `origin/develop` (`BUG-H63-WEB-01`). |
| **CA-2:** Al solicitar la eliminación, debe mostrarse un modal de confirmación advirtiendo sobre el impacto de la acción y solicitando confirmación explícita. | `CP-H63-WEB-04`, `CP-H63-WEB-05`, `BUG-H63-WEB-04`, `BUG-H63-WEB-05` | 🟡 **PARCIAL (DEFECTOS ABIERTOS)** | `EventoAtpEliminarModal` despliega advertencia y confirmación explícita, pero cerrar el banner `InlineNotice` tras un `409` reactiva `"Sí, dar de baja"`, falta `useRef` anti doble envío (`BUG-H63-WEB-04`) y usa `<h4>`/`.estadoBadge` fuera del estándar (`BUG-H63-WEB-05`). |
| **CA-3:** Validación crítica de negocio en backend: si el evento ATP tiene entidades vinculadas activas (incidentes no en `RESUELTO` o `NO_ABORDABLE`, eventos de recuperación en ejecución o misiones en curso), la API debe rechazar la eliminación con código `409 Conflict` y un mensaje detallado indicando los elementos activos que impiden la baja. | `CP-H63-WEB-07`, `CP-H63-WEB-11`, `CP-H63-WEB-14`, `BUG-H63-WEB-04`, `BUG-H63-WEB-05` | 🟡 **PARCIAL (CONTRADICCIÓN)** | El cliente web captura y agrupa el `409` (`dependenciasActivas`), aunque la regla activa en backend/documentación bloquea **toda** entidad vinculada incluidos incidentes `RESUELTO`/`NO_ABORDABLE` (`BUG-H63-WEB-05`); además `CP-H63-WEB-14` quedó `BLOQUEADO` (`API_HTTP=000`). |
| **CA-4:** Si no existen operaciones activas, la eliminación debe ser estrictamente lógica, aplicando `eliminado_en = CURRENT_TIMESTAMP`, `eliminado_por_id = usuario.id` y `activo = false` en la tabla `evento_atp`. | `CP-H63-WEB-06`, `CP-H63-WEB-11`, `CP-H63-WEB-14` | 🟡 **PARCIAL (BLOQUEADO EN VIVO)** | El cliente `eventosAtpService.eliminarEventoAtp` consume `DELETE /api/eventos-atp/{id}` y procesa `{ activo: false, eliminadoPorId, eliminadoEn }` (alineado con OpenAPI y tests unitarios de `api`); verificación HTTP en vivo bloqueada (`API_HTTP=000`). |
| **CA-5:** Las relaciones históricas de incidentes o eventos ya resueltos con el `evento_atp_id` deben preservarse íntegras con fines de auditoría y reportería SENAPRED. | `CP-H63-WEB-06`, `CP-H63-WEB-13`, `BUG-H63-WEB-05` | 🔴 **NO CUMPLIDO (CONTRADICCIÓN UI/REGLA)** | Los toasts en `page.tsx:91` y `[id]/page.tsx:229` afirman *"Sus vínculos históricos se conservan para auditoría"*, pero el flujo exige desvincular todo (`evento_atp_id = NULL`) antes de permitir la baja (`BUG-H63-WEB-05`). |
| **CA-6:** El sistema debe emitir el evento WebSocket `evento_atp:eliminado` a las salas `admin`, `encargado` y `mapa` para actualizar las interfaces reactivamente. | `CP-H63-WEB-09`, `CP-H63-WEB-10`, `BUG-H63-WEB-02`, `BUG-H63-WEB-03` | 🔴 **NO CUMPLIDO (DEFECTOS ABIERTOS)** | `useEventoAtpEliminadoSocket` se suscribe a `admin`, `encargado` y `mapa`, pero `[id]/page.tsx` emite un falso warning por eco propio (`BUG-H63-WEB-02`), `useMisiones.ts` falla en resetear `page: 1` (`pagina: 1`), y los selectores de `KanbanFiltros`, `MisionesFiltros` y `AsistenciaSocialFiltros` no se actualizan en vivo (`BUG-H63-WEB-03`). |
| **CA-7:** El endpoint `DELETE /api/eventos-atp/{id}` debe requerir el permiso RBAC `eventos_atp:eliminar`. | `CP-H63-WEB-03`, `CP-H63-WEB-08`, `CP-H63-WEB-11`, `CP-H63-WEB-14` | 🟢 **CUMPLIDO (EN CLIENTE Y CONTRATO)** | `usePuedeEliminarEventoAtp` exige `eventos_atp:eliminar` o rol Administrador (*Fail-Closed*), `eventosAtpService` traduce `401`/`403` citando el permiso y el contrato OpenAPI lo exige explícitamente (validación HTTP en vivo pendiente en `CP-H63-WEB-14`). |
