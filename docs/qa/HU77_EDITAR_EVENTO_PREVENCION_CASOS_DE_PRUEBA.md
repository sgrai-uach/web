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
> **Fecha de Re-Test (Ciclo 3):** `07/12/2026 15:05`  
> **Estado de Certificación QA:** `CAMBIOS SOLICITADOS (1 DEFECTO CRÍTICO ABIERTO / 5 DEFECTOS CORREGIDOS)`

---

## 1. Resumen Ejecutivo de Auditoría Técnica

El presente informe consolida los resultados de la **Auditoría Inicial (`02/12/2026`)**, del **Ciclo 2 (`05/12/2026`)** y del **Ciclo 3 de Re-Test (`07/12/2026`)** aplicados sobre la rama `feature/H77-editar-evento-prevencion` en `sgrai-web`, tras la incorporación de `fix(prevencion): alinear contrato PATCH de prevencion con OpenAPI y limpiar filtros/manual (BUG-H77-WEB-01)` y la nueva sincronización con `origin/develop`. Asimismo, se contrastó en vivo con la rama homóloga `feature/H77-editar-evento-prevencion` de `sgrai-api` en ejecución sobre `http://localhost:3001`.

Durante el Ciclo 3 de Re-Test se constató que las observaciones menores pendientes del Ciclo 2 quedaron resueltas (`formatearEstado(estado)` en `EventosPrevencionFiltros.tsx` línea `212` y eliminación de viñeta duplicada en `docs/manuals/H77-editar-evento-prevencion.md`), la fusión con `origin/develop` es limpia en ambos repositorios (`git merge-tree` exit `0`), `npm run lint` (`0` errores), `tsc --noEmit` (`0` errores), `npm run build` (`51` rutas) y la suite aislada de Vitest (`177/177` archivos, `1390/1390` pruebas) pasan sin regresiones, **pero persiste un defecto crítico (`BUG-H77-WEB-01`) por divergencia directa entre `sgrai-api` y `sgrai-web` respecto al alcance de `recursos` en `CA-2`:**

* **Ruptura de sincronización `sgrai-api` vs `sgrai-web` (`BUG-H77-WEB-01` — Crítica — `ABIERTO`):**
  1. En `sgrai-api` (`feature/H77-editar-evento-prevencion`, commit `fix(eventos-atp): restaurar edicion de recursos con inventario hibrido y emitir recurso:actualizado (HU-77)`), el backend **restauró** el campo `recursos` en `PATCH /api/eventos-atp/prevencion/{id}` con validación de activos individuales (`esIndividual = 1`), delta de inventario (`409 Stock insuficiente`), emisión WebSocket `recurso:actualizado` y publicación formal en `http://localhost:3001/openapi.json` (verificado en vivo con `200 OK`, `409 Conflict` y `400 recursos.0.cantidad`).
  2. Una hora después, en `sgrai-web`, el commit `fix(prevencion): alinear contrato PATCH de prevencion con OpenAPI y limpiar filtros/manual (BUG-H77-WEB-01)` tomó la dirección opuesta y **eliminó** la gestión de `recursos` del modal (`ModalEditarEventoPrevencion.tsx`, `-305` líneas), de `editarEventoPrevencionSchema`, de `EditarEventoPrevencionPayload` (`src/types/evento-prevencion.ts`) y de `prevencionService.ts`, debido a que `src/types/api-generated.d.ts` (líneas `8439-8477`) **no fue regenerado** contra el OpenAPI vivo de `sgrai-api` y conservó el contrato anterior de `origin/develop` (sin `recursos` y citando aún `EN_CURSO` en `@description`).
  3. En consecuencia, `ModalEditarEventoPrevencion` dejó de cumplir el **Criterio de Aceptación CA-2** (*"El modal debe permitir modificar: descripción de tareas, fecha estimada de finalización y **recursos materiales vinculados**"*), generando el fallo de `CP-H77-WEB-04` (`FALLIDO`), dejando sin consumidor UI al backend de `sgrai-api` y produciendo contradicciones internas en el propio repositorio cliente: `docs/manuals/H77-editar-evento-prevencion.md` afirma en línea `13` que el modal actualiza *"dotación de recursos materiales vinculados"*, mientras en línea `37` deriva a HU-33 y en la captura `03-modal-editar-preventivo.jpg` aún exhibe el botón `+ Agregar Recurso` y `ESTADO ACTUAL: PLANIFICADA`; por su parte, `src/services/prevencionService.ts` (línea `389`) aún documenta la edición de recursos en su JSDoc.
* **Hallazgo adicional de alcance (`OBS-H77-WEB-01` — Menor):** El commit `fix(prevencion): alinear contrato PATCH de prevencion con OpenAPI y limpiar filtros/manual (BUG-H77-WEB-01)` incorporó el archivo `docs/manuals/H19-mapa-interactivo-encargado.md` (`63` líneas), perteneciente a la historia **HU-19** e inexistente en `origin/develop`, por lo que debe evaluarse su segregación de la rama de **HU-77**.

| Métrica de Calidad | Auditoría Inicial (`02/12/2026`) | Re-Test Ciclo 2 (`05/12/2026`) | Re-Test Ciclo 3 (`07/12/2026`) | Meta de Integración |
|---|:---:|:---:|:---:|---|
| **Total de Ítems en Matriz** | **20** (`6` Defectos + `14` Casos) | **20** (`6` Defectos + `14` Casos) | **20** (`6` Defectos + `14` Casos) | **20 / 20** |
| **Ítems Validados (`APROBADO` + `CORREGIDO`)** | **14 / 20 (`70.0%`)** | **18 / 20 (`90.0%`)** | **18 / 20 (`90.0%`)** (`13` Aprobados, `5` Corregidos) | **100%** |
| **Defectos Abiertos / Casos Fallidos** | **6** `ABIERTO` | **2** (`BUG-01` + `CP-11`) | **2** (`BUG-H77-WEB-01` `ABIERTO` + `CP-H77-WEB-04` `FALLIDO`) | **0** |
| **Análisis Estático (`npm run lint`)** | `0` errores (`Exit 0`) | `0` errores, `3` warnings preexistentes | `0` errores, `5` warnings preexistentes en otros módulos (`Exit 0`) | `0` errores |
| **Chequeo de Tipos (`npx tsc --noEmit`)** | `0` errores (`Exit 0`) | `0` errores (spread oculto) | `0` errores contra `api-generated.d.ts` desactualizado (`Exit 0`) | `0` errores vs OpenAPI vivo |
| **Compilación (`npm run build`)** | `49` rutas (`Exit 0`) | `51` rutas (`Exit 0`) | `51` rutas, `next/font/local`, `Exit 0` (`6.7s` compile) | Exitosa (`Exit 0`) |
| **Suites Módulo Prevención (Vitest)** | `8/8`, `50/50` (1 warning) | `8/8`, `73/73` (`0` warnings) | `8/8` archivos, **`72/72` pruebas** (`2.44s`, `0` warnings `act`; `-1` test tras remoción de recursos) | `100%` pass con cobertura CA-2 completa |
| **Suite Global del Repositorio (Vitest)** | `138/138`, `952/952` | `170/170`, `1292/1292` | `177/177` archivos, **`1390/1390` pruebas** (`35.45s` en corrida aislada) | `100%` pass |
| **Integración `origin/develop` (`git merge-tree`)** | Fallida (`Exit 1`) | Exitosa (`Exit 0`) | **Exitosa en `web` y `api` (`Exit 0`, `0` conflictos)** | `0` conflictos (`Exit 0`) |

---

## 2. Registro Técnico de Defectos Detectados

