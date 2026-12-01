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
>
> **Fecha de Auditoría Inicial QA:** 30 de Noviembre de 2026 12:55.  
> **Fecha de Re-Test #1 QA:** 01 de Diciembre de 2026 15:06.  
> **Estado de Certificación:** 🔴 **RECHAZADO EN RE-TEST #1 — CAMBIOS SOLICITADOS (`6` Defectos Corregidos, `3` Defectos Abiertos: `2` Altos, `1` Medio)**.

---

## 1. Resumen Ejecutivo de Pruebas Frontend (Re-Test #1)

Tras la integración de `develop` y los commits de corrección (`fix(prevencion,mando): resolver observaciones QA de OpenAPI, socket refcount, fail-closed y validacion 3.6 (HU-33)` y `test(prevencion): alinear manual H33 y agregar pruebas de regresion QA`), se ejecutó el primer ciclo formal de **Re-Test**.

Se verificó la subsanación completa de **6 de los 7 defectos** reportados en la auditoría inicial (`BUG-H33-WEB-01` a `BUG-H33-WEB-06`). Sin embargo, **`BUG-H33-WEB-07`** permanece parcialmente abierto por ausencia de capturas de pantalla en el manual de usuario, y el análisis forense posterior al merge con `develop` detectó **2 nuevos defectos** vinculados a la migración del estado `EN_CURSO` → `EN_EJECUCION` y estándares UI (`BUG-H33-WEB-08` en `sgrai-web` y `BUG-H33-API-01` en el contrato del repositorio hermano `sgrai-api`).

| Métrica | Auditoría Inicial (`30/11/2026`) | Re-Test #1 (`01/12/2026`) | Observaciones |
|---|---:|---:|---|
| **Total de Ítems Evaluados en Matriz** | **27** | **29** | 6 Defectos Corregidos + 3 Defectos Abiertos (`BUG-H33-WEB-07`, `BUG-H33-WEB-08`, `BUG-H33-API-01`) + 20 Casos Funcionales/UI/RBAC/CI |
| **Casos Aprobados / Corregidos** | **20** | **26** | 20 Casos Base Aprobados + 6 Fixes Verificados (`BUG-H33-WEB-01`..`06`) |
| **Defectos Abiertos (`ABIERTO`)** | **7** (1 Crítico, 3 Altos, 3 Medios) | **3** (2 Altos, 1 Medio) | Pendientes: capturas del manual (`BUG-H33-WEB-07`), CSS/estándar `EN_EJECUCION` (`BUG-H33-WEB-08`) y estado `EN_CURSO` en API (`BUG-H33-API-01`) |
| **Casos Bloqueados (`BLOQUEADO`)** | **0** | **0** | Entorno de análisis estático, compilación y suite Vitest plenamente operativo |
| **Tasa de Aprobación Global (% Pass)** | **74.1%** | **89.7%** | 26/29 ítems aprobados; no cumple umbral institucional de 100% para merge a `develop` |
| **Análisis Estático de Código (`npm run lint`)** | 🟢 **0 errores** | 🟢 **0 errores** | ESLint finaliza con código de salida `0` sin errores bloqueantes |
| **Chequeo de Tipos Estáticos (`npx tsc --noEmit`)** | 🟢 **0 errores** | 🟢 **0 errores** | Compilación limpia tras `npx next typegen` y regeneración oficial de `api-generated.d.ts` |
| **Compilación de Producción (`npm run build`)** | 🟢 **Exitosa** | 🟢 **Exitosa** | Next.js 16.3.4 webpack compila 49 rutas estáticas y rutas dinámicas `ƒ /eventos-atp/prevencion/[id]` y `ƒ /eventos-atp/recuperacion/[id]` |
| **Suites Automatizadas Dedicadas HU-33 (Vitest)** | 🟢 **78/78 tests** (10 archivos) | 🟢 **92/92 tests** (11 archivos) | Incluye `client.test.ts` (5), `proxy.test.ts` (6), `page.test.tsx` (2), `usePrevencionSocket.test.ts` (6), `prevencionService.test.ts` (21), `usePuedeAsignarMision.test.tsx` (7), `BuscadorRecursosSelect.test.tsx` (10), `EventosPrevencionTabla.test.tsx` (6), `EventoPrevencionDrawer.test.tsx` (9), `EventosPrevencionView.test.tsx` (6, sin warnings `act`) y `DetalleEventoPrevencionClient.test.tsx` (14) |
| **Suite Global del Proyecto (Vitest)** | 🟢 **938/938 tests** (138 archivos) | 🟢 **1201/1201 tests** (161 archivos) | Cero fallos tras el merge con `develop` |
| **Integridad de Contrato OpenAPI (`GEMINI.md` §4)** | 🔴 **NO CONFORME** | 🟡 **PARCIAL** | `src/types/api-generated.d.ts` regenerado con `patrullaId: string` obligatorio (`BUG-H33-WEB-01` cerrado), pero `sgrai-api` persiste/retorna `"EN_CURSO"` frente a esquema `"EN_EJECUCION"` (`BUG-H33-API-01`) |
| **Integridad RBAC y Tiempo Real (Socket.io)** | 🔴 **NO CONFORME** | 🟢 **CONFORME** | Política Fail-Closed en `usePuedeAsignarMision` y `EventosPrevencionView` (`BUG-H33-WEB-04` cerrado) y reference counting por sala en `client.ts` / `usePrevencionSocket` (`BUG-H33-WEB-03` cerrado) |
| **Documentación de Usuario y Estándares UI (`GEMINI.md` §3, §7)** | 🔴 **INCOMPLETA** | 🔴 **NO CONFORME** | Manual `H33-asignar-recursos-prevencion.md` sin capturas (`assets/` vacío, `BUG-H33-WEB-07`), con referencias a `EN_CURSO` y badge `.estadoEN_CURSO` roto en CSS (`BUG-H33-WEB-08`) |

---

## 2. Registro Técnico de Defectos Detectados y Validación de Re-Test

