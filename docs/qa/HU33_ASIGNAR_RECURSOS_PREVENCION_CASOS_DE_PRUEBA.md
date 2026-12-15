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
> * `chore(merge): integrar origin/develop (HU-60) y regenerar OpenAPI en rama H33 (BUG-H33-WEB-09)`  
> * `Merge remote-tracking branch 'origin/feature/h33-asignar-recursos-prevencion' into feature/h33-asignar-recursos-prevencion`  
>
> **Fecha de Auditoría Inicial QA:** 30 de Noviembre de 2026 12:55.  
> **Fecha de Re-Test #1 QA:** 01 de Diciembre de 2026 15:06.  
> **Fecha de Re-Test #2 QA:** 01 de Diciembre de 2026 23:45.  
> **Fecha de Re-Test #3 QA:** 02 de Diciembre de 2026 15:17.  
> **Estado de Certificación:** 🟢 **APROBADO EN RE-TEST #3 — APTO PARA MERGE A `develop` (`10` Defectos Corregidos, `1` Diferido por Coordinación de Equipo, `0` Defectos Abiertos)**.

---

## 1. Resumen Ejecutivo de Pruebas Frontend (Re-Test #3)

Tras la integración definitiva de `origin/develop` (PR #48 de HU-60) mediante `chore(merge): integrar origin/develop (HU-60) y regenerar OpenAPI en rama H33 (BUG-H33-WEB-09)` en `sgrai-web` y `chore(merge): integrar origin/develop (HU-60) en rama H33 (BUG-H33-API-02)` en `sgrai-api`, se ejecutó el **Re-Test #3 QA**.

Se verificó que **ambos conflictos de integración con `origin/develop` (`BUG-H33-WEB-09` y `BUG-H33-API-02`) quedaron completamente subsanados** (`git merge-tree --write-tree origin/develop HEAD` finaliza con código `0` en los dos repositorios), preservando conjuntamente todas las funcionalidades de **HU-33** (`BUG-H33-WEB-01` a `BUG-H33-WEB-08` y `BUG-H33-API-01`), la armonización de `usePrevencionSocket` con `suscribirSalasSocket` (`roomManager.ts`) y las capacidades de vinculación ATP de **HU-60** (`eventoAtpId`, `evento_atp:vinculado`, `<VinculoEventoAtpPanel />`, `<SelectorEventoAtp />`, `PERMISO_VINCULAR_EVENTO_ATP` y esquema OpenAPI regenerado). Respecto de `BUG-H33-WEB-07`, la visibilidad de `recursosSinMision` y la alineación textual §3/§6 del manual fueron verificadas por prueba automatizada y las capturas PNG en `docs/manuals/assets/H33-asignar-recursos-prevencion/` permanecen en estado **`DIFERIDO`** fuera de este ciclo por coordinación del equipo.

Con **`0` defectos abiertos**, `0` errores en ESLint/TypeScript, compilación limpia de `51` rutas estáticas y rutas dinámicas de prevención, y **`170/170` archivos (`1289/1289` pruebas Vitest aprobadas)** en `sgrai-web` más **`78/78` pruebas verificadas y `tsc --noEmit` limpio** en el módulo preventivo/OpenAPI de `sgrai-api`, la historia **HU-33** cumple los criterios técnicos y de calidad para su integración a `develop`.

| Métrica | Auditoría Inicial (`30/11/2026`) | Re-Test #1 (`01/12/2026`) | Re-Test #2 (`01/12/2026`) | Re-Test #3 (`02/12/2026`) | Observaciones |
|---|---:|---:|---:|---:|---|
| **Total de Ítems Evaluados en Matriz** | **27** | **29** | **31** | **31** | `10` Corregidos + `1` Diferido + `20` Casos Base (`0` Abiertos) |
| **Casos Aprobados / Corregidos** | **20** | **26** | **28** | **30** | `20` Casos Base Aprobados + `10` Fixes Verificados (`BUG-H33-WEB-01`..`06`, `08`, `09` y `API-01`, `02`) |
| **Ítems Diferidos (`DIFERIDO`)** | **0** | **0** | **1** | **1** | `BUG-H33-WEB-07` (UI/texto corregidos; capturas PNG diferidas fuera de ciclo por coordinación de equipo) |
| **Defectos Abiertos (`ABIERTO`)** | **7** | **3** | **2** | **0** | Todos los defectos bloqueantes cerrados y verificados |
| **Casos Bloqueados (`BLOQUEADO`)** | **0** | **0** | **0** | **0** | Análisis estático, compilación, Vitest y validación git limpios (entorno HTTP local detenido durante las pruebas) |
| **Tasa de Cierre Técnico** | **74.1%** | **89.7%** | **90.3%** | **96.8%** *(100% no diferidos)* | `30` aprobados/corregidos + `1` diferido (`0` defectos abiertos) |
| **Análisis Estático (`npm run lint`)** | 🟢 **0 errores** | 🟢 **0 errores** | 🟢 **0 errores** | 🟢 **0 errores** | `0` errores (`3` warnings previos heredados de `develop` en `useIncidentesKanban.test.ts`) |
| **Chequeo TypeScript (`npx tsc --noEmit`)** | 🟢 **0 errores** | 🟢 **0 errores** | 🟢 **0 errores** | 🟢 **0 errores** | Compilación limpia tras `npx next typegen` en `sgrai-web` y `sgrai-api` |
| **Compilación Producción (`npm run build`)** | 🟢 **Exitosa** | 🟢 **Exitosa** | 🟢 **Exitosa** | 🟢 **Exitosa** | Next.js 16.3.4 webpack compila `51/51` rutas estáticas + `ƒ /eventos-atp/prevencion/[id]` y `ƒ /eventos-atp/recuperacion/[id]` |
| **Suites Dedicadas HU-33 (Vitest)** | 🟢 **78/78** (`10` arch.) | 🟢 **92/92** (`11` arch.) | 🟢 **97/97** (`12` arch.) | 🟢 **99/99** (`12` arch.) | `12/12` suites HU-33 y socket refcount sin warnings `act(...)` (incluye cobertura combinada HU-33 + HU-60) |
| **Suite Global `sgrai-web` (Vitest)** | 🟢 **938/938** (`138`) | 🟢 **1201/1201** (`161`) | 🟢 **1234/1234** (`164`) | 🟢 **1289/1289** (`170`) | `170/170` archivos aprobados en `33.62s` sin regresiones |
| **Integridad de Merge vs `origin/develop`** | ⚪ N/A | 🟢 `0` conflictos | 🔴 **Conflicto (`exit 1`)** | 🟢 **`0` conflictos (`exit 0`)** | `git merge-tree --write-tree origin/develop HEAD` limpio en `sgrai-web` y `sgrai-api` |
| **Estándares UI y Contrato OpenAPI** | 🔴 **NO CONFORME** | 🔴 **NO CONFORME** | 🟢 **PARCIAL (Merge)** | 🟢 **CONFORME** | `<Chip>`/`<Button>`, `EN_EJECUCION` y `api-generated.d.ts` regenerado con `patrullaId: string;` + `/api/eventos-atp/{id}/vinculos` |

---

## 2. Registro Técnico de Defectos Detectados y Validación de Re-Test

| ID Defecto | Descripción Resumida del Defecto | Severidad | Módulo / Archivo Afectado | Fecha Hallazgo | Estado | Solución / Commit | Fecha Re-Test | Dictamen QA |
|---|---|:---:|---|:---:|:---:|---|:---:|---|
| `BUG-H33-WEB-07` | **Manual de usuario HU-33 sin capturas de pantalla (`GEMINI.md` §7), referencias desactualizadas y visibilidad inicial de recursos sin `misionId`:** En la auditoría inicial `DetalleEventoPrevencionClient.tsx` omitía recursos con `misionId = null` y el manual presentaba desfases de texto y ausencia de capturas en `assets/`. | Media | `docs/manuals/H33-asignar-recursos-prevencion.md`<br>`docs/manuals/assets/H33-asignar-recursos-prevencion/`<br>`src/components/prevencion/DetalleEventoPrevencionClient.tsx` | 30/11/2026 12:52 | `DIFERIDO` | test(prevencion): alinear manual H33 y agregar pruebas de regresion QA | 02/12/2026 15:17 | 🟡 **ACEPTADO COMO DIFERIDO:** Bloque `recursosSinMision` (`data-testid="recursos-sin-mision-block"`) y texto §3/§6 verificados por prueba #14; capturas PNG diferidas fuera de este ciclo por coordinación del equipo. |
| `BUG-H33-WEB-09` | **Conflictos de fusión contra `origin/develop` tras integración de HU-60 (PR #48):** `10` archivos en conflicto al simular `git merge-tree` tras integrarse HU-60 en `develop`. | Alta | `src/components/mando/ModalCrearEventoPrevencion.tsx`<br>`src/components/mando/prevencion/EventoPrevencionDrawer.tsx`<br>`src/components/mando/prevencion/EventosPrevencionView.tsx`<br>`src/hooks/useEventosPrevencion.ts`<br>`src/hooks/usePrevencionSocket.ts`<br>`src/services/prevencionService.ts`<br>`src/types/api-generated.d.ts`<br>`src/types/evento-prevencion.ts`<br>(+ 2 archivos `.test.tsx`) | 01/12/2026 23:41 | `CORREGIDO` | chore(merge): integrar origin/develop (HU-60) y regenerar OpenAPI en rama H33 (BUG-H33-WEB-09) | 02/12/2026 15:17 | 🟢 **CERRADO / VERIFICADO:** `git merge-tree --write-tree origin/develop HEAD` retorna `0` conflictos; preservados `eventoAtpId`, `evento_atp:vinculado`, `<Chip>`/`<Button>`, `suscribirSalasSocket`, `api-generated.d.ts` regenerado (`patrullaId: string;`) y `1289/1289` pruebas aprobadas. |
| `BUG-H33-API-02` | **Conflictos de fusión contra `origin/develop` en `sgrai-api` (PR #58) tras integración de HU-60 (PR #48):** `5` archivos en conflicto en módulo `eventos-atp` y OpenAPI. | Alta | `sgrai-api/docs/api/eventos-atp.md`<br>`sgrai-api/src/app/api/eventos-atp/prevencion/route.ts`<br>`sgrai-api/src/modules/eventos-atp/evento-prevencion.repository.ts`<br>`sgrai-api/src/modules/eventos-atp/evento-prevencion.schema.ts`<br>`sgrai-api/src/modules/eventos-atp/evento-prevencion.service.ts` | 01/12/2026 23:41 | `CORREGIDO` | chore(merge): integrar origin/develop (HU-60) en rama H33 (BUG-H33-API-02) | 02/12/2026 15:17 | 🟢 **CERRADO / VERIFICADO:** `git merge-tree --write-tree origin/develop HEAD` limpio (`0` conflictos) en `sgrai-api`; preservados filtros/RBAC HU-60 y lógica `EN_EJECUCION` HU-33, con `78/78` pruebas (`5/5` suites) y `tsc --noEmit` en `0` errores. |
| `BUG-H33-WEB-08` | **Regresión post-merge en estilo CSS del estado `EN_EJECUCION`, referencias `EN_CURSO` en manual y componentes UI sin `<Chip>`/`<Button>`.** | Alta | `src/components/prevencion/DetalleEventoPrevencion.module.css`<br>`src/components/prevencion/DetalleEventoPrevencionClient.tsx`<br>`src/components/mando/prevencion/EventoPrevencionDrawer.tsx`<br>`docs/manuals/H33-asignar-recursos-prevencion.md` | 01/12/2026 15:02 | `CORREGIDO` | fix(prevencion): migrar badges y botón eliminar fila a Chip/Button y alinear EN_EJECUCION (BUG-H33-WEB-08) | 02/12/2026 15:17 | 🟢 **CERRADO / VERIFICADO:** Badges migrados a `<Chip>`, botón eliminar migrado a `<Button>`, CSS `.estadoEN_CURSO` retirado, manual actualizado a `EN_EJECUCION` y pruebas de regresión aprobadas tras el merge con `develop`. |
| `BUG-H33-API-01` | **Desalineación contractual de estado `EN_CURSO` vs `EN_EJECUCION` en `sgrai-api` tras asignación a evento `PLANIFICADA`.** | Alta | `sgrai-api/src/modules/eventos-atp/evento-prevencion.repository.ts` (L329)<br>`sgrai-api/src/modules/eventos-atp/evento-prevencion.service.ts` (L838-L839) | 01/12/2026 15:02 | `CORREGIDO` | fix(eventos-atp): transicionar evento de prevención a EN_EJECUCION al asignar recursos (BUG-H33-API-01) | 02/12/2026 15:17 | 🟢 **CERRADO / VERIFICADO:** Repositorio y servicio persisten/retornan `"EN_EJECUCION"` tras el merge con `origin/develop`; `evento-prevencion.asignar.service.test.ts` (`24/24`) y `evento-prevencion.test.ts` (`19/19`) aprobados. |
| `BUG-H33-WEB-01` | **Edición manual y corrupción de contrato OpenAPI en `api-generated.d.ts`:** Reemplazo manual de `patrullaId: string` por `patrullaId?: string \| null`. | Crítica | `src/types/api-generated.d.ts` (L7660)<br>`src/types/evento-prevencion.ts` | 30/11/2026 12:45 | `CORREGIDO` | chore(merge): integrar origin/develop (HU-60) y regenerar OpenAPI en rama H33 (BUG-H33-WEB-09) | 02/12/2026 15:17 | 🟢 **CERRADO / VERIFICADO:** `api-generated.d.ts` regenerado con `patrullaId: string;` obligatorio (L7660) y rutas HU-60 + HU-33 unificadas; `tsc --noEmit` y `npm run build` con `0` errores. |
| `BUG-H33-WEB-02` | **Bloqueo fatal de la vista de detalle ante fallo o `403 Forbidden` de `getRecursos`.** | Alta | `src/components/prevencion/DetalleEventoPrevencionClient.tsx` | 30/11/2026 12:46 | `CORREGIDO` | fix(prevencion,mando): resolver observaciones QA de OpenAPI, socket refcount, fail-closed y validacion 3.6 (HU-33) | 02/12/2026 15:17 | 🟢 **CERRADO / VERIFICADO:** `obtenerEventoPrevencion(id)` aislado; catálogos protegidos con `Promise.allSettled` y omitidos si `!puedeAsignar` o evento cerrado; prueba #13 aprobada. |
| `BUG-H33-WEB-03` | **Evicción de salas WebSocket compartidas en socket singleton al desmontar `usePrevencionSocket`.** | Alta | `src/hooks/usePrevencionSocket.ts`<br>`src/lib/socket/roomManager.ts`<br>`src/lib/socket/client.ts` | 30/11/2026 12:47 | `CORREGIDO` | fix(prevencion,mando): resolver observaciones QA de OpenAPI, socket refcount, fail-closed y validacion 3.6 (HU-33) | 02/12/2026 15:17 | 🟢 **CERRADO / VERIFICADO:** Armonizado con `suscribirSalasSocket` (`roomManager.ts`) preservando listeners `evento_atp:vinculado` y HU-33; `usePrevencionSocket.test.ts` (7/7), `roomManager.test.ts` (2/2) y `client.test.ts` (5/5) aprobados. |
| `BUG-H33-WEB-04` | **Bypass de política Fail-Closed en `usePuedeAsignarMision` y `EventosPrevencionView`.** | Alta | `src/hooks/usePuedeAsignarMision.ts`<br>`src/components/mando/prevencion/EventosPrevencionView.tsx` (L57-L58) | 30/11/2026 12:48 | `CORREGIDO` | fix(prevencion,mando): resolver observaciones QA de OpenAPI, socket refcount, fail-closed y validacion 3.6 (HU-33) | 02/12/2026 15:17 | 🟢 **CERRADO / VERIFICADO:** Fail-Closed mantenido tras el merge en `usePuedeAsignarMision` (`7/7`) y `EventosPrevencionView` (`6/6`). |
| `BUG-H33-WEB-05` | **Validación §3.6 incompleta en cliente para individuales con `cantidadEnUso >= 1` y recursos a granel en `EN_MANTENCION` / `NO_DISPONIBLE`.** | Media | `src/components/common/BuscadorRecursosSelect.tsx`<br>`src/components/prevencion/DetalleEventoPrevencionClient.tsx` | 30/11/2026 12:49 | `CORREGIDO` | fix(prevencion,mando): resolver observaciones QA de OpenAPI, socket refcount, fail-closed y validacion 3.6 (HU-33) | 02/12/2026 15:17 | 🟢 **CERRADO / VERIFICADO:** Bloqueo preventivo vigente; `BuscadorRecursosSelect.test.tsx` (`10/10`) aprobado. |
| `BUG-H33-WEB-06` | **Clasificación incompleta de HTTP 409 ante evento desactivado y pérdida del mensaje detallado del servidor.** | Media | `src/services/prevencionService.ts`<br>`src/components/prevencion/DetalleEventoPrevencionClient.tsx` | 30/11/2026 12:50 | `CORREGIDO` | fix(prevencion,mando): resolver observaciones QA de OpenAPI, socket refcount, fail-closed y validacion 3.6 (HU-33) | 02/12/2026 15:17 | 🟢 **CERRADO / VERIFICADO:** `prevencionService` detecta `'desactivad'` como `EVENTO_CERRADO` y UI preserva `err.message`; `prevencionService.test.ts` (`21/21`) y prueba #14 aprobados. |

---

## 3. Matriz Consolidada de Casos de Prueba (13 Columnas Institucionales)

| ID Caso | Título del Caso de Prueba | Tipo de Prueba | Nivel | Prioridad | Precondición | Datos de Prueba (Payload / Headers / Query) | Resultado Esperado | Resultado Obtenido | Estado | Fecha / Hora Ejecución | Fecha / Hora Re-Test | Solución / Commit |
|---|---|---|---|---|---|---|---|---|:---:|:---:|:---:|---|
| `BUG-H33-WEB-07` | Conformidad de manual de usuario HU-33 con capturas de pantalla (`GEMINI.md` §7) y visibilidad de recursos sin `misionId` | Estándares / Doc / UI | Repositorio / UI | Media | Manual `H33-asignar-recursos-prevencion.md` y evento con `recursosAsignados` donde `misionId = null` | Inspección de `docs/manuals/assets/H33-asignar-recursos-prevencion/` y renderizado de `DetalleEventoPrevencionClient` con `misionId: null` | Recursos con `misionId = null` se exhiben en el historial, texto alineado y capturas presentes salvo exención formal | UI exhibe `recursosSinMision` (prueba #14) y manual alineó §3/§6; `assets/` mantiene solo `.gitkeep` con capturas PNG diferidas fuera de este ciclo por coordinación de equipo | **DIFERIDO** | 30/11/2026 12:52 | 02/12/2026 15:17 | test(prevencion): alinear manual H33 y agregar pruebas de regresion QA |
| `BUG-H33-WEB-09` | Compatibilidad de merge limpio con `origin/develop` tras integración de PR #48 (`feature/H60-vincular-evento-atp`) en `sgrai-web` | Integración / Git | Repositorio / CI | Alta | Rama `feature/h33-asignar-recursos-prevencion` en `HEAD` y `origin/develop` actualizado | `git fetch --all --prune && git merge-tree --write-tree origin/develop HEAD` + revisión de los `10` archivos integrados y `npm test` | Código de salida `0` (`0` conflictos) preservando vinculación ATP de HU-60, asignación HU-33 y OpenAPI regenerado | `WEB_MERGE_TREE_EXIT=0`; `usePrevencionSocket.ts`, `EventoPrevencionDrawer.tsx`, `EventosPrevencionView.tsx`, `ModalCrearEventoPrevencion.tsx`, `useEventosPrevencion.ts`, `prevencionService.ts` y `api-generated.d.ts` integrados y `1289/1289` pruebas aprobadas | **CORREGIDO** | 01/12/2026 23:41 | 02/12/2026 15:17 | chore(merge): integrar origin/develop (HU-60) y regenerar OpenAPI en rama H33 (BUG-H33-WEB-09) |
| `BUG-H33-API-02` | Compatibilidad de merge limpio con `origin/develop` en `sgrai-api` (PR #58) tras integración de PR #48 (`feature/H60-vincular-evento-atp`) | Integración / Git | Backend / CI | Alta | Rama `feature/h33-asignar-recursos-prevencion` y `origin/develop` en `sgrai-api` | `git merge-tree --write-tree origin/develop HEAD`, `npx next typegen && npx tsc --noEmit` y `5` suites Vitest en `sgrai-api` | Código de salida `0` (`0` conflictos), preservación de filtros HU-60 y asignación HU-33 con pruebas en verde | `API_MERGE_TREE_EXIT=0`; `5/5` suites (`78/78` tests) y `tsc --noEmit` en `sgrai-api` finalizan con `0` errores | **CORREGIDO** | 01/12/2026 23:41 | 02/12/2026 15:17 | chore(merge): integrar origin/develop (HU-60) en rama H33 (BUG-H33-API-02) |
| `BUG-H33-WEB-08` | Alineación visual/CSS de estado `EN_EJECUCION`, texto del manual y conformidad con `<Chip>` / `<Button>` (`GEMINI.md` §3) | Regresión UI / Estándares | UI / CSS / Docs | Alta | Rama sincronizada con `EstadoEventoPrevencion` (`EN_EJECUCION`) | Inspección de `DetalleEventoPrevencionClient.tsx`, `EventoPrevencionDrawer.tsx`, `DetalleEventoPrevencion.module.css`, manual HU-33 y `npx vitest run -t "BUG-H33"` | Badges de estado y prioridad renderizan `<Chip>` (`obtenerVarianteChipEstadoPrevencion` / `obtenerVarianteChipPrioridad`), botón eliminar fila usa `<Button>`, CSS sin `.estadoEN_CURSO` y manual cita `EN_EJECUCION` | Los `2` badges migrados a `<Chip>`, botón eliminar migrado a `<Button>`, clases obsoletas retiradas de CSS, manual actualizado a `EN_EJECUCION` y pruebas de regresión aprobadas | **CORREGIDO** | 01/12/2026 15:02 | 02/12/2026 15:17 | fix(prevencion): migrar badges y botón eliminar fila a Chip/Button y alinear EN_EJECUCION (BUG-H33-WEB-08) |
| `BUG-H33-API-01` | Consistencia contractual de estado `EN_EJECUCION` en `sgrai-api` tras asignar recursos a evento `PLANIFICADA` | Contrato API / E2E | Backend / Integración | Alta | Evento en estado `PLANIFICADA` al recibir `POST /api/eventos-atp/prevencion/{id}/recursos` | Inspección y pruebas unitarias en `sgrai-api` (`evento-prevencion.repository.ts` L329, `evento-prevencion.service.ts` L838-L839 y `evento-prevencion.asignar.service.test.ts`) | Endpoint persiste `evento_prevencion.estado = "EN_EJECUCION"` en BD y retorna `"EN_EJECUCION"` | Repositorio y servicio actualizados a `"EN_EJECUCION"` tras el merge con `develop`; `24/24` pruebas de asignación y `19/19` de esquema/servicio aprobadas | **CORREGIDO** | 01/12/2026 15:02 | 02/12/2026 15:17 | fix(eventos-atp): transicionar evento de prevención a EN_EJECUCION al asignar recursos (BUG-H33-API-01) |
| `BUG-H33-WEB-01` | Integridad de contrato OpenAPI autogenerado en `api-generated.d.ts` (`patrullaId` obligatorio en POST recursos) | Contrato API / Tipado | CI / Schema | Crítica | Archivo `src/types/api-generated.d.ts` sincronizado con OpenAPI oficial de `sgrai-api` | `grep -n -A 35 '"/api/eventos-atp/prevencion/{id}/recursos":' src/types/api-generated.d.ts` y `grep '"/api/eventos-atp/' src/types/api-generated.d.ts` | `patrullaId: string` obligatorio en `/api/eventos-atp/prevencion/{id}/recursos`, coexistiendo con endpoints HU-60 sin ediciones manuales | Línea `7660` define `patrullaId: string;` obligatorio junto a `/api/eventos-atp/{id}/vinculos` y `tsc --noEmit` compila con `0` errores | **CORREGIDO** | 30/11/2026 12:45 | 02/12/2026 15:17 | chore(merge): integrar origin/develop (HU-60) y regenerar OpenAPI en rama H33 (BUG-H33-WEB-09) |
| `BUG-H33-WEB-02` | Acceso en modo lectura a ficha de prevención sin permiso `recursos:leer` o ante fallo de `/api/recursos` | Robustez / RBAC | UI / Integración | Alta | Usuario autenticado con permiso `prevencion:eventos:leer` o `misiones:leer`, sin `recursos:leer` | Navegar a `/eventos-atp/prevencion/{id}`; `GET /api/eventos-atp/prevencion/{id}` retorna 200 y `GET /api/recursos` retorna 403 | Ficha de prevención, mapa PostGIS e historial se renderizan normalmente; sin consultas de catálogos si `!puedeAsignar` o evento cerrado | `obtenerEventoPrevencion` aislado, catálogos protegidos con `Promise.allSettled` y omitidos si `!puedeAsignar`; prueba #13 aprobada | **CORREGIDO** | 30/11/2026 12:46 | 02/12/2026 15:17 | fix(prevencion,mando): resolver observaciones QA de OpenAPI, socket refcount, fail-closed y validacion 3.6 (HU-33) |
| `BUG-H33-WEB-03` | Preservación de salas WebSocket globales (`encargado`, `sala:encargados`, `mapa`) al desmontar `usePrevencionSocket` | Tiempo Real / Socket | Hook / Integración | Alta | `KanbanBoard` montado en Centro de Mando compartiendo socket singleton `getSocket()` | Revisión de `usePrevencionSocket.ts` + `roomManager.ts`; ejecución de `usePrevencionSocket.test.ts` (7), `roomManager.test.ts` (2) y `client.test.ts` (5) | Listeners del componente desmontado se remueven con `socket.off` sin expulsar al socket singleton mientras exista otro consumidor | `usePrevencionSocket` armonizado con `suscribirSalasSocket` (`roomManager.ts`, WeakMap compartido) y listener `evento_atp:vinculado`; `14/14` pruebas aprobadas | **CORREGIDO** | 30/11/2026 12:47 | 02/12/2026 15:17 | fix(prevencion,mando): resolver observaciones QA de OpenAPI, socket refcount, fail-closed y validacion 3.6 (HU-33) |
| `BUG-H33-WEB-04` | Cumplimiento estricto de política Fail-Closed en `usePuedeAsignarMision` y `EventosPrevencionView` | Seguridad / RBAC | Hook / UI | Alta | `AuthProvider` y `SimulatedSessionProvider` montados en `src/app/layout.tsx` | Escenario A: `AuthContext` presente con `cargando: false`, `estaAutenticado: false`; Escenario B: `AuthContext` con `cargando: true` en `EventosPrevencionView` | Ambos escenarios retornan `false` y ocultan botones/formulario de asignación táctica (`misiones:asignar`) | `usePuedeAsignarMision` retorna `false` si `auth.cargando \|\| !auth.estaAutenticado` y `EventosPrevencionView` delega exclusivamente en `puedeAsignarHook` (`7/7` y `6/6` tests aprobados) | **CORREGIDO** | 30/11/2026 12:48 | 02/12/2026 15:17 | fix(prevencion,mando): resolver observaciones QA de OpenAPI, socket refcount, fail-closed y validacion 3.6 (HU-33) |
| `BUG-H33-WEB-05` | Validación completa §3.6 en `BuscadorRecursosSelect` y formulario para activos ocupados y granel en mantención | Regla de Negocio §3.6 | UI / Validación | Media | Inventario contiene activo individual con `estado: DISPONIBLE` y `cantidadEnUso: 1`, y recurso granel con `estado: EN_MANTENCION` | Selección de ambos recursos en `BuscadorRecursosSelect` y validación en `calcularValidacionFormulario` | Ambos ítems aparecen inhabilitados en el desplegable y bloqueados antes de enviar al servidor | `esRecursoDeshabilitado` y `calcularValidacionFormulario` bloquean `EN_MANTENCION`/`NO_DISPONIBLE` en granel e individuales y `cantidadEnUso >= 1` en individuales (`10/10` tests aprobados) | **CORREGIDO** | 30/11/2026 12:49 | 02/12/2026 15:17 | fix(prevencion,mando): resolver observaciones QA de OpenAPI, socket refcount, fail-closed y validacion 3.6 (HU-33) |
| `BUG-H33-WEB-06` | Clasificación de conflicto HTTP 409 para evento desactivado y despliegue del detalle de stock/recurso del backend | Manejo de Errores | DAL / UI | Media | Evento con `activo: false` o despacho multi-recurso con quiebre de stock concurrente | Respuesta HTTP 409: `"...se encuentra desactivado del sistema."` y `"Stock insuficiente para 'Sacos de Arena 25kg'. Disponible: 3."` | Clasifica evento desactivado como `EVENTO_CERRADO` recargando el detalle; banner muestra el mensaje específico con nombre de recurso y stock | `prevencionService` clasifica `desactivad` como `EVENTO_CERRADO` y `DetalleEventoPrevencionClient` exhibe `err.message` en banner y toast (`21/21` y prueba #14 aprobadas) | **CORREGIDO** | 30/11/2026 12:50 | 02/12/2026 15:17 | fix(prevencion,mando): resolver observaciones QA de OpenAPI, socket refcount, fail-closed y validacion 3.6 (HU-33) |
| `CP-H33-WEB-01` | Renderizado de vista de detalle del evento preventivo, punto crítico PostGIS, mapa `readOnly` e historial (CA-1) | Funcional / UI | UI / Integración | Crítica | Evento `PREV-2026-0001` en estado `PLANIFICADA` con punto crítico `PC-VAL-001` | Navegar a `/eventos-atp/prevencion/prev-1234` con usuario Encargado | Despliega código, prioridad (`<Chip>`), estado (`<Chip>`), punto crítico, metadatos WGS84, mapa Leaflet `readOnly`, sección de asignación e historial | Ficha consolidada renderizada completamente con todos los bloques, controles operativos y componentes institucionales | **APROBADO** | 30/11/2026 12:53 | 02/12/2026 15:17 | fix(prevencion): migrar badges y botón eliminar fila a Chip/Button y alinear EN_EJECUCION (BUG-H33-WEB-08) |
| `CP-H33-WEB-02` | Visualización de evento preventivo con coordenadas libres sin incidente ni punto crítico previo (Regla §3.4) | Regla de Negocio §3.4 | UI / Integración | Alta | Evento preventivo creado con `puntoCritico: null` y sin incidente asociado | `GET /api/eventos-atp/prevencion/{id}` retorna `puntoCritico: null` | Muestra bloque informativo "Evento con coordenadas libres" y permite asignar patrulla y recursos sin exigir incidente | Aviso institucional desplegado correctamente y formulario de asignación completamente habilitado | **APROBADO** | 30/11/2026 12:53 | 02/12/2026 15:17 | feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33) |
| `CP-H33-WEB-03` | Filtrado exclusivo y deduplicado de patrullas verificadoras en estado `DISPONIBLE` (CA-2) | Regla de Negocio | UI / Select | Crítica | Catálogo contiene patrullas en estados `DISPONIBLE` y `EN_PREVENCION` | `patrullasService.listar({ estado: 'DISPONIBLE', limit: 100 })` con respuesta mixta | Selector lista únicamente patrullas en estado `DISPONIBLE` sin duplicados; excluye patrullas ocupadas | `Patrulla Centro-Sur (DISPONIBLE)` listada y `Patrulla Costa-1 (EN_PREVENCION)` excluida del `<Select>` | **APROBADO** | 30/11/2026 12:53 | 02/12/2026 15:17 | feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33) |
| `CP-H33-WEB-04` | Asignación exitosa de patrulla e insumos con transición a `EN_PREVENCION` y creación de misión `PREVENCION` (CA-2, CA-5) | Flujo Funcional E2E | UI / DAL | Crítica | Evento `PLANIFICADA`, patrulla `DISPONIBLE` y stock suficiente (`40` sacos) | `POST /api/eventos-atp/prevencion/prev-1234/recursos` `{ patrullaId: "pat-disponible-1", recursos: [{ recursoId: "rec-sacos", cantidad: 10 }] }` | HTTP 200; toast verde con código `MIS-2026-0099` y transición a `En prevención`; limpia formulario y recarga ficha, patrullas e inventario | Invocación exacta a `asignarRecursosPrevencion`, toast de éxito mostrado, formulario reiniciado y 3 consultas refrescadas | **APROBADO** | 30/11/2026 12:53 | 02/12/2026 15:17 | feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33) |
| `CP-H33-WEB-05` | Búsqueda reactiva en `BuscadorRecursosSelect` y selección de insumos a granel con cálculo de stock visible (CA-3) | Funcional / UX | UI / Componente | Alta | Inventario con "Sacos de Arena 25kg" (`cantidadInventario: 50`, `cantidadEnUso: 10`) | Escribir `"Sacos"` en `BuscadorRecursosSelect` y seleccionar el ítem | Filtra en vivo por nombre/estado, muestra badge `"40 disponibles"` y habilita input numérico con `min=1` | Filtrado instantáneo, badge `"40 disponibles"` visible e input de cantidad habilitado | **APROBADO** | 30/11/2026 12:53 | 02/12/2026 15:17 | feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33) |
| `CP-H33-WEB-06` | Bloqueo de cantidad fija en `1` unidad para activos individuales serializados (CA-4 / Regla §3.6) | Regla de Negocio §3.6 | UI / Form | Crítica | Inventario incluye `"Motobomba de Achique 3\""` con `esIndividual: true`, `estado: DISPONIBLE` | Seleccionar activo individual en `BuscadorRecursosSelect` | Muestra badge `"1 Activo"`, fija cantidad en `1` y deshabilita el campo numérico (`disabled`) | Input `spinbutton` fijado en valor `1`, deshabilitado y etiqueta `"1 Activo"` desplegada | **APROBADO** | 30/11/2026 12:53 | 02/12/2026 15:17 | feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33) |
| `CP-H33-WEB-07` | Inhabilitación de activos individuales en estado `EN_MANTENCION`, `ASIGNADO` o `NO_DISPONIBLE` (CA-4 / Regla §3.6) | Regla de Negocio §3.6 | UI / Componente | Crítica | Inventario incluye `"Generador Diésel Taller"` con `esIndividual: true`, `estado: EN_MANTENCION` | Abrir desplegable de `BuscadorRecursosSelect` e intentar hacer clic en el activo en mantención | Opción marcada como deshabilitada con etiqueta roja `"En Mantención"`; clic no invoca `onChange` | Opción bloqueada visual y funcionalmente; `onChange` no es disparado | **APROBADO** | 30/11/2026 12:53 | 02/12/2026 15:17 | feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33) |
| `CP-H33-WEB-08` | Validación cliente de sobre-stock en insumos a granel (`cantidad > cantidadInventario - cantidadEnUso`) (CA-4) | Validación / Negocio | UI / Form | Alta | Insumo a granel con stock efectivo de `40` unidades | Ingresar `55` en el campo de cantidad | Muestra error `"Supera el stock disponible en bodega (máx. 40)"` y deshabilita botón de confirmación | Mensaje de exceso de stock visible y botón `"Confirmar y Despachar Misión Preventiva"` deshabilitado | **APROBADO** | 30/11/2026 12:53 | 02/12/2026 15:17 | feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33) |
| `CP-H33-WEB-09` | Gestión dinámica de grilla de insumos: agregar fila, eliminar fila con `<Button>` y bloqueo de recursos duplicados (CA-3) | Funcional / UX | UI / Form | Media | Formulario con fila inicial de insumo | Clic en `"Agregar Otro Insumo"`, seleccionar `"Sacos de Arena 25kg"` en ambas filas y luego eliminar fila 2 con `<Button>` | Bloquea envío con alerta `"No puedes agregar el mismo insumo más de una vez en el despacho"`; eliminar fila restablece validez | Validación anti-duplicados activa, `<Button variant="ghost">` verificado y eliminación restaura tabla a 1 fila válida | **APROBADO** | 30/11/2026 12:53 | 02/12/2026 15:17 | fix(prevencion): migrar badges y botón eliminar fila a Chip/Button y alinear EN_EJECUCION (BUG-H33-WEB-08) |
| `CP-H33-WEB-10` | Captura y despliegue de conflictos concurrentes `409 Conflict` (`STOCK_INSUFICIENTE`, `PATRULLA_OCUPADA`, `ACTIVO_NO_DISPONIBLE`, `EVENTO_CERRADO`) (CA-4) | Concurrencia / DAL | Service / UI | Crítica | Respuesta API `409 Conflict` simulada en `prevencionService` y `DetalleEventoPrevencionClient` | Mensajes 409 de stock, patrulla ocupada, activo en mantención y evento `COMPLETADA` / desactivado | `prevencionService` tipa `tipoConflicto`, UI despliega `InlineNotice` de error con `err.message` y refresca catálogos operativos | Los 4 códigos de conflicto mapeados en `PrevencionServiceError`, banners mostrados con detalle exacto y catálogos refrescados | **APROBADO** | 30/11/2026 12:53 | 02/12/2026 15:17 | fix(prevencion,mando): resolver observaciones QA de OpenAPI, socket refcount, fail-closed y validacion 3.6 (HU-33) |
| `CP-H33-WEB-11` | Escucha, filtrado por `eventoId` y gestión de salas con `suscribirSalasSocket` (`prevencion:actualizada`, `recurso:actualizado`, `patrulla:actualizada`, `evento_atp:vinculado`) (CA-6) | Tiempo Real / Socket | Hook / UI | Alta | Vista `/eventos-atp/prevencion/prev-1234` montada con `usePrevencionSocket` | Emitir `prevencion:actualizada` (otro ID y luego `prev-1234`), `recurso:actualizado`, `patrulla:actualizada` y `evento_atp:vinculado` | Ignora eventos de otros IDs; recarga ficha y catálogos al recibir eventos del ID objetivo sin expulsar salas activas y soporta eventos ATP | Eventos de otro ID filtrados; eventos coincidentes refrescan detalle, patrullas e inventario en vivo con `roomManager.ts` (`7/7` en `usePrevencionSocket.test.ts`) | **APROBADO** | 30/11/2026 12:53 | 02/12/2026 15:17 | chore(merge): integrar origin/develop (HU-60) y regenerar OpenAPI en rama H33 (BUG-H33-WEB-09) |
| `CP-H33-WEB-12` | Restricción RBAC en UI: ocultamiento del formulario de asignación sin permiso `misiones:asignar` (CA-7) | Seguridad / RBAC | UI / Permisos | Crítica | Usuario autenticado con permiso de lectura pero `usePuedeAsignarMision() === false` | Renderizado de `DetalleEventoPrevencionClient` con `mockPuedeAsignar = false` | Oculta el formulario de despacho, no dispara consultas de catálogos y muestra aviso institucional exigiendo permiso `misiones:asignar` | Botón de despacho ausente del DOM, sin consultas innecesarias y `InlineNotice` de advertencia RBAC desplegado | **APROBADO** | 30/11/2026 12:53 | 02/12/2026 15:17 | fix(prevencion,mando): resolver observaciones QA de OpenAPI, socket refcount, fail-closed y validacion 3.6 (HU-33) |
| `CP-H33-WEB-13` | Manejo de respuesta `403 Forbidden` en DAL y UI ante revocación concurrente de `misiones:asignar` (CA-7) | Seguridad / DAL | Service / UI | Crítica | Submit hacia `POST /api/eventos-atp/prevencion/{id}/recursos` rechazado con HTTP 403 | `apiClient.POST` retorna `{ response: { status: 403 } }` | `PrevencionServiceError` con `statusCode: 403` y mensaje explícito de permiso `misiones:asignar` en UI y toast | Error 403 capturado y desplegado claramente al operador sin cerrar ni corromper la vista | **APROBADO** | 30/11/2026 12:53 | 02/12/2026 15:17 | feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33) |
| `CP-H33-WEB-14` | Bloqueo del formulario de asignación cuando el evento preventivo está `COMPLETADA` o `CANCELADA` | Regla de Negocio | UI / Estado | Alta | Evento en estado final `COMPLETADA` o `CANCELADA` | `GET /api/eventos-atp/prevencion/{id}` retorna `estado: 'COMPLETADA'` | Oculta formulario y muestra aviso informativo indicando que no es posible asignar a una operación cerrada | Formulario bloqueado y `InlineNotice` informativo con estado humanizado ("Completada") visible | **APROBADO** | 30/11/2026 12:53 | 02/12/2026 15:17 | fix(prevencion,mando): unificar asignacion de recursos por mision, humanizar enums y retirar citas de reglas |
| `CP-H33-WEB-15` | Protección perimetral en `src/proxy.ts` e interceptor `apiClient` para rutas `/eventos-atp/*` | Seguridad / Routing | Middleware / DAL | Alta | Acceso a `/eventos-atp/prevencion/{id}` sin cookie o con rol de terreno (`PATRULLA_VERIFICADORA` / `DELEGADO_CUADRILLA`) | `src/__tests__/proxy.test.ts` (`7` pruebas) y revisión de `RUTAS_PROTEGIDAS` en `src/lib/api/client.ts` | Sin token redirige a `/login?returnUrl=...`; rol de terreno redirige a `/terreno`; 401 dispara `handleUnauthorizedSession` | Las `7/7` pruebas de `proxy.test.ts` aprobadas y `/eventos-atp` incluido en `RUTAS_PROTEGIDAS` | **APROBADO** | 30/11/2026 12:53 | 02/12/2026 15:17 | merge: sincronizar origin/develop en feature/h33-asignar-recursos-prevencion (HU-33) |
| `CP-H33-WEB-16` | Puntos de acceso integrados desde Tabla de Prevención, Drawer Lateral (con vínculo ATP HU-60) y Mapa Operativo hacia `/eventos-atp/prevencion/[id]` | Integración / Navegación | UI / Mando | Media | Encargado en `/gestion/centro-incidentes?tab=prevencion` y en Mapa Operativo | `EventosPrevencionTabla.test.tsx` (6), `EventoPrevencionDrawer.test.tsx` (11), `MapaOperativoMandoInner.tsx` (con `encodeURIComponent`) | Botón "Asignar" en tabla, CTA "Asignar Patrulla y Recursos" en Drawer con `<Chip>` + `<VinculoEventoAtpPanel />` y enlace seguro en popup de mapa apuntan a `/eventos-atp/prevencion/{id}` | Los `3` puntos de entrada operan sin conflictos (`11/11` pruebas de Drawer, `6/6` de Tabla y `encodeURIComponent(prev.id)` en mapa) | **APROBADO** | 30/11/2026 12:53 | 02/12/2026 15:17 | chore(merge): integrar origin/develop (HU-60) y regenerar OpenAPI en rama H33 (BUG-H33-WEB-09) |
| `CP-H33-WEB-17` | Manejo de errores HTTP `400 Bad Request` (validación por campo), `401 Unauthorized` y `404 Not Found` en DAL | Robustez / DAL | Service | Alta | Invocaciones a `obtenerEventoPrevencion` y `asignarRecursosPrevencion` con errores 400/401/404 | `src/services/__tests__/prevencionService.test.ts` (`21` pruebas) | Mapeo correcto de `fieldErrors` en 400, mensaje de sesión expirada en 401 y recurso/evento inexistente en 404 | `21/21` pruebas de `prevencionService.test.ts` aprobadas tras integrar `eventoAtpId` | **APROBADO** | 30/11/2026 12:53 | 02/12/2026 15:17 | test(prevencion): agregar pruebas unitarias e integracion para HU-33 |
| `CP-H33-WEB-18` | Humanización de enums operativos y estados en detalle e historial (`EN_EJECUCION` → `En Ejecución`, `EN_PREVENCION` → `En prevención`, `PREVENCION` → `Prevención`) | UX / Presentación | UI / Utils | Media | Evento `EN_EJECUCION` e historial con `tipoMision: 'PREVENCION'` y patrulla `EN_PREVENCION` | `DetalleEventoPrevencionClient.tsx`, `EventoPrevencionDrawer.tsx` y `src/lib/utils/estadoUtils.ts` | Etiquetas legibles en español sin códigos técnicos crudos ni clases CSS rotas | Cabeceras y badges renderizan `"En Ejecución"`, `"Prioridad Alta"`, `"Prevención"`, `"Despachada"` y `"Patrulla Verificadora Alfa (En prevención)"` | **APROBADO** | 30/11/2026 12:53 | 02/12/2026 15:17 | fix(prevencion): migrar badges y botón eliminar fila a Chip/Button y alinear EN_EJECUCION (BUG-H33-WEB-08) |
| `CP-H33-WEB-19` | Verificación de análisis estático (`npm run lint`), compilación TypeScript (`npx tsc --noEmit`) y build Next.js (`npm run build`) | Calidad / CI | Build / CI | Crítica | Rama `feature/h33-asignar-recursos-prevencion` sincronizada con `origin/develop` | `npm run lint`, `npx next typegen && npx tsc --noEmit`, `npm run build` | `0` errores en ESLint, `0` errores en TypeScript y build de producción limpio con `/eventos-atp/prevencion/[id]` | Los `3` comandos finalizan con código de salida `0` (`51/51` rutas estáticas + rutas dinámicas de prevención, recuperación y eventos ATP) | **APROBADO** | 30/11/2026 12:58 | 02/12/2026 15:17 | chore(merge): integrar origin/develop (HU-60) y regenerar OpenAPI en rama H33 (BUG-H33-WEB-09) |
| `CP-H33-WEB-20` | Ejecución integral de suites Vitest dedicadas a HU-33 y regresión global del proyecto + diagrama de secuencia | Regresión / Calidad | Unit / Integración | Crítica | Suite de pruebas Vitest v3.2.7 en `sgrai-web` y módulo `eventos-atp` de `sgrai-api` | `npm test` (global), `12` suites HU-33, `npx vitest run -t "BUG-H33"`, `5` suites `sgrai-api` y revisión de `docs/diagrams/src/H33-secuencia.puml` | `100%` de pruebas automatizadas aprobadas sin regresiones, sin warnings `act(...)` en HU-33 y diagrama PlantUML documentado | `170/170` archivos (`1289/1289` tests) globales, `12/12` suites HU-33 (`99/99` tests) sin warnings `act(...)`, `8/8` pruebas `BUG-H33` y `78/78` en `sgrai-api` aprobados | **APROBADO** | 30/11/2026 12:53 | 02/12/2026 15:17 | chore(merge): integrar origin/develop (HU-60) y regenerar OpenAPI en rama H33 (BUG-H33-WEB-09) |

