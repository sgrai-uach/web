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
> * `Merge branch 'feature/H77-editar-evento-prevencion' of https://github.com/sgrai-uach/web into feature/H77-editar-evento-prevencion`  
> * `fix(prevencion): regenerar OpenAPI y restaurar edicion de recursos en PATCH (BUG-H77-WEB-01)`  
> * `docs(qa): actualizar casos de prueba`  
> * `Merge remote-tracking branch 'origin/develop' into feature/H77-editar-evento-prevencion`  
> * `fix(prevencion): alinear contrato PATCH de prevencion con OpenAPI y limpiar filtros/manual (BUG-H77-WEB-01)`  
> * `fix(prevencion): corregir observaciones QA BUG-H77-WEB-01 a 06 e integrar develop (HU-77)`  
> * `docs(qa): documentar casos de prueba`  
> * `Merge pull request #57 from sgrai-uach/feature/h33-asignar-recursos-prevencion`  
> * `feat(prevencion): implementar edicion de eventos de prevencion activos y mejoras de vista (HU-77)`  
> * `chore(types): aislar tipos OpenAPI de prevencion H77 sobre base H76 para build limpio`  
> * `fix(build): cargar Noto Sans localmente con next/font/local para evitar fallo en build Docker CI`  
>  
> **Fecha de Auditoría Inicial:** `02/12/2026 21:20`  
> **Fecha de Re-Test Final (Ciclo 4):** `08/12/2026 01:52`  
> **Estado de Certificación QA:** `APROBADO (20 DE 20 CASOS VALIDADOS / 0 DEFECTOS ABIERTOS)`

---

## 1. Resumen Ejecutivo de Auditoría Técnica

El presente informe consolida la certificación final de aseguramiento de calidad (**Ciclo 4 — `08/12/2026 01:52`**) para la historia de usuario **HU-77** sobre la rama `feature/H77-editar-evento-prevencion` en `sgrai-web`, contrastada en integración viva contra la rama homóloga `feature/H77-editar-evento-prevencion` de `sgrai-api` (`http://localhost:3001`).

Tras la incorporación del commit `fix(prevencion): regenerar OpenAPI y restaurar edicion de recursos en PATCH (BUG-H77-WEB-01)`, quedaron **resueltos el 100% de los defectos detectados (`6/6` `CORREGIDO`) y aprobados todos los casos de prueba (`14/14` `APROBADO`)**:

1. **Sincronización contractual completa (`BUG-H77-WEB-01` — `CORREGIDO`):** Se regeneró `src/types/api-generated.d.ts` (líneas `8440-8491` y `21198-21211`) desde el esquema OpenAPI vivo de `sgrai-api` (`http://localhost:3001/openapi.json`), incorporando formalmente `recursos?: { recursoId: string; cantidad: number }[]` y la referencia al estado canónico `EN_EJECUCION`. Se restableció la edición de recursos materiales vinculados en `ModalEditarEventoPrevencion.tsx`, `editarEventoPrevencionSchema`, `EditarEventoPrevencionPayload` y `prevencionService.ts`, cumpliendo íntegramente el **Criterio de Aceptación CA-2**, armonizando `docs/manuals/H77-editar-evento-prevencion.md` y retirando el archivo fuera de alcance `H19-mapa-interactivo-encargado.md`. La fusión con `origin/develop` es limpia en ambos repositorios (`git merge-tree` exit `0`).
2. **Seguridad RBAC *Fail-Closed* y contrato Bearer (`BUG-H77-WEB-02` — `CORREGIDO`):** `EventosPrevencionView.tsx` resguarda la vista con `useEstadoSesionEventoAtp`, `usePuedeLeerPrevencion` y `usePuedeEditarPrevencion`, condicionando `autoLoad` y `getCatalogos()` al permiso efectivo; `prevencionService.ts` envía únicamente `Authorization: Bearer` y preserva mensajes `403`.
3. **Tiempo real, ciclo de vida UI y trazabilidad (`BUG-H77-WEB-03` — `CORREGIDO`):** Conteo de referencias en salas WebSocket compartidas mediante `suscribirSalasSocket`, manejo de `prevencion:actualizada` en `KanbanBoard`, aislamiento de `Escape` (`hayModalAbierto`), sincronización inmediata del Drawer con `onSuccess(actualizado)`, exhibición de `actualizadoPorId` e inicialización reactiva de `cargandoInventario`.
4. **Validación numérica, inventario híbrido y concurrencia (`BUG-H77-WEB-04` — `CORREGIDO`):** Edición libre de cantidades en cadena validada por `/^\d+$/`, filtrado de `NO_DISPONIBLE`/`EN_MANTENCION`, bloqueo `esIndividual = 1`, detección de duplicados, despliegue de errores `400` anidados por fila (`recursos.<idx>.*`), bloqueo reactivo tras `409 ESTADO_BLOQUEADO` y guarda síncrona anti doble-envío `submittingRef` (`ModalEditarEventoPrevencion.test.tsx`: `7/7` pruebas).
5. **Estándar UI institucional `GEMINI.md` §3 (`BUG-H77-WEB-05` — `CORREGIDO`):** Adopción completa de `<Heading>`, `<Button>` (incluyendo `variant="teal"` y `"ghost"`), `<InlineNotice>` y `<Chip>`, con humanización mediante `formatearEstado`, `formatearPrioridad`, `formatearTipoMision` y `formatearTipologia` (incluyendo chips de filtro activo en `EventosPrevencionFiltros.tsx:212`).
6. **Manual de usuario `GEMINI.md` §7 y cobertura Vitest (`BUG-H77-WEB-06` — `CORREGIDO`):** Manual `docs/manuals/H77-editar-evento-prevencion.md` alineado con capturas en `docs/manuals/assets/H77-editar-evento-prevencion/`, `0` advertencias `act(...)` en las `8/8` suites de Prevención (`73/73` pruebas) y regresión global limpia (`177/177` archivos, `1391/1391` pruebas).

| Métrica de Calidad | Auditoría Inicial (`02/12/2026`) | Re-Test Ciclo 3 (`07/12/2026`) | Re-Test Final Ciclo 4 (`08/12/2026`) | Meta de Integración |
|---|:---:|:---:|:---:|---|
| **Total de Ítems en Matriz** | **20** (`6` Defectos + `14` Casos) | **20** (`6` Defectos + `14` Casos) | **20** (`6` Defectos + `14` Casos) | **20 / 20** |
| **Ítems Validados (`APROBADO` + `CORREGIDO`)** | **14 / 20 (`70.0%`)** | **18 / 20 (`90.0%`)** | **20 / 20 (`100.0%`)** (`14` Aprobados, `6` Corregidos) | **100%** |
| **Defectos Abiertos / Casos Fallidos** | **6** `ABIERTO` | **2** (`BUG-01` + `CP-04`) | **0** (`0` Abiertos, `0` Fallidos) | **0** |
| **Análisis Estático (`npm run lint`)** | `0` errores (`Exit 0`) | `0` errores (`Exit 0`) | `0` errores, `5` warnings preexistentes en otros módulos (`Exit 0`) | `0` errores |
| **Chequeo de Tipos (`npx tsc --noEmit`)** | `0` errores (`Exit 0`) | `0` errores (`Exit 0`) | **`0` errores frente a OpenAPI regenerado (`Exit 0`)** | `0` errores |
| **Compilación (`npm run build`)** | `49` rutas (`Exit 0`) | `51` rutas (`Exit 0`) | `51` rutas, `next/font/local`, `Exit 0` (`7.7s` compile) | Exitosa (`Exit 0`) |
| **Suites Módulo Prevención (Vitest)** | `8/8`, `50/50` (1 warning) | `8/8`, `72/72` (`0` warnings) | **`8/8` archivos, `73/73` pruebas (`2.62s`, `0` warnings `act`)** | `100%` pass (`0` warnings) |
| **Suite Global del Repositorio (Vitest)** | `138/138`, `952/952` | `177/177`, `1390/1390` | **`177/177` archivos, `1391/1391` pruebas (`33.45s`)** | `100%` pass |
| **Integración `origin/develop` (`git merge-tree`)** | Fallida (`Exit 1`) | Exitosa (`Exit 0`) | **Exitosa en `web` y `api` (`Exit 0`, `0` conflictos)** | `0` conflictos (`Exit 0`) |

---

## 2. Registro Técnico de Defectos Detectados