| ID Defecto | Título y Descripción Resumida | Severidad | Archivo(s) Afectado(s) | Estado | Fecha Hallazgo | Fecha Re-Test | Solución / Commit |
|---|---|:---:|:---:|:---:|:---:|:---:|---|
| `BUG-H77-WEB-01` | Divergencia contractual entre `sgrai-web` (`recursos` eliminado y `api-generated.d.ts` sin regenerar) y `sgrai-api` (`recursos` restaurado en OpenAPI y `PATCH`), incumpliendo CA-2 e introduciendo inconsistencias en manual y JSDoc | **Crítica** | `src/types/api-generated.d.ts`, `src/types/evento-prevencion.ts`, `src/lib/validations/eventoPrevencionSchema.ts`, `src/components/mando/prevencion/ModalEditarEventoPrevencion.tsx`, `src/services/prevencionService.ts`, `docs/manuals/H77-editar-evento-prevencion.md` | **ABIERTO** | 02/12/2026 21:20 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H77-WEB-02` | Exposición RBAC transitoria en `EventosPrevencionView` al omitir `AuthContext`/`cargandoPermisos`, `autoLoad` sin permiso y cabecera `x-user-id` fuera de OpenAPI | **Alta** | `src/components/mando/prevencion/EventosPrevencionView.tsx`, `src/hooks/usePuedeEditarPrevencion.ts`, `src/hooks/usePermisoEventoAtp.ts`, `src/services/prevencionService.ts` | **CORREGIDO** | 02/12/2026 21:20 | 07/12/2026 15:05 | fix(prevencion): corregir observaciones QA BUG-H77-WEB-01 a 06 e integrar develop (HU-77) |
| `BUG-H77-WEB-03` | Expulsión de salas WebSocket compartidas al desmontar, colisión de tecla `Escape`, desincronización del Drawer, `cargandoInventario` inactivo y falta de `actualizadoPorId` | **Alta** | `src/hooks/usePrevencionSocket.ts`, `src/components/mando/KanbanBoard.tsx`, `src/components/mando/prevencion/EventosPrevencionView.tsx`, `EventoPrevencionDrawer.tsx`, `ModalEditarEventoPrevencion.tsx` | **CORREGIDO** | 02/12/2026 21:20 | 07/12/2026 15:05 | fix(prevencion): corregir observaciones QA BUG-H77-WEB-01 a 06 e integrar develop (HU-77) |
| `BUG-H77-WEB-04` | Input numérico de cantidad fuerza `1` al borrar, omisión de errores `400` por fila (`recursos.0.cantidad`), inventario sin filtrar (`esIndividual`), sin bloqueo en `409` ni guarda doble-envío | **Alta** | `src/components/mando/prevencion/ModalEditarEventoPrevencion.tsx`, `src/lib/validations/eventoPrevencionSchema.ts` | **CORREGIDO** | 02/12/2026 21:20 | 07/12/2026 15:05 | fix(prevencion): corregir observaciones QA BUG-H77-WEB-01 a 06 e integrar develop (HU-77) |
| `BUG-H77-WEB-05` | Infracciones de UI institucional (`GEMINI.md` §3): `<button>` y `<h3>` nativos, estilos inline sobre `Button`, falta de `<InlineNotice>`/`<Chip>` y enums crudos (incluyendo chip activo de filtros) | **Media** | `src/components/mando/prevencion/EventoPrevencionDrawer.tsx`, `EventosPrevencionTabla.tsx`, `EventosPrevencionFiltros.tsx`, `ModalEditarEventoPrevencion.tsx` | **CORREGIDO** | 02/12/2026 21:20 | 07/12/2026 15:05 | fix(prevencion): alinear contrato PATCH de prevencion con OpenAPI y limpiar filtros/manual (BUG-H77-WEB-01) |
| `BUG-H77-WEB-06` | Manual `H77` sin capturas de pantalla PNG ni alineación a `EN_EJECUCION`/HU-33 (`GEMINI.md` §7), warning `act(...)` y brechas de cobertura Vitest | **Media** | `docs/manuals/H77-editar-evento-prevencion.md`, `docs/manuals/assets/H77-editar-evento-prevencion/`, `src/components/mando/prevencion/__tests__/ModalEditarEventoPrevencion.test.tsx`, `EventosPrevencionView.test.tsx` | **CORREGIDO** | 02/12/2026 21:20 | 07/12/2026 15:05 | fix(prevencion): corregir observaciones QA BUG-H77-WEB-01 a 06 e integrar develop (HU-77) |

### 2.1. `BUG-H77-WEB-01` (Crítica — **ABIERTO** en Re-Test Ciclo 3) — Divergencia contractual de `recursos` entre `sgrai-web` y `sgrai-api` e incumplimiento de `CA-2`
* **Estado en Re-Test (`07/12/2026`):** `origin/develop` y el estado `EN_EJECUCION` quedaron integrados sin conflictos en ambos repositorios (`Exit 0`), pero se generó una **contradicción inversa entre backend y frontend**:
  1. `sgrai-api` (`http://localhost:3001`, commit `fix(eventos-atp): restaurar edicion de recursos con inventario hibrido y emitir recurso:actualizado (HU-77)`) restauró formalmente `recursos` en `PATCH /api/eventos-atp/prevencion/{id}` y actualizó su esquema OpenAPI en `GET http://localhost:3001/openapi.json`, permitiendo modificar dotación completa con control de `esIndividual` y `409 Conflict` por stock.
  2. `sgrai-web` (`fix(prevencion): alinear contrato PATCH de prevencion con OpenAPI y limpiar filtros/manual (BUG-H77-WEB-01)`) conservó el archivo `src/types/api-generated.d.ts` proveniente de `origin/develop` (líneas `8439-8477`, sin `recursos` y con `@description` desactualizado citando `EN_CURSO`) en lugar de regenerarlo con `npm run generate-api-types` desde `sgrai-api`, y eliminó la UI, el esquema Zod y el envío de `recursos` en `ModalEditarEventoPrevencion.tsx`, `eventoPrevencionSchema.ts`, `evento-prevencion.ts` y `prevencionService.ts`.
  3. Como resultado, el usuario Encargado no puede modificar **recursos materiales vinculados** desde el modal `"Editar Preventivo"` (**CA-2** no cumplido), `docs/manuals/H77-editar-evento-prevencion.md` presenta contradicción entre la línea `13` (promete editar dotación de recursos) y la línea `37` (deriva a HU-33), `03-modal-editar-preventivo.jpg` muestra la interfaz anterior con `+ Agregar Recurso`, y `prevencionService.ts:389` conserva el JSDoc obsoleto de edición de recursos.
* **Remediación requerida:**
  1. Ejecutar `npm run generate-api-types` apuntando a `http://localhost:3001/openapi.json` (`sgrai-api` de HU-77) para incorporar formalmente `recursos` en `src/types/api-generated.d.ts`.
  2. Restablecer la edición de recursos materiales en `ModalEditarEventoPrevencion.tsx` (preservando todas las mejoras del Ciclo 2 validado en `BUG-H77-WEB-04`: captura string `/^\d+$/`, filtro `NO_DISPONIBLE`/`EN_MANTENCION`, bloqueo `esIndividual = 1`, errores por fila `recursos.<idx>.*`, bloqueo `409` y `submittingRef`), `editarEventoPrevencionSchema`, `EditarEventoPrevencionPayload`, `prevencionService.ts` y `ModalEditarEventoPrevencion.test.tsx`.
  3. Mantener coherencia completa en `docs/manuals/H77-editar-evento-prevencion.md` y sus capturas, y retirar o mover a su propia rama `docs/manuals/H19-mapa-interactivo-encargado.md` (`OBS-H77-WEB-01`).

### 2.2. `BUG-H77-WEB-02` (Alta — **CORREGIDO** en Re-Test) — Control RBAC *Fail-Closed*, condicionamiento de `autoLoad` y remoción de `x-user-id`
* **Verificación en Re-Test (`07/12/2026`):** `EventosPrevencionView.tsx` mantiene la guarda *Fail-Closed* mediante `useEstadoSesionEventoAtp`, `usePuedeLeerPrevencion` y `usePuedeEditarPrevencion`, condicionando `autoLoad` y `getCatalogos` a `!cargandoSesion && puedeLeer`. `editarEventoPrevencion` en `prevencionService.ts` no envía `x-user-id` y preserva el mensaje `403` del servidor. Verificado en `EventosPrevencionView.test.tsx` (`7/7`), `prevencionService.test.ts` (`21/21`) y en vivo (`401` / `403`).

### 2.3. `BUG-H77-WEB-03` (Alta — **CORREGIDO** en Re-Test) — WebSocket compartido, aislamiento de `Escape`, Drawer post-edición y `actualizadoPorId`
* **Verificación en Re-Test (`07/12/2026`):** `usePrevencionSocket.ts` conserva el conteo de referencias vía `suscribirSalasSocket` (`usePrevencionSocket.test.ts` `7/7`), `KanbanBoard.tsx` sincroniza `onPrevencionActualizada`, `EventoPrevencionDrawer.tsx` mantiene `hayModalAbierto` y exhibe `actualizadoPorId`, y `EventosPrevencionView.tsx` actualiza el estado local desde `onSuccess(actualizado)`. *(Nota: `cargandoInventario` dejó de existir al removerse temporalmente el bloque de recursos en `2e506ec`; deberá mantenerse al restablecerlo en `BUG-H77-WEB-01`.)*

### 2.4. `BUG-H77-WEB-04` (Alta — **CORREGIDO** en Re-Test) — Captura numérica, errores por fila, filtro `esIndividual`, bloqueo `409` y guarda anti doble-envío
* **Verificación en Re-Test (`07/12/2026`):** En el Ciclo 2 se verificaron todas las correcciones en código y pruebas; en el Ciclo 3 (`2e506ec`) permanecen vigentes el bloqueo de controles tras `409 ESTADO_BLOQUEADO` y la guarda síncrona `submittingRef` (`ModalEditarEventoPrevencion.test.tsx`, prueba 6, `76ms`). Al restablecer la sección de recursos para cerrar `BUG-H77-WEB-01`, deberán recuperarse sin regresiones el estado de cadena `/^\d+$/`, el mapeo `recursos.<idx>.*`, el filtro `NO_DISPONIBLE`/`EN_MANTENCION` y el bloqueo `esIndividual = 1` implementados en el ciclo previo.