---

## 4. Bloque TSV para Google Sheets

```tsv
ID Caso	Título del Caso de Prueba	Tipo de Prueba	Nivel	Prioridad	Precondición	Datos de Prueba (Payload / Headers / Query)	Resultado Esperado	Resultado Obtenido	Estado	Fecha / Hora Ejecución	Fecha / Hora Re-Test	Solución / Commit
BUG-H33-WEB-07	Conformidad de manual de usuario HU-33 con capturas de pantalla (GEMINI.md §7) y visibilidad de recursos sin misionId	Estándares / Doc / UI	Repositorio / UI	Media	Manual H33-asignar-recursos-prevencion.md y evento con recursosAsignados donde misionId = null	Inspección de docs/manuals/assets/H33-asignar-recursos-prevencion/ y renderizado de DetalleEventoPrevencionClient con misionId: null	Recursos con misionId = null se exhiben en el historial, texto alineado y capturas presentes salvo exención formal	UI exhibe recursosSinMision (prueba #14) y manual alineó §3/§6; assets/ mantiene solo .gitkeep con capturas PNG diferidas fuera de este ciclo por coordinación de equipo	DIFERIDO	30/11/2026 12:52	02/12/2026 15:17	test(prevencion): alinear manual H33 y agregar pruebas de regresion QA
BUG-H33-WEB-09	Compatibilidad de merge limpio con origin/develop tras integración de PR #48 (feature/H60-vincular-evento-atp) en sgrai-web	Integración / Git	Repositorio / CI	Alta	Rama feature/h33-asignar-recursos-prevencion en HEAD y origin/develop actualizado	git fetch --all --prune && git merge-tree --write-tree origin/develop HEAD + revisión de los 10 archivos integrados y npm test	Código de salida 0 (0 conflictos) preservando vinculación ATP de HU-60, asignación HU-33 y OpenAPI regenerado	WEB_MERGE_TREE_EXIT=0; usePrevencionSocket.ts, EventoPrevencionDrawer.tsx, EventosPrevencionView.tsx, ModalCrearEventoPrevencion.tsx, useEventosPrevencion.ts, prevencionService.ts y api-generated.d.ts integrados y 1289/1289 pruebas aprobadas	CORREGIDO	01/12/2026 23:41	02/12/2026 15:17	chore(merge): integrar origin/develop (HU-60) y regenerar OpenAPI en rama H33 (BUG-H33-WEB-09)
BUG-H33-API-02	Compatibilidad de merge limpio con origin/develop en sgrai-api (PR #58) tras integración de PR #48 (feature/H60-vincular-evento-atp)	Integración / Git	Backend / CI	Alta	Rama feature/h33-asignar-recursos-prevencion y origin/develop en sgrai-api	git merge-tree --write-tree origin/develop HEAD, npx next typegen && npx tsc --noEmit y 5 suites Vitest en sgrai-api	Código de salida 0 (0 conflictos), preservación de filtros HU-60 y asignación HU-33 con pruebas en verde	API_MERGE_TREE_EXIT=0; 5/5 suites (78/78 tests) y tsc --noEmit en sgrai-api finalizan con 0 errores	CORREGIDO	01/12/2026 23:41	02/12/2026 15:17	chore(merge): integrar origin/develop (HU-60) en rama H33 (BUG-H33-API-02)
BUG-H33-WEB-08	Alineación visual/CSS de estado EN_EJECUCION, texto del manual y conformidad con Chip / Button (GEMINI.md §3)	Regresión UI / Estándares	UI / CSS / Docs	Alta	Rama sincronizada con EstadoEventoPrevencion (EN_EJECUCION)	Inspección de DetalleEventoPrevencionClient.tsx, EventoPrevencionDrawer.tsx, DetalleEventoPrevencion.module.css, manual HU-33 y npx vitest run -t "BUG-H33"	Badges de estado y prioridad renderizan Chip (obtenerVarianteChipEstadoPrevencion / obtenerVarianteChipPrioridad), botón eliminar fila usa Button, CSS sin .estadoEN_CURSO y manual cita EN_EJECUCION	Los 2 badges migrados a Chip, botón eliminar migrado a Button, clases obsoletas retiradas de CSS, manual actualizado a EN_EJECUCION y pruebas de regresión aprobadas	CORREGIDO	01/12/2026 15:02	02/12/2026 15:17	fix(prevencion): migrar badges y botón eliminar fila a Chip/Button y alinear EN_EJECUCION (BUG-H33-WEB-08)
BUG-H33-API-01	Consistencia contractual de estado EN_EJECUCION en sgrai-api tras asignar recursos a evento PLANIFICADA	Contrato API / E2E	Backend / Integración	Alta	Evento en estado PLANIFICADA al recibir POST /api/eventos-atp/prevencion/{id}/recursos	Inspección y pruebas unitarias en sgrai-api (evento-prevencion.repository.ts L329, evento-prevencion.service.ts L838-L839 y evento-prevencion.asignar.service.test.ts)	Endpoint persiste evento_prevencion.estado = "EN_EJECUCION" en BD y retorna "EN_EJECUCION"	Repositorio y servicio actualizados a "EN_EJECUCION" tras el merge con develop; 24/24 pruebas de asignación y 19/19 de esquema/servicio aprobadas	CORREGIDO	01/12/2026 15:02	02/12/2026 15:17	fix(eventos-atp): transicionar evento de prevención a EN_EJECUCION al asignar recursos (BUG-H33-API-01)
BUG-H33-WEB-01	Integridad de contrato OpenAPI autogenerado en api-generated.d.ts (patrullaId obligatorio en POST recursos)	Contrato API / Tipado	CI / Schema	Crítica	Archivo src/types/api-generated.d.ts sincronizado con OpenAPI oficial de sgrai-api	grep -n -A 35 '"/api/eventos-atp/prevencion/{id}/recursos":' src/types/api-generated.d.ts y grep '"/api/eventos-atp/' src/types/api-generated.d.ts	patrullaId: string obligatorio en /api/eventos-atp/prevencion/{id}/recursos, coexistiendo con endpoints HU-60 sin ediciones manuales	Línea 7660 define patrullaId: string; obligatorio junto a /api/eventos-atp/{id}/vinculos y tsc --noEmit compila con 0 errores	CORREGIDO	30/11/2026 12:45	02/12/2026 15:17	chore(merge): integrar origin/develop (HU-60) y regenerar OpenAPI en rama H33 (BUG-H33-WEB-09)
BUG-H33-WEB-02	Acceso en modo lectura a ficha de prevención sin permiso recursos:leer o ante fallo de /api/recursos	Robustez / RBAC	UI / Integración	Alta	Usuario autenticado con permiso prevencion:eventos:leer o misiones:leer, sin recursos:leer	Navegar a /eventos-atp/prevencion/{id}; GET /api/eventos-atp/prevencion/{id} retorna 200 y GET /api/recursos retorna 403	Ficha de prevención, mapa PostGIS e historial se renderizan normalmente; sin consultas de catálogos si !puedeAsignar o evento cerrado	obtenerEventoPrevencion aislado, catálogos protegidos con Promise.allSettled y omitidos si !puedeAsignar; prueba #13 aprobada	CORREGIDO	30/11/2026 12:46	02/12/2026 15:17	fix(prevencion,mando): resolver observaciones QA de OpenAPI, socket refcount, fail-closed y validacion 3.6 (HU-33)
BUG-H33-WEB-03	Preservación de salas WebSocket globales (encargado, sala:encargados, mapa) al desmontar usePrevencionSocket	Tiempo Real / Socket	Hook / Integración	Alta	KanbanBoard montado en Centro de Mando compartiendo socket singleton getSocket()	Revisión de usePrevencionSocket.ts + roomManager.ts; ejecución de usePrevencionSocket.test.ts (7), roomManager.test.ts (2) y client.test.ts (5)	Listeners del componente desmontado se remueven con socket.off sin expulsar al socket singleton mientras exista otro consumidor	usePrevencionSocket armonizado con suscribirSalasSocket (roomManager.ts, WeakMap compartido) y listener evento_atp:vinculado; 14/14 pruebas aprobadas	CORREGIDO	30/11/2026 12:47	02/12/2026 15:17	fix(prevencion,mando): resolver observaciones QA de OpenAPI, socket refcount, fail-closed y validacion 3.6 (HU-33)
BUG-H33-WEB-04	Cumplimiento estricto de política Fail-Closed en usePuedeAsignarMision y EventosPrevencionView	Seguridad / RBAC	Hook / UI	Alta	AuthProvider y SimulatedSessionProvider montados en src/app/layout.tsx	Escenario A: AuthContext presente con cargando: false, estaAutenticado: false; Escenario B: AuthContext con cargando: true en EventosPrevencionView	Ambos escenarios retornan false y ocultan botones/formulario de asignación táctica (misiones:asignar)	usePuedeAsignarMision retorna false si auth.cargando || !auth.estaAutenticado y EventosPrevencionView delega exclusivamente en puedeAsignarHook (7/7 y 6/6 tests aprobados)	CORREGIDO	30/11/2026 12:48	02/12/2026 15:17	fix(prevencion,mando): resolver observaciones QA de OpenAPI, socket refcount, fail-closed y validacion 3.6 (HU-33)
BUG-H33-WEB-05	Validación completa §3.6 en BuscadorRecursosSelect y formulario para activos ocupados y granel en mantención	Regla de Negocio §3.6	UI / Validación	Media	Inventario contiene activo individual con estado: DISPONIBLE y cantidadEnUso: 1, y recurso granel con estado: EN_MANTENCION	Selección de ambos recursos en BuscadorRecursosSelect y validación en calcularValidacionFormulario	Ambos ítems aparecen inhabilitados en el desplegable y bloqueados antes de enviar al servidor	esRecursoDeshabilitado y calcularValidacionFormulario bloquean EN_MANTENCION/NO_DISPONIBLE en granel e individuales y cantidadEnUso >= 1 en individuales (10/10 tests aprobados)	CORREGIDO	30/11/2026 12:49	02/12/2026 15:17	fix(prevencion,mando): resolver observaciones QA de OpenAPI, socket refcount, fail-closed y validacion 3.6 (HU-33)
BUG-H33-WEB-06	Clasificación de conflicto HTTP 409 para evento desactivado y despliegue del detalle de stock/recurso del backend	Manejo de Errores	DAL / UI	Media	Evento con activo: false o despacho multi-recurso con quiebre de stock concurrente	Respuesta HTTP 409: "...se encuentra desactivado del sistema." y "Stock insuficiente para 'Sacos de Arena 25kg'. Disponible: 3."	Clasifica evento desactivado como EVENTO_CERRADO recargando el detalle; banner muestra el mensaje específico con nombre de recurso y stock	prevencionService clasifica desactivad como EVENTO_CERRADO y DetalleEventoPrevencionClient exhibe err.message en banner y toast (21/21 y prueba #14 aprobadas)	CORREGIDO	30/11/2026 12:50	02/12/2026 15:17	fix(prevencion,mando): resolver observaciones QA de OpenAPI, socket refcount, fail-closed y validacion 3.6 (HU-33)
CP-H33-WEB-01	Renderizado de vista de detalle del evento preventivo, punto crítico PostGIS, mapa readOnly e historial (CA-1)	Funcional / UI	UI / Integración	Crítica	Evento PREV-2026-0001 en estado PLANIFICADA con punto crítico PC-VAL-001	Navegar a /eventos-atp/prevencion/prev-1234 con usuario Encargado	Despliega código, prioridad (Chip), estado (Chip), punto crítico, metadatos WGS84, mapa Leaflet readOnly, sección de asignación e historial	Ficha consolidada renderizada completamente con todos los bloques, controles operativos y componentes institucionales	APROBADO	30/11/2026 12:53	02/12/2026 15:17	fix(prevencion): migrar badges y botón eliminar fila a Chip/Button y alinear EN_EJECUCION (BUG-H33-WEB-08)
CP-H33-WEB-02	Visualización de evento preventivo con coordenadas libres sin incidente ni punto crítico previo (Regla §3.4)	Regla de Negocio §3.4	UI / Integración	Alta	Evento preventivo creado con puntoCritico: null y sin incidente asociado	GET /api/eventos-atp/prevencion/{id} retorna puntoCritico: null	Muestra bloque informativo "Evento con coordenadas libres" y permite asignar patrulla y recursos sin exigir incidente	Aviso institucional desplegado correctamente y formulario de asignación completamente habilitado	APROBADO	30/11/2026 12:53	02/12/2026 15:17	feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33)
CP-H33-WEB-03	Filtrado exclusivo y deduplicado de patrullas verificadoras en estado DISPONIBLE (CA-2)	Regla de Negocio	UI / Select	Crítica	Catálogo contiene patrullas en estados DISPONIBLE y EN_PREVENCION	patrullasService.listar({ estado: 'DISPONIBLE', limit: 100 }) con respuesta mixta	Selector lista únicamente patrullas en estado DISPONIBLE sin duplicados; excluye patrullas ocupadas	Patrulla Centro-Sur (DISPONIBLE) listada y Patrulla Costa-1 (EN_PREVENCION) excluida del Select	APROBADO	30/11/2026 12:53	02/12/2026 15:17	feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33)
CP-H33-WEB-04	Asignación exitosa de patrulla e insumos con transición a EN_PREVENCION y creación de misión PREVENCION (CA-2, CA-5)	Flujo Funcional E2E	UI / DAL	Crítica	Evento PLANIFICADA, patrulla DISPONIBLE y stock suficiente (40 sacos)	POST /api/eventos-atp/prevencion/prev-1234/recursos { patrullaId: "pat-disponible-1", recursos: [{ recursoId: "rec-sacos", cantidad: 10 }] }	HTTP 200; toast verde con código MIS-2026-0099 y transición a En prevención; limpia formulario y recarga ficha, patrullas e inventario	Invocación exacta a asignarRecursosPrevencion, toast de éxito mostrado, formulario reiniciado y 3 consultas refrescadas	APROBADO	30/11/2026 12:53	02/12/2026 15:17	feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33)
CP-H33-WEB-05	Búsqueda reactiva en BuscadorRecursosSelect y selección de insumos a granel con cálculo de stock visible (CA-3)	Funcional / UX	UI / Componente	Alta	Inventario con "Sacos de Arena 25kg" (cantidadInventario: 50, cantidadEnUso: 10)	Escribir "Sacos" en BuscadorRecursosSelect y seleccionar el ítem	Filtra en vivo por nombre/estado, muestra badge "40 disponibles" y habilita input numérico con min=1	Filtrado instantáneo, badge "40 disponibles" visible e input de cantidad habilitado	APROBADO	30/11/2026 12:53	02/12/2026 15:17	feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33)
CP-H33-WEB-06	Bloqueo de cantidad fija en 1 unidad para activos individuales serializados (CA-4 / Regla §3.6)	Regla de Negocio §3.6	UI / Form	Crítica	Inventario incluye "Motobomba de Achique 3" con esIndividual: true, estado: DISPONIBLE	Seleccionar activo individual en BuscadorRecursosSelect	Muestra badge "1 Activo", fija cantidad en 1 y deshabilita el campo numérico (disabled)	Input spinbutton fijado en valor 1, deshabilitado y etiqueta "1 Activo" desplegada	APROBADO	30/11/2026 12:53	02/12/2026 15:17	feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33)
CP-H33-WEB-07	Inhabilitación de activos individuales en estado EN_MANTENCION, ASIGNADO o NO_DISPONIBLE (CA-4 / Regla §3.6)	Regla de Negocio §3.6	UI / Componente	Crítica	Inventario incluye "Generador Diésel Taller" con esIndividual: true, estado: EN_MANTENCION	Abrir desplegable de BuscadorRecursosSelect e intentar hacer clic en el activo en mantención	Opción marcada como deshabilitada con etiqueta roja "En Mantención"; clic no invoca onChange	Opción bloqueada visual y funcionalmente; onChange no es disparado	APROBADO	30/11/2026 12:53	02/12/2026 15:17	feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33)
CP-H33-WEB-08	Validación cliente de sobre-stock en insumos a granel (cantidad > cantidadInventario - cantidadEnUso) (CA-4)	Validación / Negocio	UI / Form	Alta	Insumo a granel con stock efectivo de 40 unidades	Ingresar 55 en el campo de cantidad	Muestra error "Supera el stock disponible en bodega (máx. 40)" y deshabilita botón de confirmación	Mensaje de exceso de stock visible y botón "Confirmar y Despachar Misión Preventiva" deshabilitado	APROBADO	30/11/2026 12:53	02/12/2026 15:17	feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33)
CP-H33-WEB-09	Gestión dinámica de grilla de insumos: agregar fila, eliminar fila con Button y bloqueo de recursos duplicados (CA-3)	Funcional / UX	UI / Form	Media	Formulario con fila inicial de insumo	Clic en "Agregar Otro Insumo", seleccionar "Sacos de Arena 25kg" en ambas filas y luego eliminar fila 2 con Button	Bloquea envío con alerta "No puedes agregar el mismo insumo más de una vez en el despacho"; eliminar fila restablece validez	Validación anti-duplicados activa, Button variant="ghost" verificado y eliminación restaura tabla a 1 fila válida	APROBADO	30/11/2026 12:53	02/12/2026 15:17	fix(prevencion): migrar badges y botón eliminar fila a Chip/Button y alinear EN_EJECUCION (BUG-H33-WEB-08)
CP-H33-WEB-10	Captura y despliegue de conflictos concurrentes 409 Conflict (STOCK_INSUFICIENTE, PATRULLA_OCUPADA, ACTIVO_NO_DISPONIBLE, EVENTO_CERRADO) (CA-4)	Concurrencia / DAL	Service / UI	Crítica	Respuesta API 409 Conflict simulada en prevencionService y DetalleEventoPrevencionClient	Mensajes 409 de stock, patrulla ocupada, activo en mantención y evento COMPLETADA / desactivado	prevencionService tipa tipoConflicto, UI despliega InlineNotice de error con err.message y refresca catálogos operativos	Los 4 códigos de conflicto mapeados en PrevencionServiceError, banners mostrados con detalle exacto y catálogos refrescados	APROBADO	30/11/2026 12:53	02/12/2026 15:17	fix(prevencion,mando): resolver observaciones QA de OpenAPI, socket refcount, fail-closed y validacion 3.6 (HU-33)
CP-H33-WEB-11	Escucha, filtrado por eventoId y gestión de salas con suscribirSalasSocket (prevencion:actualizada, recurso:actualizado, patrulla:actualizada, evento_atp:vinculado) (CA-6)	Tiempo Real / Socket	Hook / UI	Alta	Vista /eventos-atp/prevencion/prev-1234 montada con usePrevencionSocket	Emitir prevencion:actualizada (otro ID y luego prev-1234), recurso:actualizado, patrulla:actualizada y evento_atp:vinculado	Ignora eventos de otros IDs; recarga ficha y catálogos al recibir eventos del ID objetivo sin expulsar salas activas y soporta eventos ATP	Eventos de otro ID filtrados; eventos coincidentes refrescan detalle, patrullas e inventario en vivo con roomManager.ts (7/7 en usePrevencionSocket.test.ts)	APROBADO	30/11/2026 12:53	02/12/2026 15:17	chore(merge): integrar origin/develop (HU-60) y regenerar OpenAPI en rama H33 (BUG-H33-WEB-09)
CP-H33-WEB-12	Restricción RBAC en UI: ocultamiento del formulario de asignación sin permiso misiones:asignar (CA-7)	Seguridad / RBAC	UI / Permisos	Crítica	Usuario autenticado con permiso de lectura pero usePuedeAsignarMision() === false	Renderizado de DetalleEventoPrevencionClient con mockPuedeAsignar = false	Oculta el formulario de despacho, no dispara consultas de catálogos y muestra aviso institucional exigiendo permiso misiones:asignar	Botón de despacho ausente del DOM, sin consultas innecesarias y InlineNotice de advertencia RBAC desplegado	APROBADO	30/11/2026 12:53	02/12/2026 15:17	fix(prevencion,mando): resolver observaciones QA de OpenAPI, socket refcount, fail-closed y validacion 3.6 (HU-33)
CP-H33-WEB-13	Manejo de respuesta 403 Forbidden en DAL y UI ante revocación concurrente de misiones:asignar (CA-7)	Seguridad / DAL	Service / UI	Crítica	Submit hacia POST /api/eventos-atp/prevencion/{id}/recursos rechazado con HTTP 403	apiClient.POST retorna { response: { status: 403 } }	PrevencionServiceError con statusCode: 403 y mensaje explícito de permiso misiones:asignar en UI y toast	Error 403 capturado y desplegado claramente al operador sin cerrar ni corromper la vista	APROBADO	30/11/2026 12:53	02/12/2026 15:17	feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33)
CP-H33-WEB-14	Bloqueo del formulario de asignación cuando el evento preventivo está COMPLETADA o CANCELADA	Regla de Negocio	UI / Estado	Alta	Evento en estado final COMPLETADA o CANCELADA	GET /api/eventos-atp/prevencion/{id} retorna estado: 'COMPLETADA'	Oculta formulario y muestra aviso informativo indicando que no es posible asignar a una operación cerrada	Formulario bloqueado y InlineNotice informativo con estado humanizado ("Completada") visible	APROBADO	30/11/2026 12:53	02/12/2026 15:17	fix(prevencion,mando): unificar asignacion de recursos por mision, humanizar enums y retirar citas de reglas
CP-H33-WEB-15	Protección perimetral en src/proxy.ts e interceptor apiClient para rutas /eventos-atp/*	Seguridad / Routing	Middleware / DAL	Alta	Acceso a /eventos-atp/prevencion/{id} sin cookie o con rol de terreno (PATRULLA_VERIFICADORA / DELEGADO_CUADRILLA)	src/__tests__/proxy.test.ts (7 pruebas) y revisión de RUTAS_PROTEGIDAS en src/lib/api/client.ts	Sin token redirige a /login?returnUrl=...; rol de terreno redirige a /terreno; 401 dispara handleUnauthorizedSession	Las 7/7 pruebas de proxy.test.ts aprobadas y /eventos-atp incluido en RUTAS_PROTEGIDAS	APROBADO	30/11/2026 12:53	02/12/2026 15:17	merge: sincronizar origin/develop en feature/h33-asignar-recursos-prevencion (HU-33)
CP-H33-WEB-16	Puntos de acceso integrados desde Tabla de Prevención, Drawer Lateral (con vínculo ATP HU-60) y Mapa Operativo hacia /eventos-atp/prevencion/[id]	Integración / Navegación	UI / Mando	Media	Encargado en /gestion/centro-incidentes?tab=prevencion y en Mapa Operativo	EventosPrevencionTabla.test.tsx (6), EventoPrevencionDrawer.test.tsx (11), MapaOperativoMandoInner.tsx (con encodeURIComponent)	Botón "Asignar" en tabla, CTA "Asignar Patrulla y Recursos" en Drawer con Chip + VinculoEventoAtpPanel y enlace seguro en popup de mapa apuntan a /eventos-atp/prevencion/{id}	Los 3 puntos de entrada operan sin conflictos (11/11 pruebas de Drawer, 6/6 de Tabla y encodeURIComponent(prev.id) en mapa)	APROBADO	30/11/2026 12:53	02/12/2026 15:17	chore(merge): integrar origin/develop (HU-60) y regenerar OpenAPI en rama H33 (BUG-H33-WEB-09)
CP-H33-WEB-17	Manejo de errores HTTP 400 Bad Request (validación por campo), 401 Unauthorized y 404 Not Found en DAL	Robustez / DAL	Service	Alta	Invocaciones a obtenerEventoPrevencion y asignarRecursosPrevencion con errores 400/401/404	src/services/__tests__/prevencionService.test.ts (21 pruebas)	Mapeo correcto de fieldErrors en 400, mensaje de sesión expirada en 401 y recurso/evento inexistente en 404	21/21 pruebas de prevencionService.test.ts aprobadas tras integrar eventoAtpId	APROBADO	30/11/2026 12:53	02/12/2026 15:17	test(prevencion): agregar pruebas unitarias e integracion para HU-33
CP-H33-WEB-18	Humanización de enums operativos y estados en detalle e historial (EN_EJECUCION a En Ejecución, EN_PREVENCION a En prevención, PREVENCION a Prevención)	UX / Presentación	UI / Utils	Media	Evento EN_EJECUCION e historial con tipoMision: 'PREVENCION' y patrulla EN_PREVENCION	DetalleEventoPrevencionClient.tsx, EventoPrevencionDrawer.tsx y src/lib/utils/estadoUtils.ts	Etiquetas legibles en español sin códigos técnicos crudos ni clases CSS rotas	Cabeceras y badges renderizan "En Ejecución", "Prioridad Alta", "Prevención", "Despachada" y "Patrulla Verificadora Alfa (En prevención)"	APROBADO	30/11/2026 12:53	02/12/2026 15:17	fix(prevencion): migrar badges y botón eliminar fila a Chip/Button y alinear EN_EJECUCION (BUG-H33-WEB-08)
CP-H33-WEB-19	Verificación de análisis estático (npm run lint), compilación TypeScript (npx tsc --noEmit) y build Next.js (npm run build)	Calidad / CI	Build / CI	Crítica	Rama feature/h33-asignar-recursos-prevencion sincronizada con origin/develop	npm run lint, npx next typegen && npx tsc --noEmit, npm run build	0 errores en ESLint, 0 errores en TypeScript y build de producción limpio con /eventos-atp/prevencion/[id]	Los 3 comandos finalizan con código de salida 0 (51/51 rutas estáticas + rutas dinámicas de prevención, recuperación y eventos ATP)	APROBADO	30/11/2026 12:58	02/12/2026 15:17	chore(merge): integrar origin/develop (HU-60) y regenerar OpenAPI en rama H33 (BUG-H33-WEB-09)
CP-H33-WEB-20	Ejecución integral de suites Vitest dedicadas a HU-33 y regresión global del proyecto + diagrama de secuencia	Regresión / Calidad	Unit / Integración	Crítica	Suite de pruebas Vitest v3.2.7 en sgrai-web y módulo eventos-atp de sgrai-api	npm test (global), 12 suites HU-33, npx vitest run -t "BUG-H33", 5 suites sgrai-api y revisión de docs/diagrams/src/H33-secuencia.puml	100% de pruebas automatizadas aprobadas sin regresiones, sin warnings act(...) en HU-33 y diagrama PlantUML documentado	170/170 archivos (1289/1289 tests) globales, 12/12 suites HU-33 (99/99 tests) sin warnings act(...), 8/8 pruebas BUG-H33 y 78/78 en sgrai-api aprobados	APROBADO	30/11/2026 12:53	02/12/2026 15:17	chore(merge): integrar origin/develop (HU-60) y regenerar OpenAPI en rama H33 (BUG-H33-WEB-09)
```