| ID Defecto | Título y Descripción Resumida | Severidad | Archivo(s) Afectado(s) | Estado | Fecha Hallazgo | Fecha Re-Test | Solución / Commit |
|---|---|:---:|:---:|:---:|:---:|:---:|---|
| `BUG-H77-WEB-01` | Desincronización con `origin/develop`, estado `EN_CURSO` vs `EN_EJECUCION` y contrato de `recursos` entre OpenAPI, `api-generated.d.ts`, DAL y Modal | **Crítica** | `src/types/api-generated.d.ts`, `src/types/evento-prevencion.ts`, `src/lib/validations/eventoPrevencionSchema.ts`, `src/components/mando/prevencion/ModalEditarEventoPrevencion.tsx`, `src/services/prevencionService.ts`, `docs/manuals/H77-editar-evento-prevencion.md` | **CORREGIDO** | 02/12/2026 21:20 | 08/12/2026 01:52 | fix(prevencion): regenerar OpenAPI y restaurar edicion de recursos en PATCH (BUG-H77-WEB-01) |
| `BUG-H77-WEB-02` | Exposición RBAC transitoria en `EventosPrevencionView` al omitir `AuthContext`/`cargandoPermisos`, `autoLoad` sin permiso y cabecera `x-user-id` fuera de OpenAPI | **Alta** | `src/components/mando/prevencion/EventosPrevencionView.tsx`, `src/hooks/usePuedeEditarPrevencion.ts`, `src/hooks/usePermisoEventoAtp.ts`, `src/services/prevencionService.ts` | **CORREGIDO** | 02/12/2026 21:20 | 08/12/2026 01:52 | fix(prevencion): corregir observaciones QA BUG-H77-WEB-01 a 06 e integrar develop (HU-77) |
| `BUG-H77-WEB-03` | Expulsión de salas WebSocket compartidas al desmontar, colisión de tecla `Escape`, desincronización del Drawer, `cargandoInventario` inactivo y falta de `actualizadoPorId` | **Alta** | `src/hooks/usePrevencionSocket.ts`, `src/components/mando/KanbanBoard.tsx`, `src/components/mando/prevencion/EventosPrevencionView.tsx`, `EventoPrevencionDrawer.tsx`, `ModalEditarEventoPrevencion.tsx` | **CORREGIDO** | 02/12/2026 21:20 | 08/12/2026 01:52 | fix(prevencion): corregir observaciones QA BUG-H77-WEB-01 a 06 e integrar develop (HU-77) |
| `BUG-H77-WEB-04` | Input numérico de cantidad fuerza `1` al borrar, omisión de errores `400` por fila (`recursos.0.cantidad`), inventario sin filtrar (`esIndividual`), sin bloqueo en `409` ni guarda doble-envío | **Alta** | `src/components/mando/prevencion/ModalEditarEventoPrevencion.tsx`, `src/lib/validations/eventoPrevencionSchema.ts` | **CORREGIDO** | 02/12/2026 21:20 | 08/12/2026 01:52 | fix(prevencion): regenerar OpenAPI y restaurar edicion de recursos en PATCH (BUG-H77-WEB-01) |
| `BUG-H77-WEB-05` | Infracciones de UI institucional (`GEMINI.md` §3): `<button>` y `<h3>` nativos, estilos inline sobre `Button`, falta de `<InlineNotice>`/`<Chip>` y enums crudos (incluyendo chip activo de filtros) | **Media** | `src/components/mando/prevencion/EventoPrevencionDrawer.tsx`, `EventosPrevencionTabla.tsx`, `EventosPrevencionFiltros.tsx`, `ModalEditarEventoPrevencion.tsx` | **CORREGIDO** | 02/12/2026 21:20 | 08/12/2026 01:52 | fix(prevencion): alinear contrato PATCH de prevencion con OpenAPI y limpiar filtros/manual (BUG-H77-WEB-01) |
| `BUG-H77-WEB-06` | Manual `H77` sin capturas de pantalla PNG ni alineación a `EN_EJECUCION`/HU-33 (`GEMINI.md` §7), warning `act(...)` y brechas de cobertura Vitest | **Media** | `docs/manuals/H77-editar-evento-prevencion.md`, `docs/manuals/assets/H77-editar-evento-prevencion/`, `src/components/mando/prevencion/__tests__/ModalEditarEventoPrevencion.test.tsx`, `EventosPrevencionView.test.tsx` | **CORREGIDO** | 02/12/2026 21:20 | 08/12/2026 01:52 | fix(prevencion): regenerar OpenAPI y restaurar edicion de recursos en PATCH (BUG-H77-WEB-01) |

### 2.1. `BUG-H77-WEB-01` (Crítica — **CORREGIDO** en Re-Test Final Ciclo 4)
* **Verificación en Re-Test (`08/12/2026`):** `src/types/api-generated.d.ts` quedó regenerado desde `http://localhost:3001/openapi.json` declarando formalmente `recursos` (`{ recursoId: string; cantidad: number }[]`) y el estado `EN_EJECUCION`. Se restauró la gestión de `recursos` en `ModalEditarEventoPrevencion.tsx`, `editarEventoPrevencionSchema`, `EditarEventoPrevencionPayload` y `prevencionService.ts`. El manual `docs/manuals/H77-editar-evento-prevencion.md` quedó consistente con CA-2 (`recursos`, `409 Conflict` de stock y eventos Socket.io `prevencion:actualizada` / `recurso:actualizado`), se retiró `docs/manuals/H19-mapa-interactivo-encargado.md`, y `git merge-tree` confirma integración sin conflictos con `origin/develop` en ambos repositorios.

### 2.2. `BUG-H77-WEB-02` (Alta — **CORREGIDO** en Re-Test Final Ciclo 4)
* **Verificación en Re-Test (`08/12/2026`):** `EventosPrevencionView.tsx` resguarda la hidratación inicial de sesión mediante `useEstadoSesionEventoAtp`, `usePuedeLeerPrevencion` y `usePuedeEditarPrevencion` (política *Fail-Closed*), condiciona `autoLoad` y `getCatalogos` a `!cargandoSesion && puedeLeer`, y `prevencionService.ts` omite `x-user-id` enviando exclusivamente `Authorization: Bearer`. Cubierto en `EventosPrevencionView.test.tsx` (`7/7`), `prevencionService.test.ts` (`21/21`) y en vivo (`401` / `403`).

### 2.3. `BUG-H77-WEB-03` (Alta — **CORREGIDO** en Re-Test Final Ciclo 4)
* **Verificación en Re-Test (`08/12/2026`):** `usePrevencionSocket.ts` utiliza `suscribirSalasSocket` con conteo de referencias (`usePrevencionSocket.test.ts` `7/7`), `KanbanBoard.tsx` escucha `onPrevencionActualizada`, `EventoPrevencionDrawer.tsx` recibe `hayModalAbierto` y exhibe `actualizadoPorId` (`Última Edición Por`), `EventosPrevencionView.tsx` actualiza el detalle desde `onSuccess(actualizado)`, y `ModalEditarEventoPrevencion.tsx` inicializa `cargandoInventario` con `Boolean(isOpen)`.

### 2.4. `BUG-H77-WEB-04` (Alta — **CORREGIDO** en Re-Test Final Ciclo 4)
* **Verificación en Re-Test (`08/12/2026`):** En `ModalEditarEventoPrevencion.tsx` se verificaron la captura libre de cantidad como cadena validada con `ENTERO_POSITIVO_REGEX` (`/^\d+$/`), renderizado de `fieldErrors` por fila (`recursos.${idx}.recursoId` y `recursos.${idx}.cantidad`), filtrado de recursos `NO_DISPONIBLE`/`EN_MANTENCION`, bloqueo `esIndividual = 1`, detección de duplicados, deshabilitación de controles ante `COMPLETADA`/`CANCELADA`/`409 ESTADO_BLOQUEADO` y guarda síncrona `submittingRef` (`ModalEditarEventoPrevencion.test.tsx`: `7/7` pruebas aprobadas en `682ms`).

### 2.5. `BUG-H77-WEB-05` (Media — **CORREGIDO** en Re-Test Final Ciclo 4)
* **Verificación en Re-Test (`08/12/2026`):** Se validó el cumplimiento de `GEMINI.md` §3 con `<Heading>`, `<Button>` (`variant="teal"` y `"ghost"`), `<InlineNotice>` y `<Chip>`, más la humanización de todos los enums mediante `estadoUtils.ts`, incluido `{formatearEstado(estado)}` en el chip activo de `EventosPrevencionFiltros.tsx` (línea `212`).

### 2.6. `BUG-H77-WEB-06` (Media — **CORREGIDO** en Re-Test Final Ciclo 4)
* **Verificación en Re-Test (`08/12/2026`):** `docs/manuals/H77-editar-evento-prevencion.md` enlaza las 3 capturas operativas ubicadas en `docs/manuals/assets/H77-editar-evento-prevencion/` con contenido coherente respecto al modal final; `EventosPrevencionView.test.tsx` (`7/7`) ejecuta sin advertencias `act(...)`; y `ModalEditarEventoPrevencion.test.tsx` (`7/7`) junto a `prevencionService.test.ts` (`21/21`) cubren fechas, gestión completa de recursos, errores anidados `400`, `409` y RBAC.

---

## 3. Matriz Consolidada de Casos de Prueba (13 Columnas)

