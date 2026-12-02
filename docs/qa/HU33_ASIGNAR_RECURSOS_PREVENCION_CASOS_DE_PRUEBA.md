# Informe y Matriz de Casos de Prueba de Frontend (QA): HU-33 — Asignar Patrullas y Recursos Logísticos a Eventos de Prevención Comunal

> **Documento Oficial de Aseguramiento de Calidad (QA) — Frontend Web**  
> **Proyecto:** Sistema de Gestión de Recursos para Atención de Incidentes (SGRAI) — Dirección de Gestión de Riesgos de Desastres, Municipalidad de Valdivia.  
> **Módulo:** Centro de Mando / Gestión de Eventos Preventivos (`sgrai-web` — `/eventos-atp/prevencion/[id]` y `/gestion/centro-incidentes?tab=prevencion`).  
> **Historia de Usuario:** HU-33 — *"Como Encargado Quiero asignar patrullas y recursos logísticos a eventos programados de prevención comunal Para desplegar personal y materiales en puntos críticos para la ejecución de obras preventivas y mitigación antes de la ocurrencia de emergencias."*  
> **Desarrollador Asignado:** zetastormy (Cristóbal Veas)  
> **Auditor Técnico:** Departamento de Aseguramiento de Calidad SGRAI  
> **Servicio Web Auditado:** `sgrai-web` (Next.js 16.3.4 App Router + React 19.2.8 + TypeScript 5 + openapi-fetch + Socket.io Client + Leaflet + Vitest v3.2.7 + Testing Library + CSS Modules).  
> **Rama Git Evaluada:** `feature/h33-asignar-recursos-prevencion`  
> **Commits Clave Evaluados:**  
> * `chore(types): regenerar tipos OpenAPI con endpoints de prevencion HU-33`  
> * `fix(types): alinear cabeceras BearerAuth y payload de misiones con schema OpenAPI`  
> * `feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33)`  
> * `test(prevencion): agregar pruebas unitarias e integracion para HU-33`  
> * `docs(manuals): documentar asignacion preventiva HU-33 y diagrama de secuencia`  
> * `fix(prevencion,mando): unificar asignacion de recursos por mision, humanizar enums y retirar citas de reglas`  
> * `test(prevencion,mando): actualizar pruebas de misiones, creacion/edicion preventiva y relevo tactico`  
> * `Merge branch 'develop' into feature/h33-asignar-recursos-prevencion`  
> * `fix(prevencion,mando): resolver observaciones QA de OpenAPI, socket refcount, fail-closed y validacion 3.6 (HU-33)`  
> * `test(prevencion): alinear manual H33 y agregar pruebas de regresion QA`  
> * `merge: sincronizar origin/develop en feature/h33-asignar-recursos-prevencion (HU-33)`  
> * `fix(prevencion): migrar badges y botón eliminar fila a Chip/Button y alinear EN_EJECUCION (BUG-H33-WEB-08)`  
>
> **Fecha de Auditoría Inicial QA:** 30 de Noviembre de 2026 12:55.  
> **Fecha de Re-Test #1 QA:** 01 de Diciembre de 2026 15:06.  
> **Fecha de Re-Test #2 QA:** 01 de Diciembre de 2026 23:45.  
> **Estado de Certificación:** 🔴 **RECHAZADO EN RE-TEST #2 — CAMBIOS SOLICITADOS (`8` Defectos Corregidos, `1` Diferido por Coordinación de Equipo, `2` Conflictos de Integración con `origin/develop` Abiertos)**.

---

## 1. Resumen Ejecutivo de Pruebas Frontend (Re-Test #2)

Tras la sincronización previa con `develop` (`merge: sincronizar origin/develop en feature/h33-asignar-recursos-prevencion (HU-33)`) y los commits de corrección (`fix(prevencion): migrar badges y botón eliminar fila a Chip/Button y alinear EN_EJECUCION (BUG-H33-WEB-08)` en `sgrai-web` y `fix(eventos-atp): transicionar evento de prevención a EN_EJECUCION al asignar recursos (BUG-H33-API-01)` en `sgrai-api`), se ejecutó el **Re-Test #2**.

Se confirmó la subsanación completa en código, estilos, manual de texto y pruebas de regresión de **`BUG-H33-WEB-08`** y **`BUG-H33-API-01`**, manteniendo vigentes los `6` fixes del ciclo anterior (`BUG-H33-WEB-01` a `BUG-H33-WEB-06`, con armonización adicional de `usePrevencionSocket` sobre `suscribirSalasSocket` de `roomManager.ts`). Asimismo, **`BUG-H33-WEB-07`** queda en estado **`DIFERIDO`** tras la verificación del bloque `recursosSinMision` y texto del manual, quedando la incorporación de capturas PNG fuera de este ciclo por coordinación del equipo.

No obstante, con posterioridad al último push de la rama (`01/12/2026 20:03`), el PR #48 (`feature/H60-vincular-evento-atp`) fue integrado en `origin/develop` en ambos repositorios (`01/12/2026 20:22`), generando **conflictos de fusión reales** detectados por `git merge-tree --write-tree origin/develop HEAD` (`10` archivos en `sgrai-web` y `5` archivos en `sgrai-api`, registrados como **`BUG-H33-WEB-09`** y **`BUG-H33-API-02`**), lo que impide aprobar la fusión del Pull Request mientras no se resincronice la rama y se ejecute la verificación posterior al merge.