| ID Defecto | Descripción Resumida del Defecto | Severidad | Módulo / Archivo Afectado | Fecha Hallazgo | Estado | Solución / Commit | Fecha Re-Test | Dictamen QA |
|---|---|:---:|---|:---:|:---:|---|:---:|---|
| `BUG-H33-WEB-07` | **Manual de usuario HU-33 sin capturas de pantalla (`GEMINI.md` §7), referencias desactualizadas y ocultamiento inicial de recursos sin `misionId`:** En la auditoría inicial el manual no incluía capturas en `docs/manuals/assets/H33-asignar-recursos-prevencion/`, documentaba un bloque eliminado de UI y `DetalleEventoPrevencionClient.tsx` omitía recursos con `misionId = null`. | Media | `docs/manuals/H33-asignar-recursos-prevencion.md`<br>`docs/manuals/assets/H33-asignar-recursos-prevencion/`<br>`src/components/prevencion/DetalleEventoPrevencionClient.tsx` | 30/11/2026 12:52 | `ABIERTO` | Pendiente (Rechazado en Code Review) | (Pendiente) | 🔴 **PARCIALMENTE SUBSANADO — SIGUE ABIERTO:** Se restauró `recursosSinMision` (`data-testid="recursos-sin-mision-block"`) con prueba #14 y se actualizó el texto de §3 y §6 del manual, pero `docs/manuals/assets/H33-asignar-recursos-prevencion/` continúa vacío (solo `.gitkeep`, `0` archivos `.png`) sin capturas enlazadas en el manual. |
| `BUG-H33-WEB-08` | **Regresión post-merge en estilo CSS del estado `EN_EJECUCION`, referencias `EN_CURSO` en manual y componentes UI sin `<Chip>`/`<Button>`:** Tras el merge con `develop` que estandarizó `EstadoEventoPrevencion` a `EN_EJECUCION`, `DetalleEventoPrevencion.module.css` (L122) conserva `.estadoEN_CURSO` en vez de `.estadoEN_EJECUCION` (dejando `styles['estadoEN_EJECUCION']` como `undefined` en `DetalleEventoPrevencionClient.tsx` L501), `H33-asignar-recursos-prevencion.md` (L23, L57) aún menciona `EN_CURSO`, y los badges/botón de `DetalleEventoPrevencionClient.tsx` (L497-L508, L765) y `EventoPrevencionDrawer.tsx` (L159-L173) no utilizan `<Chip>` (`obtenerVarianteChipEstadoPrevencion`, `obtenerVarianteChipPrioridad`) ni `<Button>` conforme a `GEMINI.md` §3. | Alta | `src/components/prevencion/DetalleEventoPrevencion.module.css` (L122)<br>`src/components/prevencion/DetalleEventoPrevencionClient.tsx` (L497-L508, L765)<br>`src/components/mando/prevencion/EventoPrevencionDrawer.tsx` (L159-L173)<br>`docs/manuals/H33-asignar-recursos-prevencion.md` (L23, L57) | 01/12/2026 15:02 | `ABIERTO` | Pendiente (Rechazado en Code Review) | (Pendiente) | 🔴 **BLOQUEANTE:** Renombrar/migrar badges de estado y prioridad en `DetalleEventoPrevencionClient.tsx` y `EventoPrevencionDrawer.tsx` a `<Chip>` con `obtenerVarianteChipEstadoPrevencion` / `obtenerVarianteChipPrioridad`, corregir `.estadoEN_EJECUCION` en CSS, usar `<Button>` en botón eliminar fila y reemplazar `EN_CURSO` por `EN_EJECUCION` en el manual. |
| `BUG-H33-API-01` | **Desalineación contractual de estado `EN_CURSO` vs `EN_EJECUCION` en `sgrai-api` tras merge con `develop`:** Al despachar una misión preventiva sobre un evento `PLANIFICADA`, `sgrai-api` (`src/modules/eventos-atp/evento-prevencion.repository.ts` L329 y `evento-prevencion.service.ts` L839) persiste en BD `evento_prevencion.estado = "EN_CURSO"` y retorna `"EN_CURSO"`, contradiciendo `EstadoEventoPrevencionSchema` (`"PLANIFICADA" \| "EN_EJECUCION" \| "COMPLETADA" \| "CANCELADA"`) y rompiendo el filtrado `?estado=EN_EJECUCION` y renderizado en `sgrai-web`. | Alta | `sgrai-api/src/modules/eventos-atp/evento-prevencion.repository.ts` (L329)<br>`sgrai-api/src/modules/eventos-atp/evento-prevencion.service.ts` (L839) | 01/12/2026 15:02 | `ABIERTO` | Pendiente (Rechazado en Code Review) | (Pendiente) | 🔴 **BLOQUEANTE (INTEGRACIÓN):** Actualizar `actualizarEstadoEventoPrevencionEnCurso` y `asignarRecursosPrevencionService` en `sgrai-api` para persistir y emitir `"EN_EJECUCION"` conforme a `EstadoEventoPrevencionSchema` y la migración `046`. |
| `BUG-H33-WEB-01` | **Edición manual y corrupción de contrato OpenAPI en `api-generated.d.ts`:** Reemplazo manual de `patrullaId: string` por `patrullaId?: string \| null` en `POST /api/eventos-atp/prevencion/{id}/recursos` y endpoints adicionales. | Crítica | `src/types/api-generated.d.ts` (L7539)<br>`src/types/evento-prevencion.ts` | 30/11/2026 12:45 | `CORREGIDO` | fix(prevencion,mando): resolver observaciones QA de OpenAPI, socket refcount, fail-closed y validacion 3.6 (HU-33) | 01/12/2026 15:06 | 🟢 **CERRADO / VERIFICADO:** `api-generated.d.ts` regenerado desde OpenAPI de `sgrai-api` con `patrullaId: string` obligatorio (L7539); `npx next typegen && npx tsc --noEmit` y `npm run build` pasan con `0` errores. |
| `BUG-H33-WEB-02` | **Bloqueo fatal de la vista de detalle ante fallo o `403 Forbidden` de `getRecursos`:** `inicializar()` ejecutaba `obtenerEventoPrevencion`, `patrullasService.listar` y `getRecursos` en un único `Promise.all` sin aislamiento. | Alta | `src/components/prevencion/DetalleEventoPrevencionClient.tsx` (L125-L204) | 30/11/2026 12:46 | `CORREGIDO` | fix(prevencion,mando): resolver observaciones QA de OpenAPI, socket refcount, fail-closed y validacion 3.6 (HU-33) | 01/12/2026 15:06 | 🟢 **CERRADO / VERIFICADO:** `obtenerEventoPrevencion(id)` aislado; catálogos cargados con `Promise.allSettled` y omitidos si `!puedeAsignar` o evento cerrado; test #13 aprobado. |
| `BUG-H33-WEB-03` | **Evicción de salas WebSocket compartidas en socket singleton al desmontar `usePrevencionSocket`:** El cleanup emitía `salir`/`leave` directo para salas globales `'encargado'`, `'sala:encargados'` y `'mapa'`, y `setConectado(true)` se invocaba síncronamente en `useEffect`. | Alta | `src/hooks/usePrevencionSocket.ts`<br>`src/lib/socket/client.ts` | 30/11/2026 12:47 | `CORREGIDO` | fix(prevencion,mando): resolver observaciones QA de OpenAPI, socket refcount, fail-closed y validacion 3.6 (HU-33) | 01/12/2026 15:06 | 🟢 **CERRADO / VERIFICADO:** `roomRefCounts` (`retainSocketRooms` / `releaseSocketRooms`) evita salir de salas activas mientras queden consumidores y `setConectado(true)` se difiere con `queueMicrotask`; `usePrevencionSocket.test.ts` (6/6) y `client.test.ts` (5/5) aprobados. |
| `BUG-H33-WEB-04` | **Bypass de política Fail-Closed en `usePuedeAsignarMision` y `EventosPrevencionView`:** `usePuedeAsignarMision` caía a `SimulatedSessionContext` cuando `auth.estaAutenticado === false`, y `EventosPrevencionView` hacía `OR` con `hasPermission \|\| esAdmin`. | Alta | `src/hooks/usePuedeAsignarMision.ts`<br>`src/components/mando/prevencion/EventosPrevencionView.tsx` (L57-L58) | 30/11/2026 12:48 | `CORREGIDO` | fix(prevencion,mando): resolver observaciones QA de OpenAPI, socket refcount, fail-closed y validacion 3.6 (HU-33) | 01/12/2026 15:06 | 🟢 **CERRADO / VERIFICADO:** `usePuedeAsignarMision` retorna `false` si `auth` existe con `cargando \|\| !estaAutenticado`, y `EventosPrevencionView` usa `Boolean(isMounted && puedeAsignarHook)`; tests de regresión aprobados en ambos módulos. |
| `BUG-H33-WEB-05` | **Validación §3.6 incompleta en cliente para individuales con `cantidadEnUso >= 1` y recursos a granel en `EN_MANTENCION` / `NO_DISPONIBLE`.** | Media | `src/components/common/BuscadorRecursosSelect.tsx`<br>`src/components/prevencion/DetalleEventoPrevencionClient.tsx` (L327-L361) | 30/11/2026 12:49 | `CORREGIDO` | fix(prevencion,mando): resolver observaciones QA de OpenAPI, socket refcount, fail-closed y validacion 3.6 (HU-33) | 01/12/2026 15:06 | 🟢 **CERRADO / VERIFICADO:** `esRecursoDeshabilitado` y `calcularValidacionFormulario` bloquean `EN_MANTENCION`/`NO_DISPONIBLE` para todo tipo de recurso y validan `cantidadEnUso >= 1` y `stock <= 0` en individuales; `BuscadorRecursosSelect.test.tsx` (10/10) aprobado. |
| `BUG-H33-WEB-06` | **Clasificación incompleta de HTTP 409 ante evento desactivado y pérdida del mensaje detallado del servidor.** | Media | `src/services/prevencionService.ts` (L727-L734)<br>`src/components/prevencion/DetalleEventoPrevencionClient.tsx` (L405-L431) | 30/11/2026 12:50 | `CORREGIDO` | fix(prevencion,mando): resolver observaciones QA de OpenAPI, socket refcount, fail-closed y validacion 3.6 (HU-33) | 01/12/2026 15:06 | 🟢 **CERRADO / VERIFICADO:** `prevencionService` detecta `'desactivad'` como `EVENTO_CERRADO` y la UI preserva `${err.message}` en `InlineNotice` y toast; `prevencionService.test.ts` (21/21) y test #14 aprobados. |

---

## 3. Matriz Consolidada de Casos de Prueba (13 Columnas Institucionales)