### 2.5. `BUG-H77-WEB-05` (Media — **CORREGIDO** al 100% en Re-Test Ciclo 3) — Estándar visual institucional (`GEMINI.md` §3)
* **Verificación en Re-Test (`07/12/2026`):** Se resolvió la observación residual de Ciclo 2: `EventosPrevencionFiltros.tsx` (línea `212`) ahora invoca `{formatearEstado(estado)}` mediante `@/lib/utils/estadoUtils`, eliminando los literales crudos `PLANIFICADA`, `COMPLETADA` y `CANCELADA` en el chip de filtro activo, sumado a la adopción completa de `<Heading>`, `<Button>`, `<InlineNotice>` y `<Chip>` en Drawer, Tabla y Modal.

### 2.6. `BUG-H77-WEB-06` (Media — **CORREGIDO** en Re-Test) — Manual de usuario `GEMINI.md` §7, warning `act(...)` y cobertura Vitest
* **Verificación en Re-Test (`07/12/2026`):** La viñeta duplicada en `docs/manuals/H77-editar-evento-prevencion.md` fue eliminada, `EventosPrevencionView.test.tsx` (`7/7`) ejecuta sin advertencias `act(...)`, y el directorio `docs/manuals/assets/H77-editar-evento-prevencion/` contiene las 3 capturas operativas. *(Nota: al restablecer la edición de recursos de `BUG-H77-WEB-01`, deberá armonizarse el texto del manual, actualizar la captura `03-modal-editar-preventivo.jpg` para reflejar el nuevo banner humanizado `"Estado actual: ..."`, y reincorporar las pruebas unitarias de recursos y errores por fila en `ModalEditarEventoPrevencion.test.tsx`.)*

---

## 3. Matriz Consolidada de Casos de Prueba (13 Columnas)