| Métrica | Auditoría Inicial (`30/11/2026`) | Re-Test #1 (`01/12/2026 15:06`) | Re-Test #2 (`01/12/2026 23:45`) | Observaciones |
|---|---:|---:|---:|---|
| **Total de Ítems Evaluados en Matriz** | **27** | **29** | **31** | `8` Corregidos + `1` Diferido + `2` Conflictos `origin/develop` Abiertos + `20` Casos Base |
| **Casos Aprobados / Corregidos** | **20** | **26** | **28** | `20` Casos Base Aprobados + `8` Fixes Verificados (`BUG-H33-WEB-01`..`06`, `08` y `API-01`) |
| **Ítems Diferidos (`DIFERIDO`)** | **0** | **0** | **1** | `BUG-H33-WEB-07` (UI/texto corregidos; capturas PNG diferidas fuera de ciclo por coordinación de equipo) |
| **Defectos Abiertos (`ABIERTO`)** | **7** | **3** | **2** (`2` Altos) | `BUG-H33-WEB-09` (`10` conflictos con `origin/develop`) y `BUG-H33-API-02` (`5` conflictos en `sgrai-api` PR #58) |
| **Casos Bloqueados (`BLOQUEADO`)** | **0** | **0** | **0** | Validación estática, compilación y Vitest operativos; E2E HTTP pendiente de entorno levantado en rama HU-33 |
| **Tasa de Aprobación / Cierre Técnico** | **74.1%** | **89.7%** | **90.3%** | `100%` funcional/UI/RBAC aprobado en `HEAD`, bloqueado únicamente por conflictos post-PR #48 con `origin/develop` |
| **Análisis Estático de Código (`npm run lint`)** | 🟢 **0 errores** | 🟢 **0 errores** | 🟢 **0 errores** | `0` errores (`3` warnings previos heredados de `develop` en `useIncidentesKanban.test.ts`) |
| **Chequeo de Tipos Estáticos (`npx tsc --noEmit`)** | 🟢 **0 errores** | 🟢 **0 errores** | 🟢 **0 errores** | Compilación limpia tras `npx next typegen` y verificación de `api-generated.d.ts` |
| **Compilación de Producción (`npm run build`)** | 🟢 **Exitosa** | 🟢 **Exitosa** | 🟢 **Exitosa** | Next.js 16.3.4 webpack compila `49/49` rutas estáticas y `ƒ /eventos-atp/prevencion/[id]` / `ƒ /eventos-atp/recuperacion/[id]` |
| **Suites Automatizadas Dedicadas HU-33 (Vitest)** | 🟢 **78/78 tests** (`10` archivos) | 🟢 **92/92 tests** (`11` archivos) | 🟢 **97/97 tests** (`12` archivos) | Incluye `roomManager.test.ts` (2), `proxy.test.ts` (7), `client.test.ts` (5), `page.test.tsx` (2), `usePrevencionSocket.test.ts` (6), `prevencionService.test.ts` (21), `usePuedeAsignarMision.test.tsx` (7), `BuscadorRecursosSelect.test.tsx` (10), `EventosPrevencionTabla.test.tsx` (6), `EventoPrevencionDrawer.test.tsx` (10), `EventosPrevencionView.test.tsx` (6) y `DetalleEventoPrevencionClient.test.tsx` (15), sin warnings `act(...)` |
| **Suite Global del Proyecto (Vitest)** | 🟢 **938/938 tests** (`138` archivos) | 🟢 **1201/1201 tests** (`161` archivos) | 🟢 **1234/1234 tests** (`164` archivos) | Cero fallos en `HEAD` (`47.61s`) |
| **Integridad de Merge vs `origin/develop`** | ⚪ N/A | 🟢 `0` conflictos | 🔴 **Conflicto (`exit 1`)** | Tras el merge de PR #48 (HU-60) en `origin/develop`, `git merge-tree` falla con `10` conflictos en `sgrai-web` y `5` en `sgrai-api` |
| **Estándares UI `<Chip>` / `<Button>` y `EN_EJECUCION`** | 🔴 **NO CONFORME** | 🔴 **NO CONFORME** | 🟢 **CONFORME** | `DetalleEventoPrevencionClient.tsx`, `EventoPrevencionDrawer.tsx`, CSS y manual alineados (`BUG-H33-WEB-08` cerrado) |

---

## 2. Registro Técnico de Defectos Detectados y Validación de Re-Test

| ID Defecto | Descripción Resumida del Defecto | Severidad | Módulo / Archivo Afectado | Fecha Hallazgo | Estado | Solución / Commit | Fecha Re-Test | Dictamen QA |
|---|---|:---:|---|:---:|:---:|---|:---:|---|
| `BUG-H33-WEB-09` | **Conflictos de fusión contra `origin/develop` tras la integración de HU-60 (PR #48):** Con posterioridad al último push de `feature/h33-asignar-recursos-prevencion` (`20:03`), PR #48 (`feature/H60-vincular-evento-atp`) se integró en `origin/develop` (`20:22`), provocando `10` conflictos de contenido al simular `git merge-tree --write-tree origin/develop HEAD`, incluyendo `usePrevencionSocket.ts`, `EventoPrevencionDrawer.tsx`, `EventosPrevencionView.tsx`, `prevencionService.ts` y `api-generated.d.ts`. | Alta | `src/components/mando/ModalCrearEventoPrevencion.tsx`<br>`src/components/mando/prevencion/EventoPrevencionDrawer.tsx`<br>`src/components/mando/prevencion/EventosPrevencionView.tsx`<br>`src/hooks/useEventosPrevencion.ts`<br>`src/hooks/usePrevencionSocket.ts`<br>`src/services/prevencionService.ts`<br>`src/types/api-generated.d.ts`<br>`src/types/evento-prevencion.ts`<br>(+ 2 archivos de pruebas `.test.tsx`) | 01/12/2026 23:41 | `ABIERTO` | Pendiente (Rechazado en Code Review) | (Pendiente) | 🔴 **BLOQUEANTE DE MERGE:** Ejecutar `git merge origin/develop` preservando tanto la vinculación ATP (`eventoAtpId`, `evento_atp:vinculado`, `<VinculoEventoAtpPanel />`, `<SelectorEventoAtp />`) como la asignación HU-33 y regenerar `api-generated.d.ts` una vez sincronizado `sgrai-api`. |
| `BUG-H33-API-02` | **Conflictos de fusión contra `origin/develop` en `sgrai-api` (PR #58) tras la integración de HU-60 (PR #48):** Al evaluar `git merge-tree --write-tree origin/develop origin/feature/h33-asignar-recursos-prevencion` en el repositorio hermano `sgrai-api`, existen `5` conflictos de fusión en el módulo de eventos preventivos y su documentación OpenAPI. | Alta | `sgrai-api/docs/api/eventos-atp.md`<br>`sgrai-api/src/app/api/eventos-atp/prevencion/route.ts`<br>`sgrai-api/src/modules/eventos-atp/evento-prevencion.repository.ts`<br>`sgrai-api/src/modules/eventos-atp/evento-prevencion.schema.ts`<br>`sgrai-api/src/modules/eventos-atp/evento-prevencion.service.ts` | 01/12/2026 23:41 | `ABIERTO` | Pendiente (Rechazado en Code Review) | (Pendiente) | 🔴 **BLOQUEANTE DE MERGE (INTEGRACIÓN):** Resolver conflictos en `sgrai-api` preservando filtros/RBAC de HU-60 (`eventoAtpId`, `PERMISO_VINCULAR_EVENTO_ATP`, `EventoAtpNoActivoError`) y asignación/detalle `EN_EJECUCION` de HU-33 antes de regenerar `api-generated.d.ts` en `sgrai-web`. |
| `BUG-H33-WEB-07` | **Manual de usuario HU-33 sin capturas de pantalla (`GEMINI.md` §7), referencias desactualizadas y visibilidad inicial de recursos sin `misionId`:** En la auditoría inicial `DetalleEventoPrevencionClient.tsx` omitía recursos con `misionId = null` y el manual presentaba desfases de texto y ausencia de capturas en `assets/`. | Media | `docs/manuals/H33-asignar-recursos-prevencion.md`<br>`docs/manuals/assets/H33-asignar-recursos-prevencion/`<br>`src/components/prevencion/DetalleEventoPrevencionClient.tsx` | 30/11/2026 12:52 | `DIFERIDO` | test(prevencion): alinear manual H33 y agregar pruebas de regresion QA | 01/12/2026 23:45 | 🟡 **ACEPTADO COMO DIFERIDO:** Bloque `recursosSinMision` (`data-testid="recursos-sin-mision-block"`) y texto del manual §3/§6 verificados y cubiertos por prueba #14; `docs/manuals/assets/H33-asignar-recursos-prevencion/` continúa con `.gitkeep` solamente y su inclusión en el manual oficial fue diferida fuera de este ciclo por coordinación del equipo. |
| `BUG-H33-WEB-08` | **Regresión post-merge en estilo CSS del estado `EN_EJECUCION`, referencias `EN_CURSO` en manual y componentes UI sin `<Chip>`/`<Button>`:** `.estadoEN_CURSO` causaba clase `undefined`, existían badges `<span>`/`<button>` crudos y el manual citaba `EN_CURSO`. | Alta | `src/components/prevencion/DetalleEventoPrevencion.module.css`<br>`src/components/prevencion/DetalleEventoPrevencionClient.tsx`<br>`src/components/mando/prevencion/EventoPrevencionDrawer.tsx`<br>`docs/manuals/H33-asignar-recursos-prevencion.md` | 01/12/2026 15:02 | `CORREGIDO` | fix(prevencion): migrar badges y botón eliminar fila a Chip/Button y alinear EN_EJECUCION (BUG-H33-WEB-08) | 01/12/2026 23:45 | 🟢 **CERRADO / VERIFICADO:** Badges de prioridad/estado migrados a `<Chip>` (`obtenerVarianteChipPrioridad` / `obtenerVarianteChipEstadoPrevencion`), botón eliminar fila migrado a `<Button>`, CSS `.estadoEN_CURSO` eliminado, manual actualizado a `EN_EJECUCION` (L23 y L57) y 2 pruebas de regresión aprobadas. |
| `BUG-H33-API-01` | **Desalineación contractual de estado `EN_CURSO` vs `EN_EJECUCION` en `sgrai-api` tras asignación a evento `PLANIFICADA`:** `evento-prevencion.repository.ts` L329 y `evento-prevencion.service.ts` L839 persistían y retornaban `"EN_CURSO"`. | Alta | `sgrai-api/src/modules/eventos-atp/evento-prevencion.repository.ts` (L329)<br>`sgrai-api/src/modules/eventos-atp/evento-prevencion.service.ts` (L838-L839) | 01/12/2026 15:02 | `CORREGIDO` | fix(eventos-atp): transicionar evento de prevención a EN_EJECUCION al asignar recursos (BUG-H33-API-01) | 01/12/2026 23:45 | 🟢 **CERRADO / VERIFICADO EN CÓDIGO:** Commit en `origin/feature/h33-asignar-recursos-prevencion` actualiza repositorio y servicio para persistir/retornar `"EN_EJECUCION"` y añade prueba unitaria verificadora (validación HTTP en vivo pendiente tras resolver conflictos y levantar entorno en rama HU-33). |
| `BUG-H33-WEB-01` | **Edición manual y corrupción de contrato OpenAPI en `api-generated.d.ts`:** Reemplazo manual de `patrullaId: string` por `patrullaId?: string \| null`. | Crítica | `src/types/api-generated.d.ts` (L7574)<br>`src/types/evento-prevencion.ts` | 30/11/2026 12:45 | `CORREGIDO` | fix(prevencion,mando): resolver observaciones QA de OpenAPI, socket refcount, fail-closed y validacion 3.6 (HU-33) | 01/12/2026 23:45 | 🟢 **CERRADO / VERIFICADO:** `patrullaId: string;` obligatorio presente en línea `7574` de `api-generated.d.ts` con `tsc --noEmit` y `npm run build` limpios (requerirá regeneración posterior al merge con HU-60). |
| `BUG-H33-WEB-02` | **Bloqueo fatal de la vista de detalle ante fallo o `403 Forbidden` de `getRecursos`.** | Alta | `src/components/prevencion/DetalleEventoPrevencionClient.tsx` | 30/11/2026 12:46 | `CORREGIDO` | fix(prevencion,mando): resolver observaciones QA de OpenAPI, socket refcount, fail-closed y validacion 3.6 (HU-33) | 01/12/2026 23:45 | 🟢 **CERRADO / VERIFICADO:** `obtenerEventoPrevencion(id)` aislado; catálogos cargados con `Promise.allSettled` y omitidos si `!puedeAsignar` o evento cerrado; prueba #13 aprobada. |
| `BUG-H33-WEB-03` | **Evicción de salas WebSocket compartidas en socket singleton al desmontar `usePrevencionSocket`.** | Alta | `src/hooks/usePrevencionSocket.ts`<br>`src/lib/socket/roomManager.ts`<br>`src/lib/socket/client.ts` | 30/11/2026 12:47 | `CORREGIDO` | fix(prevencion,mando): resolver observaciones QA de OpenAPI, socket refcount, fail-closed y validacion 3.6 (HU-33) | 01/12/2026 23:45 | 🟢 **CERRADO / VERIFICADO:** Armonizado en Re-Test #2 con `suscribirSalasSocket` (`roomManager.ts`, WeakMap por socket compartido con Kanban/Mando); `usePrevencionSocket.test.ts` (6/6), `roomManager.test.ts` (2/2) y `client.test.ts` (5/5) aprobados. |
| `BUG-H33-WEB-04` | **Bypass de política Fail-Closed en `usePuedeAsignarMision` y `EventosPrevencionView`.** | Alta | `src/hooks/usePuedeAsignarMision.ts`<br>`src/components/mando/prevencion/EventosPrevencionView.tsx` | 30/11/2026 12:48 | `CORREGIDO` | fix(prevencion,mando): resolver observaciones QA de OpenAPI, socket refcount, fail-closed y validacion 3.6 (HU-33) | 01/12/2026 23:45 | 🟢 **CERRADO / VERIFICADO:** `usePuedeAsignarMision` retorna `false` si `auth` existe con `cargando \|\| !estaAutenticado`, y `EventosPrevencionView` delega en `Boolean(isMounted && puedeAsignarHook)`. |
| `BUG-H33-WEB-05` | **Validación §3.6 incompleta en cliente para individuales con `cantidadEnUso >= 1` y recursos a granel en `EN_MANTENCION` / `NO_DISPONIBLE`.** | Media | `src/components/common/BuscadorRecursosSelect.tsx`<br>`src/components/prevencion/DetalleEventoPrevencionClient.tsx` | 30/11/2026 12:49 | `CORREGIDO` | fix(prevencion,mando): resolver observaciones QA de OpenAPI, socket refcount, fail-closed y validacion 3.6 (HU-33) | 01/12/2026 23:45 | 🟢 **CERRADO / VERIFICADO:** Bloqueo preventivo de `EN_MANTENCION`/`NO_DISPONIBLE` para todo tipo de recurso y `cantidadEnUso >= 1` / `stock <= 0` para individuales; `BuscadorRecursosSelect.test.tsx` (10/10) aprobado. |
| `BUG-H33-WEB-06` | **Clasificación incompleta de HTTP 409 ante evento desactivado y pérdida del mensaje detallado del servidor.** | Media | `src/services/prevencionService.ts`<br>`src/components/prevencion/DetalleEventoPrevencionClient.tsx` | 30/11/2026 12:50 | `CORREGIDO` | fix(prevencion,mando): resolver observaciones QA de OpenAPI, socket refcount, fail-closed y validacion 3.6 (HU-33) | 01/12/2026 23:45 | 🟢 **CERRADO / VERIFICADO:** `prevencionService` clasifica `'desactivad'` como `EVENTO_CERRADO` y UI preserva `err.message` en banner y toast (`prevencionService.test.ts` 21/21 y prueba #14 aprobados). |

---

## 3. Matriz Consolidada de Casos de Prueba (13 Columnas Institucionales)

| ID Caso | Título del Caso de Prueba | Tipo de Prueba | Nivel | Prioridad | Precondición | Datos de Prueba (Payload / Headers / Query) | Resultado Esperado | Resultado Obtenido | Estado | Fecha / Hora Ejecución | Fecha / Hora Re-Test | Solución / Commit |
|---|---|---|---|---|---|---|---|---|:---:|:---:|:---:|---|
| `BUG-H33-WEB-09` | Compatibilidad de merge limpio con `origin/develop` tras integración de PR #48 (`feature/H60-vincular-evento-atp`) en `sgrai-web` | Integración / Git | Repositorio / CI | Alta | Rama `feature/h33-asignar-recursos-prevencion` en `HEAD` y `origin/develop` actualizado | `git fetch --all --prune && git merge-tree --write-tree origin/develop HEAD` | Código de salida `0` y `0` conflictos de fusión entre HU-33 y `origin/develop` | Código de salida `1`: `10` archivos con conflicto de contenido (`ModalCrearEventoPrevencion.tsx`, `EventoPrevencionDrawer.tsx`, `EventosPrevencionView.tsx`, `useEventosPrevencion.ts`, `usePrevencionSocket.ts`, `prevencionService.ts`, `api-generated.d.ts`, `evento-prevencion.ts` y 2 `.test.tsx`) | **ABIERTO** | 01/12/2026 23:41 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H33-API-02` | Compatibilidad de merge limpio con `origin/develop` en `sgrai-api` (PR #58) tras integración de PR #48 (`feature/H60-vincular-evento-atp`) | Integración / Git | Backend / CI | Alta | Rama `origin/feature/h33-asignar-recursos-prevencion` y `origin/develop` en `sgrai-api` | `git merge-tree --write-tree origin/develop origin/feature/h33-asignar-recursos-prevencion` | Código de salida `0` y `0` conflictos de fusión para habilitar regeneración OpenAPI conjunta | Código de salida `1`: `5` archivos con conflicto (`docs/api/eventos-atp.md`, `prevencion/route.ts`, `evento-prevencion.repository.ts`, `evento-prevencion.schema.ts`, `evento-prevencion.service.ts`) | **ABIERTO** | 01/12/2026 23:41 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H33-WEB-07` | Conformidad de manual de usuario HU-33 con capturas de pantalla (`GEMINI.md` §7) y visibilidad de recursos sin `misionId` | Estándares / Doc / UI | Repositorio / UI | Media | Manual `H33-asignar-recursos-prevencion.md` y evento con `recursosAsignados` donde `misionId = null` | Inspección de `docs/manuals/assets/H33-asignar-recursos-prevencion/` y renderizado de `DetalleEventoPrevencionClient` con `misionId: null` | Recursos con `misionId = null` se exhiben en el historial, texto alineado y capturas presentes salvo exención formal | UI exhibe `recursosSinMision` (prueba #14) y manual alineó §3/§6; carpeta `assets/` mantiene solo `.gitkeep` con capturas PNG diferidas fuera de este ciclo por coordinación de equipo | **DIFERIDO** | 30/11/2026 12:52 | 01/12/2026 23:45 | test(prevencion): alinear manual H33 y agregar pruebas de regresion QA |
| `BUG-H33-WEB-08` | Alineación visual/CSS de estado `EN_EJECUCION`, texto del manual y conformidad con `<Chip>` / `<Button>` (`GEMINI.md` §3) | Regresión UI / Estándares | UI / CSS / Docs | Alta | Rama sincronizada con `EstadoEventoPrevencion` (`EN_EJECUCION`) | Inspección de `DetalleEventoPrevencionClient.tsx`, `EventoPrevencionDrawer.tsx`, `DetalleEventoPrevencion.module.css`, manual HU-33 y `npx vitest run -t "BUG-H33"` | Badges de estado y prioridad renderizan `<Chip>` (`obtenerVarianteChipEstadoPrevencion` / `obtenerVarianteChipPrioridad`), botón eliminar fila usa `<Button>`, CSS sin `.estadoEN_CURSO` y manual cita `EN_EJECUCION` | Los 2 badges migrados a `<Chip>`, botón eliminar migrado a `<Button>`, clases obsoletas retiradas de CSS, manual actualizado a `EN_EJECUCION` (L23/L57) y 2 pruebas de regresión aprobadas | **CORREGIDO** | 01/12/2026 15:02 | 01/12/2026 23:45 | fix(prevencion): migrar badges y botón eliminar fila a Chip/Button y alinear EN_EJECUCION (BUG-H33-WEB-08) |
| `BUG-H33-API-01` | Consistencia contractual de estado `EN_EJECUCION` en `sgrai-api` tras asignar recursos a evento `PLANIFICADA` | Contrato API / E2E | Backend / Integración | Alta | Evento en estado `PLANIFICADA` al recibir `POST /api/eventos-atp/prevencion/{id}/recursos` | Inspección de `origin/feature/h33-asignar-recursos-prevencion` en `sgrai-api` (`evento-prevencion.repository.ts` L329, `evento-prevencion.service.ts` L838-L839 y test unitario) | Endpoint persiste `evento_prevencion.estado = "EN_EJECUCION"` en BD y retorna `"EN_EJECUCION"` | Repositorio L329 y servicio L838-L839 actualizados a `"EN_EJECUCION"` con prueba unitaria específica añadida; validación E2E en vivo pendiente de levantar entorno en rama HU-33 | **CORREGIDO** | 01/12/2026 15:02 | 01/12/2026 23:45 | fix(eventos-atp): transicionar evento de prevención a EN_EJECUCION al asignar recursos (BUG-H33-API-01) |
| `BUG-H33-WEB-01` | Integridad de contrato OpenAPI autogenerado en `api-generated.d.ts` (`patrullaId` obligatorio en POST recursos) | Contrato API / Tipado | CI / Schema | Crítica | Archivo `src/types/api-generated.d.ts` sincronizado con OpenAPI oficial de `sgrai-api` | `grep -n -A 40 '"/api/eventos-atp/prevencion/{id}/recursos":' src/types/api-generated.d.ts` | `patrullaId: string` obligatorio en `/api/eventos-atp/prevencion/{id}/recursos`, sin ediciones manuales en el archivo generado | Línea `7574` define `patrullaId: string;` obligatorio y `tsc --noEmit` compila con `0` errores (deberá regenerarse tras resolver merge con HU-60) | **CORREGIDO** | 30/11/2026 12:45 | 01/12/2026 23:45 | fix(prevencion,mando): resolver observaciones QA de OpenAPI, socket refcount, fail-closed y validacion 3.6 (HU-33) |
| `BUG-H33-WEB-02` | Acceso en modo lectura a ficha de prevención sin permiso `recursos:leer` o ante fallo de `/api/recursos` | Robustez / RBAC | UI / Integración | Alta | Usuario autenticado con permiso `prevencion:eventos:leer` o `misiones:leer`, sin `recursos:leer` | Navegar a `/eventos-atp/prevencion/{id}`; `GET /api/eventos-atp/prevencion/{id}` retorna 200 y `GET /api/recursos` retorna 403 | Ficha de prevención, mapa PostGIS e historial se renderizan normalmente; sin consultas de catálogos si `!puedeAsignar` o evento cerrado | `obtenerEventoPrevencion` aislado, catálogos protegidos con `Promise.allSettled` y omitidos si `!puedeAsignar`; prueba #13 aprobada | **CORREGIDO** | 30/11/2026 12:46 | 01/12/2026 23:45 | fix(prevencion,mando): resolver observaciones QA de OpenAPI, socket refcount, fail-closed y validacion 3.6 (HU-33) |
| `BUG-H33-WEB-03` | Preservación de salas WebSocket globales (`encargado`, `sala:encargados`, `mapa`) al desmontar `usePrevencionSocket` | Tiempo Real / Socket | Hook / Integración | Alta | `KanbanBoard` montado en Centro de Mando compartiendo socket singleton `getSocket()` | Revisión de `usePrevencionSocket.ts` + `roomManager.ts`; ejecución de `usePrevencionSocket.test.ts` (6), `roomManager.test.ts` (2) y `client.test.ts` (5) | Listeners del componente desmontado se remueven con `socket.off` sin expulsar al socket singleton mientras exista otro consumidor | `usePrevencionSocket` armonizado con `suscribirSalasSocket` (`roomManager.ts`, WeakMap compartido) y `queueMicrotask` en `setConectado(true)`; `13/13` pruebas aprobadas | **CORREGIDO** | 30/11/2026 12:47 | 01/12/2026 23:45 | fix(prevencion,mando): resolver observaciones QA de OpenAPI, socket refcount, fail-closed y validacion 3.6 (HU-33) |
| `BUG-H33-WEB-04` | Cumplimiento estricto de política Fail-Closed en `usePuedeAsignarMision` y `EventosPrevencionView` | Seguridad / RBAC | Hook / UI | Alta | `AuthProvider` y `SimulatedSessionProvider` montados en `src/app/layout.tsx` | Escenario A: `AuthContext` presente con `cargando: false`, `estaAutenticado: false`; Escenario B: `AuthContext` con `cargando: true` en `EventosPrevencionView` | Ambos escenarios retornan `false` y ocultan botones/formulario de asignación táctica (`misiones:asignar`) | `usePuedeAsignarMision` retorna `false` si `auth.cargando \|\| !auth.estaAutenticado` y `EventosPrevencionView` delega exclusivamente en `puedeAsignarHook` (`7/7` y `6/6` tests aprobados) | **CORREGIDO** | 30/11/2026 12:48 | 01/12/2026 23:45 | fix(prevencion,mando): resolver observaciones QA de OpenAPI, socket refcount, fail-closed y validacion 3.6 (HU-33) |
| `BUG-H33-WEB-05` | Validación completa §3.6 en `BuscadorRecursosSelect` y formulario para activos ocupados y granel en mantención | Regla de Negocio §3.6 | UI / Validación | Media | Inventario contiene activo individual con `estado: DISPONIBLE` y `cantidadEnUso: 1`, y recurso granel con `estado: EN_MANTENCION` | Selección de ambos recursos en `BuscadorRecursosSelect` y validación en `calcularValidacionFormulario` | Ambos ítems aparecen inhabilitados en el desplegable y bloqueados antes de enviar al servidor | `esRecursoDeshabilitado` y `calcularValidacionFormulario` bloquean `EN_MANTENCION`/`NO_DISPONIBLE` en granel e individuales y `cantidadEnUso >= 1` en individuales (`10/10` tests aprobados) | **CORREGIDO** | 30/11/2026 12:49 | 01/12/2026 23:45 | fix(prevencion,mando): resolver observaciones QA de OpenAPI, socket refcount, fail-closed y validacion 3.6 (HU-33) |
| `BUG-H33-WEB-06` | Clasificación de conflicto HTTP 409 para evento desactivado y despliegue del detalle de stock/recurso del backend | Manejo de Errores | DAL / UI | Media | Evento con `activo: false` o despacho multi-recurso con quiebre de stock concurrente | Respuesta HTTP 409: `"...se encuentra desactivado del sistema."` y `"Stock insuficiente para 'Sacos de Arena 25kg'. Disponible: 3."` | Clasifica evento desactivado como `EVENTO_CERRADO` recargando el detalle; banner muestra el mensaje específico con nombre de recurso y stock | `prevencionService` clasifica `desactivad` como `EVENTO_CERRADO` y `DetalleEventoPrevencionClient` exhibe `err.message` en banner y toast (`21/21` y prueba #14 aprobadas) | **CORREGIDO** | 30/11/2026 12:50 | 01/12/2026 23:45 | fix(prevencion,mando): resolver observaciones QA de OpenAPI, socket refcount, fail-closed y validacion 3.6 (HU-33) |
| `CP-H33-WEB-01` | Renderizado de vista de detalle del evento preventivo, punto crítico PostGIS, mapa `readOnly` e historial (CA-1) | Funcional / UI | UI / Integración | Crítica | Evento `PREV-2026-0001` en estado `PLANIFICADA` con punto crítico `PC-VAL-001` | Navegar a `/eventos-atp/prevencion/prev-1234` con usuario Encargado | Despliega código, prioridad (`<Chip>`), estado (`<Chip>`), punto crítico, metadatos WGS84, mapa Leaflet `readOnly`, sección de asignación e historial | Ficha consolidada renderizada completamente con todos los bloques, controles operativos y componentes institucionales | **APROBADO** | 30/11/2026 12:53 | 01/12/2026 23:45 | fix(prevencion): migrar badges y botón eliminar fila a Chip/Button y alinear EN_EJECUCION (BUG-H33-WEB-08) |
| `CP-H33-WEB-02` | Visualización de evento preventivo con coordenadas libres sin incidente ni punto crítico previo (Regla §3.4) | Regla de Negocio §3.4 | UI / Integración | Alta | Evento preventivo creado con `puntoCritico: null` y sin incidente asociado | `GET /api/eventos-atp/prevencion/{id}` retorna `puntoCritico: null` | Muestra bloque informativo "Evento con coordenadas libres" y permite asignar patrulla y recursos sin exigir incidente | Aviso institucional desplegado correctamente y formulario de asignación completamente habilitado | **APROBADO** | 30/11/2026 12:53 | 01/12/2026 23:45 | feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33) |
| `CP-H33-WEB-03` | Filtrado exclusivo y deduplicado de patrullas verificadoras en estado `DISPONIBLE` (CA-2) | Regla de Negocio | UI / Select | Crítica | Catálogo contiene patrullas en estados `DISPONIBLE` y `EN_PREVENCION` | `patrullasService.listar({ estado: 'DISPONIBLE', limit: 100 })` con respuesta mixta | Selector lista únicamente patrullas en estado `DISPONIBLE` sin duplicados; excluye patrullas ocupadas | `Patrulla Centro-Sur (DISPONIBLE)` listada y `Patrulla Costa-1 (EN_PREVENCION)` excluida del `<Select>` | **APROBADO** | 30/11/2026 12:53 | 01/12/2026 23:45 | feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33) |
| `CP-H33-WEB-04` | Asignación exitosa de patrulla e insumos con transición a `EN_PREVENCION` y creación de misión `PREVENCION` (CA-2, CA-5) | Flujo Funcional E2E | UI / DAL | Crítica | Evento `PLANIFICADA`, patrulla `DISPONIBLE` y stock suficiente (`40` sacos) | `POST /api/eventos-atp/prevencion/prev-1234/recursos` `{ patrullaId: "pat-disponible-1", recursos: [{ recursoId: "rec-sacos", cantidad: 10 }] }` | HTTP 200; toast verde con código `MIS-2026-0099` y transición a `En prevención`; limpia formulario y recarga ficha, patrullas e inventario | Invocación exacta a `asignarRecursosPrevencion`, toast de éxito mostrado, formulario reiniciado y 3 consultas refrescadas | **APROBADO** | 30/11/2026 12:53 | 01/12/2026 23:45 | feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33) |
| `CP-H33-WEB-05` | Búsqueda reactiva en `BuscadorRecursosSelect` y selección de insumos a granel con cálculo de stock visible (CA-3) | Funcional / UX | UI / Componente | Alta | Inventario con "Sacos de Arena 25kg" (`cantidadInventario: 50`, `cantidadEnUso: 10`) | Escribir `"Sacos"` en `BuscadorRecursosSelect` y seleccionar el ítem | Filtra en vivo por nombre/estado, muestra badge `"40 disponibles"` y habilita input numérico con `min=1` | Filtrado instantáneo, badge `"40 disponibles"` visible e input de cantidad habilitado | **APROBADO** | 30/11/2026 12:53 | 01/12/2026 23:45 | feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33) |
| `CP-H33-WEB-06` | Bloqueo de cantidad fija en `1` unidad para activos individuales serializados (CA-4 / Regla §3.6) | Regla de Negocio §3.6 | UI / Form | Crítica | Inventario incluye `"Motobomba de Achique 3\""` con `esIndividual: true`, `estado: DISPONIBLE` | Seleccionar activo individual en `BuscadorRecursosSelect` | Muestra badge `"1 Activo"`, fija cantidad en `1` y deshabilita el campo numérico (`disabled`) | Input `spinbutton` fijado en valor `1`, deshabilitado y etiqueta `"1 Activo"` desplegada | **APROBADO** | 30/11/2026 12:53 | 01/12/2026 23:45 | feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33) |
| `CP-H33-WEB-07` | Inhabilitación de activos individuales en estado `EN_MANTENCION`, `ASIGNADO` o `NO_DISPONIBLE` (CA-4 / Regla §3.6) | Regla de Negocio §3.6 | UI / Componente | Crítica | Inventario incluye `"Generador Diésel Taller"` con `esIndividual: true`, `estado: EN_MANTENCION` | Abrir desplegable de `BuscadorRecursosSelect` e intentar hacer clic en el activo en mantención | Opción marcada como deshabilitada con etiqueta roja `"En Mantención"`; clic no invoca `onChange` | Opción bloqueada visual y funcionalmente; `onChange` no es disparado | **APROBADO** | 30/11/2026 12:53 | 01/12/2026 23:45 | feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33) |
| `CP-H33-WEB-08` | Validación cliente de sobre-stock en insumos a granel (`cantidad > cantidadInventario - cantidadEnUso`) (CA-4) | Validación / Negocio | UI / Form | Alta | Insumo a granel con stock efectivo de `40` unidades | Ingresar `55` en el campo de cantidad | Muestra error `"Supera el stock disponible en bodega (máx. 40)"` y deshabilita botón de confirmación | Mensaje de exceso de stock visible y botón `"Confirmar y Despachar Misión Preventiva"` deshabilitado | **APROBADO** | 30/11/2026 12:53 | 01/12/2026 23:45 | feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33) |
| `CP-H33-WEB-09` | Gestión dinámica de grilla de insumos: agregar fila, eliminar fila con `<Button>` y bloqueo de recursos duplicados (CA-3) | Funcional / UX | UI / Form | Media | Formulario con fila inicial de insumo | Clic en `"Agregar Otro Insumo"`, seleccionar `"Sacos de Arena 25kg"` en ambas filas y luego eliminar fila 2 con `<Button>` | Bloquea envío con alerta `"No puedes agregar el mismo insumo más de una vez en el despacho"`; eliminar fila restablece validez | Validación anti-duplicados activa, `<Button variant="ghost">` verificado y eliminación restaura tabla a 1 fila válida | **APROBADO** | 30/11/2026 12:53 | 01/12/2026 23:45 | fix(prevencion): migrar badges y botón eliminar fila a Chip/Button y alinear EN_EJECUCION (BUG-H33-WEB-08) |
| `CP-H33-WEB-10` | Captura y despliegue de conflictos concurrentes `409 Conflict` (`STOCK_INSUFICIENTE`, `PATRULLA_OCUPADA`, `ACTIVO_NO_DISPONIBLE`, `EVENTO_CERRADO`) (CA-4) | Concurrencia / DAL | Service / UI | Crítica | Respuesta API `409 Conflict` simulada en `prevencionService` y `DetalleEventoPrevencionClient` | Mensajes 409 de stock, patrulla ocupada, activo en mantención y evento `COMPLETADA` / desactivado | `prevencionService` tipa `tipoConflicto`, UI despliega `InlineNotice` de error con `err.message` y refresca catálogos operativos | Los 4 códigos de conflicto mapeados en `PrevencionServiceError`, banners mostrados con detalle exacto y catálogos refrescados | **APROBADO** | 30/11/2026 12:53 | 01/12/2026 23:45 | fix(prevencion,mando): resolver observaciones QA de OpenAPI, socket refcount, fail-closed y validacion 3.6 (HU-33) |
| `CP-H33-WEB-11` | Escucha, filtrado por `eventoId` y gestión de salas con `suscribirSalasSocket` (`prevencion:actualizada`, `recurso:actualizado`, `patrulla:actualizada`) (CA-6) | Tiempo Real / Socket | Hook / UI | Alta | Vista `/eventos-atp/prevencion/prev-1234` montada con `usePrevencionSocket` | Emitir `prevencion:actualizada` (otro ID y luego `prev-1234`), `recurso:actualizado` y `patrulla:actualizada` | Ignora eventos de otros IDs; recarga ficha y catálogos al recibir eventos del ID objetivo sin expulsar salas activas | Eventos de otro ID filtrados; eventos coincidentes refrescan detalle, patrullas e inventario en vivo con `roomManager.ts` | **APROBADO** | 30/11/2026 12:53 | 01/12/2026 23:45 | merge: sincronizar origin/develop en feature/h33-asignar-recursos-prevencion (HU-33) |
| `CP-H33-WEB-12` | Restricción RBAC en UI: ocultamiento del formulario de asignación sin permiso `misiones:asignar` (CA-7) | Seguridad / RBAC | UI / Permisos | Crítica | Usuario autenticado con permiso de lectura pero `usePuedeAsignarMision() === false` | Renderizado de `DetalleEventoPrevencionClient` con `mockPuedeAsignar = false` | Oculta el formulario de despacho, no dispara consultas de catálogos y muestra aviso institucional exigiendo permiso `misiones:asignar` | Botón de despacho ausente del DOM, sin consultas innecesarias y `InlineNotice` de advertencia RBAC desplegado | **APROBADO** | 30/11/2026 12:53 | 01/12/2026 23:45 | fix(prevencion,mando): resolver observaciones QA de OpenAPI, socket refcount, fail-closed y validacion 3.6 (HU-33) |
| `CP-H33-WEB-13` | Manejo de respuesta `403 Forbidden` en DAL y UI ante revocación concurrente de `misiones:asignar` (CA-7) | Seguridad / DAL | Service / UI | Crítica | Submit hacia `POST /api/eventos-atp/prevencion/{id}/recursos` rechazado con HTTP 403 | `apiClient.POST` retorna `{ response: { status: 403 } }` | `PrevencionServiceError` con `statusCode: 403` y mensaje explícito de permiso `misiones:asignar` en UI y toast | Error 403 capturado y desplegado claramente al operador sin cerrar ni corromper la vista | **APROBADO** | 30/11/2026 12:53 | 01/12/2026 23:45 | feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33) |
| `CP-H33-WEB-14` | Bloqueo del formulario de asignación cuando el evento preventivo está `COMPLETADA` o `CANCELADA` | Regla de Negocio | UI / Estado | Alta | Evento en estado final `COMPLETADA` o `CANCELADA` | `GET /api/eventos-atp/prevencion/{id}` retorna `estado: 'COMPLETADA'` | Oculta formulario y muestra aviso informativo indicando que no es posible asignar a una operación cerrada | Formulario bloqueado y `InlineNotice` informativo con estado humanizado ("Completada") visible | **APROBADO** | 30/11/2026 12:53 | 01/12/2026 23:45 | fix(prevencion,mando): unificar asignacion de recursos por mision, humanizar enums y retirar citas de reglas |
| `CP-H33-WEB-15` | Protección perimetral en `src/proxy.ts` e interceptor `apiClient` para rutas `/eventos-atp/*` | Seguridad / Routing | Middleware / DAL | Alta | Acceso a `/eventos-atp/prevencion/{id}` sin cookie o con rol de terreno (`PATRULLA_VERIFICADORA` / `DELEGADO_CUADRILLA`) | `src/__tests__/proxy.test.ts` (`7` pruebas) y revisión de `RUTAS_PROTEGIDAS` en `src/lib/api/client.ts` | Sin token redirige a `/login?returnUrl=...`; rol de terreno redirige a `/terreno`; 401 dispara `handleUnauthorizedSession` | Las `7/7` pruebas de `proxy.test.ts` aprobadas y `/eventos-atp` incluido en `RUTAS_PROTEGIDAS` | **APROBADO** | 30/11/2026 12:53 | 01/12/2026 23:45 | merge: sincronizar origin/develop en feature/h33-asignar-recursos-prevencion (HU-33) |
| `CP-H33-WEB-16` | Puntos de acceso integrados desde Tabla de Prevención, Drawer Lateral y Mapa Operativo hacia `/eventos-atp/prevencion/[id]` | Integración / Navegación | UI / Mando | Media | Encargado en `/gestion/centro-incidentes?tab=prevencion` y en Mapa Operativo | `EventosPrevencionTabla.test.tsx` (6), `EventoPrevencionDrawer.test.tsx` (10), `MapaOperativoMandoInner.tsx` (con `encodeURIComponent`) | Botón "Asignar" en tabla, CTA "Asignar Patrulla y Recursos" en Drawer y enlace seguro en popup de mapa apuntan a `/eventos-atp/prevencion/{id}` | Los `3` puntos de entrada enlazados con `encodeURIComponent(prev.id)` en mapa, chips `EN_EJECUCION` verificados en Drawer (`10/10`) y bloqueados si cerrado | **APROBADO** | 30/11/2026 12:53 | 01/12/2026 23:45 | fix(prevencion): migrar badges y botón eliminar fila a Chip/Button y alinear EN_EJECUCION (BUG-H33-WEB-08) |
| `CP-H33-WEB-17` | Manejo de errores HTTP `400 Bad Request` (validación por campo), `401 Unauthorized` y `404 Not Found` en DAL | Robustez / DAL | Service | Alta | Invocaciones a `obtenerEventoPrevencion` y `asignarRecursosPrevencion` con errores 400/401/404 | `src/services/__tests__/prevencionService.test.ts` (`21` pruebas) | Mapeo correcto de `fieldErrors` en 400, mensaje de sesión expirada en 401 y recurso/evento inexistente en 404 | `21/21` pruebas de `prevencionService.test.ts` aprobadas | **APROBADO** | 30/11/2026 12:53 | 01/12/2026 23:45 | test(prevencion): agregar pruebas unitarias e integracion para HU-33 |
| `CP-H33-WEB-18` | Humanización de enums operativos y estados en detalle e historial (`EN_EJECUCION` → `En Ejecución`, `EN_PREVENCION` → `En prevención`, `PREVENCION` → `Prevención`) | UX / Presentación | UI / Utils | Media | Evento `EN_EJECUCION` e historial con `tipoMision: 'PREVENCION'` y patrulla `EN_PREVENCION` | `DetalleEventoPrevencionClient.tsx`, `EventoPrevencionDrawer.tsx` y `src/lib/utils/estadoUtils.ts` | Etiquetas legibles en español sin códigos técnicos crudos ni clases CSS rotas | Cabeceras y badges renderizan `"En Ejecución"`, `"Prioridad Alta"`, `"Prevención"`, `"Despachada"` y `"Patrulla Verificadora Alfa (En prevención)"` | **APROBADO** | 30/11/2026 12:53 | 01/12/2026 23:45 | fix(prevencion): migrar badges y botón eliminar fila a Chip/Button y alinear EN_EJECUCION (BUG-H33-WEB-08) |
| `CP-H33-WEB-19` | Verificación de análisis estático (`npm run lint`), compilación TypeScript (`npx tsc --noEmit`) y build Next.js (`npm run build`) | Calidad / CI | Build / CI | Crítica | Rama `feature/h33-asignar-recursos-prevencion` en `HEAD` y dependencias instaladas | `npm run lint`, `npx next typegen && npx tsc --noEmit`, `npm run build` | `0` errores en ESLint, `0` errores en TypeScript y build de producción limpio con ruta `/eventos-atp/prevencion/[id]` | Los `3` comandos finalizan con código de salida `0` (`49/49` rutas estáticas + rutas dinámicas de prevención y recuperación) | **APROBADO** | 30/11/2026 12:58 | 01/12/2026 23:45 | fix(prevencion): migrar badges y botón eliminar fila a Chip/Button y alinear EN_EJECUCION (BUG-H33-WEB-08) |
| `CP-H33-WEB-20` | Ejecución integral de suites Vitest dedicadas a HU-33 y regresión global del proyecto + diagrama de secuencia | Regresión / Calidad | Unit / Integración | Crítica | Suite de pruebas Vitest v3.2.7 del repositorio `sgrai-web` | `npm test` (global), `12` suites HU-33, `npx vitest run -t "BUG-H33"` y revisión de `docs/diagrams/src/H33-secuencia.puml` | `100%` de pruebas automatizadas aprobadas sin regresiones, sin warnings `act(...)` en HU-33 y diagrama PlantUML documentado | `164/164` archivos (`1234/1234` tests) globales, `12/12` suites HU-33 (`97/97` tests) sin warnings `act(...)` y `8/8` pruebas `BUG-H33` aprobadas | **APROBADO** | 30/11/2026 12:53 | 01/12/2026 23:45 | fix(prevencion): migrar badges y botón eliminar fila a Chip/Button y alinear EN_EJECUCION (BUG-H33-WEB-08) |

