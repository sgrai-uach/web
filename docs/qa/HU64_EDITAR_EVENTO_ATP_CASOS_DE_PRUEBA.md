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
> * `docs(qa): documentar casos de prueba con formato oficial`  
> * `fix(eventos-atp): resolver observaciones QA H64 en edición, cierre y sincronización (BUG-H64-WEB-01..05)`  
>  
> **Fecha de Auditoría Inicial:** 16 de Diciembre de 2026 19:58  
> **Fecha de Re-Test:** 18 de Diciembre de 2026 00:00  
> **Dictamen Actual (Re-Test):** **APROBADO EN RE-TEST PARA INTEGRACIÓN EN `develop` — 5/5 DEFECTOS CORREGIDOS** *(con validación HTTP en vivo `CP-H64-WEB-21` pendiente de entorno integrado con `sgrai-api` activo y capturas `.png` pendientes en `docs/manuals/assets/H64-editar-evento-atp/`)*

> **Nota de Integración (18/12/2026):** Tras la integración de H63 en `origin/develop`, la migración de edición de H64 fue renumerada de `103_evento_atp_edicion.ts` a `104_evento_atp_edicion.ts` para evitar colisión con `103_evento_atp_baja_logica.ts`. Las referencias históricas a `103_evento_atp_edicion.ts` en este informe corresponden a la evidencia QA previa a dicha renumeración.
---

## 1. Resumen Ejecutivo de Auditoría Técnica y Re-Test

Se ejecutó la auditoría inicial el `16/12/2026 19:58` y posteriormente el **Re-Test completo** el `18/12/2026 00:00` sobre `feature/h64-editar-evento-atp`, tras la sincronización con `origin/develop` y la incorporación del commit de correcciones `fix(eventos-atp): resolver observaciones QA H64 en edición, cierre y sincronización (BUG-H64-WEB-01..05)`.

| Métrica de Calidad | Auditoría Inicial (`16/12/2026 19:58`) | Re-Test (`18/12/2026 00:00`) | Observaciones Verificadas en Re-Test |
|---|---|:---:|---|
| **Total de Ítems Evaluados en Matriz** | **26** (`5` Defectos + `21` Casos) | **26** (`5` Defectos + `21` Casos) | Cobertura integral de formulario, cierre oficial, RBAC, WebSocket, OpenAPI y regresión H60/H62 |
| **Ítems Aprobados / Corregidos** | **17 / 26** (`65.4%`) | **25 / 26** (`96.2%`) | `5/5` defectos `CORREGIDO` y `20/20` casos funcionales ejecutables `APROBADO` (`100%`) |
| **Defectos Abiertos (`ABIERTO`)** | **5** (`1` Crítico, `2` Altos, `2` Medios) | **0** | Todos los defectos (`BUG-H64-WEB-01` a `BUG-H64-WEB-05`) fueron corregidos y verificados |
| **Casos Fallidos (`FALLIDO`)** | **3** (`CP-H64-WEB-08`, `12`, `18`) | **0** | Los 3 casos previamente fallidos pasaron a `APROBADO` |
| **Casos Bloqueados (`BLOQUEADO`)** | **1** (`CP-H64-WEB-21`) | **1** (`CP-H64-WEB-21`) | Instancia local de `sgrai-api` (`http://localhost:3001`) sin conexión en entorno de pruebas (`curl` exit `7`); sujeta a validación en staging |
| **Sincronización con `origin/develop`** | **134 commits de atraso / 1 conflicto** | **0 commits de atraso / Fusión limpia** | `git merge-tree --write-tree HEAD origin/develop` retorna `MERGE_TREE_CLEAN`; `73/73` paths OpenAPI alineados |
| **Suites Focalizadas HU-64 / Fixes (`15` archivos)** | `68 / 68` pass (`9` archivos) | **154 / 154 pass** (`4.61s`) | `0` errores y `0` warnings `act(...)` en todas las suites de `eventos-atp`, `KanbanFiltros` y `AsistenciaSocialFiltros` |
| **Filtro por Historia `npm test -- -t "(H64)"`** | `17 / 17` pass (`5` archivos) | **46 / 46 pass** (`12` archivos, `47.50s`) | Cobertura ampliada de formularios, drawer, detalle, tabla, socket, hooks y filtros |
| **Suite Global `sgrai-web` (`npm test`)** | `1459 / 1459` pass (`191` archivos) | **1778 / 1778 pass** (`219` archivos, `61.12s`) | `100%` en verde sin regresiones; `0` warnings `act(...)` en archivos de HU-64 |
| **Análisis Estático (`npm run lint`)** | `0` errores (`5` warnings) | **0 errores (`0` warnings)** | ESLint finaliza completamente limpio (`0` problemas en todo el repositorio) |
| **Chequeo de Tipos (`npx next typegen && npx tsc --noEmit`)** | `0` errores | **0 errores** | Exit code `0` tras regenerar `.next` |
| **Build de Producción (`npm run build`)** | Exitoso (`52/52` rutas) | **Exitoso (`56/56` rutas)** | Next.js 16.3.4 Webpack compila `/admin/eventos-atp/[id]/editar` y `/gestion/admin/eventos-atp/[id]/editar`; `OK: sin Google Fonts` |

---

## 2. Registro Técnico de Defectos Detectados y Verificación de Corrección

| ID Defecto | Título y Descripción Técnica del Defecto | Severidad | Archivo(s) Afectado(s) | Fecha Detección | Estado | Fecha Re-Test | Solución / Commit |
|---|---|:---:|---|:---:|:---:|:---:|---|
| `BUG-H64-WEB-01` | **Desincronización con `origin/develop`, conflicto en `src/types/api-generated.d.ts` y omisión de 6 rutas OpenAPI vigentes:** La rama se originó con `134` commits de atraso y presentaba conflicto de fusión en `src/types/api-generated.d.ts`, omitiendo 6 endpoints de `origin/develop`. **Verificación Re-Test:** rama integrada con `origin/develop` (`0` commits detrás), `git merge-tree --write-tree HEAD origin/develop` limpio (`MERGE_TREE_CLEAN`) y `73/73` paths OpenAPI en paridad exacta. | **Crítica** | `src/types/api-generated.d.ts` | 16/12/2026 19:58 | **CORREGIDO** | 18/12/2026 00:00 | fix(eventos-atp): resolver observaciones QA H64 en edición, cierre y sincronización (BUG-H64-WEB-01..05) |
| `BUG-H64-WEB-02` | **Errores de servidor invisibles en `EventoAtpCerrarModal`, reintento habilitado tras `409`, bloqueo falso por `fechaTermino` estimada previa y aviso contradictorio tras `409`:** `handleConfirmarCierre` bloqueaba el cierre por errores previos de `formData.fechaTermino`, el modal ocultaba `serverError` detrás del backdrop y dejaba activo el botón tras `409`, y el aviso principal leía `"en estado Activo"`. **Verificación Re-Test:** `handleConfirmarCierre` valida `{ ...formData, fechaTermino: fechaTerminoReal }`, `abrirModalCierre` limpia errores previos, `EventoAtpCerrarModal` muestra `serverError`/`serverFieldErrors` y bloquea confirmación tras `409`, y `EventoAtpEditarForm` distingue bloqueo concurrente en solo lectura (`EventoAtpEditarForm.test.tsx` `13/13` pass). | **Alta** | `src/hooks/useEventoAtpEdicionForm.ts`, `src/components/admin/eventos-atp/EventoAtpEditarForm.tsx`, `src/components/admin/eventos-atp/EventoAtpCerrarModal.tsx` | 16/12/2026 19:58 | **CORREGIDO** | 18/12/2026 00:00 | fix(eventos-atp): resolver observaciones QA H64 en edición, cierre y sincronización (BUG-H64-WEB-01..05) |
| `BUG-H64-WEB-03` | **Sincronización WebSocket `evento_atp:actualizado` incompleta en `EventoAtpResumenDrawer`, `EditarEventoAtpPage` y filtros de Centro de Mando y Asistencia Social:** El drawer congelaba `resumenActual` obsoleto, `/editar` no escuchaba el socket y `KanbanFiltros`, `MisionesFiltros` y `AsistenciaSocialFiltros` no refrescaban sus listados. **Verificación Re-Test:** `EventoAtpResumenDrawer` fusiona `{ ...resumenActual, ...evento }` y actualiza el botón según `datos.estado`; `EditarEventoAtpPage` se suscribe a `useEventoAtpActualizadoSocket` mostrando aviso en vivo y rehidratando por clave `${evento.id}-${evento.actualizadoEn}-${evento.estado}`; los tres filtros se suscriben a `useEventoAtpActualizadoSocket` y recargan `listarEventosAtp({ estado: 'ACTIVO', limit: 100 })` (`KanbanFiltros` `11/11`, `MisionesModal` `7/7`, `AsistenciaSocialFiltros` `3/3`, drawer `9/9`, `/editar` `10/10` pass). | **Alta** | `src/components/admin/eventos-atp/EventoAtpResumenDrawer.tsx`, `src/app/(admin)/admin/eventos-atp/[id]/editar/page.tsx`, `src/components/mando/KanbanFiltros.tsx`, `src/components/mando/misiones/MisionesFiltros.tsx`, `src/components/asistencia-social/AsistenciaSocialFiltros.tsx` | 16/12/2026 19:58 | **CORREGIDO** | 18/12/2026 00:00 | fix(eventos-atp): resolver observaciones QA H64 en edición, cierre y sincronización (BUG-H64-WEB-01..05) |
| `BUG-H64-WEB-04` | **Omisión del permiso `eventos_atp:editar` en `SimulatedSessionContext` y catálogos `PERMISOS_SISTEMA` / `PERMISOS_DEFAULT_SISTEMA`:** El fallback de sesión simulada y el catálogo base de seguridad omitían `'eventos_atp:editar'`. **Verificación Re-Test:** `'eventos_atp:editar'` incorporado en `SimulatedSessionContext.tsx`, `EVENTOS_ATP_EDITAR` en `src/types/seguridad.ts` y `perm-eventos-atp-editar` en `PERMISOS_DEFAULT_SISTEMA` (`src/services/seguridadService.ts`), validado en `SimulatedSessionContext.test.tsx` (`7/7` pass) y `seguridadService.test.ts` (`24/24` pass). | **Media** | `src/context/SimulatedSessionContext.tsx`, `src/types/seguridad.ts`, `src/services/seguridadService.ts` | 16/12/2026 19:58 | **CORREGIDO** | 18/12/2026 00:00 | fix(eventos-atp): resolver observaciones QA H64 en edición, cierre y sincronización (BUG-H64-WEB-01..05) |
| `BUG-H64-WEB-05` | **Brechas en pruebas automatizadas HU-64, desfase menor y ausencia de carpeta de evidencias en `H64-editar-evento-atp.md`, y estilos inline residuales:** Faltaban casos en 7 suites de prueba, faltaba la carpeta de assets e indicación de redirección al cierre en el manual, y existían `style={{ ... }}` inline. **Verificación Re-Test:** cobertura ampliada en todas las suites (`usePuedeEditarEventoAtp.test.tsx` `8/8`, `SelectorEventoAtp.test.tsx` `5/5`, `EventoAtpResumenDrawer.test.tsx` `9/9`, `EventosAtpPage.test.tsx` `12/12`, `[id]/page.test.tsx` `12/12`, `editar/page.test.tsx` `10/10`, `EventoAtpEditarForm.test.tsx` `13/13`); cero `style={{` en `eventos-atp` migrados a CSS Modules; manual `H64-editar-evento-atp.md` actualizado con redirección tras cierre y referencia a migración `103_evento_atp_edicion.ts`; creado `docs/manuals/assets/H64-editar-evento-atp/.gitkeep` siguiendo convención H62/H75. | **Media** | `src/hooks/__tests__/usePuedeEditarEventoAtp.test.tsx`, `src/components/eventos-atp/__tests__/SelectorEventoAtp.test.tsx`, `src/components/admin/eventos-atp/__tests__/EventoAtpResumenDrawer.test.tsx`, `src/app/(admin)/admin/eventos-atp/__tests__/EventosAtpPage.test.tsx`, `src/app/(admin)/admin/eventos-atp/[id]/__tests__/page.test.tsx`, `src/app/(admin)/admin/eventos-atp/[id]/editar/__tests__/page.test.tsx`, `src/components/admin/eventos-atp/__tests__/EventoAtpEditarForm.test.tsx`, `docs/manuals/H64-editar-evento-atp.md`, `src/components/admin/eventos-atp/EventoAtpForm.module.css`, `src/components/admin/eventos-atp/EventoAtpCerrarModal.module.css` | 16/12/2026 19:58 | **CORREGIDO** | 18/12/2026 00:00 | fix(eventos-atp): resolver observaciones QA H64 en edición, cierre y sincronización (BUG-H64-WEB-01..05) |

