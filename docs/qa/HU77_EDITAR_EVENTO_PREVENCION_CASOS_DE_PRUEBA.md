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
> * `fix(prevencion): corregir observaciones QA BUG-H77-WEB-01 a 06 e integrar develop (HU-77)`  
> * `docs(qa): documentar casos de prueba`  
> * `Merge pull request #57 from sgrai-uach/feature/h33-asignar-recursos-prevencion`  
> * `feat(prevencion): implementar edicion de eventos de prevencion activos y mejoras de vista (HU-77)`  
> * `chore(types): aislar tipos OpenAPI de prevencion H77 sobre base H76 para build limpio`  
> * `Merge remote-tracking branch 'origin/develop' into feature/H77-editar-evento-prevencion`  
> * `fix(build): cargar Noto Sans localmente con next/font/local para evitar fallo en build Docker CI`  
>  
> **Fecha de Auditoría Inicial:** `02/12/2026 21:20`  
> **Fecha de Re-Test (Ciclo 2):** `05/12/2026 21:05`  
> **Estado de Certificación QA:** `CAMBIOS SOLICITADOS (1 DEFECTO CRÍTICO ABIERTO / 5 DEFECTOS CORREGIDOS)`

---

## 1. Resumen Ejecutivo de Auditoría Técnica

El presente informe consolida los resultados de la **Auditoría Inicial (`02/12/2026`)** y del **Ciclo 2 de Re-Test (`05/12/2026`)** aplicados sobre la rama `feature/H77-editar-evento-prevencion` en `sgrai-web`, tras la incorporación del commit `fix(prevencion): corregir observaciones QA BUG-H77-WEB-01 a 06 e integrar develop (HU-77)` y la integración con `develop` (HU-33 / HU-60).

Durante el Re-Test se inspeccionaron los archivos actualizados, se verificó la integración sin conflictos contra `origin/develop` (`git merge-tree` exitoso), se ejecutaron los pipelines de calidad (`lint`, `tsc`, comprobación de `next/font/local`, `npm run build`), se ejecutó la suite completa de Vitest (`170/170` archivos, `1292/1292` pruebas aprobadas sin advertencias `act(...)`) y se ejecutaron pruebas HTTP/JSON en vivo contra la instancia sincronizada de `sgrai-api` (`http://localhost:3001`):

* **Cinco (5) defectos de Ciclo 1 quedaron verificados como `CORREGIDO`:**
  * `BUG-H77-WEB-02` (Alta): Control RBAC *Fail-Closed* en `EventosPrevencionView` mediante `useEstadoSesionEventoAtp`, `usePuedeLeerPrevencion` y `usePuedeEditarPrevencion`, condicionamiento de `autoLoad` y `getCatalogos` al permiso de lectura, eliminación de la cabecera `x-user-id` y preservación del mensaje `403 Forbidden` del backend.
  * `BUG-H77-WEB-03` (Alta): Conteo de referencias de salas WebSocket compartidas (`suscribirSalasSocket`), escucha de `onPrevencionActualizada` en `KanbanBoard`, aislamiento de tecla `Escape` mediante `hayModalAbierto`, actualización inmediata del Drawer desde `onSuccess(actualizado)`, exhibición del campo de auditoría `actualizadoPorId` (`Última Edición Por`) e inicialización reactiva de `cargandoInventario`.
  * `BUG-H77-WEB-04` (Alta): Captura numérica fluida mediante cadena validada con `/^\d+$/`, renderizado de errores `400` anidados por fila (`recursos.<idx>.*`), filtrado de recursos en estado `NO_DISPONIBLE` / `EN_MANTENCION` y bloqueo en `1` para activos `esIndividual`, deshabilitación de controles ante `COMPLETADA` / `CANCELADA` / `409 ESTADO_BLOQUEADO` y guarda síncrona anti doble-envío mediante `submittingRef`.
  * `BUG-H77-WEB-05` (Media): Adopción de `<Heading>`, `<Button>` (incluyendo `variant="teal"` en tabla y `variant="ghost"` en filtros/drawer), `<InlineNotice variant="error">`, `<Chip>` y humanización mediante `estadoUtils.ts` en Drawer, Tabla y Modal. Permanece únicamente una observación menor no bloqueante en `EventosPrevencionFiltros.tsx` (línea `211`), donde el chip de filtro activo solo humaniza `EN_EJECUCION` y expone `PLANIFICADA`, `COMPLETADA` y `CANCELADA` sin delegar a `formatearEstado(estado)`.
  * `BUG-H77-WEB-06` (Media): Incorporación de 3 capturas reales en `docs/manuals/assets/H77-editar-evento-prevencion/` integradas en `docs/manuals/H77-editar-evento-prevencion.md` (con enlace cruzado a HU-33 y estado `EN_EJECUCION`; observación menor por viñeta duplicada en líneas `60-61`), eliminación del warning `act(...)` en `EventosPrevencionView.test.tsx` (`7/7` pass) y ampliación de `ModalEditarEventoPrevencion.test.tsx` a `7/7` pruebas.

* **Un (1) defecto crítico permanece `ABIERTO` (`BUG-H77-WEB-01`), generando fallo en `CP-H77-WEB-11` (`FALLIDO`):**
  * Aunque se resolvió satisfactoriamente el conflicto de fusión con `origin/develop` (`Exit 0`), se regeneró `src/types/api-generated.d.ts` y se alineó de punta a punta el estado canónico `EN_EJECUCION` (`PREV-2026-9001` devuelto correctamente en `200 OK`), **persiste una ruptura contractual entre `sgrai-web` y `sgrai-api` respecto al campo `recursos`**:
  * El esquema OpenAPI regenerado en `src/types/api-generated.d.ts` (líneas `7434-7457`) y la implementación vigente de `sgrai-api` admiten en `PATCH /api/eventos-atp/prevencion/{id}` únicamente `nombre`, `descripcion`, `prioridad` y `fechaEstimadaFin` (sin `recursos`). Sin embargo, `ModalEditarEventoPrevencion.tsx` (líneas `97-103`, `310-324`, `528-625`), `editarEventoPrevencionSchema` (`src/lib/validations/eventoPrevencionSchema.ts`) y `prevencionService.ts` (línea `406`) continúan ofreciendo el editor de recursos y enviando `recursos` mediante spread condicional `...(payload.recursos !== undefined ? { recursos: payload.recursos } : {})` —patrón que omite la verificación de propiedades excedentes en TypeScript, permitiendo que `tsc --noEmit` compile sin errores—.
  * En la prueba viva de Re-Test (`05/12/2026`), al modificar únicamente recursos mediante `PATCH`, la API responde **`400 Bad Request`** (*"Debe proporcionar al menos un campo para actualizar (nombre, descripcion, prioridad o fechaEstimadaFin)."*); y al combinar `recursos` con otro campo válido, la API responde `200 OK` devolviendo **`"recursos": []`** (descartando silenciosamente la asignación de materiales).

| Métrica de Calidad | Auditoría Inicial (`02/12/2026`) | Re-Test Ciclo 2 (`05/12/2026`) | Meta de Integración |
|---|:---:|:---:|---|
| **Total de Ítems en Matriz** | **20** (`6` Defectos + `14` Casos) | **20** (`6` Defectos + `14` Casos) | **20 / 20** |
| **Ítems Validados (`APROBADO` + `CORREGIDO`)** | **14 / 20 (`70.0%`)** (`14` Aprobados, `0` Corregidos) | **18 / 20 (`90.0%`)** (`13` Aprobados, `5` Corregidos) | **100%** |
| **Defectos Abiertos / Casos Fallidos** | **6** `ABIERTO` (`1` Crítico, `3` Altos, `2` Medios) | **2** (`1` Defecto Crítico `ABIERTO` + `1` Caso `FALLIDO`) | **0** |
| **Análisis Estático (`npm run lint`)** | `0` errores en rama (`Exit 0`) | `0` errores, `3` warnings preexistentes en `useIncidentesKanban.test.ts` (`Exit 0`) | `0` errores |
| **Chequeo de Tipos (`npx tsc --noEmit`)** | `0` errores (`Exit 0`) | `0` errores (`Exit 0`; brecha oculta por spread en `prevencionService.ts:406`) | `0` errores reales |
| **Compilación (`npm run build`)** | `49` rutas, `next/font/local`, `Exit 0` | `51` rutas estáticas/dinámicas, `next/font/local`, `Exit 0` (`6.1s` compile) | Exitosa (`Exit 0`) |
| **Suites Módulo Prevención (Vitest)** | `8/8` archivos, `50/50` pruebas (1 warning `act`) | `8/8` archivos, **`73/73` pruebas** (`3.52s`, `0` warnings `act`) | `100%` pass (`0` warnings) |
| **Suite Global del Repositorio (Vitest)** | `138/138` archivos, `952/952` pruebas (`27.65s`) | `170/170` archivos, **`1292/1292` pruebas** (`34.78s`) | `100%` pass |
| **Integración con `origin/develop` (`git merge-tree`)** | Fallida (`Exit 1`, conflicto en `api-generated.d.ts`) | **Exitosa (`Exit 0`, `0` conflictos)** | `0` conflictos (`Exit 0`) |

---

## 2. Registro Técnico de Defectos Detectados