---

## 4. Bloque TSV para Google Sheets

```tsv
ID Caso	Título del Caso de Prueba	Tipo de Prueba	Nivel	Prioridad	Precondición	Datos de Prueba (Payload / Headers / Query)	Resultado Esperado	Resultado Obtenido	Estado	Fecha / Hora Ejecución	Fecha / Hora Re-Test	Solución / Commit
BUG-H33-WEB-09	Compatibilidad de merge limpio con origin/develop tras integración de PR #48 (feature/H60-vincular-evento-atp) en sgrai-web	Integración / Git	Repositorio / CI	Alta	Rama feature/h33-asignar-recursos-prevencion en HEAD y origin/develop actualizado	git fetch --all --prune && git merge-tree --write-tree origin/develop HEAD	Código de salida 0 y 0 conflictos de fusión entre HU-33 y origin/develop	Código de salida 1: 10 archivos con conflicto de contenido (ModalCrearEventoPrevencion.tsx, EventoPrevencionDrawer.tsx, EventosPrevencionView.tsx, useEventosPrevencion.ts, usePrevencionSocket.ts, prevencionService.ts, api-generated.d.ts, evento-prevencion.ts y 2 .test.tsx)	ABIERTO	01/12/2026 23:41	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H33-API-02	Compatibilidad de merge limpio con origin/develop en sgrai-api (PR #58) tras integración de PR #48 (feature/H60-vincular-evento-atp)	Integración / Git	Backend / CI	Alta	Rama origin/feature/h33-asignar-recursos-prevencion y origin/develop en sgrai-api	git merge-tree --write-tree origin/develop origin/feature/h33-asignar-recursos-prevencion	Código de salida 0 y 0 conflictos de fusión para habilitar regeneración OpenAPI conjunta	Código de salida 1: 5 archivos con conflicto (docs/api/eventos-atp.md, prevencion/route.ts, evento-prevencion.repository.ts, evento-prevencion.schema.ts, evento-prevencion.service.ts)	ABIERTO	01/12/2026 23:41	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H33-WEB-07	Conformidad de manual de usuario HU-33 con capturas de pantalla (GEMINI.md §7) y visibilidad de recursos sin misionId	Estándares / Doc / UI	Repositorio / UI	Media	Manual H33-asignar-recursos-prevencion.md y evento con recursosAsignados donde misionId = null	Inspección de docs/manuals/assets/H33-asignar-recursos-prevencion/ y renderizado de DetalleEventoPrevencionClient con misionId: null	Recursos con misionId = null se exhiben en el historial, texto alineado y capturas presentes salvo exención formal	UI exhibe recursosSinMision (prueba #14) y manual alineó §3/§6; carpeta assets/ mantiene solo .gitkeep con capturas PNG diferidas fuera de este ciclo por coordinación de equipo	DIFERIDO	30/11/2026 12:52	01/12/2026 23:45	test(prevencion): alinear manual H33 y agregar pruebas de regresion QA
BUG-H33-WEB-08	Alineación visual/CSS de estado EN_EJECUCION, texto del manual y conformidad con Chip / Button (GEMINI.md §3)	Regresión UI / Estándares	UI / CSS / Docs	Alta	Rama sincronizada con EstadoEventoPrevencion (EN_EJECUCION)	Inspección de DetalleEventoPrevencionClient.tsx, EventoPrevencionDrawer.tsx, DetalleEventoPrevencion.module.css, manual HU-33 y npx vitest run -t "BUG-H33"	Badges de estado y prioridad renderizan Chip (obtenerVarianteChipEstadoPrevencion / obtenerVarianteChipPrioridad), botón eliminar fila usa Button, CSS sin .estadoEN_CURSO y manual cita EN_EJECUCION	Los 2 badges migrados a Chip, botón eliminar migrado a Button, clases obsoletas retiradas de CSS, manual actualizado a EN_EJECUCION (L23/L57) y 2 pruebas de regresión aprobadas	CORREGIDO	01/12/2026 15:02	01/12/2026 23:45	fix(prevencion): migrar badges y botón eliminar fila a Chip/Button y alinear EN_EJECUCION (BUG-H33-WEB-08)
BUG-H33-API-01	Consistencia contractual de estado EN_EJECUCION en sgrai-api tras asignar recursos a evento PLANIFICADA	Contrato API / E2E	Backend / Integración	Alta	Evento en estado PLANIFICADA al recibir POST /api/eventos-atp/prevencion/{id}/recursos	Inspección de origin/feature/h33-asignar-recursos-prevencion en sgrai-api (evento-prevencion.repository.ts L329, evento-prevencion.service.ts L838-L839 y test unitario)	Endpoint persiste evento_prevencion.estado = "EN_EJECUCION" en BD y retorna "EN_EJECUCION"	Repositorio L329 y servicio L838-L839 actualizados a "EN_EJECUCION" con prueba unitaria específica añadida; validación E2E en vivo pendiente de levantar entorno en rama HU-33	CORREGIDO	01/12/2026 15:02	01/12/2026 23:45	fix(eventos-atp): transicionar evento de prevención a EN_EJECUCION al asignar recursos (BUG-H33-API-01)
BUG-H33-WEB-01	Integridad de contrato OpenAPI autogenerado en api-generated.d.ts (patrullaId obligatorio en POST recursos)	Contrato API / Tipado	CI / Schema	Crítica	Archivo src/types/api-generated.d.ts sincronizado con OpenAPI oficial de sgrai-api	grep -n -A 40 '"/api/eventos-atp/prevencion/{id}/recursos":' src/types/api-generated.d.ts	patrullaId: string obligatorio en /api/eventos-atp/prevencion/{id}/recursos, sin ediciones manuales en el archivo generado	Línea 7574 define patrullaId: string; obligatorio y tsc --noEmit compila con 0 errores (deberá regenerarse tras resolver merge con HU-60)	CORREGIDO	30/11/2026 12:45	01/12/2026 23:45	fix(prevencion,mando): resolver observaciones QA de OpenAPI, socket refcount, fail-closed y validacion 3.6 (HU-33)
BUG-H33-WEB-02	Acceso en modo lectura a ficha de prevención sin permiso recursos:leer o ante fallo de /api/recursos	Robustez / RBAC	UI / Integración	Alta	Usuario autenticado con permiso prevencion:eventos:leer o misiones:leer, sin recursos:leer	Navegar a /eventos-atp/prevencion/{id}; GET /api/eventos-atp/prevencion/{id} retorna 200 y GET /api/recursos retorna 403	Ficha de prevención, mapa PostGIS e historial se renderizan normalmente; sin consultas de catálogos si !puedeAsignar o evento cerrado	obtenerEventoPrevencion aislado, catálogos protegidos con Promise.allSettled y omitidos si !puedeAsignar; prueba #13 aprobada	CORREGIDO	30/11/2026 12:46	01/12/2026 23:45	fix(prevencion,mando): resolver observaciones QA de OpenAPI, socket refcount, fail-closed y validacion 3.6 (HU-33)
BUG-H33-WEB-03	Preservación de salas WebSocket globales (encargado, sala:encargados, mapa) al desmontar usePrevencionSocket	Tiempo Real / Socket	Hook / Integración	Alta	KanbanBoard montado en Centro de Mando compartiendo socket singleton getSocket()	Revisión de usePrevencionSocket.ts + roomManager.ts; ejecución de usePrevencionSocket.test.ts (6), roomManager.test.ts (2) y client.test.ts (5)	Listeners del componente desmontado se remueven con socket.off sin expulsar al socket singleton mientras exista otro consumidor	usePrevencionSocket armonizado con suscribirSalasSocket (roomManager.ts, WeakMap compartido) y queueMicrotask en setConectado(true); 13/13 pruebas aprobadas	CORREGIDO	30/11/2026 12:47	01/12/2026 23:45	fix(prevencion,mando): resolver observaciones QA de OpenAPI, socket refcount, fail-closed y validacion 3.6 (HU-33)
BUG-H33-WEB-04	Cumplimiento estricto de política Fail-Closed en usePuedeAsignarMision y EventosPrevencionView	Seguridad / RBAC	Hook / UI	Alta	AuthProvider y SimulatedSessionProvider montados en src/app/layout.tsx	Escenario A: AuthContext presente con cargando: false, estaAutenticado: false; Escenario B: AuthContext con cargando: true en EventosPrevencionView	Ambos escenarios retornan false y ocultan botones/formulario de asignación táctica (misiones:asignar)	usePuedeAsignarMision retorna false si auth.cargando || !auth.estaAutenticado y EventosPrevencionView delega exclusivamente en puedeAsignarHook (7/7 y 6/6 tests aprobados)	CORREGIDO	30/11/2026 12:48	01/12/2026 23:45	fix(prevencion,mando): resolver observaciones QA de OpenAPI, socket refcount, fail-closed y validacion 3.6 (HU-33)
BUG-H33-WEB-05	Validación completa §3.6 en BuscadorRecursosSelect y formulario para activos ocupados y granel en mantención	Regla de Negocio §3.6	UI / Validación	Media	Inventario contiene activo individual con estado: DISPONIBLE y cantidadEnUso: 1, y recurso granel con estado: EN_MANTENCION	Selección de ambos recursos en BuscadorRecursosSelect y validación en calcularValidacionFormulario	Ambos ítems aparecen inhabilitados en el desplegable y bloqueados antes de enviar al servidor	esRecursoDeshabilitado y calcularValidacionFormulario bloquean EN_MANTENCION/NO_DISPONIBLE en granel e individuales y cantidadEnUso >= 1 en individuales (10/10 tests aprobados)	CORREGIDO	30/11/2026 12:49	01/12/2026 23:45	fix(prevencion,mando): resolver observaciones QA de OpenAPI, socket refcount, fail-closed y validacion 3.6 (HU-33)
BUG-H33-WEB-06	Clasificación de conflicto HTTP 409 para evento desactivado y despliegue del detalle de stock/recurso del backend	Manejo de Errores	DAL / UI	Media	Evento con activo: false o despacho multi-recurso con quiebre de stock concurrente	Respuesta HTTP 409: "...se encuentra desactivado del sistema." y "Stock insuficiente para 'Sacos de Arena 25kg'. Disponible: 3."	Clasifica evento desactivado como EVENTO_CERRADO recargando el detalle; banner muestra el mensaje específico con nombre de recurso y stock	prevencionService clasifica desactivad como EVENTO_CERRADO y DetalleEventoPrevencionClient exhibe err.message en banner y toast (21/21 y prueba #14 aprobadas)	CORREGIDO	30/11/2026 12:50	01/12/2026 23:45	fix(prevencion,mando): resolver observaciones QA de OpenAPI, socket refcount, fail-closed y validacion 3.6 (HU-33)
CP-H33-WEB-01	Renderizado de vista de detalle del evento preventivo, punto crítico PostGIS, mapa readOnly e historial (CA-1)	Funcional / UI	UI / Integración	Crítica	Evento PREV-2026-0001 en estado PLANIFICADA con punto crítico PC-VAL-001	Navegar a /eventos-atp/prevencion/prev-1234 con usuario Encargado	Despliega código, prioridad (Chip), estado (Chip), punto crítico, metadatos WGS84, mapa Leaflet readOnly, sección de asignación e historial	Ficha consolidada renderizada completamente con todos los bloques, controles operativos y componentes institucionales	APROBADO	30/11/2026 12:53	01/12/2026 23:45	fix(prevencion): migrar badges y botón eliminar fila a Chip/Button y alinear EN_EJECUCION (BUG-H33-WEB-08)
CP-H33-WEB-02	Visualización de evento preventivo con coordenadas libres sin incidente ni punto crítico previo (Regla §3.4)	Regla de Negocio §3.4	UI / Integración	Alta	Evento preventivo creado con puntoCritico: null y sin incidente asociado	GET /api/eventos-atp/prevencion/{id} retorna puntoCritico: null	Muestra bloque informativo "Evento con coordenadas libres" y permite asignar patrulla y recursos sin exigir incidente	Aviso institucional desplegado correctamente y formulario de asignación completamente habilitado	APROBADO	30/11/2026 12:53	01/12/2026 23:45	feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33)
CP-H33-WEB-03	Filtrado exclusivo y deduplicado de patrullas verificadoras en estado DISPONIBLE (CA-2)	Regla de Negocio	UI / Select	Crítica	Catálogo contiene patrullas en estados DISPONIBLE y EN_PREVENCION	patrullasService.listar({ estado: 'DISPONIBLE', limit: 100 }) con respuesta mixta	Selector lista únicamente patrullas en estado DISPONIBLE sin duplicados; excluye patrullas ocupadas	Patrulla Centro-Sur (DISPONIBLE) listada y Patrulla Costa-1 (EN_PREVENCION) excluida del Select	APROBADO	30/11/2026 12:53	01/12/2026 23:45	feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33)
CP-H33-WEB-04	Asignación exitosa de patrulla e insumos con transición a EN_PREVENCION y creación de misión PREVENCION (CA-2, CA-5)	Flujo Funcional E2E	UI / DAL	Crítica	Evento PLANIFICADA, patrulla DISPONIBLE y stock suficiente (40 sacos)	POST /api/eventos-atp/prevencion/prev-1234/recursos { patrullaId: "pat-disponible-1", recursos: [{ recursoId: "rec-sacos", cantidad: 10 }] }	HTTP 200; toast verde con código MIS-2026-0099 y transición a En prevención; limpia formulario y recarga ficha, patrullas e inventario	Invocación exacta a asignarRecursosPrevencion, toast de éxito mostrado, formulario reiniciado y 3 consultas refrescadas	APROBADO	30/11/2026 12:53	01/12/2026 23:45	feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33)
CP-H33-WEB-05	Búsqueda reactiva en BuscadorRecursosSelect y selección de insumos a granel con cálculo de stock visible (CA-3)	Funcional / UX	UI / Componente	Alta	Inventario con "Sacos de Arena 25kg" (cantidadInventario: 50, cantidadEnUso: 10)	Escribir "Sacos" en BuscadorRecursosSelect y seleccionar el ítem	Filtra en vivo por nombre/estado, muestra badge "40 disponibles" y habilita input numérico con min=1	Filtrado instantáneo, badge "40 disponibles" visible e input de cantidad habilitado	APROBADO	30/11/2026 12:53	01/12/2026 23:45	feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33)
CP-H33-WEB-06	Bloqueo de cantidad fija en 1 unidad para activos individuales serializados (CA-4 / Regla §3.6)	Regla de Negocio §3.6	UI / Form	Crítica	Inventario incluye "Motobomba de Achique 3" con esIndividual: true, estado: DISPONIBLE	Seleccionar activo individual en BuscadorRecursosSelect	Muestra badge "1 Activo", fija cantidad en 1 y deshabilita el campo numérico (disabled)	Input spinbutton fijado en valor 1, deshabilitado y etiqueta "1 Activo" desplegada	APROBADO	30/11/2026 12:53	01/12/2026 23:45	feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33)
CP-H33-WEB-07	Inhabilitación de activos individuales en estado EN_MANTENCION, ASIGNADO o NO_DISPONIBLE (CA-4 / Regla §3.6)	Regla de Negocio §3.6	UI / Componente	Crítica	Inventario incluye "Generador Diésel Taller" con esIndividual: true, estado: EN_MANTENCION	Abrir desplegable de BuscadorRecursosSelect e intentar hacer clic en el activo en mantención	Opción marcada como deshabilitada con etiqueta roja "En Mantención"; clic no invoca onChange	Opción bloqueada visual y funcionalmente; onChange no es disparado	APROBADO	30/11/2026 12:53	01/12/2026 23:45	feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33)
CP-H33-WEB-08	Validación cliente de sobre-stock en insumos a granel (cantidad > cantidadInventario - cantidadEnUso) (CA-4)	Validación / Negocio	UI / Form	Alta	Insumo a granel con stock efectivo de 40 unidades	Ingresar 55 en el campo de cantidad	Muestra error "Supera el stock disponible en bodega (máx. 40)" y deshabilita botón de confirmación	Mensaje de exceso de stock visible y botón "Confirmar y Despachar Misión Preventiva" deshabilitado	APROBADO	30/11/2026 12:53	01/12/2026 23:45	feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33)
CP-H33-WEB-09	Gestión dinámica de grilla de insumos: agregar fila, eliminar fila con Button y bloqueo de recursos duplicados (CA-3)	Funcional / UX	UI / Form	Media	Formulario con fila inicial de insumo	Clic en "Agregar Otro Insumo", seleccionar "Sacos de Arena 25kg" en ambas filas y luego eliminar fila 2 con Button	Bloquea envío con alerta "No puedes agregar el mismo insumo más de una vez en el despacho"; eliminar fila restablece validez	Validación anti-duplicados activa, Button variant="ghost" verificado y eliminación restaura tabla a 1 fila válida	APROBADO	30/11/2026 12:53	01/12/2026 23:45	fix(prevencion): migrar badges y botón eliminar fila a Chip/Button y alinear EN_EJECUCION (BUG-H33-WEB-08)
CP-H33-WEB-10	Captura y despliegue de conflictos concurrentes 409 Conflict (STOCK_INSUFICIENTE, PATRULLA_OCUPADA, ACTIVO_NO_DISPONIBLE, EVENTO_CERRADO) (CA-4)	Concurrencia / DAL	Service / UI	Crítica	Respuesta API 409 Conflict simulada en prevencionService y DetalleEventoPrevencionClient	Mensajes 409 de stock, patrulla ocupada, activo en mantención y evento COMPLETADA / desactivado	prevencionService tipa tipoConflicto, UI despliega InlineNotice de error con err.message y refresca catálogos operativos	Los 4 códigos de conflicto mapeados en PrevencionServiceError, banners mostrados con detalle exacto y catálogos refrescados	APROBADO	30/11/2026 12:53	01/12/2026 23:45	fix(prevencion,mando): resolver observaciones QA de OpenAPI, socket refcount, fail-closed y validacion 3.6 (HU-33)
CP-H33-WEB-11	Escucha, filtrado por eventoId y gestión de salas con suscribirSalasSocket (prevencion:actualizada, recurso:actualizado, patrulla:actualizada) (CA-6)	Tiempo Real / Socket	Hook / UI	Alta	Vista /eventos-atp/prevencion/prev-1234 montada con usePrevencionSocket	Emitir prevencion:actualizada (otro ID y luego prev-1234), recurso:actualizado y patrulla:actualizada	Ignora eventos de otros IDs; recarga ficha y catálogos al recibir eventos del ID objetivo sin expulsar salas activas	Eventos de otro ID filtrados; eventos coincidentes refrescan detalle, patrullas e inventario en vivo con roomManager.ts	APROBADO	30/11/2026 12:53	01/12/2026 23:45	merge: sincronizar origin/develop en feature/h33-asignar-recursos-prevencion (HU-33)
CP-H33-WEB-12	Restricción RBAC en UI: ocultamiento del formulario de asignación sin permiso misiones:asignar (CA-7)	Seguridad / RBAC	UI / Permisos	Crítica	Usuario autenticado con permiso de lectura pero usePuedeAsignarMision() === false	Renderizado de DetalleEventoPrevencionClient con mockPuedeAsignar = false	Oculta el formulario de despacho, no dispara consultas de catálogos y muestra aviso institucional exigiendo permiso misiones:asignar	Botón de despacho ausente del DOM, sin consultas innecesarias y InlineNotice de advertencia RBAC desplegado	APROBADO	30/11/2026 12:53	01/12/2026 23:45	fix(prevencion,mando): resolver observaciones QA de OpenAPI, socket refcount, fail-closed y validacion 3.6 (HU-33)
CP-H33-WEB-13	Manejo de respuesta 403 Forbidden en DAL y UI ante revocación concurrente de misiones:asignar (CA-7)	Seguridad / DAL	Service / UI	Crítica	Submit hacia POST /api/eventos-atp/prevencion/{id}/recursos rechazado con HTTP 403	apiClient.POST retorna { response: { status: 403 } }	PrevencionServiceError con statusCode: 403 y mensaje explícito de permiso misiones:asignar en UI y toast	Error 403 capturado y desplegado claramente al operador sin cerrar ni corromper la vista	APROBADO	30/11/2026 12:53	01/12/2026 23:45	feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33)
CP-H33-WEB-14	Bloqueo del formulario de asignación cuando el evento preventivo está COMPLETADA o CANCELADA	Regla de Negocio	UI / Estado	Alta	Evento en estado final COMPLETADA o CANCELADA	GET /api/eventos-atp/prevencion/{id} retorna estado: 'COMPLETADA'	Oculta formulario y muestra aviso informativo indicando que no es posible asignar a una operación cerrada	Formulario bloqueado y InlineNotice informativo con estado humanizado ("Completada") visible	APROBADO	30/11/2026 12:53	01/12/2026 23:45	fix(prevencion,mando): unificar asignacion de recursos por mision, humanizar enums y retirar citas de reglas
CP-H33-WEB-15	Protección perimetral en src/proxy.ts e interceptor apiClient para rutas /eventos-atp/*	Seguridad / Routing	Middleware / DAL	Alta	Acceso a /eventos-atp/prevencion/{id} sin cookie o con rol de terreno (PATRULLA_VERIFICADORA / DELEGADO_CUADRILLA)	src/__tests__/proxy.test.ts (7 pruebas) y revisión de RUTAS_PROTEGIDAS en src/lib/api/client.ts	Sin token redirige a /login?returnUrl=...; rol de terreno redirige a /terreno; 401 dispara handleUnauthorizedSession	Las 7/7 pruebas de proxy.test.ts aprobadas y /eventos-atp incluido en RUTAS_PROTEGIDAS	APROBADO	30/11/2026 12:53	01/12/2026 23:45	merge: sincronizar origin/develop en feature/h33-asignar-recursos-prevencion (HU-33)
CP-H33-WEB-16	Puntos de acceso integrados desde Tabla de Prevención, Drawer Lateral y Mapa Operativo hacia /eventos-atp/prevencion/[id]	Integración / Navegación	UI / Mando	Media	Encargado en /gestion/centro-incidentes?tab=prevencion y en Mapa Operativo	EventosPrevencionTabla.test.tsx (6), EventoPrevencionDrawer.test.tsx (10), MapaOperativoMandoInner.tsx (con encodeURIComponent)	Botón "Asignar" en tabla, CTA "Asignar Patrulla y Recursos" en Drawer y enlace seguro en popup de mapa apuntan a /eventos-atp/prevencion/{id}	Los 3 puntos de entrada enlazados con encodeURIComponent(prev.id) en mapa, chips EN_EJECUCION verificados en Drawer (10/10) y bloqueados si cerrado	APROBADO	30/11/2026 12:53	01/12/2026 23:45	fix(prevencion): migrar badges y botón eliminar fila a Chip/Button y alinear EN_EJECUCION (BUG-H33-WEB-08)
CP-H33-WEB-17	Manejo de errores HTTP 400 Bad Request (validación por campo), 401 Unauthorized y 404 Not Found en DAL	Robustez / DAL	Service	Alta	Invocaciones a obtenerEventoPrevencion y asignarRecursosPrevencion con errores 400/401/404	src/services/__tests__/prevencionService.test.ts (21 pruebas)	Mapeo correcto de fieldErrors en 400, mensaje de sesión expirada en 401 y recurso/evento inexistente en 404	21/21 pruebas de prevencionService.test.ts aprobadas	APROBADO	30/11/2026 12:53	01/12/2026 23:45	test(prevencion): agregar pruebas unitarias e integracion para HU-33
CP-H33-WEB-18	Humanización de enums operativos y estados en detalle e historial (EN_EJECUCION a En Ejecución, EN_PREVENCION a En prevención, PREVENCION a Prevención)	UX / Presentación	UI / Utils	Media	Evento EN_EJECUCION e historial con tipoMision: 'PREVENCION' y patrulla EN_PREVENCION	DetalleEventoPrevencionClient.tsx, EventoPrevencionDrawer.tsx y src/lib/utils/estadoUtils.ts	Etiquetas legibles en español sin códigos técnicos crudos ni clases CSS rotas	Cabeceras y badges renderizan "En Ejecución", "Prioridad Alta", "Prevención", "Despachada" y "Patrulla Verificadora Alfa (En prevención)"	APROBADO	30/11/2026 12:53	01/12/2026 23:45	fix(prevencion): migrar badges y botón eliminar fila a Chip/Button y alinear EN_EJECUCION (BUG-H33-WEB-08)
CP-H33-WEB-19	Verificación de análisis estático (npm run lint), compilación TypeScript (npx tsc --noEmit) y build Next.js (npm run build)	Calidad / CI	Build / CI	Crítica	Rama feature/h33-asignar-recursos-prevencion en HEAD y dependencias instaladas	npm run lint, npx next typegen && npx tsc --noEmit, npm run build	0 errores en ESLint, 0 errores en TypeScript y build de producción limpio con ruta /eventos-atp/prevencion/[id]	Los 3 comandos finalizan con código de salida 0 (49/49 rutas estáticas + rutas dinámicas de prevención y recuperación)	APROBADO	30/11/2026 12:58	01/12/2026 23:45	fix(prevencion): migrar badges y botón eliminar fila a Chip/Button y alinear EN_EJECUCION (BUG-H33-WEB-08)
CP-H33-WEB-20	Ejecución integral de suites Vitest dedicadas a HU-33 y regresión global del proyecto + diagrama de secuencia	Regresión / Calidad	Unit / Integración	Crítica	Suite de pruebas Vitest v3.2.7 del repositorio sgrai-web	npm test (global), 12 suites HU-33, npx vitest run -t "BUG-H33" y revisión de docs/diagrams/src/H33-secuencia.puml	100% de pruebas automatizadas aprobadas sin regresiones, sin warnings act(...) en HU-33 y diagrama PlantUML documentado	164/164 archivos (1234/1234 tests) globales, 12/12 suites HU-33 (97/97 tests) sin warnings act(...) y 8/8 pruebas BUG-H33 aprobadas	APROBADO	30/11/2026 12:53	01/12/2026 23:45	fix(prevencion): migrar badges y botón eliminar fila a Chip/Button y alinear EN_EJECUCION (BUG-H33-WEB-08)
```