---

## 3. Matriz Consolidada de Casos de Prueba (13 Columnas)

| ID Caso | Título del Caso de Prueba | Tipo de Prueba | Nivel | Prioridad | Precondición | Datos de Prueba (Payload / Headers / Query) | Resultado Esperado | Resultado Obtenido | Estado | Fecha / Hora Ejecución | Fecha / Hora Re-Test | Solución / Commit |
|---|---|---|---|---|---|---|---|---|:---:|:---:|:---:|---|
| `BUG-H64-WEB-01` | Sincronización de rama con `origin/develop`, resolución de conflictos en `api-generated.d.ts` y paridad OpenAPI | Integración / Git | Repositorio / Contratos | Crítica | Rama `feature/h64-editar-evento-atp` comparada contra `origin/develop` | `git rev-list --count HEAD..origin/develop` y `git merge-tree --write-tree HEAD origin/develop` | Rama sincronizada (`0` commits detrás), fusión sin conflictos y `100%` de paths OpenAPI vigentes en `src/types/api-generated.d.ts` | Corregido en Re-Test: `0` commits detrás de `origin/develop`, `MERGE_TREE_CLEAN` y `73/73` rutas OpenAPI idénticas frente a `origin/develop` | **CORREGIDO** | 16/12/2026 19:58 | 18/12/2026 00:00 | fix(eventos-atp): resolver observaciones QA H64 en edición, cierre y sincronización (BUG-H64-WEB-01..05) |
| `BUG-H64-WEB-02` | Manejo de errores HTTP en `EventoAtpCerrarModal`, deshabilitación ante `409`, independencia de `fechaTermino` estimada previa y texto post-409 | Funcional / Concurrencia | Hook / Modal / Formulario | Alta | Formulario de edición en evento `ACTIVO` con error previo en fecha estimada o error HTTP (`400`/`403`/`409`) al confirmar cierre | `fechaTermino` estimada `< fechaInicio` + `fechaTerminoReal` válida en modal; `PATCH` respondiendo `409 Conflict` | Permite finalizar si `fechaTerminoReal` es válida; muestra errores HTTP dentro del modal; bloquea botón Confirmar cierre tras `409` y muestra aviso coherente de solo lectura | Corregido en Re-Test: valida contra `{ ...formData, fechaTermino: fechaTerminoReal }`, limpia y renderiza `serverError`/`serverFieldErrors` dentro del modal, bloquea confirmación ante `409` y actualiza aviso post-conflicto (`EventoAtpEditarForm.test.tsx` `13/13` pass) | **CORREGIDO** | 16/12/2026 19:58 | 18/12/2026 00:00 | fix(eventos-atp): resolver observaciones QA H64 en edición, cierre y sincronización (BUG-H64-WEB-01..05) |
| `BUG-H64-WEB-03` | Propagación completa del evento WebSocket `evento_atp:actualizado` en drawer resumen, página editar y filtros de Centro de Mando y Asistencia Social | Tiempo Real / Integración | Componentes / Páginas | Alta | Sesiones abiertas en listado con drawer abierto, página `/editar`, Tablero Kanban, Modal Misiones y Asistencia Social | Emisión WS `evento_atp:actualizado` a `admin`, `encargado`, `supervisor` y `mapa` | Drawer actualiza cabecera, estado y oculta "Editar" al finalizar; `/editar` advierte cierre concurrente; `KanbanFiltros`, `MisionesFiltros` y `AsistenciaSocialFiltros` refrescan opciones | Corregido en Re-Test: `EventoAtpResumenDrawer` fusiona payload vivo, `EditarEventoAtpPage` escucha `useEventoAtpActualizadoSocket` y los 3 filtros refrescan opciones en tiempo real (`9/9`, `10/10`, `11/11`, `7/7`, `3/3` pass) | **CORREGIDO** | 16/12/2026 19:58 | 18/12/2026 00:00 | fix(eventos-atp): resolver observaciones QA H64 en edición, cierre y sincronización (BUG-H64-WEB-01..05) |
| `BUG-H64-WEB-04` | Registro de permiso `eventos_atp:editar` en `SimulatedSessionContext`, `PERMISOS_SISTEMA` y `PERMISOS_DEFAULT_SISTEMA` | Seguridad / RBAC | Contexto / Catálogo | Media | Sesión simulada de Administrador en modo fallback offline y consulta de catálogo de permisos | `SimulatedSessionContext.tsx` (`obtenerPermisosFallback`), `src/types/seguridad.ts`, `src/services/seguridadService.ts` | `eventos_atp:editar` incluido en permisos por defecto de Administrador y en catálogo base del sistema | Corregido en Re-Test: `eventos_atp:editar` agregado en `SimulatedSessionContext`, `PERMISOS_SISTEMA` (`EVENTOS_ATP_EDITAR`) y `PERMISOS_DEFAULT_SISTEMA` (`7/7` y `24/24` pass) | **CORREGIDO** | 16/12/2026 19:58 | 18/12/2026 00:00 | fix(eventos-atp): resolver observaciones QA H64 en edición, cierre y sincronización (BUG-H64-WEB-01..05) |
| `BUG-H64-WEB-05` | Cobertura completa de pruebas unitarias/socket HU-64, estructura de evidencias en manual `H64-editar-evento-atp.md` y eliminación de estilos inline | Calidad / Pruebas / Docs | Suites Vitest / Docs / UI | Media | Auditoría de suites en `eventos-atp`, `docs/manuals/H64-editar-evento-atp.md` y estilos en componentes H64 | `usePuedeEditarEventoAtp.test.tsx`, `SelectorEventoAtp.test.tsx`, `EventoAtpResumenDrawer.test.tsx`, `EventosAtpPage.test.tsx`, `[id]/page.test.tsx`, `editar/page.test.tsx`, `EventoAtpEditarForm.test.tsx` | Pruebas cubren RBAC granular, botón Editar en drawer/detalle, `evento_atp:actualizado` en consumidores, `403`/`400`/cierre inválido; carpeta `assets/H64-editar-evento-atp/` y CSS Modules sin `style={{}}` | Corregido en Re-Test: las 7 suites fueron ampliadas y pasan al `100%`; `0` `style={{` en `eventos-atp`; manual actualizado con redirección al detalle y carpeta `docs/manuals/assets/H64-editar-evento-atp/.gitkeep` creada | **CORREGIDO** | 16/12/2026 19:58 | 18/12/2026 00:00 | fix(eventos-atp): resolver observaciones QA H64 en edición, cierre y sincronización (BUG-H64-WEB-01..05) |
| `CP-H64-WEB-01` | Acceso al formulario de edición precargado en `/gestion/admin/eventos-atp/{id}/editar` y `/admin/eventos-atp/{id}/editar` (CA-1, CA-7) | Funcional / Enrutamiento | Página / Build | Crítica | Usuario autenticado con permisos `eventos_atp:editar` y `eventos_atp:leer` (o rol Administrador) | Navegación a `/admin/eventos-atp/50000000-0000-4000-8000-000000000001/editar` con `GET /api/eventos-atp/{id}` `200 OK` | Compila ambas rutas en App Router, consulta `obtenerEventoAtp(id)` y renderiza `PageTitleCard` y `EventoAtpEditarForm` | Verificado en `editar/__tests__/page.test.tsx` (`10/10` pass, incluyendo `/gestion/...`) y `npm run build` (`ƒ /admin/eventos-atp/[id]/editar` y `ƒ /gestion/admin/eventos-atp/[id]/editar` compiladas) | **APROBADO** | 16/12/2026 19:58 | 18/12/2026 00:00 | feat(web): implementar formulario precargado y cierre de Eventos ATP (H64) |
| `CP-H64-WEB-02` | Bloqueo de acceso Fail-Closed en cliente para usuarios sin permiso `eventos_atp:editar` o `eventos_atp:leer` (CA-7) | Seguridad / RBAC | Página / Hook | Crítica | Usuario sin permiso `eventos_atp:editar` o contexto de sesión no hidratado | `usePuedeEditarEventoAtp() === false` en `EditarEventoAtpPage`; `AuthContext = null`, `SimulatedSessionContext = null` | No dispara `obtenerEventoAtp(id)` en cliente y despliega `AccesoDenegadoState` citando `'eventos_atp:editar'` | Verificado en `editar/__tests__/page.test.tsx` (`10/10` pass, cubre sin `editar` y sin `leer`) y `usePuedeEditarEventoAtp.test.tsx` (`8/8` pass) | **APROBADO** | 16/12/2026 19:58 | 18/12/2026 00:00 | feat(web): agregar contrato, servicio y permiso de edicion de Eventos ATP (H64) |
| `CP-H64-WEB-03` | Precarga completa de nombre, descripción, amenaza, nivel de alerta, fechas estimadas y delegaciones en `EventoAtpEditarForm` (CA-1, CA-2) | Funcional | Componente / Hook | Crítica | Evento ATP `ACTIVO` cargado con delegación `DEL_NORTE` y vigencia ISO-8601 | `nombre: 'Sistema Frontal Mayo 2026'`, `tipoAmenaza: 'METEOROLOGICA'`, `nivelAlerta: 'AMARILLA'`, `delegaciones: [DEL_NORTE]` | Todos los campos del formulario muestran los valores actuales; fechas convertidas a `datetime-local` y checkbox de delegación marcado | Verificado en `EventoAtpEditarForm.test.tsx` (`precarga los datos actuales y muestra el código como solo lectura`, `13/13` pass) | **APROBADO** | 16/12/2026 19:58 | 18/12/2026 00:00 | test(web): cubrir precarga, validaciones y cierre de Eventos ATP (H64) |
| `CP-H64-WEB-04` | Inmutabilidad visual y de contrato del código identificador `ATP-AAAA-####` durante la edición (CA-2) | Regla de Negocio / UI | Componente / Hook | Alta | Formulario abierto sobre evento `ATP-2026-0001` | `codigoEditable={false}` en `EventoAtpDatosSection` y `construirPayload()` en `useEventoAtpEdicionForm` | Campo `Código identificador` visible y deshabilitado; el payload `PATCH` nunca incluye la propiedad `codigo` | Verificado en `EventoAtpEditarForm.test.tsx` (`toBeDisabled()`, `13/13` pass) y en `useEventoAtpEdicionForm.ts` | **APROBADO** | 16/12/2026 19:58 | 18/12/2026 00:00 | feat(web): implementar formulario precargado y cierre de Eventos ATP (H64) |
| `CP-H64-WEB-05` | Edición de datos descriptivos, nivel de alerta y delegaciones mediante `PATCH /api/eventos-atp/{id}` con feedback y retorno al detalle (CA-2) | Funcional / Integración | Formulario / Servicio | Crítica | Evento `ACTIVO` cargado y `actualizarEventoAtp` respondiendo `200 OK` | Cambio de `nombre` a `'Sistema Frontal Actualizado'` y `nivelAlerta` a `'ROJA'` | Ejecuta `actualizarEventoAtp(id, payload)`, muestra toast de éxito, invoca `onUpdated(actualizado)` y redirige a `${basePath}/${id}` | Verificado en `EventoAtpEditarForm.test.tsx` (`13/13`), `eventosAtpService.test.ts` (`25/25`) y `editar/__tests__/page.test.tsx` (`10/10`, incluye redirección) | **APROBADO** | 16/12/2026 19:58 | 18/12/2026 00:00 | feat(web): implementar formulario precargado y cierre de Eventos ATP (H64) |
| `CP-H64-WEB-06` | Validación cliente impidiendo guardar cuando `fechaTermino < fechaInicio` en el formulario principal (CA-4) | Validación / Negocio | Formulario / Validación | Crítica | Formulario en evento `ACTIVO` con `fechaInicio` `2026-05-01` | `fechaTermino` modificada a `'2026-04-30T10:00'` | Bloquea el envío mostrando mensaje `"La fecha y hora de término debe ser mayor o igual a la fecha y hora de inicio."` sin invocar `actualizarEventoAtp` | Verificado en `EventoAtpEditarForm.test.tsx` (`bloquea el envío si el término es anterior al inicio`, `13/13` pass) | **APROBADO** | 16/12/2026 19:58 | 18/12/2026 00:00 | test(web): cubrir precarga, validaciones y cierre de Eventos ATP (H64) |
| `CP-H64-WEB-07` | Despliegue del modal de confirmación `EventoAtpCerrarModal` al seleccionar transición `FINALIZADO` (CA-3, CA-4) | Funcional / UX | Modal / Formulario | Crítica | Formulario en evento `ACTIVO` con selector de estado en `Activo` | Cambio en `<Select id="evento-atp-estado">` a `'FINALIZADO'` | Abre diálogo `"Finalizar Evento ATP"` con código, nombre, advertencia de cierre irreversible, conservación histórica y campo `Fecha y hora real de término` | Verificado en `EventoAtpEditarForm.test.tsx` (`solicita confirmación y fecha real de término al finalizar`, `13/13` pass) | **APROBADO** | 16/12/2026 19:58 | 18/12/2026 00:00 | feat(web): implementar formulario precargado y cierre de Eventos ATP (H64) |
| `CP-H64-WEB-08` | Validación de cierre sin `fechaTerminoReal`, con `fechaTerminoReal < fechaInicio` o con fecha estimada previa inválida antes de finalizar (CA-3, CA-4) | Validación / Flujo | Modal / Hook | Crítica | Modal `EventoAtpCerrarModal` abierto tras vaciar o invalidar fecha estimada previa | `fechaTerminoReal = ''`; `fechaTerminoReal < fechaInicio`; luego `formData.fechaTermino = '2026-04-30T10:00'` con `fechaTerminoReal = '2026-05-05T18:00'` | Exige `fechaTerminoReal` válida (`>= fechaInicio`) y permite finalizar cuando `fechaTerminoReal` es válida sin bloqueo falso por la fecha estimada previa | Verificado en Re-Test en `EventoAtpEditarForm.test.tsx` (`13/13` pass: exige fecha real, rechaza anterior al inicio y permite cierre pese a fecha estimada previa inválida) | **APROBADO** | 16/12/2026 19:58 | 18/12/2026 00:00 | fix(eventos-atp): resolver observaciones QA H64 en edición, cierre y sincronización (BUG-H64-WEB-01..05) |
| `CP-H64-WEB-09` | Cierre oficial exitoso enviando `estado: 'FINALIZADO'` y `fechaTermino` real ISO-8601 válida (CA-3, CA-4) | Funcional / Integración | Modal / Servicio | Crítica | Modal abierto sobre evento `ACTIVO` con datos válidos | `fechaTerminoReal = '2026-05-05T18:00'` -> `PATCH /api/eventos-atp/{id}` | Invoca `actualizarEventoAtp` con `estado: 'FINALIZADO'` y `fechaTermino` ISO-8601, cierra modal, muestra toast y ejecuta `onUpdated` | Verificado en `EventoAtpEditarForm.test.tsx` (`13/13`) y `eventosAtpService.test.ts` (`25/25`) | **APROBADO** | 16/12/2026 19:58 | 18/12/2026 00:00 | test(web): cubrir precarga, validaciones y cierre de Eventos ATP (H64) |
| `CP-H64-WEB-10` | Reversión del selector de estado a `ACTIVO` al cancelar el modal de cierre oficial (CA-3) | Funcional / UX | Modal / Hook | Alta | Modal `EventoAtpCerrarModal` abierto | Clic en botón `Cancelar` dentro del diálogo | Cierra modal, restablece `<Select>` a `'ACTIVO'` y no realiza petición `PATCH` | Verificado en `EventoAtpEditarForm.test.tsx` (`revierte a ACTIVO si se cancela el modal de cierre`, `13/13` pass) | **APROBADO** | 16/12/2026 19:58 | 18/12/2026 00:00 | test(web): cubrir precarga, validaciones y cierre de Eventos ATP (H64) |
| `CP-H64-WEB-11` | Renderizado en modo solo lectura cuando el evento ya está `FINALIZADO` o `CANCELADO` (CA-3) | Regla de Negocio / UI | Formulario | Crítica | Evento con `estado: 'FINALIZADO'` o `'CANCELADO'` | `evento={{ ...evento, estado: 'FINALIZADO' }}` | Muestra `InlineNotice` de advertencia, deshabilita `<fieldset>` completo, oculta botón `Guardar cambios` y muestra `Volver al detalle` | Verificado en `EventoAtpEditarForm.test.tsx` (`muestra el evento en solo lectura cuando ya está finalizado`, `13/13` pass) | **APROBADO** | 16/12/2026 19:58 | 18/12/2026 00:00 | feat(web): implementar formulario precargado y cierre de Eventos ATP (H64) |
| `CP-H64-WEB-12` | Manejo de rechazo `409 Conflict` concurrente en guardado directo y en modal de cierre (CA-3) | Concurrencia / Errores | Formulario / Modal / Servicio | Alta | Evento cargado `ACTIVO` que fue finalizado por otro usuario antes de confirmar edición o cierre | `actualizarEventoAtp` rechaza con `EventoAtpServiceError` `statusCode: 409` | Muestra error visible donde opera el usuario, bloquea reintentos en modal y formulario, y despliega aviso coherente de solo lectura | Verificado en Re-Test en `EventoAtpEditarForm.test.tsx` (`13/13` pass: despliega `serverError` y bloquea confirmación dentro del modal ante `409`, actualizando aviso de solo lectura) | **APROBADO** | 16/12/2026 19:58 | 18/12/2026 00:00 | fix(eventos-atp): resolver observaciones QA H64 en edición, cierre y sincronización (BUG-H64-WEB-01..05) |
| `CP-H64-WEB-13` | Traducción de respuesta `403 Forbidden` de `PATCH /api/eventos-atp/{id}` citando el permiso `eventos_atp:editar` (CA-7) | Seguridad / Contrato | Servicio DAL | Crítica | Llamada a `actualizarEventoAtp` por sesión sin permiso `eventos_atp:editar` | `apiClient.PATCH` retorna `{ status: 403, error: { message: 'Acceso denegado.' } }` | Lanza `EventoAtpServiceError` con `statusCode: 403` y mensaje que cita explícitamente `eventos_atp:editar` | Verificado en `eventosAtpService.test.ts` (`25/25` pass) y `EventoAtpEditarForm.test.tsx` (`403` desde formulario) | **APROBADO** | 16/12/2026 19:58 | 18/12/2026 00:00 | feat(web): agregar contrato, servicio y permiso de edicion de Eventos ATP (H64) |
| `CP-H64-WEB-14` | Despliegue de error controlado cuando el evento solicitado retorna `404 Not Found` (y resiliencia con `Reintentar` ante `500`) | Resiliencia / Errores | Página / Servicio | Alta | Navegación a `/editar` con UUID inexistente o error `500` de carga | `obtenerEventoAtp` retorna `404` o `500` | Muestra `InlineNotice` controlado; oculta `Reintentar` en `404` y permite `Reintentar` en `500` | Verificado en `editar/__tests__/page.test.tsx` (`10/10` pass, cubre `404`, `403`, `500` y recarga con `Reintentar`) | **APROBADO** | 16/12/2026 19:58 | 18/12/2026 00:00 | fix(eventos-atp): resolver observaciones QA H64 en edición, cierre y sincronización (BUG-H64-WEB-01..05) |
| `CP-H64-WEB-15` | Visibilidad de enlace `Editar` en `EventosAtpTabla` solo para eventos `ACTIVO` autorizados sin propagar clic al drawer | Funcional / Navegación | Tabla | Alta | Listado con fila `ACTIVO` y usuario con `puedeEditar = true` | `EventosAtpTabla` con `basePath="/gestion/admin/eventos-atp"` y `puedeEditar` | Renderiza `<Button href="/gestion/admin/eventos-atp/{id}/editar">` y al hacer clic no invoca `onSeleccionar` | Verificado en `EventosAtpTabla.test.tsx` (`6/6` pass) | **APROBADO** | 16/12/2026 19:58 | 18/12/2026 00:00 | feat(web): integrar acciones y WebSocket de Evento ATP actualizado (H64) |
| `CP-H64-WEB-16` | Botón `Editar Evento ATP` en cabecera de `DetalleEventoAtpPage` y footer de `EventoAtpResumenDrawer` para eventos `ACTIVO` | Funcional / Navegación | Página / Drawer | Alta | Usuario con `eventos_atp:editar` consultando evento en estado `ACTIVO` | `puedeEditar === true` y `estado === 'ACTIVO'` en `[id]/page.tsx` y `EventoAtpResumenDrawer.tsx` | Muestra acción `Editar Evento ATP` apuntando a `${basePath}/${id}/editar` | Verificado en Re-Test mediante suites unitarias `[id]/__tests__/page.test.tsx` (`12/12` pass) y `EventoAtpResumenDrawer.test.tsx` (`9/9` pass) | **APROBADO** | 16/12/2026 19:58 | 18/12/2026 00:00 | fix(eventos-atp): resolver observaciones QA H64 en edición, cierre y sincronización (BUG-H64-WEB-01..05) |
| `CP-H64-WEB-17` | Ocultamiento de acciones de edición cuando el evento está `FINALIZADO` o el usuario carece de `eventos_atp:editar` | Regla de Negocio / RBAC | Tabla / Drawer / Detalle | Crítica | Evento en estado `FINALIZADO` o usuario sin permiso `eventos_atp:editar` | `estado: 'FINALIZADO'` con `puedeEditar = true`, o `puedeEditar = false` con `estado: 'ACTIVO'` | No renderiza botón ni enlace de edición en tabla, drawer ni detalle | Verificado en Re-Test en `EventosAtpTabla.test.tsx` (`6/6`), `EventoAtpResumenDrawer.test.tsx` (`9/9`) y `[id]/__tests__/page.test.tsx` (`12/12`) | **APROBADO** | 16/12/2026 19:58 | 18/12/2026 00:00 | fix(eventos-atp): resolver observaciones QA H64 en edición, cierre y sincronización (BUG-H64-WEB-01..05) |
| `CP-H64-WEB-18` | Suscripción WebSocket `evento_atp:actualizado` en salas `admin`, `encargado`, `supervisor` y `mapa` y propagación reactiva en UI (CA-6) | Tiempo Real / Integración | Hook / Páginas / Centro de Mando | Crítica | Módulos montados con socket conectado escuchando `evento_atp:actualizado` | `useEventoAtpActualizadoSocket` + `EventoAtpResumenDrawer` + `EditarEventoAtpPage` + `KanbanFiltros` + `MisionesFiltros` + `AsistenciaSocialFiltros` | Salas suscritas y limpieza al desmontar; todas las vistas y filtros activos refrescan datos y estado en vivo sin recargar | Verificado en Re-Test: `useEventoAtpActualizadoSocket` (`2/2`), `EventosAtpPage` (`12/12`), drawer (`9/9`), `/editar` (`10/10`), `[id]/detalle` (`12/12`), `KanbanFiltros` (`11/11`), `MisionesModal` (`7/7`) y `AsistenciaSocialFiltros` (`3/3`) en verde | **APROBADO** | 16/12/2026 19:58 | 18/12/2026 00:00 | fix(eventos-atp): resolver observaciones QA H64 en edición, cierre y sincronización (BUG-H64-WEB-01..05) |
| `CP-H64-WEB-19` | Exclusión automática de eventos `FINALIZADO` en `SelectorEventoAtp` y regresión de vinculación H60 (Nota H60) | Regresión / Integración | Componente H60 | Crítica | Evento ATP transiciona a `FINALIZADO` mientras `SelectorEventoAtp` o `VinculoEventoAtpPanel` están montados | `SelectorEventoAtp` consulta `estado: 'ACTIVO'` y escucha `evento_atp:actualizado` | El evento finalizado deja de ofrecerse en `SelectorEventoAtp` sin alterar entidades históricamente vinculadas en detalle | Verificado en Re-Test en `SelectorEventoAtp.test.tsx` (`5/5`, incluye caso de actualización en vivo), `VinculoEventoAtpPanel.test.tsx` (`5/5`) y `[id]/__tests__/page.test.tsx` (`12/12`) | **APROBADO** | 16/12/2026 19:58 | 18/12/2026 00:00 | fix(eventos-atp): resolver observaciones QA H64 en edición, cierre y sincronización (BUG-H64-WEB-01..05) |
| `CP-H64-WEB-20` | Regresión integral H60/H62, verificación de fuentes locales, ESLint, TypeScript estricto, build Next.js y suite global Vitest | Regresión / Build | Sistema Completo | Crítica | Rama `feature/h64-editar-evento-atp` sincronizada con `origin/develop` | `grep -rn "next/font/google" src`, `npm run lint`, `rm -rf .next && npx next typegen && npx tsc --noEmit`, `npm run build`, `npm test` | `0` imports `next/font/google`, `0` errores ESLint, `0` errores `tsc`, build `56/56` rutas y `100%` tests en verde | Verificado en Re-Test: `OK: sin Google Fonts`; ESLint `0` errores (`0` warnings); `tsc` `0` errores; build `56/56` rutas; `npm test` `219/219` archivos (`1778/1778` pass, `61.12s`) | **APROBADO** | 16/12/2026 19:58 | 18/12/2026 00:00 | fix(eventos-atp): resolver observaciones QA H64 en edición, cierre y sincronización (BUG-H64-WEB-01..05) |
| `CP-H64-WEB-21` | Validación en vivo HTTP/JSON de `PATCH /api/eventos-atp/{id}` (`200`, `400`, `401`, `403`, `404`, `409`), auditoría BD y WebSocket contra `sgrai-api` (CA-5, CA-6, CA-7) | Integración API | cURL / Backend | Crítica | Instancia local de `sgrai-api` activa en `http://localhost:3001` | Peticiones cURL a `PATCH /api/eventos-atp/{id}` sin token, sin permiso, con payload válido/cierre e inconsistencias | Respuestas `401`, `403`, `400`, `404`, `409` y `200` conforme al contrato OpenAPI de `src/types/api-generated.d.ts` | Bloqueado en Re-Test: `http://localhost:3001` sin conexión (`curl` error `7`); paridad contractual verificada en `eventosAtpService.test.ts` (`25/25`) y suite backend de `sgrai-api` (`6/6` archivos, `71/71` pruebas) | **BLOQUEADO** | 16/12/2026 19:58 | 18/12/2026 00:00 | Pendiente (Instancia sgrai-api :3001 fuera de línea) |

