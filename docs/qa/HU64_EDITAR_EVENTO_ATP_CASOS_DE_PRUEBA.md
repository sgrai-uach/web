# Informe de Auditoría Técnica y Matriz de Casos de Prueba (QA): HU-64 — Editar y Cerrar Eventos ATP (`sgrai-web`)

> **Documento Oficial de Aseguramiento de Calidad (QA) — Frontend Web**  
> **Proyecto:** Sistema de Gestión de Recursos para Atención de Incidentes (SGRAI) — Dirección de Gestión de Riesgos de Desastres, Municipalidad de Valdivia.  
> **Módulo:** Administración y Gestión Territorial / Eventos de Alerta Temprana Preventiva (`sgrai-web` — `/gestion/admin/eventos-atp/{id}/editar` y ruta espejo `/admin/eventos-atp/{id}/editar`).  
> **Historia de Usuario:** HU-64 — *"Como Administrador quiero editar los datos, nivel de alerta y estado de un evento ATP registrado para mantener la información actualizada ante variaciones en la intensidad de las alertas climáticas o decretar el cierre oficial del evento comunal."*  
> **Desarrollador Asignado:** Jonaju1  
> **Aplicación Cliente Auditada:** `sgrai-web` (Next.js 16.3.4 Webpack + React 19.2.8 + TypeScript 5 + CSS Modules + Vitest v3.2.7 + Testing Library + `openapi-fetch`).  
> **Rama Git Evaluada:** `feature/h64-editar-evento-atp`  
> **Commits Evaluados (Conventional Commits):**  
> * `feat(web): agregar contrato, servicio y permiso de edicion de Eventos ATP (H64)`  
> * `feat(web): implementar formulario precargado y cierre de Eventos ATP (H64)`  
> * `feat(web): integrar acciones y WebSocket de Evento ATP actualizado (H64)`  
> * `test(web): cubrir precarga, validaciones y cierre de Eventos ATP (H64)`  
> * `docs(web): documentar manual, QA y arquitectura de H64`  
>  
> **Fecha de Auditoría Inicial:** 16 de Diciembre de 2026 19:58  
> **Fecha de Re-Test:** (Pendiente)  
> **Dictamen Actual:** **NO APROBADO PARA INTEGRACIÓN — 5 DEFECTOS ABIERTOS (1 CRÍTICO, 2 ALTOS, 2 MEDIOS)**

---

## 1. Resumen Ejecutivo de Auditoría Técnica

Se realizó la inspección forense de código, análisis de sincronización Git contra `origin/develop`, verificación de contratos OpenAPI frente a `sgrai-api`, validación de reglas de negocio, control de acceso RBAC, tiempo real (Socket.io), cumplimiento de guía visual institucional (`GEMINI.md`) y ejecución completa de pruebas automatizadas, linter, typecheck y compilación de producción para la historia de usuario **HU-64** en `sgrai-web`.

| Métrica de Calidad | Auditoría Inicial (`16/12/2026 19:58`) | Re-Test | Observaciones Verificadas |
|---|---|:---:|---|
| **Total de Ítems Evaluados en Matriz** | **26** (`5` Defectos + `21` Casos) | `(Pendiente)` | Cobertura de formulario, cierre oficial, RBAC, WebSocket, contrato OpenAPI y regresión H60/H62 |
| **Ítems Aprobados (`APROBADO`)** | **17 / 26** (`65.4%`) | `(Pendiente)` | `17` casos aprobados (`85.0%` de los 20 casos funcionales ejecutables en suite web) |
| **Defectos Abiertos (`ABIERTO`)** | **5** (`1` Crítico, `2` Altos, `2` Medios) | `(Pendiente)` | `BUG-H64-WEB-01` a `BUG-H64-WEB-05` requieren corrección antes de integrar en `develop` |
| **Casos Fallidos (`FALLIDO`)** | **3** (`CP-H64-WEB-08`, `12`, `18`) | `(Pendiente)` | Impactados por `BUG-H64-WEB-02` y `BUG-H64-WEB-03` |
| **Casos Bloqueados (`BLOQUEADO`)** | **1** (`CP-H64-WEB-21`) | `(Pendiente)` | Instancia local de `sgrai-api` (`http://localhost:3001`) fuera de línea durante la ejecución |
| **Sincronización con `origin/develop`** | **134 commits de atraso / 1 conflicto** | `(Pendiente)` | `git merge-tree` detecta conflicto de contenido en `src/types/api-generated.d.ts` y faltan 6 rutas OpenAPI vigentes |
| **Suites Focalizadas HU-64 (9 archivos Vitest)** | **68 / 68 pass** (`2.73s`) | `(Pendiente)` | `0` errores y `0` warnings `act(...)` en los 9 archivos ejecutados (`npm test -- -t "(H64)"`: `17/17` pass) |
| **Suite Global `sgrai-web` (`npm test`)** | **1459 / 1459 pass** (`191/191` archivos, `37.24s`) | `(Pendiente)` | Sin regresiones en suites existentes; `0` warnings `act(...)` en archivos ATP |
| **Análisis Estático (`npm run lint`)** | **0 errores (5 warnings)** | `(Pendiente)` | `0` errores y `0` warnings en archivos de HU-64 (5 warnings preexistentes en `IncidenteMisionesSection.tsx` y `useIncidentesKanban.test.ts`) |
| **Chequeo de Tipos (`npx next typegen && npx tsc --noEmit`)** | **0 errores** (tras limpiar `.next`) | `(Pendiente)` | Artefactos previos en `.next/types` de `develop` provocaban `TS2307`; tras `rm -rf .next` y `next typegen`, `tsc` finaliza limpio |
| **Build de Producción (`npm run build`)** | **Exitoso (52/52 rutas)** | `(Pendiente)` | Next.js 16.3.4 Webpack compila `/admin/eventos-atp/[id]/editar` y `/gestion/admin/eventos-atp/[id]/editar`; `OK: sin Google Fonts` |

---

## 2. Registro Técnico de Defectos Detectados