---

## 5. Guía de Ejecución Paso a Paso y Evidencias Replicables (Re-Test #2)

### 5.1 Análisis Estático (`npm run lint`) y Validación TypeScript (`npx tsc --noEmit`)

**Comando ejecutado:**
```bash
npm run lint ; echo "LINT_EXIT=$?" && rm -rf .next/types && npx next typegen && npx tsc --noEmit ; echo "TSC_EXIT=$?"
```

**Resultado obtenido en Re-Test #2:**
```text
npm notice run sgrai-web@0.9.0 lint
npm notice run eslint

/home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/hooks/__tests__/useIncidentesKanban.test.ts
   9:8  warning  'IncidenteCreadoPayload' is defined but never used       @typescript-eslint/no-unused-vars
  10:8  warning  'IncidenteActualizadoPayload' is defined but never used  @typescript-eslint/no-unused-vars
  11:8  warning  'MisionRechazadaPayload' is defined but never used       @typescript-eslint/no-unused-vars

✖ 3 problems (0 errors, 3 warnings)

LINT_EXIT=0
npm notice run sgrai-web@0.9.0 npx
npm notice run 'next' typegen
Generating route types...
✓ Types generated successfully
npm notice run sgrai-web@0.9.0 npx
npm notice run 'tsc' --noEmit
TSC_EXIT=0
```