---

## 5. Guía de Ejecución Paso a Paso y Evidencias Replicables (Re-Test #3)

### 5.1 Análisis Estático (`npm run lint`) y Validación TypeScript (`npx tsc --noEmit`)

**Comando ejecutado (`sgrai-web`):**
```bash
npm run lint ; echo "LINT_EXIT=$?" && rm -rf .next/types && npx next typegen && npx tsc --noEmit ; echo "TSC_EXIT=$?"
```

**Resultado obtenido en Re-Test #3:**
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

**Comando ejecutado (`sgrai-api`):**
```bash
cd ../api && rm -rf .next/types .next/dev/types && npx next typegen && npx tsc --noEmit ; echo "API_TSC_EXIT=$?"
```

**Resultado obtenido en Re-Test #3:**
```text
npm notice run api@0.13.0 npx
npm notice run 'next' typegen
Generating route types...
✓ Types generated successfully
npm notice run api@0.13.0 npx
npm notice run 'tsc' --noEmit
API_TSC_EXIT=0
```

---

### 5.2 Compilación de Producción (`npm run build`)

**Comando ejecutado:**
```bash
npm run build ; echo "BUILD_EXIT=$?"
```

**Resultado obtenido en Re-Test #3:**
```text
▲ Next.js 16.3.4 (webpack)
- Environments: .env.local
✓ Running next.config.ts took 21ms

  Creating an optimized production build ...
✓ Compiled successfully in 6.7s
  Finished TypeScript in 8.1s
✓ Collecting page data using 15 workers in 651ms
✓ Generating static pages using 15 workers (51/51) in 930ms
  Collecting build traces in 9.5s
✓ Finalizing page optimization in 9.6s

├ ƒ /eventos-atp/prevencion/[id]
├ ƒ /eventos-atp/recuperacion/[id]
BUILD_EXIT=0
```

