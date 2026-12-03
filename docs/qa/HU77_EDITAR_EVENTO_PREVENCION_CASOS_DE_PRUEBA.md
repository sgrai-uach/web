# Informe de Auditoría Técnica y Matriz de Casos de Prueba (QA): HU-77 — Editar Evento de Prevención Activo (Frontend / Web)

> **Documento Oficial de Aseguramiento de Calidad (QA) — Frontend Web**  
> **Proyecto:** Sistema de Gestión de Recursos para Atención de Incidentes (SGRAI) — Dirección de Gestión de Riesgos de Desastres, Municipalidad de Valdivia.  
> **Repositorio:** `sgrai-web`  
> **Módulo:** Centro de Mando / Gestión de Eventos Preventivos (`/gestion/centro-incidentes?tab=prevencion`).  
> **Historia de Usuario:** HU-77 — *"Como Encargado Quiero modificar las tareas planificadas, fechas y recursos asignados a un evento de prevención activo Para ajustar las labores de mitigación ante alertas meteorológicas inminentes o cambios en la prioridad territorial."*  
> **Desarrollador Asignado:** Mayra Carrillo (`MayraCarrillo`)  
> **Auditor Técnico:** Departamento de Aseguramiento de Calidad (QA Lead) — SGRAI  
> **Aplicación Cliente Auditada:** `sgrai-web` (`Next.js 16.3.4 Webpack` + `React 19.2.8` + `TypeScript 5` + `Vitest v3.2.7` + `Testing Library` + `Zod v4` + CSS Modules).  
> **Rama Git Evaluada:** `feature/H77-editar-evento-prevencion`  
> **Commits Evaluados (Conventional Commits):**  
> * `feat(prevencion): implementar edicion de eventos de prevencion activos y mejoras de vista (HU-77)`  
> * `chore(types): aislar tipos OpenAPI de prevencion H77 sobre base H76 para build limpio`  
> * `Merge remote-tracking branch 'origin/develop' into feature/H77-editar-evento-prevencion`  
>  
> **Fecha de Auditoría Inicial:** `02/12/2026 21:20`  
> **Fecha de Re-Test:** `(Pendiente)`  
> **Estado de Certificación QA:** `CAMBIOS SOLICITADOS (6 DEFECTOS ABIERTOS)`

---

## 1. Resumen Ejecutivo de Auditoría Técnica

La presente auditoría técnica evalúa la implementación de la historia de usuario **HU-77** en el cliente web (`sgrai-web`), la cual incorpora la acción **Editar Preventivo** en el detalle lateral (`EventoPrevencionDrawer`) y en la tabla operativa (`EventosPrevencionTabla`), el formulario modal de actualización (`ModalEditarEventoPrevencion` con esquema Zod `editarEventoPrevencionSchema`), el consumo tipado de `PATCH /api/eventos-atp/prevencion/{id}` en `prevencionService.ts` y la escucha en tiempo real del evento `prevencion:actualizada` mediante `usePrevencionSocket`.

Durante la inspección estática, revisión contractual frente a `origin/develop` y `sgrai-api`, ejecución de pruebas automatizadas Vitest y verificación HTTP/JSON en vivo contra el servidor API (`http://localhost:3001`), se evaluaron **20 casos de prueba**, obteniéndose **14 casos aprobados (`70.0%`)** y **6 defectos reales en estado `ABIERTO` (`1` Crítico, `3` Altos, `2` Medios)** que impiden la aprobación del Pull Request:

1. **Bloqueo de integración con `origin/develop` y desalineación de contrato/estado (`BUG-H77-WEB-01` — Crítica):** La rama presenta conflicto de fusión en `src/types/api-generated.d.ts` (`git merge-tree` retorna código `1`), mantiene el estado `EN_CURSO` mientras la base de datos y `origin/develop` operan con `EN_EJECUCION` (verificado en vivo con `PREV-2026-9001`), y diverge de `origin/develop` respecto al manejo de `recursos` en `PATCH /api/eventos-atp/prevencion/{id}` tras la unificación de asignación logística por misión (HU-33).
2. **Brechas RBAC y contrato OpenAPI (`BUG-H77-WEB-02` — Alta):** `EventosPrevencionView` no espera el estado de carga de `AuthContext` ni `cargandoPermisos` (exponiendo privilegios por defecto de Administrador durante la hidratación inicial cuando existe cookie JWT), ejecuta carga de datos y socket aun sin permiso (`autoLoad: true`), y `editarEventoPrevencion` envía la cabecera `x-user-id` fuera del contrato OpenAPI (`header?: never`, `BearerAuth` exclusivo).
3. **Concurrencia WebSocket y ciclo de vida UI (`BUG-H77-WEB-03` — Alta):** `usePrevencionSocket` abandona salas compartidas (`sala:encargados`, `mapa`) sin conteo de referencias al desmontar la pestaña; `KanbanBoard` no procesa `prevencion:actualizada`; existe colisión de tecla `Escape` entre Modal y Drawer; el Drawer no recibe el objeto `actualizado` de `onSuccess` ni muestra el campo de auditoría `actualizadoPorId`; y `cargandoInventario` nunca pasa a `true`.
4. **Validación numérica, errores `400` anidados, inventario y doble envío (`BUG-H77-WEB-04` — Alta):** El input de cantidad fuerza `1` al borrar y trunca decimales; errores `400` por fila (`recursos.0.cantidad`) quedan ocultos; no se filtran recursos indisponibles ni se restringe cantidad `= 1` en activos individuales (`esIndividual`); el modal no bloquea controles tras `409 ESTADO_BLOQUEADO`; y `handleSubmit` carece de guarda síncrona anti doble-envío.
5. **Estándar visual institucional `GEMINI.md` §3 (`BUG-H77-WEB-05` — Media):** Uso de `<button>` y `<h3>` nativos, estilos inline sobre `Button`, alertas sin `<InlineNotice>`, badges custom en lugar de `<Chip>` y exposición de enums técnicos sin humanizar.
6. **Manual de usuario `GEMINI.md` §7 y cobertura Vitest (`BUG-H77-WEB-06` — Media):** Manual `docs/manuals/H77-editar-evento-prevencion.md` sin capturas de pantalla PNG ni directorio de assets, con referencia a `EN_CURSO`; warning `act(...)` en `EventosPrevencionView.test.tsx`; y ausencia de pruebas para fechas, gestión de filas de recursos, errores `400` por campo y RBAC en vista.

| Métrica de Calidad | Auditoría Inicial (`02/12/2026`) | Meta de Integración |
|---|:---:|---|
| **Total de Casos en Matriz** | **20** (`6` Defectos + `14` Casos) | **20 / 20** |
| **Casos Aprobados (`APROBADO`)** | **14 / 20 (`70.0%`)** | **100%** |
| **Defectos Abiertos (`ABIERTO`)** | **6** (`1` Crítico, `3` Altos, `2` Medios) | **0** |
| **Análisis Estático (`npm run lint`)** | `0` errores en rama (`Exit 0`) | `0` errores / `0` advertencias |
| **Chequeo de Tipos (`npx tsc --noEmit`)** | `0` errores (`Exit 0`) | `0` errores |
| **Compilación (`npm run build`)** | Exitosa (`49` rutas, `next/font/local`, `Exit 0`) | Exitosa (`Exit 0`) |
| **Suites Módulo Prevención (Vitest)** | `8/8` archivos, `50/50` pruebas (con 1 warning `act`) | `100%` pass (`0` warnings) |
| **Suite Global del Repositorio (Vitest)** | `138/138` archivos, `952/952` pruebas (`27.65s`) | `100%` pass sin regresiones |
| **Integración con `origin/develop` (`git merge-tree`)** | **Fallida (`Exit 1`, conflicto en `api-generated.d.ts`)** | `0` conflictos (`Exit 0`) |

---

## 2. Registro Técnico de Defectos Detectados

