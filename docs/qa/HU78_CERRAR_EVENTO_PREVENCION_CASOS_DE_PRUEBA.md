# Informe de Auditoría Técnica y Matriz de Casos de Prueba (QA): HU-78 — Finalizar Mitigación de un Evento de Prevención (Frontend Web)

> **Documento Oficial de Aseguramiento de Calidad (QA) — Frontend Web**  
> **Proyecto:** Sistema de Gestión de Recursos para Atención de Incidentes (SGRAI) — Dirección de Gestión de Riesgos de Desastres, Municipalidad de Valdivia.  
> **Módulo:** Centro de Mando / Eventos ATP — Prevención (`sgrai-web` — `/gestion/centro-incidentes?tab=prevencion` y ficha `/eventos-atp/prevencion/[id]`).  
> **Historia de Usuario:** HU-78 — *"Como Encargado quiero declarar concluido un evento de prevención al terminar las faenas de mitigación en el punto crítico, para cerrar la misión preventiva en el sistema, liberar las cuadrillas y reintegrar herramientas al inventario disponible."*  
> **Desarrollador Asignado:** Jonaju1  
> **Servicio Web Auditado:** `sgrai-web` (Next.js 16.3.4 Webpack + React 19 + TypeScript + Vitest v3.2.7 + Testing Library + CSS Modules + `openapi-fetch` + Socket.io Client).  
> **Rama Git Evaluada:** `feature/H78-cerrar-evento-prevencion`  
> **Base de Comparación:** `origin/develop`  
> **Issue:** [sgrai-uach/docs#90](https://github.com/sgrai-uach/docs/issues/90)  
> **Commits Evaluados (Conventional Commits):**  
> * `feat(types): derivar contrato de cierre de prevencion y regenerar tipos OpenAPI (H78)`  
> * `feat(web): agregar accion Finalizar Mitigacion y modal de cierre de prevencion (H78)`  
> * `test(web): cubrir modal de cierre, permisos fail-closed y servicio de prevencion (H78)`  
> * `docs(web): agregar manual de usuario y casos de prueba de cierre de prevencion (H78)`  
> * `docs(qa): actualizar casos de prueba`  
> * `Merge branch 'develop' into feature/H78-cerrar-evento-prevencion`  
> * `fix(web): resolver defectos QA del cierre de prevencion (H78)`  
>  
> **Fecha de Auditoría Inicial QA:** 17 de Diciembre de 2026 21:46  
> **Fecha de Re-Test Final:** 18 de Diciembre de 2026 01:45  
> **Estado de Certificación:** **APROBADO EN RE-TEST PARA INTEGRACIÓN EN `develop` — 5/5 DEFECTOS CORREGIDOS Y 21/21 CASOS APROBADOS/CORREGIDOS (`0` DEFECTOS ABIERTOS)**

> **Nota de Integración (18/12/2026):** Tras la sincronización con `develop` en `sgrai-api`, la migración SQL de cierre de HU-78 quedó consolidada como `105_evento_prevencion_cierre.ts` (se recomienda actualizar la referencia `101_evento_prevencion_cierre.ts` en `docs/manuals/H78-cerrar-evento-prevencion.md` y capturar las evidencias `.png` al desplegar en ambiente integrado).

---

## 1. Resumen Ejecutivo de Auditoría QA y Re-Test

Durante el ciclo de **Re-Test Final** ejecutado el `18/12/2026 01:45` sobre la rama `feature/H78-cerrar-evento-prevencion` de `sgrai-web`, tras la fusión con `develop` y la incorporación del commit `fix(web): resolver defectos QA del cierre de prevencion (H78)` (en coordinación con `fix(api): resolver defectos QA del cierre de prevencion (H78)` en `sgrai-api`), se verificó la corrección completa de los **5 defectos reales** levantados en la auditoría inicial (`BUG-H78-WEB-01` a `BUG-H78-WEB-05`), manteniendo sin regresiones las integraciones recientes de `origin/develop`.

| Métrica de Calidad | Auditoría Inicial (`17/12/2026 21:46`) | Re-Test Final (`18/12/2026 01:45`) | Observaciones Verificadas en Re-Test |
|---|:---:|:---:|---|
| **Total de Casos Evaluados en Matriz** | **20** | **21** | `5` Defectos Formales (`BUG-H78-WEB-01` a `BUG-H78-WEB-05`) + `16` Casos Funcionales/Técnicos (`CP-H78-WEB-01` a `CP-H78-WEB-16`) |
| **Casos Aprobados / Corregidos** | **15** | **21** | `5/5` defectos `CORREGIDO` y `16/16` casos funcionales/contrato/tiempo real `APROBADO` |
| **Defectos Abiertos (`ABIERTO`)** | **5** | **0** | Sin defectos abiertos ni conflictos de integración |
| **Casos Bloqueados (`BLOQUEADO`)** | **0** | **0** | Contrato HTTP validado en suites `sgrai-web`/`sgrai-api` (sin instancia API/BD activa en puertos locales `3001`/`4001`) |
| **Tasa de Aprobación (% Pass)** | **75.0%** | **100.0%** | Apto para integración en `develop` |
| **Suites Focalizadas HU-78 / Fixes (`11` archivos)** | `8/8` (`88` tests, `9` warnings `act`) | **11/11 (`131` tests en `5.25s`)** | `0` warnings `act(...)` en `EventoPrevencionDrawer.test.tsx`; incluye `4` nuevas pruebas H78 en `DetalleEventoPrevencionClient.test.tsx` y `2` en `KanbanBoard.h78.test.tsx` |
| **Filtro Vitest `-t "Finalizar Mitigación"`** | `1/190` (`4` pass) | **2/226 (`11` pass en `59.47s`)** | `DetalleEventoPrevencionClient.test.tsx` (`4`) + `EventoPrevencionDrawer.test.tsx` (`7`) |
| **Regresión Completa `sgrai-web` (`npx vitest run`)** | `190/190` (`1494` tests) | **226/226 (`1868` tests en `65.64s`)** | `100%` de la suite global aprobada sin regresiones tras merge con `develop` |
| **Suites Contrato `sgrai-api` (HU-78 y global)** | `3/3` (`33` tests) | **7/7 (`76` tests en `1.81s`) / Global `222/222` (`1982` tests en `16.68s`)** | `105_evento_prevencion_cierre.test.ts` (`4`), `cerrar.repository` (`8`), `cerrar.service` (`20`), `route` (`10`), `socket-rooms` (`13`), `openapi.json` (`1`) y `mision-aceptar` (`20`) |
| **Análisis Estático (`npm run lint`)** | Exit `0` | **APROBADO (Exit code 0)** | `0` errores y `0` advertencias en `sgrai-web` y `sgrai-api` |
| **Chequeo de Tipos (`npx next typegen && npx tsc --noEmit`)** | Exit `0` | **APROBADO (Exit code 0)** | `0` errores TypeScript en `sgrai-web` y `sgrai-api` |
| **Build de Producción (`npm run build`)** | Exit `0` (`52/52`) | **APROBADO (Exit code 0 — `56/56` rutas)** | Compilación webpack (`19.0s`), TypeScript (`11.2s`) y generación estática de `56/56` páginas (`1683ms`) |
| **Verificación de Merge con `origin/develop`** | `2` conflictos | **0 conflictos (`web` y `api`)** | `git merge-tree --write-tree HEAD origin/develop` finaliza con exit code `0` en ambos repositorios |
| **Cumplimiento Guía Visual Municipal (`GEMINI.md`)** | `100%` | **CUMPLE (100%)** | `border-radius: 0px`, componentes institucionales, `lucide-react`, `0` emojis Unicode y `0` imports de `next/font/google` |

---

## 2. Registro Técnico de Defectos Detectados y Verificación de Re-Test

| ID Defecto | Título, Descripción Técnica Inicial y Verificación en Re-Test | Severidad | Archivo(s) Afectado(s) | Fecha Hallazgo | Estado | Fecha Re-Test | Solución / Commit |
|---|---|:---:|---|:---:|:---:|:---:|---|
| `BUG-H78-WEB-01` | **Conflictos de fusión con `origin/develop` y evaluación RBAC *Fail-Open* transitoria en `EventosPrevencionView.tsx`:** La rama presentaba conflictos en `EventoPrevencionDrawer.tsx` y `EventosPrevencionView.tsx`, pérdida de `hayModalAbierto` / `actualizadoPorId` y evaluación temprana con `useSimulatedSession()` durante la carga JWT. **Verificación Re-Test:** Merge con `develop` resuelto con `0` conflictos en `git merge-tree`; `EventosPrevencionView.tsx` (L43–60, L120, L186–202) utiliza `useEstadoSesionEventoAtp()`, `usePuedeLeerPrevencion()`, `usePuedeEditarPrevencion()` y `usePuedeCerrarPrevencion()` bloqueado por `!cargandoSesion`, preservando `hayModalAbierto` y `"Última Edición Por"` en `EventoPrevencionDrawer.tsx` (L83, L135, L678–683). | Crítica | `src/components/mando/prevencion/EventosPrevencionView.tsx`, `src/components/mando/prevencion/EventoPrevencionDrawer.tsx`, `src/hooks/usePuedeCerrarPrevencion.ts`, `src/types/api-generated.d.ts` | 17/12/2026 21:46 | `CORREGIDO` | 18/12/2026 01:45 | fix(web): resolver defectos QA del cierre de prevencion (H78) |
| `BUG-H78-WEB-02` | **Omisión de bandera `esIndividual` en flujo Drawer → Modal y colisión por `recursoId` duplicado en `ModalCerrarEventoPrevencion`:** `EventoPrevencionDrawer.tsx` recibía ítems sin `esIndividual` desde el listado y recursos con mismo `recursoId` duplicaban `key` y fallaban en `superRefine`. **Verificación Re-Test:** `EventoPrevencionDrawer.tsx` (L111–202, L354) hidrata `obtenerEventoPrevencion(eventoId)`, deshabilita el botón mientras `cargandoDetalle === true` y consolida mediante `consolidarRecursosPorId()` (`src/lib/utils/prevencionUtils.ts`). `ModalCerrarEventoPrevencion.tsx` (L35, L87) y `DetalleEventoPrevencionClient.tsx` (L526, L1028) agrupan por `recursoId` evitando claves duplicadas y permitiendo validar contra `esIndividual` (`18/18` en Drawer, `7/7` en Modal, `19/19` en Detalle). | Alta | `src/components/mando/prevencion/EventoPrevencionDrawer.tsx`, `src/components/mando/prevencion/ModalCerrarEventoPrevencion.tsx`, `src/components/prevencion/DetalleEventoPrevencionClient.tsx`, `src/lib/utils/prevencionUtils.ts` | 17/12/2026 21:46 | `CORREGIDO` | 18/12/2026 01:45 | fix(web): resolver defectos QA del cierre de prevencion (H78) |
| `BUG-H78-WEB-03` | **Pérdida de `fechaCierre`, `observacionesCierre` y `cerradoPorId` en `obtenerEventoPrevencion()` y notificación Toast errónea en `DetalleEventoPrevencionClient.tsx`:** `prevencionService.ts` descartaba los tres campos de cierre al recargar detalle y `onPrevencionActualizada` mostraba el toast `"nueva asignación"` tras el cierre. **Verificación Re-Test:** `prevencionService.ts` mapea `fechaCierre`, `observacionesCierre` y `cerradoPorId` tanto en `listarEventosPrevencion` (L317–319) como en `obtenerEventoPrevencion` (L621–623); `DetalleEventoPrevencionClient.tsx` actualiza `ultimoEnvioPropioRef.current = Date.now()` en `onSuccess` (L1032) y discrimina cierres (`accion === 'CERRADA' \|\| estado === 'COMPLETADA' \|\| estado === 'CANCELADA'`) en `onPrevencionActualizada` (L220–248), validado en `prevencionService.test.ts` (`25/25`) y `DetalleEventoPrevencionClient.test.tsx` (`19/19`). | Alta | `src/services/prevencionService.ts`, `src/components/prevencion/DetalleEventoPrevencionClient.tsx` | 17/12/2026 21:46 | `CORREGIDO` | 18/12/2026 01:45 | fix(web): resolver defectos QA del cierre de prevencion (H78) |
| `BUG-H78-WEB-04` | **Desincronización WebSocket en Centro de Mando (`punto_critico:actualizado` y retiro de marcadores cerrados), hito `MITIGACION_CONCLUIDA` crudo y estado local de unidades tras cierre en Drawer:** El Centro de Mando ignoraba `punto_critico:actualizado`, dejaba eventos cerrados en el mapa, no humanizaba `MITIGACION_CONCLUIDA` y el Drawer no actualizaba unidad/misión bajo filtro ni acotaba a `EN_EJECUCION`. **Verificación Re-Test:** `usePrevencionSocket.ts` (L19–22, L189–223) escucha `punto_critico:actualizado`; `KanbanBoard.tsx` (L722–727, L1202–1401) filtra eventos terminales al cargar, retira eventos cerrados ante `prevencion:actualizada` y `punto_critico:actualizado`, deduplica toasts (`4000ms`) y recarga `cargarPatrullas`/`cargarCuadrillas`; `MapaOperativoMandoInner.tsx` (L482) omite `COMPLETADA`/`CANCELADA`; `misionHitos.ts`, `estadoUtils.ts` y `misionHitosUtils.ts` humanizan `MITIGACION_CONCLUIDA`; `EventosPrevencionView.tsx` (L321–371) actualiza unidad y misión y `EventoPrevencionDrawer.tsx` (L690) restringe el modal a `estado === 'EN_EJECUCION'`. Validado en `KanbanBoard.h78.test.tsx` (`2/2`), `usePrevencionSocket.test.ts` (`9/9`) y `misionHitos.test.ts` (`5/5`). *(Observación menor no bloqueante: conviene reiniciar `modalCierreAbierto` a `false` mediante efecto al cambiar `eventoProp?.id`, `!isOpen` o salir de `EN_EJECUCION`.)* | Alta | `src/hooks/usePrevencionSocket.ts`, `src/components/mando/KanbanBoard.tsx`, `src/components/mando/MapaOperativoMandoInner.tsx`, `src/lib/utils/misionHitos.ts`, `src/lib/utils/estadoUtils.ts`, `src/lib/utils/misionHitosUtils.ts`, `src/components/mando/prevencion/EventosPrevencionView.tsx`, `src/components/mando/prevencion/EventoPrevencionDrawer.tsx` | 17/12/2026 21:46 | `CORREGIDO` | 18/12/2026 01:45 | fix(web): resolver defectos QA del cierre de prevencion (H78) |
| `BUG-H78-WEB-05` | **Ausencia de cobertura H78 en `DetalleEventoPrevencionClient.test.tsx`, advertencias `act(...)` en `EventoPrevencionDrawer.test.tsx` y omisión en catálogo base de permisos:** Faltaban tests H78 en el cliente de detalle, existían `9` warnings `act(...)` en `stderr` y faltaba `prevencion:eventos:cerrar` en catálogos base. **Verificación Re-Test:** `DetalleEventoPrevencionClient.test.tsx` incorpora `4` pruebas H78 (`19/19` passing); `EventoPrevencionDrawer.test.tsx` ejecuta `18/18` pruebas con `0` warnings `act(...)` en `stderr`; `PERMISOS_SISTEMA.PREVENCION_EVENTOS_CERRAR` (`src/types/seguridad.ts` L25) y su descriptor en `PERMISOS_DEFAULT_SISTEMA` (`src/services/seguridadService.ts` L199–206) quedan cubiertos en `seguridadService.test.ts` (`25/25`). | Media | `src/components/prevencion/__tests__/DetalleEventoPrevencionClient.test.tsx`, `src/components/mando/prevencion/__tests__/EventoPrevencionDrawer.test.tsx`, `src/types/seguridad.ts`, `src/services/seguridadService.ts`, `src/services/__tests__/seguridadService.test.ts` | 17/12/2026 21:46 | `CORREGIDO` | 18/12/2026 01:45 | fix(web): resolver defectos QA del cierre de prevencion (H78) |

---

## 3. Matriz Consolidada de Casos de Prueba (13 Columnas)

| ID Caso | Título del Caso de Prueba | Tipo de Prueba | Nivel | Prioridad | Precondición | Datos de Prueba (Payload / Headers / Query) | Resultado Esperado | Resultado Obtenido | Estado | Fecha / Hora Ejecución | Fecha / Hora Re-Test | Solución / Commit |
|---|---|---|---|---|---|---|---|---|:---:|:---:|:---:|---|
| `BUG-H78-WEB-01` | Integración limpia con `origin/develop` y evaluación RBAC *Fail-Closed* JWT en `EventosPrevencionView` y `EventoPrevencionDrawer` | Integración / Seguridad RBAC | Rama Git / Vista | Crítica | Rama `feature/H78-cerrar-evento-prevencion` sincronizada con `origin/develop`; `AuthContext` en `cargando: true`. | `git merge-tree --write-tree HEAD origin/develop` y montaje de `EventosPrevencionView` durante carga JWT | Merge sin conflictos (`0`); `EventosPrevencionView` usa hooks JWT (`useEstadoSesionEventoAtp`, `usePuedeLeerPrevencion`, `usePuedeEditarPrevencion`, `usePuedeCerrarPrevencion`) y `EventoPrevencionDrawer` conserva `hayModalAbierto` y `actualizadoPorId`. | `git merge-tree` con `0` conflictos; `EventosPrevencionView.tsx` retorna `null` en carga JWT evaluando todos los permisos en modo *Fail-Closed*; `EventoPrevencionDrawer.tsx` preserva `hayModalAbierto` y `actualizadoPorId` (`7/7` en `EventosPrevencionView.test.tsx`). | **CORREGIDO** | 17/12/2026 21:46 | 18/12/2026 01:45 | fix(web): resolver defectos QA del cierre de prevencion (H78) |
| `BUG-H78-WEB-02` | Hidratación de `esIndividual` en `EventoPrevencionDrawer` y consolidación por `recursoId` duplicado en `ModalCerrarEventoPrevencion` y ficha | Integración / Contrato API | UI / Drawer y Modal | Alta | Evento `EN_EJECUCION` con activo individual (`esIndividual: true`) abierto desde Drawer, o evento con múltiples filas del mismo `recursoId`. | Respuesta de detalle con `Camioneta Municipal` (`esIndividual: true`); o `recursos` con 2 entradas para `recursoId = '0000...0001'` (`5 + 5`) | Drawer hidrata `obtenerEventoPrevencion(id)`, bloquea el botón mientras carga y consolida recursos por `recursoId` evitando `key` duplicadas y fallo `superRefine`. | Hidratación y bloqueo en `0` validados en `EventoPrevencionDrawer.test.tsx` (`18/18`); consolidación a `max=10`/`15` sin duplicar `key` ni consumo verificada en `ModalCerrarEventoPrevencion.test.tsx` (`7/7`) y `DetalleEventoPrevencionClient.test.tsx` (`19/19`). | **CORREGIDO** | 17/12/2026 21:46 | 18/12/2026 01:45 | fix(web): resolver defectos QA del cierre de prevencion (H78) |
| `BUG-H78-WEB-03` | Preservación de `fechaCierre`, `observacionesCierre` y `cerradoPorId` en `prevencionService` y discriminación de Toast de cierre en `DetalleEventoPrevencionClient` | Contrato API / Funcional | Service / Vista | Alta | Evento cerrado (`COMPLETADA`) en `/eventos-atp/prevencion/[id]` o evento en ejecución recibiendo cierre local o vía WebSocket. | `GET /api/eventos-atp/prevencion/{id}` con metadatos de cierre y socket `prevencion:actualizada` (`accion: 'CERRADA'`) | `obtenerEventoPrevencion` mapea los 3 campos preservando `"Conclusión Formal de la Mitigación"` y `onPrevencionActualizada` suprime toast propio y no muestra `"nueva asignación"` en cierres. | Campos mapeados y verificados en `prevencionService.test.ts` (`25/25`); persistencia post-recarga y mensaje correcto de cierre por WebSocket verificados en `DetalleEventoPrevencionClient.test.tsx` (`19/19`). | **CORREGIDO** | 17/12/2026 21:46 | 18/12/2026 01:45 | fix(web): resolver defectos QA del cierre de prevencion (H78) |
| `BUG-H78-WEB-04` | Recepción de `punto_critico:actualizado`, retiro del mapa en `KanbanBoard`, humanización de `MITIGACION_CONCLUIDA` y sincronización en Drawer | Tiempo Real / Integridad ICS | Socket / UI | Alta | Centro de Mando conectado a Socket.io; misión cerrada con `MITIGACION_CONCLUIDA`; Drawer bajo filtro o transición remota a `CANCELADA`. | Socket `punto_critico:actualizado` (`accion: 'EVENTO_PREVENCION_CERRADO'`), `prevencion:actualizada` (`accion: 'CERRADA'`) e hito `MITIGACION_CONCLUIDA` | Retiro inmediato del evento cerrado del mapa, refresco de patrullas/cuadrillas, hito legible `"Mitigación Concluida"`, sincronización de unidad en Drawer y autocierre ante `CANCELADA`. | Verificado en `KanbanBoard.h78.test.tsx` (`2/2`), `usePrevencionSocket.test.ts` (`9/9`), `misionHitos.test.ts` (`5/5`), `EventosPrevencionView.tsx` (L321–371) y `EventoPrevencionDrawer.test.tsx` (`18/18`). | **CORREGIDO** | 17/12/2026 21:46 | 18/12/2026 01:45 | fix(web): resolver defectos QA del cierre de prevencion (H78) |
| `BUG-H78-WEB-05` | Cobertura unitaria H78 en `DetalleEventoPrevencionClient.test.tsx`, cero warnings `act(...)` en Drawer y registro de permiso en catálogo base | Calidad de Pruebas / RBAC | Tests / Config | Media | Ejecución de suites Vitest del módulo e inspección de `seguridad.ts` / `seguridadService.ts`. | `npx vitest run` sobre `DetalleEventoPrevencionClient.test.tsx`, `EventoPrevencionDrawer.test.tsx` y `seguridadService.test.ts` | `DetalleEventoPrevencionClient.test.tsx` cubre flujo H78; `0` warnings `act(...)` en `EventoPrevencionDrawer.test.tsx`; `prevencion:eventos:cerrar` registrado en catálogos. | `4` pruebas H78 aprobadas en `DetalleEventoPrevencionClient.test.tsx` (`19/19`); `0` warnings `act(...)` en `EventoPrevencionDrawer.test.tsx` (`18/18`); permiso validado en `seguridadService.test.ts` (`25/25`). | **CORREGIDO** | 17/12/2026 21:46 | 18/12/2026 01:45 | fix(web): resolver defectos QA del cierre de prevencion (H78) |
| `CP-H78-WEB-01` | Visualización y apertura del modal desde el botón `"Finalizar Mitigación"` en `EventoPrevencionDrawer` para evento `EN_EJECUCION` | Funcional (CA-1 / CA-2) | UI / Drawer | Crítica | Usuario con permiso `prevencion:eventos:cerrar` abre Drawer sobre evento `EN_EJECUCION` tras hidratar detalle. | `evento = { id: 'ev-h78', codigo: 'PREV-2026-0078', estado: 'EN_EJECUCION' }`, `puedeCerrar: true` | Muestra botón `"Finalizar Mitigación"` habilitado y al hacer clic abre el modal `"Finalizar Mitigación del Evento Preventivo"`. | Botón habilitado tras hidratación y modal desplegado con resumen y balance en `EventoPrevencionDrawer.test.tsx` (`18/18` passing). | **APROBADO** | 17/12/2026 21:46 | 18/12/2026 01:45 | feat(web): agregar accion Finalizar Mitigacion y modal de cierre de prevencion (H78) |
| `CP-H78-WEB-02` | Ocultamiento del botón `"Finalizar Mitigación"` sin permiso o cuando el evento no está `EN_EJECUCION` | Seguridad RBAC / Regla de Negocio (CA-1) | UI / Drawer y Ficha | Crítica | Drawer y ficha `DetalleEventoPrevencionClient` evaluados con `puedeCerrar: false` o estados `COMPLETADA` / `CANCELADA`. | `puedeCerrar = false` con `estado: 'EN_EJECUCION'`; luego `puedeCerrar = true` con `COMPLETADA` y `CANCELADA` | El botón `"Finalizar Mitigación"` no se renderiza en el DOM en ninguno de los escenarios restringidos. | Botón ausente del DOM tanto en `EventoPrevencionDrawer.test.tsx` (`18/18`) como en `DetalleEventoPrevencionClient.test.tsx` (`19/19`). | **APROBADO** | 17/12/2026 21:46 | 18/12/2026 01:45 | feat(web): agregar accion Finalizar Mitigacion y modal de cierre de prevencion (H78) |
| `CP-H78-WEB-03` | Política *Fail-Closed* en hook `usePuedeCerrarPrevencion` para `AuthContext` (`ADMIN`/`ADMINISTRADOR`) y fallback simulado | Seguridad RBAC | Hook | Crítica | Hook evaluado sin proveedores, con `AuthContext.cargando = true`, autenticado con/sin permiso, roles admin y simulación. | `AuthContext = null`; `cargando: true`; `permisos: ['prevencion:eventos:cerrar']`; `rolCodigo: 'ADMIN'/'ADMINISTRADOR'`; `SimulatedSessionContext` | Retorna `false` sin proveedor, durante carga o sin permiso; retorna `true` con permiso `prevencion:eventos:cerrar` o rol Administrador. | `7/7` pruebas unitarias aprobadas en `src/hooks/__tests__/usePuedeCerrarPrevencion.test.ts` (`26ms`). | **APROBADO** | 17/12/2026 21:46 | 18/12/2026 01:45 | fix(web): resolver defectos QA del cierre de prevencion (H78) |
| `CP-H78-WEB-04` | Inicialización de consumos en `0` y cálculo dinámico de restitución por recurso y totales en `ModalCerrarEventoPrevencion` | Funcional / UX (CA-2) | UI / Modal | Alta | Modal abierto sobre evento con `Sacos de Arena` (`10` asignados) y `Camioneta Municipal` (`1` asignado, `esIndividual: true`). | Cambio de input `Cantidad consumida de Sacos de Arena` de `0` a `7` | Consumos iniciales en `0`; fila actualiza a restituir a `3 un.` y la barra resumen calcula asignación, consumo y devolución total. | Valores iniciales en `0`, cálculo en vivo `3 un.` y barra `"A restituir a bodega:"` verificados en `ModalCerrarEventoPrevencion.test.tsx` (`7/7`). | **APROBADO** | 17/12/2026 21:46 | 18/12/2026 01:45 | feat(web): agregar accion Finalizar Mitigacion y modal de cierre de prevencion (H78) |
| `CP-H78-WEB-05` | Bloqueo de consumo en `0` y etiqueta `"Activo"` para activos individuales con `esIndividual: true` | Regla de Negocio / UI (CA-3) | UI / Modal y Drawer | Alta | Modal abierto desde prueba directa o tras hidratación de `EventoPrevencionDrawer` con activo `esIndividual: true`. | Recurso `{ recursoId: '0000...0009', nombre: 'Camioneta Municipal', esIndividual: true, cantidadAsignada: 1 }` | El input queda `disabled` con valor `0`, `max={0}`, badge `"Activo"` y nota `"Se restituye íntegro (no consumible)"`. | Verificado de extremo a extremo en `ModalCerrarEventoPrevencion.test.tsx` (`7/7`), `EventoPrevencionDrawer.test.tsx` (`18/18`) y `DetalleEventoPrevencionClient.test.tsx` (`19/19`). | **APROBADO** | 17/12/2026 21:46 | 18/12/2026 01:45 | fix(web): resolver defectos QA del cierre de prevencion (H78) |
| `CP-H78-WEB-06` | Validación local Zod en `cerrarEventoPrevencionSchema` impidiendo resumen < 10 caracteres o consumo superior al asignado | Validación / Negocio (CA-2) | UI / Modal y Schema | Crítica | Modal de cierre abierto con `10` unidades asignadas de `Sacos de Arena`. | `resumenCierre: 'Corto'`; luego resumen válido + `cantidadConsumida: 11` | Intercepta el envío localmente mostrando mensajes de error y sin invocar `cerrarEventoPrevencion`. | Ambos escenarios bloquean el envío, muestran `"al menos 10 caracteres"` y `"No puede superar las 10 unidades asignadas"` sin invocar el servicio. | **APROBADO** | 17/12/2026 21:46 | 18/12/2026 01:45 | feat(types): derivar contrato de cierre de prevencion y regenerar tipos OpenAPI (H78) |
| `CP-H78-WEB-07` | Envío exitoso desde `ModalCerrarEventoPrevencion`, notificación Toast con balance y soporte de `patrullasLiberadas` | Integración / Flujo (CA-2 / CA-3) | UI / Modal | Crítica | Resumen válido (`>= 10` caracteres) y consumos dentro de rango en `ModalCerrarEventoPrevencion`. | `{ resumenCierre: 'Se completó la limpieza de sumideros y el dragado del canal.', consumos: [{ recursoId: '...0001', cantidadConsumida: 7 }, { recursoId: '...0009', cantidadConsumida: 0 }] }` | Invoca `cerrarEventoPrevencion`, emite toast con total restituido (`4 unidades`) y unidades liberadas (`patrullasLiberadas` / `cuadrillasLiberadas`), ejecuta `onSuccess` y `onClose`. | Flujo completado en `ModalCerrarEventoPrevencion.test.tsx` (`7/7`): llamada exacta al servicio, toast `"Se restituyeron 4 unidades"`, patrulla liberada y callbacks ejecutados. | **APROBADO** | 17/12/2026 21:46 | 18/12/2026 01:45 | fix(web): resolver defectos QA del cierre de prevencion (H78) |
| `CP-H78-WEB-08` | Manejo concurrente de `409 Conflict` y `404 Not Found` con bloqueo de reenvío en `ModalCerrarEventoPrevencion` | Concurrencia / Errores | UI / Modal | Alta | Petición de cierre rechazada con `409 ESTADO_BLOQUEADO` o `404 Not Found` desde la API. | Error `409` `"Solo es posible finalizar..."` y error `404` `"Evento no encontrado."` | Muestra alerta de error, ejecuta `onConflictoEstado` / `onNotFound`, emite toast de error y deshabilita controles de confirmación. | Botón `"Confirmar y Finalizar Mitigación"` queda `disabled` tras `409`, se muestran errores y callbacks son invocados (`ModalCerrarEventoPrevencion.test.tsx`). | **APROBADO** | 17/12/2026 21:46 | 18/12/2026 01:45 | feat(web): agregar accion Finalizar Mitigacion y modal de cierre de prevencion (H78) |
| `CP-H78-WEB-09` | Mapeo de peticiones y códigos HTTP (`200`, `400`, `403`, `404`, `409`) y campos de cierre en `prevencionService` | Pruebas Unitarias | Service / DAL | Crítica | Suite `src/services/__tests__/prevencionService.test.ts` ejecutada en Vitest. | `POST /api/eventos-atp/prevencion/{id}/cerrar` y `GET /api/eventos-atp/prevencion/{id}` con mocks HTTP | Retorna respuesta `200`, mapea `fechaCierre`/`observacionesCierre`/`cerradoPorId` y `fieldErrors` en `400`, clasifica `409` como `ESTADO_BLOQUEADO`, propaga `404` y exige `prevencion:eventos:cerrar` en `403`. | `25/25` pruebas de `prevencionService.test.ts` aprobadas en `16ms`. | **APROBADO** | 17/12/2026 21:46 | 18/12/2026 01:45 | fix(web): resolver defectos QA del cierre de prevencion (H78) |
| `CP-H78-WEB-10` | Derivación estricta de tipos OpenAPI para `POST /api/eventos-atp/prevencion/{id}/cerrar` incluyendo `patrullasLiberadas` | Contrato OpenAPI | Tipos / Arquitectura | Crítica | Comparación de `src/types/api-generated.d.ts` (L9720–9960) y `src/types/evento-prevencion.ts` (L57–65) frente a `sgrai-api`. | `CerrarEventoPrevencionInputDTO`, `CerrarEventoPrevencionResponseDTO`, `CerrarEventoPrevencionData` | Tipos derivados directamente de `paths['/api/eventos-atp/prevencion/{id}/cerrar']['post']` con `requestBody` requerido y `patrullasLiberadas` sin `as any`. | Paridad exacta verificada en `tsc --noEmit` y en `openapi.json/__tests__/route.test.ts` de `sgrai-api`. | **APROBADO** | 17/12/2026 21:46 | 18/12/2026 01:45 | fix(web): resolver defectos QA del cierre de prevencion (H78) |
| `CP-H78-WEB-11` | Visualización del bloque `"Conclusión Formal de la Mitigación"` en `EventoPrevencionDrawer` y `DetalleEventoPrevencionClient` en `COMPLETADA` | Funcional (CA-3) | UI / Drawer y Ficha | Alta | Evento `COMPLETADA` con `fechaCierre` y `observacionesCierre` recuperados tras cierre o recarga. | `estado: 'COMPLETADA'`, `fechaCierre`, `observacionesCierre`, `cerradoPorId` | Despliega la sección `"Conclusión Formal de la Mitigación"`, fecha formateada y resumen de obras concluidas tanto en Drawer como en ficha completa. | Verificado en `EventoPrevencionDrawer.test.tsx` (`18/18`) y `DetalleEventoPrevencionClient.test.tsx` (`19/19`). | **APROBADO** | 17/12/2026 21:46 | 18/12/2026 01:45 | fix(web): resolver defectos QA del cierre de prevencion (H78) |
| `CP-H78-WEB-12` | Aislamiento de tecla `Escape` sobre `EventoPrevencionDrawer` y bloqueo de cierre de modal durante `isSubmitting` | Usabilidad / A11y | UI / Modal y Drawer | Media | Modal `ModalCerrarEventoPrevencion` abierto sobre `EventoPrevencionDrawer`. | Inspección de `EventoPrevencionDrawer.tsx` (L133–141) y `ModalCerrarEventoPrevencion.tsx` (L264–278) | Pulsar `Escape` con el modal abierto no cierra el Drawer subyacente; `onClose` del modal ignora cierres mientras `isSubmitting === true`. | Guardia `!modalCierreAbierto` en listener `keydown` del Drawer y guardia `if (!isSubmitting) onClose()` verificadas tras el merge con `develop`. | **APROBADO** | 17/12/2026 21:46 | 18/12/2026 01:45 | fix(web): resolver defectos QA del cierre de prevencion (H78) |
| `CP-H78-WEB-13` | Cumplimiento de guía visual institucional (`GEMINI.md`) y manual de usuario `docs/manuals/H78-cerrar-evento-prevencion.md` | Estándar UI / Docs | Estático / Docs | Media | Inspección de los 17 archivos fuente H78, CSS Modules, `layout.tsx` y `docs/manuals/H78-cerrar-evento-prevencion.md`. | `grep -rn "next/font/google" src` y escaneo de emojis Unicode en código fuente H78 | `0` imports `next/font/google`, `0` emojis Unicode, esquinas rectas `0px`, componentes institucionales y manual con flujos y códigos HTTP documentados. | `0` imports de `next/font/google`, `0` emojis Unicode detectados en los 17 archivos H78; guía visual y manual conformes (assets PNG y actualización `101` → `105` en seguimiento). | **APROBADO** | 17/12/2026 21:46 | 18/12/2026 01:45 | docs(web): agregar manual de usuario y casos de prueba de cierre de prevencion (H78) |
| `CP-H78-WEB-14` | Análisis estático ESLint, chequeo TypeScript (`tsc --noEmit`) y compilación productiva Next.js post-merge | Estándar / Build | Repositorio | Crítica | Caché `.next` limpia antes de generar tipos de rutas y compilar tras integrar `develop` y fixes H78. | `npm run lint && rm -rf .next && npx next typegen && npx tsc --noEmit --project tsconfig.json && npm run build` | `0` errores ESLint, `0` errores TypeScript y generación exitosa de todas las rutas estáticas/dinámicas. | `npm run lint` (`exit 0`, `0` warnings), `tsc --noEmit` (`exit 0`) y `npm run build` exitoso generando `56/56` rutas estáticas en `1683ms`. | **APROBADO** | 17/12/2026 21:46 | 18/12/2026 01:45 | fix(web): resolver defectos QA del cierre de prevencion (H78) |
| `CP-H78-WEB-15` | Regresión global de `sgrai-web` (`npx vitest run`) y validación completa en `sgrai-api` post-fixes | Regresión / Contrato | Suites Completas | Crítica | Dependencias instaladas en `sgrai-web` y `sgrai-api` en rama `feature/H78-cerrar-evento-prevencion` actualizada. | `npx vitest run` en `sgrai-web` y `sgrai-api` (incluidas `7` suites focalizadas HU-78 en backend) | `100%` de las suites web y backend aprobadas sin regresiones. | `sgrai-web`: `226/226` archivos (`1868/1868` tests en `65.64s`); `sgrai-api`: `222/222` archivos (`1982/1982` tests en `16.68s`) y `7/7` focalizadas (`76/76` en `1.81s`). | **APROBADO** | 17/12/2026 21:46 | 18/12/2026 01:45 | fix(web): resolver defectos QA del cierre de prevencion (H78) |
| `CP-H78-WEB-16` | Recepción WebSocket en Centro de Mando (`prevencion:actualizada` `CERRADA` y `punto_critico:actualizado`) y retiro del mapa en `KanbanBoard` | Tiempo Real / Mapa (CA-4) | Integración / UI | Crítica | `KanbanBoard` montado en vista de mapa con evento preventivo activo y mock de `usePrevencionSocket` + `ToastProvider`. | Emisión de `prevencion:actualizada` (`accion: 'CERRADA'`) y `punto_critico:actualizado` (`accion: 'EVENTO_PREVENCION_CERRADO'`) | Al iniciar filtra eventos terminales y al recibir cualquiera de ambos sockets retira el marcador de `eventosPrevencion`, recarga patrullas/cuadrillas y deduplica toast. | `2/2` pruebas nuevas aprobadas en `src/components/mando/__tests__/KanbanBoard.h78.test.tsx` (`240ms`), más verificación de guardia en `MapaOperativoMandoInner.tsx`. | **APROBADO** | 18/12/2026 01:45 | 18/12/2026 01:45 | fix(web): resolver defectos QA del cierre de prevencion (H78) |

---

## 4. Bloque TSV para Hoja de Cálculo

````tsv
ID Caso	Título del Caso de Prueba	Tipo de Prueba	Nivel	Prioridad	Precondición	Datos de Prueba (Payload / Headers / Query)	Resultado Esperado	Resultado Obtenido	Estado	Fecha / Hora Ejecución	Fecha / Hora Re-Test	Solución / Commit
BUG-H78-WEB-01	Integración limpia con origin/develop y evaluación RBAC Fail-Closed JWT en EventosPrevencionView y EventoPrevencionDrawer	Integración / Seguridad RBAC	Rama Git / Vista	Crítica	Rama feature/H78-cerrar-evento-prevencion sincronizada con origin/develop; AuthContext en cargando: true.	git merge-tree --write-tree HEAD origin/develop y montaje de EventosPrevencionView durante carga JWT	Merge sin conflictos (0); EventosPrevencionView usa hooks JWT (useEstadoSesionEventoAtp, usePuedeLeerPrevencion, usePuedeEditarPrevencion, usePuedeCerrarPrevencion) y EventoPrevencionDrawer conserva hayModalAbierto y actualizadoPorId.	git merge-tree con 0 conflictos; EventosPrevencionView.tsx retorna null en carga JWT evaluando todos los permisos en modo Fail-Closed; EventoPrevencionDrawer.tsx preserva hayModalAbierto y actualizadoPorId (7/7 en EventosPrevencionView.test.tsx).	CORREGIDO	17/12/2026 21:46	18/12/2026 01:45	fix(web): resolver defectos QA del cierre de prevencion (H78)
BUG-H78-WEB-02	Hidratación de esIndividual en EventoPrevencionDrawer y consolidación por recursoId duplicado en ModalCerrarEventoPrevencion y ficha	Integración / Contrato API	UI / Drawer y Modal	Alta	Evento EN_EJECUCION con activo individual (esIndividual: true) abierto desde Drawer, o evento con múltiples filas del mismo recursoId.	Respuesta de detalle con Camioneta Municipal (esIndividual: true); o recursos con 2 entradas para recursoId = '0000...0001' (5 + 5)	Drawer hidrata obtenerEventoPrevencion(id), bloquea el botón mientras carga y consolida recursos por recursoId evitando key duplicadas y fallo superRefine.	Hidratación y bloqueo en 0 validados en EventoPrevencionDrawer.test.tsx (18/18); consolidación a max=10/15 sin duplicar key ni consumo verificada en ModalCerrarEventoPrevencion.test.tsx (7/7) y DetalleEventoPrevencionClient.test.tsx (19/19).	CORREGIDO	17/12/2026 21:46	18/12/2026 01:45	fix(web): resolver defectos QA del cierre de prevencion (H78)
BUG-H78-WEB-03	Preservación de fechaCierre, observacionesCierre y cerradoPorId en prevencionService y discriminación de Toast de cierre en DetalleEventoPrevencionClient	Contrato API / Funcional	Service / Vista	Alta	Evento cerrado (COMPLETADA) en /eventos-atp/prevencion/[id] o evento en ejecución recibiendo cierre local o vía WebSocket.	GET /api/eventos-atp/prevencion/{id} con metadatos de cierre y socket prevencion:actualizada (accion: 'CERRADA')	obtenerEventoPrevencion mapea los 3 campos preservando "Conclusión Formal de la Mitigación" y onPrevencionActualizada suprime toast propio y no muestra "nueva asignación" en cierres.	Campos mapeados y verificados en prevencionService.test.ts (25/25); persistencia post-recarga y mensaje correcto de cierre por WebSocket verificados en DetalleEventoPrevencionClient.test.tsx (19/19).	CORREGIDO	17/12/2026 21:46	18/12/2026 01:45	fix(web): resolver defectos QA del cierre de prevencion (H78)
BUG-H78-WEB-04	Recepción de punto_critico:actualizado, retiro del mapa en KanbanBoard, humanización de MITIGACION_CONCLUIDA y sincronización en Drawer	Tiempo Real / Integridad ICS	Socket / UI	Alta	Centro de Mando conectado a Socket.io; misión cerrada con MITIGACION_CONCLUIDA; Drawer bajo filtro o transición remota a CANCELADA.	Socket punto_critico:actualizado (accion: 'EVENTO_PREVENCION_CERRADO'), prevencion:actualizada (accion: 'CERRADA') e hito MITIGACION_CONCLUIDA	Retiro inmediato del evento cerrado del mapa, refresco de patrullas/cuadrillas, hito legible "Mitigación Concluida", sincronización de unidad en Drawer y autocierre ante CANCELADA.	Verificado en KanbanBoard.h78.test.tsx (2/2), usePrevencionSocket.test.ts (9/9), misionHitos.test.ts (5/5), EventosPrevencionView.tsx (L321-371) y EventoPrevencionDrawer.test.tsx (18/18).	CORREGIDO	17/12/2026 21:46	18/12/2026 01:45	fix(web): resolver defectos QA del cierre de prevencion (H78)
BUG-H78-WEB-05	Cobertura unitaria H78 en DetalleEventoPrevencionClient.test.tsx, cero warnings act(...) en Drawer y registro de permiso en catálogo base	Calidad de Pruebas / RBAC	Tests / Config	Media	Ejecución de suites Vitest del módulo e inspección de seguridad.ts / seguridadService.ts.	npx vitest run sobre DetalleEventoPrevencionClient.test.tsx, EventoPrevencionDrawer.test.tsx y seguridadService.test.ts	DetalleEventoPrevencionClient.test.tsx cubre flujo H78; 0 warnings act(...) en EventoPrevencionDrawer.test.tsx; prevencion:eventos:cerrar registrado en catálogos.	4 pruebas H78 aprobadas en DetalleEventoPrevencionClient.test.tsx (19/19); 0 warnings act(...) en EventoPrevencionDrawer.test.tsx (18/18); permiso validado en seguridadService.test.ts (25/25).	CORREGIDO	17/12/2026 21:46	18/12/2026 01:45	fix(web): resolver defectos QA del cierre de prevencion (H78)
CP-H78-WEB-01	Visualización y apertura del modal desde el botón "Finalizar Mitigación" en EventoPrevencionDrawer para evento EN_EJECUCION	Funcional (CA-1 / CA-2)	UI / Drawer	Crítica	Usuario con permiso prevencion:eventos:cerrar abre Drawer sobre evento EN_EJECUCION tras hidratar detalle.	evento = { id: 'ev-h78', codigo: 'PREV-2026-0078', estado: 'EN_EJECUCION' }, puedeCerrar: true	Muestra botón "Finalizar Mitigación" habilitado y al hacer clic abre el modal "Finalizar Mitigación del Evento Preventivo".	Botón habilitado tras hidratación y modal desplegado con resumen y balance en EventoPrevencionDrawer.test.tsx (18/18 passing).	APROBADO	17/12/2026 21:46	18/12/2026 01:45	feat(web): agregar accion Finalizar Mitigacion y modal de cierre de prevencion (H78)
CP-H78-WEB-02	Ocultamiento del botón "Finalizar Mitigación" sin permiso o cuando el evento no está EN_EJECUCION	Seguridad RBAC / Regla de Negocio (CA-1)	UI / Drawer y Ficha	Crítica	Drawer y ficha DetalleEventoPrevencionClient evaluados con puedeCerrar: false o estados COMPLETADA / CANCELADA.	puedeCerrar = false con estado: 'EN_EJECUCION'; luego puedeCerrar = true con COMPLETADA y CANCELADA	El botón "Finalizar Mitigación" no se renderiza en el DOM en ninguno de los escenarios restringidos.	Botón ausente del DOM tanto en EventoPrevencionDrawer.test.tsx (18/18) como en DetalleEventoPrevencionClient.test.tsx (19/19).	APROBADO	17/12/2026 21:46	18/12/2026 01:45	feat(web): agregar accion Finalizar Mitigacion y modal de cierre de prevencion (H78)
CP-H78-WEB-03	Política Fail-Closed en hook usePuedeCerrarPrevencion para AuthContext (ADMIN/ADMINISTRADOR) y fallback simulado	Seguridad RBAC	Hook	Crítica	Hook evaluado sin proveedores, con AuthContext.cargando = true, autenticado con/sin permiso, roles admin y simulación.	AuthContext = null; cargando: true; permisos: ['prevencion:eventos:cerrar']; rolCodigo: 'ADMIN'/'ADMINISTRADOR'; SimulatedSessionContext	Retorna false sin proveedor, durante carga o sin permiso; retorna true con permiso prevencion:eventos:cerrar o rol Administrador.	7/7 pruebas unitarias aprobadas en src/hooks/__tests__/usePuedeCerrarPrevencion.test.ts (26ms).	APROBADO	17/12/2026 21:46	18/12/2026 01:45	fix(web): resolver defectos QA del cierre de prevencion (H78)
CP-H78-WEB-04	Inicialización de consumos en 0 y cálculo dinámico de restitución por recurso y totales en ModalCerrarEventoPrevencion	Funcional / UX (CA-2)	UI / Modal	Alta	Modal abierto sobre evento con Sacos de Arena (10 asignados) y Camioneta Municipal (1 asignado, esIndividual: true).	Cambio de input Cantidad consumida de Sacos de Arena de 0 a 7	Consumos iniciales en 0; fila actualiza a restituir a 3 un. y la barra resumen calcula asignación, consumo y devolución total.	Valores iniciales en 0, cálculo en vivo 3 un. y barra "A restituir a bodega:" verificados en ModalCerrarEventoPrevencion.test.tsx (7/7).	APROBADO	17/12/2026 21:46	18/12/2026 01:45	feat(web): agregar accion Finalizar Mitigacion y modal de cierre de prevencion (H78)
CP-H78-WEB-05	Bloqueo de consumo en 0 y etiqueta "Activo" para activos individuales con esIndividual: true	Regla de Negocio / UI (CA-3)	UI / Modal y Drawer	Alta	Modal abierto desde prueba directa o tras hidratación de EventoPrevencionDrawer con activo esIndividual: true.	Recurso { recursoId: '0000...0009', nombre: 'Camioneta Municipal', esIndividual: true, cantidadAsignada: 1 }	El input queda disabled con valor 0, max={0}, badge "Activo" y nota "Se restituye íntegro (no consumible)".	Verificado de extremo a extremo en ModalCerrarEventoPrevencion.test.tsx (7/7), EventoPrevencionDrawer.test.tsx (18/18) y DetalleEventoPrevencionClient.test.tsx (19/19).	APROBADO	17/12/2026 21:46	18/12/2026 01:45	fix(web): resolver defectos QA del cierre de prevencion (H78)
CP-H78-WEB-06	Validación local Zod en cerrarEventoPrevencionSchema impidiendo resumen < 10 caracteres o consumo superior al asignado	Validación / Negocio (CA-2)	UI / Modal y Schema	Crítica	Modal de cierre abierto con 10 unidades asignadas de Sacos de Arena.	resumenCierre: 'Corto'; luego resumen válido + cantidadConsumida: 11	Intercepta el envío localmente mostrando mensajes de error y sin invocar cerrarEventoPrevencion.	Ambos escenarios bloquean el envío, muestran "al menos 10 caracteres" y "No puede superar las 10 unidades asignadas" sin invocar el servicio.	APROBADO	17/12/2026 21:46	18/12/2026 01:45	feat(types): derivar contrato de cierre de prevencion y regenerar tipos OpenAPI (H78)
CP-H78-WEB-07	Envío exitoso desde ModalCerrarEventoPrevencion, notificación Toast con balance y soporte de patrullasLiberadas	Integración / Flujo (CA-2 / CA-3)	UI / Modal	Crítica	Resumen válido (>= 10 caracteres) y consumos dentro de rango en ModalCerrarEventoPrevencion.	{ resumenCierre: 'Se completó la limpieza de sumideros y el dragado del canal.', consumos: [{ recursoId: '...0001', cantidadConsumida: 7 }, { recursoId: '...0009', cantidadConsumida: 0 }] }	Invoca cerrarEventoPrevencion, emite toast con total restituido (4 unidades) y unidades liberadas (patrullasLiberadas / cuadrillasLiberadas), ejecuta onSuccess y onClose.	Flujo completado en ModalCerrarEventoPrevencion.test.tsx (7/7): llamada exacta al servicio, toast "Se restituyeron 4 unidades", patrulla liberada y callbacks ejecutados.	APROBADO	17/12/2026 21:46	18/12/2026 01:45	fix(web): resolver defectos QA del cierre de prevencion (H78)
CP-H78-WEB-08	Manejo concurrente de 409 Conflict y 404 Not Found con bloqueo de reenvío en ModalCerrarEventoPrevencion	Concurrencia / Errores	UI / Modal	Alta	Petición de cierre rechazada con 409 ESTADO_BLOQUEADO o 404 Not Found desde la API.	Error 409 "Solo es posible finalizar..." y error 404 "Evento no encontrado."	Muestra alerta de error, ejecuta onConflictoEstado / onNotFound, emite toast de error y deshabilita controles de confirmación.	Botón "Confirmar y Finalizar Mitigación" queda disabled tras 409, se muestran errores y callbacks son invocados (ModalCerrarEventoPrevencion.test.tsx).	APROBADO	17/12/2026 21:46	18/12/2026 01:45	feat(web): agregar accion Finalizar Mitigacion y modal de cierre de prevencion (H78)
CP-H78-WEB-09	Mapeo de peticiones y códigos HTTP (200, 400, 403, 404, 409) y campos de cierre en prevencionService	Pruebas Unitarias	Service / DAL	Crítica	Suite src/services/__tests__/prevencionService.test.ts ejecutada en Vitest.	POST /api/eventos-atp/prevencion/{id}/cerrar y GET /api/eventos-atp/prevencion/{id} con mocks HTTP	Retorna respuesta 200, mapea fechaCierre/observacionesCierre/cerradoPorId y fieldErrors en 400, clasifica 409 como ESTADO_BLOQUEADO, propaga 404 y exige prevencion:eventos:cerrar en 403.	25/25 pruebas de prevencionService.test.ts aprobadas en 16ms.	APROBADO	17/12/2026 21:46	18/12/2026 01:45	fix(web): resolver defectos QA del cierre de prevencion (H78)
CP-H78-WEB-10	Derivación estricta de tipos OpenAPI para POST /api/eventos-atp/prevencion/{id}/cerrar incluyendo patrullasLiberadas	Contrato OpenAPI	Tipos / Arquitectura	Crítica	Comparación de src/types/api-generated.d.ts (L9720-9960) y src/types/evento-prevencion.ts (L57-65) frente a sgrai-api.	CerrarEventoPrevencionInputDTO, CerrarEventoPrevencionResponseDTO, CerrarEventoPrevencionData	Tipos derivados directamente de paths['/api/eventos-atp/prevencion/{id}/cerrar']['post'] con requestBody requerido y patrullasLiberadas sin as any.	Paridad exacta verificada en tsc --noEmit y en openapi.json/__tests__/route.test.ts de sgrai-api.	APROBADO	17/12/2026 21:46	18/12/2026 01:45	fix(web): resolver defectos QA del cierre de prevencion (H78)
CP-H78-WEB-11	Visualización del bloque "Conclusión Formal de la Mitigación" en EventoPrevencionDrawer y DetalleEventoPrevencionClient en COMPLETADA	Funcional (CA-3)	UI / Drawer y Ficha	Alta	Evento COMPLETADA con fechaCierre y observacionesCierre recuperados tras cierre o recarga.	estado: 'COMPLETADA', fechaCierre, observacionesCierre, cerradoPorId	Despliega la sección "Conclusión Formal de la Mitigación", fecha formateada y resumen de obras concluidas tanto en Drawer como en ficha completa.	Verificado en EventoPrevencionDrawer.test.tsx (18/18) y DetalleEventoPrevencionClient.test.tsx (19/19).	APROBADO	17/12/2026 21:46	18/12/2026 01:45	fix(web): resolver defectos QA del cierre de prevencion (H78)
CP-H78-WEB-12	Aislamiento de tecla Escape sobre EventoPrevencionDrawer y bloqueo de cierre de modal durante isSubmitting	Usabilidad / A11y	UI / Modal y Drawer	Media	Modal ModalCerrarEventoPrevencion abierto sobre EventoPrevencionDrawer.	Inspección de EventoPrevencionDrawer.tsx (L133-141) y ModalCerrarEventoPrevencion.tsx (L264-278)	Pulsar Escape con el modal abierto no cierra el Drawer subyacente; onClose del modal ignora cierres mientras isSubmitting === true.	Guardia !modalCierreAbierto en listener keydown del Drawer y guardia if (!isSubmitting) onClose() verificadas tras el merge con develop.	APROBADO	17/12/2026 21:46	18/12/2026 01:45	fix(web): resolver defectos QA del cierre de prevencion (H78)
CP-H78-WEB-13	Cumplimiento de guía visual institucional (GEMINI.md) y manual de usuario docs/manuals/H78-cerrar-evento-prevencion.md	Estándar UI / Docs	Estático / Docs	Media	Inspección de los 17 archivos fuente H78, CSS Modules, layout.tsx y docs/manuals/H78-cerrar-evento-prevencion.md.	grep -rn "next/font/google" src y escaneo de emojis Unicode en código fuente H78	0 imports next/font/google, 0 emojis Unicode, esquinas rectas 0px, componentes institucionales y manual con flujos y códigos HTTP documentados.	0 imports de next/font/google, 0 emojis Unicode detectados en los 17 archivos H78; guía visual y manual conformes (assets PNG y actualización 101 -> 105 en seguimiento).	APROBADO	17/12/2026 21:46	18/12/2026 01:45	docs(web): agregar manual de usuario y casos de prueba de cierre de prevencion (H78)
CP-H78-WEB-14	Análisis estático ESLint, chequeo TypeScript (tsc --noEmit) y compilación productiva Next.js post-merge	Estándar / Build	Repositorio	Crítica	Caché .next limpia antes de generar tipos de rutas y compilar tras integrar develop y fixes H78.	npm run lint && rm -rf .next && npx next typegen && npx tsc --noEmit --project tsconfig.json && npm run build	0 errores ESLint, 0 errores TypeScript y generación exitosa de todas las rutas estáticas/dinámicas.	npm run lint (exit 0, 0 warnings), tsc --noEmit (exit 0) y npm run build exitoso generando 56/56 rutas estáticas en 1683ms.	APROBADO	17/12/2026 21:46	18/12/2026 01:45	fix(web): resolver defectos QA del cierre de prevencion (H78)
CP-H78-WEB-15	Regresión global de sgrai-web (npx vitest run) y validación completa en sgrai-api post-fixes	Regresión / Contrato	Suites Completas	Crítica	Dependencias instaladas en sgrai-web y sgrai-api en rama feature/H78-cerrar-evento-prevencion actualizada.	npx vitest run en sgrai-web y sgrai-api (incluidas 7 suites focalizadas HU-78 en backend)	100% de las suites web y backend aprobadas sin regresiones.	sgrai-web: 226/226 archivos (1868/1868 tests en 65.64s); sgrai-api: 222/222 archivos (1982/1982 tests en 16.68s) y 7/7 focalizadas (76/76 en 1.81s).	APROBADO	17/12/2026 21:46	18/12/2026 01:45	fix(web): resolver defectos QA del cierre de prevencion (H78)
CP-H78-WEB-16	Recepción WebSocket en Centro de Mando (prevencion:actualizada CERRADA y punto_critico:actualizado) y retiro del mapa en KanbanBoard	Tiempo Real / Mapa (CA-4)	Integración / UI	Crítica	KanbanBoard montado en vista de mapa con evento preventivo activo y mock de usePrevencionSocket + ToastProvider.	Emisión de prevencion:actualizada (accion: 'CERRADA') y punto_critico:actualizado (accion: 'EVENTO_PREVENCION_CERRADO')	Al iniciar filtra eventos terminales y al recibir cualquiera de ambos sockets retira el marcador de eventosPrevencion, recarga patrullas/cuadrillas y deduplica toast.	2/2 pruebas nuevas aprobadas en src/components/mando/__tests__/KanbanBoard.h78.test.tsx (240ms), más verificación de guardia en MapaOperativoMandoInner.tsx.	APROBADO	18/12/2026 01:45	18/12/2026 01:45	fix(web): resolver defectos QA del cierre de prevencion (H78)
````

---

## 5. Guía de Ejecución Paso a Paso y Evidencia Replicable (Re-Test Final)

### 5.1 Pruebas Automatizadas (Vitest)

#### Comando 1: Ejecución focalizada del filtro `"H78"` (`ModalCerrarEventoPrevencion`, `usePuedeCerrarPrevencion`, `prevencionService`)
```bash
CI=true npx vitest run \
  src/components/mando/prevencion/__tests__/ModalCerrarEventoPrevencion.test.tsx \
  src/hooks/__tests__/usePuedeCerrarPrevencion.test.ts \
  src/services/__tests__/prevencionService.test.ts \
  -t "H78"
```

**Evidencia real observada en Re-Test:**
```text
 ✓ src/services/__tests__/prevencionService.test.ts (25 tests | 21 skipped) 10ms
 ✓ src/hooks/__tests__/usePuedeCerrarPrevencion.test.ts (7 tests) 26ms
 ✓ src/components/mando/prevencion/__tests__/ModalCerrarEventoPrevencion.test.tsx (7 tests) 326ms

 Test Files  3 passed (3)
      Tests  18 passed | 21 skipped (39)
   Duration  1.62s
```

#### Comando 2: Ejecución por filtro `"Finalizar Mitigación"` sobre todo el repositorio
```bash
CI=true npm test -- -t "Finalizar Mitigación"
```

**Evidencia real observada en Re-Test:**
```text
 ✓ src/components/prevencion/__tests__/DetalleEventoPrevencionClient.test.tsx (19 tests | 15 skipped) 724ms
 ✓ src/components/mando/prevencion/__tests__/EventoPrevencionDrawer.test.tsx (18 tests | 11 skipped) 411ms

 Test Files  2 passed | 224 skipped (226)
      Tests  11 passed | 1857 skipped (1868)
   Duration  59.47s
```

#### Comando 3: Suite focalizada completa de Prevención, Centro de Mando H78, Seguridad e Hitos (`11` archivos)
```bash
CI=true npx vitest run \
  src/components/mando/prevencion/__tests__/ModalCerrarEventoPrevencion.test.tsx \
  src/components/mando/prevencion/__tests__/EventoPrevencionDrawer.test.tsx \
  src/components/mando/prevencion/__tests__/EventosPrevencionView.test.tsx \
  src/components/prevencion/__tests__/DetalleEventoPrevencionClient.test.tsx \
  src/components/mando/__tests__/KanbanBoard.h78.test.tsx \
  src/hooks/__tests__/usePuedeCerrarPrevencion.test.ts \
  src/hooks/__tests__/usePrevencionSocket.test.ts \
  src/hooks/__tests__/useEventosPrevencion.test.ts \
  src/services/__tests__/prevencionService.test.ts \
  src/services/__tests__/seguridadService.test.ts \
  src/lib/utils/__tests__/misionHitos.test.ts
```

**Evidencia real observada en Re-Test:**
```text
 ✓ src/components/mando/prevencion/__tests__/ModalCerrarEventoPrevencion.test.tsx (7 tests) 316ms
 ✓ src/hooks/__tests__/useEventosPrevencion.test.ts (7 tests) 713ms
 ✓ src/components/mando/prevencion/__tests__/EventoPrevencionDrawer.test.tsx (18 tests) 738ms
 ✓ src/hooks/__tests__/usePuedeCerrarPrevencion.test.ts (7 tests) 23ms
 ✓ src/components/prevencion/__tests__/DetalleEventoPrevencionClient.test.tsx (19 tests) 1517ms
 ✓ src/hooks/__tests__/usePrevencionSocket.test.ts (9 tests) 49ms
 ✓ src/components/mando/prevencion/__tests__/EventosPrevencionView.test.tsx (7 tests) 509ms
 ✓ src/lib/utils/__tests__/misionHitos.test.ts (5 tests) 17ms
 ✓ src/services/__tests__/prevencionService.test.ts (25 tests) 16ms
 ✓ src/services/__tests__/seguridadService.test.ts (25 tests) 14ms
 ✓ src/components/mando/__tests__/KanbanBoard.h78.test.tsx (2 tests) 240ms

 Test Files  11 passed (11)
      Tests  131 passed (131)
   Duration  5.25s (0 advertencias act(...) en stderr)
```

#### Comando 4: Suites de regresión global (`sgrai-web` y `sgrai-api`) + contrato backend focalizado
```bash
CI=true npx vitest run --reporter=dot
```
```bash
(cd ../api && CI=true npx vitest run \
  src/app/api/eventos-atp/prevencion/[id]/cerrar \
  src/modules/eventos-atp/__tests__/evento-prevencion.cerrar.service.test.ts \
  src/modules/eventos-atp/__tests__/evento-prevencion.cerrar.repository.test.ts \
  src/lib/db/migrations/__tests__/105_evento_prevencion_cierre.test.ts \
  src/lib/socket/__tests__/socket-rooms.test.ts \
  src/app/openapi.json/__tests__/route.test.ts \
  src/modules/misiones/__tests__/mision-aceptar.repository.test.ts)
(cd ../api && CI=true npx vitest run --reporter=dot)
```

**Evidencia real observada en Re-Test:**
```text
sgrai-web (global)      -> Test Files 226 passed (226) | Tests 1868 passed (1868) | Duration 65.64s
sgrai-api (focalizada)  -> Test Files   7 passed (7)   | Tests   76 passed (76)   | Duration  1.81s
sgrai-api (global)      -> Test Files 222 passed (222) | Tests 1982 passed (1982) | Duration 16.68s
```

---

### 5.2 Análisis Estático, Tipado, Compilación y Verificación de Merge

```bash
npm run lint
rm -rf .next && npx next typegen && npx tsc --noEmit --project tsconfig.json
npm run build
grep -rn "next/font/google" src || echo "OK: sin Google Fonts"
git merge-tree --write-tree HEAD origin/develop >/dev/null 2>&1 && echo "WEB_MERGE_CONFLICTS=0"
(cd ../api && npm run lint && npx next typegen && npx tsc --noEmit && git merge-tree --write-tree HEAD origin/develop >/dev/null 2>&1 && echo "API_MERGE_CONFLICTS=0")
```

**Evidencia real observada en Re-Test:**
```text
sgrai-web npm run lint: Exit code 0 (0 errores, 0 advertencias)
sgrai-web next typegen && tsc --noEmit: Exit code 0 (0 errores)
sgrai-web npm run build: Exit code 0 — Compiled successfully in 19.0s, Finished TypeScript in 11.2s, Generating static pages (56/56) in 1683ms
next/font/google: OK: sin Google Fonts
WEB_MERGE_CONFLICTS=0
sgrai-api lint + typegen + tsc --noEmit: Exit code 0
API_MERGE_CONFLICTS=0
```

---

### 5.3 Referencia de Contrato HTTP/JSON (`POST /api/eventos-atp/prevencion/{id}/cerrar`)

> Los comandos `curl` siguientes documentan el contrato vigente en `sgrai-api` (`POST /api/eventos-atp/prevencion/[id]/cerrar`) consumido por `cerrarEventoPrevencion()` en `src/services/prevencionService.ts` y alineado con `src/types/api-generated.d.ts` (líneas 9720–9960). Durante el ciclo de Re-Test no se encontró una instancia local de `sgrai-api` ni PostgreSQL activa en puertos `3001`/`4001`, por lo que las respuestas mostradas se corresponden con los esquemas OpenAPI y las `76/76` pruebas focalizadas de `sgrai-api`.

#### Escenario A: Cierre exitoso de evento preventivo con restitución mixta y liberación de unidades (`200 OK`)
```bash
curl -i -X POST "http://localhost:3001/api/eventos-atp/prevencion/80000000-0000-4000-8000-000000000001/cerrar" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN_JWT_ENCARGADO>" \
  -d '{
    "resumenCierre": "Se completó la limpieza de sumideros y el dragado del canal; cuadrilla y herramientas liberadas.",
    "consumos": [
      {
        "recursoId": "00000000-0000-4000-8000-000000000001",
        "cantidadConsumida": 7
      },
      {
        "recursoId": "00000000-0000-4000-8000-000000000009",
        "cantidadConsumida": 0
      }
    ]
  }'
```

**Respuesta HTTP/JSON esperada (`200 OK`):**
```json
{
  "message": "Evento de prevención finalizado exitosamente.",
  "data": {
    "evento": {
      "id": "80000000-0000-4000-8000-000000000001",
      "codigo": "PREV-2026-0001",
      "nombre": "Limpieza de sumideros en Angachilla",
      "estado": "COMPLETADA",
      "fechaCierre": "2026-12-18T01:40:00.000Z",
      "observacionesCierre": "Se completó la limpieza de sumideros y el dragado del canal; cuadrilla y herramientas liberadas.",
      "cerradoPorId": "00000000-0000-4000-8000-000000000003"
    },
    "recursosRestituidos": [
      {
        "recursoId": "00000000-0000-4000-8000-000000000001",
        "nombre": "Sacos de Arena",
        "esIndividual": false,
        "cantidadAsignada": 10,
        "cantidadConsumida": 7,
        "cantidadDevuelta": 3,
        "cantidadInventario": 43,
        "cantidadEnUso": 0,
        "estadoRecurso": "DISPONIBLE"
      },
      {
        "recursoId": "00000000-0000-4000-8000-000000000009",
        "nombre": "Camioneta Municipal",
        "esIndividual": true,
        "cantidadAsignada": 1,
        "cantidadConsumida": 0,
        "cantidadDevuelta": 1,
        "cantidadInventario": 1,
        "cantidadEnUso": 0,
        "estadoRecurso": "DISPONIBLE"
      }
    ],
    "misionesCerradas": [
      {
        "id": "60000000-0000-4000-8000-000000000001",
        "codigo": "MIS-2026-0045",
        "estado": "COMPLETADA"
      }
    ],
    "patrullaLiberada": {
      "id": "50000000-0000-4000-8000-000000000001",
      "nombre": "Patrulla Alfa",
      "estado": "DISPONIBLE"
    },
    "patrullasLiberadas": [
      {
        "id": "50000000-0000-4000-8000-000000000001",
        "nombre": "Patrulla Alfa",
        "estado": "DISPONIBLE"
      }
    ],
    "cuadrillasLiberadas": [
      {
        "id": "70000000-0000-4000-8000-000000000001",
        "nombre": "Cuadrilla Mitigación Sur",
        "estado": "DISPONIBLE"
      }
    ]
  }
}
```

#### Escenario B: Rechazo por consumo > 0 sobre activo individual (`400 Bad Request`)
```bash
curl -i -X POST "http://localhost:3001/api/eventos-atp/prevencion/80000000-0000-4000-8000-000000000001/cerrar" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN_JWT_ENCARGADO>" \
  -d '{
    "resumenCierre": "Intento de cierre declarando consumo sobre activo individual.",
    "consumos": [
      {
        "recursoId": "00000000-0000-4000-8000-000000000009",
        "cantidadConsumida": 1
      }
    ]
  }'
```

**Respuesta HTTP/JSON esperada (`400 Bad Request`):**
```json
{
  "message": "El activo individual \"Camioneta Municipal\" no es consumible y debe restituirse completo (cantidadConsumida debe ser 0)."
}
```

#### Escenario C: Rechazo por estado no cerrable (`409 Conflict`)
```bash
curl -i -X POST "http://localhost:3001/api/eventos-atp/prevencion/80000000-0000-4000-8000-000000000001/cerrar" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN_JWT_ENCARGADO>" \
  -d '{
    "resumenCierre": "Segundo intento concurrente sobre evento ya concluido.",
    "consumos": []
  }'
```

**Respuesta HTTP/JSON esperada (`409 Conflict`):**
```json
{
  "message": "Solo es posible finalizar un evento de prevención en estado EN_EJECUCION (estado actual: COMPLETADA)."
}
```

#### Escenario D: Rechazo RBAC por falta de permiso `prevencion:eventos:cerrar` (`403 Forbidden`) y sesión ausente (`401 Unauthorized`)
```bash
curl -i -X POST "http://localhost:3001/api/eventos-atp/prevencion/80000000-0000-4000-8000-000000000001/cerrar" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN_JWT_SUPERVISOR>" \
  -d '{
    "resumenCierre": "Intento de cierre desde perfil Supervisor sin permiso de escritura.",
    "consumos": []
  }'
```
```bash
curl -i -X POST "http://localhost:3001/api/eventos-atp/prevencion/80000000-0000-4000-8000-000000000001/cerrar" \
  -H "Content-Type: application/json" \
  -d '{
    "resumenCierre": "Intento de cierre sin token de autorización.",
    "consumos": []
  }'
```

**Respuestas HTTP/JSON esperadas:**
```json
// 403 Forbidden
{
  "message": "Acceso denegado. Se requiere el permiso 'prevencion:eventos:cerrar'."
}

// 401 Unauthorized
{
  "message": "Se requiere cabecera de autenticación Authorization: Bearer <token>."
}
```

---

## 6. Matriz de Trazabilidad de Criterios de Aceptación (CA)

| Criterio de Aceptación (CA) | Casos Asociados | Estado QA Re-Test | Observaciones Técnicas Verificadas |
|---|---|:---:|---|
| **CA-1:** En el detalle del evento preventivo, debe estar disponible la acción `'Finalizar Mitigación'`. | `CP-H78-WEB-01`, `CP-H78-WEB-02`, `CP-H78-WEB-03`, `BUG-H78-WEB-01`, `BUG-H78-WEB-05` | **CUMPLIDO** | Disponible únicamente en `EN_EJECUCION` dentro de `EventoPrevencionDrawer` y `DetalleEventoPrevencionClient` bajo evaluación *Fail-Closed* (`usePuedeCerrarPrevencion` / `prevencion:eventos:cerrar`), con `EventosPrevencionView` sincronizado a hooks JWT y `0` conflictos con `origin/develop`. |
| **CA-2:** Al presionar finalizar, se solicita confirmación con un modal de resumen de obras concluidas. | `CP-H78-WEB-04`, `CP-H78-WEB-06`, `CP-H78-WEB-07`, `CP-H78-WEB-08`, `CP-H78-WEB-12`, `BUG-H78-WEB-02` | **CUMPLIDO** | `ModalCerrarEventoPrevencion` exige resumen (`10..2000` caracteres), consolida recursos por `recursoId`, calcula remanentes en tiempo real y bloquea reenvíos ante `409`/`404`. |
| **CA-3:** La API debe transicionar atómicamente: (1) `evento_prevencion.estado = 'COMPLETADA'`, (2) Liberar las cuadrillas/patrullas a `DISPONIBLE`, y (3) Restituir herramientas asignadas. | `CP-H78-WEB-05`, `CP-H78-WEB-09`, `CP-H78-WEB-10`, `CP-H78-WEB-11`, `CP-H78-WEB-15`, `BUG-H78-WEB-02`, `BUG-H78-WEB-03` | **CUMPLIDO** | Drawer hidrata detalle completo (`esIndividual`), protege activos individuales en `0`, `prevencionService` conserva `fechaCierre`, `observacionesCierre` y `cerradoPorId` en ficha/listado y `onCierreExitoso` sincroniza patrulla, cuadrilla y misión liberadas; respaldado por `76/76` pruebas H78 en `sgrai-api`. |
| **CA-4:** El sistema debe emitir la notificación WebSocket `punto_critico:actualizado` al Centro de Mando. | `BUG-H78-WEB-03`, `BUG-H78-WEB-04`, `CP-H78-WEB-16` | **CUMPLIDO** | `usePrevencionSocket` recibe `punto_critico:actualizado` y `prevencion:actualizada`; `KanbanBoard` y `MapaOperativoMandoInner` retiran el evento finalizado del mapa operativo, refrescan patrullas/cuadrillas y deduplican Toasts; `misionHitos.ts` humaniza `MITIGACION_CONCLUIDA` y `DetalleEventoPrevencionClient` distingue cierres de nuevas asignaciones. |