| ID Defecto | Título y Descripción Resumida | Severidad | Archivo(s) Afectado(s) | Estado | Fecha Hallazgo | Fecha Re-Test | Solución / Commit |
|---|---|:---:|:---:|:---:|:---:|:---:|---|
| `BUG-H77-WEB-01` | Desincronización contractual de `recursos` en `PATCH /api/eventos-atp/prevencion/{id}` (integración Git y estado `EN_EJECUCION` resueltos, pero persiste rechazo `400` / descarte `[]` de `recursos` oculto por spread en DAL) | **Crítica** | `src/types/api-generated.d.ts`, `src/types/evento-prevencion.ts`, `src/lib/validations/eventoPrevencionSchema.ts`, `src/components/mando/prevencion/ModalEditarEventoPrevencion.tsx`, `src/services/prevencionService.ts` | **ABIERTO** | 02/12/2026 21:20 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H77-WEB-02` | Exposición RBAC transitoria en `EventosPrevencionView` al omitir `AuthContext`/`cargandoPermisos`, `autoLoad` sin permiso y cabecera `x-user-id` fuera de OpenAPI | **Alta** | `src/components/mando/prevencion/EventosPrevencionView.tsx`, `src/hooks/usePuedeEditarPrevencion.ts`, `src/hooks/usePermisoEventoAtp.ts`, `src/services/prevencionService.ts` | **CORREGIDO** | 02/12/2026 21:20 | 05/12/2026 21:05 | fix(prevencion): corregir observaciones QA BUG-H77-WEB-01 a 06 e integrar develop (HU-77) |
| `BUG-H77-WEB-03` | Expulsión de salas WebSocket compartidas al desmontar, colisión de tecla `Escape`, desincronización del Drawer, `cargandoInventario` inactivo y falta de `actualizadoPorId` | **Alta** | `src/hooks/usePrevencionSocket.ts`, `src/components/mando/KanbanBoard.tsx`, `src/components/mando/prevencion/EventosPrevencionView.tsx`, `EventoPrevencionDrawer.tsx`, `ModalEditarEventoPrevencion.tsx` | **CORREGIDO** | 02/12/2026 21:20 | 05/12/2026 21:05 | fix(prevencion): corregir observaciones QA BUG-H77-WEB-01 a 06 e integrar develop (HU-77) |
| `BUG-H77-WEB-04` | Input numérico de cantidad fuerza `1` al borrar, omisión de errores `400` por fila (`recursos.0.cantidad`), inventario sin filtrar (`esIndividual`), sin bloqueo en `409` ni guarda doble-envío | **Alta** | `src/components/mando/prevencion/ModalEditarEventoPrevencion.tsx`, `src/lib/validations/eventoPrevencionSchema.ts` | **CORREGIDO** | 02/12/2026 21:20 | 05/12/2026 21:05 | fix(prevencion): corregir observaciones QA BUG-H77-WEB-01 a 06 e integrar develop (HU-77) |
| `BUG-H77-WEB-05` | Infracciones de UI institucional (`GEMINI.md` §3): `<button>` y `<h3>` nativos, estilos inline sobre `Button`, falta de `<InlineNotice>`/`<Chip>` y enums crudos | **Media** | `src/components/mando/prevencion/EventoPrevencionDrawer.tsx`, `EventosPrevencionTabla.tsx`, `EventosPrevencionFiltros.tsx`, `ModalEditarEventoPrevencion.tsx` | **CORREGIDO** | 02/12/2026 21:20 | 05/12/2026 21:05 | fix(prevencion): corregir observaciones QA BUG-H77-WEB-01 a 06 e integrar develop (HU-77) |
| `BUG-H77-WEB-06` | Manual `H77` sin capturas de pantalla PNG ni alineación a `EN_EJECUCION`/HU-33 (`GEMINI.md` §7), warning `act(...)` y brechas de cobertura Vitest | **Media** | `docs/manuals/H77-editar-evento-prevencion.md`, `docs/manuals/assets/H77-editar-evento-prevencion/`, `src/components/mando/prevencion/__tests__/ModalEditarEventoPrevencion.test.tsx`, `EventosPrevencionView.test.tsx` | **CORREGIDO** | 02/12/2026 21:20 | 05/12/2026 21:05 | fix(prevencion): corregir observaciones QA BUG-H77-WEB-01 a 06 e integrar develop (HU-77) |

### 2.1. `BUG-H77-WEB-01` (Crítica — **ABIERTO** en Re-Test) — Ruptura contractual de `recursos` entre `sgrai-web` y `PATCH /api/eventos-atp/prevencion/{id}`
* **Estado en Re-Test (`05/12/2026`):** Parcialmente resuelto (`origin/develop` y `EN_EJECUCION` alineados; persiste bloqueo contractual de `recursos`).
  * **Aspectos verificados como resueltos:** `git merge-tree --write-tree origin/develop HEAD` concluye sin conflictos (`Exit 0`), `src/types/api-generated.d.ts` fue regenerado y el estado canónico `EN_EJECUCION` quedó unificado en tipos, filtros, `estadoUtils.ts`, suites Vitest y consulta viva (`GET ?estado=EN_EJECUCION` retorna `200 OK` con `PREV-2026-9001`).
  * **Falla crítica persistente:** En `src/types/api-generated.d.ts` (líneas `7434-7457`), el `requestBody` de `PATCH /api/eventos-atp/prevencion/{id}` declara exclusivamente `nombre`, `descripcion`, `prioridad` y `fechaEstimadaFin`, omitiendo `recursos`. No obstante, `EditarEventoPrevencionPayload` (`src/types/evento-prevencion.ts:208`), `editarEventoPrevencionSchema` (`src/lib/validations/eventoPrevencionSchema.ts`), `ModalEditarEventoPrevencion.tsx` (líneas `97-103`, `310-324`, `528-625`) y `editarEventoPrevencion` en `src/services/prevencionService.ts` (línea `406`) continúan permitiendo editar materiales y enviando `recursos` mediante spread condicional `...(payload.recursos !== undefined ? { recursos: payload.recursos } : {})`. Dicho spread desactiva el *excess property checking* de TypeScript, impidiendo detectar el desfase durante `npx tsc --noEmit`.
  * **Evidencia en ejecución real contra `http://localhost:3001`:**
    1. Editar únicamente recursos (`{"recursos":[{"recursoId":"f4150000-0000-4000-8000-000000000009","cantidad":10}]}`) retorna **`400 Bad Request`**: `"Debe proporcionar al menos un campo para actualizar (nombre, descripcion, prioridad o fechaEstimadaFin)."`
    2. Editar `descripcion` junto con `recursos` retorna `200 OK` actualizando la descripción y auditoría, pero el backend ignora la clave y devuelve `"recursos": []`, provocando pérdida silenciosa de cambios frente al operador.
* **Remediación requerida:** Definir junto a backend/PO una de las dos salidas contractuales consistentes: (a) alinear el modal con OpenAPI/HU-33 removiendo la edición directa de `recursos` de `ModalEditarEventoPrevencion`, `editarEventoPrevencionSchema` y `prevencionService.ts:406`, mostrando aviso hacia la gestión de recursos por misión; o (b) reincorporar `recursos` en `PATCH /api/eventos-atp/prevencion/{id}` en `sgrai-api`, regenerar `src/types/api-generated.d.ts` y validar en vivo su persistencia y control de stock.

### 2.2. `BUG-H77-WEB-02` (Alta — **CORREGIDO** en Re-Test) — Control RBAC *Fail-Closed*, condicionamiento de `autoLoad` y remoción de `x-user-id`
* **Verificación en Re-Test (`05/12/2026`):** `EventosPrevencionView.tsx` utiliza `useEstadoSesionEventoAtp`, `usePuedeLeerPrevencion` y `usePuedeEditarPrevencion` (`src/hooks/usePermisoEventoAtp.ts` y `usePuedeEditarPrevencion.ts`), manteniendo política *Fail-Closed* mientras `auth?.cargando`, `session?.cargandoPermisos` o `!isMounted` permanezcan activos. `autoLoad` y `getCatalogos()` solo se ejecutan cuando `!cargandoSesion && puedeLeer`. En `src/services/prevencionService.ts` (`editarEventoPrevencion`, líneas `393-514`) se removió la cabecera `x-user-id` y se preserva `errorData?.message` ante `403`. Cubierto en `EventosPrevencionView.test.tsx` (`7/7` pass) y verificado en vivo contra `localhost:3001` (`401` sin Bearer; `403` con mensaje `"Acceso denegado. Se requiere el permiso 'prevencion:eventos:crear'."`).

### 2.3. `BUG-H77-WEB-03` (Alta — **CORREGIDO** en Re-Test) — WebSocket compartido, aislamiento de `Escape`, Drawer post-edición y `actualizadoPorId`
* **Verificación en Re-Test (`05/12/2026`):** `usePrevencionSocket.ts` delega la suscripción en `suscribirSalasSocket` (`@/lib/socket/roomManager`) con conteo de referencias validado en `usePrevencionSocket.test.ts` (`7/7` pass). `KanbanBoard.tsx` procesa `onPrevencionActualizada` sincronizando la colección en tiempo real. `EventoPrevencionDrawer.tsx` recibe `hayModalAbierto={Boolean(eventoAEditar)}` evitando el cierre simultáneo por `Escape`, exhibe `"Última Edición Por"` con `evento.actualizadoPorId || '—'`, `EventosPrevencionView.tsx` actualiza `setEventoSeleccionado(actualizado)` directamente desde `onSuccess`, y `ModalEditarEventoPrevencion.tsx` inicializa `cargandoInventario` con `Boolean(isOpen)`.

### 2.4. `BUG-H77-WEB-04` (Alta — **CORREGIDO** en Re-Test) — Captura numérica, errores `400` por fila, filtro de inventario, bloqueo `409` y anti doble-envío
* **Verificación en Re-Test (`05/12/2026`):** `ModalEditarEventoPrevencion.tsx` almacena `cantidad` como cadena validada por `ENTERO_POSITIVO_REGEX` (`/^\d+$/`), renderiza `fieldErrors['recursos.${idx}.cantidad']` y `fieldErrors['recursos.${idx}.recursoId']` bajo cada fila, filtra inventario `NO_DISPONIBLE` y `EN_MANTENCION` fijando cantidad `'1'` cuando `esIndividual` es `true`, activa `bloqueadoPorEstado` en `COMPLETADA`/`CANCELADA` o `409 ESTADO_BLOQUEADO` deshabilitando inputs y botón de guardado, y protege `handleSubmit` con `submittingRef.current`. Cubierto con `7/7` pruebas en `ModalEditarEventoPrevencion.test.tsx`. *(Nota: la verificación real en vivo de `400 recursos.0.cantidad` y `409 STOCK_INSUFICIENTE` queda sujeta a la definición contractual de `BUG-H77-WEB-01`.)*