---

## 4. Bloque TSV para Hoja de Cálculo

````tsv
ID Caso	Título del Caso de Prueba	Tipo de Prueba	Nivel	Prioridad	Precondición	Datos de Prueba (Payload / Headers / Query)	Resultado Esperado	Resultado Obtenido	Estado	Fecha / Hora Ejecución	Fecha / Hora Re-Test	Solución / Commit
BUG-H64-WEB-01	Sincronización de rama con origin/develop, resolución de conflictos en api-generated.d.ts y paridad OpenAPI	Integración / Git	Repositorio / Contratos	Crítica	Rama feature/h64-editar-evento-atp comparada contra origin/develop	git rev-list --count HEAD..origin/develop y git merge-tree --write-tree HEAD origin/develop	Rama sincronizada (0 commits detrás), fusión sin conflictos y 100% de paths OpenAPI vigentes en src/types/api-generated.d.ts	Corregido en Re-Test: 0 commits detrás de origin/develop, MERGE_TREE_CLEAN y 73/73 rutas OpenAPI idénticas frente a origin/develop	CORREGIDO	16/12/2026 19:58	18/12/2026 00:00	fix(eventos-atp): resolver observaciones QA H64 en edición, cierre y sincronización (BUG-H64-WEB-01..05)
BUG-H64-WEB-02	Manejo de errores HTTP en EventoAtpCerrarModal, deshabilitación ante 409, independencia de fechaTermino estimada previa y texto post-409	Funcional / Concurrencia	Hook / Modal / Formulario	Alta	Formulario de edición en evento ACTIVO con error previo en fecha estimada o error HTTP (400/403/409) al confirmar cierre	fechaTermino estimada < fechaInicio + fechaTerminoReal válida en modal; PATCH respondiendo 409 Conflict	Permite finalizar si fechaTerminoReal es válida; muestra errores HTTP dentro del modal; bloquea botón Confirmar cierre tras 409 y muestra aviso coherente de solo lectura	Corregido en Re-Test: valida contra { ...formData, fechaTermino: fechaTerminoReal }, limpia y renderiza serverError/serverFieldErrors dentro del modal, bloquea confirmación ante 409 y actualiza aviso post-conflicto (EventoAtpEditarForm.test.tsx 13/13 pass)	CORREGIDO	16/12/2026 19:58	18/12/2026 00:00	fix(eventos-atp): resolver observaciones QA H64 en edición, cierre y sincronización (BUG-H64-WEB-01..05)
BUG-H64-WEB-03	Propagación completa del evento WebSocket evento_atp:actualizado en drawer resumen, página editar y filtros de Centro de Mando y Asistencia Social	Tiempo Real / Integración	Componentes / Páginas	Alta	Sesiones abiertas en listado con drawer abierto, página /editar, Tablero Kanban, Modal Misiones y Asistencia Social	Emisión WS evento_atp:actualizado a admin, encargado, supervisor y mapa	Drawer actualiza cabecera, estado y oculta "Editar" al finalizar; /editar advierte cierre concurrente; KanbanFiltros, MisionesFiltros y AsistenciaSocialFiltros refrescan opciones	Corregido en Re-Test: EventoAtpResumenDrawer fusiona payload vivo, EditarEventoAtpPage escucha useEventoAtpActualizadoSocket y los 3 filtros refrescan opciones en tiempo real (9/9, 10/10, 11/11, 7/7, 3/3 pass)	CORREGIDO	16/12/2026 19:58	18/12/2026 00:00	fix(eventos-atp): resolver observaciones QA H64 en edición, cierre y sincronización (BUG-H64-WEB-01..05)
BUG-H64-WEB-04	Registro de permiso eventos_atp:editar en SimulatedSessionContext, PERMISOS_SISTEMA y PERMISOS_DEFAULT_SISTEMA	Seguridad / RBAC	Contexto / Catálogo	Media	Sesión simulada de Administrador en modo fallback offline y consulta de catálogo de permisos	SimulatedSessionContext.tsx (obtenerPermisosFallback), src/types/seguridad.ts, src/services/seguridadService.ts	eventos_atp:editar incluido en permisos por defecto de Administrador y en catálogo base del sistema	Corregido en Re-Test: eventos_atp:editar agregado en SimulatedSessionContext, PERMISOS_SISTEMA (EVENTOS_ATP_EDITAR) y PERMISOS_DEFAULT_SISTEMA (7/7 y 24/24 pass)	CORREGIDO	16/12/2026 19:58	18/12/2026 00:00	fix(eventos-atp): resolver observaciones QA H64 en edición, cierre y sincronización (BUG-H64-WEB-01..05)
BUG-H64-WEB-05	Cobertura completa de pruebas unitarias/socket HU-64, estructura de evidencias en manual H64-editar-evento-atp.md y eliminación de estilos inline	Calidad / Pruebas / Docs	Suites Vitest / Docs / UI	Media	Auditoría de suites en eventos-atp, docs/manuals/H64-editar-evento-atp.md y estilos en componentes H64	usePuedeEditarEventoAtp.test.tsx, SelectorEventoAtp.test.tsx, EventoAtpResumenDrawer.test.tsx, EventosAtpPage.test.tsx, [id]/page.test.tsx, editar/page.test.tsx, EventoAtpEditarForm.test.tsx	Pruebas cubren RBAC granular, botón Editar en drawer/detalle, evento_atp:actualizado en consumidores, 403/400/cierre inválido; carpeta assets/H64-editar-evento-atp/ y CSS Modules sin style={{}}	Corregido en Re-Test: las 7 suites fueron ampliadas y pasan al 100%; 0 style={{}} en eventos-atp; manual actualizado con redirección al detalle y carpeta docs/manuals/assets/H64-editar-evento-atp/.gitkeep creada	CORREGIDO	16/12/2026 19:58	18/12/2026 00:00	fix(eventos-atp): resolver observaciones QA H64 en edición, cierre y sincronización (BUG-H64-WEB-01..05)
CP-H64-WEB-01	Acceso al formulario de edición precargado en /gestion/admin/eventos-atp/{id}/editar y /admin/eventos-atp/{id}/editar (CA-1, CA-7)	Funcional / Enrutamiento	Página / Build	Crítica	Usuario autenticado con permisos eventos_atp:editar y eventos_atp:leer (o rol Administrador)	Navegación a /admin/eventos-atp/50000000-0000-4000-8000-000000000001/editar con GET /api/eventos-atp/{id} 200 OK	Compila ambas rutas en App Router, consulta obtenerEventoAtp(id) y renderiza PageTitleCard y EventoAtpEditarForm	Verificado en editar/__tests__/page.test.tsx (10/10 pass, incluyendo /gestion/...) y npm run build (/admin/eventos-atp/[id]/editar y /gestion/admin/eventos-atp/[id]/editar compiladas)	APROBADO	16/12/2026 19:58	18/12/2026 00:00	feat(web): implementar formulario precargado y cierre de Eventos ATP (H64)
CP-H64-WEB-02	Bloqueo de acceso Fail-Closed en cliente para usuarios sin permiso eventos_atp:editar o eventos_atp:leer (CA-7)	Seguridad / RBAC	Página / Hook	Crítica	Usuario sin permiso eventos_atp:editar o contexto de sesión no hidratado	usePuedeEditarEventoAtp() === false en EditarEventoAtpPage; AuthContext = null, SimulatedSessionContext = null	No dispara obtenerEventoAtp(id) en cliente y despliega AccesoDenegadoState citando 'eventos_atp:editar'	Verificado en editar/__tests__/page.test.tsx (10/10 pass, cubre sin editar y sin leer) y usePuedeEditarEventoAtp.test.tsx (8/8 pass)	APROBADO	16/12/2026 19:58	18/12/2026 00:00	feat(web): agregar contrato, servicio y permiso de edicion de Eventos ATP (H64)
CP-H64-WEB-03	Precarga completa de nombre, descripción, amenaza, nivel de alerta, fechas estimadas y delegaciones en EventoAtpEditarForm (CA-1, CA-2)	Funcional	Componente / Hook	Crítica	Evento ATP ACTIVO cargado con delegación DEL_NORTE y vigencia ISO-8601	nombre: 'Sistema Frontal Mayo 2026', tipoAmenaza: 'METEOROLOGICA', nivelAlerta: 'AMARILLA', delegaciones: [DEL_NORTE]	Todos los campos del formulario muestran los valores actuales; fechas convertidas a datetime-local y checkbox de delegación marcado	Verificado en EventoAtpEditarForm.test.tsx (precarga los datos actuales y muestra el código como solo lectura, 13/13 pass)	APROBADO	16/12/2026 19:58	18/12/2026 00:00	test(web): cubrir precarga, validaciones y cierre de Eventos ATP (H64)
CP-H64-WEB-04	Inmutabilidad visual y de contrato del código identificador ATP-AAAA-#### durante la edición (CA-2)	Regla de Negocio / UI	Componente / Hook	Alta	Formulario abierto sobre evento ATP-2026-0001	codigoEditable={false} en EventoAtpDatosSection y construirPayload() en useEventoAtpEdicionForm	Campo Código identificador visible y deshabilitado; el payload PATCH nunca incluye la propiedad codigo	Verificado en EventoAtpEditarForm.test.tsx (toBeDisabled(), 13/13 pass) y en useEventoAtpEdicionForm.ts	APROBADO	16/12/2026 19:58	18/12/2026 00:00	feat(web): implementar formulario precargado y cierre de Eventos ATP (H64)
CP-H64-WEB-05	Edición de datos descriptivos, nivel de alerta y delegaciones mediante PATCH /api/eventos-atp/{id} con feedback y retorno al detalle (CA-2)	Funcional / Integración	Formulario / Servicio	Crítica	Evento ACTIVO cargado y actualizarEventoAtp respondiendo 200 OK	Cambio de nombre a 'Sistema Frontal Actualizado' y nivelAlerta a 'ROJA'	Ejecuta actualizarEventoAtp(id, payload), muestra toast de éxito, invoca onUpdated(actualizado) y redirige a ${basePath}/${id}	Verificado en EventoAtpEditarForm.test.tsx (13/13), eventosAtpService.test.ts (25/25) y editar/__tests__/page.test.tsx (10/10, incluye redirección)	APROBADO	16/12/2026 19:58	18/12/2026 00:00	feat(web): implementar formulario precargado y cierre de Eventos ATP (H64)
CP-H64-WEB-06	Validación cliente impidiendo guardar cuando fechaTermino < fechaInicio en el formulario principal (CA-4)	Validación / Negocio	Formulario / Validación	Crítica	Formulario en evento ACTIVO con fechaInicio 2026-05-01	fechaTermino modificada a '2026-04-30T10:00'	Bloquea el envío mostrando mensaje "La fecha y hora de término debe ser mayor o igual a la fecha y hora de inicio." sin invocar actualizarEventoAtp	Verificado en EventoAtpEditarForm.test.tsx (bloquea el envío si el término es anterior al inicio, 13/13 pass)	APROBADO	16/12/2026 19:58	18/12/2026 00:00	test(web): cubrir precarga, validaciones y cierre de Eventos ATP (H64)
CP-H64-WEB-07	Despliegue del modal de confirmación EventoAtpCerrarModal al seleccionar transición FINALIZADO (CA-3, CA-4)	Funcional / UX	Modal / Formulario	Crítica	Formulario en evento ACTIVO con selector de estado en Activo	Cambio en Select evento-atp-estado a 'FINALIZADO'	Abre diálogo "Finalizar Evento ATP" con código, nombre, advertencia de cierre irreversible, conservación histórica y campo Fecha y hora real de término	Verificado en EventoAtpEditarForm.test.tsx (solicita confirmación y fecha real de término al finalizar, 13/13 pass)	APROBADO	16/12/2026 19:58	18/12/2026 00:00	feat(web): implementar formulario precargado y cierre de Eventos ATP (H64)
CP-H64-WEB-08	Validación de cierre sin fechaTerminoReal, con fechaTerminoReal < fechaInicio o con fecha estimada previa inválida antes de finalizar (CA-3, CA-4)	Validación / Flujo	Modal / Hook	Crítica	Modal EventoAtpCerrarModal abierto tras vaciar o invalidar fecha estimada previa	fechaTerminoReal = ''; fechaTerminoReal < fechaInicio; luego formData.fechaTermino = '2026-04-30T10:00' con fechaTerminoReal = '2026-05-05T18:00'	Exige fechaTerminoReal válida (>= fechaInicio) y permite finalizar cuando fechaTerminoReal es válida sin bloqueo falso por la fecha estimada previa	Verificado en Re-Test en EventoAtpEditarForm.test.tsx (13/13 pass: exige fecha real, rechaza anterior al inicio y permite cierre pese a fecha estimada previa inválida)	APROBADO	16/12/2026 19:58	18/12/2026 00:00	fix(eventos-atp): resolver observaciones QA H64 en edición, cierre y sincronización (BUG-H64-WEB-01..05)
CP-H64-WEB-09	Cierre oficial exitoso enviando estado: 'FINALIZADO' y fechaTermino real ISO-8601 válida (CA-3, CA-4)	Funcional / Integración	Modal / Servicio	Crítica	Modal abierto sobre evento ACTIVO con datos válidos	fechaTerminoReal = '2026-05-05T18:00' -> PATCH /api/eventos-atp/{id}	Invoca actualizarEventoAtp con estado: 'FINALIZADO' y fechaTermino ISO-8601, cierra modal, muestra toast y ejecuta onUpdated	Verificado en EventoAtpEditarForm.test.tsx (13/13) y eventosAtpService.test.ts (25/25)	APROBADO	16/12/2026 19:58	18/12/2026 00:00	test(web): cubrir precarga, validaciones y cierre de Eventos ATP (H64)
CP-H64-WEB-10	Reversión del selector de estado a ACTIVO al cancelar el modal de cierre oficial (CA-3)	Funcional / UX	Modal / Hook	Alta	Modal EventoAtpCerrarModal abierto	Clic en botón Cancelar dentro del diálogo	Cierra modal, restablece Select a 'ACTIVO' y no realiza petición PATCH	Verificado en EventoAtpEditarForm.test.tsx (revierte a ACTIVO si se cancela el modal de cierre, 13/13 pass)	APROBADO	16/12/2026 19:58	18/12/2026 00:00	test(web): cubrir precarga, validaciones y cierre de Eventos ATP (H64)
CP-H64-WEB-11	Renderizado en modo solo lectura cuando el evento ya está FINALIZADO o CANCELADO (CA-3)	Regla de Negocio / UI	Formulario	Crítica	Evento con estado FINALIZADO o CANCELADO	evento={{ ...evento, estado: 'FINALIZADO' }}	Muestra InlineNotice de advertencia, deshabilita fieldset completo, oculta botón Guardar cambios y muestra Volver al detalle	Verificado en EventoAtpEditarForm.test.tsx (muestra el evento en solo lectura cuando ya está finalizado, 13/13 pass)	APROBADO	16/12/2026 19:58	18/12/2026 00:00	feat(web): implementar formulario precargado y cierre de Eventos ATP (H64)
CP-H64-WEB-12	Manejo de rechazo 409 Conflict concurrente en guardado directo y en modal de cierre (CA-3)	Concurrencia / Errores	Formulario / Modal / Servicio	Alta	Evento cargado ACTIVO que fue finalizado por otro usuario antes de confirmar edición o cierre	actualizarEventoAtp rechaza con EventoAtpServiceError statusCode: 409	Muestra error visible donde opera el usuario, bloquea reintentos en modal y formulario, y despliega aviso coherente de solo lectura	Verificado en Re-Test en EventoAtpEditarForm.test.tsx (13/13 pass: despliega serverError y bloquea confirmación dentro del modal ante 409, actualizando aviso de solo lectura)	APROBADO	16/12/2026 19:58	18/12/2026 00:00	fix(eventos-atp): resolver observaciones QA H64 en edición, cierre y sincronización (BUG-H64-WEB-01..05)
CP-H64-WEB-13	Traducción de respuesta 403 Forbidden de PATCH /api/eventos-atp/{id} citando el permiso eventos_atp:editar (CA-7)	Seguridad / Contrato	Servicio DAL	Crítica	Llamada a actualizarEventoAtp por sesión sin permiso eventos_atp:editar	apiClient.PATCH retorna { status: 403, error: { message: 'Acceso denegado.' } }	Lanza EventoAtpServiceError con statusCode: 403 y mensaje que cita explícitamente eventos_atp:editar	Verificado en eventosAtpService.test.ts (25/25 pass) y EventoAtpEditarForm.test.tsx (403 desde formulario)	APROBADO	16/12/2026 19:58	18/12/2026 00:00	feat(web): agregar contrato, servicio y permiso de edicion de Eventos ATP (H64)
CP-H64-WEB-14	Despliegue de error controlado cuando el evento solicitado retorna 404 Not Found (y resiliencia con Reintentar ante 500)	Resiliencia / Errores	Página / Servicio	Alta	Navegación a /editar con UUID inexistente o error 500 de carga	obtenerEventoAtp retorna 404 o 500	Muestra InlineNotice controlado; oculta Reintentar en 404 y permite Reintentar en 500	Verificado en editar/__tests__/page.test.tsx (10/10 pass, cubre 404, 403, 500 y recarga con Reintentar)	APROBADO	16/12/2026 19:58	18/12/2026 00:00	fix(eventos-atp): resolver observaciones QA H64 en edición, cierre y sincronización (BUG-H64-WEB-01..05)
CP-H64-WEB-15	Visibilidad de enlace Editar en EventosAtpTabla solo para eventos ACTIVO autorizados sin propagar clic al drawer	Funcional / Navegación	Tabla	Alta	Listado con fila ACTIVO y usuario con puedeEditar = true	EventosAtpTabla con basePath="/gestion/admin/eventos-atp" y puedeEditar	Renderiza Button href="/gestion/admin/eventos-atp/{id}/editar" y al hacer clic no invoca onSeleccionar	Verificado en EventosAtpTabla.test.tsx (6/6 pass)	APROBADO	16/12/2026 19:58	18/12/2026 00:00	feat(web): integrar acciones y WebSocket de Evento ATP actualizado (H64)
CP-H64-WEB-16	Botón Editar Evento ATP en cabecera de DetalleEventoAtpPage y footer de EventoAtpResumenDrawer para eventos ACTIVO	Funcional / Navegación	Página / Drawer	Alta	Usuario con eventos_atp:editar consultando evento en estado ACTIVO	puedeEditar === true y estado === 'ACTIVO' en [id]/page.tsx y EventoAtpResumenDrawer.tsx	Muestra acción Editar Evento ATP apuntando a ${basePath}/${id}/editar	Verificado en Re-Test mediante suites unitarias [id]/__tests__/page.test.tsx (12/12 pass) y EventoAtpResumenDrawer.test.tsx (9/9 pass)	APROBADO	16/12/2026 19:58	18/12/2026 00:00	fix(eventos-atp): resolver observaciones QA H64 en edición, cierre y sincronización (BUG-H64-WEB-01..05)
CP-H64-WEB-17	Ocultamiento de acciones de edición cuando el evento está FINALIZADO o el usuario carece de eventos_atp:editar	Regla de Negocio / RBAC	Tabla / Drawer / Detalle	Crítica	Evento en estado FINALIZADO o usuario sin permiso eventos_atp:editar	estado: 'FINALIZADO' con puedeEditar = true, o puedeEditar = false con estado: 'ACTIVO'	No renderiza botón ni enlace de edición en tabla, drawer ni detalle	Verificado en Re-Test en EventosAtpTabla.test.tsx (6/6), EventoAtpResumenDrawer.test.tsx (9/9) y [id]/__tests__/page.test.tsx (12/12)	APROBADO	16/12/2026 19:58	18/12/2026 00:00	fix(eventos-atp): resolver observaciones QA H64 en edición, cierre y sincronización (BUG-H64-WEB-01..05)
CP-H64-WEB-18	Suscripción WebSocket evento_atp:actualizado en salas admin, encargado, supervisor y mapa y propagación reactiva en UI (CA-6)	Tiempo Real / Integración	Hook / Páginas / Centro de Mando	Crítica	Módulos montados con socket conectado escuchando evento_atp:actualizado	useEventoAtpActualizadoSocket + EventoAtpResumenDrawer + EditarEventoAtpPage + KanbanFiltros + MisionesFiltros + AsistenciaSocialFiltros	Salas suscritas y limpieza al desmontar; todas las vistas y filtros activos refrescan datos y estado en vivo sin recargar	Verificado en Re-Test: useEventoAtpActualizadoSocket (2/2), EventosAtpPage (12/12), drawer (9/9), /editar (10/10), [id]/detalle (12/12), KanbanFiltros (11/11), MisionesModal (7/7) y AsistenciaSocialFiltros (3/3) en verde	APROBADO	16/12/2026 19:58	18/12/2026 00:00	fix(eventos-atp): resolver observaciones QA H64 en edición, cierre y sincronización (BUG-H64-WEB-01..05)
CP-H64-WEB-19	Exclusión automática de eventos FINALIZADO en SelectorEventoAtp y regresión de vinculación H60 (Nota H60)	Regresión / Integración	Componente H60	Crítica	Evento ATP transiciona a FINALIZADO mientras SelectorEventoAtp o VinculoEventoAtpPanel están montados	SelectorEventoAtp consulta estado: 'ACTIVO' y escucha evento_atp:actualizado	El evento finalizado deja de ofrecerse en SelectorEventoAtp sin alterar entidades históricamente vinculadas en detalle	Verificado en Re-Test en SelectorEventoAtp.test.tsx (5/5, incluye caso de actualización en vivo), VinculoEventoAtpPanel.test.tsx (5/5) y [id]/__tests__/page.test.tsx (12/12)	APROBADO	16/12/2026 19:58	18/12/2026 00:00	fix(eventos-atp): resolver observaciones QA H64 en edición, cierre y sincronización (BUG-H64-WEB-01..05)
CP-H64-WEB-20	Regresión integral H60/H62, verificación de fuentes locales, ESLint, TypeScript estricto, build Next.js y suite global Vitest	Regresión / Build	Sistema Completo	Crítica	Rama feature/h64-editar-evento-atp sincronizada con origin/develop	grep -rn "next/font/google" src, npm run lint, rm -rf .next && npx next typegen && npx tsc --noEmit, npm run build, npm test	0 imports next/font/google, 0 errores ESLint, 0 errores tsc, build 56/56 rutas y 100% tests en verde	Verificado en Re-Test: OK: sin Google Fonts; ESLint 0 errores (0 warnings); tsc 0 errores; build 56/56 rutas; npm test 219/219 archivos (1778/1778 pass, 61.12s)	APROBADO	16/12/2026 19:58	18/12/2026 00:00	fix(eventos-atp): resolver observaciones QA H64 en edición, cierre y sincronización (BUG-H64-WEB-01..05)
CP-H64-WEB-21	Validación en vivo HTTP/JSON de PATCH /api/eventos-atp/{id} (200, 400, 401, 403, 404, 409), auditoría BD y WebSocket contra sgrai-api (CA-5, CA-6, CA-7)	Integración API	cURL / Backend	Crítica	Instancia local de sgrai-api activa en http://localhost:3001	Peticiones cURL a PATCH /api/eventos-atp/{id} sin token, sin permiso, con payload válido/cierre e inconsistencias	Respuestas 401, 403, 400, 404, 409 y 200 conforme al contrato OpenAPI de src/types/api-generated.d.ts	Bloqueado en Re-Test: http://localhost:3001 sin conexión (curl error 7); paridad contractual verificada en eventosAtpService.test.ts (25/25) y suite backend de sgrai-api (6/6 archivos, 71/71 pruebas)	BLOQUEADO	16/12/2026 19:58	18/12/2026 00:00	Pendiente (Instancia sgrai-api :3001 fuera de línea)
````