---

### 5.3 Suites Automatizadas Dedicadas a HU-33, Regresión `BUG-H33`, Suite Global y `sgrai-api` (Vitest)

**Comando ejecutado (`12` Suites HU-33 y Socket Refcount en `sgrai-web`):**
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

**Resultado obtenido en Re-Test #3:**
```text
 RUN  v3.2.7 /home/ds2fery/Documentos/Proyecto/sgrai-uach/web

 ✓ src/lib/socket/__tests__/roomManager.test.ts (2 tests) 13ms
 ✓ src/lib/socket/__tests__/client.test.ts (5 tests) 10ms
 ✓ src/__tests__/proxy.test.ts (7 tests) 30ms
 ✓ src/app/(mando)/eventos-atp/prevencion/[id]/__tests__/page.test.tsx (2 tests) 40ms
 ✓ src/services/__tests__/prevencionService.test.ts (21 tests) 30ms
 ✓ src/hooks/__tests__/usePrevencionSocket.test.ts (7 tests) 71ms
 ✓ src/hooks/__tests__/usePuedeAsignarMision.test.tsx (7 tests) 45ms
 ✓ src/components/common/__tests__/BuscadorRecursosSelect.test.tsx (10 tests) 549ms
 ✓ src/components/mando/prevencion/__tests__/EventosPrevencionTabla.test.tsx (6 tests) 540ms
 ✓ src/components/mando/prevencion/__tests__/EventoPrevencionDrawer.test.tsx (11 tests) 755ms
 ✓ src/components/mando/prevencion/__tests__/EventosPrevencionView.test.tsx (6 tests) 717ms
 ✓ src/components/prevencion/__tests__/DetalleEventoPrevencionClient.test.tsx (15 tests) 1820ms

 Test Files  12 passed (12)
      Tests  99 passed (99)
   Duration  4.92s
HU33_SUITES_EXIT=0
```