---

### 5.2 Compilación de Producción (`npm run build`)

**Comando ejecutado:**
```bash
npm run build ; echo "BUILD_EXIT=$?"
```

**Resultado obtenido en Re-Test #2:**
```text
▲ Next.js 16.3.4 (webpack)
- Environments: .env.local
✓ Running next.config.ts took 21ms

  Creating an optimized production build ...
✓ Compiled successfully in 8.0s
  Finished TypeScript in 8.4s
✓ Collecting page data using 15 workers in 696ms
✓ Generating static pages using 15 workers (49/49) in 908ms
  Collecting build traces in 9.8s
✓ Finalizing page optimization in 9.9s

├ ƒ /eventos-atp/prevencion/[id]
├ ƒ /eventos-atp/recuperacion/[id]
BUILD_EXIT=0
```

---

### 5.3 Suites Automatizadas Dedicadas a HU-33, Regresión `BUG-H33` y Suite Global (Vitest)

**Comando ejecutado (`12` Suites HU-33 y Socket Refcount):**
```bash
npx vitest run \
  src/components/prevencion/__tests__/DetalleEventoPrevencionClient.test.tsx \
  src/components/common/__tests__/BuscadorRecursosSelect.test.tsx \
  src/services/__tests__/prevencionService.test.ts \
  src/hooks/__tests__/usePrevencionSocket.test.ts \
  src/hooks/__tests__/usePuedeAsignarMision.test.tsx \
  "src/app/(mando)/eventos-atp/prevencion/[id]/__tests__/page.test.tsx" \
  src/__tests__/proxy.test.ts \
  src/components/mando/prevencion/__tests__/EventoPrevencionDrawer.test.tsx \
  src/components/mando/prevencion/__tests__/EventosPrevencionTabla.test.tsx \
  src/components/mando/prevencion/__tests__/EventosPrevencionView.test.tsx \
  src/lib/socket/__tests__/client.test.ts \
  src/lib/socket/__tests__/roomManager.test.ts
```