---

## 5. Guía de Ejecución y Replicabilidad Paso a Paso (Evidencia Re-Test)

### 5.1 Verificación de Sincronización con `origin/develop` y Contratos OpenAPI (`BUG-H64-WEB-01`)

```bash
git rev-list --count HEAD..origin/develop
git merge-base origin/develop HEAD
git merge-tree --write-tree HEAD origin/develop >/dev/null && echo "MERGE_TREE_CLEAN"

git show origin/develop:src/types/api-generated.d.ts > /tmp/dev_api_h64_retest.d.ts
node -e "
const fs = require('fs');
const dev = fs.readFileSync('/tmp/dev_api_h64_retest.d.ts', 'utf8');
const head = fs.readFileSync('src/types/api-generated.d.ts', 'utf8');
const devPaths = [...dev.matchAll(/^    \"(\/api\/[^\"]+)\":/gm)].map(m => m[1]);
const headPaths = [...head.matchAll(/^    \"(\/api\/[^\"]+)\":/gm)].map(m => m[1]);
console.log('Paths in origin/develop NOT in HEAD:', devPaths.filter(p => !headPaths.includes(p)));
console.log('Paths in HEAD NOT in origin/develop:', headPaths.filter(p => !devPaths.includes(p)));
console.log('Total paths HEAD:', headPaths.length, 'origin/develop:', devPaths.length);
"
rm -f /tmp/dev_api_h64_retest.d.ts
```