| ID Caso | Título del Caso de Prueba | Tipo de Prueba | Nivel | Prioridad | Precondición | Datos de Prueba (Payload / Headers / Query) | Resultado Esperado | Resultado Obtenido | Estado | Fecha / Hora Ejecución | Fecha / Hora Re-Test | Solución / Commit |
|---|---|---|---|---|---|---|---|---|:---:|:---:|:---:|---|
| `BUG-H33-WEB-07` | Conformidad de manual de usuario HU-33 con capturas de pantalla (`GEMINI.md` §7) y visibilidad de recursos sin `misionId` | Estándares / Doc / UI | Repositorio / UI | Media | Manual `H33-asignar-recursos-prevencion.md` y evento con `recursosAsignados` donde `misionId = null` | Inspección de `docs/manuals/assets/H33-asignar-recursos-prevencion/` y renderizado de `DetalleEventoPrevencionClient` con `misionId: null` | Manual contiene capturas en `assets/` enlazadas en pasos numerados, texto alineado con UI, y recursos con `misionId = null` se exhiben en el historial | En Re-Test (01/12/2026): UI exhibe `recursosSinMision` (test #14) y manual actualizó §3/§6, pero `assets/H33-asignar-recursos-prevencion/` sigue vacío (`0` capturas PNG) y el manual no enlaza imágenes | **ABIERTO** | 30/11/2026 12:52 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H33-WEB-08` | Alineación visual/CSS de estado `EN_EJECUCION` y conformidad con `<Chip>` / `<Button>` (`GEMINI.md` §3) tras merge con `develop` | Regresión UI / Estándares | UI / CSS / Docs | Alta | Rama sincronizada con `develop` (`EstadoEventoPrevencion` con `EN_EJECUCION`) | Inspección de `DetalleEventoPrevencion.module.css` L122, `DetalleEventoPrevencionClient.tsx` L497-L508/L765, `EventoPrevencionDrawer.tsx` L159-L173 y manual HU-33 L23/L57 | Badge de estado aplica clase/variante `EN_EJECUCION` mediante `<Chip>`, botón eliminar usa `<Button>` y manual documenta `EN_EJECUCION` | CSS conserva `.estadoEN_CURSO` provocando clase `undefined` para `EN_EJECUCION`; badges/botón sin `<Chip>`/`<Button>` y manual mantiene `EN_CURSO` | **ABIERTO** | 01/12/2026 15:02 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H33-API-01` | Consistencia contractual de estado `EN_EJECUCION` en `sgrai-api` tras asignar recursos a evento `PLANIFICADA` | Contrato API / E2E | Backend / Integración | Alta | Evento en estado `PLANIFICADA` al recibir `POST /api/eventos-atp/prevencion/{id}/recursos` | Inspección de `evento-prevencion.repository.ts` L329, `evento-prevencion.service.ts` L839 y `EstadoEventoPrevencionSchema` | Endpoint transiciona `evento_prevencion.estado` en BD y respuesta JSON a `EN_EJECUCION`, compatible con filtros `sgrai-web` | `sgrai-api` persiste y retorna `"EN_CURSO"` incumpliendo `EstadoEventoPrevencionSchema` (`EN_EJECUCION`) y rompiendo el filtrado en `sgrai-web` | **ABIERTO** | 01/12/2026 15:02 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H33-WEB-01` | Integridad de contrato OpenAPI autogenerado en `api-generated.d.ts` (`patrullaId` obligatorio en POST recursos) | Contrato API / Tipado | CI / Schema | Crítica | Archivo `src/types/api-generated.d.ts` sincronizado con OpenAPI oficial de `sgrai-api` | `grep -n -A 40 '"/api/eventos-atp/prevencion/{id}/recursos":' src/types/api-generated.d.ts` | `patrullaId: string` obligatorio en `/api/eventos-atp/prevencion/{id}/recursos`, sin ediciones manuales en el archivo generado | Regenerado desde OpenAPI de `sgrai-api`: línea 7539 define `patrullaId: string;` obligatorio y `tsc` compila con `0` errores | **CORREGIDO** | 30/11/2026 12:45 | 01/12/2026 15:06 | fix(prevencion,mando): resolver observaciones QA de OpenAPI, socket refcount, fail-closed y validacion 3.6 (HU-33) |
| `BUG-H33-WEB-02` | Acceso en modo lectura a ficha de prevención sin permiso `recursos:leer` o ante fallo de `/api/recursos` | Robustez / RBAC | UI / Integración | Alta | Usuario autenticado con permiso `prevencion:eventos:leer` o `misiones:leer`, sin `recursos:leer` | Navegar a `/eventos-atp/prevencion/{id}`; `GET /api/eventos-atp/prevencion/{id}` retorna 200 y `GET /api/recursos` retorna 403 | Ficha de prevención, mapa PostGIS e historial se renderizan normalmente; sin consultas de catálogos si `!puedeAsignar` o evento cerrado | `obtenerEventoPrevencion` aislado, catálogos protegidos con `Promise.allSettled` y omitidos si `!puedeAsignar`; test #13 aprobado | **CORREGIDO** | 30/11/2026 12:46 | 01/12/2026 15:06 | fix(prevencion,mando): resolver observaciones QA de OpenAPI, socket refcount, fail-closed y validacion 3.6 (HU-33) |
| `BUG-H33-WEB-03` | Preservación de salas WebSocket globales (`encargado`, `sala:encargados`, `mapa`) al desmontar `usePrevencionSocket` | Tiempo Real / Socket | Hook / Integración | Alta | `KanbanBoard` montado en Centro de Mando compartiendo socket singleton `getSocket()` | Abrir pestaña `?tab=prevencion` (`EventosPrevencionView`) y volver a pestaña `Tablero Kanban` o `Mapa Operativo` | Listeners del componente desmontado se remueven con `socket.off` sin expulsar al socket singleton mientras exista otro consumidor | `roomRefCounts` en `client.ts` retiene/libera salas por contador y difiere `setConectado(true)` con `queueMicrotask`; tests socket (6/6 y 5/5) aprobados | **CORREGIDO** | 30/11/2026 12:47 | 01/12/2026 15:06 | fix(prevencion,mando): resolver observaciones QA de OpenAPI, socket refcount, fail-closed y validacion 3.6 (HU-33) |
| `BUG-H33-WEB-04` | Cumplimiento estricto de política Fail-Closed en `usePuedeAsignarMision` y `EventosPrevencionView` | Seguridad / RBAC | Hook / UI | Alta | `AuthProvider` y `SimulatedSessionProvider` montados en `src/app/layout.tsx` | Escenario A: `AuthContext` presente con `cargando: false`, `estaAutenticado: false`; Escenario B: `AuthContext` con `cargando: true` en `EventosPrevencionView` | Ambos escenarios retornan `false` y ocultan botones/formulario de asignación táctica (`misiones:asignar`) | `usePuedeAsignarMision` retorna `false` si `auth.cargando \|\| !auth.estaAutenticado` y `EventosPrevencionView` delega exclusivamente en `puedeAsignarHook` | **CORREGIDO** | 30/11/2026 12:48 | 01/12/2026 15:06 | fix(prevencion,mando): resolver observaciones QA de OpenAPI, socket refcount, fail-closed y validacion 3.6 (HU-33) |
| `BUG-H33-WEB-05` | Validación completa §3.6 en `BuscadorRecursosSelect` y formulario para activos ocupados y granel en mantención | Regla de Negocio §3.6 | UI / Validación | Media | Inventario contiene activo individual con `estado: DISPONIBLE` y `cantidadEnUso: 1`, y recurso granel con `estado: EN_MANTENCION` | Selección de ambos recursos en `BuscadorRecursosSelect` y validación en `calcularValidacionFormulario` | Ambos ítems aparecen inhabilitados en el desplegable y bloqueados antes de enviar al servidor | `esRecursoDeshabilitado` y `calcularValidacionFormulario` bloquean `EN_MANTENCION`/`NO_DISPONIBLE` en granel e individuales y `cantidadEnUso >= 1` en individuales | **CORREGIDO** | 30/11/2026 12:49 | 01/12/2026 15:06 | fix(prevencion,mando): resolver observaciones QA de OpenAPI, socket refcount, fail-closed y validacion 3.6 (HU-33) |
| `BUG-H33-WEB-06` | Clasificación de conflicto HTTP 409 para evento desactivado y despliegue del detalle de stock/recurso del backend | Manejo de Errores | DAL / UI | Media | Evento con `activo: false` o despacho multi-recurso con quiebre de stock concurrente | Respuesta HTTP 409: `"...se encuentra desactivado del sistema."` y `"Stock insuficiente para 'Sacos de Arena 25kg'. Disponible: 3."` | Clasifica evento desactivado como `EVENTO_CERRADO` recargando el detalle; banner muestra el mensaje específico con nombre de recurso y stock | `prevencionService` clasifica `desactivad` como `EVENTO_CERRADO` y `DetalleEventoPrevencionClient` exhibe `err.message` en banner y toast | **CORREGIDO** | 30/11/2026 12:50 | 01/12/2026 15:06 | fix(prevencion,mando): resolver observaciones QA de OpenAPI, socket refcount, fail-closed y validacion 3.6 (HU-33) |
| `CP-H33-WEB-01` | Renderizado de vista de detalle del evento preventivo, punto crítico PostGIS, mapa `readOnly` e historial (CA-1) | Funcional / UI | UI / Integración | Crítica | Evento `PREV-2026-0001` en estado `PLANIFICADA` con punto crítico `PC-VAL-001` | Navegar a `/eventos-atp/prevencion/prev-1234` con usuario Encargado | Despliega código, prioridad, estado, punto crítico, metadatos WGS84, mapa Leaflet `readOnly`, sección de asignación e historial | Ficha consolidada renderizada completamente con todos los bloques y controles operativos | **APROBADO** | 30/11/2026 12:53 | 01/12/2026 15:06 | feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33) |
| `CP-H33-WEB-02` | Visualización de evento preventivo con coordenadas libres sin incidente ni punto crítico previo (Regla §3.4) | Regla de Negocio §3.4 | UI / Integración | Alta | Evento preventivo creado con `puntoCritico: null` y sin incidente asociado | `GET /api/eventos-atp/prevencion/{id}` retorna `puntoCritico: null` | Muestra bloque informativo "Evento con coordenadas libres" y permite asignar patrulla y recursos sin exigir incidente | Aviso institucional desplegado correctamente y formulario de asignación completamente habilitado | **APROBADO** | 30/11/2026 12:53 | 01/12/2026 15:06 | feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33) |
| `CP-H33-WEB-03` | Filtrado exclusivo y deduplicado de patrullas verificadoras en estado `DISPONIBLE` (CA-2) | Regla de Negocio | UI / Select | Crítica | Catálogo contiene patrullas en estados `DISPONIBLE` y `EN_PREVENCION` | `patrullasService.listar({ estado: 'DISPONIBLE', limit: 100 })` con respuesta mixta | Selector lista únicamente patrullas en estado `DISPONIBLE` sin duplicados; excluye patrullas ocupadas | `Patrulla Centro-Sur (DISPONIBLE)` listada y `Patrulla Costa-1 (EN_PREVENCION)` excluida del `<Select>` | **APROBADO** | 30/11/2026 12:53 | 01/12/2026 15:06 | feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33) |
| `CP-H33-WEB-04` | Asignación exitosa de patrulla e insumos con transición a `EN_PREVENCION` y creación de misión `PREVENCION` (CA-2, CA-5) | Flujo Funcional E2E | UI / DAL | Crítica | Evento `PLANIFICADA`, patrulla `DISPONIBLE` y stock suficiente (`40` sacos) | `POST /api/eventos-atp/prevencion/prev-1234/recursos` `{ patrullaId: "pat-disponible-1", recursos: [{ recursoId: "rec-sacos", cantidad: 10 }] }` | HTTP 200; toast verde con código `MIS-2026-0099` y transición a `En prevención`; limpia formulario y recarga ficha, patrullas e inventario | Invocación exacta a `asignarRecursosPrevencion`, toast de éxito mostrado, formulario reiniciado y 3 consultas refrescadas | **APROBADO** | 30/11/2026 12:53 | 01/12/2026 15:06 | feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33) |
| `CP-H33-WEB-05` | Búsqueda reactiva en `BuscadorRecursosSelect` y selección de insumos a granel con cálculo de stock visible (CA-3) | Funcional / UX | UI / Componente | Alta | Inventario con "Sacos de Arena 25kg" (`cantidadInventario: 50`, `cantidadEnUso: 10`) | Escribir `"Sacos"` en `BuscadorRecursosSelect` y seleccionar el ítem | Filtra en vivo por nombre/estado, muestra badge `"40 disponibles"` y habilita input numérico con `min=1` | Filtrado instantáneo, badge `"40 disponibles"` visible e input de cantidad habilitado | **APROBADO** | 30/11/2026 12:53 | 01/12/2026 15:06 | feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33) |
| `CP-H33-WEB-06` | Bloqueo de cantidad fija en `1` unidad para activos individuales serializados (CA-4 / Regla §3.6) | Regla de Negocio §3.6 | UI / Form | Crítica | Inventario incluye `"Motobomba de Achique 3\""` con `esIndividual: true`, `estado: DISPONIBLE` | Seleccionar activo individual en `BuscadorRecursosSelect` | Muestra badge `"1 Activo"`, fija cantidad en `1` y deshabilita el campo numérico (`disabled`) | Input `spinbutton` fijado en valor `1`, deshabilitado y etiqueta `"1 Activo"` desplegada | **APROBADO** | 30/11/2026 12:53 | 01/12/2026 15:06 | feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33) |
| `CP-H33-WEB-07` | Inhabilitación de activos individuales en estado `EN_MANTENCION`, `ASIGNADO` o `NO_DISPONIBLE` (CA-4 / Regla §3.6) | Regla de Negocio §3.6 | UI / Componente | Crítica | Inventario incluye `"Generador Diésel Taller"` con `esIndividual: true`, `estado: EN_MANTENCION` | Abrir desplegable de `BuscadorRecursosSelect` e intentar hacer clic en el activo en mantención | Opción marcada como deshabilitada con etiqueta roja `"En Mantención"`; clic no invoca `onChange` | Opción bloqueada visual y funcionalmente; `onChange` no es disparado | **APROBADO** | 30/11/2026 12:53 | 01/12/2026 15:06 | feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33) |
| `CP-H33-WEB-08` | Validación cliente de sobre-stock en insumos a granel (`cantidad > cantidadInventario - cantidadEnUso`) (CA-4) | Validación / Negocio | UI / Form | Alta | Insumo a granel con stock efectivo de `40` unidades | Ingresar `55` en el campo de cantidad | Muestra error `"Supera el stock disponible en bodega (máx. 40)"` y deshabilita botón de confirmación | Mensaje de exceso de stock visible y botón `"Confirmar y Despachar Misión Preventiva"` deshabilitado | **APROBADO** | 30/11/2026 12:53 | 01/12/2026 15:06 | feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33) |
| `CP-H33-WEB-09` | Gestión dinámica de grilla de insumos: agregar fila, eliminar fila y bloqueo de recursos duplicados (CA-3) | Funcional / UX | UI / Form | Media | Formulario con fila inicial de insumo | Clic en `"Agregar Otro Insumo"`, seleccionar `"Sacos de Arena 25kg"` en ambas filas y luego eliminar fila 2 | Bloquea envío con alerta `"No puedes agregar el mismo insumo más de una vez en el despacho"`; eliminar fila restablece validez | Validación anti-duplicados activa y eliminación de fila restaura tabla a 1 fila válida | **APROBADO** | 30/11/2026 12:53 | 01/12/2026 15:06 | feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33) |
| `CP-H33-WEB-10` | Captura y despliegue de conflictos concurrentes `409 Conflict` (`STOCK_INSUFICIENTE`, `PATRULLA_OCUPADA`, `ACTIVO_NO_DISPONIBLE`, `EVENTO_CERRADO`) (CA-4) | Concurrencia / DAL | Service / UI | Crítica | Respuesta API `409 Conflict` simulada en `prevencionService` y `DetalleEventoPrevencionClient` | Mensajes 409 de stock, patrulla ocupada, activo en mantención y evento `COMPLETADA` / desactivado | `prevencionService` tipa `tipoConflicto`, UI despliega `InlineNotice` de error con `err.message` y refresca catálogos operativos | Los 4 códigos de conflicto mapeados en `PrevencionServiceError`, banners mostrados con detalle exacto y catálogos refrescados | **APROBADO** | 30/11/2026 12:53 | 01/12/2026 15:06 | fix(prevencion,mando): resolver observaciones QA de OpenAPI, socket refcount, fail-closed y validacion 3.6 (HU-33) |
| `CP-H33-WEB-11` | Escucha y filtrado por `eventoId` de eventos WebSocket `prevencion:actualizada`, `recurso:actualizado` y `patrulla:actualizada` (CA-6) | Tiempo Real / Socket | Hook / UI | Alta | Vista `/eventos-atp/prevencion/prev-1234` montada con `usePrevencionSocket` | Emitir `prevencion:actualizada` (otro ID y luego `prev-1234`), `recurso:actualizado` y `patrulla:actualizada` | Ignora eventos de otros IDs; recarga ficha y catálogos al recibir eventos del ID objetivo (con debounce 300ms en recursos) | Eventos de otro ID filtrados; eventos coincidentes refrescan detalle, patrullas e inventario en vivo | **APROBADO** | 30/11/2026 12:53 | 01/12/2026 15:06 | feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33) |
| `CP-H33-WEB-12` | Restricción RBAC en UI: ocultamiento del formulario de asignación sin permiso `misiones:asignar` (CA-7) | Seguridad / RBAC | UI / Permisos | Crítica | Usuario autenticado con permiso de lectura pero `usePuedeAsignarMision() === false` | Renderizado de `DetalleEventoPrevencionClient` con `mockPuedeAsignar = false` | Oculta el formulario de despacho, no dispara consultas de catálogos y muestra aviso institucional exigiendo permiso `misiones:asignar` | Botón de despacho ausente del DOM, sin consultas innecesarias y `InlineNotice` de advertencia RBAC desplegado | **APROBADO** | 30/11/2026 12:53 | 01/12/2026 15:06 | fix(prevencion,mando): resolver observaciones QA de OpenAPI, socket refcount, fail-closed y validacion 3.6 (HU-33) |
| `CP-H33-WEB-13` | Manejo de respuesta `403 Forbidden` en DAL y UI ante revocación concurrente de `misiones:asignar` (CA-7) | Seguridad / DAL | Service / UI | Crítica | Submit hacia `POST /api/eventos-atp/prevencion/{id}/recursos` rechazado con HTTP 403 | `apiClient.POST` retorna `{ response: { status: 403 } }` | `PrevencionServiceError` con `statusCode: 403` y mensaje explícito de permiso `misiones:asignar` en UI y toast | Error 403 capturado y desplegado claramente al operador sin cerrar ni corromper la vista | **APROBADO** | 30/11/2026 12:53 | 01/12/2026 15:06 | feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33) |
| `CP-H33-WEB-14` | Bloqueo del formulario de asignación cuando el evento preventivo está `COMPLETADA` o `CANCELADA` | Regla de Negocio | UI / Estado | Alta | Evento en estado final `COMPLETADA` o `CANCELADA` | `GET /api/eventos-atp/prevencion/{id}` retorna `estado: 'COMPLETADA'` | Oculta formulario y muestra aviso informativo indicando que no es posible asignar a una operación cerrada | Formulario bloqueado y `InlineNotice` informativo con estado humanizado ("Completada") visible | **APROBADO** | 30/11/2026 12:53 | 01/12/2026 15:06 | fix(prevencion,mando): unificar asignacion de recursos por mision, humanizar enums y retirar citas de reglas |
| `CP-H33-WEB-15` | Protección perimetral en `src/proxy.ts` e interceptor `apiClient` para rutas `/eventos-atp/*` | Seguridad / Routing | Middleware / DAL | Alta | Acceso a `/eventos-atp/prevencion/{id}` sin cookie o con rol de terreno (`PATRULLA_VERIFICADORA`) | `src/__tests__/proxy.test.ts` (6 pruebas) y revisión de `RUTAS_PROTEGIDAS` en `src/lib/api/client.ts` | Sin token redirige a `/login?returnUrl=...`; rol de terreno redirige a `/terreno`; 401 dispara `handleUnauthorizedSession` | Las 6 pruebas de `proxy.test.ts` aprobadas y `/eventos-atp` incluido en `RUTAS_PROTEGIDAS` | **APROBADO** | 30/11/2026 12:53 | 01/12/2026 15:06 | feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33) |
| `CP-H33-WEB-16` | Puntos de acceso integrados desde Tabla de Prevención, Drawer Lateral y Mapa Operativo hacia `/eventos-atp/prevencion/[id]` | Integración / Navegación | UI / Mando | Media | Encargado en `/gestion/centro-incidentes?tab=prevencion` y en Mapa Operativo | `EventosPrevencionTabla.test.tsx` (6), `EventoPrevencionDrawer.test.tsx` (9), `MapaOperativoMandoInner.tsx` (con `encodeURIComponent`) | Botón "Asignar" en tabla, CTA "Asignar Patrulla y Recursos" en Drawer y enlace seguro en popup de mapa apuntan a `/eventos-atp/prevencion/{id}` | Los 3 puntos de entrada enlazados con `encodeURIComponent(prev.id)` en mapa y deshabilitados para eventos cerrados en tabla/drawer | **APROBADO** | 30/11/2026 12:53 | 01/12/2026 15:06 | fix(prevencion,mando): resolver observaciones QA de OpenAPI, socket refcount, fail-closed y validacion 3.6 (HU-33) |
| `CP-H33-WEB-17` | Manejo de errores HTTP `400 Bad Request` (validación por campo), `401 Unauthorized` y `404 Not Found` en DAL | Robustez / DAL | Service | Alta | Invocaciones a `obtenerEventoPrevencion` y `asignarRecursosPrevencion` con errores 400/401/404 | `src/services/__tests__/prevencionService.test.ts` (21 pruebas) | Mapeo correcto de `fieldErrors` en 400, mensaje de sesión expirada en 401 y recurso/evento inexistente en 404 | 21/21 pruebas de `prevencionService.test.ts` aprobadas | **APROBADO** | 30/11/2026 12:53 | 01/12/2026 15:06 | test(prevencion): agregar pruebas unitarias e integracion para HU-33 |
| `CP-H33-WEB-18` | Humanización de enums operativos y estados de misión/patrulla en historial (`EN_PREVENCION` → `En prevención`, `PREVENCION` → `Prevención`) | UX / Presentación | UI / Utils | Media | Historial con misión `tipoMision: 'PREVENCION'` y patrulla `estado: 'EN_PREVENCION'` | `DetalleEventoPrevencionClient.tsx` y `src/lib/utils/estadoUtils.ts` | Etiquetas legibles en español sin códigos técnicos crudos con guiones bajos | Badges y textos renderizan `"Prevención"`, `"Despachada"` y `"Patrulla Verificadora Alfa (En prevención)"` | **APROBADO** | 30/11/2026 12:53 | 01/12/2026 15:06 | fix(prevencion,mando): unificar asignacion de recursos por mision, humanizar enums y retirar citas de reglas |
| `CP-H33-WEB-19` | Verificación de análisis estático (`npm run lint`), compilación TypeScript (`npx tsc --noEmit`) y build Next.js (`npm run build`) | Calidad / CI | Build / CI | Crítica | Rama `feature/h33-asignar-recursos-prevencion` actualizada con `develop` y dependencias instaladas | `npm run lint`, `npx next typegen && npx tsc --noEmit`, `npm run build` | 0 errores en ESLint, 0 errores en TypeScript y build de producción limpio con ruta `/eventos-atp/prevencion/[id]` | Los 3 comandos finalizan con código de salida `0` (49 rutas estáticas + rutas dinámicas de prevención y recuperación) | **APROBADO** | 30/11/2026 12:58 | 01/12/2026 15:06 | fix(prevencion,mando): resolver observaciones QA de OpenAPI, socket refcount, fail-closed y validacion 3.6 (HU-33) |
| `CP-H33-WEB-20` | Ejecución integral de suites Vitest dedicadas a HU-33 y regresión global del proyecto + diagrama de secuencia | Regresión / Calidad | Unit / Integración | Crítica | Suite de pruebas Vitest v3.2.7 del repositorio `sgrai-web` | `npm test` (global) y suites dedicadas HU-33 + revisión de `docs/diagrams/src/H33-secuencia.puml` | 100% de pruebas automatizadas aprobadas sin regresiones, sin warnings `act(...)` y diagrama PlantUML documentado | 161/161 archivos (1201/1201 tests) globales y 11/11 suites HU-33 (92/92 tests) aprobados sin warnings; `H33-secuencia.puml` presente | **APROBADO** | 30/11/2026 12:53 | 01/12/2026 15:06 | test(prevencion): alinear manual H33 y agregar pruebas de regresion QA |