**Resultado obtenido en Re-Test #2:**
```text
 RUN  v3.2.7 /home/ds2fery/Documentos/Proyecto/sgrai-uach/web

 ✓ src/lib/socket/__tests__/roomManager.test.ts (2 tests) 16ms
 ✓ src/__tests__/proxy.test.ts (7 tests) 30ms
 ✓ src/lib/socket/__tests__/client.test.ts (5 tests) 11ms
 ✓ src/app/(mando)/eventos-atp/prevencion/[id]/__tests__/page.test.tsx (2 tests) 42ms
 ✓ src/services/__tests__/prevencionService.test.ts (21 tests) 37ms
 ✓ src/hooks/__tests__/usePrevencionSocket.test.ts (6 tests) 82ms
 ✓ src/hooks/__tests__/usePuedeAsignarMision.test.tsx (7 tests) 54ms
 ✓ src/components/common/__tests__/BuscadorRecursosSelect.test.tsx (10 tests) 607ms
 ✓ src/components/mando/prevencion/__tests__/EventosPrevencionTabla.test.tsx (6 tests) 567ms
 ✓ src/components/mando/prevencion/__tests__/EventoPrevencionDrawer.test.tsx (10 tests) 778ms
 ✓ src/components/mando/prevencion/__tests__/EventosPrevencionView.test.tsx (6 tests) 720ms
 ✓ src/components/prevencion/__tests__/DetalleEventoPrevencionClient.test.tsx (15 tests) 2107ms

 Test Files  12 passed (12)
      Tests  97 passed (97)
   Duration  5.58s
HU33_SUITES_EXIT=0
```