**Comando ejecutado (Pruebas de Regresión `BUG-H33`):**
```bash
npx vitest run -t "BUG-H33"
```

**Resultado obtenido en Re-Test #3:**
```text
 Test Files  6 passed | 164 skipped (170)
      Tests  8 passed | 1281 skipped (1289)
   Duration  24.38s
BUG_GREP_EXIT=0
```

**Comando ejecutado (Regresión Global `sgrai-web`):**
```bash
npm test
```

**Resultado obtenido en Re-Test #3:**
```text
 RUN  v3.2.7 /home/ds2fery/Documentos/Proyecto/sgrai-uach/web

 Test Files  170 passed (170)
      Tests  1289 passed (1289)
   Duration  33.62s
TEST_EXIT=0
```

**Comando ejecutado (Suites HU-33 y OpenAPI en `sgrai-api`):**
```bash
cd ../api && npx vitest run \
  src/modules/eventos-atp/__tests__/evento-prevencion.asignar.service.test.ts \
  src/modules/eventos-atp/__tests__/evento-prevencion.test.ts \
  src/app/api/eventos-atp/prevencion/__tests__/route.test.ts \
  "src/app/api/eventos-atp/prevencion/[id]/__tests__/route.test.ts" \
  src/app/openapi.json/__tests__/route.test.ts
```