---

## 4. Bloque TSV para Google Sheets

```tsv
ID Caso	Título del Caso de Prueba	Tipo de Prueba	Nivel	Prioridad	Precondición	Datos de Prueba (Payload / Headers / Query)	Resultado Esperado	Resultado Obtenido	Estado	Fecha / Hora Ejecución	Fecha / Hora Re-Test	Solución / Commit
BUG-H33-WEB-07	Conformidad de manual de usuario HU-33 con capturas de pantalla (GEMINI.md §7) y visibilidad de recursos sin misionId	Estándares / Doc / UI	Repositorio / UI	Media	Manual H33-asignar-recursos-prevencion.md y evento con recursosAsignados donde misionId = null	Inspección de docs/manuals/assets/H33-asignar-recursos-prevencion/ y renderizado de DetalleEventoPrevencionClient con misionId: null	Manual contiene capturas en assets/ enlazadas en pasos numerados, texto alineado con UI, y recursos con misionId = null se exhiben en el historial	En Re-Test (01/12/2026): UI exhibe recursosSinMision (test #14) y manual actualizó §3/§6, pero assets/H33-asignar-recursos-prevencion/ sigue vacío (0 capturas PNG) y el manual no enlaza imágenes	ABIERTO	30/11/2026 12:52	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H33-WEB-08	Alineación visual/CSS de estado EN_EJECUCION y conformidad con Chip / Button (GEMINI.md §3) tras merge con develop	Regresión UI / Estándares	UI / CSS / Docs	Alta	Rama sincronizada con develop (EstadoEventoPrevencion con EN_EJECUCION)	Inspección de DetalleEventoPrevencion.module.css L122, DetalleEventoPrevencionClient.tsx L497-L508/L765, EventoPrevencionDrawer.tsx L159-L173 y manual HU-33 L23/L57	Badge de estado aplica clase/variante EN_EJECUCION mediante Chip, botón eliminar usa Button y manual documenta EN_EJECUCION	CSS conserva .estadoEN_CURSO provocando clase undefined para EN_EJECUCION; badges/botón sin Chip/Button y manual mantiene EN_CURSO	ABIERTO	01/12/2026 15:02	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H33-API-01	Consistencia contractual de estado EN_EJECUCION en sgrai-api tras asignar recursos a evento PLANIFICADA	Contrato API / E2E	Backend / Integración	Alta	Evento en estado PLANIFICADA al recibir POST /api/eventos-atp/prevencion/{id}/recursos	Inspección de evento-prevencion.repository.ts L329, evento-prevencion.service.ts L839 y EstadoEventoPrevencionSchema	Endpoint transiciona evento_prevencion.estado en BD y respuesta JSON a EN_EJECUCION, compatible con filtros sgrai-web	sgrai-api persiste y retorna "EN_CURSO" incumpliendo EstadoEventoPrevencionSchema (EN_EJECUCION) y rompiendo el filtrado en sgrai-web	ABIERTO	01/12/2026 15:02	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H33-WEB-01	Integridad de contrato OpenAPI autogenerado en api-generated.d.ts (patrullaId obligatorio en POST recursos)	Contrato API / Tipado	CI / Schema	Crítica	Archivo src/types/api-generated.d.ts sincronizado con OpenAPI oficial de sgrai-api	grep -n -A 40 '"/api/eventos-atp/prevencion/{id}/recursos":' src/types/api-generated.d.ts	patrullaId: string obligatorio en /api/eventos-atp/prevencion/{id}/recursos, sin ediciones manuales en el archivo generado	Regenerado desde OpenAPI de sgrai-api: línea 7539 define patrullaId: string; obligatorio y tsc compila con 0 errores	CORREGIDO	30/11/2026 12:45	01/12/2026 15:06	fix(prevencion,mando): resolver observaciones QA de OpenAPI, socket refcount, fail-closed y validacion 3.6 (HU-33)
BUG-H33-WEB-02	Acceso en modo lectura a ficha de prevención sin permiso recursos:leer o ante fallo de /api/recursos	Robustez / RBAC	UI / Integración	Alta	Usuario autenticado con permiso prevencion:eventos:leer o misiones:leer, sin recursos:leer	Navegar a /eventos-atp/prevencion/{id}; GET /api/eventos-atp/prevencion/{id} retorna 200 y GET /api/recursos retorna 403	Ficha de prevención, mapa PostGIS e historial se renderizan normalmente; sin consultas de catálogos si !puedeAsignar o evento cerrado	obtenerEventoPrevencion aislado, catálogos protegidos con Promise.allSettled y omitidos si !puedeAsignar; test #13 aprobado	CORREGIDO	30/11/2026 12:46	01/12/2026 15:06	fix(prevencion,mando): resolver observaciones QA de OpenAPI, socket refcount, fail-closed y validacion 3.6 (HU-33)
BUG-H33-WEB-03	Preservación de salas WebSocket globales (encargado, sala:encargados, mapa) al desmontar usePrevencionSocket	Tiempo Real / Socket	Hook / Integración	Alta	KanbanBoard montado en Centro de Mando compartiendo socket singleton getSocket()	Abrir pestaña ?tab=prevencion (EventosPrevencionView) y volver a pestaña Tablero Kanban o Mapa Operativo	Listeners del componente desmontado se remueven con socket.off sin expulsar al socket singleton mientras exista otro consumidor	roomRefCounts en client.ts retiene/libera salas por contador y difiere setConectado(true) con queueMicrotask; tests socket (6/6 y 5/5) aprobados	CORREGIDO	30/11/2026 12:47	01/12/2026 15:06	fix(prevencion,mando): resolver observaciones QA de OpenAPI, socket refcount, fail-closed y validacion 3.6 (HU-33)
BUG-H33-WEB-04	Cumplimiento estricto de política Fail-Closed en usePuedeAsignarMision y EventosPrevencionView	Seguridad / RBAC	Hook / UI	Alta	AuthProvider y SimulatedSessionProvider montados en src/app/layout.tsx	Escenario A: AuthContext presente con cargando: false, estaAutenticado: false; Escenario B: AuthContext con cargando: true en EventosPrevencionView	Ambos escenarios retornan false y ocultan botones/formulario de asignación táctica (misiones:asignar)	usePuedeAsignarMision retorna false si auth.cargando || !auth.estaAutenticado y EventosPrevencionView delega exclusivamente en puedeAsignarHook	CORREGIDO	30/11/2026 12:48	01/12/2026 15:06	fix(prevencion,mando): resolver observaciones QA de OpenAPI, socket refcount, fail-closed y validacion 3.6 (HU-33)
BUG-H33-WEB-05	Validación completa §3.6 en BuscadorRecursosSelect y formulario para activos ocupados y granel en mantención	Regla de Negocio §3.6	UI / Validación	Media	Inventario contiene activo individual con estado: DISPONIBLE y cantidadEnUso: 1, y recurso granel con estado: EN_MANTENCION	Selección de ambos recursos en BuscadorRecursosSelect y validación en calcularValidacionFormulario	Ambos ítems aparecen inhabilitados en el desplegable y bloqueados antes de enviar al servidor	esRecursoDeshabilitado y calcularValidacionFormulario bloquean EN_MANTENCION/NO_DISPONIBLE en granel e individuales y cantidadEnUso >= 1 en individuales	CORREGIDO	30/11/2026 12:49	01/12/2026 15:06	fix(prevencion,mando): resolver observaciones QA de OpenAPI, socket refcount, fail-closed y validacion 3.6 (HU-33)
BUG-H33-WEB-06	Clasificación de conflicto HTTP 409 para evento desactivado y despliegue del detalle de stock/recurso del backend	Manejo de Errores	DAL / UI	Media	Evento con activo: false o despacho multi-recurso con quiebre de stock concurrente	Respuesta HTTP 409: "...se encuentra desactivado del sistema." y "Stock insuficiente para 'Sacos de Arena 25kg'. Disponible: 3."	Clasifica evento desactivado como EVENTO_CERRADO recargando el detalle; banner muestra el mensaje específico con nombre de recurso y stock	prevencionService clasifica desactivad como EVENTO_CERRADO y DetalleEventoPrevencionClient exhibe err.message en banner y toast	CORREGIDO	30/11/2026 12:50	01/12/2026 15:06	fix(prevencion,mando): resolver observaciones QA de OpenAPI, socket refcount, fail-closed y validacion 3.6 (HU-33)
CP-H33-WEB-01	Renderizado de vista de detalle del evento preventivo, punto crítico PostGIS, mapa readOnly e historial (CA-1)	Funcional / UI	UI / Integración	Crítica	Evento PREV-2026-0001 en estado PLANIFICADA con punto crítico PC-VAL-001	Navegar a /eventos-atp/prevencion/prev-1234 con usuario Encargado	Despliega código, prioridad, estado, punto crítico, metadatos WGS84, mapa Leaflet readOnly, sección de asignación e historial	Ficha consolidada renderizada completamente con todos los bloques y controles operativos	APROBADO	30/11/2026 12:53	01/12/2026 15:06	feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33)
CP-H33-WEB-02	Visualización de evento preventivo con coordenadas libres sin incidente ni punto crítico previo (Regla §3.4)	Regla de Negocio §3.4	UI / Integración	Alta	Evento preventivo creado con puntoCritico: null y sin incidente asociado	GET /api/eventos-atp/prevencion/{id} retorna puntoCritico: null	Muestra bloque informativo "Evento con coordenadas libres" y permite asignar patrulla y recursos sin exigir incidente	Aviso institucional desplegado correctamente y formulario de asignación completamente habilitado	APROBADO	30/11/2026 12:53	01/12/2026 15:06	feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33)
CP-H33-WEB-03	Filtrado exclusivo y deduplicado de patrullas verificadoras en estado DISPONIBLE (CA-2)	Regla de Negocio	UI / Select	Crítica	Catálogo contiene patrullas en estados DISPONIBLE y EN_PREVENCION	patrullasService.listar({ estado: 'DISPONIBLE', limit: 100 }) con respuesta mixta	Selector lista únicamente patrullas en estado DISPONIBLE sin duplicados; excluye patrullas ocupadas	Patrulla Centro-Sur (DISPONIBLE) listada y Patrulla Costa-1 (EN_PREVENCION) excluida del Select	APROBADO	30/11/2026 12:53	01/12/2026 15:06	feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33)
CP-H33-WEB-04	Asignación exitosa de patrulla e insumos con transición a EN_PREVENCION y creación de misión PREVENCION (CA-2, CA-5)	Flujo Funcional E2E	UI / DAL	Crítica	Evento PLANIFICADA, patrulla DISPONIBLE y stock suficiente (40 sacos)	POST /api/eventos-atp/prevencion/prev-1234/recursos { patrullaId: "pat-disponible-1", recursos: [{ recursoId: "rec-sacos", cantidad: 10 }] }	HTTP 200; toast verde con código MIS-2026-0099 y transición a En prevención; limpia formulario y recarga ficha, patrullas e inventario	Invocación exacta a asignarRecursosPrevencion, toast de éxito mostrado, formulario reiniciado y 3 consultas refrescadas	APROBADO	30/11/2026 12:53	01/12/2026 15:06	feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33)
CP-H33-WEB-05	Búsqueda reactiva en BuscadorRecursosSelect y selección de insumos a granel con cálculo de stock visible (CA-3)	Funcional / UX	UI / Componente	Alta	Inventario con "Sacos de Arena 25kg" (cantidadInventario: 50, cantidadEnUso: 10)	Escribir "Sacos" en BuscadorRecursosSelect y seleccionar el ítem	Filtra en vivo por nombre/estado, muestra badge "40 disponibles" y habilita input numérico con min=1	Filtrado instantáneo, badge "40 disponibles" visible e input de cantidad habilitado	APROBADO	30/11/2026 12:53	01/12/2026 15:06	feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33)
CP-H33-WEB-06	Bloqueo de cantidad fija en 1 unidad para activos individuales serializados (CA-4 / Regla §3.6)	Regla de Negocio §3.6	UI / Form	Crítica	Inventario incluye "Motobomba de Achique 3" con esIndividual: true, estado: DISPONIBLE	Seleccionar activo individual en BuscadorRecursosSelect	Muestra badge "1 Activo", fija cantidad en 1 y deshabilita el campo numérico (disabled)	Input spinbutton fijado en valor 1, deshabilitado y etiqueta "1 Activo" desplegada	APROBADO	30/11/2026 12:53	01/12/2026 15:06	feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33)
CP-H33-WEB-07	Inhabilitación de activos individuales en estado EN_MANTENCION, ASIGNADO o NO_DISPONIBLE (CA-4 / Regla §3.6)	Regla de Negocio §3.6	UI / Componente	Crítica	Inventario incluye "Generador Diésel Taller" con esIndividual: true, estado: EN_MANTENCION	Abrir desplegable de BuscadorRecursosSelect e intentar hacer clic en el activo en mantención	Opción marcada como deshabilitada con etiqueta roja "En Mantención"; clic no invoca onChange	Opción bloqueada visual y funcionalmente; onChange no es disparado	APROBADO	30/11/2026 12:53	01/12/2026 15:06	feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33)
CP-H33-WEB-08	Validación cliente de sobre-stock en insumos a granel (cantidad > cantidadInventario - cantidadEnUso) (CA-4)	Validación / Negocio	UI / Form	Alta	Insumo a granel con stock efectivo de 40 unidades	Ingresar 55 en el campo de cantidad	Muestra error "Supera el stock disponible en bodega (máx. 40)" y deshabilita botón de confirmación	Mensaje de exceso de stock visible y botón "Confirmar y Despachar Misión Preventiva" deshabilitado	APROBADO	30/11/2026 12:53	01/12/2026 15:06	feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33)
CP-H33-WEB-09	Gestión dinámica de grilla de insumos: agregar fila, eliminar fila y bloqueo de recursos duplicados (CA-3)	Funcional / UX	UI / Form	Media	Formulario con fila inicial de insumo	Clic en "Agregar Otro Insumo", seleccionar "Sacos de Arena 25kg" en ambas filas y luego eliminar fila 2	Bloquea envío con alerta "No puedes agregar el mismo insumo más de una vez en el despacho"; eliminar fila restablece validez	Validación anti-duplicados activa y eliminación de fila restaura tabla a 1 fila válida	APROBADO	30/11/2026 12:53	01/12/2026 15:06	feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33)
CP-H33-WEB-10	Captura y despliegue de conflictos concurrentes 409 Conflict (STOCK_INSUFICIENTE, PATRULLA_OCUPADA, ACTIVO_NO_DISPONIBLE, EVENTO_CERRADO) (CA-4)	Concurrencia / DAL	Service / UI	Crítica	Respuesta API 409 Conflict simulada en prevencionService y DetalleEventoPrevencionClient	Mensajes 409 de stock, patrulla ocupada, activo en mantención y evento COMPLETADA / desactivado	prevencionService tipa tipoConflicto, UI despliega InlineNotice de error con err.message y refresca catálogos operativos	Los 4 códigos de conflicto mapeados en PrevencionServiceError, banners mostrados con detalle exacto y catálogos refrescados	APROBADO	30/11/2026 12:53	01/12/2026 15:06	fix(prevencion,mando): resolver observaciones QA de OpenAPI, socket refcount, fail-closed y validacion 3.6 (HU-33)
CP-H33-WEB-11	Escucha y filtrado por eventoId de eventos WebSocket prevencion:actualizada, recurso:actualizado y patrulla:actualizada (CA-6)	Tiempo Real / Socket	Hook / UI	Alta	Vista /eventos-atp/prevencion/prev-1234 montada con usePrevencionSocket	Emitir prevencion:actualizada (otro ID y luego prev-1234), recurso:actualizado y patrulla:actualizada	Ignora eventos de otros IDs; recarga ficha y catálogos al recibir eventos del ID objetivo (con debounce 300ms en recursos)	Eventos de otro ID filtrados; eventos coincidentes refrescan detalle, patrullas e inventario en vivo	APROBADO	30/11/2026 12:53	01/12/2026 15:06	feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33)
CP-H33-WEB-12	Restricción RBAC en UI: ocultamiento del formulario de asignación sin permiso misiones:asignar (CA-7)	Seguridad / RBAC	UI / Permisos	Crítica	Usuario autenticado con permiso de lectura pero usePuedeAsignarMision() === false	Renderizado de DetalleEventoPrevencionClient con mockPuedeAsignar = false	Oculta el formulario de despacho, no dispara consultas de catálogos y muestra aviso institucional exigiendo permiso misiones:asignar	Botón de despacho ausente del DOM, sin consultas innecesarias y InlineNotice de advertencia RBAC desplegado	APROBADO	30/11/2026 12:53	01/12/2026 15:06	fix(prevencion,mando): resolver observaciones QA de OpenAPI, socket refcount, fail-closed y validacion 3.6 (HU-33)
CP-H33-WEB-13	Manejo de respuesta 403 Forbidden en DAL y UI ante revocación concurrente de misiones:asignar (CA-7)	Seguridad / DAL	Service / UI	Crítica	Submit hacia POST /api/eventos-atp/prevencion/{id}/recursos rechazado con HTTP 403	apiClient.POST retorna { response: { status: 403 } }	PrevencionServiceError con statusCode: 403 y mensaje explícito de permiso misiones:asignar en UI y toast	Error 403 capturado y desplegado claramente al operador sin cerrar ni corromper la vista	APROBADO	30/11/2026 12:53	01/12/2026 15:06	feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33)
CP-H33-WEB-14	Bloqueo del formulario de asignación cuando el evento preventivo está COMPLETADA o CANCELADA	Regla de Negocio	UI / Estado	Alta	Evento en estado final COMPLETADA o CANCELADA	GET /api/eventos-atp/prevencion/{id} retorna estado: 'COMPLETADA'	Oculta formulario y muestra aviso informativo indicando que no es posible asignar a una operación cerrada	Formulario bloqueado y InlineNotice informativo con estado humanizado ("Completada") visible	APROBADO	30/11/2026 12:53	01/12/2026 15:06	fix(prevencion,mando): unificar asignacion de recursos por mision, humanizar enums y retirar citas de reglas
CP-H33-WEB-15	Protección perimetral en src/proxy.ts e interceptor apiClient para rutas /eventos-atp/*	Seguridad / Routing	Middleware / DAL	Alta	Acceso a /eventos-atp/prevencion/{id} sin cookie o con rol de terreno (PATRULLA_VERIFICADORA)	src/__tests__/proxy.test.ts (6 pruebas) y revisión de RUTAS_PROTEGIDAS en src/lib/api/client.ts	Sin token redirige a /login?returnUrl=...; rol de terreno redirige a /terreno; 401 dispara handleUnauthorizedSession	Las 6 pruebas de proxy.test.ts aprobadas y /eventos-atp incluido en RUTAS_PROTEGIDAS	APROBADO	30/11/2026 12:53	01/12/2026 15:06	feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33)
CP-H33-WEB-16	Puntos de acceso integrados desde Tabla de Prevención, Drawer Lateral y Mapa Operativo hacia /eventos-atp/prevencion/[id]	Integración / Navegación	UI / Mando	Media	Encargado en /gestion/centro-incidentes?tab=prevencion y en Mapa Operativo	EventosPrevencionTabla.test.tsx (6), EventoPrevencionDrawer.test.tsx (9), MapaOperativoMandoInner.tsx (con encodeURIComponent)	Botón "Asignar" en tabla, CTA "Asignar Patrulla y Recursos" en Drawer y enlace seguro en popup de mapa apuntan a /eventos-atp/prevencion/{id}	Los 3 puntos de entrada enlazados con encodeURIComponent(prev.id) en mapa y deshabilitados para eventos cerrados en tabla/drawer	APROBADO	30/11/2026 12:53	01/12/2026 15:06	fix(prevencion,mando): resolver observaciones QA de OpenAPI, socket refcount, fail-closed y validacion 3.6 (HU-33)
CP-H33-WEB-17	Manejo de errores HTTP 400 Bad Request (validación por campo), 401 Unauthorized y 404 Not Found en DAL	Robustez / DAL	Service	Alta	Invocaciones a obtenerEventoPrevencion y asignarRecursosPrevencion con errores 400/401/404	src/services/__tests__/prevencionService.test.ts (21 pruebas)	Mapeo correcto de fieldErrors en 400, mensaje de sesión expirada en 401 y recurso/evento inexistente en 404	21/21 pruebas de prevencionService.test.ts aprobadas	APROBADO	30/11/2026 12:53	01/12/2026 15:06	test(prevencion): agregar pruebas unitarias e integracion para HU-33
CP-H33-WEB-18	Humanización de enums operativos y estados de misión/patrulla en historial (EN_PREVENCION a En prevención, PREVENCION a Prevención)	UX / Presentación	UI / Utils	Media	Historial con misión tipoMision: 'PREVENCION' y patrulla estado: 'EN_PREVENCION'	DetalleEventoPrevencionClient.tsx y src/lib/utils/estadoUtils.ts	Etiquetas legibles en español sin códigos técnicos crudos con guiones bajos	Badges y textos renderizan "Prevención", "Despachada" y "Patrulla Verificadora Alfa (En prevención)"	APROBADO	30/11/2026 12:53	01/12/2026 15:06	fix(prevencion,mando): unificar asignacion de recursos por mision, humanizar enums y retirar citas de reglas
CP-H33-WEB-19	Verificación de análisis estático (npm run lint), compilación TypeScript (npx tsc --noEmit) y build Next.js (npm run build)	Calidad / CI	Build / CI	Crítica	Rama feature/h33-asignar-recursos-prevencion actualizada con develop y dependencias instaladas	npm run lint, npx next typegen && npx tsc --noEmit, npm run build	0 errores en ESLint, 0 errores en TypeScript y build de producción limpio con ruta /eventos-atp/prevencion/[id]	Los 3 comandos finalizan con código de salida 0 (49 rutas estáticas + rutas dinámicas de prevención y recuperación)	APROBADO	30/11/2026 12:58	01/12/2026 15:06	fix(prevencion,mando): resolver observaciones QA de OpenAPI, socket refcount, fail-closed y validacion 3.6 (HU-33)
CP-H33-WEB-20	Ejecución integral de suites Vitest dedicadas a HU-33 y regresión global del proyecto + diagrama de secuencia	Regresión / Calidad	Unit / Integración	Crítica	Suite de pruebas Vitest v3.2.7 del repositorio sgrai-web	npm test (global) y suites dedicadas HU-33 + revisión de docs/diagrams/src/H33-secuencia.puml	100% de pruebas automatizadas aprobadas sin regresiones, sin warnings act(...) y diagrama PlantUML documentado	161/161 archivos (1201/1201 tests) globales y 11/11 suites HU-33 (92/92 tests) aprobados sin warnings; H33-secuencia.puml presente	APROBADO	30/11/2026 12:53	01/12/2026 15:06	test(prevencion): alinear manual H33 y agregar pruebas de regresion QA
```