**Comando ejecutado (Pruebas de Regresión `BUG-H33`):**
```bash
npx vitest run -t "BUG-H33"
```

**Resultado obtenido en Re-Test #2:**
```text
 Test Files  6 passed | 158 skipped (164)
      Tests  8 passed | 1226 skipped (1234)
   Duration  27.00s
BUG_GREP_EXIT=0
```

**Comando ejecutado (Regresión Global):**
```bash
npm test
```

**Resultado obtenido en Re-Test #2:**
```text
 RUN  v3.2.7 /home/ds2fery/Documentos/Proyecto/sgrai-uach/web

 Test Files  164 passed (164)
      Tests  1234 passed (1234)
   Duration  47.61s
TEST_EXIT=0
```

---

### 5.4 Evidencias Forenses de Verificación (Fixes Cerrados y Conflictos con `origin/develop`)

**Verificación de cierre de `BUG-H33-WEB-08` (ausencia de `EN_CURSO`, `<button>` crudo y encabezados nativos):**
```bash
grep -rn "EN_CURSO\|<button\|<h[1-6]" src/components/prevencion/ src/components/mando/prevencion/ docs/manuals/H33-asignar-recursos-prevencion.md
```
*(Salida vacía — `0` ocurrencias restantes).*

**Verificación de cierre de `BUG-H33-WEB-01` (OpenAPI `patrullaId` obligatorio):**
```bash
grep -n -A 40 '"/api/eventos-atp/prevencion/{id}/recursos":' src/types/api-generated.d.ts
```

**Salida obtenida:**
```text
7574:                        patrullaId: string;
```

**Verificación de estado diferido de `BUG-H33-WEB-07`:**
```bash
ls -la docs/manuals/assets/H33-asignar-recursos-prevencion/
```

**Salida obtenida:**
```text
total 4
drwxr-xr-x 1 ds2fery ds2fery  16 dic  1 23:39 .
drwxr-xr-x 1 ds2fery ds2fery 522 dic  1 23:39 ..
-rw-r--r-- 1 ds2fery ds2fery   1 dic  1 23:39 .gitkeep
```