**Evidencia real obtenida en Re-Test:**

```text
0
49e3563f0ea360ca134d764a750e17859f4ed5ff
MERGE_TREE_CLEAN
Paths in origin/develop NOT in HEAD: []
Paths in HEAD NOT in origin/develop: []
Total paths HEAD: 73 origin/develop: 73
```

---

### 5.2 Ejecución de Pruebas Automatizadas (Vitest + Testing Library)

#### Comando 1: Suites focalizadas de HU-64, filtros en tiempo real y RBAC (`15` archivos — `154` pruebas)

```bash
npx vitest run \
  src/components/admin/eventos-atp/__tests__/EventoAtpEditarForm.test.tsx \
  src/components/admin/eventos-atp/__tests__/EventosAtpTabla.test.tsx \
  "src/app/(admin)/admin/eventos-atp/[id]/editar/__tests__/page.test.tsx" \
  "src/app/(admin)/admin/eventos-atp/[id]/__tests__/page.test.tsx" \
  "src/app/(admin)/admin/eventos-atp/__tests__/EventosAtpPage.test.tsx" \
  src/components/admin/eventos-atp/__tests__/EventoAtpResumenDrawer.test.tsx \
  src/services/__tests__/eventosAtpService.test.ts \
  src/hooks/__tests__/usePuedeEditarEventoAtp.test.tsx \
  src/hooks/__tests__/useEventoAtpActualizadoSocket.test.tsx \
  src/components/eventos-atp/__tests__/SelectorEventoAtp.test.tsx \
  src/components/mando/__tests__/KanbanFiltros.test.tsx \
  src/components/mando/misiones/__tests__/MisionesModal.test.tsx \
  src/components/asistencia-social/__tests__/AsistenciaSocialFiltros.test.tsx \
  src/context/__tests__/SimulatedSessionContext.test.tsx \
  src/services/__tests__/seguridadService.test.ts
```