**Resultado obtenido en Re-Test #3:**
```text
 RUN  v3.2.7 /home/ds2fery/Documentos/Proyecto/sgrai-uach/api

 ✓ src/modules/eventos-atp/__tests__/evento-prevencion.test.ts (19 tests) 40ms
 ✓ src/modules/eventos-atp/__tests__/evento-prevencion.asignar.service.test.ts (24 tests) 43ms
 ✓ src/app/api/eventos-atp/prevencion/[id]/__tests__/route.test.ts (17 tests) 59ms
 ✓ src/app/api/eventos-atp/prevencion/__tests__/route.test.ts (17 tests) 65ms
 ✓ src/app/openapi.json/__tests__/route.test.ts (1 test) 301ms

 Test Files  5 passed (5)
      Tests  78 passed (78)
   Duration  1.86s
API_TESTS_EXIT=0
```

---

### 5.4 Evidencias Forenses de Merge, Fuentes, OpenAPI y Estado Diferido

**Verificación de cierre de `BUG-H33-WEB-09` y `BUG-H33-API-02` (`git merge-tree` limpio vs `origin/develop`):**
```bash
git merge-tree --write-tree origin/develop HEAD >/dev/null ; echo "WEB_MERGE_TREE_EXIT=$?"
cd ../api && git merge-tree --write-tree origin/develop HEAD >/dev/null ; echo "API_MERGE_TREE_EXIT=$?"
```