### 2.5. `BUG-H77-WEB-05` (Media — **CORREGIDO** en Re-Test con observación menor no bloqueante) — Estándar visual institucional (`GEMINI.md` §3)
* **Verificación en Re-Test (`05/12/2026`):** `EventoPrevencionDrawer.tsx` migró a `<Button variant="ghost">`, `<Heading>`, `<Chip>` y humanizadores (`formatearEstado`, `formatearPrioridad`, `formatearTipoMision`, `formatearTipologia`). `EventosPrevencionTabla.tsx` utiliza `<Chip>` y `<Button variant="teal">` sin overrides inline. `ModalEditarEventoPrevencion.tsx` emplea `<InlineNotice variant="error">` y `formatearEstado(evento.estado)`. `EventosPrevencionFiltros.tsx` adoptó `<Button variant="ghost">` y `"En Ejecución"` para `EN_EJECUCION`.
* **Observación menor no bloqueante:** En `src/components/mando/prevencion/EventosPrevencionFiltros.tsx` (línea `211`), el chip de filtro activo evalúa `{estado === 'EN_EJECUCION' ? 'En Ejecución' : estado}`, mostrando aún literales crudos para `PLANIFICADA`, `COMPLETADA` y `CANCELADA`; se recomienda reemplazar dicha expresión por `{formatearEstado(estado)}` en el próximo commit de corrección.

### 2.6. `BUG-H77-WEB-06` (Media — **CORREGIDO** en Re-Test) — Manual de usuario `GEMINI.md` §7, warning `act(...)` y cobertura Vitest
* **Verificación en Re-Test (`05/12/2026`):** Se creó el directorio `docs/manuals/assets/H77-editar-evento-prevencion/` con las 3 capturas verificadas (`01-tabla-eventos-prevencion.png` `1024x510`, `02-drawer-editar-preventivo.jpg` `1024x512`, `03-modal-editar-preventivo.jpg` `1024x513`), incrustadas en `docs/manuals/H77-editar-evento-prevencion.md` junto a la referencia `EN_EJECUCION` y enlace cruzado a HU-33 *(observación menor tipográfica: viñeta duplicada en líneas `60-61` del manual; el alcance de recursos deberá actualizarse según resolución de `BUG-H77-WEB-01`)*. Asimismo, `EventosPrevencionView.test.tsx` amplió a `7/7` pruebas con `0` warnings `act(...)` y `ModalEditarEventoPrevencion.test.tsx` amplió a `7/7` pruebas cubriendo fechas, edición libre de recursos, duplicados, errores anidados `400`, bloqueo `409` y anti doble-envío.

---

## 3. Matriz Consolidada de Casos de Prueba (13 Columnas)