| ID Caso | Título del Caso de Prueba | Tipo de Prueba | Nivel | Prioridad | Precondición | Datos de Prueba (Payload / Headers / Query) | Resultado Esperado | Resultado Obtenido | Estado | Fecha / Hora Ejecución | Fecha / Hora Re-Test | Solución / Commit |
|---|---|---|---|---|---|---|---|---|:---:|:---:|:---:|---|
| `BUG-H77-WEB-01` | Sincronización de rama con `origin/develop`, alineación de estado canónico `EN_EJECUCION` y contrato de `recursos` en `PATCH /api/eventos-atp/prevencion/{id}` | Integración / Contrato | Rama / API / UI | Crítica | Rama `feature/H77-editar-evento-prevencion` comparada con `origin/develop` y `sgrai-api` vivo en `localhost:3001` | `git merge-tree origin/develop HEAD`; `GET http://localhost:3001/openapi.json`; revisión de `api-generated.d.ts:8439-8477`, `ModalEditarEventoPrevencion.tsx` y `H77-editar-evento-prevencion.md` | `0` conflictos de merge, `EN_EJECUCION` unificado y contrato `recursos` alineado de punta a punta entre `sgrai-api` OpenAPI, `api-generated.d.ts`, `prevencionService`, modal y manual (CA-2) | `[Ciclo 3 07/12/2026]`: Merge limpio (`Exit 0`) y `EN_EJECUCION` alineado, pero **persiste ruptura contractual:** `sgrai-api` restauró `recursos` en OpenAPI/`PATCH`, mientras `sgrai-web` conservó `api-generated.d.ts` sin regenerar y eliminó la edición de recursos del modal/DAL, incumpliendo CA-2 y dejando inconsistencias en el manual (`L13` vs `L37`, captura obsoleta) | **ABIERTO** | 02/12/2026 21:20 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H77-WEB-02` | Control RBAC *Fail-Closed* frente a `AuthContext` (`auth.cargando`), condicionamiento de `autoLoad` y remoción de cabecera obsoleta `x-user-id` (CA-5) | Seguridad / RBAC / Contrato | Vista / Service DAL | Alta | Usuario autenticado vía cookie JWT o sin permisos de lectura/edición; contrato OpenAPI con `header?: never` | Navegación a `EventosPrevencionView` con `auth.cargando = true` o sin permiso; `PATCH` sin Bearer enviando `x-user-id`; suite RBAC | Bloqueo *Fail-Closed* hasta resolver `AuthContext`, sin ejecutar `GET`/socket sin permiso y envío exclusivo de `Authorization: Bearer` sin `x-user-id` | `[Ciclo 3 07/12/2026]`: `EventosPrevencionView` aplica *Fail-Closed* y condiciona `autoLoad` a `!cargandoSesion && puedeLeer`; `prevencionService` omite `x-user-id` (`7/7` en `EventosPrevencionView.test.tsx`; `21/21` en `prevencionService.test.ts`; `401`/`403` en vivo) | **CORREGIDO** | 02/12/2026 21:20 | 07/12/2026 15:05 | fix(prevencion): corregir observaciones QA BUG-H77-WEB-01 a 06 e integrar develop (HU-77) |
| `BUG-H77-WEB-03` | Preservación de salas WebSocket compartidas, manejo de tecla `Escape` Modal/Drawer, sincronización post-edición y visibilidad de `actualizadoPorId` (CA-4) | Tiempo Real / Ciclo de Vida | Hook / UI / Drawer | Alta | `KanbanBoard` y `EventosPrevencionView` compartiendo `getSocket()`; `ModalEditarEventoPrevencion` abierto sobre `EventoPrevencionDrawer` | Desmontaje secundario en `usePrevencionSocket.test.ts`; `hayModalAbierto` con `Escape`; `onSuccess(actualizado)` y campo `Última Edición Por` en Drawer | Conteo de referencias evita `salir`/`leave` en socket compartido; `Escape` cierra solo el modal; Drawer actualiza con `actualizado` y muestra `actualizadoPorId` | `[Ciclo 3 07/12/2026]`: `suscribirSalasSocket` y `onPrevencionActualizada` verificados (`7/7` en `usePrevencionSocket.test.ts`), junto a `hayModalAbierto`, `actualizadoPorId` en Drawer y `setEventoSeleccionado(actualizado)` | **CORREGIDO** | 02/12/2026 21:20 | 07/12/2026 15:05 | fix(prevencion): corregir observaciones QA BUG-H77-WEB-01 a 06 e integrar develop (HU-77) |
| `BUG-H77-WEB-04` | Edición fluida de cantidad, renderizado de errores `400` por fila (`recursos.0.cantidad`), filtro de inventario (`esIndividual`), bloqueo en `409` y guarda doble-envío | Validación / Concurrencia / UX | Modal / Formulario | Alta | `ModalEditarEventoPrevencion` abierto ante conflicto `409 ESTADO_BLOQUEADO` o envíos consecutivos | Doble `submit` rápido y rechazo `PrevencionServiceError` `409 ESTADO_BLOQUEADO`; revisión de controles reactivos | Bloquea controles tras `409 ESTADO_BLOQUEADO` e impide doble `PATCH` con `submittingRef` (preservando manejo de recursos al restaurarse `BUG-H77-WEB-01`) | `[Ciclo 3 07/12/2026]`: Guarda `submittingRef` y bloqueo post-`409` verificados en `ModalEditarEventoPrevencion.test.tsx` (`76ms`). *(Nota: los controles por fila de recursos fueron retirados en `2e506ec` y deberán recuperarse junto con `BUG-H77-WEB-01`.)* | **CORREGIDO** | 02/12/2026 21:20 | 07/12/2026 15:05 | fix(prevencion): corregir observaciones QA BUG-H77-WEB-01 a 06 e integrar develop (HU-77) |
| `BUG-H77-WEB-05` | Cumplimiento de componentes institucionales (`<Heading>`, `<Button>`, `<InlineNotice>`, `<Chip>`) y humanización de enums (`GEMINI.md` §3) | Estándar UI / Calidad | Componentes Prevención | Media | Inspección estática y renderizado de `EventoPrevencionDrawer`, `EventosPrevencionTabla`, `EventosPrevencionFiltros` y `ModalEditarEventoPrevencion` | Revisión de etiquetas JSX, variantes de botón, `<InlineNotice>`, `<Chip>` y `formatearEstado(estado)` en filtros activos | Uso exclusivo de `<Heading>`, `<Button variant="teal">`/`"ghost"`, `<InlineNotice>`, `<Chip>` y humanización completa vía `estadoUtils.ts` | `[Ciclo 3 07/12/2026]`: Corregido al 100%; `EventosPrevencionFiltros.tsx:212` ya utiliza `{formatearEstado(estado)}` eliminando literales crudos en chips activos (`7/7` Filtros, `11/11` Drawer, `6/6` Tabla) | **CORREGIDO** | 02/12/2026 21:20 | 07/12/2026 15:05 | fix(prevencion): alinear contrato PATCH de prevencion con OpenAPI y limpiar filtros/manual (BUG-H77-WEB-01) |
| `BUG-H77-WEB-06` | Evidencia visual del manual `H77` (`GEMINI.md` §7), eliminación de warning `act(...)` y cobertura Vitest | Documentación / Pruebas | Manual / Suites Vitest | Media | Revisión de `docs/manuals/H77-editar-evento-prevencion.md`, `assets/H77-editar-evento-prevencion/` y ejecución verbose Vitest | Inspección de manual, assets PNG/JPG y salida `stderr` de `EventosPrevencionView.test.tsx` | Manual con capturas reales sin duplicados, referencia `EN_EJECUCION` y `0` warnings `act(...)` en suites | `[Ciclo 3 07/12/2026]`: Viñeta duplicada eliminada, 3 capturas presentes y `0` warnings `act(...)` en `EventosPrevencionView.test.tsx` (`7/7`, `536ms`). *(Nota: actualizar texto/captura del modal y tests de recursos al cerrar `BUG-H77-WEB-01`; revisar inclusión de `H19-mapa-interactivo-encargado.md`.)* | **CORREGIDO** | 02/12/2026 21:20 | 07/12/2026 15:05 | fix(prevencion): corregir observaciones QA BUG-H77-WEB-01 a 06 e integrar develop (HU-77) |
| `CP-H77-WEB-01` | Despliegue del botón `'Editar Preventivo'` en `EventoPrevencionDrawer` cuando `puedeEditar` es verdadero y el estado es activo (CA-1) | Funcional | Componente / Drawer | Crítica | Usuario con permiso `prevencion:eventos:crear` abre el detalle de evento activo | `evento.estado = 'EN_EJECUCION'`, `puedeEditar = true`, `onEditarEvento = vi.fn()` | Se renderiza el botón `'Editar Preventivo'` con ícono `Pencil` y al pulsar invoca `onEditarEvento(evento)` | `[Ciclo 3 07/12/2026]`: Botón `'Editar Preventivo'` renderizado y callback disparado correctamente en `EventoPrevencionDrawer.test.tsx` (`39ms`) | **APROBADO** | 02/12/2026 21:20 | 07/12/2026 15:05 | fix(prevencion): corregir observaciones QA BUG-H77-WEB-01 a 06 e integrar develop (HU-77) |
| `CP-H77-WEB-02` | Ocultamiento de la acción `'Editar Preventivo'` en `EventoPrevencionDrawer` cuando el evento está `COMPLETADA` o `CANCELADA` (CA-1, CA-3) | Regla de Negocio | Componente / Drawer | Crítica | Usuario con `puedeEditar = true` inspecciona un evento finalizado o cancelado | `evento.estado = 'COMPLETADA'` y `evento.estado = 'CANCELADA'` | El botón `'Editar Preventivo'` no se renderiza en el DOM del panel lateral | `[Ciclo 3 07/12/2026]`: Botón ausente del DOM en `COMPLETADA` y `CANCELADA` (`39ms` en `EventoPrevencionDrawer.test.tsx`) | **APROBADO** | 02/12/2026 21:20 | 07/12/2026 15:05 | feat(prevencion): implementar edicion de eventos de prevencion activos y mejoras de vista (HU-77) |
| `CP-H77-WEB-03` | Habilitación y deshabilitación del botón `'Editar'` en `EventosPrevencionTabla` sin propagar selección de fila (CA-1, CA-3) | Funcional / UX | Componente / Tabla | Alta | Tabla renderizada con eventos activos (`EN_EJECUCION`) y cerrados (`COMPLETADA`/`CANCELADA`) para usuario con `puedeEditar = true` | Fila 1 `EN_EJECUCION`, Fila 2 cerrado, clic en botón `Editar PREV-2026-0001` | Botón `<Button variant="teal">` activo en evento en ejecución, `disabled` en cerrado, clic dispara `onEditarEvento` sin `onSeleccionarEvento` | `[Ciclo 3 07/12/2026]`: Variante `teal`, `<Chip>` y aislamiento de propagación verificados en `EventosPrevencionTabla.test.tsx` (`44ms`) | **APROBADO** | 02/12/2026 21:20 | 07/12/2026 15:05 | fix(prevencion): corregir observaciones QA BUG-H77-WEB-01 a 06 e integrar develop (HU-77) |
| `CP-H77-WEB-04` | Precarga y edición de nombre, prioridad, descripción, fecha estimada y recursos materiales asignados al abrir `ModalEditarEventoPrevencion` (CA-2) | Funcional | Componente / Modal | Crítica | Modal abierto sobre evento `PREV-2026-0001` con recursos asignados y catálogo disponible | `nombre`, `descripcion`, `fechaEstimadaFin`, `recursos: [{ recursoId: 'rec-1', cantidadAsignada: 10 }]` | El modal precarga planificación, fechas y **dotación de recursos materiales** permitiendo modificarlos según CA-2 | `[Ciclo 3 07/12/2026]`: **FALLIDO (`BUG-H77-WEB-01`).** Aunque precarga `nombre`, `prioridad`, `descripcion`, `fechaEstimadaFin` y estado (`106ms`), `ModalEditarEventoPrevencion.tsx` eliminó la carga y edición de `recursos`, reemplazándola por un aviso estático hacia HU-33 | **FALLIDO** | 02/12/2026 21:20 | 07/12/2026 15:05 | Pendiente (Rechazado en Code Review) |
| `CP-H77-WEB-05` | Bloqueo de envío en cliente mediante Zod cuando no se ha modificado ningún campo (CA-2) | Validación | Modal / Schema Zod | Alta | Modal abierto con datos iniciales sin cambios del usuario | Clic directo en `"Guardar Cambios"` sin alterar campos | `editarEventoPrevencionSchema` rechaza con mensaje `"Debe modificar al menos un campo antes de guardar los cambios."` sin invocar al servicio | `[Ciclo 3 07/12/2026]`: Mensaje en `<InlineNotice>` desplegado y `editarEventoPrevencion` no invocado (`137ms`) | **APROBADO** | 02/12/2026 21:20 | 07/12/2026 15:05 | feat(prevencion): implementar edicion de eventos de prevencion activos y mejoras de vista (HU-77) |
| `CP-H77-WEB-06` | Validación cliente Zod ante descripción de tareas inferior a 5 caracteres (CA-2) | Validación | Modal / Schema Zod | Alta | Modal abierto sobre evento activo | `descripcion: 'abc'` y clic en `"Guardar Cambios"` | Se muestra error inline `"La descripción de tareas debe tener al menos 5 caracteres."` y se aborta el envío | `[Ciclo 3 07/12/2026]`: Validación inline desplegada y servicio no llamado (`53ms`) | **APROBADO** | 02/12/2026 21:20 | 07/12/2026 15:05 | feat(prevencion): implementar edicion de eventos de prevencion activos y mejoras de vista (HU-77) |
| `CP-H77-WEB-07` | Envío parcial con solo los campos modificados (incluyendo `fechaEstimadaFin` ISO 8601 o `null`), toast de confirmación y cierre del modal en `200 OK` (CA-2) | Integración UI | Modal / Service | Crítica | Modal abierto; `editarEventoPrevencion` resuelve con objeto actualizado | Modificar `nombre`, `prioridad`, `descripcion` y limpiar `fechaEstimadaFin: null` o enviar ISO 8601 | Envía payload parcial, dispara `showToast`, invoca `onSuccess(actualizado)` y ejecuta `onClose()` | `[Ciclo 3 07/12/2026]`: Envío parcial, ISO 8601 y limpieza `null` verificados en `ModalEditarEventoPrevencion.test.tsx` (`67ms` y `36ms`) | **APROBADO** | 02/12/2026 21:20 | 07/12/2026 15:05 | fix(prevencion): alinear contrato PATCH de prevencion con OpenAPI y limpiar filtros/manual (BUG-H77-WEB-01) |
| `CP-H77-WEB-08` | Retención del modal abierto, deshabilitación de controles y guarda anti doble-envío cuando la API responde `409 Conflict` por estado bloqueado (CA-3) | Manejo de Errores / Concurrencia | Modal / UI | Crítica | Evento modificado concurrentemente a `COMPLETADA` en servidor | Rechazo `PrevencionServiceError` `409` (`ESTADO_BLOQUEADO`) y doble `submit` consecutivo | El modal muestra `<InlineNotice>`, bloquea controles e impide llamadas duplicadas sin ejecutar `onClose` | `[Ciclo 3 07/12/2026]`: Alerta visible, deshabilitación de controles y guarda `submittingRef` verificados (`76ms`) | **APROBADO** | 02/12/2026 21:20 | 07/12/2026 15:05 | fix(prevencion): corregir observaciones QA BUG-H77-WEB-01 a 06 e integrar develop (HU-77) |
| `CP-H77-WEB-09` | Consumo de `PATCH /api/eventos-atp/prevencion/{id}` en capa DAL y clasificación de errores `409`, `400` y `403` (CA-3, CA-5) | Pruebas Unitarias | Service DAL | Crítica | Mock de `apiClient.PATCH` con Bearer token en `prevencionService.test.ts` | Respuestas simuladas `200 OK`, `409` estado, `400` `fieldErrors` y `403 Forbidden` | Retorna DTO en `200`, clasifica conflictos `409`, mapea `fieldErrors` `400` y preserva mensaje `403` | `[Ciclo 3 07/12/2026]`: `4/4` pruebas unitarias de `editarEventoPrevencion` aprobadas (`21/21` en `prevencionService.test.ts`, `19ms`) | **APROBADO** | 02/12/2026 21:20 | 07/12/2026 15:05 | fix(prevencion): alinear contrato PATCH de prevencion con OpenAPI y limpiar filtros/manual (BUG-H77-WEB-01) |
| `CP-H77-WEB-10` | Suscripción al evento WebSocket `prevencion:actualizada` en `usePrevencionSocket` y conteo de referencias entre salas operativas | Tiempo Real | Hook / Socket.io | Alta | Hook `usePrevencionSocket` montado con `onEventoActualizado` y consumidores simultáneos | Emisión simulada `'prevencion:actualizada'` y desmontaje parcial de consumidor secundario | Invoca `onEventoActualizado` y preserva suscripción activa en salas compartidas mediante `suscribirSalasSocket` | `[Ciclo 3 07/12/2026]`: `7/7` pruebas en `usePrevencionSocket.test.ts` aprobadas (`68ms`) | **APROBADO** | 02/12/2026 21:20 | 07/12/2026 15:05 | fix(prevencion): corregir observaciones QA BUG-H77-WEB-01 a 06 e integrar develop (HU-77) |
| `CP-H77-WEB-11` | Prueba HTTP en vivo `PATCH /api/eventos-atp/prevencion/{id}` (`200 OK`) actualizando descripción, prioridad, fecha y recursos con auditoría (CA-2, CA-4) | Integración API / cURL | Backend / DB | Crítica | `sgrai-api` rama HU-77 activo en `http://localhost:3001` con token JWT de `encargado@valdivia.cl` | `PATCH .../91d99083-...` con `descripcion`, `prioridad: "CRITICA"`, `fechaEstimadaFin` y `recursos` (`10` Sacos de Arena H41), más prueba solo-`recursos` | API responde `200 OK` actualizando todos los campos incluidos `recursos`, `actualizadoPorId` y `actualizadoEn` | `[Ciclo 3 07/12/2026]`: **`200 OK` verificado en vivo** tanto con campos mixtos (`actualizadoEn: "2026-12-07T18:02:36.410Z"`) como solo con `recursos` (`10` Sacos de Arena H41 persistidos); fixture restaurado (`recursos: []`) | **APROBADO** | 02/12/2026 21:20 | 07/12/2026 15:05 | fix(eventos-atp): restaurar edicion de recursos con inventario hibrido y emitir recurso:actualizado (HU-77) |
| `CP-H77-WEB-12` | Prueba HTTP en vivo `409 Conflict` ante evento `COMPLETADA`, `CANCELADA`, sobregiro de stock y bloqueo `400` de activo `esIndividual` (CA-3) | Integración API / cURL | Backend / Negocio | Crítica | Eventos sembrados `PREV-2026-9003` (`COMPLETADA`), `PREV-2026-9004` (`CANCELADA`), `Sacos de Arena H41` e individual `Motobomba Caudal 4"` | `PATCH` sobre `...9003`, `...9004`, `Sacos de Arena` (`99999`) y `Motobomba` (`cantidad: 2`) | `409 Conflict` para estados terminales y sobregiro de stock; `400 Bad Request` para cantidad `> 1` en recurso individual | `[Ciclo 3 07/12/2026]`: Verificado en vivo en los 4 escenarios (`409` en `COMPLETADA`, `CANCELADA` y sobregiro `"Solicitado adicional: 99989, Disponible: 290."`; `400` en individual `> 1`) | **APROBADO** | 02/12/2026 21:20 | 07/12/2026 15:05 | fix(eventos-atp): restaurar edicion de recursos con inventario hibrido y emitir recurso:actualizado (HU-77) |
| `CP-H77-WEB-13` | Prueba HTTP en vivo de seguridad RBAC (`401` sin JWT, `403` Call Center / Supervisor) y validaciones `400` (`recursos.0.cantidad`, `{}`) / `404` (CA-5) | Seguridad / Contrato / cURL | Backend / Auth | Crítica | Tokens JWT de `callcenter@valdivia.cl`, `supervisor@valdivia.cl` y `encargado@valdivia.cl` | `PATCH` sin `Authorization` (con `x-user-id`), tokens sin `prevencion:eventos:crear`, `{}` vacío, `recursos.0.cantidad: 0` y UUID inexistente | `401 Unauthorized`, `403 Forbidden` (`'prevencion:eventos:crear'`), `400 Bad Request` por campo y `404 Not Found` | `[Ciclo 3 07/12/2026]`: Códigos `401`, `403` (`'prevencion:eventos:crear'`), `400` (`recursos.0.cantidad` y `{}` citando `recursos`) y `404` verificados en vivo | **APROBADO** | 02/12/2026 21:20 | 07/12/2026 15:05 | fix(eventos-atp): restaurar edicion de recursos con inventario hibrido y emitir recurso:actualizado (HU-77) |
| `CP-H77-WEB-14` | Verificación de análisis estático (`lint`), tipos (`tsc`), tipografía local (`next/font/local`), build productivo y regresión global Vitest | Calidad / Build / CI | Proyecto Completo | Crítica | Rama `feature/H77-editar-evento-prevencion` sincronizada con `origin/develop` | `npm run lint`, `npx tsc --noEmit`, `grep -rn "next/font/google" src`, `npm run build`, `npm test -- --run`, `git merge-tree origin/develop HEAD` | Código de salida `0` en todos los pipelines sin regresiones, sin Google Fonts ni conflictos con `develop` | `[Ciclo 3 07/12/2026]`: `lint` (`Exit 0`, `5` warnings preexistentes en otros módulos), `tsc` (`Exit 0`), sin Google Fonts, `next build` (`51` rutas, `Exit 0`), `git merge-tree` (`Exit 0`) y `177/177` (`1390/1390` en `35.45s` corrida aislada) | **APROBADO** | 02/12/2026 21:20 | 07/12/2026 15:05 | fix(prevencion): alinear contrato PATCH de prevencion con OpenAPI y limpiar filtros/manual (BUG-H77-WEB-01) |