**Evidencia real obtenida en Re-Test:**

```text
 ✓ src/components/admin/eventos-atp/__tests__/EventoAtpResumenDrawer.test.tsx (9 tests) 451ms
 ✓ src/components/mando/__tests__/KanbanFiltros.test.tsx (11 tests) 457ms
 ✓ src/components/admin/eventos-atp/__tests__/EventoAtpEditarForm.test.tsx (13 tests) 774ms
 ✓ src/app/(admin)/admin/eventos-atp/__tests__/EventosAtpPage.test.tsx (12 tests) 861ms
 ✓ src/app/(admin)/admin/eventos-atp/[id]/__tests__/page.test.tsx (12 tests) 384ms
 ✓ src/components/mando/misiones/__tests__/MisionesModal.test.tsx (7 tests) 323ms
 ✓ src/components/asistencia-social/__tests__/AsistenciaSocialFiltros.test.tsx (3 tests) 294ms
 ✓ src/app/(admin)/admin/eventos-atp/[id]/editar/__tests__/page.test.tsx (10 tests) 250ms
 ✓ src/context/__tests__/SimulatedSessionContext.test.tsx (7 tests) 107ms
 ✓ src/components/admin/eventos-atp/__tests__/EventosAtpTabla.test.tsx (6 tests) 193ms
 ✓ src/components/eventos-atp/__tests__/SelectorEventoAtp.test.tsx (5 tests) 78ms
 ✓ src/hooks/__tests__/usePuedeEditarEventoAtp.test.tsx (8 tests) 21ms
 ✓ src/hooks/__tests__/useEventoAtpActualizadoSocket.test.tsx (2 tests) 15ms
 ✓ src/services/__tests__/seguridadService.test.ts (24 tests) 11ms
 ✓ src/services/__tests__/eventosAtpService.test.ts (25 tests) 12ms

 Test Files  15 passed (15)
      Tests  154 passed (154)
   Duration  4.61s
```