---

## 5. Guía de Ejecución Paso a Paso y Evidencias Replicables (Re-Test #1)

### 5.1 Análisis Estático (`npm run lint`) y Validación TypeScript (`npx tsc --noEmit`)

**Comando ejecutado:**
```bash
npm run lint && rm -rf .next/types && npx next typegen && npx tsc --noEmit
```

**Resultado obtenido en Re-Test:**
```text
npm notice run sgrai-web@0.9.0 lint
npm notice run eslint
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
npm run build
```

**Resultado obtenido en Re-Test:**
```text
▲ Next.js 16.3.4 (webpack)
- Environments: .env.local
✓ Running next.config.ts took 39ms

  Creating an optimized production build ...
✓ Compiled successfully in 9.9s
  Finished TypeScript in 7.8s
✓ Collecting page data using 15 workers in 639ms
✓ Generating static pages using 15 workers (49/49) in 930ms
  Collecting build traces in 10.1s
✓ Finalizing page optimization in 10.2s

├ ƒ /eventos-atp/prevencion/[id]
├ ƒ /eventos-atp/recuperacion/[id]
BUILD_EXIT=0
```

---

### 5.3 Suites Automatizadas Dedicadas a HU-33, Regresión de Fixes y Suite Global (Vitest)

**Comando ejecutado (11 Suites HU-33):**
```bash
npm test -- src/components/prevencion/__tests__/DetalleEventoPrevencionClient.test.tsx \
  src/components/common/__tests__/BuscadorRecursosSelect.test.tsx \
  src/services/__tests__/prevencionService.test.ts \
  src/hooks/__tests__/usePrevencionSocket.test.ts \
  src/hooks/__tests__/usePuedeAsignarMision.test.tsx \
  "src/app/(mando)/eventos-atp/prevencion/[id]/__tests__/page.test.tsx" \
  src/__tests__/proxy.test.ts \
  src/components/mando/prevencion/__tests__/EventoPrevencionDrawer.test.tsx \
  src/components/mando/prevencion/__tests__/EventosPrevencionTabla.test.tsx \
  src/components/mando/prevencion/__tests__/EventosPrevencionView.test.tsx \
  src/lib/socket/__tests__/client.test.ts
```