---

## 4. Bloque TSV

````tsv
ID Caso	Título del Caso de Prueba	Tipo de Prueba	Nivel	Prioridad	Precondición	Datos de Prueba (Payload / Headers / Query)	Resultado Esperado	Resultado Obtenido	Estado	Fecha / Hora Ejecución	Fecha / Hora Re-Test	Solución / Commit
BUG-H77-WEB-01	Sincronización de rama con origin/develop, alineación de estado canónico EN_EJECUCION y contrato de recursos en PATCH /api/eventos-atp/prevencion/{id}	Integración / Contrato	Rama / API / UI	Crítica	Rama feature/H77-editar-evento-prevencion comparada con origin/develop y sgrai-api vivo en localhost:3001	git merge-tree origin/develop HEAD; GET http://localhost:3001/openapi.json; revisión de api-generated.d.ts:8439-8477, ModalEditarEventoPrevencion.tsx y H77-editar-evento-prevencion.md	0 conflictos de merge, EN_EJECUCION unificado y contrato recursos alineado de punta a punta entre sgrai-api OpenAPI, api-generated.d.ts, prevencionService, modal y manual (CA-2)	[Ciclo 3 07/12/2026]: Merge limpio (Exit 0) y EN_EJECUCION alineado, pero persiste ruptura contractual: sgrai-api restauró recursos en OpenAPI/PATCH, mientras sgrai-web conservó api-generated.d.ts sin regenerar y eliminó la edición de recursos del modal/DAL, incumpliendo CA-2 y dejando inconsistencias en el manual (L13 vs L37, captura obsoleta)	ABIERTO	02/12/2026 21:20	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H77-WEB-02	Control RBAC Fail-Closed frente a AuthContext (auth.cargando), condicionamiento de autoLoad y remoción de cabecera obsoleta x-user-id (CA-5)	Seguridad / RBAC / Contrato	Vista / Service DAL	Alta	Usuario autenticado vía cookie JWT o sin permisos de lectura/edición; contrato OpenAPI con header?: never	Navegación a EventosPrevencionView con auth.cargando = true o sin permiso; PATCH sin Bearer enviando x-user-id; suite RBAC	Bloqueo Fail-Closed hasta resolver AuthContext, sin ejecutar GET/socket sin permiso y envío exclusivo de Authorization: Bearer sin x-user-id	[Ciclo 3 07/12/2026]: EventosPrevencionView aplica Fail-Closed y condiciona autoLoad a !cargandoSesion && puedeLeer; prevencionService omite x-user-id (7/7 en EventosPrevencionView.test.tsx; 21/21 en prevencionService.test.ts; 401/403 en vivo)	CORREGIDO	02/12/2026 21:20	07/12/2026 15:05	fix(prevencion): corregir observaciones QA BUG-H77-WEB-01 a 06 e integrar develop (HU-77)
BUG-H77-WEB-03	Preservación de salas WebSocket compartidas, manejo de tecla Escape Modal/Drawer, sincronización post-edición y visibilidad de actualizadoPorId (CA-4)	Tiempo Real / Ciclo de Vida	Hook / UI / Drawer	Alta	KanbanBoard y EventosPrevencionView compartiendo getSocket(); ModalEditarEventoPrevencion abierto sobre EventoPrevencionDrawer	Desmontaje secundario en usePrevencionSocket.test.ts; hayModalAbierto con Escape; onSuccess(actualizado) y campo Última Edición Por en Drawer	Conteo de referencias evita salir/leave en socket compartido; Escape cierra solo el modal; Drawer actualiza con actualizado y muestra actualizadoPorId	[Ciclo 3 07/12/2026]: suscribirSalasSocket y onPrevencionActualizada verificados (7/7 en usePrevencionSocket.test.ts), junto a hayModalAbierto, actualizadoPorId en Drawer y setEventoSeleccionado(actualizado)	CORREGIDO	02/12/2026 21:20	07/12/2026 15:05	fix(prevencion): corregir observaciones QA BUG-H77-WEB-01 a 06 e integrar develop (HU-77)
BUG-H77-WEB-04	Edición fluida de cantidad, renderizado de errores 400 por fila (recursos.0.cantidad), filtro de inventario (esIndividual), bloqueo en 409 y guarda doble-envío	Validación / Concurrencia / UX	Modal / Formulario	Alta	ModalEditarEventoPrevencion abierto ante conflicto 409 ESTADO_BLOQUEADO o envíos consecutivos	Doble submit rápido y rechazo PrevencionServiceError 409 ESTADO_BLOQUEADO; revisión de controles reactivos	Bloquea controles tras 409 ESTADO_BLOQUEADO e impide doble PATCH con submittingRef (preservando manejo de recursos al restaurarse BUG-H77-WEB-01)	[Ciclo 3 07/12/2026]: Guarda submittingRef y bloqueo post-409 verificados en ModalEditarEventoPrevencion.test.tsx (76ms). (Nota: los controles por fila de recursos fueron retirados en 2e506ec y deberán recuperarse junto con BUG-H77-WEB-01.)	CORREGIDO	02/12/2026 21:20	07/12/2026 15:05	fix(prevencion): corregir observaciones QA BUG-H77-WEB-01 a 06 e integrar develop (HU-77)
BUG-H77-WEB-05	Cumplimiento de componentes institucionales (Heading, Button, InlineNotice, Chip) y humanización de enums (GEMINI.md §3)	Estándar UI / Calidad	Componentes Prevención	Media	Inspección estática y renderizado de EventoPrevencionDrawer, EventosPrevencionTabla, EventosPrevencionFiltros y ModalEditarEventoPrevencion	Revisión de etiquetas JSX, variantes de botón, InlineNotice, Chip y formatearEstado(estado) en filtros activos	Uso exclusivo de Heading, Button variant="teal"/"ghost", InlineNotice, Chip y humanización completa vía estadoUtils.ts	[Ciclo 3 07/12/2026]: Corregido al 100%; EventosPrevencionFiltros.tsx:212 ya utiliza {formatearEstado(estado)} eliminando literales crudos en chips activos (7/7 Filtros, 11/11 Drawer, 6/6 Tabla)	CORREGIDO	02/12/2026 21:20	07/12/2026 15:05	fix(prevencion): alinear contrato PATCH de prevencion con OpenAPI y limpiar filtros/manual (BUG-H77-WEB-01)
BUG-H77-WEB-06	Evidencia visual del manual H77 (GEMINI.md §7), eliminación de warning act(...) y cobertura Vitest	Documentación / Pruebas	Manual / Suites Vitest	Media	Revisión de docs/manuals/H77-editar-evento-prevencion.md, assets/H77-editar-evento-prevencion/ y ejecución verbose Vitest	Inspección de manual, assets PNG/JPG y salida stderr de EventosPrevencionView.test.tsx	Manual con capturas reales sin duplicados, referencia EN_EJECUCION y 0 warnings act(...) en suites	[Ciclo 3 07/12/2026]: Viñeta duplicada eliminada, 3 capturas presentes y 0 warnings act(...) en EventosPrevencionView.test.tsx (7/7, 536ms). (Nota: actualizar texto/captura del modal y tests de recursos al cerrar BUG-H77-WEB-01; revisar inclusión de H19-mapa-interactivo-encargado.md.)	CORREGIDO	02/12/2026 21:20	07/12/2026 15:05	fix(prevencion): corregir observaciones QA BUG-H77-WEB-01 a 06 e integrar develop (HU-77)
CP-H77-WEB-01	Despliegue del botón 'Editar Preventivo' en EventoPrevencionDrawer cuando puedeEditar es verdadero y el estado es activo (CA-1)	Funcional	Componente / Drawer	Crítica	Usuario con permiso prevencion:eventos:crear abre el detalle de evento activo	evento.estado = 'EN_EJECUCION', puedeEditar = true, onEditarEvento = vi.fn()	Se renderiza el botón 'Editar Preventivo' con ícono Pencil y al pulsar invoca onEditarEvento(evento)	[Ciclo 3 07/12/2026]: Botón 'Editar Preventivo' renderizado y callback disparado correctamente en EventoPrevencionDrawer.test.tsx (39ms)	APROBADO	02/12/2026 21:20	07/12/2026 15:05	fix(prevencion): corregir observaciones QA BUG-H77-WEB-01 a 06 e integrar develop (HU-77)
CP-H77-WEB-02	Ocultamiento de la acción 'Editar Preventivo' en EventoPrevencionDrawer cuando el evento está COMPLETADA o CANCELADA (CA-1, CA-3)	Regla de Negocio	Componente / Drawer	Crítica	Usuario con puedeEditar = true inspecciona un evento finalizado o cancelado	evento.estado = 'COMPLETADA' y evento.estado = 'CANCELADA'	El botón 'Editar Preventivo' no se renderiza en el DOM del panel lateral	[Ciclo 3 07/12/2026]: Botón ausente del DOM en COMPLETADA y CANCELADA (39ms en EventoPrevencionDrawer.test.tsx)	APROBADO	02/12/2026 21:20	07/12/2026 15:05	feat(prevencion): implementar edicion de eventos de prevencion activos y mejoras de vista (HU-77)
CP-H77-WEB-03	Habilitación y deshabilitación del botón 'Editar' en EventosPrevencionTabla sin propagar selección de fila (CA-1, CA-3)	Funcional / UX	Componente / Tabla	Alta	Tabla renderizada con eventos activos (EN_EJECUCION) y cerrados (COMPLETADA/CANCELADA) para usuario con puedeEditar = true	Fila 1 EN_EJECUCION, Fila 2 cerrado, clic en botón Editar PREV-2026-0001	Botón Button variant="teal" activo en evento en ejecución, disabled en cerrado, clic dispara onEditarEvento sin onSeleccionarEvento	[Ciclo 3 07/12/2026]: Variante teal, Chip y aislamiento de propagación verificados en EventosPrevencionTabla.test.tsx (44ms)	APROBADO	02/12/2026 21:20	07/12/2026 15:05	fix(prevencion): corregir observaciones QA BUG-H77-WEB-01 a 06 e integrar develop (HU-77)
CP-H77-WEB-04	Precarga y edición de nombre, prioridad, descripción, fecha estimada y recursos materiales asignados al abrir ModalEditarEventoPrevencion (CA-2)	Funcional	Componente / Modal	Crítica	Modal abierto sobre evento PREV-2026-0001 con recursos asignados y catálogo disponible	nombre, descripcion, fechaEstimadaFin, recursos: [{ recursoId: 'rec-1', cantidadAsignada: 10 }]	El modal precarga planificación, fechas y dotación de recursos materiales permitiendo modificarlos según CA-2	[Ciclo 3 07/12/2026]: FALLIDO (BUG-H77-WEB-01). Aunque precarga nombre, prioridad, descripcion, fechaEstimadaFin y estado (106ms), ModalEditarEventoPrevencion.tsx eliminó la carga y edición de recursos, reemplazándola por un aviso estático hacia HU-33	FALLIDO	02/12/2026 21:20	07/12/2026 15:05	Pendiente (Rechazado en Code Review)
CP-H77-WEB-05	Bloqueo de envío en cliente mediante Zod cuando no se ha modificado ningún campo (CA-2)	Validación	Modal / Schema Zod	Alta	Modal abierto con datos iniciales sin cambios del usuario	Clic directo en "Guardar Cambios" sin alterar campos	editarEventoPrevencionSchema rechaza con mensaje "Debe modificar al menos un campo antes de guardar los cambios." sin invocar al servicio	[Ciclo 3 07/12/2026]: Mensaje en InlineNotice desplegado y editarEventoPrevencion no invocado (137ms)	APROBADO	02/12/2026 21:20	07/12/2026 15:05	feat(prevencion): implementar edicion de eventos de prevencion activos y mejoras de vista (HU-77)
CP-H77-WEB-06	Validación cliente Zod ante descripción de tareas inferior a 5 caracteres (CA-2)	Validación	Modal / Schema Zod	Alta	Modal abierto sobre evento activo	descripcion: 'abc' y clic en "Guardar Cambios"	Se muestra error inline "La descripción de tareas debe tener al menos 5 caracteres." y se aborta el envío	[Ciclo 3 07/12/2026]: Validación inline desplegada y servicio no llamado (53ms)	APROBADO	02/12/2026 21:20	07/12/2026 15:05	feat(prevencion): implementar edicion de eventos de prevencion activos y mejoras de vista (HU-77)
CP-H77-WEB-07	Envío parcial con solo los campos modificados (incluyendo fechaEstimadaFin ISO 8601 o null), toast de confirmación y cierre del modal en 200 OK (CA-2)	Integración UI	Modal / Service	Crítica	Modal abierto; editarEventoPrevencion resuelve con objeto actualizado	Modificar nombre, prioridad, descripcion y limpiar fechaEstimadaFin: null o enviar ISO 8601	Envía payload parcial, dispara showToast, invoca onSuccess(actualizado) y ejecuta onClose()	[Ciclo 3 07/12/2026]: Envío parcial, ISO 8601 y limpieza null verificados en ModalEditarEventoPrevencion.test.tsx (67ms y 36ms)	APROBADO	02/12/2026 21:20	07/12/2026 15:05	fix(prevencion): alinear contrato PATCH de prevencion con OpenAPI y limpiar filtros/manual (BUG-H77-WEB-01)
CP-H77-WEB-08	Retención del modal abierto, deshabilitación de controles y guarda anti doble-envío cuando la API responde 409 Conflict por estado bloqueado (CA-3)	Manejo de Errores / Concurrencia	Modal / UI	Crítica	Evento modificado concurrentemente a COMPLETADA en servidor	Rechazo PrevencionServiceError 409 (ESTADO_BLOQUEADO) y doble submit consecutivo	El modal muestra InlineNotice, bloquea controles e impide llamadas duplicadas sin ejecutar onClose	[Ciclo 3 07/12/2026]: Alerta visible, deshabilitación de controles y guarda submittingRef verificados (76ms)	APROBADO	02/12/2026 21:20	07/12/2026 15:05	fix(prevencion): corregir observaciones QA BUG-H77-WEB-01 a 06 e integrar develop (HU-77)
CP-H77-WEB-09	Consumo de PATCH /api/eventos-atp/prevencion/{id} en capa DAL y clasificación de errores 409, 400 y 403 (CA-3, CA-5)	Pruebas Unitarias	Service DAL	Crítica	Mock de apiClient.PATCH con Bearer token en prevencionService.test.ts	Respuestas simuladas 200 OK, 409 estado, 400 fieldErrors y 403 Forbidden	Retorna DTO en 200, clasifica conflictos 409, mapea fieldErrors 400 y preserva mensaje 403	[Ciclo 3 07/12/2026]: 4/4 pruebas unitarias de editarEventoPrevencion aprobadas (21/21 en prevencionService.test.ts, 19ms)	APROBADO	02/12/2026 21:20	07/12/2026 15:05	fix(prevencion): alinear contrato PATCH de prevencion con OpenAPI y limpiar filtros/manual (BUG-H77-WEB-01)
CP-H77-WEB-10	Suscripción al evento WebSocket prevencion:actualizada en usePrevencionSocket y conteo de referencias entre salas operativas	Tiempo Real	Hook / Socket.io	Alta	Hook usePrevencionSocket montado con onEventoActualizado y consumidores simultáneos	Emisión simulada 'prevencion:actualizada' y desmontaje parcial de consumidor secundario	Invoca onEventoActualizado y preserva suscripción activa en salas compartidas mediante suscribirSalasSocket	[Ciclo 3 07/12/2026]: 7/7 pruebas en usePrevencionSocket.test.ts aprobadas (68ms)	APROBADO	02/12/2026 21:20	07/12/2026 15:05	fix(prevencion): corregir observaciones QA BUG-H77-WEB-01 a 06 e integrar develop (HU-77)
CP-H77-WEB-11	Prueba HTTP en vivo PATCH /api/eventos-atp/prevencion/{id} (200 OK) actualizando descripción, prioridad, fecha y recursos con auditoría (CA-2, CA-4)	Integración API / cURL	Backend / DB	Crítica	sgrai-api rama HU-77 activo en http://localhost:3001 con token JWT de encargado@valdivia.cl	PATCH .../91d99083-... con descripcion, prioridad: "CRITICA", fechaEstimadaFin y recursos (10 Sacos de Arena H41), más prueba solo-recursos	API responde 200 OK actualizando todos los campos incluidos recursos, actualizadoPorId y actualizadoEn	[Ciclo 3 07/12/2026]: 200 OK verificado en vivo tanto con campos mixtos (actualizadoEn: "2026-12-07T18:02:36.410Z") como solo con recursos (10 Sacos de Arena H41 persistidos); fixture restaurado (recursos: [])	APROBADO	02/12/2026 21:20	07/12/2026 15:05	fix(eventos-atp): restaurar edicion de recursos con inventario hibrido y emitir recurso:actualizado (HU-77)
CP-H77-WEB-12	Prueba HTTP en vivo 409 Conflict ante evento COMPLETADA, CANCELADA, sobregiro de stock y bloqueo 400 de activo esIndividual (CA-3)	Integración API / cURL	Backend / Negocio	Crítica	Eventos sembrados PREV-2026-9003 (COMPLETADA), PREV-2026-9004 (CANCELADA), Sacos de Arena H41 e individual Motobomba Caudal 4"	PATCH sobre ...9003, ...9004, Sacos de Arena (99999) y Motobomba (cantidad: 2)	409 Conflict para estados terminales y sobregiro de stock; 400 Bad Request para cantidad > 1 en recurso individual	[Ciclo 3 07/12/2026]: Verificado en vivo en los 4 escenarios (409 en COMPLETADA, CANCELADA y sobregiro "Solicitado adicional: 99989, Disponible: 290."; 400 en individual > 1)	APROBADO	02/12/2026 21:20	07/12/2026 15:05	fix(eventos-atp): restaurar edicion de recursos con inventario hibrido y emitir recurso:actualizado (HU-77)
CP-H77-WEB-13	Prueba HTTP en vivo de seguridad RBAC (401 sin JWT, 403 Call Center / Supervisor) y validaciones 400 (recursos.0.cantidad, {}) / 404 (CA-5)	Seguridad / Contrato / cURL	Backend / Auth	Crítica	Tokens JWT de callcenter@valdivia.cl, supervisor@valdivia.cl y encargado@valdivia.cl	PATCH sin Authorization (con x-user-id), tokens sin prevencion:eventos:crear, {} vacío, recursos.0.cantidad: 0 y UUID inexistente	401 Unauthorized, 403 Forbidden ('prevencion:eventos:crear'), 400 Bad Request por campo y 404 Not Found	[Ciclo 3 07/12/2026]: Códigos 401, 403 ('prevencion:eventos:crear'), 400 (recursos.0.cantidad y {} citando recursos) y 404 verificados en vivo	APROBADO	02/12/2026 21:20	07/12/2026 15:05	fix(eventos-atp): restaurar edicion de recursos con inventario hibrido y emitir recurso:actualizado (HU-77)
CP-H77-WEB-14	Verificación de análisis estático (lint), tipos (tsc), tipografía local (next/font/local), build productivo y regresión global Vitest	Calidad / Build / CI	Proyecto Completo	Crítica	Rama feature/H77-editar-evento-prevencion sincronizada con origin/develop	npm run lint, npx tsc --noEmit, grep -rn "next/font/google" src, npm run build, npm test -- --run, git merge-tree origin/develop HEAD	Código de salida 0 en todos los pipelines sin regresiones, sin Google Fonts ni conflictos con develop	[Ciclo 3 07/12/2026]: lint (Exit 0, 5 warnings preexistentes en otros módulos), tsc (Exit 0), sin Google Fonts, next build (51 rutas, Exit 0), git merge-tree (Exit 0) y 177/177 (1390/1390 en 35.45s corrida aislada)	APROBADO	02/12/2026 21:20	07/12/2026 15:05	fix(prevencion): alinear contrato PATCH de prevencion con OpenAPI y limpiar filtros/manual (BUG-H77-WEB-01)
````