#### Comando 2: Ejecución filtrada por historia con `npm test -- -t "(H64)"`

```bash
npm test -- -t "(H64)"
```

**Evidencia real obtenida en Re-Test:**

```text
 Test Files  12 passed | 207 skipped (219)
      Tests  46 passed | 1732 skipped (1778)
   Duration  47.50s
```

#### Comando 3: Regresión transversal de Eventos ATP, RBAC, filtros y vinculación H60/H62 (`21` archivos — `189` pruebas)

```bash
TESTS=$(find src -type f \( -iname "*atp*" -o -name "KanbanFiltros.test.*" -o -name "MisionesModal.test.*" -o -name "AsistenciaSocialFiltros.test.*" -o -name "SimulatedSessionContext.test.*" -o -name "seguridadService.test.*" \) -path "*__tests__*" | sort)
npx vitest run $TESTS
```

**Evidencia real obtenida en Re-Test:**

```text
 Test Files  21 passed (21)
      Tests  189 passed (189)
   Duration  7.41s
```

*(Adicionalmente verificados por separado `KanbanHeader.test.tsx` `10/10`, `[id]/__tests__/page.test.tsx` `12/12` y `[id]/editar/__tests__/page.test.tsx` `10/10` → `3 passed (3)`, `32 passed (32)`, `1.38s`.)*