**Resultado obtenido en Re-Test:**
```text
 RUN  v3.2.7 /home/ds2fery/Documentos/Proyecto/sgrai-uach/web

 ✓ src/lib/socket/__tests__/client.test.ts (5 tests) 10ms
 ✓ src/__tests__/proxy.test.ts (6 tests) 27ms
 ✓ src/app/(mando)/eventos-atp/prevencion/[id]/__tests__/page.test.tsx (2 tests) 36ms
 ✓ src/hooks/__tests__/usePrevencionSocket.test.ts (6 tests) 58ms
 ✓ src/services/__tests__/prevencionService.test.ts (21 tests) 34ms
 ✓ src/hooks/__tests__/usePuedeAsignarMision.test.tsx (7 tests) 46ms
 ✓ src/components/common/__tests__/BuscadorRecursosSelect.test.tsx (10 tests) 566ms
 ✓ src/components/mando/prevencion/__tests__/EventosPrevencionTabla.test.tsx (6 tests) 530ms
 ✓ src/components/mando/prevencion/__tests__/EventoPrevencionDrawer.test.tsx (9 tests) 684ms
 ✓ src/components/mando/prevencion/__tests__/EventosPrevencionView.test.tsx (6 tests) 696ms
 ✓ src/components/prevencion/__tests__/DetalleEventoPrevencionClient.test.tsx (14 tests) 1811ms

 Test Files  11 passed (11)
      Tests  92 passed (92)
   Duration  4.69s
```