| ID Defecto | Título y Descripción Resumida | Severidad | Archivo(s) Afectado(s) | Estado | Fecha Hallazgo | Fecha Re-Test | Solución / Commit |
|---|---|:---:|:---:|:---:|:---:|:---:|---|
| `BUG-H77-WEB-01` | Desincronización con `origin/develop` (conflicto en `api-generated.d.ts`), divergencia `EN_CURSO` vs `EN_EJECUCION` y colisión contractual de `recursos` | **Crítica** | `src/types/api-generated.d.ts`, `src/types/evento-prevencion.ts`, `src/components/mando/prevencion/EventosPrevencionFiltros.tsx`, `EventosPrevencionTabla.tsx`, `EventoPrevencionDrawer.tsx`, `ModalEditarEventoPrevencion.tsx` | **ABIERTO** | 02/12/2026 21:20 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H77-WEB-02` | Exposición RBAC transitoria en `EventosPrevencionView` al omitir `AuthContext`/`cargandoPermisos`, `autoLoad` sin permiso y cabecera `x-user-id` fuera de OpenAPI | **Alta** | `src/components/mando/prevencion/EventosPrevencionView.tsx`, `src/services/prevencionService.ts` | **ABIERTO** | 02/12/2026 21:20 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H77-WEB-03` | Expulsión de salas WebSocket compartidas al desmontar, colisión de tecla `Escape`, desincronización del Drawer, `cargandoInventario` inactivo y falta de `actualizadoPorId` | **Alta** | `src/hooks/usePrevencionSocket.ts`, `src/components/mando/KanbanBoard.tsx`, `src/components/mando/prevencion/EventosPrevencionView.tsx`, `EventoPrevencionDrawer.tsx`, `ModalEditarEventoPrevencion.tsx` | **ABIERTO** | 02/12/2026 21:20 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H77-WEB-04` | Input numérico de cantidad fuerza `1` al borrar, omisión de errores `400` por fila (`recursos.0.cantidad`), inventario sin filtrar (`esIndividual`), sin bloqueo en `409` ni guarda doble-envío | **Alta** | `src/components/mando/prevencion/ModalEditarEventoPrevencion.tsx`, `src/lib/validations/eventoPrevencionSchema.ts` | **ABIERTO** | 02/12/2026 21:20 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H77-WEB-05` | Infracciones de UI institucional (`GEMINI.md` §3): `<button>` y `<h3>` nativos, estilos inline sobre `Button`, falta de `<InlineNotice>`/`<Chip>` y enums crudos | **Media** | `src/components/mando/prevencion/EventoPrevencionDrawer.tsx`, `EventosPrevencionTabla.tsx`, `EventosPrevencionFiltros.tsx`, `ModalEditarEventoPrevencion.tsx` | **ABIERTO** | 02/12/2026 21:20 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H77-WEB-06` | Manual `H77` sin capturas de pantalla PNG ni alineación a `EN_EJECUCION`/HU-33 (`GEMINI.md` §7), warning `act(...)` y brechas de cobertura Vitest | **Media** | `docs/manuals/H77-editar-evento-prevencion.md`, `src/components/mando/prevencion/__tests__/ModalEditarEventoPrevencion.test.tsx`, `EventosPrevencionView.test.tsx` | **ABIERTO** | 02/12/2026 21:20 | (Pendiente) | Pendiente (Rechazado en Code Review) |

### 2.1. `BUG-H77-WEB-01` (Crítica) — Desincronización con `origin/develop`, divergencia de estado `EN_CURSO` vs `EN_EJECUCION` y colisión contractual de `recursos`
* **Descripción técnica:**
  1. Al ejecutar `git merge-tree --write-tree origin/develop HEAD`, Git aborta con código `1` por conflicto de contenido en `src/types/api-generated.d.ts`. La rama quedó rezagada respecto a `origin/develop` (23/11/2026 vs 02/12/2026), excluyendo contratos e integraciones de HU-69, HU-60, HU-68, HU-70, HU-73, HU-74 y HU-33.
  2. En prueba viva contra `GET http://localhost:3001/api/eventos-atp/prevencion?limit=20`, el registro sembrado `PREV-2026-9001` retorna `"estado": "EN_EJECUCION"` (valor canónico unificado en `origin/develop`), mientras `src/types/evento-prevencion.ts` (líneas 8 y 227) y `EventosPrevencionFiltros.tsx` (líneas 110 y 168) definen `'EN_CURSO'`. En consecuencia, `GET ?estado=EN_CURSO` devuelve `data: []` (0 registros), `GET ?estado=EN_EJECUCION` es rechazado con `400 Bad Request` por el esquema desactualizado de la rama API H77, y en la tabla y el drawer `ESTADOS_PREVENCION.find(e => e.valor === 'EN_EJECUCION')` devuelve `undefined`, mostrando el código técnico `"EN_EJECUCION"` en gris neutro en lugar de `"En Ejecución"`.
  3. En `origin/develop` de `sgrai-api` y `sgrai-web`, `PATCH /api/eventos-atp/prevencion/{id}` removió `recursos` al unificar la asignación de materiales por misión en `POST /api/eventos-atp/prevencion/{id}/recursos` (HU-33). Si esta rama se integrase contra el backend `develop`, enviar únicamente `{ recursos: [...] }` haría que Zod descarte la clave y responda `400 Bad Request` por payload vacío.
* **Remediación requerida:** Sincronizar `feature/H77-editar-evento-prevencion` con `origin/develop`, regenerar `src/types/api-generated.d.ts`, unificar el estado canónico `EN_EJECUCION` en tipos, filtros, badges y tests, y alinear explícitamente con el equipo backend/PO el alcance de `recursos` entre HU-77 y HU-33.

### 2.2. `BUG-H77-WEB-02` (Alta) — Exposición RBAC transitoria al omitir `AuthContext`, carga sin permisos (`autoLoad: true`) y cabecera `x-user-id` fuera de contrato OpenAPI
* **Descripción técnica:**
  1. `EventosPrevencionView.tsx` (líneas 34-52) evalúa únicamente `useSimulatedSession()` sin inspeccionar `AuthContext` (`auth?.cargando`) ni `cargandoPermisos`. Cuando un usuario no administrador navega con una cookie JWT válida, mientras `AuthProvider` consulta `/api/seguridad/usuario-activo` (`auth.cargando === true`), `SimulatedSessionContext` expone por defecto `USUARIOS_SIMULADOS_SISTEMA[0]` (`Administrador General`, `esAdmin: true`), concediendo transitoriamente `puedeLeer = true` y `puedeEditar = true` (política *Fail-Open*).
  2. `EventosPrevencionView.tsx` (líneas 92-111) pasa `autoLoad: true` de forma incondicional a `useEventosPrevencion`, disparando peticiones `GET` y suscripción WebSocket incluso cuando el usuario carece de permisos.
  3. `editarEventoPrevencion` en `src/services/prevencionService.ts` (líneas 391-394) envía `'x-user-id': userId` (con fallback `DEFAULT_ENCARGADO_ID`), pese a que `src/types/api-generated.d.ts` declara `header?: never` y `BearerAuth`. La prueba en vivo sin token Bearer confirmó que el backend rechaza `x-user-id` con `401 Unauthorized`. Asimismo, la línea 451 descarta mensajes específicos del servidor ante respuestas `403`.
* **Remediación requerida:** Aplicar guarda *Fail-Closed* verificando `isMounted && !auth?.cargando && !session.cargandoPermisos` y prioridad de `AuthContext`, condicionar `autoLoad: puedeLeer` en `useEventosPrevencion`, y remover `'x-user-id'` de `editarEventoPrevencion` delegando la autenticación exclusivamente al token Bearer de `apiClient`.

### 2.3. `BUG-H77-WEB-03` (Alta) — Expulsión de salas WebSocket compartidas, colisión de tecla `Escape`, desincronización de Drawer y falta de auditoría `actualizadoPorId`
* **Descripción técnica:**
  1. `usePrevencionSocket.ts` (líneas 98-107) emite `salir` y `leave` sobre `'sala:encargados'` y `'mapa'` al desmontar sin conteo de referencias. Al salir de la pestaña *"Eventos Preventivos"* hacia *"Tablero Kanban"* o *"Mapa Operativo"*, se expulsa al socket singleton compartido mientras `KanbanBoard` sigue montado. Además, `KanbanBoard.tsx` (líneas 187-199) no escucha `onPrevencionActualizada`.
  2. Al abrir `ModalEditarEventoPrevencion` desde `EventoPrevencionDrawer`, ambos mantienen listeners globales de `Escape` (`document` en el drawer y `window` en el modal); al presionar `Escape` se cierran ambos componentes a la vez, o bien se cierra el drawer en segundo plano durante `isSubmitting === true`.
  3. `EventosPrevencionView.tsx` (líneas 284-286) ignora el parámetro `actualizado` en `onSuccess`, por lo que si el evento editado queda fuera del filtro o página tras `recargar()`, el drawer muestra datos obsoletos. Adicionalmente, `EventoPrevencionDrawer.tsx` (líneas 385-401) omite visualizar `actualizadoPorId` (CA-4), y `ModalEditarEventoPrevencion.tsx` (líneas 104, 111-126) nunca invoca `setCargandoInventario(true)` antes de consultar `getRecursos()`.
* **Remediación requerida:** Incorporar conteo de referencias de salas (`suscribirSalasSocket`), gestionar el cierre por `Escape` únicamente en el nivel superior activo, actualizar `eventoSeleccionado` directamente desde `onSuccess(actualizado)`, exhibir `actualizadoPorId` en la sección de trazabilidad del drawer y activar `setCargandoInventario(true)` durante la carga de inventario.

### 2.4. `BUG-H77-WEB-04` (Alta) — Edición numérica defectuosa en recursos, errores `400` por fila ocultos, inventario sin filtro, falta de bloqueo en `409` y sin guarda doble-envío
* **Descripción técnica:**
  1. En `ModalEditarEventoPrevencion.tsx` (líneas 525-530), `parseInt(e.target.value || '1', 10)` reemplaza inmediatamente una cadena vacía por `1`, impidiendo borrar el dígito para ingresar otra cifra y truncando decimales (`2.5` → `2`) antes de la validación entera Zod.
  2. Ante `400 Bad Request` con campo anidado `recursos.0.cantidad` (confirmado en vivo contra `localhost:3001`), `prevencionService` puebla `fieldErrors['recursos.0.cantidad']`, pero el modal solo renderiza `fieldErrors.recursos` (línea 478), ocultando el detalle de error bajo la fila correspondiente.
  3. `opcionesInventario` (líneas 133-153) no filtra recursos en estado `NO_DISPONIBLE` o `EN_MANTENCION` ni restringe cantidad `= 1` para activos individuales (`esIndividual: true`).
  4. Ante un conflicto `409 ESTADO_BLOQUEADO` (o estado `COMPLETADA`/`CANCELADA`), los controles del formulario permanecen habilitados; y `handleSubmit` carece de bloqueo síncrono mediante `useRef` (ni verifica `if (isSubmitting) return`), permitiendo disparos duplicados al presionar `Enter` consecutivamente.