**Verificación de `BUG-H33-WEB-09` y `BUG-H33-API-02` (conflictos con `origin/develop` tras PR #48 / HU-60):**
```bash
git merge-tree --write-tree origin/develop HEAD
```

**Salida obtenida en `sgrai-web` (`exit 1`):**
```text
CONFLICTO (contenido): Conflicto de fusión en src/components/mando/ModalCrearEventoPrevencion.tsx
CONFLICTO (contenido): Conflicto de fusión en src/components/mando/prevencion/EventoPrevencionDrawer.tsx
CONFLICTO (contenido): Conflicto de fusión en src/components/mando/prevencion/EventosPrevencionView.tsx
CONFLICTO (contenido): Conflicto de fusión en src/components/mando/prevencion/__tests__/EventoPrevencionDrawer.test.tsx
CONFLICTO (contenido): Conflicto de fusión en src/components/mando/prevencion/__tests__/EventosPrevencionView.test.tsx
CONFLICTO (contenido): Conflicto de fusión en src/hooks/useEventosPrevencion.ts
CONFLICTO (contenido): Conflicto de fusión en src/hooks/usePrevencionSocket.ts
CONFLICTO (contenido): Conflicto de fusión en src/services/prevencionService.ts
CONFLICTO (contenido): Conflicto de fusión en src/types/api-generated.d.ts
CONFLICTO (contenido): Conflicto de fusión en src/types/evento-prevencion.ts
```

**Salida obtenida en `sgrai-api` (`git merge-tree --write-tree origin/develop origin/feature/h33-asignar-recursos-prevencion`, `exit 1`):**
```text
CONFLICTO (contenido): Conflicto de fusión en docs/api/eventos-atp.md
CONFLICTO (contenido): Conflicto de fusión en src/app/api/eventos-atp/prevencion/route.ts
CONFLICTO (contenido): Conflicto de fusión en src/modules/eventos-atp/evento-prevencion.repository.ts
CONFLICTO (contenido): Conflicto de fusión en src/modules/eventos-atp/evento-prevencion.schema.ts
CONFLICTO (contenido): Conflicto de fusión en src/modules/eventos-atp/evento-prevencion.service.ts
```

---

### 5.5 Pruebas de Contrato HTTP con cURL (`GET` y `POST /api/eventos-atp/prevencion/{id}/recursos`)

> **Nota de entorno:** Durante la ejecución del Re-Test #2, la instancia local de API en `http://localhost:3001` correspondía a `SGRAI API 0.14.0` (rama `HU-49` sin la ruta `/api/eventos-atp/prevencion/{id}/recursos`), mientras que el puerto `4001` permanecía detenido (`HTTP 000`). Los comandos cURL y las respuestas JSON documentadas a continuación reflejan el contrato OpenAPI oficial y la implementación corregida en `origin/feature/h33-asignar-recursos-prevencion` de `sgrai-api`.

#### Escenario A: Consulta Consolidada de Detalle de Evento Preventivo (`200 OK`)

```bash
curl -sS -X GET "http://localhost:3001/api/eventos-atp/prevencion/80000000-0000-4000-8000-000000000001" \
  -H "Authorization: Bearer <TOKEN_ENCARGADO>"
```

**Respuesta esperada (`200 OK`):**
```json
{
  "message": "Detalle del evento de prevención obtenido exitosamente.",
  "data": {
    "id": "80000000-0000-4000-8000-000000000001",
    "codigo": "PREV-2026-0001",
    "nombre": "Limpieza preventiva de colectores en Angachilla",
    "descripcion": "Despeje preventivo de rejillas",
    "sector": "Humedal Angachilla",
    "direccionTexto": "Pasaje Los Robles s/n",
    "prioridad": "ALTA",
    "estado": "PLANIFICADA",
    "latitud": -39.8456,
    "longitud": -73.2389,
    "ubicacionGeoJson": { "type": "Point", "coordinates": [-73.2389, -39.8456] },
    "puntoCritico": {
      "id": "40000000-0000-4000-8000-000000000001",
      "codigo": "PC-VAL-001",
      "nombre": "Colector Humedal Angachilla",
      "descripcion": "Zona baja propensa a anegamiento por lluvias",
      "tipoRiesgo": "Inundación",
      "prioridad": "ALTA",
      "latitud": -39.8456,
      "longitud": -73.2389,
      "ubicacionGeoJson": { "type": "Point", "coordinates": [-73.2389, -39.8456] }
    },
    "delegacion": { "id": "30000000-0000-4000-8000-000000000001", "codigo": "SUR", "nombre": "Delegación Sur" },
    "misiones": [],
    "recursosAsignados": []
  }
}
```

#### Escenario B: Asignación Atómica de Patrulla y Recursos Logísticos (`200 OK`)

```bash
curl -sS -X POST "http://localhost:3001/api/eventos-atp/prevencion/80000000-0000-4000-8000-000000000001/recursos" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN_ENCARGADO>" \
  -d '{
    "patrullaId": "50000000-0000-4000-8000-000000000001",
    "recursos": [
      { "recursoId": "00000000-0000-4000-8000-000000000001", "cantidad": 10 },
      { "recursoId": "00000000-0000-4000-8000-000000000002", "cantidad": 1 }
    ]
  }'
```

**Respuesta esperada (`200 OK`):**
```json
{
  "message": "Patrulla y recursos logísticos asignados exitosamente al evento de prevención.",
  "data": {
    "evento": {
      "id": "80000000-0000-4000-8000-000000000001",
      "codigo": "PREV-2026-0001",
      "nombre": "Limpieza preventiva de colectores en Angachilla",
      "estado": "EN_EJECUCION"
    },
    "mision": {
      "id": "60000000-0000-4000-8000-000000000002",
      "codigo": "MIS-2026-0050",
      "titulo": "Despacho preventivo: Limpieza preventiva de colectores en Angachilla",
      "estado": "DESPACHADA",
      "tipoMision": "PREVENCION"
    },
    "patrulla": {
      "id": "50000000-0000-4000-8000-000000000001",
      "nombre": "Patrulla Verificadora Alfa",
      "estado": "EN_PREVENCION"
    },
    "recursos": [
      {
        "recursoId": "00000000-0000-4000-8000-000000000001",
        "nombre": "Sacos de Arena 25kg",
        "esIndividual": false,
        "cantidadAsignada": 10,
        "cantidadEnUso": 20,
        "estadoRecurso": "DISPONIBLE"
      },
      {
        "recursoId": "00000000-0000-4000-8000-000000000002",
        "nombre": "Motobomba de Achique 3\"",
        "esIndividual": true,
        "cantidadAsignada": 1,
        "cantidadEnUso": 1,
        "estadoRecurso": "ASIGNADO"
      }
    ],
    "asignadoEn": "2026-12-01T23:45:00.000Z"
  }
}
```

#### Escenario C: Rechazo Concurrente por Stock Insuficiente o Evento Desactivado (`409 Conflict`)

```bash
curl -sS -X POST "http://localhost:3001/api/eventos-atp/prevencion/80000000-0000-4000-8000-000000000001/recursos" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN_ENCARGADO>" \
  -d '{
    "patrullaId": "50000000-0000-4000-8000-000000000001",
    "recursos": [
      { "recursoId": "00000000-0000-4000-8000-000000000001", "cantidad": 999 }
    ]
  }'
```

**Respuesta esperada (`409 Conflict`):**
```json
{
  "message": "Stock insuficiente para el recurso \"Sacos de Arena 25kg\". Solicitado: 999, Disponible: 40."
}
```

#### Escenario D: Rechazo RBAC sin Permiso `misiones:asignar` (`403 Forbidden`)

```bash
curl -sS -X POST "http://localhost:3001/api/eventos-atp/prevencion/80000000-0000-4000-8000-000000000001/recursos" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN_CALL_CENTER>" \
  -d '{
    "patrullaId": "50000000-0000-4000-8000-000000000001",
    "recursos": [
      { "recursoId": "00000000-0000-4000-8000-000000000001", "cantidad": 5 }
    ]
  }'
```

**Respuesta esperada (`403 Forbidden`):**
```json
{
  "message": "Acceso denegado. Se requiere el permiso 'misiones:asignar' para asignar patrullas y recursos a eventos de prevención."
}
```

---

## 6. Matriz de Trazabilidad de Criterios de Aceptación (CA)

| Criterio de Aceptación (CA) | Casos de Prueba y Defectos Vinculados | Estado QA | Observaciones Técnicas |
|---|---|:---:|---|
| **CA-1:** Dentro de la vista de detalle de un evento de prevención (`evento_prevencion`), el sistema debe proveer una sección para asignar patrullas y recursos del inventario. | `CP-H33-WEB-01`, `CP-H33-WEB-02`, `CP-H33-WEB-14`, `CP-H33-WEB-16`, `BUG-H33-WEB-02`, `BUG-H33-WEB-07`, `BUG-H33-WEB-08`, `BUG-H33-WEB-09` | 🟢 **CUMPLE EN `HEAD`** *(Merge bloqueado por `BUG-H33-WEB-09`)* | `BUG-H33-WEB-08` cerrado (`<Chip>`/`<Button>`, CSS `EN_EJECUCION`, manual) y `BUG-H33-WEB-07` diferido en capturas; requiere resolver merge con `origin/develop` (HU-60). |
| **CA-2:** Permite seleccionar una patrulla disponible; al confirmar, se crea una misión con `tipo_mision = 'PREVENCION'` vinculada a `evento_prevencion_id` y a la patrulla, transicionando su estado a `EN_PREVENCION`. | `CP-H33-WEB-03`, `CP-H33-WEB-04`, `CP-H33-WEB-18`, `BUG-H33-WEB-01`, `BUG-H33-API-01`, `BUG-H33-API-02` | 🟢 **CUMPLE EN `HEAD`** *(Merge bloqueado por `BUG-H33-API-02`)* | `BUG-H33-WEB-01` y `BUG-H33-API-01` cerrados (`patrullaId: string` obligatorio y estado `"EN_EJECUCION"`); requiere resolver conflictos en `sgrai-api` y regenerar OpenAPI. |
| **CA-3:** Permite seleccionar insumos del inventario (ej. sacos de arena, motobombas) especificando la cantidad asignada. | `CP-H33-WEB-05`, `CP-H33-WEB-09` | 🟢 **CUMPLE** | `BuscadorRecursosSelect` y la grilla dinámica permiten buscar, agregar/quitar filas con `<Button>`, indicar cantidades y evitar duplicados. |
| **CA-4:** Aplica regla de negocio §3.6 de inventario: bloqueo `SELECT FOR UPDATE`, validando disponibilidad efectiva (`cantidad_inventario - cantidad_en_uso >= cantidad_solicitada`) para granel y prohibiendo individuales en mantenimiento. | `CP-H33-WEB-06`, `CP-H33-WEB-07`, `CP-H33-WEB-08`, `CP-H33-WEB-10`, `BUG-H33-WEB-05`, `BUG-H33-WEB-06` | 🟢 **CUMPLE** | `BUG-H33-WEB-05` y `BUG-H33-WEB-06` verificados: cliente bloquea `EN_MANTENCION`/`NO_DISPONIBLE`/`cantidadEnUso >= 1`, detecta `desactivad` y despliega detalle exacto de 409. |
| **CA-5:** La asignación de materiales se persiste en `evento_prevencion_recurso` y actualiza atómicamente `cantidad_en_uso` en `recurso`. | `CP-H33-WEB-04`, `CP-H33-WEB-17`, `BUG-H33-WEB-07` | 🟢 **CUMPLE** | `DetalleEventoPrevencionClient` recarga detalle e inventario tras confirmar y exhibe tanto insumos trazados por `misionId` como `recursosSinMision` heredados (`misionId = null`). |
| **CA-6:** Emisión y consumo en tiempo real de eventos WebSocket `prevencion:actualizada` y `recurso:actualizado`. | `CP-H33-WEB-11`, `BUG-H33-WEB-03`, `BUG-H33-WEB-09` | 🟢 **CUMPLE EN `HEAD`** *(Conflicto con HU-60)* | `usePrevencionSocket` armonizado con `suscribirSalasSocket` (`roomManager.ts`); requiere integrar `evento_atp:vinculado` de `origin/develop`. |
| **CA-7:** El endpoint y la interfaz deben requerir el permiso RBAC `misiones:asignar`. | `CP-H33-WEB-12`, `CP-H33-WEB-13`, `CP-H33-WEB-15`, `BUG-H33-WEB-04` | 🟢 **CUMPLE** | `BUG-H33-WEB-04` verificado: política estrictamente Fail-Closed en `usePuedeAsignarMision` y `EventosPrevencionView` + control `403` en DAL y `proxy.ts`. |
| **Regla §3.4:** Misiones de prevención planificables y despachables sin incidente previo asociado. | `CP-H33-WEB-02`, `CP-H33-WEB-04` | 🟢 **CUMPLE** | El flujo de detalle y despacho opera autónomamente sobre el evento preventivo y su punto crítico o coordenadas libres sin requerir `incidenteId`. |