**Comando ejecutado (Pruebas de Regresión `BUG-H33-WEB`):**
```bash
npm test -- -t "BUG-H33-WEB"
```

**Resultado obtenido en Re-Test:**
```text
 Test Files  5 passed | 156 skipped (161)
      Tests  6 passed | 1195 skipped (1201)
   Duration  27.68s
BUG_TESTS_EXIT=0
```

**Comando ejecutado (Regresión Global):**
```bash
npm test
```

**Resultado obtenido en Re-Test:**
```text
 RUN  v3.2.7 /home/ds2fery/Documentos/Proyecto/sgrai-uach/web

 Test Files  161 passed (161)
      Tests  1201 passed (1201)
   Duration  37.77s
TEST_EXIT=0
```

---

### 5.4 Evidencias Forenses de Verificación (Fixes Cerrados y Hallazgos Abiertos)

**Verificación de cierre de `BUG-H33-WEB-01` (OpenAPI `patrullaId` obligatorio):**
```bash
grep -n -A 40 '"/api/eventos-atp/prevencion/{id}/recursos":' src/types/api-generated.d.ts
```

**Salida obtenida:**
```text
7539:                        patrullaId: string;
```

**Verificación de persistencia de `BUG-H33-WEB-07` (carpeta de capturas vacía):**
```bash
ls -la docs/manuals/assets/H33-asignar-recursos-prevencion/
```