---

## 5. Guía de Ejecución Paso a Paso y Evidencias Técnicas Replicables (Ciclo 3 — Re-Test)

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

**Evidencia real obtenida (`07/12/2026`):**
```text
 ✓ src/services/__tests__/prevencionService.test.ts (21 tests) 19ms
 ✓ src/hooks/__tests__/usePrevencionSocket.test.ts (7 tests) 68ms
 ✓ src/components/mando/prevencion/__tests__/EventosPrevencionFiltros.test.tsx (7 tests) 295ms
 ✓ src/components/mando/prevencion/__tests__/EventosPrevencionTabla.test.tsx (6 tests) 335ms
 ✓ src/hooks/__tests__/useEventosPrevencion.test.ts (7 tests) 727ms
 ✓ src/components/mando/prevencion/__tests__/ModalEditarEventoPrevencion.test.tsx (6 tests) 476ms
 ✓ src/components/mando/prevencion/__tests__/EventoPrevencionDrawer.test.tsx (11 tests) 533ms
 ✓ src/components/mando/prevencion/__tests__/EventosPrevencionView.test.tsx (7 tests) 536ms

 Test Files  8 passed (8)
      Tests  72 passed (72)
   Duration  2.44s
```
*(0 advertencias `act(...)` en `stderr`.)*