* **Remediación requerida:** Almacenar cantidades de fila como `string` validando enteros positivos con `/^\d+$/`, mapear errores `recursos.<idx>.*` bajo cada fila, filtrar inventario no disponible/en mantención y fijar cantidad `1` para `esIndividual`, deshabilitar el formulario ante estado cerrado/`409 ESTADO_BLOQUEADO` e incorporar `submittingRef = useRef(false)` en `handleSubmit`.

### 2.5. `BUG-H77-WEB-05` (Media) — Incumplimiento de guía visual institucional (`GEMINI.md` §3)
* **Descripción técnica:**
  * `EventoPrevencionDrawer.tsx` emplea `<button>` crudo para cerrar (línea 106), cinco `<h3>` nativos (líneas 168, 230, 268, 346, 370) y exhibe enums crudos (`Prioridad: ALTA`, `PREVENCION`, `DESPACHADA`, `EN_MISION`, `EN_PREVENCION`).
  * `EventosPrevencionTabla.tsx` aplica estilos inline sobre `<Button variant="secondary">` (líneas 228-244) en lugar de `<Button variant="teal">`, y usa un badge `<span>` custom en vez de `<Chip>`.
  * `EventosPrevencionFiltros.tsx` utiliza `<button>` nativos y expone enums en los chips activos (`PLANIFICADA`, `COMPLETADA`, `CANCELADA`).
  * `ModalEditarEventoPrevencion.tsx` muestra `"Estado actual: {evento.estado}"` sin formatear (línea 349) y usa un `<div>` de error custom en lugar de `<InlineNotice variant="error">`.
* **Remediación requerida:** Reemplazar controles nativos por `<Heading>`, `<Button>` (incluyendo `variant="teal"`), `<InlineNotice>` y `<Chip>`, y formatear todos los estados, prioridades y tipos de misión mediante `estadoUtils.ts`.

### 2.6. `BUG-H77-WEB-06` (Media) — Manual de usuario sin capturas ni alineación (`GEMINI.md` §7), warning `act(...)` y brechas de cobertura Vitest
* **Descripción técnica:**
  1. `docs/manuals/H77-editar-evento-prevencion.md` no adjunta capturas de pantalla ni existe la carpeta `docs/manuals/assets/H77-editar-evento-prevencion/` exigida por `GEMINI.md` §7, documenta el estado obsoleto `EN_CURSO` en lugar de `EN_EJECUCION` y omite la referencia cruzada al módulo HU-33.
  2. `EventosPrevencionView.test.tsx` produce en `stderr` la advertencia `An update to EventosPrevencionView inside a test was not wrapped in act(...)` en el caso de acceso denegado.
  3. `ModalEditarEventoPrevencion.test.tsx` (5 pruebas) y `EventosPrevencionView.test.tsx` (3 pruebas) no cubren edición/limpieza de `fechaEstimadaFin`, adición/eliminación/duplicación de recursos, errores `400` por campo desde API ni ocultación de botones de edición para perfiles sin permiso `prevencion:eventos:crear`.
* **Remediación requerida:** Incorporar capturas reales en `docs/manuals/assets/H77-editar-evento-prevencion/`, actualizar la terminología del manual, eliminar el warning `act(...)` y ampliar las suites Vitest cubriendo todos los flujos y casos borde.

---

## 3. Matriz Consolidada de Casos de Prueba (13 Columnas)