**Salida obtenida:**
```text
WEB_MERGE_TREE_EXIT=0
API_MERGE_TREE_EXIT=0
```

**Verificación de cierre de `BUG-H33-WEB-01` (OpenAPI `patrullaId` obligatorio + rutas HU-60):**
```bash
grep -n '"/api/eventos-atp/' src/types/api-generated.d.ts
grep -n -A 35 '"/api/eventos-atp/prevencion/{id}/recursos":' src/types/api-generated.d.ts
```

**Salida obtenida:**
```text
5198:    "/api/eventos-atp/recuperacion": {
5655:    "/api/eventos-atp/recuperacion/{id}": {
6118:    "/api/eventos-atp/recuperacion/{id}/asignar": {
6302:    "/api/eventos-atp/asistencia-social": {
6709:    "/api/eventos-atp/prevencion": {
7211:    "/api/eventos-atp/prevencion/{id}": {
7628:    "/api/eventos-atp/prevencion/{id}/recursos": {
11339:   "/api/eventos-atp/{id}": {
11545:   "/api/eventos-atp/{id}/vinculos": {
---
7660:                        patrullaId: string;
```

**Verificación de regla de fuentes auto-alojadas (`AGENTS.md`):**
```bash
grep -rn "next/font/google" src || echo "OK: sin Google Fonts"
```