| ID Caso | Título del Caso de Prueba | Tipo de Prueba | Nivel | Prioridad | Precondición | Datos de Prueba (Payload / Headers / Query) | Resultado Esperado | Resultado Obtenido | Estado | Fecha / Hora Ejecución | Fecha / Hora Re-Test | Solución / Commit |
|---|---|---|---|---|---|---|---|---|:---:|:---:|:---:|---|
| `BUG-H77-WEB-01` | Sincronización con `origin/develop`, alineación de estado canónico `EN_EJECUCION` y contrato de `recursos` en `PATCH /api/eventos-atp/prevencion/{id}` | Integración / Contrato | Rama / API / UI | Crítica | Rama `feature/H77-editar-evento-prevencion` en `web` y `api`, servidor vivo en `http://localhost:3001` | `git merge-tree origin/develop HEAD`; `GET /openapi.json`; `GET ?estado=EN_EJECUCION`; revisión de `api-generated.d.ts`, Modal, DAL y manual | `0` conflictos de merge, `EN_EJECUCION` unificado y contrato `recursos` alineado de punta a punta entre OpenAPI, `api-generated.d.ts`, `prevencionService`, Modal y manual (CA-2) | `[Ciclo 4 08/12/2026]`: Merge limpio (`Exit 0`), `api-generated.d.ts` regenerado con `recursos` y `EN_EJECUCION`, Modal/Schema/DAL y manual sincronizados con `sgrai-api`, y `H19` retirado | **CORREGIDO** | 02/12/2026 21:20 | 08/12/2026 01:52 | fix(prevencion): regenerar OpenAPI y restaurar edicion de recursos en PATCH (BUG-H77-WEB-01) |
| `BUG-H77-WEB-02` | Control RBAC *Fail-Closed* frente a `AuthContext` (`auth.cargando`), condicionamiento de `autoLoad` y remoción de cabecera obsoleta `x-user-id` (CA-5) | Seguridad / RBAC / Contrato | Vista / Service DAL | Alta | Usuario autenticado vía cookie JWT o sin permisos de lectura/edición; contrato OpenAPI con `header?: never` | Navegación a `EventosPrevencionView` con `auth.cargando = true` o sin permiso; `PATCH` sin Bearer enviando `x-user-id`; suite RBAC | Bloqueo *Fail-Closed* hasta resolver `AuthContext`, sin ejecutar `GET`/socket sin permiso y envío exclusivo de `Authorization: Bearer` sin `x-user-id` | `[Ciclo 4 08/12/2026]`: *Fail-Closed* activo y `autoLoad` condicionado en `EventosPrevencionView.tsx`; `x-user-id` removido de `prevencionService.ts` (`7/7` View, `21/21` Service, `401`/`403` en vivo) | **CORREGIDO** | 02/12/2026 21:20 | 08/12/2026 01:52 | fix(prevencion): corregir observaciones QA BUG-H77-WEB-01 a 06 e integrar develop (HU-77) |
| `BUG-H77-WEB-03` | Preservación de salas WebSocket compartidas, manejo de tecla `Escape` Modal/Drawer, sincronización post-edición y visibilidad de `actualizadoPorId` (CA-4) | Tiempo Real / Ciclo de Vida | Hook / UI / Drawer | Alta | `KanbanBoard` y `EventosPrevencionView` compartiendo `getSocket()`; `ModalEditarEventoPrevencion` abierto sobre `EventoPrevencionDrawer` | Desmontaje secundario en `usePrevencionSocket.test.ts`; `hayModalAbierto` con `Escape`; `onSuccess(actualizado)`; `cargandoInventario` y `Última Edición Por` | Conteo de referencias evita `salir`/`leave` en socket compartido; `Escape` cierra solo el modal; Drawer actualiza con `actualizado` y muestra `actualizadoPorId`; `cargandoInventario` reactivo | `[Ciclo 4 08/12/2026]`: `suscribirSalasSocket`, `onPrevencionActualizada` en `KanbanBoard`, `hayModalAbierto`, `actualizadoPorId`, `setEventoSeleccionado(actualizado)` y `cargandoInventario = Boolean(isOpen)` verificados (`7/7` en `usePrevencionSocket.test.ts`) | **CORREGIDO** | 02/12/2026 21:20 | 08/12/2026 01:52 | fix(prevencion): corregir observaciones QA BUG-H77-WEB-01 a 06 e integrar develop (HU-77) |
| `BUG-H77-WEB-04` | Edición fluida de cantidad, renderizado de errores `400` por fila (`recursos.0.cantidad`), filtro de inventario (`esIndividual`), bloqueo en `409` y guarda doble-envío | Validación / Concurrencia / UX | Modal / Formulario | Alta | `ModalEditarEventoPrevencion` abierto con catálogo mixto (`esIndividual`, `NO_DISPONIBLE`, `EN_MANTENCION`) o conflicto `409` | Vaciado de input y entrada decimal `2.5`; duplicado; errores `fieldErrors['recursos.0.cantidad']`; `esIndividual: true`; rechazo `409`; doble `submit` | Permite vaciar input validando `/^\d+$/`; muestra error bajo fila `0`; filtra indisponibles y bloquea `esIndividual` en `1`; deshabilita controles ante `409` y evita doble `PATCH` con `submittingRef` | `[Ciclo 4 08/12/2026]`: Todas las validaciones de cantidad, filtro de bodega, bloqueo `esIndividual`, errores por fila, bloqueo `409` y `submittingRef` restauradas y aprobadas en `ModalEditarEventoPrevencion.test.tsx` (`7/7`, `682ms`) | **CORREGIDO** | 02/12/2026 21:20 | 08/12/2026 01:52 | fix(prevencion): regenerar OpenAPI y restaurar edicion de recursos en PATCH (BUG-H77-WEB-01) |
| `BUG-H77-WEB-05` | Cumplimiento de componentes institucionales (`<Heading>`, `<Button>`, `<InlineNotice>`, `<Chip>`) y humanización de enums (`GEMINI.md` §3) | Estándar UI / Calidad | Componentes Prevención | Media | Inspección estática y renderizado de `EventoPrevencionDrawer`, `EventosPrevencionTabla`, `EventosPrevencionFiltros` y `ModalEditarEventoPrevencion` | Revisión de etiquetas JSX, variantes de botón, `<InlineNotice>`, `<Chip>` y `formatearEstado(estado)` en filtros activos | Uso exclusivo de `<Heading>`, `<Button variant="teal">`/`"ghost"`, `<InlineNotice>`, `<Chip>` y humanización completa vía `estadoUtils.ts` | `[Ciclo 4 08/12/2026]`: UI migrada al estándar institucional y chips activos humanizados con `{formatearEstado(estado)}` en `EventosPrevencionFiltros.tsx:212` (`7/7` Filtros, `11/11` Drawer, `6/6` Tabla) | **CORREGIDO** | 02/12/2026 21:20 | 08/12/2026 01:52 | fix(prevencion): alinear contrato PATCH de prevencion con OpenAPI y limpiar filtros/manual (BUG-H77-WEB-01) |
| `BUG-H77-WEB-06` | Evidencia visual del manual `H77` (`GEMINI.md` §7), eliminación de warning `act(...)` y cobertura Vitest completa | Documentación / Pruebas | Manual / Suites Vitest | Media | Revisión de `docs/manuals/H77-editar-evento-prevencion.md`, `assets/H77-editar-evento-prevencion/` y ejecución verbose de suites Vitest | `file docs/manuals/assets/H77-editar-evento-prevencion/*`; ejecución de `EventosPrevencionView.test.tsx` y `ModalEditarEventoPrevencion.test.tsx` | Manual con capturas reales y pasos de recursos actualizados, `0` warnings `act(...)` y cobertura completa de fecha, recursos, `400` y RBAC | `[Ciclo 4 08/12/2026]`: Manual alineado con 3 capturas verificadas (`PNG`/`JPG`), `0` warnings `act(...)` en `EventosPrevencionView.test.tsx` (`7/7`, `526ms`) y `ModalEditarEventoPrevencion.test.tsx` completo (`7/7`, `682ms`) | **CORREGIDO** | 02/12/2026 21:20 | 08/12/2026 01:52 | fix(prevencion): regenerar OpenAPI y restaurar edicion de recursos en PATCH (BUG-H77-WEB-01) |
| `CP-H77-WEB-01` | Despliegue del botón `'Editar Preventivo'` en `EventoPrevencionDrawer` cuando `puedeEditar` es verdadero y el estado es activo (CA-1) | Funcional | Componente / Drawer | Crítica | Usuario con permiso `prevencion:eventos:crear` abre el detalle de evento activo | `evento.estado = 'EN_EJECUCION'`, `puedeEditar = true`, `onEditarEvento = vi.fn()` | Se renderiza el botón `'Editar Preventivo'` con ícono `Pencil` y al pulsar invoca `onEditarEvento(evento)` | `[Ciclo 4 08/12/2026]`: Botón `'Editar Preventivo'` renderizado y callback disparado correctamente en `EventoPrevencionDrawer.test.tsx` (`37ms`) | **APROBADO** | 02/12/2026 21:20 | 08/12/2026 01:52 | fix(prevencion): corregir observaciones QA BUG-H77-WEB-01 a 06 e integrar develop (HU-77) |
| `CP-H77-WEB-02` | Ocultamiento de la acción `'Editar Preventivo'` en `EventoPrevencionDrawer` cuando el evento está `COMPLETADA` o `CANCELADA` (CA-1, CA-3) | Regla de Negocio | Componente / Drawer | Crítica | Usuario con `puedeEditar = true` inspecciona un evento finalizado o cancelado | `evento.estado = 'COMPLETADA'` y `evento.estado = 'CANCELADA'` | El botón `'Editar Preventivo'` no se renderiza en el DOM del panel lateral | `[Ciclo 4 08/12/2026]`: Botón ausente del DOM en `COMPLETADA` y `CANCELADA` (`35ms` en `EventoPrevencionDrawer.test.tsx`) | **APROBADO** | 02/12/2026 21:20 | 08/12/2026 01:52 | feat(prevencion): implementar edicion de eventos de prevencion activos y mejoras de vista (HU-77) |
| `CP-H77-WEB-03` | Habilitación y deshabilitación del botón `'Editar'` en `EventosPrevencionTabla` sin propagar selección de fila (CA-1, CA-3) | Funcional / UX | Componente / Tabla | Alta | Tabla renderizada con eventos activos (`EN_EJECUCION`) y cerrados (`COMPLETADA`/`CANCELADA`) para usuario con `puedeEditar = true` | Fila 1 `EN_EJECUCION`, Fila 2 cerrado, clic en botón `Editar PREV-2026-0001` | Botón `<Button variant="teal">` activo en evento en ejecución, `disabled` en cerrado, clic dispara `onEditarEvento` sin `onSeleccionarEvento` | `[Ciclo 4 08/12/2026]`: Variante `teal`, `<Chip>` y aislamiento de propagación verificados en `EventosPrevencionTabla.test.tsx` (`35ms`) | **APROBADO** | 02/12/2026 21:20 | 08/12/2026 01:52 | fix(prevencion): corregir observaciones QA BUG-H77-WEB-01 a 06 e integrar develop (HU-77) |
| `CP-H77-WEB-04` | Precarga y edición de nombre, prioridad, descripción, fecha estimada y recursos materiales asignados al abrir `ModalEditarEventoPrevencion` (CA-2) | Funcional | Componente / Modal | Crítica | Modal abierto sobre evento `PREV-2026-0001` con catálogo de bodega mixto | `nombre`, `descripcion`, `fechaEstimadaFin`, `recursos: [{ recursoId: 'rec-1', cantidadAsignada: 10 }]`, más alta/edición/duplicado y `esIndividual` | El modal precarga planificación, fechas y recursos, filtra no disponibles, bloquea `esIndividual` en `1` y detecta duplicados | `[Ciclo 4 08/12/2026]`: Precarga completa, filtrado de `EN_MANTENCION`/`NO_DISPONIBLE`, edición libre de cantidades, bloqueo `esIndividual = 1` y detección de duplicados aprobados en `ModalEditarEventoPrevencion.test.tsx` (`139ms` y `125ms`) | **APROBADO** | 02/12/2026 21:20 | 08/12/2026 01:52 | fix(prevencion): regenerar OpenAPI y restaurar edicion de recursos en PATCH (BUG-H77-WEB-01) |
| `CP-H77-WEB-05` | Bloqueo de envío en cliente mediante Zod cuando no se ha modificado ningún campo (CA-2) | Validación | Modal / Schema Zod | Alta | Modal abierto con datos iniciales sin cambios del usuario | Clic directo en `"Guardar Cambios"` sin alterar campos | `editarEventoPrevencionSchema` rechaza con mensaje `"Debe modificar al menos un campo antes de guardar los cambios."` sin invocar al servicio | `[Ciclo 4 08/12/2026]`: Mensaje en `<InlineNotice>` desplegado y `editarEventoPrevencion` no invocado (`157ms`) | **APROBADO** | 02/12/2026 21:20 | 08/12/2026 01:52 | feat(prevencion): implementar edicion de eventos de prevencion activos y mejoras de vista (HU-77) |
| `CP-H77-WEB-06` | Validación cliente Zod ante descripción de tareas inferior a 5 caracteres (CA-2) | Validación | Modal / Schema Zod | Alta | Modal abierto sobre evento activo | `descripcion: 'abc'` y clic en `"Guardar Cambios"` | Se muestra error inline `"La descripción de tareas debe tener al menos 5 caracteres."` y se aborta el envío | `[Ciclo 4 08/12/2026]`: Validación inline desplegada y servicio no llamado (`58ms`) | **APROBADO** | 02/12/2026 21:20 | 08/12/2026 01:52 | feat(prevencion): implementar edicion de eventos de prevencion activos y mejoras de vista (HU-77) |
| `CP-H77-WEB-07` | Envío parcial con solo los campos modificados (incluyendo `fechaEstimadaFin: null`), toast de confirmación y cierre del modal en `200 OK` (CA-2) | Integración UI | Modal / Service | Crítica | Modal abierto; `editarEventoPrevencion` resuelve con objeto actualizado | Limpiar `fechaEstimadaFin` a `null` sin alterar otros campos ni recursos | Envía payload parcial exacto `{ fechaEstimadaFin: null }`, cierra modal e invoca callbacks | `[Ciclo 4 08/12/2026]`: Envío parcial de `fechaEstimadaFin: null` y cierre verificados en `ModalEditarEventoPrevencion.test.tsx` (`67ms`) | **APROBADO** | 02/12/2026 21:20 | 08/12/2026 01:52 | fix(prevencion): regenerar OpenAPI y restaurar edicion de recursos en PATCH (BUG-H77-WEB-01) |
| `CP-H77-WEB-08` | Retención del modal abierto, errores `400` por fila (`recursos.0.cantidad`), deshabilitación en `409 ESTADO_BLOQUEADO` y guarda anti doble-envío (CA-2, CA-3) | Manejo de Errores / Concurrencia | Modal / UI | Crítica | Evento rechazado con `400` anidado o `409 ESTADO_BLOQUEADO` y envíos consecutivos | `fieldErrors['recursos.0.cantidad']`, rechazo `409` y doble `submit` consecutivo | Muestra error bajo fila `0`, bloquea controles tras `409`, evita doble `PATCH` y retiene el modal | `[Ciclo 4 08/12/2026]`: Errores por fila (`53ms`), prevención de doble envío y bloqueo post-`409` (`81ms`) aprobados en `ModalEditarEventoPrevencion.test.tsx` | **APROBADO** | 02/12/2026 21:20 | 08/12/2026 01:52 | fix(prevencion): regenerar OpenAPI y restaurar edicion de recursos en PATCH (BUG-H77-WEB-01) |
| `CP-H77-WEB-09` | Consumo de `PATCH /api/eventos-atp/prevencion/{id}` en capa DAL y clasificación de errores `409` (`ESTADO_BLOQUEADO`, `STOCK_INSUFICIENTE`) y `403` (CA-3, CA-5) | Pruebas Unitarias | Service DAL | Crítica | Mock de `apiClient.PATCH` con Bearer token en `prevencionService.test.ts` | Respuestas simuladas `200 OK`, `409` estado, `409` stock insuficiente y `403 Forbidden` | Retorna DTO en `200`, clasifica conflictos `409` y preserva mensaje `403` | `[Ciclo 4 08/12/2026]`: `4/4` pruebas unitarias de `editarEventoPrevencion` aprobadas (`21/21` en `prevencionService.test.ts`, `17ms`) | **APROBADO** | 02/12/2026 21:20 | 08/12/2026 01:52 | fix(prevencion): regenerar OpenAPI y restaurar edicion de recursos en PATCH (BUG-H77-WEB-01) |
| `CP-H77-WEB-10` | Suscripción al evento WebSocket `prevencion:actualizada` en `usePrevencionSocket` y conteo de referencias entre salas operativas | Tiempo Real | Hook / Socket.io | Alta | Hook `usePrevencionSocket` montado con `onEventoActualizado` y consumidores simultáneos | Emisión simulada `'prevencion:actualizada'` y desmontaje parcial de consumidor secundario | Invoca `onEventoActualizado` y preserva suscripción activa en salas compartidas mediante `suscribirSalasSocket` | `[Ciclo 4 08/12/2026]`: `7/7` pruebas en `usePrevencionSocket.test.ts` aprobadas (`49ms`) | **APROBADO** | 02/12/2026 21:20 | 08/12/2026 01:52 | fix(prevencion): corregir observaciones QA BUG-H77-WEB-01 a 06 e integrar develop (HU-77) |
| `CP-H77-WEB-11` | Prueba HTTP en vivo `PATCH /api/eventos-atp/prevencion/{id}` (`200 OK`) actualizando descripción, prioridad, fecha y recursos con auditoría (CA-2, CA-4) | Integración API / cURL | Backend / DB | Crítica | `sgrai-api` rama HU-77 activo en `http://localhost:3001` con token JWT de `encargado@valdivia.cl` | `PATCH .../91d99083-...` con `descripcion`, `prioridad: "CRITICA"`, `fechaEstimadaFin` y `recursos` (`10` Sacos de Arena H41) | API responde `200 OK` actualizando todos los campos incluidos `recursos`, `actualizadoPorId` y `actualizadoEn` | `[Ciclo 4 08/12/2026]`: **`200 OK` verificado en vivo** (`actualizadoEn: "2026-12-08T04:49:29.303Z"`, `Sacos de Arena H41: 10`); fixture restaurado (`recursos: []`) | **APROBADO** | 02/12/2026 21:20 | 08/12/2026 01:52 | fix(eventos-atp): restaurar edicion de recursos con inventario hibrido y emitir recurso:actualizado (HU-77) |
| `CP-H77-WEB-12` | Prueba HTTP en vivo `409 Conflict` ante evento `COMPLETADA`, `CANCELADA`, sobregiro de stock y bloqueo `400` de activo `esIndividual` (CA-3) | Integración API / cURL | Backend / Negocio | Crítica | Eventos sembrados `PREV-2026-9003` (`COMPLETADA`), `PREV-2026-9004` (`CANCELADA`), `Sacos de Arena H41` e individual `Motobomba Caudal 4"` | `PATCH` sobre `...9003`, `...9004`, `Sacos de Arena` (`99999`) y `Motobomba` (`cantidad: 2`) | `409 Conflict` para estados terminales y sobregiro de stock; `400 Bad Request` para cantidad `> 1` en recurso individual | `[Ciclo 4 08/12/2026]`: Verificado en vivo en los 4 escenarios (`409` en `COMPLETADA`, `CANCELADA` y sobregiro `"Solicitado adicional: 99989, Disponible: 290."`; `400` en individual `> 1`) | **APROBADO** | 02/12/2026 21:20 | 08/12/2026 01:52 | fix(eventos-atp): restaurar edicion de recursos con inventario hibrido y emitir recurso:actualizado (HU-77) |
| `CP-H77-WEB-13` | Prueba HTTP en vivo de seguridad RBAC (`401` sin JWT, `403` Call Center / Supervisor) y validaciones `400` (`recursos.0.cantidad`, `{}`) / `404` (CA-5) | Seguridad / Contrato / cURL | Backend / Auth | Crítica | Tokens JWT de `callcenter@valdivia.cl`, `supervisor@valdivia.cl` y `encargado@valdivia.cl` | `PATCH` sin `Authorization` (con `x-user-id`), tokens sin `prevencion:eventos:crear`, `{}` vacío, `recursos.0.cantidad: 0` y UUID inexistente | `401 Unauthorized`, `403 Forbidden` (`'prevencion:eventos:crear'`), `400 Bad Request` por campo y `404 Not Found` | `[Ciclo 4 08/12/2026]`: Códigos `401`, `403` (`'prevencion:eventos:crear'`), `400` (`recursos.0.cantidad` y `{}` citando `recursos`) y `404` verificados en vivo | **APROBADO** | 02/12/2026 21:20 | 08/12/2026 01:52 | fix(eventos-atp): restaurar edicion de recursos con inventario hibrido y emitir recurso:actualizado (HU-77) |
| `CP-H77-WEB-14` | Verificación de análisis estático (`lint`), tipos (`tsc`), tipografía local (`next/font/local`), build productivo y regresión global Vitest | Calidad / Build / CI | Proyecto Completo | Crítica | Rama `feature/H77-editar-evento-prevencion` sincronizada con `origin/develop` | `npm run lint`, `npx tsc --noEmit`, `grep -rn "next/font/google" src`, `npm run build`, `npm test -- --run`, `git merge-tree origin/develop HEAD` | Código de salida `0` en todos los pipelines sin regresiones, sin Google Fonts ni conflictos con `develop` | `[Ciclo 4 08/12/2026]`: `lint` (`Exit 0`, `5` warnings preexistentes en otros módulos), `tsc` (`Exit 0`), sin Google Fonts, `next build` (`51` rutas, `Exit 0`), `git merge-tree` (`Exit 0`) y `177/177` (`1391/1391` en `33.45s`) | **APROBADO** | 02/12/2026 21:20 | 08/12/2026 01:52 | fix(prevencion): regenerar OpenAPI y restaurar edicion de recursos en PATCH (BUG-H77-WEB-01) |