| ID Caso | Título del Caso de Prueba | Tipo de Prueba | Nivel | Prioridad | Precondición | Datos de Prueba (Payload / Headers / Query) | Resultado Esperado | Resultado Obtenido | Estado | Fecha / Hora Ejecución | Fecha / Hora Re-Test | Solución / Commit |
|---|---|---|---|---|---|---|---|---|:---:|:---:|:---:|---|
| `BUG-H77-WEB-01` | Sincronización de rama con `origin/develop`, alineación de estado canónico `EN_EJECUCION` y contrato de `recursos` en `PATCH /api/eventos-atp/prevencion/{id}` | Integración / Contrato | Rama / API / UI | Crítica | Rama `feature/H77-editar-evento-prevencion` comparada con `origin/develop` y BD PostgreSQL vía `localhost:3001` | `git merge-tree origin/develop HEAD`; `GET /api/eventos-atp/prevencion?estado=EN_CURSO` y `?estado=EN_EJECUCION`; revisión de `EditarEventoPrevencionInputSchema` en `develop` | `0` conflictos de merge, uso homogéneo de `EN_EJECUCION` devolviendo `PREV-2026-9001` en filtro y badge legible `"En Ejecución"`, y contrato `PATCH` alineado con `develop` | Conflicto en `src/types/api-generated.d.ts` (`Exit 1`); `PREV-2026-9001` llega como `EN_EJECUCION` pero UI/filtro usan `EN_CURSO` (`0` resultados en filtro y badge crudo); `develop` removió `recursos` de `PATCH` | **ABIERTO** | 02/12/2026 21:20 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H77-WEB-02` | Control RBAC *Fail-Closed* frente a `AuthContext` (`auth.cargando`), condicionamiento de `autoLoad` y remoción de cabecera obsoleta `x-user-id` (CA-5) | Seguridad / RBAC / Contrato | Vista / Service DAL | Alta | Usuario autenticado vía cookie JWT o sin permisos de lectura/edición; contrato OpenAPI con `header?: never` | Navegación a `EventosPrevencionView` con `auth.cargando = true` o sin permiso; llamada `editarEventoPrevencion` sin Bearer JWT enviando `x-user-id` | Bloqueo *Fail-Closed* hasta resolver `AuthContext`, sin ejecutar `GET`/socket sin permiso y envío exclusivo de `Authorization: Bearer` sin `x-user-id` | `EventosPrevencionView` omite `auth.cargando` exponiendo `Administrador General` transitoriamente y ejecuta `autoLoad: true` sin permisos; `prevencionService.ts` envía `x-user-id` rechazado con `401` sin Bearer | **ABIERTO** | 02/12/2026 21:20 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H77-WEB-03` | Preservación de salas WebSocket compartidas, manejo de tecla `Escape` Modal/Drawer, sincronización post-edición y visibilidad de `actualizadoPorId` (CA-4) | Tiempo Real / Ciclo de Vida | Hook / UI / Drawer | Alta | `KanbanBoard` y `EventosPrevencionView` compartiendo `getSocket()`; `ModalEditarEventoPrevencion` abierto sobre `EventoPrevencionDrawer` | Cambio de pestaña prevencion -> kanban; pulsación de `Escape` durante edición o `isSubmitting`; revisión de sección trazabilidad en Drawer | Conteo de referencias evita `salir`/`leave` en socket compartido; `Escape` cierra solo el modal; Drawer actualiza con `actualizado` y muestra `actualizadoPorId`; `cargandoInventario` activa estado de carga | `usePrevencionSocket` expulsa al socket de `sala:encargados` y `mapa`; `Escape` cierra Drawer y Modal simultáneamente; `onSuccess` descarta `actualizado`; Drawer omite `actualizadoPorId`; `setCargandoInventario(true)` nunca se invoca | **ABIERTO** | 02/12/2026 21:20 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H77-WEB-04` | Edición fluida de cantidad, renderizado de errores `400` por fila (`recursos.0.cantidad`), filtro de inventario (`esIndividual`), bloqueo en `409` y guarda doble-envío | Validación / Concurrencia / UX | Modal / Formulario | Alta | `ModalEditarEventoPrevencion` abierto con catálogo mixto de recursos (`esIndividual`, `NO_DISPONIBLE`) o conflicto `409` | Borrar dígito en input cantidad o ingresar `2.5`; respuesta `400` con `campo: "recursos.0.cantidad"`; recurso `esIndividual: true`; doble `Enter` rápido | Permite vaciar input y valida enteros con Zod; muestra error bajo la fila `0`; filtra indisponibles y fija `1` en `esIndividual`; bloquea controles ante `409 ESTADO_BLOQUEADO` y evita doble `PATCH` con `useRef` | Input fuerza `1` al borrar y trunca `2.5` a `2`; `recursos.0.cantidad` no se renderiza; activos individuales/no disponibles sin filtro; controles siguen activos tras `409`; `handleSubmit` carece de guarda síncrona | **ABIERTO** | 02/12/2026 21:20 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H77-WEB-05` | Cumplimiento de componentes institucionales (`<Heading>`, `<Button>`, `<InlineNotice>`, `<Chip>`) y humanización de enums (`GEMINI.md` §3) | Estándar UI / Calidad | Componentes Prevención | Media | Inspección estática y renderizado de `EventoPrevencionDrawer`, `EventosPrevencionTabla`, `EventosPrevencionFiltros` y `ModalEditarEventoPrevencion` | Revisión de etiquetas JSX, variantes de botón, badges de estado/prioridad y textos mostrados en UI | Uso exclusivo de `<Heading>`, `<Button variant="teal">`, `<InlineNotice>`, `<Chip>` y formateo legible vía `estadoUtils.ts` sin enums crudos | Drawer usa `<button>`/`<h3>` nativos y enums (`ALTA`, `DESPACHADA`, `EN_PREVENCION`); Tabla usa `secondary` + inline teal y `<span>`; Modal muestra `evento.estado` crudo y alerta custom | **ABIERTO** | 02/12/2026 21:20 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H77-WEB-06` | Evidencia visual del manual `H77` (`GEMINI.md` §7), eliminación de warning `act(...)` y cobertura Vitest para fecha, recursos, `400` y RBAC | Documentación / Pruebas | Manual / Suites Vitest | Media | Revisión de `docs/manuals/H77-editar-evento-prevencion.md` y ejecución de `npx vitest run` | `ls docs/manuals/assets/H77-editar-evento-prevencion`; ejecución de `EventosPrevencionView.test.tsx` y `ModalEditarEventoPrevencion.test.tsx` | Manual con capturas PNG reales, referencia `EN_EJECUCION`/HU-33, `0` warnings `act(...)` y pruebas cubriendo `fechaEstimadaFin`, recursos, `400` y RBAC | Carpeta `docs/manuals/assets/H77-editar-evento-prevencion` inexistente y manual cita `EN_CURSO`; warning `act(...)` en `EventosPrevencionView.test.tsx`; faltan pruebas de fecha, recursos, `400` y RBAC en vista | **ABIERTO** | 02/12/2026 21:20 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `CP-H77-WEB-01` | Despliegue del botón `'Editar Preventivo'` en `EventoPrevencionDrawer` cuando `puedeEditar` es verdadero y el estado es activo (CA-1) | Funcional | Componente / Drawer | Crítica | Usuario con permiso `prevencion:eventos:crear` abre el detalle de evento activo | `evento.estado = 'EN_CURSO'`, `puedeEditar = true`, `onEditarEvento = vi.fn()` | Se renderiza el botón `'Editar Preventivo'` con ícono `Pencil` y al pulsar invoca `onEditarEvento(evento)` | Botón `'Editar Preventivo'` renderizado y callback disparado correctamente en `EventoPrevencionDrawer.test.tsx` (`34ms`) | **APROBADO** | 02/12/2026 21:20 | (Pendiente) | feat(prevencion): implementar edicion de eventos de prevencion activos y mejoras de vista (HU-77) |
| `CP-H77-WEB-02` | Ocultamiento de la acción `'Editar Preventivo'` en `EventoPrevencionDrawer` cuando el evento está `COMPLETADA` o `CANCELADA` (CA-1, CA-3) | Regla de Negocio | Componente / Drawer | Crítica | Usuario con `puedeEditar = true` inspecciona un evento finalizado o cancelado | `evento.estado = 'COMPLETADA'` y `evento.estado = 'CANCELADA'` | El botón `'Editar Preventivo'` no se renderiza en el DOM del panel lateral | Botón ausente del DOM en ambos estados terminales (`32ms`) | **APROBADO** | 02/12/2026 21:20 | (Pendiente) | feat(prevencion): implementar edicion de eventos de prevencion activos y mejoras de vista (HU-77) |
| `CP-H77-WEB-03` | Habilitación y deshabilitación del botón `'Editar'` en `EventosPrevencionTabla` sin propagar selección de fila (CA-1, CA-3) | Funcional / UX | Componente / Tabla | Alta | Tabla renderizada con eventos activos y cerrados para usuario con `puedeEditar = true` | Fila 1 `EN_CURSO`, Fila 2 `COMPLETADA`, clic en botón `Editar PREV-2026-0001` | Botón activo en evento en curso, `disabled` en `COMPLETADA`, clic dispara `onEditarEvento` sin disparar `onSeleccionarEvento` | Comportamiento de tabla y aislamiento de propagación verificados en `EventosPrevencionTabla.test.tsx` (`54ms`) | **APROBADO** | 02/12/2026 21:20 | (Pendiente) | feat(prevencion): implementar edicion de eventos de prevencion activos y mejoras de vista (HU-77) |
| `CP-H77-WEB-04` | Precarga inicial de nombre, prioridad, descripción, fecha estimada y recursos asignados al abrir `ModalEditarEventoPrevencion` (CA-2) | Funcional | Componente / Modal | Crítica | Modal abierto sobre evento `PREV-2026-0001` con catálogo de bodega disponible | `nombre`, `descripcion`, `fechaEstimadaFin: '2026-11-26T20:00:00.000Z'`, `recursos: [{ recursoId: 'rec-1', cantidadAsignada: 10 }]` | Los inputs muestran los valores vigentes del evento y se solicita el catálogo `getRecursos` | Valores precargados correctamente y llamada a `getRecursos` confirmada (`116ms`) | **APROBADO** | 02/12/2026 21:20 | (Pendiente) | feat(prevencion): implementar edicion de eventos de prevencion activos y mejoras de vista (HU-77) |
| `CP-H77-WEB-05` | Bloqueo de envío en cliente mediante Zod cuando no se ha modificado ningún campo (CA-2) | Validación | Modal / Schema Zod | Alta | Modal abierto con datos iniciales sin cambios del usuario | Clic directo en `"Guardar Cambios"` con payload `{}` | `editarEventoPrevencionSchema` rechaza con mensaje `"Debe modificar al menos un campo antes de guardar los cambios."` sin invocar al servicio | Mensaje de error desplegado y `editarEventoPrevencion` no invocado (`152ms`) | **APROBADO** | 02/12/2026 21:20 | (Pendiente) | feat(prevencion): implementar edicion de eventos de prevencion activos y mejoras de vista (HU-77) |
| `CP-H77-WEB-06` | Validación cliente Zod ante descripción de tareas inferior a 5 caracteres (CA-2) | Validación | Modal / Schema Zod | Alta | Modal abierto sobre evento activo | `descripcion: 'abc'` y clic en `"Guardar Cambios"` | Se muestra error inline `"La descripción de tareas debe tener al menos 5 caracteres."` y se aborta el envío | Validación inline desplegada y servicio no llamado (`53ms`) | **APROBADO** | 02/12/2026 21:20 | (Pendiente) | feat(prevencion): implementar edicion de eventos de prevencion activos y mejoras de vista (HU-77) |
| `CP-H77-WEB-07` | Envío parcial con solo los campos modificados, toast de confirmación y cierre del modal en `200 OK` (CA-2) | Integración UI | Modal / Service | Crítica | Modal abierto; `editarEventoPrevencion` resuelve con objeto actualizado | Modificar `prioridad: 'CRITICA'` y `descripcion`, sin alterar `nombre` ni `recursos` | Envía únicamente `{ prioridad, descripcion }`, dispara `showToast`, invoca `onSuccess(actualizado)` y ejecuta `onClose()` | Payload parcial exacto enviado con `userId` y callbacks de éxito ejecutados (`51ms`) | **APROBADO** | 02/12/2026 21:20 | (Pendiente) | feat(prevencion): implementar edicion de eventos de prevencion activos y mejoras de vista (HU-77) |
| `CP-H77-WEB-08` | Retención del modal abierto con alerta visible cuando la API responde `409 Conflict` por estado bloqueado (CA-3) | Manejo de Errores | Modal / UI | Crítica | Evento modificado concurrentemente a `COMPLETADA` en servidor | Rechazo `PrevencionServiceError` con `statusCode: 409`, `tipoConflicto: 'ESTADO_BLOQUEADO'` | El modal muestra el mensaje `"No se puede editar un evento de prevención en estado COMPLETADA."` y no ejecuta `onClose` | Mensaje desplegado en `role="alert"` y `onClose` no invocado (`53ms`) | **APROBADO** | 02/12/2026 21:20 | (Pendiente) | feat(prevencion): implementar edicion de eventos de prevencion activos y mejoras de vista (HU-77) |
| `CP-H77-WEB-09` | Consumo de `PATCH /api/eventos-atp/prevencion/{id}` en capa DAL y clasificación de errores `409` y `403` (CA-3, CA-5) | Pruebas Unitarias | Service DAL | Crítica | Mock de `apiClient.PATCH` y cookie JWT en `prevencionService.test.ts` | Respuestas simuladas `200 OK`, `409` estado, `409` stock insuficiente y `403 Forbidden` | Retorna DTO en `200`, clasifica `ESTADO_BLOQUEADO` / `STOCK_INSUFICIENTE` en `409` y lanza `PrevencionServiceError` `403` | `4/4` pruebas unitarias de `editarEventoPrevencion` aprobadas (`16/16` en el archivo) | **APROBADO** | 02/12/2026 21:20 | (Pendiente) | feat(prevencion): implementar edicion de eventos de prevencion activos y mejoras de vista (HU-77) |
| `CP-H77-WEB-10` | Suscripción al evento WebSocket `prevencion:actualizada` en `usePrevencionSocket` y actualización de estado reactivo | Tiempo Real | Hook / Socket.io | Alta | Hook `usePrevencionSocket` montado con `onEventoActualizado` | Emisión simulada `'prevencion:actualizada'` con payload `PREV-2026-0001` | Invoca `onEventoActualizado(mockEvento)` y actualiza `ultimoEvento` a `"Prevención actualizada: PREV-2026-0001"` | Evento procesado y callback ejecutado correctamente en `usePrevencionSocket.test.ts` (`3ms`) | **APROBADO** | 02/12/2026 21:20 | (Pendiente) | feat(prevencion): implementar edicion de eventos de prevencion activos y mejoras de vista (HU-77) |
| `CP-H77-WEB-11` | Prueba HTTP en vivo `PATCH /api/eventos-atp/prevencion/{id}` (`200 OK`) actualizando descripción, prioridad, fecha y recursos con auditoría (CA-2, CA-4) | Integración API / cURL | Backend / DB | Crítica | `sgrai-api` activo en `http://localhost:3001` con token JWT de `encargado@valdivia.cl` | `PATCH .../91d99083-b0a4-4a23-a269-1df58dd60dbb` con `descripcion`, `prioridad: "CRITICA"`, `fechaEstimadaFin: "2026-12-10T18:00:00.000Z"` y `recursos` (`10` Sacos de Arena) | API responde `200 OK` devolviendo recursos actualizados, `actualizadoPorId` del Encargado y `actualizadoEn` actualizado | `200 OK` verificado en vivo (`actualizadoPorId: "00000000-0000-4000-8000-000000000003"`, `actualizadoEn: "2026-12-03T00:16:51.753Z"`); fixture restaurado tras prueba | **APROBADO** | 02/12/2026 21:20 | (Pendiente) | feat(prevencion): implementar edicion de eventos de prevencion activos y mejoras de vista (HU-77) |
| `CP-H77-WEB-12` | Prueba HTTP en vivo `409 Conflict` ante evento `COMPLETADA`, `CANCELADA` y sobregiro de stock en bodega (CA-3) | Integración API / cURL | Backend / Negocio | Crítica | Eventos sembrados `PREV-2026-9003` (`COMPLETADA`), `PREV-2026-9004` (`CANCELADA`) y stock limitado en bodega | `PATCH` sobre `...9003`, `...9004` y `cantidad: 99999` en `e1000000-...-0001` | API rechaza todos los escenarios con `409 Conflict` indicando el estado bloqueado o stock insuficiente | `409 Conflict` verificado en vivo en los 3 escenarios sin alterar registros en BD | **APROBADO** | 02/12/2026 21:20 | (Pendiente) | feat(prevencion): implementar edicion de eventos de prevencion activos y mejoras de vista (HU-77) |
| `CP-H77-WEB-13` | Prueba HTTP en vivo de seguridad RBAC (`401` sin JWT, `403` Call Center / Supervisor) y validaciones `400` / `404` (CA-5) | Seguridad / Contrato / cURL | Backend / Auth | Crítica | Tokens JWT de `callcenter@valdivia.cl`, `supervisor@valdivia.cl` y `encargado@valdivia.cl` | `PATCH` sin `Authorization`, con tokens sin `prevencion:eventos:crear`, ID no UUID, JSON inválido, `{}` vacío, `nombre: "ab"`, `recursos.0.cantidad: 0` y UUID inexistente | Respuestas HTTP `401 Unauthorized`, `403 Forbidden`, `400 Bad Request` y `404 Not Found` conformes al contrato | Códigos `401`, `403`, `400` (con detalle por campo) y `404` verificados en vivo vía cURL | **APROBADO** | 02/12/2026 21:20 | (Pendiente) | feat(prevencion): implementar edicion de eventos de prevencion activos y mejoras de vista (HU-77) |
| `CP-H77-WEB-14` | Verificación de análisis estático (`lint`), tipos (`tsc`), tipografía local (`next/font/local`), build productivo y regresión global Vitest | Calidad / Build / CI | Proyecto Completo | Crítica | Rama `feature/H77-editar-evento-prevencion` | `npm run lint`, `npx tsc --noEmit`, `grep -rn "next/font/google" src`, `npm run build`, `npm test -- --run` | Código de salida `0` en todos los pipelines sin regresiones ni importaciones de Google Fonts | `lint` (`Exit 0`), `tsc` (`Exit 0`), sin `next/font/google`, `next build --webpack` (`49` rutas, `Exit 0`) y `138/138` archivos (`952/952` pruebas pass) | **APROBADO** | 02/12/2026 21:20 | (Pendiente) | fix(build): cargar Noto Sans localmente con next/font/local para evitar fallo en build Docker CI |