| ID Caso | Título del Caso de Prueba | Tipo de Prueba | Nivel | Prioridad | Precondición | Datos de Prueba (Payload / Headers / Query) | Resultado Esperado | Resultado Obtenido | Estado | Fecha / Hora Ejecución | Fecha / Hora Re-Test | Solución / Commit |
|---|---|---|---|---|---|---|---|---|:---:|:---:|:---:|---|
| `BUG-H77-WEB-01` | Sincronización de rama con `origin/develop`, alineación de estado canónico `EN_EJECUCION` y contrato de `recursos` en `PATCH /api/eventos-atp/prevencion/{id}` | Integración / Contrato | Rama / API / UI | Crítica | Rama `feature/H77-editar-evento-prevencion` comparada con `origin/develop` y BD PostgreSQL vía `localhost:3001` | `git merge-tree origin/develop HEAD`; `GET /api/eventos-atp/prevencion?estado=EN_EJECUCION`; `PATCH .../91d99083-...` con `{"recursos":[{"recursoId":"f4150000-...-0009","cantidad":10}]}` | `0` conflictos de merge, uso homogéneo de `EN_EJECUCION` (`PREV-2026-9001` y badge `"En Ejecución"`), y contrato `PATCH` consistente entre modal, DAL, `api-generated.d.ts` y API | `[Ciclo 2 05/12/2026]`: Merge limpio (`Exit 0`) y `EN_EJECUCION` alineado (`200 OK` con `PREV-2026-9001`). **Persiste falla contractual:** `api-generated.d.ts` y `sgrai-api` no admiten `recursos` en `PATCH`, pero `prevencionService.ts:406` y el modal aún lo envían; `PATCH` solo-recursos falla con `400 Bad Request` y combinado retorna `"recursos": []` | **ABIERTO** | 02/12/2026 21:20 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H77-WEB-02` | Control RBAC *Fail-Closed* frente a `AuthContext` (`auth.cargando`), condicionamiento de `autoLoad` y remoción de cabecera obsoleta `x-user-id` (CA-5) | Seguridad / RBAC / Contrato | Vista / Service DAL | Alta | Usuario autenticado vía cookie JWT o sin permisos de lectura/edición; contrato OpenAPI con `header?: never` | Navegación a `EventosPrevencionView` con `auth.cargando = true` o sin permiso; `PATCH` sin Bearer enviando `x-user-id`; prueba unitaria RBAC | Bloqueo *Fail-Closed* hasta resolver `AuthContext`, sin ejecutar `GET`/socket sin permiso y envío exclusivo de `Authorization: Bearer` sin `x-user-id` | `[Ciclo 2 05/12/2026]`: `EventosPrevencionView` aplica *Fail-Closed* con `useEstadoSesionEventoAtp` y condiciona `autoLoad` a `!cargandoSesion && puedeLeer`; `prevencionService` removió `x-user-id` (`7/7` en `EventosPrevencionView.test.tsx`; `401`/`403` en vivo) | **CORREGIDO** | 02/12/2026 21:20 | 05/12/2026 21:05 | fix(prevencion): corregir observaciones QA BUG-H77-WEB-01 a 06 e integrar develop (HU-77) |
| `BUG-H77-WEB-03` | Preservación de salas WebSocket compartidas, manejo de tecla `Escape` Modal/Drawer, sincronización post-edición y visibilidad de `actualizadoPorId` (CA-4) | Tiempo Real / Ciclo de Vida | Hook / UI / Drawer | Alta | `KanbanBoard` y `EventosPrevencionView` compartiendo `getSocket()`; `ModalEditarEventoPrevencion` abierto sobre `EventoPrevencionDrawer` | Desmontaje secundario en `usePrevencionSocket.test.ts`; `hayModalAbierto` con `Escape`; `onSuccess(actualizado)` y campo `Última Edición Por` en Drawer | Conteo de referencias evita `salir`/`leave` en socket compartido; `Escape` cierra solo el modal; Drawer actualiza con `actualizado` y muestra `actualizadoPorId`; `cargandoInventario` inicia en `true` al abrir | `[Ciclo 2 05/12/2026]`: `suscribirSalasSocket` y `onPrevencionActualizada` en `KanbanBoard` verificados (`7/7` en `usePrevencionSocket.test.ts`); guarda `hayModalAbierto`, `actualizadoPorId` en Drawer, `setEventoSeleccionado(actualizado)` y `cargandoInventario` confirmados | **CORREGIDO** | 02/12/2026 21:20 | 05/12/2026 21:05 | fix(prevencion): corregir observaciones QA BUG-H77-WEB-01 a 06 e integrar develop (HU-77) |
| `BUG-H77-WEB-04` | Edición fluida de cantidad, renderizado de errores `400` por fila (`recursos.0.cantidad`), filtro de inventario (`esIndividual`), bloqueo en `409` y guarda doble-envío | Validación / Concurrencia / UX | Modal / Formulario | Alta | `ModalEditarEventoPrevencion` abierto con catálogo mixto (`esIndividual`, `NO_DISPONIBLE`, `EN_MANTENCION`) o conflicto `409` | Vaciado de input cantidad; errores `fieldErrors['recursos.0.cantidad']`; bloqueo de `esIndividual` en `1`; rechazo `409 ESTADO_BLOQUEADO` y doble clic/submit rápido | Permite vaciar input validando `/^\d+$/`; muestra error bajo fila `0`; filtra indisponibles y bloquea `esIndividual` en `1`; deshabilita formulario ante `409` y previene doble `PATCH` con `submittingRef` | `[Ciclo 2 05/12/2026]`: Comportamiento implementado y verificado en `ModalEditarEventoPrevencion.test.tsx` (`7/7` pruebas pass); `submittingRef` y `bloqueadoPorEstado` impiden reenvíos tras `409` | **CORREGIDO** | 02/12/2026 21:20 | 05/12/2026 21:05 | fix(prevencion): corregir observaciones QA BUG-H77-WEB-01 a 06 e integrar develop (HU-77) |
| `BUG-H77-WEB-05` | Cumplimiento de componentes institucionales (`<Heading>`, `<Button>`, `<InlineNotice>`, `<Chip>`) y humanización de enums (`GEMINI.md` §3) | Estándar UI / Calidad | Componentes Prevención | Media | Inspección estática y renderizado de `EventoPrevencionDrawer`, `EventosPrevencionTabla`, `EventosPrevencionFiltros` y `ModalEditarEventoPrevencion` | Revisión de etiquetas JSX, variantes de botón, `<InlineNotice>`, `<Chip>` y humanizadores `estadoUtils.ts` | Uso de `<Heading>`, `<Button variant="teal">` / `"ghost"`, `<InlineNotice>`, `<Chip>` y formateo legible sin enums crudos | `[Ciclo 2 05/12/2026]`: Drawer, Tabla y Modal migrados a `<Heading>`, `<Button variant="teal">`, `<InlineNotice>`, `<Chip>` y `estadoUtils.ts` (`11/11` Drawer, `6/6` Tabla). Queda observación menor no bloqueante en `EventosPrevencionFiltros.tsx:211` (chips `PLANIFICADA`/`COMPLETADA`/`CANCELADA`) | **CORREGIDO** | 02/12/2026 21:20 | 05/12/2026 21:05 | fix(prevencion): corregir observaciones QA BUG-H77-WEB-01 a 06 e integrar develop (HU-77) |
| `BUG-H77-WEB-06` | Evidencia visual del manual `H77` (`GEMINI.md` §7), eliminación de warning `act(...)` y cobertura Vitest para fecha, recursos, `400` y RBAC | Documentación / Pruebas | Manual / Suites Vitest | Media | Revisión de `docs/manuals/H77-editar-evento-prevencion.md`, `assets/H77-editar-evento-prevencion/` y ejecución de suites Vitest | `ls -lh docs/manuals/assets/H77-editar-evento-prevencion`; ejecución verbose de `EventosPrevencionView.test.tsx` y `ModalEditarEventoPrevencion.test.tsx` | Manual con capturas reales, referencia `EN_EJECUCION`/HU-33, `0` warnings `act(...)` y pruebas cubriendo `fechaEstimadaFin`, recursos, `400` y RBAC | `[Ciclo 2 05/12/2026]`: 3 capturas verificadas en `assets/H77-editar-evento-prevencion/` incrustadas con `EN_EJECUCION` y enlace HU-33; `0` warnings `act(...)` en `EventosPrevencionView.test.tsx` (`7/7`); `ModalEditarEventoPrevencion.test.tsx` ampliado a `7/7` pass | **CORREGIDO** | 02/12/2026 21:20 | 05/12/2026 21:05 | fix(prevencion): corregir observaciones QA BUG-H77-WEB-01 a 06 e integrar develop (HU-77) |
| `CP-H77-WEB-01` | Despliegue del botón `'Editar Preventivo'` en `EventoPrevencionDrawer` cuando `puedeEditar` es verdadero y el estado es activo (CA-1) | Funcional | Componente / Drawer | Crítica | Usuario con permiso `prevencion:eventos:crear` abre el detalle de evento activo | `evento.estado = 'EN_EJECUCION'`, `puedeEditar = true`, `onEditarEvento = vi.fn()` | Se renderiza el botón `'Editar Preventivo'` con ícono `Pencil` y al pulsar invoca `onEditarEvento(evento)` | `[Ciclo 2 05/12/2026]`: Botón `'Editar Preventivo'` renderizado y callback disparado correctamente con estado `EN_EJECUCION` en `EventoPrevencionDrawer.test.tsx` (`46ms`) | **APROBADO** | 02/12/2026 21:20 | 05/12/2026 21:05 | fix(prevencion): corregir observaciones QA BUG-H77-WEB-01 a 06 e integrar develop (HU-77) |
| `CP-H77-WEB-02` | Ocultamiento de la acción `'Editar Preventivo'` en `EventoPrevencionDrawer` cuando el evento está `COMPLETADA` o `CANCELADA` (CA-1, CA-3) | Regla de Negocio | Componente / Drawer | Crítica | Usuario con `puedeEditar = true` inspecciona un evento finalizado o cancelado | `evento.estado = 'COMPLETADA'` y `evento.estado = 'CANCELADA'` | El botón `'Editar Preventivo'` no se renderiza en el DOM del panel lateral | `[Ciclo 2 05/12/2026]`: Botón ausente del DOM en `COMPLETADA` y `CANCELADA` (`45ms` en `EventoPrevencionDrawer.test.tsx`) | **APROBADO** | 02/12/2026 21:20 | 05/12/2026 21:05 | feat(prevencion): implementar edicion de eventos de prevencion activos y mejoras de vista (HU-77) |
| `CP-H77-WEB-03` | Habilitación y deshabilitación del botón `'Editar'` en `EventosPrevencionTabla` sin propagar selección de fila (CA-1, CA-3) | Funcional / UX | Componente / Tabla | Alta | Tabla renderizada con eventos activos (`EN_EJECUCION`) y cerrados (`COMPLETADA`/`CANCELADA`) para usuario con `puedeEditar = true` | Fila 1 `EN_EJECUCION`, Fila 2 `COMPLETADA`/`CANCELADA`, clic en botón `Editar PREV-2026-0001` | Botón `<Button variant="teal">` activo en evento en ejecución, `disabled` en cerrado, clic dispara `onEditarEvento` sin `onSeleccionarEvento` | `[Ciclo 2 05/12/2026]`: Comportamiento de tabla, variante `teal`, `<Chip>` y aislamiento de propagación verificados en `EventosPrevencionTabla.test.tsx` (`55ms`) | **APROBADO** | 02/12/2026 21:20 | 05/12/2026 21:05 | fix(prevencion): corregir observaciones QA BUG-H77-WEB-01 a 06 e integrar develop (HU-77) |
| `CP-H77-WEB-04` | Precarga inicial de nombre, prioridad, descripción, fecha estimada e inventario filtrado al abrir `ModalEditarEventoPrevencion` (CA-2) | Funcional | Componente / Modal | Crítica | Modal abierto sobre evento `PREV-2026-0001` con catálogo de bodega disponible | `nombre`, `descripcion`, `fechaEstimadaFin: '2026-11-26T20:00:00.000Z'`, inventario mixto (`DISPONIBLE`, `NO_DISPONIBLE`) | Los inputs muestran valores vigentes y estado legible, solicitando `getRecursos` y filtrando no disponibles | `[Ciclo 2 05/12/2026]`: Valores precargados, filtro de indisponibles y estado legible verificados con mocks en `ModalEditarEventoPrevencion.test.tsx` (`212ms`) | **APROBADO** | 02/12/2026 21:20 | 05/12/2026 21:05 | fix(prevencion): corregir observaciones QA BUG-H77-WEB-01 a 06 e integrar develop (HU-77) |
| `CP-H77-WEB-05` | Bloqueo de envío en cliente mediante Zod cuando no se ha modificado ningún campo (CA-2) | Validación | Modal / Schema Zod | Alta | Modal abierto con datos iniciales sin cambios del usuario | Clic directo en `"Guardar Cambios"` sin alterar campos | `editarEventoPrevencionSchema` rechaza con mensaje `"Debe modificar al menos un campo antes de guardar los cambios."` sin invocar al servicio | `[Ciclo 2 05/12/2026]`: Mensaje de error en `<InlineNotice>` desplegado y `editarEventoPrevencion` no invocado (`238ms`) | **APROBADO** | 02/12/2026 21:20 | 05/12/2026 21:05 | feat(prevencion): implementar edicion de eventos de prevencion activos y mejoras de vista (HU-77) |
| `CP-H77-WEB-06` | Validación cliente Zod ante descripción de tareas inferior a 5 caracteres (CA-2) | Validación | Modal / Schema Zod | Alta | Modal abierto sobre evento activo | `descripcion: 'abc'` y clic en `"Guardar Cambios"` | Se muestra error inline `"La descripción de tareas debe tener al menos 5 caracteres."` y se aborta el envío | `[Ciclo 2 05/12/2026]`: Validación inline desplegada y servicio no llamado (`92ms`) | **APROBADO** | 02/12/2026 21:20 | 05/12/2026 21:05 | feat(prevencion): implementar edicion de eventos de prevencion activos y mejoras de vista (HU-77) |
| `CP-H77-WEB-07` | Envío parcial con solo los campos modificados (incluyendo `fechaEstimadaFin` ISO 8601 o `null`), toast de confirmación y cierre del modal en `200 OK` (CA-2) | Integración UI | Modal / Service | Crítica | Modal abierto; `editarEventoPrevencion` resuelve con objeto actualizado | Modificar `fechaEstimadaFin` a ISO 8601 y limpiar a `null` | Envía payload parcial sin cabeceras legacy, dispara `showToast`, invoca `onSuccess(actualizado)` y ejecuta `onClose()` | `[Ciclo 2 05/12/2026]`: Edición y limpieza de `fechaEstimadaFin` (`null` e ISO 8601) verificadas en `ModalEditarEventoPrevencion.test.tsx` (`82ms`) | **APROBADO** | 02/12/2026 21:20 | 05/12/2026 21:05 | fix(prevencion): corregir observaciones QA BUG-H77-WEB-01 a 06 e integrar develop (HU-77) |
| `CP-H77-WEB-08` | Retención del modal abierto, deshabilitación de controles y guarda anti doble-envío cuando la API responde `409 Conflict` por estado bloqueado (CA-3) | Manejo de Errores / Concurrencia | Modal / UI | Crítica | Evento modificado concurrentemente a `COMPLETADA` en servidor | Rechazo `PrevencionServiceError` `409` (`ESTADO_BLOQUEADO`) y doble clic consecutivo | El modal muestra `<InlineNotice>`, bloquea controles e impide llamadas duplicadas sin ejecutar `onClose` | `[Ciclo 2 05/12/2026]`: Alerta visible, bloqueo de inputs/botón y prevención de doble envío verificados en `ModalEditarEventoPrevencion.test.tsx` (`151ms`) | **APROBADO** | 02/12/2026 21:20 | 05/12/2026 21:05 | fix(prevencion): corregir observaciones QA BUG-H77-WEB-01 a 06 e integrar develop (HU-77) |
| `CP-H77-WEB-09` | Consumo de `PATCH /api/eventos-atp/prevencion/{id}` en capa DAL y clasificación de errores `409` y `403` (CA-3, CA-5) | Pruebas Unitarias | Service DAL | Crítica | Mock de `apiClient.PATCH` sin `x-user-id` en `prevencionService.test.ts` | Respuestas simuladas `200 OK`, `409` estado, `409` stock insuficiente y `403 Forbidden` | Retorna DTO en `200`, clasifica conflictos en `409` y lanza `PrevencionServiceError` `403` preservando mensaje del servidor | `[Ciclo 2 05/12/2026]`: `4/4` pruebas unitarias de `editarEventoPrevencion` aprobadas (`21/21` en `prevencionService.test.ts`, `21ms`) | **APROBADO** | 02/12/2026 21:20 | 05/12/2026 21:05 | fix(prevencion): corregir observaciones QA BUG-H77-WEB-01 a 06 e integrar develop (HU-77) |
| `CP-H77-WEB-10` | Suscripción al evento WebSocket `prevencion:actualizada` en `usePrevencionSocket` y conteo de referencias entre salas operativas | Tiempo Real | Hook / Socket.io | Alta | Hook `usePrevencionSocket` montado con `onEventoActualizado` y consumidores simultáneos | Emisión simulada `'prevencion:actualizada'` y desmontaje parcial de consumidor secundario | Invoca `onEventoActualizado` y preserva suscripción activa en salas compartidas mediante `suscribirSalasSocket` | `[Ciclo 2 05/12/2026]`: `7/7` pruebas en `usePrevencionSocket.test.ts` aprobadas (`4ms` en evento H77, `6ms` en conteo de salas) | **APROBADO** | 02/12/2026 21:20 | 05/12/2026 21:05 | fix(prevencion): corregir observaciones QA BUG-H77-WEB-01 a 06 e integrar develop (HU-77) |
| `CP-H77-WEB-11` | Prueba HTTP en vivo `PATCH /api/eventos-atp/prevencion/{id}` (`200 OK`) actualizando descripción, prioridad, fecha y recursos con auditoría (CA-2, CA-4) | Integración API / cURL | Backend / DB | Crítica | `sgrai-api` sincronizado en `http://localhost:3001` con token JWT de `encargado@valdivia.cl` | `PATCH .../91d99083-...` primero con `descripcion`, `prioridad`, `fechaEstimadaFin` + `recursos` (`10` Sacos de Arena), y luego solo `recursos` | API responde `200 OK` actualizando todos los campos enviados incluidos `recursos`, `actualizadoPorId` y `actualizadoEn` | `[Ciclo 2 05/12/2026]`: **FALLO CONTRACTUAL (`BUG-H77-WEB-01`).** Con campos mixtos retorna `200 OK` (`actualizadoEn: "2026-12-06T00:05:30.769Z"`) pero `"recursos": []` ignorando materiales; solo con `recursos` rechaza con **`400 Bad Request`**. Fixture restaurado (`200 OK`) | **FALLIDO** | 02/12/2026 21:20 | 05/12/2026 21:05 | Pendiente (Rechazado en Code Review) |
| `CP-H77-WEB-12` | Prueba HTTP en vivo `409 Conflict` ante evento en estado `COMPLETADA` y `CANCELADA` (CA-3) | Integración API / cURL | Backend / Negocio | Crítica | Eventos sembrados `PREV-2026-9003` (`COMPLETADA`) y `PREV-2026-9004` (`CANCELADA`) en `localhost:3001` | `PATCH` sobre `81000000-...-9003` y `81000000-...-9004` | API rechaza ambos estados terminales con `409 Conflict` indicando el estado bloqueado | `[Ciclo 2 05/12/2026]`: `409 Conflict` verificado en vivo en `COMPLETADA` y `CANCELADA`. *(El sobregiro `cantidad: 99999` devuelve ahora `400 Bad Request` al retirarse `recursos` de `PATCH` en API; ver `BUG-H77-WEB-01`)* | **APROBADO** | 02/12/2026 21:20 | 05/12/2026 21:05 | fix(prevencion): corregir observaciones QA BUG-H77-WEB-01 a 06 e integrar develop (HU-77) |
| `CP-H77-WEB-13` | Prueba HTTP en vivo de seguridad RBAC (`401` sin JWT, `403` Call Center / Supervisor) y validaciones `400` / `404` (CA-5) | Seguridad / Contrato / cURL | Backend / Auth | Crítica | Tokens JWT de `callcenter@valdivia.cl`, `supervisor@valdivia.cl` y `encargado@valdivia.cl` | `PATCH` sin `Authorization` (con `x-user-id`), tokens sin `prevencion:eventos:crear`, `{}` vacío, `nombre: "ab"`, ID no UUID y UUID inexistente | `401 Unauthorized`, `403 Forbidden` citando `'prevencion:eventos:crear'`, `400 Bad Request` y `404 Not Found` | `[Ciclo 2 05/12/2026]`: Códigos `401`, `403` (`"Se requiere el permiso 'prevencion:eventos:crear'."`), `400` y `404` verificados en vivo vía cURL | **APROBADO** | 02/12/2026 21:20 | 05/12/2026 21:05 | fix(prevencion): corregir observaciones QA BUG-H77-WEB-01 a 06 e integrar develop (HU-77) |
| `CP-H77-WEB-14` | Verificación de análisis estático (`lint`), tipos (`tsc`), tipografía local (`next/font/local`), build productivo y regresión global Vitest | Calidad / Build / CI | Proyecto Completo | Crítica | Rama `feature/H77-editar-evento-prevencion` sincronizada con `develop` | `npm run lint`, `npx tsc --noEmit`, `grep -rn "next/font/google" src`, `npm run build`, `npm test -- --run`, `git merge-tree origin/develop HEAD` | Código de salida `0` en todos los pipelines sin regresiones, sin Google Fonts ni conflictos con `develop` | `[Ciclo 2 05/12/2026]`: `lint` (`Exit 0`, `3` warnings preexistentes en Kanban), `tsc` (`Exit 0`), sin Google Fonts, `next build --webpack` (`51` rutas, `Exit 0`), `170/170` archivos (`1292/1292` pass en `34.78s`) y `git merge-tree` (`Exit 0`) | **APROBADO** | 02/12/2026 21:20 | 05/12/2026 21:05 | fix(prevencion): corregir observaciones QA BUG-H77-WEB-01 a 06 e integrar develop (HU-77) |