**Salida obtenida:**
```text
OK: sin Google Fonts
```

**Verificación de estado diferido de `BUG-H33-WEB-07`:**
```bash
ls -la docs/manuals/assets/H33-asignar-recursos-prevencion/
```

**Salida obtenida:**
```text
total 4
drwxr-xr-x 1 ds2fery ds2fery  16 dic  2 14:55 .
drwxr-xr-x 1 ds2fery ds2fery 522 dic  2 14:55 ..
-rw-r--r-- 1 ds2fery ds2fery   1 dic  2 14:55 .gitkeep
```

---

### 5.5 Pruebas de Contrato HTTP con cURL (`GET` y `POST /api/eventos-atp/prevencion/{id}/recursos`)

> **Nota de entorno:** Durante la ejecución del Re-Test #3, los puertos locales `3001` y `4001` se encontraban detenidos (`HTTP 000`). Los comandos cURL y las respuestas JSON documentadas a continuación corresponden al contrato OpenAPI unificado y a la implementación verificada en `sgrai-api` (`feature/h33-asignar-recursos-prevencion`).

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
    "asignadoEn": "2026-12-02T15:17:00.000Z"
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
| **CA-1:** Dentro de la vista de detalle de un evento de prevención (`evento_prevencion`), el sistema debe proveer una sección para asignar patrullas y recursos del inventario. | `CP-H33-WEB-01`, `CP-H33-WEB-02`, `CP-H33-WEB-14`, `CP-H33-WEB-16`, `BUG-H33-WEB-02`, `BUG-H33-WEB-07`, `BUG-H33-WEB-08`, `BUG-H33-WEB-09` | 🟢 **CUMPLE** | Vista de detalle, accesos desde tabla/drawer/mapa, `<Chip>`/`<Button>`, CSS `EN_EJECUCION` e integración HU-60 verificados (`BUG-H33-WEB-07` diferido en capturas PNG). |
| **CA-2:** Permite seleccionar una patrulla disponible; al confirmar, se crea una misión con `tipo_mision = 'PREVENCION'` vinculada a `evento_prevencion_id` y a la patrulla, transicionando su estado a `EN_PREVENCION`. | `CP-H33-WEB-03`, `CP-H33-WEB-04`, `CP-H33-WEB-18`, `BUG-H33-WEB-01`, `BUG-H33-API-01`, `BUG-H33-API-02` | 🟢 **CUMPLE** | `patrullaId: string` obligatorio regenerado en OpenAPI, transición a `EN_EJECUCION` en `sgrai-api` y merge con `origin/develop` limpio en ambos repositorios. |
| **CA-3:** Permite seleccionar insumos del inventario (ej. sacos de arena, motobombas) especificando la cantidad asignada. | `CP-H33-WEB-05`, `CP-H33-WEB-09` | 🟢 **CUMPLE** | `BuscadorRecursosSelect` y la grilla dinámica permiten buscar, agregar/quitar filas con `<Button>`, indicar cantidades y evitar duplicados. |
| **CA-4:** Aplica regla de negocio §3.6 de inventario: bloqueo `SELECT FOR UPDATE`, validando disponibilidad efectiva (`cantidad_inventario - cantidad_en_uso >= cantidad_solicitada`) para granel y prohibiendo individuales en mantenimiento. | `CP-H33-WEB-06`, `CP-H33-WEB-07`, `CP-H33-WEB-08`, `CP-H33-WEB-10`, `BUG-H33-WEB-05`, `BUG-H33-WEB-06` | 🟢 **CUMPLE** | Cliente y DAL bloquean `EN_MANTENCION`/`NO_DISPONIBLE`/`cantidadEnUso >= 1`, detectan `desactivad` y despliegan detalle exacto de 409. |
| **CA-5:** La asignación de materiales se persiste en `evento_prevencion_recurso` y actualiza atómicamente `cantidad_en_uso` en `recurso`. | `CP-H33-WEB-04`, `CP-H33-WEB-17`, `BUG-H33-WEB-07` | 🟢 **CUMPLE** | `DetalleEventoPrevencionClient` recarga detalle e inventario tras confirmar y exhibe tanto insumos trazados por `misionId` como `recursosSinMision` heredados (`misionId = null`). |
| **CA-6:** Emisión y consumo en tiempo real de eventos WebSocket `prevencion:actualizada` y `recurso:actualizado`. | `CP-H33-WEB-11`, `BUG-H33-WEB-03`, `BUG-H33-WEB-09` | 🟢 **CUMPLE** | `usePrevencionSocket` utiliza `suscribirSalasSocket` (`roomManager.ts`) y coexiste con `evento_atp:vinculado` de HU-60 (`7/7` en `usePrevencionSocket.test.ts`). |
| **CA-7:** El endpoint y la interfaz deben requerir el permiso RBAC `misiones:asignar`. | `CP-H33-WEB-12`, `CP-H33-WEB-13`, `CP-H33-WEB-15`, `BUG-H33-WEB-04` | 🟢 **CUMPLE** | Política estrictamente Fail-Closed en `usePuedeAsignarMision` y `EventosPrevencionView` + control `403` en DAL y `proxy.ts`. |
| **Regla §3.4:** Misiones de prevención planificables y despachables sin incidente previo asociado. | `CP-H33-WEB-02`, `CP-H33-WEB-04` | 🟢 **CUMPLE** | El flujo de detalle y despacho opera autónomamente sobre el evento preventivo y su punto crítico o coordenadas libres sin requerir `incidenteId`. |