---

## 4. Bloque TSV

````tsv
ID Caso	Título del Caso de Prueba	Tipo de Prueba	Nivel	Prioridad	Precondición	Datos de Prueba (Payload / Headers / Query)	Resultado Esperado	Resultado Obtenido	Estado	Fecha / Hora Ejecución	Fecha / Hora Re-Test	Solución / Commit
BUG-H77-WEB-01	Sincronización de rama con origin/develop, alineación de estado canónico EN_EJECUCION y contrato de recursos en PATCH /api/eventos-atp/prevencion/{id}	Integración / Contrato	Rama / API / UI	Crítica	Rama feature/H77-editar-evento-prevencion comparada con origin/develop y BD PostgreSQL vía localhost:3001	git merge-tree origin/develop HEAD; GET /api/eventos-atp/prevencion?estado=EN_CURSO y ?estado=EN_EJECUCION; revisión de EditarEventoPrevencionInputSchema en develop	0 conflictos de merge, uso homogéneo de EN_EJECUCION devolviendo PREV-2026-9001 en filtro y badge legible "En Ejecución", y contrato PATCH alineado con develop	Conflicto en src/types/api-generated.d.ts (Exit 1); PREV-2026-9001 llega como EN_EJECUCION pero UI/filtro usan EN_CURSO (0 resultados en filtro y badge crudo); develop removió recursos de PATCH	ABIERTO	02/12/2026 21:20	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H77-WEB-02	Control RBAC Fail-Closed frente a AuthContext (auth.cargando), condicionamiento de autoLoad y remoción de cabecera obsoleta x-user-id (CA-5)	Seguridad / RBAC / Contrato	Vista / Service DAL	Alta	Usuario autenticado vía cookie JWT o sin permisos de lectura/edición; contrato OpenAPI con header?: never	Navegación a EventosPrevencionView con auth.cargando = true o sin permiso; llamada editarEventoPrevencion sin Bearer JWT enviando x-user-id	Bloqueo Fail-Closed hasta resolver AuthContext, sin ejecutar GET/socket sin permiso y envío exclusivo de Authorization: Bearer sin x-user-id	EventosPrevencionView omite auth.cargando exponiendo Administrador General transitoriamente y ejecuta autoLoad: true sin permisos; prevencionService.ts envía x-user-id rechazado con 401 sin Bearer	ABIERTO	02/12/2026 21:20	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H77-WEB-03	Preservación de salas WebSocket compartidas, manejo de tecla Escape Modal/Drawer, sincronización post-edición y visibilidad de actualizadoPorId (CA-4)	Tiempo Real / Ciclo de Vida	Hook / UI / Drawer	Alta	KanbanBoard y EventosPrevencionView compartiendo getSocket(); ModalEditarEventoPrevencion abierto sobre EventoPrevencionDrawer	Cambio de pestaña prevencion -> kanban; pulsación de Escape durante edición o isSubmitting; revisión de sección trazabilidad en Drawer	Conteo de referencias evita salir/leave en socket compartido; Escape cierra solo el modal; Drawer actualiza con actualizado y muestra actualizadoPorId; cargandoInventario activa estado de carga	usePrevencionSocket expulsa al socket de sala:encargados y mapa; Escape cierra Drawer y Modal simultáneamente; onSuccess descarta actualizado; Drawer omite actualizadoPorId; setCargandoInventario(true) nunca se invoca	ABIERTO	02/12/2026 21:20	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H77-WEB-04	Edición fluida de cantidad, renderizado de errores 400 por fila (recursos.0.cantidad), filtro de inventario (esIndividual), bloqueo en 409 y guarda doble-envío	Validación / Concurrencia / UX	Modal / Formulario	Alta	ModalEditarEventoPrevencion abierto con catálogo mixto de recursos (esIndividual, NO_DISPONIBLE) o conflicto 409	Borrar dígito en input cantidad o ingresar 2.5; respuesta 400 con campo: "recursos.0.cantidad"; recurso esIndividual: true; doble Enter rápido	Permite vaciar input y valida enteros con Zod; muestra error bajo la fila 0; filtra indisponibles y fija 1 en esIndividual; bloquea controles ante 409 ESTADO_BLOQUEADO y evita doble PATCH con useRef	Input fuerza 1 al borrar y trunca 2.5 a 2; recursos.0.cantidad no se renderiza; activos individuales/no disponibles sin filtro; controles siguen activos tras 409; handleSubmit carece de guarda síncrona	ABIERTO	02/12/2026 21:20	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H77-WEB-05	Cumplimiento de componentes institucionales (Heading, Button, InlineNotice, Chip) y humanización de enums (GEMINI.md §3)	Estándar UI / Calidad	Componentes Prevención	Media	Inspección estática y renderizado de EventoPrevencionDrawer, EventosPrevencionTabla, EventosPrevencionFiltros y ModalEditarEventoPrevencion	Revisión de etiquetas JSX, variantes de botón, badges de estado/prioridad y textos mostrados en UI	Uso exclusivo de Heading, Button variant="teal", InlineNotice, Chip y formateo legible vía estadoUtils.ts sin enums crudos	Drawer usa button/h3 nativos y enums (ALTA, DESPACHADA, EN_PREVENCION); Tabla usa secondary + inline teal y span; Modal muestra evento.estado crudo y alerta custom	ABIERTO	02/12/2026 21:20	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H77-WEB-06	Evidencia visual del manual H77 (GEMINI.md §7), eliminación de warning act(...) y cobertura Vitest para fecha, recursos, 400 y RBAC	Documentación / Pruebas	Manual / Suites Vitest	Media	Revisión de docs/manuals/H77-editar-evento-prevencion.md y ejecución de npx vitest run	ls docs/manuals/assets/H77-editar-evento-prevencion; ejecución de EventosPrevencionView.test.tsx y ModalEditarEventoPrevencion.test.tsx	Manual con capturas PNG reales, referencia EN_EJECUCION/HU-33, 0 warnings act(...) y pruebas cubriendo fechaEstimadaFin, recursos, 400 y RBAC	Carpeta docs/manuals/assets/H77-editar-evento-prevencion inexistente y manual cita EN_CURSO; warning act(...) en EventosPrevencionView.test.tsx; faltan pruebas de fecha, recursos, 400 y RBAC en vista	ABIERTO	02/12/2026 21:20	(Pendiente)	Pendiente (Rechazado en Code Review)
CP-H77-WEB-01	Despliegue del botón 'Editar Preventivo' en EventoPrevencionDrawer cuando puedeEditar es verdadero y el estado es activo (CA-1)	Funcional	Componente / Drawer	Crítica	Usuario con permiso prevencion:eventos:crear abre el detalle de evento activo	evento.estado = 'EN_CURSO', puedeEditar = true, onEditarEvento = vi.fn()	Se renderiza el botón 'Editar Preventivo' con ícono Pencil y al pulsar invoca onEditarEvento(evento)	Botón 'Editar Preventivo' renderizado y callback disparado correctamente en EventoPrevencionDrawer.test.tsx (34ms)	APROBADO	02/12/2026 21:20	(Pendiente)	feat(prevencion): implementar edicion de eventos de prevencion activos y mejoras de vista (HU-77)
CP-H77-WEB-02	Ocultamiento de la acción 'Editar Preventivo' en EventoPrevencionDrawer cuando el evento está COMPLETADA o CANCELADA (CA-1, CA-3)	Regla de Negocio	Componente / Drawer	Crítica	Usuario con puedeEditar = true inspecciona un evento finalizado o cancelado	evento.estado = 'COMPLETADA' y evento.estado = 'CANCELADA'	El botón 'Editar Preventivo' no se renderiza en el DOM del panel lateral	Botón ausente del DOM en ambos estados terminales (32ms)	APROBADO	02/12/2026 21:20	(Pendiente)	feat(prevencion): implementar edicion de eventos de prevencion activos y mejoras de vista (HU-77)
CP-H77-WEB-03	Habilitación y deshabilitación del botón 'Editar' en EventosPrevencionTabla sin propagar selección de fila (CA-1, CA-3)	Funcional / UX	Componente / Tabla	Alta	Tabla renderizada con eventos activos y cerrados para usuario con puedeEditar = true	Fila 1 EN_CURSO, Fila 2 COMPLETADA, clic en botón Editar PREV-2026-0001	Botón activo en evento en curso, disabled en COMPLETADA, clic dispara onEditarEvento sin disparar onSeleccionarEvento	Comportamiento de tabla y aislamiento de propagación verificados en EventosPrevencionTabla.test.tsx (54ms)	APROBADO	02/12/2026 21:20	(Pendiente)	feat(prevencion): implementar edicion de eventos de prevencion activos y mejoras de vista (HU-77)
CP-H77-WEB-04	Precarga inicial de nombre, prioridad, descripción, fecha estimada y recursos asignados al abrir ModalEditarEventoPrevencion (CA-2)	Funcional	Componente / Modal	Crítica	Modal abierto sobre evento PREV-2026-0001 con catálogo de bodega disponible	nombre, descripcion, fechaEstimadaFin: '2026-11-26T20:00:00.000Z', recursos: [{ recursoId: 'rec-1', cantidadAsignada: 10 }]	Los inputs muestran los valores vigentes del evento y se solicita el catálogo getRecursos	Valores precargados correctamente y llamada a getRecursos confirmada (116ms)	APROBADO	02/12/2026 21:20	(Pendiente)	feat(prevencion): implementar edicion de eventos de prevencion activos y mejoras de vista (HU-77)
CP-H77-WEB-05	Bloqueo de envío en cliente mediante Zod cuando no se ha modificado ningún campo (CA-2)	Validación	Modal / Schema Zod	Alta	Modal abierto con datos iniciales sin cambios del usuario	Clic directo en "Guardar Cambios" con payload {}	editarEventoPrevencionSchema rechaza con mensaje "Debe modificar al menos un campo antes de guardar los cambios." sin invocar al servicio	Mensaje de error desplegado y editarEventoPrevencion no invocado (152ms)	APROBADO	02/12/2026 21:20	(Pendiente)	feat(prevencion): implementar edicion de eventos de prevencion activos y mejoras de vista (HU-77)
CP-H77-WEB-06	Validación cliente Zod ante descripción de tareas inferior a 5 caracteres (CA-2)	Validación	Modal / Schema Zod	Alta	Modal abierto sobre evento activo	descripcion: 'abc' y clic en "Guardar Cambios"	Se muestra error inline "La descripción de tareas debe tener al menos 5 caracteres." y se aborta el envío	Validación inline desplegada y servicio no llamado (53ms)	APROBADO	02/12/2026 21:20	(Pendiente)	feat(prevencion): implementar edicion de eventos de prevencion activos y mejoras de vista (HU-77)
CP-H77-WEB-07	Envío parcial con solo los campos modificados, toast de confirmación y cierre del modal en 200 OK (CA-2)	Integración UI	Modal / Service	Crítica	Modal abierto; editarEventoPrevencion resuelve con objeto actualizado	Modificar prioridad: 'CRITICA' y descripcion, sin alterar nombre ni recursos	Envía únicamente { prioridad, descripcion }, dispara showToast, invoca onSuccess(actualizado) y ejecuta onClose()	Payload parcial exacto enviado con userId y callbacks de éxito ejecutados (51ms)	APROBADO	02/12/2026 21:20	(Pendiente)	feat(prevencion): implementar edicion de eventos de prevencion activos y mejoras de vista (HU-77)
CP-H77-WEB-08	Retención del modal abierto con alerta visible cuando la API responde 409 Conflict por estado bloqueado (CA-3)	Manejo de Errores	Modal / UI	Crítica	Evento modificado concurrentemente a COMPLETADA en servidor	Rechazo PrevencionServiceError con statusCode: 409, tipoConflicto: 'ESTADO_BLOQUEADO'	El modal muestra el mensaje "No se puede editar un evento de prevención en estado COMPLETADA." y no ejecuta onClose	Mensaje desplegado en role="alert" y onClose no invocado (53ms)	APROBADO	02/12/2026 21:20	(Pendiente)	feat(prevencion): implementar edicion de eventos de prevencion activos y mejoras de vista (HU-77)
CP-H77-WEB-09	Consumo de PATCH /api/eventos-atp/prevencion/{id} en capa DAL y clasificación de errores 409 y 403 (CA-3, CA-5)	Pruebas Unitarias	Service DAL	Crítica	Mock de apiClient.PATCH y cookie JWT en prevencionService.test.ts	Respuestas simuladas 200 OK, 409 estado, 409 stock insuficiente y 403 Forbidden	Retorna DTO en 200, clasifica ESTADO_BLOQUEADO / STOCK_INSUFICIENTE en 409 y lanza PrevencionServiceError 403	4/4 pruebas unitarias de editarEventoPrevencion aprobadas (16/16 en el archivo)	APROBADO	02/12/2026 21:20	(Pendiente)	feat(prevencion): implementar edicion de eventos de prevencion activos y mejoras de vista (HU-77)
CP-H77-WEB-10	Suscripción al evento WebSocket prevencion:actualizada en usePrevencionSocket y actualización de estado reactivo	Tiempo Real	Hook / Socket.io	Alta	Hook usePrevencionSocket montado con onEventoActualizado	Emisión simulada 'prevencion:actualizada' con payload PREV-2026-0001	Invoca onEventoActualizado(mockEvento) y actualiza ultimoEvento a "Prevención actualizada: PREV-2026-0001"	Evento procesado y callback ejecutado correctamente en usePrevencionSocket.test.ts (3ms)	APROBADO	02/12/2026 21:20	(Pendiente)	feat(prevencion): implementar edicion de eventos de prevencion activos y mejoras de vista (HU-77)
CP-H77-WEB-11	Prueba HTTP en vivo PATCH /api/eventos-atp/prevencion/{id} (200 OK) actualizando descripción, prioridad, fecha y recursos con auditoría (CA-2, CA-4)	Integración API / cURL	Backend / DB	Crítica	sgrai-api activo en http://localhost:3001 con token JWT de encargado@valdivia.cl	PATCH .../91d99083-b0a4-4a23-a269-1df58dd60dbb con descripcion, prioridad: "CRITICA", fechaEstimadaFin: "2026-12-10T18:00:00.000Z" y recursos (10 Sacos de Arena)	API responde 200 OK devolviendo recursos actualizados, actualizadoPorId del Encargado y actualizadoEn actualizado	200 OK verificado en vivo (actualizadoPorId: "00000000-0000-4000-8000-000000000003", actualizadoEn: "2026-12-03T00:16:51.753Z"); fixture restaurado tras prueba	APROBADO	02/12/2026 21:20	(Pendiente)	feat(prevencion): implementar edicion de eventos de prevencion activos y mejoras de vista (HU-77)
CP-H77-WEB-12	Prueba HTTP en vivo 409 Conflict ante evento COMPLETADA, CANCELADA y sobregiro de stock en bodega (CA-3)	Integración API / cURL	Backend / Negocio	Crítica	Eventos sembrados PREV-2026-9003 (COMPLETADA), PREV-2026-9004 (CANCELADA) y stock limitado en bodega	PATCH sobre ...9003, ...9004 y cantidad: 99999 en e1000000-...-0001	API rechaza todos los escenarios con 409 Conflict indicando el estado bloqueado o stock insuficiente	409 Conflict verificado en vivo en los 3 escenarios sin alterar registros en BD	APROBADO	02/12/2026 21:20	(Pendiente)	feat(prevencion): implementar edicion de eventos de prevencion activos y mejoras de vista (HU-77)
CP-H77-WEB-13	Prueba HTTP en vivo de seguridad RBAC (401 sin JWT, 403 Call Center / Supervisor) y validaciones 400 / 404 (CA-5)	Seguridad / Contrato / cURL	Backend / Auth	Crítica	Tokens JWT de callcenter@valdivia.cl, supervisor@valdivia.cl y encargado@valdivia.cl	PATCH sin Authorization, con tokens sin prevencion:eventos:crear, ID no UUID, JSON inválido, {} vacío, nombre: "ab", recursos.0.cantidad: 0 y UUID inexistente	Respuestas HTTP 401 Unauthorized, 403 Forbidden, 400 Bad Request y 404 Not Found conformes al contrato	Códigos 401, 403, 400 (con detalle por campo) y 404 verificados en vivo vía cURL	APROBADO	02/12/2026 21:20	(Pendiente)	feat(prevencion): implementar edicion de eventos de prevencion activos y mejoras de vista (HU-77)
CP-H77-WEB-14	Verificación de análisis estático (lint), tipos (tsc), tipografía local (next/font/local), build productivo y regresión global Vitest	Calidad / Build / CI	Proyecto Completo	Crítica	Rama feature/H77-editar-evento-prevencion	npm run lint, npx tsc --noEmit, grep -rn "next/font/google" src, npm run build, npm test -- --run	Código de salida 0 en todos los pipelines sin regresiones ni importaciones de Google Fonts	lint (Exit 0), tsc (Exit 0), sin next/font/google, next build --webpack (49 rutas, Exit 0) y 138/138 archivos (952/952 pruebas pass)	APROBADO	02/12/2026 21:20	(Pendiente)	fix(build): cargar Noto Sans localmente con next/font/local para evitar fallo en build Docker CI
````