---

## 4. Bloque TSV

````tsv
ID Caso	Título del Caso de Prueba	Tipo de Prueba	Nivel	Prioridad	Precondición	Datos de Prueba (Payload / Headers / Query)	Resultado Esperado	Resultado Obtenido	Estado	Fecha / Hora Ejecución	Fecha / Hora Re-Test	Solución / Commit
BUG-H77-WEB-01	Sincronización de rama con origin/develop, alineación de estado canónico EN_EJECUCION y contrato de recursos en PATCH /api/eventos-atp/prevencion/{id}	Integración / Contrato	Rama / API / UI	Crítica	Rama feature/H77-editar-evento-prevencion comparada con origin/develop y BD PostgreSQL vía localhost:3001	git merge-tree origin/develop HEAD; GET /api/eventos-atp/prevencion?estado=EN_EJECUCION; PATCH .../91d99083-... con {"recursos":[{"recursoId":"f4150000-...-0009","cantidad":10}]}	0 conflictos de merge, uso homogéneo de EN_EJECUCION (PREV-2026-9001 y badge "En Ejecución"), y contrato PATCH consistente entre modal, DAL, api-generated.d.ts y API	[Ciclo 2 05/12/2026]: Merge limpio (Exit 0) y EN_EJECUCION alineado (200 OK con PREV-2026-9001). Persiste falla contractual: api-generated.d.ts y sgrai-api no admiten recursos en PATCH, pero prevencionService.ts:406 y el modal aún lo envían; PATCH solo-recursos falla con 400 Bad Request y combinado retorna "recursos": []	ABIERTO	02/12/2026 21:20	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H77-WEB-02	Control RBAC Fail-Closed frente a AuthContext (auth.cargando), condicionamiento de autoLoad y remoción de cabecera obsoleta x-user-id (CA-5)	Seguridad / RBAC / Contrato	Vista / Service DAL	Alta	Usuario autenticado vía cookie JWT o sin permisos de lectura/edición; contrato OpenAPI con header?: never	Navegación a EventosPrevencionView con auth.cargando = true o sin permiso; PATCH sin Bearer enviando x-user-id; prueba unitaria RBAC	Bloqueo Fail-Closed hasta resolver AuthContext, sin ejecutar GET/socket sin permiso y envío exclusivo de Authorization: Bearer sin x-user-id	[Ciclo 2 05/12/2026]: EventosPrevencionView aplica Fail-Closed con useEstadoSesionEventoAtp y condiciona autoLoad a !cargandoSesion && puedeLeer; prevencionService removió x-user-id (7/7 en EventosPrevencionView.test.tsx; 401/403 en vivo)	CORREGIDO	02/12/2026 21:20	05/12/2026 21:05	fix(prevencion): corregir observaciones QA BUG-H77-WEB-01 a 06 e integrar develop (HU-77)
BUG-H77-WEB-03	Preservación de salas WebSocket compartidas, manejo de tecla Escape Modal/Drawer, sincronización post-edición y visibilidad de actualizadoPorId (CA-4)	Tiempo Real / Ciclo de Vida	Hook / UI / Drawer	Alta	KanbanBoard y EventosPrevencionView compartiendo getSocket(); ModalEditarEventoPrevencion abierto sobre EventoPrevencionDrawer	Desmontaje secundario en usePrevencionSocket.test.ts; hayModalAbierto con Escape; onSuccess(actualizado) y campo Última Edición Por en Drawer	Conteo de referencias evita salir/leave en socket compartido; Escape cierra solo el modal; Drawer actualiza con actualizado y muestra actualizadoPorId; cargandoInventario inicia en true al abrir	[Ciclo 2 05/12/2026]: suscribirSalasSocket y onPrevencionActualizada en KanbanBoard verificados (7/7 en usePrevencionSocket.test.ts); guarda hayModalAbierto, actualizadoPorId en Drawer, setEventoSeleccionado(actualizado) y cargandoInventario confirmados	CORREGIDO	02/12/2026 21:20	05/12/2026 21:05	fix(prevencion): corregir observaciones QA BUG-H77-WEB-01 a 06 e integrar develop (HU-77)
BUG-H77-WEB-04	Edición fluida de cantidad, renderizado de errores 400 por fila (recursos.0.cantidad), filtro de inventario (esIndividual), bloqueo en 409 y guarda doble-envío	Validación / Concurrencia / UX	Modal / Formulario	Alta	ModalEditarEventoPrevencion abierto con catálogo mixto (esIndividual, NO_DISPONIBLE, EN_MANTENCION) o conflicto 409	Vaciado de input cantidad; errores fieldErrors['recursos.0.cantidad']; bloqueo de esIndividual en 1; rechazo 409 ESTADO_BLOQUEADO y doble clic/submit rápido	Permite vaciar input validando /^\d+$/; muestra error bajo fila 0; filtra indisponibles y bloquea esIndividual en 1; deshabilita formulario ante 409 y previene doble PATCH con submittingRef	[Ciclo 2 05/12/2026]: Comportamiento implementado y verificado en ModalEditarEventoPrevencion.test.tsx (7/7 pruebas pass); submittingRef y bloqueadoPorEstado impiden reenvíos tras 409	CORREGIDO	02/12/2026 21:20	05/12/2026 21:05	fix(prevencion): corregir observaciones QA BUG-H77-WEB-01 a 06 e integrar develop (HU-77)
BUG-H77-WEB-05	Cumplimiento de componentes institucionales (Heading, Button, InlineNotice, Chip) y humanización de enums (GEMINI.md §3)	Estándar UI / Calidad	Componentes Prevención	Media	Inspección estática y renderizado de EventoPrevencionDrawer, EventosPrevencionTabla, EventosPrevencionFiltros y ModalEditarEventoPrevencion	Revisión de etiquetas JSX, variantes de botón, InlineNotice, Chip y humanizadores estadoUtils.ts	Uso de Heading, Button variant="teal" / "ghost", InlineNotice, Chip y formateo legible sin enums crudos	[Ciclo 2 05/12/2026]: Drawer, Tabla y Modal migrados a Heading, Button variant="teal", InlineNotice, Chip y estadoUtils.ts (11/11 Drawer, 6/6 Tabla). Queda observación menor no bloqueante en EventosPrevencionFiltros.tsx:211 (chips PLANIFICADA/COMPLETADA/CANCELADA)	CORREGIDO	02/12/2026 21:20	05/12/2026 21:05	fix(prevencion): corregir observaciones QA BUG-H77-WEB-01 a 06 e integrar develop (HU-77)
BUG-H77-WEB-06	Evidencia visual del manual H77 (GEMINI.md §7), eliminación de warning act(...) y cobertura Vitest para fecha, recursos, 400 y RBAC	Documentación / Pruebas	Manual / Suites Vitest	Media	Revisión de docs/manuals/H77-editar-evento-prevencion.md, assets/H77-editar-evento-prevencion/ y ejecución de suites Vitest	ls -lh docs/manuals/assets/H77-editar-evento-prevencion; ejecución verbose de EventosPrevencionView.test.tsx y ModalEditarEventoPrevencion.test.tsx	Manual con capturas reales, referencia EN_EJECUCION/HU-33, 0 warnings act(...) y pruebas cubriendo fechaEstimadaFin, recursos, 400 y RBAC	[Ciclo 2 05/12/2026]: 3 capturas verificadas en assets/H77-editar-evento-prevencion/ incrustadas con EN_EJECUCION y enlace HU-33; 0 warnings act(...) en EventosPrevencionView.test.tsx (7/7); ModalEditarEventoPrevencion.test.tsx ampliado a 7/7 pass	CORREGIDO	02/12/2026 21:20	05/12/2026 21:05	fix(prevencion): corregir observaciones QA BUG-H77-WEB-01 a 06 e integrar develop (HU-77)
CP-H77-WEB-01	Despliegue del botón 'Editar Preventivo' en EventoPrevencionDrawer cuando puedeEditar es verdadero y el estado es activo (CA-1)	Funcional	Componente / Drawer	Crítica	Usuario con permiso prevencion:eventos:crear abre el detalle de evento activo	evento.estado = 'EN_EJECUCION', puedeEditar = true, onEditarEvento = vi.fn()	Se renderiza el botón 'Editar Preventivo' con ícono Pencil y al pulsar invoca onEditarEvento(evento)	[Ciclo 2 05/12/2026]: Botón 'Editar Preventivo' renderizado y callback disparado correctamente con estado EN_EJECUCION en EventoPrevencionDrawer.test.tsx (46ms)	APROBADO	02/12/2026 21:20	05/12/2026 21:05	fix(prevencion): corregir observaciones QA BUG-H77-WEB-01 a 06 e integrar develop (HU-77)
CP-H77-WEB-02	Ocultamiento de la acción 'Editar Preventivo' en EventoPrevencionDrawer cuando el evento está COMPLETADA o CANCELADA (CA-1, CA-3)	Regla de Negocio	Componente / Drawer	Crítica	Usuario con puedeEditar = true inspecciona un evento finalizado o cancelado	evento.estado = 'COMPLETADA' y evento.estado = 'CANCELADA'	El botón 'Editar Preventivo' no se renderiza en el DOM del panel lateral	[Ciclo 2 05/12/2026]: Botón ausente del DOM en COMPLETADA y CANCELADA (45ms en EventoPrevencionDrawer.test.tsx)	APROBADO	02/12/2026 21:20	05/12/2026 21:05	feat(prevencion): implementar edicion de eventos de prevencion activos y mejoras de vista (HU-77)
CP-H77-WEB-03	Habilitación y deshabilitación del botón 'Editar' en EventosPrevencionTabla sin propagar selección de fila (CA-1, CA-3)	Funcional / UX	Componente / Tabla	Alta	Tabla renderizada con eventos activos (EN_EJECUCION) y cerrados (COMPLETADA/CANCELADA) para usuario con puedeEditar = true	Fila 1 EN_EJECUCION, Fila 2 COMPLETADA/CANCELADA, clic en botón Editar PREV-2026-0001	Botón Button variant="teal" activo en evento en ejecución, disabled en cerrado, clic dispara onEditarEvento sin onSeleccionarEvento	[Ciclo 2 05/12/2026]: Comportamiento de tabla, variante teal, Chip y aislamiento de propagación verificados en EventosPrevencionTabla.test.tsx (55ms)	APROBADO	02/12/2026 21:20	05/12/2026 21:05	fix(prevencion): corregir observaciones QA BUG-H77-WEB-01 a 06 e integrar develop (HU-77)
CP-H77-WEB-04	Precarga inicial de nombre, prioridad, descripción, fecha estimada e inventario filtrado al abrir ModalEditarEventoPrevencion (CA-2)	Funcional	Componente / Modal	Crítica	Modal abierto sobre evento PREV-2026-0001 con catálogo de bodega disponible	nombre, descripcion, fechaEstimadaFin: '2026-11-26T20:00:00.000Z', inventario mixto (DISPONIBLE, NO_DISPONIBLE)	Los inputs muestran valores vigentes y estado legible, solicitando getRecursos y filtrando no disponibles	[Ciclo 2 05/12/2026]: Valores precargados, filtro de indisponibles y estado legible verificados con mocks en ModalEditarEventoPrevencion.test.tsx (212ms)	APROBADO	02/12/2026 21:20	05/12/2026 21:05	fix(prevencion): corregir observaciones QA BUG-H77-WEB-01 a 06 e integrar develop (HU-77)
CP-H77-WEB-05	Bloqueo de envío en cliente mediante Zod cuando no se ha modificado ningún campo (CA-2)	Validación	Modal / Schema Zod	Alta	Modal abierto con datos iniciales sin cambios del usuario	Clic directo en "Guardar Cambios" sin alterar campos	editarEventoPrevencionSchema rechaza con mensaje "Debe modificar al menos un campo antes de guardar los cambios." sin invocar al servicio	[Ciclo 2 05/12/2026]: Mensaje de error en InlineNotice desplegado y editarEventoPrevencion no invocado (238ms)	APROBADO	02/12/2026 21:20	05/12/2026 21:05	feat(prevencion): implementar edicion de eventos de prevencion activos y mejoras de vista (HU-77)
CP-H77-WEB-06	Validación cliente Zod ante descripción de tareas inferior a 5 caracteres (CA-2)	Validación	Modal / Schema Zod	Alta	Modal abierto sobre evento activo	descripcion: 'abc' y clic en "Guardar Cambios"	Se muestra error inline "La descripción de tareas debe tener al menos 5 caracteres." y se aborta el envío	[Ciclo 2 05/12/2026]: Validación inline desplegada y servicio no llamado (92ms)	APROBADO	02/12/2026 21:20	05/12/2026 21:05	feat(prevencion): implementar edicion de eventos de prevencion activos y mejoras de vista (HU-77)
CP-H77-WEB-07	Envío parcial con solo los campos modificados (incluyendo fechaEstimadaFin ISO 8601 o null), toast de confirmación y cierre del modal en 200 OK (CA-2)	Integración UI	Modal / Service	Crítica	Modal abierto; editarEventoPrevencion resuelve con objeto actualizado	Modificar fechaEstimadaFin a ISO 8601 y limpiar a null	Envía payload parcial sin cabeceras legacy, dispara showToast, invoca onSuccess(actualizado) y ejecuta onClose()	[Ciclo 2 05/12/2026]: Edición y limpieza de fechaEstimadaFin (null e ISO 8601) verificadas en ModalEditarEventoPrevencion.test.tsx (82ms)	APROBADO	02/12/2026 21:20	05/12/2026 21:05	fix(prevencion): corregir observaciones QA BUG-H77-WEB-01 a 06 e integrar develop (HU-77)
CP-H77-WEB-08	Retención del modal abierto, deshabilitación de controles y guarda anti doble-envío cuando la API responde 409 Conflict por estado bloqueado (CA-3)	Manejo de Errores / Concurrencia	Modal / UI	Crítica	Evento modificado concurrentemente a COMPLETADA en servidor	Rechazo PrevencionServiceError 409 (ESTADO_BLOQUEADO) y doble clic consecutivo	El modal muestra InlineNotice, bloquea controles e impide llamadas duplicadas sin ejecutar onClose	[Ciclo 2 05/12/2026]: Alerta visible, bloqueo de inputs/botón y prevención de doble envío verificados en ModalEditarEventoPrevencion.test.tsx (151ms)	APROBADO	02/12/2026 21:20	05/12/2026 21:05	fix(prevencion): corregir observaciones QA BUG-H77-WEB-01 a 06 e integrar develop (HU-77)
CP-H77-WEB-09	Consumo de PATCH /api/eventos-atp/prevencion/{id} en capa DAL y clasificación de errores 409 y 403 (CA-3, CA-5)	Pruebas Unitarias	Service DAL	Crítica	Mock de apiClient.PATCH sin x-user-id en prevencionService.test.ts	Respuestas simuladas 200 OK, 409 estado, 409 stock insuficiente y 403 Forbidden	Retorna DTO en 200, clasifica conflictos en 409 y lanza PrevencionServiceError 403 preservando mensaje del servidor	[Ciclo 2 05/12/2026]: 4/4 pruebas unitarias de editarEventoPrevencion aprobadas (21/21 en prevencionService.test.ts, 21ms)	APROBADO	02/12/2026 21:20	05/12/2026 21:05	fix(prevencion): corregir observaciones QA BUG-H77-WEB-01 a 06 e integrar develop (HU-77)
CP-H77-WEB-10	Suscripción al evento WebSocket prevencion:actualizada en usePrevencionSocket y conteo de referencias entre salas operativas	Tiempo Real	Hook / Socket.io	Alta	Hook usePrevencionSocket montado con onEventoActualizado y consumidores simultáneos	Emisión simulada 'prevencion:actualizada' y desmontaje parcial de consumidor secundario	Invoca onEventoActualizado y preserva suscripción activa en salas compartidas mediante suscribirSalasSocket	[Ciclo 2 05/12/2026]: 7/7 pruebas en usePrevencionSocket.test.ts aprobadas (4ms en evento H77, 6ms en conteo de salas)	APROBADO	02/12/2026 21:20	05/12/2026 21:05	fix(prevencion): corregir observaciones QA BUG-H77-WEB-01 a 06 e integrar develop (HU-77)
CP-H77-WEB-11	Prueba HTTP en vivo PATCH /api/eventos-atp/prevencion/{id} (200 OK) actualizando descripción, prioridad, fecha y recursos con auditoría (CA-2, CA-4)	Integración API / cURL	Backend / DB	Crítica	sgrai-api sincronizado en http://localhost:3001 con token JWT de encargado@valdivia.cl	PATCH .../91d99083-... primero con descripcion, prioridad, fechaEstimadaFin + recursos (10 Sacos de Arena), y luego solo recursos	API responde 200 OK actualizando todos los campos enviados incluidos recursos, actualizadoPorId y actualizadoEn	[Ciclo 2 05/12/2026]: FALLO CONTRACTUAL (BUG-H77-WEB-01). Con campos mixtos retorna 200 OK (actualizadoEn: "2026-12-06T00:05:30.769Z") pero "recursos": [] ignorando materiales; solo con recursos rechaza con 400 Bad Request. Fixture restaurado (200 OK)	FALLIDO	02/12/2026 21:20	05/12/2026 21:05	Pendiente (Rechazado en Code Review)
CP-H77-WEB-12	Prueba HTTP en vivo 409 Conflict ante evento en estado COMPLETADA y CANCELADA (CA-3)	Integración API / cURL	Backend / Negocio	Crítica	Eventos sembrados PREV-2026-9003 (COMPLETADA) y PREV-2026-9004 (CANCELADA) en localhost:3001	PATCH sobre 81000000-...-9003 y 81000000-...-9004	API rechaza ambos estados terminales con 409 Conflict indicando el estado bloqueado	[Ciclo 2 05/12/2026]: 409 Conflict verificado en vivo en COMPLETADA y CANCELADA. (El sobregiro cantidad: 99999 devuelve ahora 400 Bad Request al retirarse recursos de PATCH en API; ver BUG-H77-WEB-01)	APROBADO	02/12/2026 21:20	05/12/2026 21:05	fix(prevencion): corregir observaciones QA BUG-H77-WEB-01 a 06 e integrar develop (HU-77)
CP-H77-WEB-13	Prueba HTTP en vivo de seguridad RBAC (401 sin JWT, 403 Call Center / Supervisor) y validaciones 400 / 404 (CA-5)	Seguridad / Contrato / cURL	Backend / Auth	Crítica	Tokens JWT de callcenter@valdivia.cl, supervisor@valdivia.cl y encargado@valdivia.cl	PATCH sin Authorization (con x-user-id), tokens sin prevencion:eventos:crear, {} vacío, nombre: "ab", ID no UUID y UUID inexistente	401 Unauthorized, 403 Forbidden citando 'prevencion:eventos:crear', 400 Bad Request y 404 Not Found	[Ciclo 2 05/12/2026]: Códigos 401, 403 ("Se requiere el permiso 'prevencion:eventos:crear'."), 400 y 404 verificados en vivo vía cURL	APROBADO	02/12/2026 21:20	05/12/2026 21:05	fix(prevencion): corregir observaciones QA BUG-H77-WEB-01 a 06 e integrar develop (HU-77)
CP-H77-WEB-14	Verificación de análisis estático (lint), tipos (tsc), tipografía local (next/font/local), build productivo y regresión global Vitest	Calidad / Build / CI	Proyecto Completo	Crítica	Rama feature/H77-editar-evento-prevencion sincronizada con develop	npm run lint, npx tsc --noEmit, grep -rn "next/font/google" src, npm run build, npm test -- --run, git merge-tree origin/develop HEAD	Código de salida 0 en todos los pipelines sin regresiones, sin Google Fonts ni conflictos con develop	[Ciclo 2 05/12/2026]: lint (Exit 0, 3 warnings preexistentes en Kanban), tsc (Exit 0), sin Google Fonts, next build --webpack (51 rutas, Exit 0), 170/170 archivos (1292/1292 pass en 34.78s) y git merge-tree (Exit 0)	APROBADO	02/12/2026 21:20	05/12/2026 21:05	fix(prevencion): corregir observaciones QA BUG-H77-WEB-01 a 06 e integrar develop (HU-77)
````