---

## 4. Bloque TSV

````tsv
ID Caso	Título del Caso de Prueba	Tipo de Prueba	Nivel	Prioridad	Precondición	Datos de Prueba (Payload / Headers / Query)	Resultado Esperado	Resultado Obtenido	Estado	Fecha / Hora Ejecución	Fecha / Hora Re-Test	Solución / Commit
BUG-H77-WEB-01	Sincronización con origin/develop, alineación de estado canónico EN_EJECUCION y contrato de recursos en PATCH /api/eventos-atp/prevencion/{id}	Integración / Contrato	Rama / API / UI	Crítica	Rama feature/H77-editar-evento-prevencion en web y api, servidor vivo en http://localhost:3001	git merge-tree origin/develop HEAD; GET /openapi.json; GET ?estado=EN_EJECUCION; revisión de api-generated.d.ts, Modal, DAL y manual	0 conflictos de merge, EN_EJECUCION unificado y contrato recursos alineado de punta a punta entre OpenAPI, api-generated.d.ts, prevencionService, Modal y manual (CA-2)	[Ciclo 4 08/12/2026]: Merge limpio (Exit 0), api-generated.d.ts regenerado con recursos y EN_EJECUCION, Modal/Schema/DAL y manual sincronizados con sgrai-api, y H19 retirado	CORREGIDO	02/12/2026 21:20	08/12/2026 01:52	fix(prevencion): regenerar OpenAPI y restaurar edicion de recursos en PATCH (BUG-H77-WEB-01)
BUG-H77-WEB-02	Control RBAC Fail-Closed frente a AuthContext (auth.cargando), condicionamiento de autoLoad y remoción de cabecera obsoleta x-user-id (CA-5)	Seguridad / RBAC / Contrato	Vista / Service DAL	Alta	Usuario autenticado vía cookie JWT o sin permisos de lectura/edición; contrato OpenAPI con header?: never	Navegación a EventosPrevencionView con auth.cargando = true o sin permiso; PATCH sin Bearer enviando x-user-id; suite RBAC	Bloqueo Fail-Closed hasta resolver AuthContext, sin ejecutar GET/socket sin permiso y envío exclusivo de Authorization: Bearer sin x-user-id	[Ciclo 4 08/12/2026]: Fail-Closed activo y autoLoad condicionado en EventosPrevencionView.tsx; x-user-id removido de prevencionService.ts (7/7 View, 21/21 Service, 401/403 en vivo)	CORREGIDO	02/12/2026 21:20	08/12/2026 01:52	fix(prevencion): corregir observaciones QA BUG-H77-WEB-01 a 06 e integrar develop (HU-77)
BUG-H77-WEB-03	Preservación de salas WebSocket compartidas, manejo de tecla Escape Modal/Drawer, sincronización post-edición y visibilidad de actualizadoPorId (CA-4)	Tiempo Real / Ciclo de Vida	Hook / UI / Drawer	Alta	KanbanBoard y EventosPrevencionView compartiendo getSocket(); ModalEditarEventoPrevencion abierto sobre EventoPrevencionDrawer	Desmontaje secundario en usePrevencionSocket.test.ts; hayModalAbierto con Escape; onSuccess(actualizado); cargandoInventario y Última Edición Por	Conteo de referencias evita salir/leave en socket compartido; Escape cierra solo el modal; Drawer actualiza con actualizado y muestra actualizadoPorId; cargandoInventario reactivo	[Ciclo 4 08/12/2026]: suscribirSalasSocket, onPrevencionActualizada en KanbanBoard, hayModalAbierto, actualizadoPorId, setEventoSeleccionado(actualizado) y cargandoInventario = Boolean(isOpen) verificados (7/7 en usePrevencionSocket.test.ts)	CORREGIDO	02/12/2026 21:20	08/12/2026 01:52	fix(prevencion): corregir observaciones QA BUG-H77-WEB-01 a 06 e integrar develop (HU-77)
BUG-H77-WEB-04	Edición fluida de cantidad, renderizado de errores 400 por fila (recursos.0.cantidad), filtro de inventario (esIndividual), bloqueo en 409 y guarda doble-envío	Validación / Concurrencia / UX	Modal / Formulario	Alta	ModalEditarEventoPrevencion abierto con catálogo mixto (esIndividual, NO_DISPONIBLE, EN_MANTENCION) o conflicto 409	Vaciado de input y entrada decimal 2.5; duplicado; errores fieldErrors['recursos.0.cantidad']; esIndividual: true; rechazo 409; doble submit	Permite vaciar input validando /^\d+$/; muestra error bajo fila 0; filtra indisponibles y bloquea esIndividual en 1; deshabilita controles ante 409 y evita doble PATCH con submittingRef	[Ciclo 4 08/12/2026]: Todas las validaciones de cantidad, filtro de bodega, bloqueo esIndividual, errores por fila, bloqueo 409 y submittingRef restauradas y aprobadas en ModalEditarEventoPrevencion.test.tsx (7/7, 682ms)	CORREGIDO	02/12/2026 21:20	08/12/2026 01:52	fix(prevencion): regenerar OpenAPI y restaurar edicion de recursos en PATCH (BUG-H77-WEB-01)
BUG-H77-WEB-05	Cumplimiento de componentes institucionales (Heading, Button, InlineNotice, Chip) y humanización de enums (GEMINI.md §3)	Estándar UI / Calidad	Componentes Prevención	Media	Inspección estática y renderizado de EventoPrevencionDrawer, EventosPrevencionTabla, EventosPrevencionFiltros y ModalEditarEventoPrevencion	Revisión de etiquetas JSX, variantes de botón, InlineNotice, Chip y formatearEstado(estado) en filtros activos	Uso exclusivo de Heading, Button variant="teal"/"ghost", InlineNotice, Chip y humanización completa vía estadoUtils.ts	[Ciclo 4 08/12/2026]: UI migrada al estándar institucional y chips activos humanizados con {formatearEstado(estado)} en EventosPrevencionFiltros.tsx:212 (7/7 Filtros, 11/11 Drawer, 6/6 Tabla)	CORREGIDO	02/12/2026 21:20	08/12/2026 01:52	fix(prevencion): alinear contrato PATCH de prevencion con OpenAPI y limpiar filtros/manual (BUG-H77-WEB-01)
BUG-H77-WEB-06	Evidencia visual del manual H77 (GEMINI.md §7), eliminación de warning act(...) y cobertura Vitest completa	Documentación / Pruebas	Manual / Suites Vitest	Media	Revisión de docs/manuals/H77-editar-evento-prevencion.md, assets/H77-editar-evento-prevencion/ y ejecución verbose de suites Vitest	file docs/manuals/assets/H77-editar-evento-prevencion/*; ejecución de EventosPrevencionView.test.tsx y ModalEditarEventoPrevencion.test.tsx	Manual con capturas reales y pasos de recursos actualizados, 0 warnings act(...) y cobertura completa de fecha, recursos, 400 y RBAC	[Ciclo 4 08/12/2026]: Manual alineado con 3 capturas verificadas (PNG/JPG), 0 warnings act(...) en EventosPrevencionView.test.tsx (7/7, 526ms) y ModalEditarEventoPrevencion.test.tsx completo (7/7, 682ms)	CORREGIDO	02/12/2026 21:20	08/12/2026 01:52	fix(prevencion): regenerar OpenAPI y restaurar edicion de recursos en PATCH (BUG-H77-WEB-01)
CP-H77-WEB-01	Despliegue del botón 'Editar Preventivo' en EventoPrevencionDrawer cuando puedeEditar es verdadero y el estado es activo (CA-1)	Funcional	Componente / Drawer	Crítica	Usuario con permiso prevencion:eventos:crear abre el detalle de evento activo	evento.estado = 'EN_EJECUCION', puedeEditar = true, onEditarEvento = vi.fn()	Se renderiza el botón 'Editar Preventivo' con ícono Pencil y al pulsar invoca onEditarEvento(evento)	[Ciclo 4 08/12/2026]: Botón 'Editar Preventivo' renderizado y callback disparado correctamente en EventoPrevencionDrawer.test.tsx (37ms)	APROBADO	02/12/2026 21:20	08/12/2026 01:52	fix(prevencion): corregir observaciones QA BUG-H77-WEB-01 a 06 e integrar develop (HU-77)
CP-H77-WEB-02	Ocultamiento de la acción 'Editar Preventivo' en EventoPrevencionDrawer cuando el evento está COMPLETADA o CANCELADA (CA-1, CA-3)	Regla de Negocio	Componente / Drawer	Crítica	Usuario con puedeEditar = true inspecciona un evento finalizado o cancelado	evento.estado = 'COMPLETADA' y evento.estado = 'CANCELADA'	El botón 'Editar Preventivo' no se renderiza en el DOM del panel lateral	[Ciclo 4 08/12/2026]: Botón ausente del DOM en COMPLETADA y CANCELADA (35ms en EventoPrevencionDrawer.test.tsx)	APROBADO	02/12/2026 21:20	08/12/2026 01:52	feat(prevencion): implementar edicion de eventos de prevencion activos y mejoras de vista (HU-77)
CP-H77-WEB-03	Habilitación y deshabilitación del botón 'Editar' en EventosPrevencionTabla sin propagar selección de fila (CA-1, CA-3)	Funcional / UX	Componente / Tabla	Alta	Tabla renderizada con eventos activos (EN_EJECUCION) y cerrados (COMPLETADA/CANCELADA) para usuario con puedeEditar = true	Fila 1 EN_EJECUCION, Fila 2 cerrado, clic en botón Editar PREV-2026-0001	Botón Button variant="teal" activo en evento en ejecución, disabled en cerrado, clic dispara onEditarEvento sin onSeleccionarEvento	[Ciclo 4 08/12/2026]: Variante teal, Chip y aislamiento de propagación verificados en EventosPrevencionTabla.test.tsx (35ms)	APROBADO	02/12/2026 21:20	08/12/2026 01:52	fix(prevencion): corregir observaciones QA BUG-H77-WEB-01 a 06 e integrar develop (HU-77)
CP-H77-WEB-04	Precarga y edición de nombre, prioridad, descripción, fecha estimada y recursos materiales asignados al abrir ModalEditarEventoPrevencion (CA-2)	Funcional	Componente / Modal	Crítica	Modal abierto sobre evento PREV-2026-0001 con catálogo de bodega mixto	nombre, descripcion, fechaEstimadaFin, recursos: [{ recursoId: 'rec-1', cantidadAsignada: 10 }], más alta/edición/duplicado y esIndividual	El modal precarga planificación, fechas y recursos, filtra no disponibles, bloquea esIndividual en 1 y detecta duplicados	[Ciclo 4 08/12/2026]: Precarga completa, filtrado de EN_MANTENCION/NO_DISPONIBLE, edición libre de cantidades, bloqueo esIndividual = 1 y detección de duplicados aprobados en ModalEditarEventoPrevencion.test.tsx (139ms y 125ms)	APROBADO	02/12/2026 21:20	08/12/2026 01:52	fix(prevencion): regenerar OpenAPI y restaurar edicion de recursos en PATCH (BUG-H77-WEB-01)
CP-H77-WEB-05	Bloqueo de envío en cliente mediante Zod cuando no se ha modificado ningún campo (CA-2)	Validación	Modal / Schema Zod	Alta	Modal abierto con datos iniciales sin cambios del usuario	Clic directo en "Guardar Cambios" sin alterar campos	editarEventoPrevencionSchema rechaza con mensaje "Debe modificar al menos un campo antes de guardar los cambios." sin invocar al servicio	[Ciclo 4 08/12/2026]: Mensaje en InlineNotice desplegado y editarEventoPrevencion no invocado (157ms)	APROBADO	02/12/2026 21:20	08/12/2026 01:52	feat(prevencion): implementar edicion de eventos de prevencion activos y mejoras de vista (HU-77)
CP-H77-WEB-06	Validación cliente Zod ante descripción de tareas inferior a 5 caracteres (CA-2)	Validación	Modal / Schema Zod	Alta	Modal abierto sobre evento activo	descripcion: 'abc' y clic en "Guardar Cambios"	Se muestra error inline "La descripción de tareas debe tener al menos 5 caracteres." y se aborta el envío	[Ciclo 4 08/12/2026]: Validación inline desplegada y servicio no llamado (58ms)	APROBADO	02/12/2026 21:20	08/12/2026 01:52	feat(prevencion): implementar edicion de eventos de prevencion activos y mejoras de vista (HU-77)
CP-H77-WEB-07	Envío parcial con solo los campos modificados (incluyendo fechaEstimadaFin: null), toast de confirmación y cierre del modal en 200 OK (CA-2)	Integración UI	Modal / Service	Crítica	Modal abierto; editarEventoPrevencion resuelve con objeto actualizado	Limpiar fechaEstimadaFin a null sin alterar otros campos ni recursos	Envía payload parcial exacto { fechaEstimadaFin: null }, cierra modal e invoca callbacks	[Ciclo 4 08/12/2026]: Envío parcial de fechaEstimadaFin: null y cierre verificados en ModalEditarEventoPrevencion.test.tsx (67ms)	APROBADO	02/12/2026 21:20	08/12/2026 01:52	fix(prevencion): regenerar OpenAPI y restaurar edicion de recursos en PATCH (BUG-H77-WEB-01)
CP-H77-WEB-08	Retención del modal abierto, errores 400 por fila (recursos.0.cantidad), deshabilitación en 409 ESTADO_BLOQUEADO y guarda anti doble-envío (CA-2, CA-3)	Manejo de Errores / Concurrencia	Modal / UI	Crítica	Evento rechazado con 400 anidado o 409 ESTADO_BLOQUEADO y envíos consecutivos	fieldErrors['recursos.0.cantidad'], rechazo 409 y doble submit consecutivo	Muestra error bajo fila 0, bloquea controles tras 409, evita doble PATCH y retiene el modal	[Ciclo 4 08/12/2026]: Errores por fila (53ms), prevención de doble envío y bloqueo post-409 (81ms) aprobados en ModalEditarEventoPrevencion.test.tsx	APROBADO	02/12/2026 21:20	08/12/2026 01:52	fix(prevencion): regenerar OpenAPI y restaurar edicion de recursos en PATCH (BUG-H77-WEB-01)
CP-H77-WEB-09	Consumo de PATCH /api/eventos-atp/prevencion/{id} en capa DAL y clasificación de errores 409 (ESTADO_BLOQUEADO, STOCK_INSUFICIENTE) y 403 (CA-3, CA-5)	Pruebas Unitarias	Service DAL	Crítica	Mock de apiClient.PATCH con Bearer token en prevencionService.test.ts	Respuestas simuladas 200 OK, 409 estado, 409 stock insuficiente y 403 Forbidden	Retorna DTO en 200, clasifica conflictos 409 y preserva mensaje 403	[Ciclo 4 08/12/2026]: 4/4 pruebas unitarias de editarEventoPrevencion aprobadas (21/21 en prevencionService.test.ts, 17ms)	APROBADO	02/12/2026 21:20	08/12/2026 01:52	fix(prevencion): regenerar OpenAPI y restaurar edicion de recursos en PATCH (BUG-H77-WEB-01)
CP-H77-WEB-10	Suscripción al evento WebSocket prevencion:actualizada en usePrevencionSocket y conteo de referencias entre salas operativas	Tiempo Real	Hook / Socket.io	Alta	Hook usePrevencionSocket montado con onEventoActualizado y consumidores simultáneos	Emisión simulada 'prevencion:actualizada' y desmontaje parcial de consumidor secundario	Invoca onEventoActualizado y preserva suscripción activa en salas compartidas mediante suscribirSalasSocket	[Ciclo 4 08/12/2026]: 7/7 pruebas en usePrevencionSocket.test.ts aprobadas (49ms)	APROBADO	02/12/2026 21:20	08/12/2026 01:52	fix(prevencion): corregir observaciones QA BUG-H77-WEB-01 a 06 e integrar develop (HU-77)
CP-H77-WEB-11	Prueba HTTP en vivo PATCH /api/eventos-atp/prevencion/{id} (200 OK) actualizando descripción, prioridad, fecha y recursos con auditoría (CA-2, CA-4)	Integración API / cURL	Backend / DB	Crítica	sgrai-api rama HU-77 activo en http://localhost:3001 con token JWT de encargado@valdivia.cl	PATCH .../91d99083-... con descripcion, prioridad: "CRITICA", fechaEstimadaFin y recursos (10 Sacos de Arena H41)	API responde 200 OK actualizando todos los campos incluidos recursos, actualizadoPorId y actualizadoEn	[Ciclo 4 08/12/2026]: 200 OK verificado en vivo (actualizadoEn: "2026-12-08T04:49:29.303Z", Sacos de Arena H41: 10); fixture restaurado (recursos: [])	APROBADO	02/12/2026 21:20	08/12/2026 01:52	fix(eventos-atp): restaurar edicion de recursos con inventario hibrido y emitir recurso:actualizado (HU-77)
CP-H77-WEB-12	Prueba HTTP en vivo 409 Conflict ante evento COMPLETADA, CANCELADA, sobregiro de stock y bloqueo 400 de activo esIndividual (CA-3)	Integración API / cURL	Backend / Negocio	Crítica	Eventos sembrados PREV-2026-9003 (COMPLETADA), PREV-2026-9004 (CANCELADA), Sacos de Arena H41 e individual Motobomba Caudal 4"	PATCH sobre ...9003, ...9004, Sacos de Arena (99999) y Motobomba (cantidad: 2)	409 Conflict para estados terminales y sobregiro de stock; 400 Bad Request para cantidad > 1 en recurso individual	[Ciclo 4 08/12/2026]: Verificado en vivo en los 4 escenarios (409 en COMPLETADA, CANCELADA y sobregiro "Solicitado adicional: 99989, Disponible: 290."; 400 en individual > 1)	APROBADO	02/12/2026 21:20	08/12/2026 01:52	fix(eventos-atp): restaurar edicion de recursos con inventario hibrido y emitir recurso:actualizado (HU-77)
CP-H77-WEB-13	Prueba HTTP en vivo de seguridad RBAC (401 sin JWT, 403 Call Center / Supervisor) y validaciones 400 (recursos.0.cantidad, {}) / 404 (CA-5)	Seguridad / Contrato / cURL	Backend / Auth	Crítica	Tokens JWT de callcenter@valdivia.cl, supervisor@valdivia.cl y encargado@valdivia.cl	PATCH sin Authorization (con x-user-id), tokens sin prevencion:eventos:crear, {} vacío, recursos.0.cantidad: 0 y UUID inexistente	401 Unauthorized, 403 Forbidden ('prevencion:eventos:crear'), 400 Bad Request por campo y 404 Not Found	[Ciclo 4 08/12/2026]: Códigos 401, 403 ('prevencion:eventos:crear'), 400 (recursos.0.cantidad y {} citando recursos) y 404 verificados en vivo	APROBADO	02/12/2026 21:20	08/12/2026 01:52	fix(eventos-atp): restaurar edicion de recursos con inventario hibrido y emitir recurso:actualizado (HU-77)
CP-H77-WEB-14	Verificación de análisis estático (lint), tipos (tsc), tipografía local (next/font/local), build productivo y regresión global Vitest	Calidad / Build / CI	Proyecto Completo	Crítica	Rama feature/H77-editar-evento-prevencion sincronizada con origin/develop	npm run lint, npx tsc --noEmit, grep -rn "next/font/google" src, npm run build, npm test -- --run, git merge-tree origin/develop HEAD	Código de salida 0 en todos los pipelines sin regresiones, sin Google Fonts ni conflictos con develop	[Ciclo 4 08/12/2026]: lint (Exit 0, 5 warnings preexistentes en otros módulos), tsc (Exit 0), sin Google Fonts, next build (51 rutas, Exit 0), git merge-tree (Exit 0) y 177/177 (1391/1391 en 33.45s)	APROBADO	02/12/2026 21:20	08/12/2026 01:52	fix(prevencion): regenerar OpenAPI y restaurar edicion de recursos en PATCH (BUG-H77-WEB-01)
````

---

## 5. Guía de Ejecución Paso a Paso y Evidencias Técnicas Replicables (Ciclo 4 — Re-Test Final)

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

**Evidencia real obtenida (`08/12/2026`):**
```text
 ✓ src/services/__tests__/prevencionService.test.ts (21 tests) 17ms
 ✓ src/hooks/__tests__/usePrevencionSocket.test.ts (7 tests) 49ms
 ✓ src/components/mando/prevencion/__tests__/EventosPrevencionFiltros.test.tsx (7 tests) 308ms
 ✓ src/components/mando/prevencion/__tests__/EventosPrevencionTabla.test.tsx (6 tests) 335ms
 ✓ src/hooks/__tests__/useEventosPrevencion.test.ts (7 tests) 768ms
 ✓ src/components/mando/prevencion/__tests__/EventoPrevencionDrawer.test.tsx (11 tests) 528ms
 ✓ src/components/mando/prevencion/__tests__/EventosPrevencionView.test.tsx (7 tests) 526ms
 ✓ src/components/mando/prevencion/__tests__/ModalEditarEventoPrevencion.test.tsx (7 tests) 682ms

 Test Files  8 passed (8)
      Tests  73 passed (73)
   Duration  2.62s
```
*(0 advertencias `act(...)` en `stderr`.)*

#### Ejecución filtrada por patrón con `npm test -- -t "..."`
```bash
npm test -- -t "ModalEditarEventoPrevencion"
```

**Evidencia real obtenida (`08/12/2026`):**
```text
 Test Files  1 passed | 176 skipped (177)
      Tests  7 passed | 1384 skipped (1391)
   Duration  25.20s
```

#### Suite completa del repositorio (`sgrai-web`)
```bash
npm test -- --run
```

**Evidencia real obtenida (`08/12/2026`):**
```text
 Test Files  177 passed (177)
      Tests  1391 passed (1391)
   Duration  33.45s
```

### 5.2. Análisis Estático, Tipado, Compilación, Manuales e Integración Git

```bash
npm run lint
npx tsc --noEmit
grep -rn "next/font/google" src || echo "OK: sin Google Fonts"
npm run build
git merge-tree --write-tree origin/develop HEAD
git -C ../api merge-tree --write-tree origin/develop HEAD
ls docs/manuals/H19* 2>/dev/null || echo "OK: H19 removed"
file docs/manuals/assets/H77-editar-evento-prevencion/*
```

**Evidencia real obtenida (`08/12/2026`):**
```text
npm run lint
# src/components/mando/drawer/IncidenteMisionesSection.tsx: 2 warnings preexistentes
# src/hooks/__tests__/useIncidentesKanban.test.ts: 3 warnings preexistentes
# ✖ 5 problems (0 errors, 5 warnings) — Exit code 0

npx tsc --noEmit             # Exit code 0
grep -rn "next/font/google"  # OK: sin Google Fonts
npm run build                # Next.js 16.3.4 (webpack): Compiled successfully in 7.7s; Finished TypeScript in 10.5s; Generating static pages (51/51) in 1200ms (Exit code 0)
git merge-tree (web & api)   # Exit code 0 en ambos repositorios (0 conflictos)
ls docs/manuals/H19*         # OK: H19 removed
file docs/manuals/assets/... # 01-tabla-eventos-prevencion.png (PNG 1024x510), 02-drawer-editar-preventivo.jpg (JPEG 1024x512), 03-modal-editar-preventivo.jpg (JPEG 1024x513)
```

### 5.3. Contrastación OpenAPI y Pruebas HTTP/JSON en Vivo con cURL (`http://localhost:3001`)

#### Verificación del esquema OpenAPI vivo vs `src/types/api-generated.d.ts` (`BUG-H77-WEB-01`)
```bash
curl -s "http://localhost:3001/openapi.json" | node -e "
const d=JSON.parse(require('fs').readFileSync(0,'utf8'));
const p=d.paths?.['/api/eventos-atp/prevencion/{id}']?.patch;
console.log(JSON.stringify({desc:p?.description, keys:Object.keys(p?.requestBody?.content?.['application/json']?.schema?.properties||{})}));
"
```

**Respuesta real obtenida (`08/12/2026`):**
```json
{"desc":"Permite modificar nombre, descripción de tareas, prioridad, fecha estimada de finalización y recursos materiales vinculados a un evento de prevención activo (PLANIFICADA o EN_EJECUCION). Bloquea con 409 Conflict si el evento está COMPLETADA, CANCELADA o inactivo. Registra auditoría (actualizado_en, actualizado_por_id) y sincroniza inventario y misión asociada.","keys":["nombre","descripcion","prioridad","fechaEstimadaFin","recursos"]}
```
*(Coincidencia exacta 1:1 con `src/types/api-generated.d.ts:8440-8491` en `sgrai-web`.)*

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

#### Escenario A: Listado `EN_EJECUCION` y actualización `200 OK` con `recursos`, fecha y auditoría (`CP-H77-WEB-11`)
```bash
curl -s -H "Authorization: Bearer $ENC_TOKEN" "http://localhost:3001/api/eventos-atp/prevencion?estado=EN_EJECUCION"

curl -i -s -X PATCH "http://localhost:3001/api/eventos-atp/prevencion/91d99083-b0a4-4a23-a269-1df58dd60dbb" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ENC_TOKEN" \
  -d '{"descripcion":"Despeje urgente de rejillas y monitoreo de caudal ante frente meteorológico.","prioridad":"CRITICA","fechaEstimadaFin":"2026-12-10T18:00:00.000Z","recursos":[{"recursoId":"f4150000-0000-4000-8000-000000000009","cantidad":10}]}'
```

**Respuestas reales obtenidas (`08/12/2026`):**
```json
{"total":1,"codigo":"PREV-2026-9001","estado":"EN_EJECUCION"}
```
```http
HTTP/1.1 200 OK
{"message":"Evento de prevención actualizado exitosamente.","data":{"id":"91d99083-b0a4-4a23-a269-1df58dd60dbb","codigo":"PREV-2026-0001","nombre":"Limpieza y monitoreo de sumideros en Angachilla","descripcion":"Despeje urgente de rejillas y monitoreo de caudal ante frente meteorológico.","sector":"Humedal Angachilla","direccionTexto":"Av. Simpson con Los Robles","prioridad":"CRITICA","estado":"PLANIFICADA","latitud":-39.8456,"longitud":-73.2389,"puntoCritico":null,"delegacion":{"id":"30000000-0000-4000-8000-000000000001","codigo":"DEL_NORTE","nombre":"Delegación Municipal Norte"},"mision":null,"patrulla":null,"recursos":[{"recursoId":"f4150000-0000-4000-8000-000000000009","nombre":"Sacos de Arena H41","cantidadAsignada":10}],"fechaEstimadaFin":"2026-12-10T18:00:00.000Z","eventoAtpId":null,"creadoPorId":"00000000-0000-4000-8000-000000000003","actualizadoPorId":"00000000-0000-4000-8000-000000000003","creadoEn":"2026-10-05T06:45:50.867Z","actualizadoEn":"2026-12-08T04:49:29.303Z"}}
```
*(El registro fue restaurado a `prioridad: "ALTA"`, `recursos: []` y `fechaEstimadaFin: null` al concluir la prueba.)*

#### Escenario B: Conflictos de estado / stock (`409`) y reglas de activo individual (`400`) (`CP-H77-WEB-12`)
```bash
curl -i -s -X PATCH "http://localhost:3001/api/eventos-atp/prevencion/91d99083-b0a4-4a23-a269-1df58dd60dbb" \
  -H "Content-Type: application/json" -H "Authorization: Bearer $ENC_TOKEN" \
  -d '{"recursos":[{"recursoId":"f4150000-0000-4000-8000-000000000009","cantidad":99999}]}'

curl -i -s -X PATCH "http://localhost:3001/api/eventos-atp/prevencion/91d99083-b0a4-4a23-a269-1df58dd60dbb" \
  -H "Content-Type: application/json" -H "Authorization: Bearer $ENC_TOKEN" \
  -d '{"recursos":[{"recursoId":"e1000000-0000-4000-8000-000000000001","cantidad":2}]}'

curl -i -s -X PATCH "http://localhost:3001/api/eventos-atp/prevencion/81000000-0000-4000-8000-000000000003" \
  -H "Content-Type: application/json" -H "Authorization: Bearer $ENC_TOKEN" \
  -d '{"descripcion":"Intento editar completada"}'

curl -i -s -X PATCH "http://localhost:3001/api/eventos-atp/prevencion/81000000-0000-4000-8000-000000000004" \
  -H "Content-Type: application/json" -H "Authorization: Bearer $ENC_TOKEN" \
  -d '{"descripcion":"Intento editar cancelada"}'
```

**Respuestas reales obtenidas (`08/12/2026`):**
```http
HTTP/1.1 409 Conflict
{"message":"Stock insuficiente para el recurso \"Sacos de Arena H41\". Solicitado adicional: 99989, Disponible: 290."}
```
```http
HTTP/1.1 400 Bad Request
{"message":"El activo individual o vehículo \"Motobomba Caudal 4\"\" solo admite una cantidad asignada de 1 unidad."}
```
```http
HTTP/1.1 409 Conflict
{"message":"No es posible editar el evento de prevención en estado COMPLETADA."}
```
```http
HTTP/1.1 409 Conflict
{"message":"No es posible editar el evento de prevención en estado CANCELADA."}
```

#### Escenario C: Seguridad RBAC (`401` / `403`) y validaciones `400` / `404` (`CP-H77-WEB-13`)
```bash
curl -i -s -X PATCH "http://localhost:3001/api/eventos-atp/prevencion/81000000-0000-4000-8000-000000000002" \
  -H "Content-Type: application/json" \
  -H "x-user-id: 00000000-0000-4000-8000-000000000003" \
  -d '{"descripcion":"Sin bearer"}'

curl -i -s -X PATCH "http://localhost:3001/api/eventos-atp/prevencion/81000000-0000-4000-8000-000000000002" \
  -H "Content-Type: application/json" -H "Authorization: Bearer $CALL_TOKEN" \
  -d '{"descripcion":"Call center"}'

curl -i -s -X PATCH "http://localhost:3001/api/eventos-atp/prevencion/81000000-0000-4000-8000-000000000002" \
  -H "Content-Type: application/json" -H "Authorization: Bearer $SUP_TOKEN" \
  -d '{"descripcion":"Supervisor"}'

curl -i -s -X PATCH "http://localhost:3001/api/eventos-atp/prevencion/91d99083-b0a4-4a23-a269-1df58dd60dbb" \
  -H "Content-Type: application/json" -H "Authorization: Bearer $ENC_TOKEN" \
  -d '{"recursos":[{"recursoId":"e1000000-0000-4000-8000-000000000001","cantidad":0}]}'

curl -i -s -X PATCH "http://localhost:3001/api/eventos-atp/prevencion/91d99083-b0a4-4a23-a269-1df58dd60dbb" \
  -H "Content-Type: application/json" -H "Authorization: Bearer $ENC_TOKEN" \
  -d '{}'

curl -i -s -X PATCH "http://localhost:3001/api/eventos-atp/prevencion/81000000-0000-4000-8000-999999999999" \
  -H "Content-Type: application/json" -H "Authorization: Bearer $ENC_TOKEN" \
  -d '{"descripcion":"No existe"}'
```

**Respuestas reales obtenidas (`08/12/2026`):**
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
{"message":"Datos de entrada inválidos para editar el evento de prevención.","errors":[{"campo":"recursos.0.cantidad","mensaje":"La cantidad asignada debe ser mayor a 0"}]}
```
```http
HTTP/1.1 400 Bad Request
{"message":"Datos de entrada inválidos para editar el evento de prevención.","errors":[{"campo":"","mensaje":"Debe proporcionar al menos un campo para actualizar (nombre, descripcion, prioridad, fechaEstimadaFin o recursos)."}]}
```
```http
HTTP/1.1 404 Not Found
{"message":"El evento de prevención indicado no fue encontrado."}
```

---

## 6. Matriz de Trazabilidad de Criterios de Aceptación

| Criterio de Aceptación (CA) | Descripción | Casos y Defectos Asociados | Estado QA (Re-Test Final `08/12/2026`) |
|---|---|---|:---:|
| **CA-1** | En el detalle del evento de prevención, debe existir la opción `'Editar Preventivo'`. | `CP-H77-WEB-01`, `CP-H77-WEB-02`, `CP-H77-WEB-03`, `BUG-H77-WEB-05` | **CUMPLIDO** |
| **CA-2** | El modal debe permitir modificar: descripción de tareas, fecha estimada de finalización y recursos materiales vinculados. | `CP-H77-WEB-04`, `CP-H77-WEB-05`, `CP-H77-WEB-06`, `CP-H77-WEB-07`, `CP-H77-WEB-08`, `CP-H77-WEB-11`, `BUG-H77-WEB-01`, `BUG-H77-WEB-04`, `BUG-H77-WEB-06` | **CUMPLIDO** |
| **CA-3** | La acción debe estar bloqueada con `409 Conflict` si el evento se encuentra en estado `COMPLETADA` o `CANCELADA`. | `CP-H77-WEB-02`, `CP-H77-WEB-03`, `CP-H77-WEB-08`, `CP-H77-WEB-09`, `CP-H77-WEB-12`, `BUG-H77-WEB-04` | **CUMPLIDO** |
| **CA-4** | Cada actualización debe registrar auditoría (`actualizado_en`, `actualizado_por_id`). | `CP-H77-WEB-10`, `CP-H77-WEB-11`, `BUG-H77-WEB-03` | **CUMPLIDO** |
| **CA-5** | El endpoint `PATCH /api/eventos-atp/prevencion/{id}` debe requerir permiso `prevencion:eventos:crear`. | `CP-H77-WEB-09`, `CP-H77-WEB-13`, `BUG-H77-WEB-02` | **CUMPLIDO** |