| ID Defecto | Título y Descripción Técnica del Defecto | Severidad | Archivo(s) Afectado(s) | Fecha Detección | Estado | Fecha Re-Test | Solución / Commit |
|---|---|:---:|---|:---:|:---:|:---:|---|
| `BUG-H64-WEB-01` | **Desincronización crítica con `origin/develop` (`134` commits de atraso), conflicto de fusión en `src/types/api-generated.d.ts` y omisión de 6 rutas OpenAPI vigentes:** La rama nace desde `6d29fdcc` (PR #69, H62), omitiendo 134 commits integrados en `origin/develop` (H19, H23, H42, H44, H47, H48, H71, H72, H77, H86 y correcciones de seguridad/CI). `git merge-tree --write-tree HEAD origin/develop` falla con conflicto en `src/types/api-generated.d.ts`, donde faltan 6 endpoints vigentes (`/api/misiones/{id}/hitos`, `/api/misiones/{id}/llegada`, `/api/eventos-atp/asistencia-social/{id}/fibe`, `/api/misiones/{id}/apoyo`, `/api/recursos/terreno/mapa`, `/api/personal/ubicacion`). | **Crítica** | `src/types/api-generated.d.ts` | 16/12/2026 19:58 | **ABIERTO** | `(Pendiente)` | Pendiente (Rechazado en Code Review) |
| `BUG-H64-WEB-02` | **Errores de servidor invisibles en `EventoAtpCerrarModal`, reintento habilitado tras `409`, bloqueo falso por `fechaTermino` estimada previa y aviso contradictorio tras `409`:** (1) En `src/hooks/useEventoAtpEdicionForm.ts` (línea 311), `handleConfirmarCierre` evalúa `if (!isValid)` usando `clientErrors` (que valida el `formData.fechaTermino` previo del formulario principal en lugar de `fechaTerminoReal`), bloqueando el cierre con un error falso en `fechaTerminoReal` si el campo estimado previo estaba vacío o era anterior al inicio, y omitiendo marcar `touched` en el formulario. (2) `EventoAtpCerrarModal` no recibe `serverError`, `serverFieldErrors` ni `bloqueado`; ante un error HTTP (`400`, `403`, `404`, `409`, `500`), el modal queda abierto sin mostrar el error (renderizado detrás del backdrop) y ante `409` mantiene habilitado el botón **Confirmar cierre**. (3) Cuando un `409` concurrente activa `bloqueado = true` sobre un evento cargado como `ACTIVO`, `EventoAtpEditarForm.tsx` (línea 118) sigue leyendo `evento.estado`, mostrando *"El Evento ATP se encuentra en estado Activo. Los eventos finalizados o cancelados no admiten nuevas ediciones."* | **Alta** | `src/hooks/useEventoAtpEdicionForm.ts`, `src/components/admin/eventos-atp/EventoAtpEditarForm.tsx`, `src/components/admin/eventos-atp/EventoAtpCerrarModal.tsx` | 16/12/2026 19:58 | **ABIERTO** | `(Pendiente)` | Pendiente (Rechazado en Code Review) |
| `BUG-H64-WEB-03` | **Sincronización WebSocket `evento_atp:actualizado` incompleta en `EventoAtpResumenDrawer`, `EditarEventoAtpPage` y filtros de Centro de Mando y Asistencia Social:** (1) En `EventoAtpResumenDrawer.tsx` (líneas 140 y 149), el efecto solo depende de `[isOpen, eventoId, reintento]` y `const datos = resumenActual ?? evento;`, por lo que al llegar `evento_atp:actualizado` mientras el drawer está abierto, `EventosAtpPage` actualiza `eventoSeleccionado` pero el drawer conserva el `resumenActual` obsoleto (título, nivel de alerta, fechas, estado y el botón **Editar Evento ATP** aunque haya pasado a `FINALIZADO`). (2) `EditarEventoAtpPage` (`src/app/(admin)/admin/eventos-atp/[id]/editar/page.tsx`) no se suscribe a `useEventoAtpActualizadoSocket` para bloquear o refrescar ante ediciones/cierres concurrentes. (3) En Centro de Mando y Asistencia Social, `KanbanFiltros.tsx` (línea 73), `MisionesFiltros.tsx` (línea 65) y `AsistenciaSocialFiltros.tsx` (línea 62) consultan `listarEventosAtp({ estado: 'ACTIVO', limit: 100 })` directamente una sola vez al montar, sin utilizar `SelectorEventoAtp` ni suscribirse a `evento_atp:actualizado`, manteniendo nombres obsoletos o eventos ya finalizados hasta recargar la página. | **Alta** | `src/components/admin/eventos-atp/EventoAtpResumenDrawer.tsx`, `src/app/(admin)/admin/eventos-atp/[id]/editar/page.tsx`, `src/components/mando/KanbanFiltros.tsx`, `src/components/mando/misiones/MisionesFiltros.tsx`, `src/components/asistencia-social/AsistenciaSocialFiltros.tsx` | 16/12/2026 19:58 | **ABIERTO** | `(Pendiente)` | Pendiente (Rechazado en Code Review) |
| `BUG-H64-WEB-04` | **Omisión del permiso `eventos_atp:editar` en `SimulatedSessionContext` y catálogos `PERMISOS_SISTEMA` / `PERMISOS_DEFAULT_SISTEMA`:** En `src/context/SimulatedSessionContext.tsx` (líneas 97–99), `obtenerPermisosFallback` asigna al perfil `Administrador` los permisos `'eventos_atp:crear'`, `'eventos_atp:leer'` y `'eventos_atp:vincular'`, pero omite `'eventos_atp:editar'`. Asimismo, `'eventos_atp:editar'` no figura en `PERMISOS_SISTEMA` (`src/types/seguridad.ts`) ni en `PERMISOS_DEFAULT_SISTEMA` (`src/services/seguridadService.ts`), generando inconsistencia frente a la migración `100_evento_atp_edicion.ts` de `sgrai-api` cuando se evalúa `hasPermission('eventos_atp:editar')` o se administra el catálogo de permisos offline. | **Media** | `src/context/SimulatedSessionContext.tsx`, `src/types/seguridad.ts`, `src/services/seguridadService.ts` | 16/12/2026 19:58 | **ABIERTO** | `(Pendiente)` | Pendiente (Rechazado en Code Review) |
| `BUG-H64-WEB-05` | **Brechas en pruebas automatizadas HU-64, desfase menor y ausencia de capturas en `H64-editar-evento-atp.md`, y estilos inline residuales:** (1) `usePuedeEditarEventoAtp.test.tsx` contiene solo 1 prueba (no cubre `cargando`, `isMounted: false`, `cargandoPermisos`, `ADMIN`, permiso granular sin ser admin ni usuario sin permiso); `SelectorEventoAtp.test.tsx` no prueba `evento_atp:actualizado`; `EventoAtpResumenDrawer.test.tsx`, `EventosAtpPage.test.tsx` y `[id]/__tests__/page.test.tsx` no verifican los botones `Editar Evento ATP` ni `evento_atp:actualizado`; `[id]/editar/__tests__/page.test.tsx` omite ausencia de `eventos_atp:leer`, `403`/`500` con Reintentar, `cargandoSesion`, `/gestion/...` y redirección `onUpdated`; `EventoAtpEditarForm.test.tsx` omite `403`, `400` con `errors` por campo y `fechaTerminoReal < fechaInicio` en el modal. (2) No existe el directorio `docs/manuals/assets/H64-editar-evento-atp/` requerido por `GEMINI.md` §7 y el paso 5 de la sección 6 del manual `H64-editar-evento-atp.md` (línea 107) omite indicar que tras finalizar se redirige al detalle. (3) `EventoAtpEditarForm.tsx`, `EventoAtpCerrarModal.tsx`, `EventoAtpResumenDrawer.tsx` (línea 372) y `editar/page.tsx` conservan atributos `style={{ ... }}` inline en contenedores y bloque de errores en lugar de clases en CSS Modules. | **Media** | `src/hooks/__tests__/usePuedeEditarEventoAtp.test.tsx`, `src/components/eventos-atp/__tests__/SelectorEventoAtp.test.tsx`, `src/components/admin/eventos-atp/__tests__/EventoAtpResumenDrawer.test.tsx`, `src/app/(admin)/admin/eventos-atp/__tests__/EventosAtpPage.test.tsx`, `src/app/(admin)/admin/eventos-atp/[id]/__tests__/page.test.tsx`, `src/app/(admin)/admin/eventos-atp/[id]/editar/__tests__/page.test.tsx`, `src/components/admin/eventos-atp/__tests__/EventoAtpEditarForm.test.tsx`, `docs/manuals/H64-editar-evento-atp.md`, `src/components/admin/eventos-atp/EventoAtpEditarForm.tsx`, `src/components/admin/eventos-atp/EventoAtpCerrarModal.tsx` | 16/12/2026 19:58 | **ABIERTO** | `(Pendiente)` | Pendiente (Rechazado en Code Review) |

---

## 3. Matriz Consolidada de Casos de Prueba (13 Columnas)

| ID Caso | Título del Caso de Prueba | Tipo de Prueba | Nivel | Prioridad | Precondición | Datos de Prueba (Payload / Headers / Query) | Resultado Esperado | Resultado Obtenido | Estado | Fecha / Hora Ejecución | Fecha / Hora Re-Test | Solución / Commit |
|---|---|---|---|---|---|---|---|---|:---:|:---:|:---:|---|
| `BUG-H64-WEB-01` | Sincronización de rama con `origin/develop`, resolución de conflictos en `api-generated.d.ts` y paridad OpenAPI | Integración / Git | Repositorio / Contratos | Crítica | Rama `feature/h64-editar-evento-atp` comparada contra `origin/develop` | `git rev-list --count HEAD..origin/develop` y `git merge-tree --write-tree HEAD origin/develop` | Rama sincronizada (`0` commits detrás), fusión sin conflictos y 100% de paths OpenAPI vigentes en `src/types/api-generated.d.ts` | Fallido: `134` commits detrás de `origin/develop`, conflicto de fusión en `src/types/api-generated.d.ts` y 6 rutas OpenAPI de `develop` ausentes | **ABIERTO** | 16/12/2026 19:58 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H64-WEB-02` | Manejo de errores HTTP en `EventoAtpCerrarModal`, deshabilitación ante `409`, independencia de `fechaTermino` estimada previa y texto post-409 | Funcional / Concurrencia | Hook / Modal / Formulario | Alta | Formulario de edición en evento `ACTIVO` con error previo en fecha estimada o error HTTP (`400`/`403`/`409`) al confirmar cierre | `fechaTermino` estimada `< fechaInicio` + `fechaTerminoReal` válida en modal; `PATCH` respondiendo `409 Conflict` | Permite finalizar si `fechaTerminoReal` es válida; muestra errores HTTP dentro del modal; bloquea botón Confirmar cierre tras `409` y muestra aviso coherente de solo lectura | Fallido: `if (!isValid)` bloquea por fecha estimada previa; modal oculta `serverError` y deja Confirmar habilitado tras `409`; aviso principal indica "en estado Activo" | **ABIERTO** | 16/12/2026 19:58 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H64-WEB-03` | Propagación completa del evento WebSocket `evento_atp:actualizado` en drawer resumen, página editar y filtros de Centro de Mando y Asistencia Social | Tiempo Real / Integración | Componentes / Páginas | Alta | Sesiones abiertas en listado con drawer abierto, página `/editar`, Tablero Kanban, Modal Misiones y Asistencia Social | Emisión WS `evento_atp:actualizado` a `admin`, `encargado`, `supervisor` y `mapa` | Drawer actualiza cabecera, estado y oculta "Editar" al finalizar; `/editar` advierte cierre concurrente; `KanbanFiltros`, `MisionesFiltros` y `AsistenciaSocialFiltros` refrescan opciones | Fallido: `EventoAtpResumenDrawer` congela `resumenActual` obsoleto; `EditarEventoAtpPage` no escucha socket; los 3 filtros no usan `SelectorEventoAtp` ni escuchan `evento_atp:actualizado` | **ABIERTO** | 16/12/2026 19:58 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H64-WEB-04` | Registro de permiso `eventos_atp:editar` en `SimulatedSessionContext`, `PERMISOS_SISTEMA` y `PERMISOS_DEFAULT_SISTEMA` | Seguridad / RBAC | Contexto / Catálogo | Media | Sesión simulada de Administrador en modo fallback offline y consulta de catálogo de permisos | `SimulatedSessionContext.tsx` (`obtenerPermisosFallback`), `src/types/seguridad.ts`, `src/services/seguridadService.ts` | `eventos_atp:editar` incluido en permisos por defecto de Administrador y en catálogo base del sistema | Fallido: `SimulatedSessionContext` incluye `crear`, `leer` y `vincular`, pero omite `eventos_atp:editar`; ausente en `PERMISOS_SISTEMA` y `PERMISOS_DEFAULT_SISTEMA` | **ABIERTO** | 16/12/2026 19:58 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H64-WEB-05` | Cobertura completa de pruebas unitarias/socket HU-64, evidencias en manual `H64-editar-evento-atp.md` y eliminación de estilos inline | Calidad / Pruebas / Docs | Suites Vitest / Docs / UI | Media | Auditoría de suites en `events-atp`, `docs/manuals/H64-editar-evento-atp.md` y estilos en componentes H64 | `usePuedeEditarEventoAtp.test.tsx`, `SelectorEventoAtp.test.tsx`, `EventoAtpResumenDrawer.test.tsx`, `EventosAtpPage.test.tsx`, `[id]/page.test.tsx`, `editar/page.test.tsx`, `EventoAtpEditarForm.test.tsx` | Pruebas cubren RBAC granular, botón Editar en drawer/detalle, `evento_atp:actualizado` en consumidores, `403`/`400`/cierre inválido; carpeta `assets/H64-editar-evento-atp/` y CSS Modules sin `style={{}}` | Fallido: faltan tests para esos escenarios en 7 archivos de prueba; no existe `docs/manuals/assets/H64-editar-evento-atp/`; manual omite redirección en cierre; persisten `style={{}}` inline | **ABIERTO** | 16/12/2026 19:58 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `CP-H64-WEB-01` | Acceso al formulario de edición precargado en `/gestion/admin/eventos-atp/{id}/editar` y `/admin/eventos-atp/{id}/editar` (CA-1, CA-7) | Funcional / Enrutamiento | Página / Build | Crítica | Usuario autenticado con permisos `eventos_atp:editar` y `eventos_atp:leer` (o rol Administrador) | Navegación a `/admin/eventos-atp/50000000-0000-4000-8000-000000000001/editar` con `GET /api/eventos-atp/{id}` `200 OK` | Compila ambas rutas en App Router, consulta `obtenerEventoAtp(id)` y renderiza `PageTitleCard` y `EventoAtpEditarForm` | Verificado en `page.test.tsx` (`3/3` pass) y `npm run build` (`ƒ /admin/eventos-atp/[id]/editar` y `ƒ /gestion/admin/eventos-atp/[id]/editar` compiladas) | **APROBADO** | 16/12/2026 19:58 | - | feat(web): implementar formulario precargado y cierre de Eventos ATP (H64) |
| `CP-H64-WEB-02` | Bloqueo de acceso Fail-Closed en cliente para usuarios sin permiso `eventos_atp:editar` o `eventos_atp:leer` (CA-7) | Seguridad / RBAC | Página / Hook | Crítica | Usuario sin permiso `eventos_atp:editar` o contexto de sesión no hidratado | `usePuedeEditarEventoAtp() === false` en `EditarEventoAtpPage`; `AuthContext = null`, `SimulatedSessionContext = null` | No dispara `obtenerEventoAtp(id)` en cliente y despliega `AccesoDenegadoState` citando `'eventos_atp:editar'` | Verificado en `page.test.tsx` (`muestra acceso restringido sin permiso de edición`) y `usePuedeEditarEventoAtp.test.tsx` (`1/1` pass) | **APROBADO** | 16/12/2026 19:58 | - | feat(web): agregar contrato, servicio y permiso de edicion de Eventos ATP (H64) |
| `CP-H64-WEB-03` | Precarga completa de nombre, descripción, amenaza, nivel de alerta, fechas estimadas y delegaciones en `EventoAtpEditarForm` (CA-1, CA-2) | Funcional | Componente / Hook | Crítica | Evento ATP `ACTIVO` cargado con delegación `DEL_NORTE` y vigencia ISO-8601 | `nombre: 'Sistema Frontal Mayo 2026'`, `tipoAmenaza: 'METEOROLOGICA'`, `nivelAlerta: 'AMARILLA'`, `delegaciones: [DEL_NORTE]` | Todos los campos del formulario muestran los valores actuales; fechas convertidas a `datetime-local` y checkbox de delegación marcado | Verificado en `EventoAtpEditarForm.test.tsx` (`precarga los datos actuales y muestra el código como solo lectura`, `7/7` pass) | **APROBADO** | 16/12/2026 19:58 | - | test(web): cubrir precarga, validaciones y cierre de Eventos ATP (H64) |
| `CP-H64-WEB-04` | Inmutabilidad visual y de contrato del código identificador `ATP-AAAA-####` durante la edición (CA-2) | Regla de Negocio / UI | Componente / Hook | Alta | Formulario abierto sobre evento `ATP-2026-0001` | `codigoEditable={false}` en `EventoAtpDatosSection` y `construirPayload()` en `useEventoAtpEdicionForm` | Campo `Código identificador` visible y deshabilitado; el payload `PATCH` nunca incluye la propiedad `codigo` | Verificado en `EventoAtpEditarForm.test.tsx` (`toBeDisabled()`) y en inspección de `useEventoAtpEdicionForm.ts` (`construirPayload`) | **APROBADO** | 16/12/2026 19:58 | - | feat(web): implementar formulario precargado y cierre de Eventos ATP (H64) |
| `CP-H64-WEB-05` | Edición de datos descriptivos, nivel de alerta y delegaciones mediante `PATCH /api/eventos-atp/{id}` con feedback y retorno al detalle (CA-2) | Funcional / Integración | Formulario / Servicio | Crítica | Evento `ACTIVO` cargado y `actualizarEventoAtp` respondiendo `200 OK` | Cambio de `nombre` a `'Sistema Frontal Actualizado'` y `nivelAlerta` a `'ROJA'` | Ejecuta `actualizarEventoAtp(id, payload)`, muestra toast de éxito, invoca `onUpdated(actualizado)` y redirige a `${basePath}/${id}` | Verificado en `EventoAtpEditarForm.test.tsx` (`envía los cambios de datos y nivel de alerta`), `eventosAtpService.test.ts` y `editar/page.tsx` | **APROBADO** | 16/12/2026 19:58 | - | feat(web): implementar formulario precargado y cierre de Eventos ATP (H64) |
| `CP-H64-WEB-06` | Validación cliente impidiendo guardar cuando `fechaTermino < fechaInicio` en el formulario principal (CA-4) | Validación / Negocio | Formulario / Validación | Crítica | Formulario en evento `ACTIVO` con `fechaInicio` `2026-05-01` | `fechaTermino` modificada a `'2026-04-30T10:00'` | Bloquea el envío mostrando mensaje `"La fecha y hora de término debe ser mayor o igual a la fecha y hora de inicio."` sin invocar `actualizarEventoAtp` | Verificado en `EventoAtpEditarForm.test.tsx` (`bloquea el envío si el término es anterior al inicio`, `spy` no invocado) | **APROBADO** | 16/12/2026 19:58 | - | test(web): cubrir precarga, validaciones y cierre de Eventos ATP (H64) |
| `CP-H64-WEB-07` | Despliegue del modal de confirmación `EventoAtpCerrarModal` al seleccionar transición `FINALIZADO` (CA-3, CA-4) | Funcional / UX | Modal / Formulario | Crítica | Formulario en evento `ACTIVO` con selector de estado en `Activo` | Cambio en `<Select id="evento-atp-estado">` a `'FINALIZADO'` | Abre diálogo `"Finalizar Evento ATP"` con código, nombre, advertencia de cierre irreversible, conservación histórica y campo `Fecha y hora real de término` | Verificado en `EventoAtpEditarForm.test.tsx` (`solicita confirmación y fecha real de término al finalizar`) y `EventoAtpCerrarModal.tsx` | **APROBADO** | 16/12/2026 19:58 | - | feat(web): implementar formulario precargado y cierre de Eventos ATP (H64) |
| `CP-H64-WEB-08` | Validación de cierre sin `fechaTerminoReal` o con fecha estimada previa inválida antes de finalizar (CA-3, CA-4) | Validación / Flujo | Modal / Hook | Crítica | Modal `EventoAtpCerrarModal` abierto tras vaciar fecha estimada previa o dejando `fechaTerminoReal = ''` | `fechaTerminoReal = ''`; luego `formData.fechaTermino = '2026-04-30T10:00'` con `fechaTerminoReal = '2026-05-05T18:00'` | Exige `fechaTerminoReal` cuando falta y permite finalizar cuando `fechaTerminoReal` es válida sin quedar bloqueado por la fecha estimada previa | Parcial/Fallido: con `fechaTerminoReal = ''` muestra error esperado, pero si la fecha estimada previa era inválida `useEventoAtpEdicionForm.ts:311` bloquea falsamente el cierre (`BUG-H64-WEB-02`) | **FALLIDO** | 16/12/2026 19:58 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `CP-H64-WEB-09` | Cierre oficial exitoso enviando `estado: 'FINALIZADO'` y `fechaTermino` real ISO-8601 válida (CA-3, CA-4) | Funcional / Integración | Modal / Servicio | Crítica | Modal abierto sobre evento `ACTIVO` con datos válidos | `fechaTerminoReal = '2026-05-05T18:00'` -> `PATCH /api/eventos-atp/{id}` | Invoca `actualizarEventoAtp` con `estado: 'FINALIZADO'` y `fechaTermino` ISO-8601, cierra modal, muestra toast y ejecuta `onUpdated` | Verificado en `EventoAtpEditarForm.test.tsx` (`2026-05-05T18:00` convertido a ISO) y `eventosAtpService.test.ts` (`envía PATCH /api/eventos-atp/{id}`) | **APROBADO** | 16/12/2026 19:58 | - | test(web): cubrir precarga, validaciones y cierre de Eventos ATP (H64) |
| `CP-H64-WEB-10` | Reversión del selector de estado a `ACTIVO` al cancelar el modal de cierre oficial (CA-3) | Funcional / UX | Modal / Hook | Alta | Modal `EventoAtpCerrarModal` abierto | Clic en botón `Cancelar` dentro del diálogo | Cierra modal, restablece `<Select>` a `'ACTIVO'` y no realiza petición `PATCH` | Verificado en `EventoAtpEditarForm.test.tsx` (`revierte a ACTIVO si se cancela el modal de cierre`) | **APROBADO** | 16/12/2026 19:58 | - | test(web): cubrir precarga, validaciones y cierre de Eventos ATP (H64) |
| `CP-H64-WEB-11` | Renderizado en modo solo lectura cuando el evento ya está `FINALIZADO` o `CANCELADO` (CA-3) | Regla de Negocio / UI | Formulario | Crítica | Evento con `estado: 'FINALIZADO'` o `'CANCELADO'` | `evento={{ ...evento, estado: 'FINALIZADO' }}` | Muestra `InlineNotice` de advertencia, deshabilita `<fieldset>` completo, oculta botón `Guardar cambios` y muestra `Volver al detalle` | Verificado en `EventoAtpEditarForm.test.tsx` (`muestra el evento en solo lectura cuando ya está finalizado`) | **APROBADO** | 16/12/2026 19:58 | - | feat(web): implementar formulario precargado y cierre de Eventos ATP (H64) |
| `CP-H64-WEB-12` | Manejo de rechazo `409 Conflict` concurrente en guardado directo y en modal de cierre (CA-3) | Concurrencia / Errores | Formulario / Modal / Servicio | Alta | Evento cargado `ACTIVO` que fue finalizado por otro usuario antes de confirmar edición o cierre | `actualizarEventoAtp` rechaza con `EventoAtpServiceError` `statusCode: 409` | Muestra error visible donde opera el usuario, bloquea reintentos en modal y formulario, y despliega aviso coherente de solo lectura | Parcial/Fallido: en formulario principal muestra error y bloquea `Guardar`, pero deja texto `"en estado Activo"`; desde modal el `409` queda oculto tras el backdrop y `Confirmar cierre` sigue activo (`BUG-H64-WEB-02`) | **FALLIDO** | 16/12/2026 19:58 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `CP-H64-WEB-13` | Traducción de respuesta `403 Forbidden` de `PATCH /api/eventos-atp/{id}` citando el permiso `eventos_atp:editar` (CA-7) | Seguridad / Contrato | Servicio DAL | Crítica | Llamada a `actualizarEventoAtp` por sesión sin permiso `eventos_atp:editar` | `apiClient.PATCH` retorna `{ status: 403, error: { message: 'Acceso denegado.' } }` | Lanza `EventoAtpServiceError` con `statusCode: 403` y mensaje que cita explícitamente `eventos_atp:editar` | Verificado en `eventosAtpService.test.ts` (`traduce el 403 a un mensaje que cita eventos_atp:editar`, `25/25` pass) | **APROBADO** | 16/12/2026 19:58 | - | feat(web): agregar contrato, servicio y permiso de edicion de Eventos ATP (H64) |
| `CP-H64-WEB-14` | Despliegue de error controlado cuando el evento solicitado retorna `404 Not Found` | Resiliencia / Errores | Página / Servicio | Alta | Navegación a `/editar` con UUID inexistente o eliminado | `obtenerEventoAtp` retorna `{ exito: false, codigoError: 404, mensaje: 'El Evento ATP indicado no existe.' }` | Muestra `InlineNotice` de error con el mensaje sin renderizar formulario ni botón `Reintentar` | Verificado en `editar/__tests__/page.test.tsx` (`muestra el error 404 cuando el evento no existe`, `3/3` pass) | **APROBADO** | 16/12/2026 19:58 | - | test(web): cubrir precarga, validaciones y cierre de Eventos ATP (H64) |
| `CP-H64-WEB-15` | Visibilidad de enlace `Editar` en `EventosAtpTabla` solo para eventos `ACTIVO` autorizados sin propagar clic al drawer | Funcional / Navegación | Tabla | Alta | Listado con fila `ACTIVO` y usuario con `puedeEditar = true` | `EventosAtpTabla` con `basePath="/gestion/admin/eventos-atp"` y `puedeEditar` | Renderiza `<Button href="/gestion/admin/eventos-atp/{id}/editar">` y al hacer clic no invoca `onSeleccionar` | Verificado en `EventosAtpTabla.test.tsx` (`muestra la acción Editar para eventos activos...`, `6/6` pass) | **APROBADO** | 16/12/2026 19:58 | - | feat(web): integrar acciones y WebSocket de Evento ATP actualizado (H64) |
| `CP-H64-WEB-16` | Botón `Editar Evento ATP` en cabecera de `DetalleEventoAtpPage` y footer de `EventoAtpResumenDrawer` para eventos `ACTIVO` | Funcional / Navegación | Página / Drawer | Alta | Usuario con `eventos_atp:editar` consultando evento en estado `ACTIVO` | `puedeEditar === true` y `estado === 'ACTIVO'` en `[id]/page.tsx` y `EventoAtpResumenDrawer.tsx` | Muestra acción `Editar Evento ATP` apuntando a `${basePath}/${id}/editar` | Verificado por inspección en `[id]/page.tsx` (líneas 354–363) y `EventoAtpResumenDrawer.tsx` (líneas 373–381); cobertura unitaria pendiente en `BUG-H64-WEB-05` | **APROBADO** | 16/12/2026 19:58 | - | feat(web): integrar acciones y WebSocket de Evento ATP actualizado (H64) |
| `CP-H64-WEB-17` | Ocultamiento de acciones de edición cuando el evento está `FINALIZADO` o el usuario carece de `eventos_atp:editar` | Regla de Negocio / RBAC | Tabla / Drawer / Detalle | Crítica | Evento en estado `FINALIZADO` o usuario sin permiso `eventos_atp:editar` | `estado: 'FINALIZADO'` con `puedeEditar = true` en `EventosAtpTabla` | No renderiza botón ni enlace de edición en tabla, drawer ni detalle | Verificado en `EventosAtpTabla.test.tsx` (`no muestra Editar para eventos finalizados`, `6/6` pass); cobertura de drawer/detalle pendiente en `BUG-H64-WEB-05` | **APROBADO** | 16/12/2026 19:58 | - | test(web): cubrir precarga, validaciones y cierre de Eventos ATP (H64) |
| `CP-H64-WEB-18` | Suscripción WebSocket `evento_atp:actualizado` en salas `admin`, `encargado`, `supervisor` y `mapa` y propagación reactiva en UI (CA-6) | Tiempo Real / Integración | Hook / Páginas / Centro de Mando | Crítica | Módulos montados con socket conectado escuchando `evento_atp:actualizado` | `useEventoAtpActualizadoSocket` + `EventoAtpResumenDrawer` + `EditarEventoAtpPage` + filtros de Centro de Mando/Asistencia Social | Salas suscritas y limpieza al desmontar; todas las vistas y filtros activos refrescan datos y estado en vivo sin recargar | Parcial/Fallido: `useEventoAtpActualizadoSocket.test.tsx` (`2/2` pass) valida suscripción en salas, pero fallan drawer resumen, `/editar` y filtros `KanbanFiltros`, `MisionesFiltros` y `AsistenciaSocialFiltros` (`BUG-H64-WEB-03`) | **FALLIDO** | 16/12/2026 19:58 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `CP-H64-WEB-19` | Exclusión automática de eventos `FINALIZADO` en `SelectorEventoAtp` y regresión de vinculación H60 (Nota H60) | Regresión / Integración | Componente H60 | Crítica | Evento ATP transiciona a `FINALIZADO` mientras `SelectorEventoAtp` o `VinculoEventoAtpPanel` están montados | `SelectorEventoAtp` consulta `estado: 'ACTIVO'` y escucha `evento_atp:actualizado` | El evento finalizado deja de ofrecerse en `SelectorEventoAtp` sin alterar entidades históricamente vinculadas en detalle | Verificado en `SelectorEventoAtp.tsx`, `SelectorEventoAtp.test.tsx` (`4/4`), `VinculoEventoAtpPanel.test.tsx` (`5/5`) y `[id]/__tests__/page.test.tsx` (`10/10`) | **APROBADO** | 16/12/2026 19:58 | - | feat(web): integrar acciones y WebSocket de Evento ATP actualizado (H64) |
| `CP-H64-WEB-20` | Regresión integral H60/H62, verificación de fuentes locales, ESLint, TypeScript estricto, build Next.js y suite global Vitest | Regresión / Build | Sistema Completo | Crítica | Rama `feature/h64-editar-evento-atp` con `.next` regenerado | `grep -rn "next/font/google" src`, `npm run lint`, `rm -rf .next && npx next typegen && npx tsc --noEmit`, `npm run build`, `npm test` | `0` imports `next/font/google`, `0` errores ESLint, `0` errores `tsc`, build `52/52` rutas y `100%` tests en verde | `OK: sin Google Fonts`; ESLint `0` errores (`5` warnings ajenos); `tsc` `0` errores; build `52/52` rutas; `npm test` `191/191` archivos (`1459/1459` pass) | **APROBADO** | 16/12/2026 19:58 | - | test(web): cubrir precarga, validaciones y cierre de Eventos ATP (H64) |
| `CP-H64-WEB-21` | Validación en vivo HTTP/JSON de `PATCH /api/eventos-atp/{id}` (`200`, `400`, `401`, `403`, `404`, `409`), auditoría BD y WebSocket contra `sgrai-api` (CA-5, CA-6, CA-7) | Integración API | cURL / Backend | Crítica | Instancia local de `sgrai-api` activa en `http://localhost:3001` | Peticiones cURL a `PATCH /api/eventos-atp/{id}` sin token, sin permiso, con payload válido/cierre e inconsistencias | Respuestas `401`, `403`, `400`, `404`, `409` y `200` conforme al contrato OpenAPI de `src/types/api-generated.d.ts` | Bloqueado: `http://localhost:3001` fuera de línea durante la auditoría (`API_3001_OFFLINE`); paridad contractual verificada en `eventosAtpService.test.ts` (`25/25`) y revisión estática de `sgrai-api` | **BLOQUEADO** | 16/12/2026 19:58 | (Pendiente) | Pendiente (Instancia sgrai-api :3001 fuera de línea) |

---

## 4. Bloque TSV para Hoja de Cálculo

````tsv
ID Caso	Título del Caso de Prueba	Tipo de Prueba	Nivel	Prioridad	Precondición	Datos de Prueba (Payload / Headers / Query)	Resultado Esperado	Resultado Obtenido	Estado	Fecha / Hora Ejecución	Fecha / Hora Re-Test	Solución / Commit
BUG-H64-WEB-01	Sincronización de rama con origin/develop, resolución de conflictos en api-generated.d.ts y paridad OpenAPI	Integración / Git	Repositorio / Contratos	Crítica	Rama feature/h64-editar-evento-atp comparada contra origin/develop	git rev-list --count HEAD..origin/develop y git merge-tree --write-tree HEAD origin/develop	Rama sincronizada (0 commits detrás), fusión sin conflictos y 100% de paths OpenAPI vigentes en src/types/api-generated.d.ts	Fallido: 134 commits detrás de origin/develop, conflicto de fusión en src/types/api-generated.d.ts y 6 rutas OpenAPI de develop ausentes	ABIERTO	16/12/2026 19:58	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H64-WEB-02	Manejo de errores HTTP en EventoAtpCerrarModal, deshabilitación ante 409, independencia de fechaTermino estimada previa y texto post-409	Funcional / Concurrencia	Hook / Modal / Formulario	Alta	Formulario de edición en evento ACTIVO con error previo en fecha estimada o error HTTP (400/403/409) al confirmar cierre	fechaTermino estimada < fechaInicio + fechaTerminoReal válida en modal; PATCH respondiendo 409 Conflict	Permite finalizar si fechaTerminoReal es válida; muestra errores HTTP dentro del modal; bloquea botón Confirmar cierre tras 409 y muestra aviso coherente de solo lectura	Fallido: if (!isValid) bloquea por fecha estimada previa; modal oculta serverError y deja Confirmar habilitado tras 409; aviso principal indica "en estado Activo"	ABIERTO	16/12/2026 19:58	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H64-WEB-03	Propagación completa del evento WebSocket evento_atp:actualizado en drawer resumen, página editar y filtros de Centro de Mando y Asistencia Social	Tiempo Real / Integración	Componentes / Páginas	Alta	Sesiones abiertas en listado con drawer abierto, página /editar, Tablero Kanban, Modal Misiones y Asistencia Social	Emisión WS evento_atp:actualizado a admin, encargado, supervisor y mapa	Drawer actualiza cabecera, estado y oculta "Editar" al finalizar; /editar advierte cierre concurrente; KanbanFiltros, MisionesFiltros y AsistenciaSocialFiltros refrescan opciones	Fallido: EventoAtpResumenDrawer congela resumenActual obsoleto; EditarEventoAtpPage no escucha socket; los 3 filtros no usan SelectorEventoAtp ni escuchan evento_atp:actualizado	ABIERTO	16/12/2026 19:58	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H64-WEB-04	Registro de permiso eventos_atp:editar en SimulatedSessionContext, PERMISOS_SISTEMA y PERMISOS_DEFAULT_SISTEMA	Seguridad / RBAC	Contexto / Catálogo	Media	Sesión simulada de Administrador en modo fallback offline y consulta de catálogo de permisos	SimulatedSessionContext.tsx (obtenerPermisosFallback), src/types/seguridad.ts, src/services/seguridadService.ts	eventos_atp:editar incluido en permisos por defecto de Administrador y en catálogo base del sistema	Fallido: SimulatedSessionContext incluye crear, leer y vincular, pero omite eventos_atp:editar; ausente en PERMISOS_SISTEMA y PERMISOS_DEFAULT_SISTEMA	ABIERTO	16/12/2026 19:58	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H64-WEB-05	Cobertura completa de pruebas unitarias/socket HU-64, evidencias en manual H64-editar-evento-atp.md y eliminación de estilos inline	Calidad / Pruebas / Docs	Suites Vitest / Docs / UI	Media	Auditoría de suites en events-atp, docs/manuals/H64-editar-evento-atp.md y estilos en componentes H64	usePuedeEditarEventoAtp.test.tsx, SelectorEventoAtp.test.tsx, EventoAtpResumenDrawer.test.tsx, EventosAtpPage.test.tsx, [id]/page.test.tsx, editar/page.test.tsx, EventoAtpEditarForm.test.tsx	Pruebas cubren RBAC granular, botón Editar en drawer/detalle, evento_atp:actualizado en consumidores, 403/400/cierre inválido; carpeta assets/H64-editar-evento-atp/ y CSS Modules sin style={{}}	Fallido: faltan tests para esos escenarios en 7 archivos de prueba; no existe docs/manuals/assets/H64-editar-evento-atp/; manual omite redirección en cierre; persisten style={{}} inline	ABIERTO	16/12/2026 19:58	(Pendiente)	Pendiente (Rechazado en Code Review)
CP-H64-WEB-01	Acceso al formulario de edición precargado en /gestion/admin/eventos-atp/{id}/editar y /admin/eventos-atp/{id}/editar (CA-1, CA-7)	Funcional / Enrutamiento	Página / Build	Crítica	Usuario autenticado con permisos eventos_atp:editar y eventos_atp:leer (o rol Administrador)	Navegación a /admin/eventos-atp/50000000-0000-4000-8000-000000000001/editar con GET /api/eventos-atp/{id} 200 OK	Compila ambas rutas en App Router, consulta obtenerEventoAtp(id) y renderiza PageTitleCard y EventoAtpEditarForm	Verificado en page.test.tsx (3/3 pass) y npm run build (rutas /admin/eventos-atp/[id]/editar y /gestion/admin/eventos-atp/[id]/editar compiladas)	APROBADO	16/12/2026 19:58	-	feat(web): implementar formulario precargado y cierre de Eventos ATP (H64)
CP-H64-WEB-02	Bloqueo de acceso Fail-Closed en cliente para usuarios sin permiso eventos_atp:editar o eventos_atp:leer (CA-7)	Seguridad / RBAC	Página / Hook	Crítica	Usuario sin permiso eventos_atp:editar o contexto de sesión no hidratado	usePuedeEditarEventoAtp() === false en EditarEventoAtpPage; AuthContext = null, SimulatedSessionContext = null	No dispara obtenerEventoAtp(id) en cliente y despliega AccesoDenegadoState citando 'eventos_atp:editar'	Verificado en page.test.tsx (muestra acceso restringido sin permiso de edición) y usePuedeEditarEventoAtp.test.tsx (1/1 pass)	APROBADO	16/12/2026 19:58	-	feat(web): agregar contrato, servicio y permiso de edicion de Eventos ATP (H64)
CP-H64-WEB-03	Precarga completa de nombre, descripción, amenaza, nivel de alerta, fechas estimadas y delegaciones en EventoAtpEditarForm (CA-1, CA-2)	Funcional	Componente / Hook	Crítica	Evento ATP ACTIVO cargado con delegación DEL_NORTE y vigencia ISO-8601	nombre: 'Sistema Frontal Mayo 2026', tipoAmenaza: 'METEOROLOGICA', nivelAlerta: 'AMARILLA', delegaciones: [DEL_NORTE]	Todos los campos del formulario muestran los valores actuales; fechas convertidas a datetime-local y checkbox de delegación marcado	Verificado en EventoAtpEditarForm.test.tsx (precarga los datos actuales y muestra el código como solo lectura, 7/7 pass)	APROBADO	16/12/2026 19:58	-	test(web): cubrir precarga, validaciones y cierre de Eventos ATP (H64)
CP-H64-WEB-04	Inmutabilidad visual y de contrato del código identificador ATP-AAAA-#### durante la edición (CA-2)	Regla de Negocio / UI	Componente / Hook	Alta	Formulario abierto sobre evento ATP-2026-0001	codigoEditable={false} en EventoAtpDatosSection y construirPayload() en useEventoAtpEdicionForm	Campo Código identificador visible y deshabilitado; el payload PATCH nunca incluye la propiedad codigo	Verificado en EventoAtpEditarForm.test.tsx (toBeDisabled()) y en inspección de useEventoAtpEdicionForm.ts (construirPayload)	APROBADO	16/12/2026 19:58	-	feat(web): implementar formulario precargado y cierre de Eventos ATP (H64)
CP-H64-WEB-05	Edición de datos descriptivos, nivel de alerta y delegaciones mediante PATCH /api/eventos-atp/{id} con feedback y retorno al detalle (CA-2)	Funcional / Integración	Formulario / Servicio	Crítica	Evento ACTIVO cargado y actualizarEventoAtp respondiendo 200 OK	Cambio de nombre a 'Sistema Frontal Actualizado' y nivelAlerta a 'ROJA'	Ejecuta actualizarEventoAtp(id, payload), muestra toast de éxito, invoca onUpdated(actualizado) y redirige a ${basePath}/${id}	Verificado en EventoAtpEditarForm.test.tsx (envía los cambios de datos y nivel de alerta), eventosAtpService.test.ts y editar/page.tsx	APROBADO	16/12/2026 19:58	-	feat(web): implementar formulario precargado y cierre de Eventos ATP (H64)
CP-H64-WEB-06	Validación cliente impidiendo guardar cuando fechaTermino < fechaInicio en el formulario principal (CA-4)	Validación / Negocio	Formulario / Validación	Crítica	Formulario en evento ACTIVO con fechaInicio 2026-05-01	fechaTermino modificada a '2026-04-30T10:00'	Bloquea el envío mostrando mensaje "La fecha y hora de término debe ser mayor o igual a la fecha y hora de inicio." sin invocar actualizarEventoAtp	Verificado en EventoAtpEditarForm.test.tsx (bloquea el envío si el término es anterior al inicio, spy no invocado)	APROBADO	16/12/2026 19:58	-	test(web): cubrir precarga, validaciones y cierre de Eventos ATP (H64)
CP-H64-WEB-07	Despliegue del modal de confirmación EventoAtpCerrarModal al seleccionar transición FINALIZADO (CA-3, CA-4)	Funcional / UX	Modal / Formulario	Crítica	Formulario en evento ACTIVO con selector de estado en Activo	Cambio en Select evento-atp-estado a 'FINALIZADO'	Abre diálogo "Finalizar Evento ATP" con código, nombre, advertencia de cierre irreversible, conservación histórica y campo Fecha y hora real de término	Verificado en EventoAtpEditarForm.test.tsx (solicita confirmación y fecha real de término al finalizar) y EventoAtpCerrarModal.tsx	APROBADO	16/12/2026 19:58	-	feat(web): implementar formulario precargado y cierre de Eventos ATP (H64)
CP-H64-WEB-08	Validación de cierre sin fechaTerminoReal o con fecha estimada previa inválida antes de finalizar (CA-3, CA-4)	Validación / Flujo	Modal / Hook	Crítica	Modal EventoAtpCerrarModal abierto tras vaciar fecha estimada previa o dejando fechaTerminoReal = ''	fechaTerminoReal = ''; luego formData.fechaTermino = '2026-04-30T10:00' con fechaTerminoReal = '2026-05-05T18:00'	Exige fechaTerminoReal cuando falta y permite finalizar cuando fechaTerminoReal es válida sin quedar bloqueado por la fecha estimada previa	Parcial/Fallido: con fechaTerminoReal = '' muestra error esperado, pero si la fecha estimada previa era inválida useEventoAtpEdicionForm.ts:311 bloquea falsamente el cierre (BUG-H64-WEB-02)	FALLIDO	16/12/2026 19:58	(Pendiente)	Pendiente (Rechazado en Code Review)
CP-H64-WEB-09	Cierre oficial exitoso enviando estado: 'FINALIZADO' y fechaTermino real ISO-8601 válida (CA-3, CA-4)	Funcional / Integración	Modal / Servicio	Crítica	Modal abierto sobre evento ACTIVO con datos válidos	fechaTerminoReal = '2026-05-05T18:00' -> PATCH /api/eventos-atp/{id}	Invoca actualizarEventoAtp con estado: 'FINALIZADO' y fechaTermino ISO-8601, cierra modal, muestra toast y ejecuta onUpdated	Verificado en EventoAtpEditarForm.test.tsx (2026-05-05T18:00 convertido a ISO) y eventosAtpService.test.ts (envía PATCH /api/eventos-atp/{id})	APROBADO	16/12/2026 19:58	-	test(web): cubrir precarga, validaciones y cierre de Eventos ATP (H64)
CP-H64-WEB-10	Reversión del selector de estado a ACTIVO al cancelar el modal de cierre oficial (CA-3)	Funcional / UX	Modal / Hook	Alta	Modal EventoAtpCerrarModal abierto	Clic en botón Cancelar dentro del diálogo	Cierra modal, restablece Select a 'ACTIVO' y no realiza petición PATCH	Verificado en EventoAtpEditarForm.test.tsx (revierte a ACTIVO si se cancela el modal de cierre)	APROBADO	16/12/2026 19:58	-	test(web): cubrir precarga, validaciones y cierre de Eventos ATP (H64)
CP-H64-WEB-11	Renderizado en modo solo lectura cuando el evento ya está FINALIZADO o CANCELADO (CA-3)	Regla de Negocio / UI	Formulario	Crítica	Evento con estado FINALIZADO o CANCELADO	evento={{ ...evento, estado: 'FINALIZADO' }}	Muestra InlineNotice de advertencia, deshabilita fieldset completo, oculta botón Guardar cambios y muestra Volver al detalle	Verificado en EventoAtpEditarForm.test.tsx (muestra el evento en solo lectura cuando ya está finalizado)	APROBADO	16/12/2026 19:58	-	feat(web): implementar formulario precargado y cierre de Eventos ATP (H64)
CP-H64-WEB-12	Manejo de rechazo 409 Conflict concurrente en guardado directo y en modal de cierre (CA-3)	Concurrencia / Errores	Formulario / Modal / Servicio	Alta	Evento cargado ACTIVO que fue finalizado por otro usuario antes de confirmar edición o cierre	actualizarEventoAtp rechaza con EventoAtpServiceError statusCode: 409	Muestra error visible donde opera el usuario, bloquea reintentos en modal y formulario, y despliega aviso coherente de solo lectura	Parcial/Fallido: en formulario principal muestra error y bloquea Guardar, pero deja texto "en estado Activo"; desde modal el 409 queda oculto tras el backdrop y Confirmar cierre sigue activo (BUG-H64-WEB-02)	FALLIDO	16/12/2026 19:58	(Pendiente)	Pendiente (Rechazado en Code Review)
CP-H64-WEB-13	Traducción de respuesta 403 Forbidden de PATCH /api/eventos-atp/{id} citando el permiso eventos_atp:editar (CA-7)	Seguridad / Contrato	Servicio DAL	Crítica	Llamada a actualizarEventoAtp por sesión sin permiso eventos_atp:editar	apiClient.PATCH retorna { status: 403, error: { message: 'Acceso denegado.' } }	Lanza EventoAtpServiceError con statusCode: 403 y mensaje que cita explícitamente eventos_atp:editar	Verificado en eventosAtpService.test.ts (traduce el 403 a un mensaje que cita eventos_atp:editar, 25/25 pass)	APROBADO	16/12/2026 19:58	-	feat(web): agregar contrato, servicio y permiso de edicion de Eventos ATP (H64)
CP-H64-WEB-14	Despliegue de error controlado cuando el evento solicitado retorna 404 Not Found	Resiliencia / Errores	Página / Servicio	Alta	Navegación a /editar con UUID inexistente o eliminado	obtenerEventoAtp retorna { exito: false, codigoError: 404, mensaje: 'El Evento ATP indicado no existe.' }	Muestra InlineNotice de error con el mensaje sin renderizar formulario ni botón Reintentar	Verificado en editar/__tests__/page.test.tsx (muestra el error 404 cuando el evento no existe, 3/3 pass)	APROBADO	16/12/2026 19:58	-	test(web): cubrir precarga, validaciones y cierre de Eventos ATP (H64)
CP-H64-WEB-15	Visibilidad de enlace Editar en EventosAtpTabla solo para eventos ACTIVO autorizados sin propagar clic al drawer	Funcional / Navegación	Tabla	Alta	Listado con fila ACTIVO y usuario con puedeEditar = true	EventosAtpTabla con basePath="/gestion/admin/eventos-atp" y puedeEditar	Renderiza Button href="/gestion/admin/eventos-atp/{id}/editar" y al hacer clic no invoca onSeleccionar	Verificado en EventosAtpTabla.test.tsx (muestra la acción Editar para eventos activos..., 6/6 pass)	APROBADO	16/12/2026 19:58	-	feat(web): integrar acciones y WebSocket de Evento ATP actualizado (H64)
CP-H64-WEB-16	Botón Editar Evento ATP en cabecera de DetalleEventoAtpPage y footer de EventoAtpResumenDrawer para eventos ACTIVO	Funcional / Navegación	Página / Drawer	Alta	Usuario con eventos_atp:editar consultando evento en estado ACTIVO	puedeEditar === true y estado === 'ACTIVO' en [id]/page.tsx y EventoAtpResumenDrawer.tsx	Muestra acción Editar Evento ATP apuntando a ${basePath}/${id}/editar	Verificado por inspección en [id]/page.tsx (líneas 354-363) y EventoAtpResumenDrawer.tsx (líneas 373-381); cobertura unitaria pendiente en BUG-H64-WEB-05	APROBADO	16/12/2026 19:58	-	feat(web): integrar acciones y WebSocket de Evento ATP actualizado (H64)
CP-H64-WEB-17	Ocultamiento de acciones de edición cuando el evento está FINALIZADO o el usuario carece de eventos_atp:editar	Regla de Negocio / RBAC	Tabla / Drawer / Detalle	Crítica	Evento en estado FINALIZADO o usuario sin permiso eventos_atp:editar	estado: 'FINALIZADO' con puedeEditar = true en EventosAtpTabla	No renderiza botón ni enlace de edición en tabla, drawer ni detalle	Verificado en EventosAtpTabla.test.tsx (no muestra Editar para eventos finalizados, 6/6 pass); cobertura de drawer/detalle pendiente en BUG-H64-WEB-05	APROBADO	16/12/2026 19:58	-	test(web): cubrir precarga, validaciones y cierre de Eventos ATP (H64)
CP-H64-WEB-18	Suscripción WebSocket evento_atp:actualizado en salas admin, encargado, supervisor y mapa y propagación reactiva en UI (CA-6)	Tiempo Real / Integración	Hook / Páginas / Centro de Mando	Crítica	Módulos montados con socket conectado escuchando evento_atp:actualizado	useEventoAtpActualizadoSocket + EventoAtpResumenDrawer + EditarEventoAtpPage + filtros de Centro de Mando/Asistencia Social	Salas suscritas y limpieza al desmontar; todas las vistas y filtros activos refrescan datos y estado en vivo sin recargar	Parcial/Fallido: useEventoAtpActualizadoSocket.test.tsx (2/2 pass) valida suscripción en salas, pero fallan drawer resumen, /editar y filtros KanbanFiltros, MisionesFiltros y AsistenciaSocialFiltros (BUG-H64-WEB-03)	FALLIDO	16/12/2026 19:58	(Pendiente)	Pendiente (Rechazado en Code Review)
CP-H64-WEB-19	Exclusión automática de eventos FINALIZADO en SelectorEventoAtp y regresión de vinculación H60 (Nota H60)	Regresión / Integración	Componente H60	Crítica	Evento ATP transiciona a FINALIZADO mientras SelectorEventoAtp o VinculoEventoAtpPanel están montados	SelectorEventoAtp consulta estado: 'ACTIVO' y escucha evento_atp:actualizado	El evento finalizado deja de ofrecerse en SelectorEventoAtp sin alterar entidades históricamente vinculadas en detalle	Verificado en SelectorEventoAtp.tsx, SelectorEventoAtp.test.tsx (4/4), VinculoEventoAtpPanel.test.tsx (5/5) y [id]/__tests__/page.test.tsx (10/10)	APROBADO	16/12/2026 19:58	-	feat(web): integrar acciones y WebSocket de Evento ATP actualizado (H64)
CP-H64-WEB-20	Regresión integral H60/H62, verificación de fuentes locales, ESLint, TypeScript estricto, build Next.js y suite global Vitest	Regresión / Build	Sistema Completo	Crítica	Rama feature/h64-editar-evento-atp con .next regenerado	grep -rn "next/font/google" src, npm run lint, rm -rf .next && npx next typegen && npx tsc --noEmit, npm run build, npm test	0 imports next/font/google, 0 errores ESLint, 0 errores tsc, build 52/52 rutas y 100% tests en verde	OK: sin Google Fonts; ESLint 0 errores (5 warnings ajenos); tsc 0 errores; build 52/52 rutas; npm test 191/191 archivos (1459/1459 pass)	APROBADO	16/12/2026 19:58	-	test(web): cubrir precarga, validaciones y cierre de Eventos ATP (H64)
CP-H64-WEB-21	Validación en vivo HTTP/JSON de PATCH /api/eventos-atp/{id} (200, 400, 401, 403, 404, 409), auditoría BD y WebSocket contra sgrai-api (CA-5, CA-6, CA-7)	Integración API	cURL / Backend	Crítica	Instancia local de sgrai-api activa en http://localhost:3001	Peticiones cURL a PATCH /api/eventos-atp/{id} sin token, sin permiso, con payload válido/cierre e inconsistencias	Respuestas 401, 403, 400, 404, 409 y 200 conforme al contrato OpenAPI de src/types/api-generated.d.ts	Bloqueado: http://localhost:3001 fuera de línea durante la auditoría (API_3001_OFFLINE); paridad contractual verificada en eventosAtpService.test.ts (25/25) y revisión estática de sgrai-api	BLOQUEADO	16/12/2026 19:58	(Pendiente)	Pendiente (Instancia sgrai-api :3001 fuera de línea)
````

---

## 5. Guía de Ejecución y Replicabilidad Paso a Paso

### 5.1 Verificación de Sincronización con `origin/develop` y Contratos OpenAPI (`BUG-H64-WEB-01`)

```bash
git rev-list --count HEAD..origin/develop
git merge-base origin/develop HEAD
git merge-tree --write-tree HEAD origin/develop

git show origin/develop:src/types/api-generated.d.ts > /tmp/dev_api_h64.d.ts
node -e "
const fs = require('fs');
const dev = fs.readFileSync('/tmp/dev_api_h64.d.ts', 'utf8');
const head = fs.readFileSync('src/types/api-generated.d.ts', 'utf8');
const devPaths = [...dev.matchAll(/^    \"(\/api\/[^\"]+)\":/gm)].map(m => m[1]);
const headPaths = [...head.matchAll(/^    \"(\/api\/[^\"]+)\":/gm)].map(m => m[1]);
console.log('Paths in origin/develop NOT in HEAD:', devPaths.filter(p => !headPaths.includes(p)));
console.log('Paths in HEAD NOT in origin/develop:', headPaths.filter(p => !devPaths.includes(p)));
"
rm -f /tmp/dev_api_h64.d.ts
```

**Evidencia real obtenida en consola:**

```text
134
6d29fdccb9aa86ac27bb90cd1c312520156beadf
Auto-fusionando src/types/api-generated.d.ts
CONFLICTO (contenido): Conflicto de fusión en src/types/api-generated.d.ts

Paths in origin/develop NOT in HEAD: [
  '/api/misiones/{id}/hitos',
  '/api/misiones/{id}/llegada',
  '/api/eventos-atp/asistencia-social/{id}/fibe',
  '/api/misiones/{id}/apoyo',
  '/api/recursos/terreno/mapa',
  '/api/personal/ubicacion'
]
Paths in HEAD NOT in origin/develop: []
```

---

### 5.2 Ejecución de Pruebas Automatizadas (Vitest + Testing Library)

#### Comando 1: Suites focalizadas del módulo Eventos ATP (`9` archivos — `68` pruebas)

```bash
npx vitest run \
  src/components/admin/eventos-atp/__tests__/EventoAtpEditarForm.test.tsx \
  src/components/admin/eventos-atp/__tests__/EventosAtpTabla.test.tsx \
  "src/app/(admin)/admin/eventos-atp/[id]/editar/__tests__/page.test.tsx" \
  "src/app/(admin)/admin/eventos-atp/[id]/__tests__/page.test.tsx" \
  "src/app/(admin)/admin/eventos-atp/__tests__/EventosAtpPage.test.tsx" \
  src/services/__tests__/eventosAtpService.test.ts \
  src/hooks/__tests__/usePuedeEditarEventoAtp.test.tsx \
  src/hooks/__tests__/useEventoAtpActualizadoSocket.test.tsx \
  src/components/eventos-atp/__tests__/SelectorEventoAtp.test.tsx
```

**Evidencia real obtenida en consola:**

```text
 ✓ src/hooks/__tests__/useEventoAtpActualizadoSocket.test.tsx (2 tests) 21ms
 ✓ src/hooks/__tests__/usePuedeEditarEventoAtp.test.tsx (1 test) 30ms
 ✓ src/services/__tests__/eventosAtpService.test.ts (25 tests) 22ms
 ✓ src/components/eventos-atp/__tests__/SelectorEventoAtp.test.tsx (4 tests) 149ms
 ✓ src/app/(admin)/admin/eventos-atp/[id]/editar/__tests__/page.test.tsx (3 tests) 116ms
 ✓ src/components/admin/eventos-atp/__tests__/EventosAtpTabla.test.tsx (6 tests) 263ms
 ✓ src/app/(admin)/admin/eventos-atp/[id]/__tests__/page.test.tsx (10 tests) 348ms
 ✓ src/components/admin/eventos-atp/__tests__/EventoAtpEditarForm.test.tsx (7 tests) 599ms
 ✓ src/app/(admin)/admin/eventos-atp/__tests__/EventosAtpPage.test.tsx (10 tests) 806ms

 Test Files  9 passed (9)
      Tests  68 passed (68)
   Duration  2.73s
```

#### Comando 2: Ejecución filtrada por historia con `npm test -- -t "(H64)"`

```bash
npm test -- -t "(H64)"
```

**Evidencia real obtenida en consola:**

```text
 Test Files  5 passed | 186 skipped (191)
      Tests  17 passed | 1442 skipped (1459)
   Duration  29.13s
```

#### Comando 3: Regresión directa de catálogo, drawer, filtros H62 y vinculación H60 (`6` archivos)

```bash
npx vitest run \
  src/components/admin/eventos-atp/__tests__/EventoAtpResumenDrawer.test.tsx \
  src/components/admin/eventos-atp/__tests__/EventosAtpFiltros.test.tsx \
  src/hooks/__tests__/useEventosAtpListado.test.ts \
  src/hooks/__tests__/usePuedeLeerEventoAtp.test.tsx \
  src/components/mando/__tests__/KanbanHeader.test.tsx \
  src/components/eventos-atp/__tests__/VinculoEventoAtpPanel.test.tsx
```

**Evidencia real obtenida en consola:**

```text
 ✓ src/hooks/__tests__/useEventosAtpListado.test.ts (3 tests) 202ms
 ✓ src/hooks/__tests__/usePuedeLeerEventoAtp.test.tsx (7 tests) 139ms
 ✓ src/components/mando/__tests__/KanbanHeader.test.tsx (10 tests) 1487ms
 ✓ src/components/eventos-atp/__tests__/VinculoEventoAtpPanel.test.tsx (5 tests) 961ms
 ✓ src/components/admin/eventos-atp/__tests__/EventosAtpFiltros.test.tsx (4 tests) 1552ms
 ✓ src/components/admin/eventos-atp/__tests__/EventoAtpResumenDrawer.test.tsx (6 tests) 1736ms

 Test Files  6 passed (6)
      Tests  35 passed (35)
   Duration  5.84s
```

#### Comando 4: Suite completa del repositorio (`npm test`)

```bash
npm test
```

**Evidencia real obtenida en consola:**

```text
 Test Files  191 passed (191)
      Tests  1459 passed (1459)
   Duration  37.24s
```

---

### 5.3 Verificación de Fuentes Locales, ESLint, TypeScript y Compilación de Producción

```bash
grep -rn "next/font/google" src || echo "OK: sin Google Fonts"
npm run lint
rm -rf .next && npx next typegen && npx tsc --noEmit && npm run build
```

**Evidencia real obtenida en consola:**

```text
OK: sin Google Fonts

npm run lint:
✖ 5 problems (0 errors, 5 warnings)
  (0 errores y 0 warnings en archivos de HU-64; 5 warnings preexistentes en
   src/components/mando/drawer/IncidenteMisionesSection.tsx y src/hooks/__tests__/useIncidentesKanban.test.ts)

npx next typegen && npx tsc --noEmit:
✓ Types generated successfully
Exit code 0

npm run build (next build --webpack):
✓ Compiled successfully in 14.9s
✓ Finished TypeScript in 10.0s
✓ Generating static pages using 15 workers (52/52) in 1056ms
├ ƒ /admin/eventos-atp/[id]/editar
├ ƒ /gestion/admin/eventos-atp/[id]/editar
```

---

### 5.4 Comandos cURL Replicables de Contrato HTTP (`PATCH /api/eventos-atp/{id}`)

> **Nota de entorno:** Durante la ejecución del `16/12/2026`, la instancia local de `sgrai-api` (`http://localhost:3001`) estuvo fuera de línea (`curl -s -m 2 http://localhost:3001/openapi.json` → `API_3001_OFFLINE`, puerto `3001` sin proceso en escucha). Se documentan los comandos replicables contra el contrato OpenAPI (`src/types/api-generated.d.ts` y `sgrai-api`), quedando su ejecución en vivo en estado `BLOQUEADO` hasta levantar `sgrai-api`.

#### Escenario A: Petición sin autenticación (`401 Unauthorized`) y sin permiso (`403 Forbidden`)

```bash
# 401 Unauthorized (sin token JWT)
curl -i -s -X PATCH "http://localhost:3001/api/eventos-atp/50000000-0000-4000-8000-000000000001" \
  -H "Content-Type: application/json" \
  -d '{"nivelAlerta":"ROJA"}'

# 403 Forbidden (usuario sin permiso eventos_atp:editar)
ENC_TOKEN=$(curl -s -X POST "http://localhost:3001/api/seguridad/login" \
  -H "Content-Type: application/json" \
  -d '{"identificador":"encargado@valdivia.cl","password":"Valdivia2026!"}' \
  | node -e "const d=JSON.parse(require('fs').readFileSync(0,'utf8')); console.log(d.data?.token || '')")

curl -i -s -X PATCH "http://localhost:3001/api/eventos-atp/50000000-0000-4000-8000-000000000001" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ENC_TOKEN" \
  -d '{"nivelAlerta":"ROJA"}'
```

#### Escenario B: Edición parcial válida y cierre oficial (`200 OK`) + rechazo sin fecha real (`400`) y conflicto concurrente (`409`)

```bash
ADMIN_TOKEN=$(curl -s -X POST "http://localhost:3001/api/seguridad/login" \
  -H "Content-Type: application/json" \
  -d '{"identificador":"admin@valdivia.cl","password":"Valdivia2026!"}' \
  | node -e "const d=JSON.parse(require('fs').readFileSync(0,'utf8')); console.log(d.data?.token || '')")

# 200 OK: edición de datos y nivel de alerta
curl -i -s -X PATCH "http://localhost:3001/api/eventos-atp/50000000-0000-4000-8000-000000000001" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -d '{"nombre":"Sistema Frontal Actualizado","nivelAlerta":"ROJA","delegacionIds":["30000000-0000-4000-8000-000000000001"]}'

# 400 Bad Request: cierre sin fechaTermino real
curl -i -s -X PATCH "http://localhost:3001/api/eventos-atp/50000000-0000-4000-8000-000000000001" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -d '{"estado":"FINALIZADO"}'

# 200 OK: cierre oficial con fechaTermino real >= fechaInicio
curl -i -s -X PATCH "http://localhost:3001/api/eventos-atp/50000000-0000-4000-8000-000000000001" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -d '{"estado":"FINALIZADO","fechaTermino":"2026-05-05T18:00:00.000Z"}'

# 409 Conflict: reintento de edición sobre evento FINALIZADO
curl -i -s -X PATCH "http://localhost:3001/api/eventos-atp/50000000-0000-4000-8000-000000000001" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -d '{"nivelAlerta":"AMARILLA"}'
```

**Resultado observado en entorno actual:**

```text
API_3001_OFFLINE (http://localhost:3001/openapi.json sin conexión; verificación en vivo marcada como BLOQUEADO en CP-H64-WEB-21).
```

---

## 6. Matriz de Trazabilidad de Criterios de Aceptación (HU-64)

| Criterio de Aceptación (CA) | Descripción | Casos y Defectos Asociados | Estado QA |
|---|---|---|---|
| **CA-1** | El sistema debe proveer un formulario de edición precargado con la información actual del evento ATP en `/gestion/admin/eventos-atp/{id}/editar`. | `CP-H64-WEB-01`, `CP-H64-WEB-03`, `CP-H64-WEB-15`, `CP-H64-WEB-16`, `BUG-H64-WEB-05` | **CUMPLIDO CON OBSERVACIONES** |
| **CA-2** | Permite modificar: nombre, descripción, tipo de amenaza, nivel de alerta, fechas estimadas y delegaciones municipales involucradas. | `CP-H64-WEB-03`, `CP-H64-WEB-04`, `CP-H64-WEB-05`, `BUG-H64-WEB-05` | **CUMPLIDO CON OBSERVACIONES** |
| **CA-3** | Permite realizar la transición de estado de `ACTIVO` a `FINALIZADO` de forma explícita. | `CP-H64-WEB-07`, `CP-H64-WEB-09`, `CP-H64-WEB-10`, `CP-H64-WEB-11`, `CP-H64-WEB-12`, `BUG-H64-WEB-02` | **NO CUMPLIDO (`BUG-H64-WEB-02`)** |
| **CA-4** | Si el evento se marca como `FINALIZADO`, el sistema debe exigir obligatoriamente el ingreso de la `fecha_termino` real y validar que sea posterior o igual a la `fecha_inicio`. | `CP-H64-WEB-06`, `CP-H64-WEB-07`, `CP-H64-WEB-08`, `CP-H64-WEB-09`, `BUG-H64-WEB-02` | **NO CUMPLIDO (`BUG-H64-WEB-02`)** |
| **CA-5** | Cada edición debe registrar auditoría en base de datos (`actualizado_en = CURRENT_TIMESTAMP`, `actualizado_por_id = usuario.id`). | `CP-H64-WEB-09`, `CP-H64-WEB-21` *(implementación backend en `sgrai-api`; verificación HTTP en vivo bloqueada por servidor `:3001` fuera de línea)* | **BLOQUEADO EN VIVO (API OFFLINE)** |
| **CA-6** | El backend debe emitir el evento WebSocket `evento_atp:actualizado` hacia las salas `admin`, `encargado`, `supervisor` y `mapa`. | `CP-H64-WEB-18`, `CP-H64-WEB-19`, `CP-H64-WEB-21`, `BUG-H64-WEB-03`, `BUG-H64-WEB-05` | **NO CUMPLIDO (`BUG-H64-WEB-03`)** |
| **CA-7** | El endpoint `PATCH /api/eventos-atp/{id}` debe requerir el permiso RBAC `eventos_atp:editar`. | `CP-H64-WEB-01`, `CP-H64-WEB-02`, `CP-H64-WEB-13`, `CP-H64-WEB-21`, `BUG-H64-WEB-04` | **CUMPLIDO CON OBSERVACIONES (`BUG-H64-WEB-04`)** |