---

## 5. Guía de Ejecución Paso a Paso y Evidencias Técnicas Replicables (Ciclo 2 — Re-Test)

### 5.1. Pruebas Automatizadas del Módulo y Regresión (Vitest)

#### Ejecución de las 8 suites vinculadas a Prevención (HU-30 / HU-33 / HU-76 / HU-77)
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

**Evidencia real obtenida (`05/12/2026`):**
```text
 ✓ src/services/__tests__/prevencionService.test.ts (21 tests) 21ms
 ✓ src/hooks/__tests__/usePrevencionSocket.test.ts (7 tests) 60ms
 ✓ src/components/mando/prevencion/__tests__/EventosPrevencionFiltros.test.tsx (7 tests) 464ms
 ✓ src/hooks/__tests__/useEventosPrevencion.test.ts (7 tests) 726ms
 ✓ src/components/mando/prevencion/__tests__/EventosPrevencionTabla.test.tsx (6 tests) 498ms
 ✓ src/components/mando/prevencion/__tests__/EventoPrevencionDrawer.test.tsx (11 tests) 752ms
 ✓ src/components/mando/prevencion/__tests__/EventosPrevencionView.test.tsx (7 tests) 741ms
 ✓ src/components/mando/prevencion/__tests__/ModalEditarEventoPrevencion.test.tsx (7 tests) 1020ms

 Test Files  8 passed (8)
      Tests  73 passed (73)
   Duration  3.52s
```
*(0 advertencias `act(...)` en `stderr`.)*