---

## 5. Guía de Ejecución Paso a Paso y Evidencias Técnicas Replicables

### 5.1. Pruebas Automatizadas del Módulo y Regresión (Vitest)

#### Ejecución de las 8 suites vinculadas a Prevención (HU-30 / HU-76 / HU-77)
```bash
npx vitest run \
  src/components/mando/prevencion/__tests__/ModalEditarEventoPrevencion.test.tsx \
  src/components/mando/prevencion/__tests__/EventoPrevencionDrawer.test.tsx \
  src/components/mando/prevencion/__tests__/EventosPrevencionTabla.test.tsx \
  src/components/mando/prevencion/__tests__/EventosPrevencionView.test.tsx \
  src/components/mando/prevencion/__tests__/EventosPrevencionFiltros.test.tsx \
  src/services/__tests__/prevencionService.test.ts \
  src/hooks/__tests__/usePrevencionSocket.test.ts \
  src/hooks/__tests__/useEventosPrevencion.test.ts \
  --reporter=verbose
```

**Evidencia real obtenida:**
```text
 ✓ src/hooks/__tests__/usePrevencionSocket.test.ts (4 tests) 26ms
 ✓ src/services/__tests__/prevencionService.test.ts (16 tests) 11ms
 ✓ src/hooks/__tests__/useEventosPrevencion.test.ts (5 tests) 297ms
 ✓ src/components/mando/prevencion/__tests__/EventosPrevencionFiltros.test.tsx (5 tests) 278ms
 ✓ src/components/mando/prevencion/__tests__/EventosPrevencionTabla.test.tsx (5 tests) 300ms
 ✓ src/components/mando/prevencion/__tests__/EventoPrevencionDrawer.test.tsx (7 tests) 336ms
 ✓ src/components/mando/prevencion/__tests__/EventosPrevencionView.test.tsx (3 tests) 346ms
 ✓ src/components/mando/prevencion/__tests__/ModalEditarEventoPrevencion.test.tsx (5 tests) 427ms

 Test Files  8 passed (8)
      Tests  50 passed (50)
   Duration  2.13s
```