#### Ejecución filtrada por patrón con `npm test -- -t "..."`
```bash
npm test -- -t "ModalEditarEventoPrevencion"
```

**Evidencia real obtenida (`07/12/2026`):**
```text
 Test Files  1 passed | 176 skipped (177)
      Tests  6 passed | 1384 skipped (1390)
   Duration  39.38s
```

#### Suite completa del repositorio (`sgrai-web`)
```bash
npm test -- --run
```

**Evidencia real obtenida (`07/12/2026`, corrida aislada):**
```text
 Test Files  177 passed (177)
      Tests  1390 passed (1390)
   Duration  35.45s
```

### 5.2. Análisis Estático, Tipado, Compilación e Integración Git

```bash
npm run lint
npx tsc --noEmit
grep -rn "next/font/google" src || echo "OK: sin Google Fonts"
npm run build
git merge-tree --write-tree origin/develop HEAD
git -C ../api merge-tree --write-tree origin/develop HEAD
```

**Evidencia real obtenida (`07/12/2026`):**
```text
npm run lint
# src/components/mando/drawer/IncidenteMisionesSection.tsx: 2 warnings preexistentes
# src/hooks/__tests__/useIncidentesKanban.test.ts: 3 warnings preexistentes
# ✖ 5 problems (0 errors, 5 warnings) — Exit code 0

npx tsc --noEmit             # Exit code 0
grep -rn "next/font/google"  # OK: sin Google Fonts
npm run build                # Next.js 16.3.4 (webpack): Compiled successfully in 6.7s; Finished TypeScript in 7.9s; Generating static pages (51/51) in 1028ms (Exit code 0)
git merge-tree (web & api)   # Exit code 0 en ambos repositorios (0 conflictos)
```