#### Ejecución filtrada por patrón con `npm test -- -t "..."`
```bash
npm test -- -t "ModalEditarEventoPrevencion"
```

**Evidencia real obtenida (`05/12/2026`):**
```text
 Test Files  1 passed | 169 skipped (170)
      Tests  7 passed | 1285 skipped (1292)
   Duration  24.00s
```

#### Suite completa del repositorio (`sgrai-web`)
```bash
npm test -- --run
```

**Evidencia real obtenida (`05/12/2026`):**
```text
 Test Files  170 passed (170)
      Tests  1292 passed (1292)
   Duration  34.78s
```

### 5.2. Análisis Estático, Tipado, Compilación, Manuales e Integración Git

```bash
npm run lint
npx tsc --noEmit
grep -rn "next/font/google" src || echo "OK: sin Google Fonts"
npm run build
git merge-tree --write-tree origin/develop HEAD
file docs/manuals/assets/H77-editar-evento-prevencion/*
```

**Evidencia real obtenida (`05/12/2026`):**
```text
npm run lint
# /home/.../src/hooks/__tests__/useIncidentesKanban.test.ts: 3 warnings (@typescript-eslint/no-unused-vars preexistentes)
# ✖ 3 problems (0 errors, 3 warnings) — Exit code 0

npx tsc --noEmit             # Exit code 0
grep -rn "next/font/google"  # OK: sin Google Fonts
npm run build                # Next.js 16.3.4 (webpack): ✓ Compiled successfully in 6.1s; Finished TypeScript in 6.4s; Generating static pages (51/51) in 968ms (Exit code 0)
git merge-tree ...           # 12f223c673a8ad08ac36180cd78f51adb0d0efd5 (Exit code 0, 0 conflictos)
file docs/manuals/assets/... # 01-tabla-eventos-prevencion.png (PNG 1024x510), 02-drawer-editar-preventivo.jpg (JPEG 1024x512), 03-modal-editar-preventivo.jpg (JPEG 1024x513)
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

#### Escenario A: Alineación de estado canónico `EN_EJECUCION` vs `EN_CURSO`
```bash
curl -s -H "Authorization: Bearer $ENC_TOKEN" "http://localhost:3001/api/eventos-atp/prevencion?estado=EN_EJECUCION"
curl -i -s -H "Authorization: Bearer $ENC_TOKEN" "http://localhost:3001/api/eventos-atp/prevencion?estado=EN_CURSO"
```

**Respuestas reales obtenidas (`05/12/2026`):**
```http
HTTP/1.1 200 OK
{"message":"Eventos de prevención obtenidos exitosamente.","data":[{"id":"81000000-0000-4000-8000-000000000001","codigo":"PREV-2026-9001","nombre":"Limpieza preventiva de sumideros en Angachilla","estado":"EN_EJECUCION","recursos":[{"recursoId":"e1000000-0000-4000-8000-000000000001","nombre":"Motobomba Caudal 4\"","cantidadAsignada":4}]}],"meta":{"total":1,"page":1,"limit":20,"totalPages":1,"hasNext":false,"hasPrev":false}}
```
```http
HTTP/1.1 400 Bad Request
{"message":"Parámetros de consulta inválidos para listar eventos de prevención.","errors":[{"campo":"estado","mensaje":"Invalid option: expected one of \"PLANIFICADA\"|\"EN_EJECUCION\"|\"COMPLETADA\"|\"CANCELADA\""}]}
```

#### Escenario B: Ruptura contractual de `recursos` en `PATCH /api/eventos-atp/prevencion/{id}` (`BUG-H77-WEB-01` / `CP-H77-WEB-11`)
```bash
# 1. Payload mixto (campos válidos + recursos)
curl -i -s -X PATCH "http://localhost:3001/api/eventos-atp/prevencion/91d99083-b0a4-4a23-a269-1df58dd60dbb" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ENC_TOKEN" \
  -d '{"descripcion":"Despeje urgente de rejillas y monitoreo de caudal ante frente meteorológico.","prioridad":"CRITICA","fechaEstimadaFin":"2026-12-10T18:00:00.000Z","recursos":[{"recursoId":"f4150000-0000-4000-8000-000000000009","cantidad":10}]}'