*Observación en `stderr` durante `EventosPrevencionView.test.tsx > debe renderizar AccesoDenegadoState si el usuario no tiene permisos`:*
```text
An update to EventosPrevencionView inside a test was not wrapped in act(...).
```

#### Ejecución filtrada por patrón con `npm test -- -t "..."`
```bash
npm test -- -t "ModalEditarEventoPrevencion"
```

**Evidencia real obtenida:**
```text
 Test Files  1 passed | 137 skipped (138)
      Tests  5 passed | 947 skipped (952)
   Duration  23.41s
```

#### Suite completa del repositorio (`sgrai-web`)
```bash
npm test -- --run
```

**Evidencia real obtenida:**
```text
 Test Files  138 passed (138)
      Tests  952 passed (952)
   Duration  27.65s
```

### 5.2. Análisis Estático, Tipado, Compilación e Integración Git

```bash
npm run lint
npx tsc --noEmit
grep -rn "next/font/google" src || echo "OK: sin Google Fonts"
npm run build
git merge-tree --write-tree origin/develop HEAD
```

**Evidencia real obtenida:**
```text
npm run lint                 # Exit code 0
npx tsc --noEmit             # Exit code 0
grep -rn "next/font/google"  # OK: sin Google Fonts
npm run build                # ✓ Compiled successfully in 13.5s; Finished TypeScript in 7.4s; Generating static pages (49/49) (Exit code 0)
git merge-tree ...           # CONFLICTO (contenido): Conflicto de fusión en src/types/api-generated.d.ts (Exit code 1)
```

### 5.3. Pruebas de Contrato HTTP/JSON en Vivo con cURL (`http://localhost:3001`)

#### Obtención de tokens JWT institucionales
```bash
ENC_TOKEN=$(curl -s -X POST "http://localhost:3001/api/seguridad/login" \
  -H "Content-Type: application/json" \
  -d '{"identificador":"encargado@valdivia.cl","password":"Valdivia2026!"}' \
  | node -e "const d=JSON.parse(require('fs').readFileSync(0,'utf8')); console.log(d.data?.token || d.token || '');")

CALL_TOKEN=$(curl -s -X POST "http://localhost:3001/api/seguridad/login" \
  -H "Content-Type: application/json" \
  -d '{"identificador":"callcenter@valdivia.cl","password":"Valdivia2026!"}' \
  | node -e "const d=JSON.parse(require('fs').readFileSync(0,'utf8')); console.log(d.data?.token || d.token || '');")

SUP_TOKEN=$(curl -s -X POST "http://localhost:3001/api/seguridad/login" \
  -H "Content-Type: application/json" \
  -d '{"identificador":"supervisor@valdivia.cl","password":"Valdivia2026!"}' \
  | node -e "const d=JSON.parse(require('fs').readFileSync(0,'utf8')); console.log(d.data?.token || d.token || '');")
```

#### Escenario A: Divergencia de estado `EN_CURSO` vs `EN_EJECUCION` (`BUG-H77-WEB-01`)
```bash
curl -s -H "Authorization: Bearer $ENC_TOKEN" "http://localhost:3001/api/eventos-atp/prevencion?estado=EN_CURSO"
curl -i -s -H "Authorization: Bearer $ENC_TOKEN" "http://localhost:3001/api/eventos-atp/prevencion?estado=EN_EJECUCION"
```