### 5.3. Contrastación OpenAPI y Pruebas HTTP/JSON en Vivo con cURL (`http://localhost:3001`)

#### Verificación del esquema OpenAPI vivo vs `src/types/api-generated.d.ts` (`BUG-H77-WEB-01`)
```bash
curl -s "http://localhost:3001/openapi.json" | node -e "
const d=JSON.parse(require('fs').readFileSync(0,'utf8'));
const p=d.paths?.['/api/eventos-atp/prevencion/{id}']?.patch;
console.log(JSON.stringify(p?.requestBody?.content?.['application/json']?.schema, null, 2));
"
```

**Respuesta real obtenida de `sgrai-api` (`07/12/2026`):**
```json
{
  "type": "object",
  "properties": {
    "nombre": { "type": "string", "minLength": 3, "maxLength": 150 },
    "descripcion": { "type": "string", "minLength": 5, "maxLength": 1000 },
    "prioridad": { "type": "string", "enum": ["BAJA", "MEDIA", "ALTA", "CRITICA"] },
    "fechaEstimadaFin": { "type": "string", "nullable": true, "format": "date-time" },
    "recursos": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "recursoId": { "type": "string", "format": "uuid" },
          "cantidad": { "type": "integer", "minimum": 1 }
        },
        "required": ["recursoId", "cantidad"]
      },
      "description": "Dotación completa de recursos materiales vinculados al evento (reemplaza la lista anterior)"
    }
  }
}
```
*(En contraste, `src/types/api-generated.d.ts:8454-8477` en `sgrai-web` no contiene `recursos` al no haberse regenerado.)*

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

#### Escenario A: Actualización `200 OK` con `recursos`, descripción, prioridad, fecha y auditoría (`CP-H77-WEB-11`)
```bash
curl -i -s -X PATCH "http://localhost:3001/api/eventos-atp/prevencion/91d99083-b0a4-4a23-a269-1df58dd60dbb" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ENC_TOKEN" \
  -d '{"descripcion":"Despeje urgente de rejillas y monitoreo de caudal ante frente meteorológico.","prioridad":"CRITICA","fechaEstimadaFin":"2026-12-10T18:00:00.000Z","recursos":[{"recursoId":"f4150000-0000-4000-8000-000000000009","cantidad":10}]}'
```

**Respuesta real obtenida (`07/12/2026`):**
```http
HTTP/1.1 200 OK
{"message":"Evento de prevención actualizado exitosamente.","data":{"id":"91d99083-b0a4-4a23-a269-1df58dd60dbb","codigo":"PREV-2026-0001","nombre":"Limpieza y monitoreo de sumideros en Angachilla","descripcion":"Despeje urgente de rejillas y monitoreo de caudal ante frente meteorológico.","sector":"Humedal Angachilla","direccionTexto":"Av. Simpson con Los Robles","prioridad":"CRITICA","estado":"PLANIFICADA","latitud":-39.8456,"longitud":-73.2389,"puntoCritico":null,"delegacion":{"id":"30000000-0000-4000-8000-000000000001","codigo":"DEL_NORTE","nombre":"Delegación Municipal Norte"},"mision":null,"patrulla":null,"recursos":[{"recursoId":"f4150000-0000-4000-8000-000000000009","nombre":"Sacos de Arena H41","cantidadAsignada":10}],"fechaEstimadaFin":"2026-12-10T18:00:00.000Z","eventoAtpId":null,"creadoPorId":"00000000-0000-4000-8000-000000000003","actualizadoPorId":"00000000-0000-4000-8000-000000000003","creadoEn":"2026-10-05T06:45:50.867Z","actualizadoEn":"2026-12-07T18:02:36.410Z"}}
```
*(El registro fue restaurado a `prioridad: "ALTA"`, `recursos: []` y `fechaEstimadaFin: null` al concluir la prueba.)*

#### Escenario B: Conflictos de estado / stock (`409`) y reglas de activo individual (`400`) (`CP-H77-WEB-12`)
```bash
# Sobregiro de stock (Sacos de Arena H41 = 99999)
curl -i -s -X PATCH "http://localhost:3001/api/eventos-atp/prevencion/91d99083-b0a4-4a23-a269-1df58dd60dbb" \
  -H "Content-Type: application/json" -H "Authorization: Bearer $ENC_TOKEN" \
  -d '{"recursos":[{"recursoId":"f4150000-0000-4000-8000-000000000009","cantidad":99999}]}'

# Activo individual con cantidad > 1 (Motobomba Caudal 4" = 2)
curl -i -s -X PATCH "http://localhost:3001/api/eventos-atp/prevencion/91d99083-b0a4-4a23-a269-1df58dd60dbb" \
  -H "Content-Type: application/json" -H "Authorization: Bearer $ENC_TOKEN" \
  -d '{"recursos":[{"recursoId":"e1000000-0000-4000-8000-000000000001","cantidad":2}]}'

# Estados terminales COMPLETADA / CANCELADA
curl -i -s -X PATCH "http://localhost:3001/api/eventos-atp/prevencion/81000000-0000-4000-8000-000000000003" \
  -H "Content-Type: application/json" -H "Authorization: Bearer $ENC_TOKEN" \
  -d '{"descripcion":"Intento editar completada"}'

curl -i -s -X PATCH "http://localhost:3001/api/eventos-atp/prevencion/81000000-0000-4000-8000-000000000004" \
  -H "Content-Type: application/json" -H "Authorization: Bearer $ENC_TOKEN" \
  -d '{"descripcion":"Intento editar cancelada"}'
```

**Respuestas reales obtenidas (`07/12/2026`):**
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

**Respuestas reales obtenidas (`07/12/2026`):**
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

| Criterio de Aceptación (CA) | Descripción | Casos y Defectos Asociados | Estado QA (Re-Test `07/12/2026`) |
|---|---|---|:---:|
| **CA-1** | En el detalle del evento de prevención, debe existir la opción `'Editar Preventivo'`. | `CP-H77-WEB-01`, `CP-H77-WEB-02`, `CP-H77-WEB-03`, `BUG-H77-WEB-05` | **CUMPLIDO** |
| **CA-2** | El modal debe permitir modificar: descripción de tareas, fecha estimada de finalización y recursos materiales vinculados. | `CP-H77-WEB-04`, `CP-H77-WEB-05`, `CP-H77-WEB-06`, `CP-H77-WEB-07`, `CP-H77-WEB-11`, `BUG-H77-WEB-01`, `BUG-H77-WEB-04`, `BUG-H77-WEB-06` | **NO CUMPLIDO (`BUG-H77-WEB-01` abierto y `CP-H77-WEB-04` fallido: UI omitió `recursos` aunque `sgrai-api` los restauró)** |
| **CA-3** | La acción debe estar bloqueada con `409 Conflict` si el evento se encuentra en estado `COMPLETADA` o `CANCELADA`. | `CP-H77-WEB-02`, `CP-H77-WEB-03`, `CP-H77-WEB-08`, `CP-H77-WEB-09`, `CP-H77-WEB-12`, `BUG-H77-WEB-04` | **CUMPLIDO** |
| **CA-4** | Cada actualización debe registrar auditoría (`actualizado_en`, `actualizado_por_id`). | `CP-H77-WEB-10`, `CP-H77-WEB-11`, `BUG-H77-WEB-03` | **CUMPLIDO** |
| **CA-5** | El endpoint `PATCH /api/eventos-atp/prevencion/{id}` debe requerir permiso `prevencion:eventos:crear`. | `CP-H77-WEB-09`, `CP-H77-WEB-13`, `BUG-H77-WEB-02` | **CUMPLIDO** |