# 2. Payload exclusivo de recursos (edición solo de materiales desde ModalEditarEventoPrevencion)
curl -i -s -X PATCH "http://localhost:3001/api/eventos-atp/prevencion/91d99083-b0a4-4a23-a269-1df58dd60dbb" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ENC_TOKEN" \
  -d '{"recursos":[{"recursoId":"f4150000-0000-4000-8000-000000000009","cantidad":10}]}'
```

**Respuestas reales obtenidas (`05/12/2026`):**
```http
HTTP/1.1 200 OK
content-type: application/json

{"message":"Evento de prevención actualizado exitosamente.","data":{"id":"91d99083-b0a4-4a23-a269-1df58dd60dbb","codigo":"PREV-2026-0001","nombre":"Limpieza y monitoreo de sumideros en Angachilla","descripcion":"Despeje urgente de rejillas y monitoreo de caudal ante frente meteorológico.","sector":"Humedal Angachilla","direccionTexto":"Av. Simpson con Los Robles","prioridad":"CRITICA","estado":"PLANIFICADA","latitud":-39.8456,"longitud":-73.2389,"puntoCritico":null,"delegacion":{"id":"30000000-0000-4000-8000-000000000001","codigo":"DEL_NORTE","nombre":"Delegación Municipal Norte"},"mision":null,"patrulla":null,"recursos":[],"fechaEstimadaFin":"2026-12-10T18:00:00.000Z","eventoAtpId":null,"creadoPorId":"00000000-0000-4000-8000-000000000003","actualizadoPorId":"00000000-0000-4000-8000-000000000003","creadoEn":"2026-10-05T06:45:50.867Z","actualizadoEn":"2026-12-06T00:05:30.769Z"}}
```
```http
HTTP/1.1 400 Bad Request
content-type: application/json

{"message":"Datos de entrada inválidos para editar el evento de prevención.","errors":[{"campo":"","mensaje":"Debe proporcionar al menos un campo para actualizar (nombre, descripcion, prioridad o fechaEstimadaFin)."}]}
```
*(El registro de prueba fue restaurado a su estado inicial con `200 OK` al concluir el ensayo.)*

#### Escenario C: Bloqueos `409 Conflict` en estados terminales (`CP-H77-WEB-12`)
```bash
curl -i -s -X PATCH "http://localhost:3001/api/eventos-atp/prevencion/81000000-0000-4000-8000-000000000003" \
  -H "Content-Type: application/json" -H "Authorization: Bearer $ENC_TOKEN" \
  -d '{"descripcion":"Intento editar completada"}'

curl -i -s -X PATCH "http://localhost:3001/api/eventos-atp/prevencion/81000000-0000-4000-8000-000000000004" \
  -H "Content-Type: application/json" -H "Authorization: Bearer $ENC_TOKEN" \
  -d '{"descripcion":"Intento editar cancelada"}'
```

**Respuestas reales obtenidas (`05/12/2026`):**
```http
HTTP/1.1 409 Conflict
{"message":"No es posible editar el evento de prevención en estado COMPLETADA."}
```
```http
HTTP/1.1 409 Conflict
{"message":"No es posible editar el evento de prevención en estado CANCELADA."}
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

# 400 payload vacío, nombre < 3 caracteres e ID no UUID
curl -i -s -X PATCH "http://localhost:3001/api/eventos-atp/prevencion/91d99083-b0a4-4a23-a269-1df58dd60dbb" \
  -H "Content-Type: application/json" -H "Authorization: Bearer $ENC_TOKEN" \
  -d '{}'

curl -i -s -X PATCH "http://localhost:3001/api/eventos-atp/prevencion/91d99083-b0a4-4a23-a269-1df58dd60dbb" \
  -H "Content-Type: application/json" -H "Authorization: Bearer $ENC_TOKEN" \
  -d '{"nombre":"ab"}'

curl -i -s -X PATCH "http://localhost:3001/api/eventos-atp/prevencion/not-a-uuid" \
  -H "Content-Type: application/json" -H "Authorization: Bearer $ENC_TOKEN" \
  -d '{"descripcion":"ID invalido"}'

# 404 UUID inexistente
curl -i -s -X PATCH "http://localhost:3001/api/eventos-atp/prevencion/81000000-0000-4000-8000-999999999999" \
  -H "Content-Type: application/json" -H "Authorization: Bearer $ENC_TOKEN" \
  -d '{"descripcion":"Evento no existente"}'
```

**Respuestas reales obtenidas (`05/12/2026`):**
```http
HTTP/1.1 401 Unauthorized
{"message":"Se requiere cabecera de autenticación Authorization: Bearer <token>."}
```
```http
HTTP/1.1 403 Forbidden
{"message":"Acceso denegado. Se requiere el permiso 'prevencion:eventos:crear'."}
```
```http
HTTP/1.1 400 Bad Request
{"message":"Datos de entrada inválidos para editar el evento de prevención.","errors":[{"campo":"","mensaje":"Debe proporcionar al menos un campo para actualizar (nombre, descripcion, prioridad o fechaEstimadaFin)."}]}
```
```http
HTTP/1.1 400 Bad Request
{"message":"Datos de entrada inválidos para editar el evento de prevención.","errors":[{"campo":"nombre","mensaje":"El nombre del evento debe tener al menos 3 caracteres"}]}
```
```http
HTTP/1.1 400 Bad Request
{"message":"Identificador de evento de prevención inválido.","errors":[{"campo":"id","mensaje":"El identificador del evento de prevención debe ser un UUID válido"}]}
```
```http
HTTP/1.1 404 Not Found
{"message":"El evento de prevención indicado no fue encontrado."}
```

---

## 6. Matriz de Trazabilidad de Criterios de Aceptación

| Criterio de Aceptación (CA) | Descripción | Casos y Defectos Asociados | Estado QA (Re-Test `05/12/2026`) |
|---|---|---|:---:|
| **CA-1** | En el detalle del evento de prevención, debe existir la opción `'Editar Preventivo'`. | `CP-H77-WEB-01`, `CP-H77-WEB-02`, `CP-H77-WEB-03`, `BUG-H77-WEB-05` | **CUMPLIDO** |
| **CA-2** | El modal debe permitir modificar: descripción de tareas, fecha estimada de finalización y recursos materiales vinculados. | `CP-H77-WEB-04`, `CP-H77-WEB-05`, `CP-H77-WEB-06`, `CP-H77-WEB-07`, `CP-H77-WEB-11`, `BUG-H77-WEB-01`, `BUG-H77-WEB-04`, `BUG-H77-WEB-06` | **NO CUMPLIDO (`BUG-H77-WEB-01` abierto: `recursos` rechazado/descartado por API)** |
| **CA-3** | La acción debe estar bloqueada con `409 Conflict` si el evento se encuentra en estado `COMPLETADA` o `CANCELADA`. | `CP-H77-WEB-02`, `CP-H77-WEB-03`, `CP-H77-WEB-08`, `CP-H77-WEB-09`, `CP-H77-WEB-12`, `BUG-H77-WEB-04` | **CUMPLIDO** |
| **CA-4** | Cada actualización debe registrar auditoría (`actualizado_en`, `actualizado_por_id`). | `CP-H77-WEB-10`, `CP-H77-WEB-11`, `BUG-H77-WEB-03` | **CUMPLIDO** |
| **CA-5** | El endpoint `PATCH /api/eventos-atp/prevencion/{id}` debe requerir permiso `prevencion:eventos:crear`. | `CP-H77-WEB-09`, `CP-H77-WEB-13`, `BUG-H77-WEB-02` | **CUMPLIDO** |