**Respuestas reales obtenidas:**
```http
HTTP/1.1 200 OK
{"message":"Eventos de prevención obtenidos exitosamente.","data":[],"meta":{"total":0,"page":1,"limit":20,"totalPages":0,"hasNext":false,"hasPrev":false}}
```
```http
HTTP/1.1 400 Bad Request
{"message":"Parámetros de consulta inválidos para listar eventos de prevención.","errors":[{"campo":"estado","mensaje":"Invalid option: expected one of \"PLANIFICADA\"|\"EN_CURSO\"|\"COMPLETADA\"|\"CANCELADA\""}]}
```
*(Pese a que `GET /api/eventos-atp/prevencion?limit=20` retorna `PREV-2026-9001` con `"estado": "EN_EJECUCION"`.)*

#### Escenario B: Actualización exitosa `200 OK` con auditoría (`CP-H77-WEB-11`)
```bash
curl -i -s -X PATCH "http://localhost:3001/api/eventos-atp/prevencion/91d99083-b0a4-4a23-a269-1df58dd60dbb" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ENC_TOKEN" \
  -d '{"descripcion":"Despeje urgente de rejillas y monitoreo de caudal ante frente meteorológico.","prioridad":"CRITICA","fechaEstimadaFin":"2026-12-10T18:00:00.000Z","recursos":[{"recursoId":"f4150000-0000-4000-8000-000000000009","cantidad":10}]}'
```

**Respuesta real obtenida:**
```http
HTTP/1.1 200 OK
content-type: application/json

{"message":"Evento de prevención actualizado exitosamente.","data":{"id":"91d99083-b0a4-4a23-a269-1df58dd60dbb","codigo":"PREV-2026-0001","nombre":"Limpieza y monitoreo de sumideros en Angachilla","descripcion":"Despeje urgente de rejillas y monitoreo de caudal ante frente meteorológico.","sector":"Humedal Angachilla","direccionTexto":"Av. Simpson con Los Robles","prioridad":"CRITICA","estado":"PLANIFICADA","latitud":-39.8456,"longitud":-73.2389,"puntoCritico":null,"delegacion":{"id":"30000000-0000-4000-8000-000000000001","codigo":"DEL_NORTE","nombre":"Delegación Municipal Norte"},"mision":{"id":"17dbae23-d6c7-45c1-8850-d37cfd9ee7f6","codigo":"MIS-2026-0006","titulo":"Limpieza y monitoreo de sumideros en Angachilla","estado":"COMPLETADA","tipoMision":"PREVENCION"},"patrulla":{"id":"f1000000-0000-4000-8000-000000000002","nombre":"Patrulla Rápida Centro-Sur","estado":"EN_VERIFICACION"},"recursos":[{"recursoId":"f4150000-0000-4000-8000-000000000009","nombre":"Sacos de Arena H41","cantidadAsignada":10}],"fechaEstimadaFin":"2026-12-10T18:00:00.000Z","creadoPorId":"00000000-0000-4000-8000-000000000003","actualizadoPorId":"00000000-0000-4000-8000-000000000003","creadoEn":"2026-10-05T06:45:50.867Z","actualizadoEn":"2026-12-03T00:16:51.753Z"}}
```

#### Escenario C: Bloqueos `409 Conflict` (`COMPLETADA`, `CANCELADA` y stock insuficiente) (`CP-H77-WEB-12`)
```bash
curl -i -s -X PATCH "http://localhost:3001/api/eventos-atp/prevencion/81000000-0000-4000-8000-000000000003" \
  -H "Content-Type: application/json" -H "Authorization: Bearer $ENC_TOKEN" \
  -d '{"descripcion":"Intento editar completada"}'

curl -i -s -X PATCH "http://localhost:3001/api/eventos-atp/prevencion/81000000-0000-4000-8000-000000000004" \
  -H "Content-Type: application/json" -H "Authorization: Bearer $ENC_TOKEN" \
  -d '{"descripcion":"Intento editar cancelada"}'

curl -i -s -X PATCH "http://localhost:3001/api/eventos-atp/prevencion/91d99083-b0a4-4a23-a269-1df58dd60dbb" \
  -H "Content-Type: application/json" -H "Authorization: Bearer $ENC_TOKEN" \
  -d '{"recursos":[{"recursoId":"e1000000-0000-4000-8000-000000000001","cantidad":99999}]}'
```

**Respuestas reales obtenidas:**
```http
HTTP/1.1 409 Conflict
{"message":"No es posible editar el evento de prevención en estado COMPLETADA."}
```
```http
HTTP/1.1 409 Conflict
{"message":"No es posible editar el evento de prevención en estado CANCELADA."}
```
```http
HTTP/1.1 409 Conflict
{"message":"Stock insuficiente para el recurso \"Motobomba Caudal 4\"\". Incremento solicitado: 99999, Disponible: 2."}
```

#### Escenario D: Seguridad RBAC (`401` / `403`) y validaciones `400` / `404` (`CP-H77-WEB-13`)
```bash
# 401 sin Bearer (solo x-user-id)
curl -i -s -X PATCH "http://localhost:3001/api/eventos-atp/prevencion/81000000-0000-4000-8000-000000000002" \
  -H "Content-Type: application/json" \
  -H "x-user-id: 00000000-0000-4000-8000-000000000003" \
  -d '{"descripcion":"Intento sin bearer"}'

# 403 Call Center y Supervisor
curl -i -s -X PATCH "http://localhost:3001/api/eventos-atp/prevencion/81000000-0000-4000-8000-000000000002" \
  -H "Content-Type: application/json" -H "Authorization: Bearer $CALL_TOKEN" \
  -d '{"descripcion":"Intento Call Center"}'

curl -i -s -X PATCH "http://localhost:3001/api/eventos-atp/prevencion/81000000-0000-4000-8000-000000000002" \
  -H "Content-Type: application/json" -H "Authorization: Bearer $SUP_TOKEN" \
  -d '{"descripcion":"Intento Supervisor"}'

# 400 errores anidados recursos.0.cantidad
curl -i -s -X PATCH "http://localhost:3001/api/eventos-atp/prevencion/91d99083-b0a4-4a23-a269-1df58dd60dbb" \
  -H "Content-Type: application/json" -H "Authorization: Bearer $ENC_TOKEN" \
  -d '{"recursos":[{"recursoId":"e1000000-0000-4000-8000-000000000001","cantidad":0}]}'

# 404 UUID inexistente
curl -i -s -X PATCH "http://localhost:3001/api/eventos-atp/prevencion/81000000-0000-4000-8000-999999999999" \
  -H "Content-Type: application/json" -H "Authorization: Bearer $ENC_TOKEN" \
  -d '{"descripcion":"Evento no existente"}'
```

**Respuestas reales obtenidas:**
```http
HTTP/1.1 401 Unauthorized
{"message":"Se requiere cabecera de autenticación Authorization: Bearer <token>."}
```
```http
HTTP/1.1 403 Forbidden
{"message":"Acceso denegado. Se requiere el perfil de Administrador o permisos de gestión de roles para acceder."}
```
```http
HTTP/1.1 400 Bad Request
{"message":"Datos de entrada inválidos para editar el evento de prevención.","errors":[{"campo":"recursos.0.cantidad","mensaje":"La cantidad asignada debe ser mayor a 0"}]}
```
```http
HTTP/1.1 404 Not Found
{"message":"El evento de prevención indicado no fue encontrado."}
```

---

## 6. Matriz de Trazabilidad de Criterios de Aceptación

| Criterio de Aceptación (CA) | Descripción | Casos y Defectos Asociados | Estado QA |
|---|---|---|:---:|
| **CA-1** | En el detalle del evento de prevención, debe existir la opción `'Editar Preventivo'`. | `CP-H77-WEB-01`, `CP-H77-WEB-02`, `CP-H77-WEB-03`, `BUG-H77-WEB-05` | **PARCIAL (Observaciones UI)** |
| **CA-2** | El modal debe permitir modificar: descripción de tareas, fecha estimada de finalización y recursos materiales vinculados. | `CP-H77-WEB-04`, `CP-H77-WEB-05`, `CP-H77-WEB-06`, `CP-H77-WEB-07`, `CP-H77-WEB-11`, `BUG-H77-WEB-01`, `BUG-H77-WEB-04`, `BUG-H77-WEB-06` | **NO CUMPLIDO (Defectos Abiertos)** |
| **CA-3** | La acción debe estar bloqueada con `409 Conflict` si el evento se encuentra en estado `COMPLETADA` o `CANCELADA`. | `CP-H77-WEB-02`, `CP-H77-WEB-03`, `CP-H77-WEB-08`, `CP-H77-WEB-09`, `CP-H77-WEB-12`, `BUG-H77-WEB-04` | **PARCIAL (Falta bloqueo reactivo tras 409)** |
| **CA-4** | Cada actualización debe registrar auditoría (`actualizado_en`, `actualizado_por_id`). | `CP-H77-WEB-10`, `CP-H77-WEB-11`, `BUG-H77-WEB-03` | **PARCIAL (Drawer omite `actualizadoPorId` y `onSuccess`)** |
| **CA-5** | El endpoint `PATCH /api/eventos-atp/prevencion/{id}` debe requerir permiso `prevencion:eventos:crear`. | `CP-H77-WEB-09`, `CP-H77-WEB-13`, `BUG-H77-WEB-02` | **PARCIAL (Brecha RBAC cliente / `x-user-id`)** |