#### Comando 4: Suite completa del repositorio (`CI=true npm test`)

```bash
CI=true npm test
```

**Evidencia real obtenida en Re-Test:**

```text
 Test Files  219 passed (219)
      Tests  1778 passed (1778)
   Duration  61.12s
```

---

### 5.3 Verificación de Fuentes Locales, Estilos Inline, ESLint, TypeScript y Compilación de Producción

```bash
grep -rn "next/font/google" src || echo "OK: sin Google Fonts"
grep -rn "style={{" "src/app/(admin)/admin/eventos-atp/" src/components/admin/eventos-atp/ || echo "OK: sin style inline"
ls -la docs/manuals/assets/H64-editar-evento-atp/
npm run lint
rm -rf .next && npx next typegen && npx tsc --noEmit && npm run build
```

**Evidencia real obtenida en Re-Test:**

```text
OK: sin Google Fonts
OK: sin style inline
docs/manuals/assets/H64-editar-evento-atp/: .gitkeep

npm run lint:
  0 errors, 0 warnings (exit code 0)

npx next typegen && npx tsc --noEmit:
  ✓ Types generated successfully
  Exit code 0

npm run build (next build --webpack):
  ▲ Next.js 16.3.4 (webpack)
  ✓ Compiled successfully in 14.3s
  ✓ Finished TypeScript in 9.7s
  ✓ Generating static pages using 15 workers (56/56) in 1121ms
  ├ ƒ /admin/eventos-atp/[id]/editar
  ├ ƒ /gestion/admin/eventos-atp/[id]/editar
```

---

### 5.4 Comandos cURL Replicables de Contrato HTTP (`PATCH /api/eventos-atp/{id}`)

> **Nota de entorno:** Tanto en la auditoría inicial (`16/12/2026`) como en el Re-Test (`18/12/2026 00:00`), la instancia local de `sgrai-api` (`http://localhost:3001`) se encontró fuera de línea (`curl: (7) Failed to connect to localhost:3001`, `HTTP_STATUS:000`). Los comandos quedan listos para verificación integrada en staging junto con las pruebas backend ya aprobadas en `sgrai-api` (`6/6` archivos, `71/71` pruebas).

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

**Resultado observado en entorno actual (Re-Test):**

```text
curl: (7) Failed to connect to localhost:3001 after 0 ms: Could not connect to server
HTTP_STATUS:000 SIZE:0
```

---

## 6. Matriz de Trazabilidad de Criterios de Aceptación (HU-64)

| Criterio de Aceptación (CA) | Descripción | Casos y Defectos Asociados | Estado QA (Re-Test) |
|---|---|---|---|
| **CA-1** | El sistema debe proveer un formulario de edición precargado con la información actual del evento ATP en `/gestion/admin/eventos-atp/{id}/editar`. | `CP-H64-WEB-01`, `CP-H64-WEB-03`, `CP-H64-WEB-15`, `CP-H64-WEB-16`, `BUG-H64-WEB-05` | **CUMPLIDO** |
| **CA-2** | Permite modificar: nombre, descripción, tipo de amenaza, nivel de alerta, fechas estimadas y delegaciones municipales involucradas. | `CP-H64-WEB-03`, `CP-H64-WEB-04`, `CP-H64-WEB-05`, `BUG-H64-WEB-05` | **CUMPLIDO** |
| **CA-3** | Permite realizar la transición de estado de `ACTIVO` a `FINALIZADO` de forma explícita. | `CP-H64-WEB-07`, `CP-H64-WEB-09`, `CP-H64-WEB-10`, `CP-H64-WEB-11`, `CP-H64-WEB-12`, `BUG-H64-WEB-02` | **CUMPLIDO** |
| **CA-4** | Si el evento se marca como `FINALIZADO`, el sistema debe exigir obligatoriamente el ingreso de la `fecha_termino` real y validar que sea posterior o igual a la `fecha_inicio`. | `CP-H64-WEB-06`, `CP-H64-WEB-07`, `CP-H64-WEB-08`, `CP-H64-WEB-09`, `BUG-H64-WEB-02` | **CUMPLIDO** |
| **CA-5** | Cada edición debe registrar auditoría en base de datos (`actualizado_en = CURRENT_TIMESTAMP`, `actualizado_por_id = usuario.id`). | `CP-H64-WEB-09`, `CP-H64-WEB-21` *(verificado en suite backend `sgrai-api`: `6/6` archivos, `71/71` pruebas; prueba HTTP cURL en `:3001` pendiente de entorno integrado)* | **CUMPLIDO EN SUITE / BLOQUEADO EN VIVO (API :3001 OFFLINE)** |
| **CA-6** | El backend debe emitir el evento WebSocket `evento_atp:actualizado` hacia las salas `admin`, `encargado`, `supervisor` y `mapa`. | `CP-H64-WEB-18`, `CP-H64-WEB-19`, `CP-H64-WEB-21`, `BUG-H64-WEB-03`, `BUG-H64-WEB-05` | **CUMPLIDO** |
| **CA-7** | El endpoint `PATCH /api/eventos-atp/{id}` debe requerir el permiso RBAC `eventos_atp:editar`. | `CP-H64-WEB-01`, `CP-H64-WEB-02`, `CP-H64-WEB-13`, `CP-H64-WEB-17`, `CP-H64-WEB-21`, `BUG-H64-WEB-04` | **CUMPLIDO** |