**Salida obtenida:**
```text
total 4
drwxr-xr-x 1 ds2fery ds2fery  16 dic  1 14:58 .
drwxr-xr-x 1 ds2fery ds2fery 522 dic  1 14:58 ..
-rw-r--r-- 1 ds2fery ds2fery   1 dic  1 14:58 .gitkeep
```

**Verificación de `BUG-H33-WEB-08` y `BUG-H33-API-01` (`EN_CURSO` vs `EN_EJECUCION`):**
```bash
grep -rn "EN_CURSO\|EN_EJECUCION" docs/manuals/H33-asignar-recursos-prevencion.md src/components/prevencion/
```

**Salida obtenida:**
```text
docs/manuals/H33-asignar-recursos-prevencion.md:23:1. **Tabla de Eventos Preventivos (`/gestion/centro-incidentes?tab=prevencion`):** Presionando el botón **"Asignar"** en la columna de acciones de cualquier evento activo (`PLANIFICADA` o `EN_CURSO`).
docs/manuals/H33-asignar-recursos-prevencion.md:57:1. Acceda a `/eventos-atp/prevencion/[id]` para el evento preventivo activo (`PLANIFICADA` o `EN_CURSO`).
src/components/prevencion/DetalleEventoPrevencion.module.css:122:.estadoEN_CURSO {
```

---

### 5.5 Pruebas de Contrato HTTP con cURL (`GET` y `POST /api/eventos-atp/prevencion/{id}/recursos`)

> **Nota de entorno:** Durante la ejecución del Re-Test #1, los servicios locales en puertos `3001`/`4001` continuaban detenidos (`HTTP 000`). Los comandos cURL y las respuestas JSON documentadas a continuación reflejan el contrato OpenAPI oficial y los esquemas Zod verificados en `sgrai-api` (destacando que la respuesta esperada de `evento.estado` debe ser `"EN_EJECUCION"` tras corregir `BUG-H33-API-01`).

#### Escenario A: Consulta Consolidada de Detalle de Evento Preventivo (`200 OK`)

```bash
curl -sS -X GET "http://localhost:4001/api/eventos-atp/prevencion/80000000-0000-4000-8000-000000000001" \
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
curl -sS -X POST "http://localhost:4001/api/eventos-atp/prevencion/80000000-0000-4000-8000-000000000001/recursos" \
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
    "asignadoEn": "2026-12-01T15:06:00.000Z"
  }
}
```

#### Escenario C: Rechazo Concurrente por Stock Insuficiente o Evento Desactivado (`409 Conflict`)

```bash
curl -sS -X POST "http://localhost:4001/api/eventos-atp/prevencion/80000000-0000-4000-8000-000000000001/recursos" \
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
curl -sS -X POST "http://localhost:4001/api/eventos-atp/prevencion/80000000-0000-4000-8000-000000000001/recursos" \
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
| **CA-1:** Dentro de la vista de detalle de un evento de prevención (`evento_prevencion`), el sistema debe proveer una sección para asignar patrullas y recursos del inventario. | `CP-H33-WEB-01`, `CP-H33-WEB-02`, `CP-H33-WEB-14`, `CP-H33-WEB-16`, `BUG-H33-WEB-02`, `BUG-H33-WEB-07`, `BUG-H33-WEB-08` | 🟡 **PARCIAL (DEFECTOS ABIERTOS)** | `BUG-H33-WEB-02` cerrado (vista de lectura resiliente ante 403) y `recursosSinMision` restaurado; permanecen abiertos la falta de capturas del manual (`BUG-H33-WEB-07`) y el estilo roto/no estandarizado de `EN_EJECUCION` (`BUG-H33-WEB-08`). |
| **CA-2:** Permite seleccionar una patrulla disponible; al confirmar, se crea una misión con `tipo_mision = 'PREVENCION'` vinculada a `evento_prevencion_id` y a la patrulla, transicionando su estado a `EN_PREVENCION`. | `CP-H33-WEB-03`, `CP-H33-WEB-04`, `CP-H33-WEB-18`, `BUG-H33-WEB-01`, `BUG-H33-API-01` | 🟡 **PARCIAL (DEFECTO EN API)** | `BUG-H33-WEB-01` cerrado con `patrullaId: string` obligatorio en OpenAPI; permanece `BUG-H33-API-01` por transición de `evento_prevencion.estado` a `EN_CURSO` en vez de `EN_EJECUCION`. |
| **CA-3:** Permite seleccionar insumos del inventario (ej. sacos de arena, motobombas) especificando la cantidad asignada. | `CP-H33-WEB-05`, `CP-H33-WEB-09` | 🟢 **CUMPLE** | `BuscadorRecursosSelect` y la grilla dinámica permiten buscar, agregar/quitar filas, indicar cantidades y evitar duplicados. |
| **CA-4:** Aplica regla de negocio §3.6 de inventario: bloqueo `SELECT FOR UPDATE`, validando disponibilidad efectiva (`cantidad_inventario - cantidad_en_uso >= cantidad_solicitada`) para granel y prohibiendo individuales en mantenimiento. | `CP-H33-WEB-06`, `CP-H33-WEB-07`, `CP-H33-WEB-08`, `CP-H33-WEB-10`, `BUG-H33-WEB-05`, `BUG-H33-WEB-06` | 🟢 **CUMPLE** | `BUG-H33-WEB-05` y `BUG-H33-WEB-06` verificados: cliente bloquea `EN_MANTENCION`/`NO_DISPONIBLE`/`cantidadEnUso >= 1`, detecta `desactivad` y despliega detalle exacto de 409. |
| **CA-5:** La asignación de materiales se persiste en `evento_prevencion_recurso` y actualiza atómicamente `cantidad_en_uso` en `recurso`. | `CP-H33-WEB-04`, `CP-H33-WEB-17`, `BUG-H33-WEB-07` | 🟢 **CUMPLE** | `DetalleEventoPrevencionClient` recarga detalle e inventario tras confirmar y exhibe tanto insumos trazados por `misionId` como `recursosSinMision` heredados (`misionId = null`). |
| **CA-6:** Emisión y consumo en tiempo real de eventos WebSocket `prevencion:actualizada` y `recurso:actualizado`. | `CP-H33-WEB-11`, `BUG-H33-WEB-03` | 🟢 **CUMPLE** | `BUG-H33-WEB-03` verificado: `roomRefCounts` en `src/lib/socket/client.ts` y `usePrevencionSocket` preserva salas compartidas y difiere `setConectado(true)`. |
| **CA-7:** El endpoint y la interfaz deben requerir el permiso RBAC `misiones:asignar`. | `CP-H33-WEB-12`, `CP-H33-WEB-13`, `CP-H33-WEB-15`, `BUG-H33-WEB-04` | 🟢 **CUMPLE** | `BUG-H33-WEB-04` verificado: política estrictamente Fail-Closed en `usePuedeAsignarMision` y `EventosPrevencionView` + control `403` en DAL y `proxy.ts`. |
| **Regla §3.4:** Misiones de prevención planificables y despachables sin incidente previo asociado. | `CP-H33-WEB-02`, `CP-H33-WEB-04` | 🟢 **CUMPLE** | El flujo de detalle y despacho opera autónomamente sobre el evento preventivo y su punto crítico o coordenadas libres sin requerir `incidenteId`. |
