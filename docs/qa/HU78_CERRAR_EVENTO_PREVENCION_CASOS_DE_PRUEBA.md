# Informe de Auditoría Técnica y Matriz de Casos de Prueba (QA): HU-78 — Finalizar Mitigación de un Evento de Prevención (Frontend Web)

> **Documento Oficial de Aseguramiento de Calidad (QA) — Frontend Web**  
> **Proyecto:** Sistema de Gestión de Recursos para Atención de Incidentes (SGRAI) — Dirección de Gestión de Riesgos de Desastres, Municipalidad de Valdivia.  
> **Módulo:** Centro de Mando / Eventos ATP — Prevención (`sgrai-web` — `/gestion/centro-incidentes?tab=prevencion` y ficha `/eventos-atp/prevencion/[id]`).  
> **Historia de Usuario:** HU-78 — *"Como Encargado quiero declarar concluido un evento de prevención al terminar las faenas de mitigación en el punto crítico, para cerrar la misión preventiva en el sistema, liberar las cuadrillas y reintegrar herramientas al inventario disponible."*  
> **Desarrollador Asignado:** Jonaju1  
> **Servicio Web Auditado:** `sgrai-web` (Next.js 16.3.4 App Router + React 19 + TypeScript + Vitest v3.2.7 + Testing Library + CSS Modules + `openapi-fetch` + Socket.io Client).  
> **Rama Git Evaluada:** `feature/H78-cerrar-evento-prevencion`  
> **Base de Comparación:** `origin/develop`  
> **Issue:** [sgrai-uach/docs#90](https://github.com/sgrai-uach/docs/issues/90)  
> **Commits Evaluados (Conventional Commits):**  
> * `feat(types): derivar contrato de cierre de prevencion y regenerar tipos OpenAPI (H78)`  
> * `feat(web): agregar accion Finalizar Mitigacion y modal de cierre de prevencion (H78)`  
> * `test(web): cubrir modal de cierre, permisos fail-closed y servicio de prevencion (H78)`  
> * `docs(web): agregar manual de usuario y casos de prueba de cierre de prevencion (H78)`  
>  
> **Fecha de Auditoría Inicial QA:** 17 de Diciembre de 2026 21:46  
> **Estado de Certificación:** **RECHAZADO EN AUDITORÍA INICIAL — NO APTO PARA INTEGRACIÓN (15/20 CASOS APROBADOS, 5 DEFECTOS ABIERTOS)**

---

## 1. Resumen Ejecutivo de Auditoría QA

Durante la auditoría técnica inicial ejecutada el `17/12/2026 21:46` sobre la rama `feature/H78-cerrar-evento-prevencion` de `sgrai-web`, se inspeccionó la totalidad de los 17 archivos modificados o incorporados frente a los Criterios de Aceptación (CA-1 a CA-4), el contrato OpenAPI y backend implementado en `sgrai-api` (`feature/H78-cerrar-evento-prevencion`), el estándar visual institucional (`GEMINI.md`) y el estado actual de integración respecto a `origin/develop`.

| Métrica de Calidad | Auditoría Inicial (`17/12/2026 21:46`) | Observaciones Verificadas |
|---|:---:|---|
| **Total de Casos Evaluados en Matriz** | **20** | 5 Defectos Formales (`BUG-H78-WEB-01` a `BUG-H78-WEB-05`) + 15 Casos Funcionales/Técnicos (`CP-H78-WEB-01` a `CP-H78-WEB-15`) |
| **Casos Aprobados** | **15** | 15/15 casos funcionales, contractuales, build y regresión aprobados |
| **Defectos Abiertos (`ABIERTO`)** | **5** | 1 Crítico, 3 Altos y 1 Medio que bloquean la integración en `develop` |
| **Casos Bloqueados (`BLOQUEADO`)** | **0** | Sin bloqueos de ejecución en pruebas unitarias/estáticas |
| **Tasa de Aprobación (% Pass)** | **75.0%** | Requiere corrección y Re-Test antes de aprobar el merge |
| **Suites Focalizadas Prevención / HU-78 (Vitest)** | **8/8 (88 tests)** | `88/88` aprobadas en `2.54s`, con `9` advertencias `act(...)` en `stderr` dentro de `EventoPrevencionDrawer.test.tsx` y `0` pruebas H78 en `DetalleEventoPrevencionClient.test.tsx` |
| **Regresión Completa `sgrai-web` (`npx vitest run`)** | **190/190 (1494 tests)** | 100% de la suite web ejecutada y aprobada en `35.58s` |
| **Suite Contrato Backend `sgrai-api` (HU-78)** | **3/3 (33 tests)** | `101_evento_prevencion_cierre.test.ts` (`4`), `evento-prevencion.cerrar.service.test.ts` (`19`) y `cerrar/__tests__/route.test.ts` (`10`) en `763ms` |
| **Análisis Estático (`npm run lint`)** | **APROBADO (Exit code 0)** | 0 errores y 0 advertencias ESLint |
| **Chequeo de Tipos (`npx next typegen && npx tsc --noEmit`)** | **APROBADO (Exit code 0)** | 0 errores tras limpiar `.next` (previo al borrado de `.next` existían 4 errores TS2307 por tipos residuales) |
| **Build de Producción (`npm run build`)** | **APROBADO (Exit code 0)** | Compilación webpack (`20.8s`), TypeScript (`8.5s`) y generación estática de `52/52` rutas (`994ms`) |
| **Verificación de Merge con `origin/develop`** | **CONFLICTOS (2 archivos)** | `git merge-tree --write-tree HEAD origin/develop` falla por conflictos de contenido en `EventoPrevencionDrawer.tsx` y `EventosPrevencionView.tsx` |
| **Cumplimiento Guía Visual Municipal (`GEMINI.md`)** | **CUMPLE (100%)** | Uso de tokens institucionales, `border-radius: 0px`, componentes `Heading`/`Button`/`Chip`/`InlineNotice`/`Input`/`Textarea`, iconos `lucide-react`, 0 emojis y sin imports de `next/font/google` |

---

## 2. Registro Técnico de Defectos Detectados

| ID Defecto | Título y Descripción Técnica del Defecto | Severidad | Archivo(s) Afectado(s) | Fecha Hallazgo | Estado | Fecha Re-Test | Solución / Commit |
|---|---|:---:|---|:---:|:---:|:---:|---|
| `BUG-H78-WEB-01` | **Conflictos de fusión no resueltos con `origin/develop` y evaluación RBAC *Fail-Open* transitoria en `EventosPrevencionView.tsx`:** La rama partió de un ancestro anterior a las integraciones H77/H19/H45/H71/H72/H86 en `origin/develop`, generando conflictos de contenido en `EventoPrevencionDrawer.tsx` y `EventosPrevencionView.tsx` más desfase en `api-generated.d.ts`. Además, `EventosPrevencionView.tsx` evalúa `puedeLeer`, `puedeEditar` e `isMounted` desde `useSimulatedSession()` en vez de `useEstadoSesionEventoAtp()`, `usePuedeLeerPrevencion()` y `usePuedeEditarPrevencion()`; mientras `AuthContext.cargando === true`, `SimulatedSessionContext` expone `USUARIOS_SIMULADOS_SISTEMA[0]` (`Administrador General`, `esAdmin: true`), permitiendo evaluación *Fail-Open* transitoria y peticiones tempranas a la API. En `EventoPrevencionDrawer.tsx` también se pierden `hayModalAbierto` y `"Última Edición Por"` integrados en `origin/develop`. | Crítica | `src/components/mando/prevencion/EventosPrevencionView.tsx`, `src/components/mando/prevencion/EventoPrevencionDrawer.tsx`, `src/types/api-generated.d.ts` | 17/12/2026 21:46 | `ABIERTO` | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H78-WEB-02` | **Omisión de bandera `esIndividual` en el flujo Drawer → Modal y colisión por `recursoId` duplicado en `ModalCerrarEventoPrevencion`:** (1) `EventoPrevencionDrawer.tsx` (L608) pasa `evento.recursos ?? []` provenientes de `GET /api/eventos-atp/prevencion` (`EventoPrevencionListItemDTO`), cuyo esquema OpenAPI y repositorio (`api-generated.d.ts` L8061–8071) no devuelven `esIndividual`. Así, cualquier vehículo o herramienta individual (`esIndividual: true`) llega con `esIndividual: undefined`, omitiendo la etiqueta `"Activo"`, dejando el `<Input>` habilitado (`max = cantidadAsignada`) y permitiendo enviar consumo > 0, lo que provoca rechazo `400 ConsumoInvalidoError` en `sgrai-api`. (2) Ni `ModalCerrarEventoPrevencion.tsx` (L86, L130–146, L374–382), ni `EventoPrevencionDrawer.tsx`, ni `DetalleEventoPrevencionClient.tsx` (L997–1002) consolidan `recursos` por `recursoId` cuando un evento registra múltiples asignaciones del mismo insumo en `evento_prevencion_recurso`, generando `key` duplicadas en React y enviando `recursoId` repetidos en `consumos[]`, bloqueado localmente por `cerrarEventoPrevencionSchema.superRefine`. | Alta | `src/components/mando/prevencion/EventoPrevencionDrawer.tsx`, `src/components/mando/prevencion/ModalCerrarEventoPrevencion.tsx`, `src/components/prevencion/DetalleEventoPrevencionClient.tsx` | 17/12/2026 21:46 | `ABIERTO` | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H78-WEB-03` | **Pérdida de `fechaCierre`, `observacionesCierre` y `cerradoPorId` en `obtenerEventoPrevencion()` y notificación Toast errónea en `DetalleEventoPrevencionClient.tsx`:** (1) Aunque `GET /api/eventos-atp/prevencion/{id}` (`api-generated.d.ts` L8571–8578) y `DetalleEventoPrevencionResponse` incluyen `fechaCierre`, `observacionesCierre` y `cerradoPorId`, `obtenerEventoPrevencion()` (`src/services/prevencionService.ts` L571–618) no mapea estos tres campos al construir la respuesta. Tras cerrar el evento en `DetalleEventoPrevencionClient.tsx` (L1005–1019), `onSuccess` asigna los campos localmente pero invoca de inmediato `cargarDetalleEvento()`, borrando la conclusión formal de la vista; lo mismo ocurre al recargar `/eventos-atp/prevencion/[id]` de un evento `COMPLETADA`. (2) `onSuccess` no actualiza `ultimoEnvioPropioRef.current`, y `onPrevencionActualizada` (L218–228) muestra el toast `"El evento de prevención fue actualizado en vivo con una nueva asignación."` incluso cuando el evento recibido corresponde al cierre (`COMPLETADA` / `accion: 'CERRADA'`). | Alta | `src/services/prevencionService.ts`, `src/components/prevencion/DetalleEventoPrevencionClient.tsx` | 17/12/2026 21:46 | `ABIERTO` | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H78-WEB-04` | **Desincronización WebSocket en Centro de Mando (`punto_critico:actualizado` y retiro de marcadores cerrados), hito `MITIGACION_CONCLUIDA` crudo y estado local de unidades tras cierre en Drawer:** (1) Pese a que CA-4 exige notificar `punto_critico:actualizado` al Centro de Mando y `sgrai-api` emite `punto_critico:actualizado` + `prevencion:actualizada` (`accion: 'CERRADA'`), `usePrevencionSocket.ts` no escucha `punto_critico:actualizado` y `KanbanBoard.tsx` (`onPrevencionActualizada`, L1177–1262) no detecta `accion === 'CERRADA'` ni `estado === 'COMPLETADA' \| 'CANCELADA'`, dejando marcadores finalizados activos en `MapaOperativoMando`, sin emitir Toast de conclusión al Centro de Mando y sin refrescar `patrullasOperativas`. (2) `src/lib/utils/misionHitos.ts` (`HITO_ETIQUETAS`, L29–135) omite el hito `MITIGACION_CONCLUIDA`, mostrando el código ENUM crudo en la bitácora de `MisionDetalleModal`. (3) Al cerrar desde `EventoPrevencionDrawer.tsx` con filtro `estado=EN_EJECUCION` activo, `onCierreExitoso` (`EventosPrevencionView.tsx` L341–354) no actualiza `patrulla.estado`, `cuadrilla.estado` ni `mision.estado` en el objeto seleccionado, y la guarda `evento.estado !== 'COMPLETADA'` (L597) no autocierra el modal si el evento pasa a `CANCELADA` vía WebSocket. | Alta | `src/hooks/usePrevencionSocket.ts`, `src/components/mando/KanbanBoard.tsx`, `src/lib/utils/misionHitos.ts`, `src/components/mando/prevencion/EventosPrevencionView.tsx`, `src/components/mando/prevencion/EventoPrevencionDrawer.tsx` | 17/12/2026 21:46 | `ABIERTO` | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H78-WEB-05` | **Ausencia de cobertura H78 en `DetalleEventoPrevencionClient.test.tsx`, advertencias `act(...)` en `EventoPrevencionDrawer.test.tsx` y omisión en catálogo base de permisos:** (1) `DetalleEventoPrevencionClient.test.tsx` carece por completo de pruebas unitarias para H78 (botón `Finalizar Mitigación`, envío de `ModalCerrarEventoPrevencion`, renderizado de `Conclusión Formal de la Mitigación` y control RBAC `prevencion:eventos:cerrar`), pese a las 100 líneas incorporadas en el componente y a figurar como cubierto en el reporte previo de la rama. (2) Los 3 casos nuevos de H78 en `EventoPrevencionDrawer.test.tsx` (L391–465) producen `9` advertencias `act(...)` en `stderr` por actualizaciones asíncronas sin envolver en `SelectorEventoAtp`. (3) `prevencion:eventos:cerrar` no fue agregado a `PERMISOS_SISTEMA` (`src/types/seguridad.ts`) ni a `PERMISOS_DEFAULT_SISTEMA` (`src/services/seguridadService.ts`). | Media | `src/components/prevencion/__tests__/DetalleEventoPrevencionClient.test.tsx`, `src/components/mando/prevencion/__tests__/EventoPrevencionDrawer.test.tsx`, `src/types/seguridad.ts`, `src/services/seguridadService.ts` | 17/12/2026 21:46 | `ABIERTO` | (Pendiente) | Pendiente (Rechazado en Code Review) |

---

## 3. Matriz Consolidada de Casos de Prueba (13 Columnas)

| ID Caso | Título del Caso de Prueba | Tipo de Prueba | Nivel | Prioridad | Precondición | Datos de Prueba (Payload / Headers / Query) | Resultado Esperado | Resultado Obtenido | Estado | Fecha / Hora Ejecución | Fecha / Hora Re-Test | Solución / Commit |
|---|---|---|---|---|---|---|---|---|:---:|:---:|:---:|---|
| `BUG-H78-WEB-01` | Integración limpia con `origin/develop` y evaluación RBAC *Fail-Closed* JWT en `EventosPrevencionView` y `EventoPrevencionDrawer` | Integración / Seguridad RBAC | Rama Git / Vista | Crítica | Rama `feature/H78-cerrar-evento-prevencion` contrastada contra `origin/develop`; `AuthContext` en estado `cargando: true`. | `git merge-tree --write-tree HEAD origin/develop` y montaje de `EventosPrevencionView` con `AuthContext.cargando = true` | Merge sin conflictos (`0`); `EventosPrevencionView` usa `useEstadoSesionEventoAtp` / `usePuedeLeerPrevencion` / `usePuedeEditarPrevencion` bloqueando render y fetches hasta resolver sesión JWT, y `EventoPrevencionDrawer` conserva `hayModalAbierto` y `actualizadoPorId`. | `git merge-tree` arroja conflictos en `EventoPrevencionDrawer.tsx` y `EventosPrevencionView.tsx`; `EventosPrevencionView` evalúa `useSimulatedSession()` exponiendo fallback Administrador mientras `AuthContext` carga y `EventoPrevencionDrawer` omite `hayModalAbierto`/`actualizadoPorId`. | **ABIERTO** | 17/12/2026 21:46 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H78-WEB-02` | Manejo de activos individuales (`esIndividual: true`) desde `EventoPrevencionDrawer` y consolidación de recursos con `recursoId` duplicado en `ModalCerrarEventoPrevencion` | Integración / Contrato API | UI / Drawer y Modal | Alta | Evento `EN_EJECUCION` con activo individual (`esIndividual: true`) abierto desde Drawer, o evento con 2 asignaciones del mismo `recursoId` abierto desde Ficha o Drawer. | Respuesta `GET /api/eventos-atp/prevencion` sin `esIndividual`; o `recursosAsignados` con 2 filas para `recursoId = '0000...0001'` (`5 + 5`) | El Drawer hidrata `obtenerEventoPrevencion(id)` para disponer de `esIndividual` y bloquear el input en `0`; el modal agrupa recursos por `recursoId` evitando `key` duplicadas y fallo Zod `superRefine`. | Drawer envía `evento.recursos` sin `esIndividual` (`undefined`), dejando editable el activo individual y provocando `400 ConsumoInvalidoError`; recursos repetidos por `recursoId` duplican `key` y bloquean submit por `superRefine`. | **ABIERTO** | 17/12/2026 21:46 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H78-WEB-03` | Preservación de `fechaCierre`, `observacionesCierre` y `cerradoPorId` en `obtenerEventoPrevencion()` y notificación en tiempo real tras cierre en `DetalleEventoPrevencionClient` | Contrato API / Funcional | Service / Vista | Alta | Evento cerrado (`COMPLETADA`) consultado en `/eventos-atp/prevencion/[id]` o recién cerrado desde `DetalleEventoPrevencionClient`. | Respuesta `200 OK` de `GET /api/eventos-atp/prevencion/{id}` con `fechaCierre`, `observacionesCierre` y `cerradoPorId`; evento socket `prevencion:actualizada` con `accion: 'CERRADA'` | `obtenerEventoPrevencion` mapea `fechaCierre`, `observacionesCierre` y `cerradoPorId`, manteniendo visible `"Conclusión Formal de la Mitigación"`, y `DetalleEventoPrevencionClient` no dispara toast de `"nueva asignación"` tras cierre propio o remoto. | `prevencionService.ts` (L571–618) omite los 3 campos de cierre, borrando la tarjeta de conclusión al recargar tras `onSuccess`; además, `onPrevencionActualizada` dispara toast erróneo de `"nueva asignación"`. | **ABIERTO** | 17/12/2026 21:46 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H78-WEB-04` | Recepción de `punto_critico:actualizado` y retiro de evento cerrado en `KanbanBoard` / `MapaOperativoMando`, humanización de `MITIGACION_CONCLUIDA` y sincronización local en Drawer | Tiempo Real / Integridad ICS | Socket / UI | Alta | Centro de Mando conectado a Socket.io; misión cerrada con hito `MITIGACION_CONCLUIDA`; Drawer abierto bajo filtro `estado=EN_EJECUCION` o transición remota a `CANCELADA`. | Socket `punto_critico:actualizado` (`accion: 'EVENTO_PREVENCION_CERRADO'`), `prevencion:actualizada` (`accion: 'CERRADA'`, `estado: 'COMPLETADA'`) e hito `MITIGACION_CONCLUIDA` | Centro de Mando escucha `punto_critico:actualizado`, retira el evento finalizado de `eventosPrevencion` en el mapa, refresca patrullas y notifica cierre; `misionHitos.ts` humaniza `MITIGACION_CONCLUIDA`; Drawer actualiza unidad/misión y autocierra modal ante `CANCELADA`. | `usePrevencionSocket` y `KanbanBoard` ignoran `punto_critico:actualizado` y no retiran eventos cerrados en mapa ni refrescan patrullas; `misionHitos.ts` expone enum crudo `MITIGACION_CONCLUIDA`; Drawer mantiene estado ocupado de unidad bajo filtro y modal abierto ante `CANCELADA`. | **ABIERTO** | 17/12/2026 21:46 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H78-WEB-05` | Cobertura unitaria H78 en `DetalleEventoPrevencionClient.test.tsx`, limpieza de warnings `act(...)` en `EventoPrevencionDrawer.test.tsx` y registro de permiso en catálogo base | Calidad de Pruebas / RBAC | Tests / Config | Media | Ejecución de suites Vitest focalizadas e inspección de `src/types/seguridad.ts` y `src/services/seguridadService.ts`. | `npx vitest run src/components/mando/prevencion/__tests__/EventoPrevencionDrawer.test.tsx` e inspección de `DetalleEventoPrevencionClient.test.tsx` y `PERMISOS_DEFAULT_SISTEMA` | `DetalleEventoPrevencionClient.test.tsx` cubre flujo completo de cierre, bloqueo por estado/RBAC y conclusión; `0` warnings `act(...)` en `stderr`; `prevencion:eventos:cerrar` registrado en `PERMISOS_SISTEMA` y `PERMISOS_DEFAULT_SISTEMA`. | `DetalleEventoPrevencionClient.test.tsx` tiene `0` tests para H78; `EventoPrevencionDrawer.test.tsx` emite `9` warnings `act(...)` en `stderr` sobre `SelectorEventoAtp`; `prevencion:eventos:cerrar` falta en `PERMISOS_SISTEMA` y `PERMISOS_DEFAULT_SISTEMA`. | **ABIERTO** | 17/12/2026 21:46 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `CP-H78-WEB-01` | Visualización y apertura del modal desde el botón `"Finalizar Mitigación"` en `EventoPrevencionDrawer` para evento `EN_EJECUCION` | Funcional (CA-1 / CA-2) | UI / Drawer | Crítica | Usuario con permiso `prevencion:eventos:cerrar` abre Drawer sobre evento en estado `EN_EJECUCION`. | `evento = { id: 'ev-h78', codigo: 'PREV-2026-0078', estado: 'EN_EJECUCION' }`, `puedeCerrar: true` | Muestra botón `"Finalizar Mitigación"` y al hacer clic abre el modal `"Finalizar Mitigación del Evento Preventivo"` con campo `"Resumen de obras concluidas"`. | Botón visible y modal desplegado con formulario de cierre y balance en `EventoPrevencionDrawer.test.tsx` (`15/15` tests passing). | **APROBADO** | 17/12/2026 21:46 | - | feat(web): agregar accion Finalizar Mitigacion y modal de cierre de prevencion (H78) |
| `CP-H78-WEB-02` | Ocultamiento del botón `"Finalizar Mitigación"` sin permiso o cuando el evento no está `EN_EJECUCION` | Seguridad RBAC / Regla de Negocio (CA-1) | UI / Drawer | Crítica | Drawer montado con `puedeCerrar: false` o con evento en estado `COMPLETADA` (`PLANIFICADA` / `CANCELADA`). | `puedeCerrar = false` con `estado: 'EN_EJECUCION'`; luego `puedeCerrar = true` con `estado: 'COMPLETADA'` | El botón `"Finalizar Mitigación"` no se renderiza en el DOM en ninguno de los dos escenarios. | Botón completamente ausente del DOM en ambos casos en `EventoPrevencionDrawer.test.tsx` (tests H78 1 y 3). | **APROBADO** | 17/12/2026 21:46 | - | feat(web): agregar accion Finalizar Mitigacion y modal de cierre de prevencion (H78) |
| `CP-H78-WEB-03` | Política *Fail-Closed* en hook `usePuedeCerrarPrevencion` para `AuthContext` y fallback simulado | Seguridad RBAC | Hook | Crítica | Hook evaluado sin proveedores, con `AuthContext.cargando = true`, autenticado con/sin permiso, rol `ADMIN` y simulación. | `AuthContext = null`; `cargando: true`; `permisos: ['prevencion:eventos:cerrar']`; `rolCodigo: 'ADMIN'`; `permisos: ['prevencion:eventos:leer']`; `SimulatedSessionContext` | Retorna `false` sin proveedor, durante carga o sin permiso; retorna `true` con permiso `prevencion:eventos:cerrar` o rol `ADMIN`. | `7/7` pruebas unitarias aprobadas en `src/hooks/__tests__/usePuedeCerrarPrevencion.test.ts` (`28ms`). | **APROBADO** | 17/12/2026 21:46 | - | test(web): cubrir modal de cierre, permisos fail-closed y servicio de prevencion (H78) |
| `CP-H78-WEB-04` | Inicialización de consumos en `0` y cálculo dinámico de restitución por recurso y totales en `ModalCerrarEventoPrevencion` | Funcional / UX (CA-2) | UI / Modal | Alta | Modal abierto sobre evento con `Sacos de Arena` (`10` asignados) y `Camioneta Municipal` (`1` asignado, `esIndividual: true`). | Cambio de input `Cantidad consumida de Sacos de Arena` de `0` a `7` | Consumos iniciales en `0`; fila actualiza a restituir a `3 un.` y la barra resumen calcula asignación, consumo y devolución total. | Valores iniciales en `0`, cálculo en vivo `3 un.` y barra `"A restituir a bodega:"` verificados en `ModalCerrarEventoPrevencion.test.tsx`. | **APROBADO** | 17/12/2026 21:46 | - | feat(web): agregar accion Finalizar Mitigacion y modal de cierre de prevencion (H78) |
| `CP-H78-WEB-05` | Bloqueo de consumo en `0` y etiqueta `"Activo"` para activos individuales cuando `esIndividual: true` está informado | Regla de Negocio / UI (CA-3) | UI / Modal | Alta | `ModalCerrarEventoPrevencion` recibe recurso con bandera explícita `esIndividual: true`. | Recurso `{ recursoId: '0000...0009', nombre: 'Camioneta Municipal', esIndividual: true, cantidadAsignada: 1 }` | El input queda `disabled` con valor `0`, `max={0}`, badge `"Activo"` y nota `"Se restituye íntegro (no consumible)"`. | Comportamiento verificado en `ModalCerrarEventoPrevencion.test.tsx` (test 1) cuando `esIndividual: true` es provisto en la prop `evento`. | **APROBADO** | 17/12/2026 21:46 | - | feat(web): agregar accion Finalizar Mitigacion y modal de cierre de prevencion (H78) |
| `CP-H78-WEB-06` | Validación local Zod en `cerrarEventoPrevencionSchema` impidiendo resumen < 10 caracteres o consumo superior al asignado | Validación / Negocio (CA-2) | UI / Modal y Schema | Crítica | Modal de cierre abierto con `10` unidades asignadas de `Sacos de Arena`. | `resumenCierre: 'Corto'`; luego resumen válido + `cantidadConsumida: 11` | Intercepta el envío localmente mostrando mensajes de error y sin invocar `cerrarEventoPrevencion`. | Ambos escenarios bloquean el envío, muestran `"al menos 10 caracteres"` y `"No puede superar las 10 unidades asignadas"` y `cerrarSpy` no es llamado. | **APROBADO** | 17/12/2026 21:46 | - | feat(types): derivar contrato de cierre de prevencion y regenerar tipos OpenAPI (H78) |
| `CP-H78-WEB-07` | Envío exitoso desde `ModalCerrarEventoPrevencion`, notificación Toast con balance y cierre del modal | Integración / Flujo (CA-2 / CA-3) | UI / Modal | Crítica | Resumen válido (`>= 10` caracteres) y consumos dentro de rango en `ModalCerrarEventoPrevencion`. | `{ resumenCierre: 'Se completó la limpieza de sumideros y el dragado del canal.', consumos: [{ recursoId: '...0001', cantidadConsumida: 7 }, { recursoId: '...0009', cantidadConsumida: 0 }] }` | Invoca `cerrarEventoPrevencion`, emite toast con total restituido (`4 unidades`) y unidades liberadas, ejecuta `onSuccess` y `onClose`. | Flujo completado en `ModalCerrarEventoPrevencion.test.tsx` (test 4): llamada exacta al servicio, toast `"Se restituyeron 4 unidades"`, patrulla liberada y callbacks ejecutados. | **APROBADO** | 17/12/2026 21:46 | - | test(web): cubrir modal de cierre, permisos fail-closed y servicio de prevencion (H78) |
| `CP-H78-WEB-08` | Manejo concurrente de `409 Conflict` y `404 Not Found` con bloqueo de reenvío en `ModalCerrarEventoPrevencion` | Concurrencia / Errores | UI / Modal | Alta | Petición de cierre rechazada con `409 ESTADO_BLOQUEADO` o `404 Not Found` desde la API. | Error `409` `"Solo es posible finalizar..."` y error `404` `"Evento no encontrado."` | Muestra alerta de error, ejecuta `onConflictoEstado` / `onNotFound`, emite toast de error y deshabilita controles de confirmación. | Botón `"Confirmar y Finalizar Mitigación"` queda `disabled` tras `409`, se muestran errores y callbacks son invocados en `ModalCerrarEventoPrevencion.test.tsx`. | **APROBADO** | 17/12/2026 21:46 | - | feat(web): agregar accion Finalizar Mitigacion y modal de cierre de prevencion (H78) |
| `CP-H78-WEB-09` | Mapeo de peticiones y códigos HTTP (`200`, `400`, `403`, `404`, `409`) en `prevencionService.cerrarEventoPrevencion` | Pruebas Unitarias | Service / DAL | Crítica | Suite `src/services/__tests__/prevencionService.test.ts` ejecutada en Vitest. | `POST /api/eventos-atp/prevencion/{id}/cerrar` con `Authorization: Bearer ...` y mocks `200`, `400` (`errors[]`), `409`, `404`, `403` | Retorna respuesta `200`, mapea `fieldErrors` en `400`, clasifica `409` como `ESTADO_BLOQUEADO`, propaga `404` y exige `prevencion:eventos:cerrar` en `403`. | `25/25` pruebas de `prevencionService.test.ts` (incluidas `4/4` de H78) aprobadas en `16ms`. | **APROBADO** | 17/12/2026 21:46 | - | test(web): cubrir modal de cierre, permisos fail-closed y servicio de prevencion (H78) |
| `CP-H78-WEB-10` | Derivación estricta de tipos OpenAPI para `POST /api/eventos-atp/prevencion/{id}/cerrar` en `evento-prevencion.ts` y `api-generated.d.ts` | Contrato OpenAPI | Tipos / Arquitectura | Crítica | Comparación de `src/types/api-generated.d.ts` (L9020–9280) y `src/types/evento-prevencion.ts` (L57–65) frente al esquema OpenAPI de `sgrai-api`. | `CerrarEventoPrevencionInputDTO`, `CerrarEventoPrevencionResponseDTO`, `CerrarEventoPrevencionData` | Tipos derivados directamente de `paths['/api/eventos-atp/prevencion/{id}/cerrar']['post']` sin definiciones manuales ni `as any`. | Contratos alineados con `sgrai-api` (`resumenCierre`, `consumos`, `evento`, `recursosRestituidos`, `misionesCerradas`, `patrullaLiberada`, `cuadrillasLiberadas`). | **APROBADO** | 17/12/2026 21:46 | - | feat(types): derivar contrato de cierre de prevencion y regenerar tipos OpenAPI (H78) |
| `CP-H78-WEB-11` | Visualización del bloque `"Conclusión Formal de la Mitigación"` en `EventoPrevencionDrawer` cuando el evento viene `COMPLETADA` | Funcional (CA-3) | UI / Drawer | Alta | Evento `COMPLETADA` con `fechaCierre` y `observacionesCierre` poblados en prop `evento`. | `estado: 'COMPLETADA'`, `fechaCierre: '2026-12-09T15:00:00Z'`, `observacionesCierre: 'Se completó la limpieza...'` | Despliega la sección `"Conclusión Formal de la Mitigación"`, fecha formateada y resumen de obras concluidas. | Bloque y resumen verificados en `EventoPrevencionDrawer.test.tsx` (test H78 4). | **APROBADO** | 17/12/2026 21:46 | - | feat(web): agregar accion Finalizar Mitigacion y modal de cierre de prevencion (H78) |
| `CP-H78-WEB-12` | Aislamiento de tecla `Escape` sobre `EventoPrevencionDrawer` y bloqueo de cierre de modal durante `isSubmitting` | Usabilidad / A11y | UI / Modal y Drawer | Media | Modal `ModalCerrarEventoPrevencion` abierto sobre `EventoPrevencionDrawer`. | Inspección de `EventoPrevencionDrawer.tsx` (L99–107) y `ModalCerrarEventoPrevencion.tsx` (L257–268) | Pulsar `Escape` con el modal abierto no cierra el Drawer subyacente; `onClose` del modal ignora cierres mientras `isSubmitting === true`. | Guardia `!modalCierreAbierto` en listener `keydown` del Drawer y guardia `if (!isSubmitting) onClose()` verificadas por inspección de código. | **APROBADO** | 17/12/2026 21:46 | - | feat(web): agregar accion Finalizar Mitigacion y modal de cierre de prevencion (H78) |
| `CP-H78-WEB-13` | Cumplimiento de guía visual institucional (`GEMINI.md`) y manual de usuario `docs/manuals/H78-cerrar-evento-prevencion.md` | Estándar UI / Docs | Estático / Docs | Media | Inspección de archivos fuente H78, CSS Modules, `layout.tsx` y `docs/manuals/H78-cerrar-evento-prevencion.md`. | `grep -rn "next/font/google" src` y escaneo de emojis Unicode en los 10 artefactos H78 | `0` imports `next/font/google`, `0` emojis, esquinas rectas `0px`, componentes institucionales y manual con rutas/errores documentados. | `0` imports de `next/font/google`, `0` emojis detectados, CSS Modules con variables y `0px` radius; manual documenta flujos y errores (assets PNG pendientes). | **APROBADO** | 17/12/2026 21:46 | - | docs(web): agregar manual de usuario y casos de prueba de cierre de prevencion (H78) |
| `CP-H78-WEB-14` | Análisis estático ESLint, chequeo TypeScript (`tsc --noEmit`) y compilación productiva Next.js | Estándar / Build | Repositorio | Crítica | Caché `.next` limpia antes de generar tipos de rutas y compilar. | `npm run lint && rm -rf .next && npx next typegen && npx tsc --noEmit --project tsconfig.json && npm run build` | `0` errores ESLint, `0` errores TypeScript y generación exitosa de rutas estáticas/dinámicas. | `npm run lint` (`exit 0`, `0` warnings), `tsc --noEmit` (`exit 0`) y `npm run build` exitoso generando `52/52` páginas en `994ms`. | **APROBADO** | 17/12/2026 21:46 | - | feat(web): agregar accion Finalizar Mitigacion y modal de cierre de prevencion (H78) |
| `CP-H78-WEB-15` | Regresión global de `sgrai-web` (`npx vitest run`) y validación de contrato backend en `sgrai-api` | Regresión / Contrato | Suites Completas | Crítica | Dependencias instaladas en `sgrai-web` y repositorio hermano `sgrai-api` en rama `feature/H78-cerrar-evento-prevencion`. | `npx vitest run` en `sgrai-web` y suite H78 en `sgrai-api` (`route.test.ts`, `cerrar.service.test.ts`, `101_evento_prevencion_cierre.test.ts`) | `100%` de las suites web y de contrato backend ejecutadas sin fallos. | `sgrai-web`: `190/190` archivos (`1494/1494` tests passing en `35.58s`); `sgrai-api`: `3/3` archivos (`33/33` tests passing en `763ms`). | **APROBADO** | 17/12/2026 21:46 | - | test(web): cubrir modal de cierre, permisos fail-closed y servicio de prevencion (H78) |

---

## 4. Bloque TSV para Hoja de Cálculo

````tsv
ID Caso	Título del Caso de Prueba	Tipo de Prueba	Nivel	Prioridad	Precondición	Datos de Prueba (Payload / Headers / Query)	Resultado Esperado	Resultado Obtenido	Estado	Fecha / Hora Ejecución	Fecha / Hora Re-Test	Solución / Commit
BUG-H78-WEB-01	Integración limpia con origin/develop y evaluación RBAC Fail-Closed JWT en EventosPrevencionView y EventoPrevencionDrawer	Integración / Seguridad RBAC	Rama Git / Vista	Crítica	Rama feature/H78-cerrar-evento-prevencion contrastada contra origin/develop; AuthContext en estado cargando: true.	git merge-tree --write-tree HEAD origin/develop y montaje de EventosPrevencionView con AuthContext.cargando = true	Merge sin conflictos (0); EventosPrevencionView usa useEstadoSesionEventoAtp / usePuedeLeerPrevencion / usePuedeEditarPrevencion bloqueando render y fetches hasta resolver sesión JWT, y EventoPrevencionDrawer conserva hayModalAbierto y actualizadoPorId.	git merge-tree arroja conflictos en EventoPrevencionDrawer.tsx y EventosPrevencionView.tsx; EventosPrevencionView evalúa useSimulatedSession() exponiendo fallback Administrador mientras AuthContext carga y EventoPrevencionDrawer omite hayModalAbierto/actualizadoPorId.	ABIERTO	17/12/2026 21:46	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H78-WEB-02	Manejo de activos individuales (esIndividual: true) desde EventoPrevencionDrawer y consolidación de recursos con recursoId duplicado en ModalCerrarEventoPrevencion	Integración / Contrato API	UI / Drawer y Modal	Alta	Evento EN_EJECUCION con activo individual (esIndividual: true) abierto desde Drawer, o evento con 2 asignaciones del mismo recursoId abierto desde Ficha o Drawer.	Respuesta GET /api/eventos-atp/prevencion sin esIndividual; o recursosAsignados con 2 filas para recursoId = '0000...0001' (5 + 5)	El Drawer hidrata obtenerEventoPrevencion(id) para disponer de esIndividual y bloquear el input en 0; el modal agrupa recursos por recursoId evitando key duplicadas y fallo Zod superRefine.	Drawer envía evento.recursos sin esIndividual (undefined), dejando editable el activo individual y provocando 400 ConsumoInvalidoError; recursos repetidos por recursoId duplican key y bloquean submit por superRefine.	ABIERTO	17/12/2026 21:46	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H78-WEB-03	Preservación de fechaCierre, observacionesCierre y cerradoPorId en obtenerEventoPrevencion() y notificación Toast errónea en DetalleEventoPrevencionClient	Contrato API / Funcional	Service / Vista	Alta	Evento cerrado (COMPLETADA) consultado en /eventos-atp/prevencion/[id] o recién cerrado desde DetalleEventoPrevencionClient.	Respuesta 200 OK de GET /api/eventos-atp/prevencion/{id} con fechaCierre, observacionesCierre y cerradoPorId; evento socket prevencion:actualizada con accion: 'CERRADA'	obtenerEventoPrevencion mapea fechaCierre, observacionesCierre y cerradoPorId, manteniendo visible "Conclusión Formal de la Mitigación", y DetalleEventoPrevencionClient no dispara toast de "nueva asignación" tras cierre propio o remoto.	prevencionService.ts (L571-618) omite los 3 campos de cierre, borrando la tarjeta de conclusión al recargar tras onSuccess; además, onPrevencionActualizada dispara toast erróneo de "nueva asignación".	ABIERTO	17/12/2026 21:46	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H78-WEB-04	Recepción de punto_critico:actualizado y retiro de evento cerrado en KanbanBoard / MapaOperativoMando, humanización de MITIGACION_CONCLUIDA y sincronización local en Drawer	Tiempo Real / Integridad ICS	Socket / UI	Alta	Centro de Mando conectado a Socket.io; misión cerrada con hito MITIGACION_CONCLUIDA; Drawer abierto bajo filtro estado=EN_EJECUCION o transición remota a CANCELADA.	Socket punto_critico:actualizado (accion: 'EVENTO_PREVENCION_CERRADO'), prevencion:actualizada (accion: 'CERRADA', estado: 'COMPLETADA') e hito MITIGACION_CONCLUIDA	Centro de Mando escucha punto_critico:actualizado, retira el evento finalizado de eventosPrevencion en el mapa, refresca patrullas y notifica cierre; misionHitos.ts humaniza MITIGACION_CONCLUIDA; Drawer actualiza unidad/misión y autocierra modal ante CANCELADA.	usePrevencionSocket y KanbanBoard ignoran punto_critico:actualizado y no retiran eventos cerrados en mapa ni refrescan patrullas; misionHitos.ts expone enum crudo MITIGACION_CONCLUIDA; Drawer mantiene estado ocupado de unidad bajo filtro y modal abierto ante CANCELADA.	ABIERTO	17/12/2026 21:46	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H78-WEB-05	Cobertura unitaria H78 en DetalleEventoPrevencionClient.test.tsx, limpieza de warnings act(...) en EventoPrevencionDrawer.test.tsx y registro de permiso en catálogo base	Calidad de Pruebas / RBAC	Tests / Config	Media	Ejecución de suites Vitest focalizadas e inspección de src/types/seguridad.ts y src/services/seguridadService.ts.	npx vitest run src/components/mando/prevencion/__tests__/EventoPrevencionDrawer.test.tsx e inspección de DetalleEventoPrevencionClient.test.tsx y PERMISOS_DEFAULT_SISTEMA	DetalleEventoPrevencionClient.test.tsx cubre flujo completo de cierre, bloqueo por estado/RBAC y conclusión; 0 warnings act(...) en stderr; prevencion:eventos:cerrar registrado en PERMISOS_SISTEMA y PERMISOS_DEFAULT_SISTEMA.	DetalleEventoPrevencionClient.test.tsx tiene 0 tests para H78; EventoPrevencionDrawer.test.tsx emite 9 warnings act(...) en stderr sobre SelectorEventoAtp; prevencion:eventos:cerrar falta en PERMISOS_SISTEMA y PERMISOS_DEFAULT_SISTEMA.	ABIERTO	17/12/2026 21:46	(Pendiente)	Pendiente (Rechazado en Code Review)
CP-H78-WEB-01	Visualización y apertura del modal desde el botón "Finalizar Mitigación" en EventoPrevencionDrawer para evento EN_EJECUCION	Funcional (CA-1 / CA-2)	UI / Drawer	Crítica	Usuario con permiso prevencion:eventos:cerrar abre Drawer sobre evento en estado EN_EJECUCION.	evento = { id: 'ev-h78', codigo: 'PREV-2026-0078', estado: 'EN_EJECUCION' }, puedeCerrar: true	Muestra botón "Finalizar Mitigación" y al hacer clic abre el modal "Finalizar Mitigación del Evento Preventivo" con campo "Resumen de obras concluidas".	Botón visible y modal desplegado con formulario de cierre y balance en EventoPrevencionDrawer.test.tsx (15/15 tests passing).	APROBADO	17/12/2026 21:46	-	feat(web): agregar accion Finalizar Mitigacion y modal de cierre de prevencion (H78)
CP-H78-WEB-02	Ocultamiento del botón "Finalizar Mitigación" sin permiso o cuando el evento no está EN_EJECUCION	Seguridad RBAC / Regla de Negocio (CA-1)	UI / Drawer	Crítica	Drawer montado con puedeCerrar: false o con evento en estado COMPLETADA (PLANIFICADA / CANCELADA).	puedeCerrar = false con estado: 'EN_EJECUCION'; luego puedeCerrar = true con estado: 'COMPLETADA'	El botón "Finalizar Mitigación" no se renderiza en el DOM en ninguno de los dos escenarios.	Botón completamente ausente del DOM en ambos casos en EventoPrevencionDrawer.test.tsx (tests H78 1 y 3).	APROBADO	17/12/2026 21:46	-	feat(web): agregar accion Finalizar Mitigacion y modal de cierre de prevencion (H78)
CP-H78-WEB-03	Política Fail-Closed en hook usePuedeCerrarPrevencion para AuthContext y fallback simulado	Seguridad RBAC	Hook	Crítica	Hook evaluado sin proveedores, con AuthContext.cargando = true, autenticado con/sin permiso, rol ADMIN y simulación.	AuthContext = null; cargando: true; permisos: ['prevencion:eventos:cerrar']; rolCodigo: 'ADMIN'; permisos: ['prevencion:eventos:leer']; SimulatedSessionContext	Retorna false sin proveedor, durante carga o sin permiso; retorna true con permiso prevencion:eventos:cerrar o rol ADMIN.	7/7 pruebas unitarias aprobadas en src/hooks/__tests__/usePuedeCerrarPrevencion.test.ts (28ms).	APROBADO	17/12/2026 21:46	-	test(web): cubrir modal de cierre, permisos fail-closed y servicio de prevencion (H78)
CP-H78-WEB-04	Inicialización de consumos en 0 y cálculo dinámico de restitución por recurso y totales en ModalCerrarEventoPrevencion	Funcional / UX (CA-2)	UI / Modal	Alta	Modal abierto sobre evento con Sacos de Arena (10 asignados) y Camioneta Municipal (1 asignado, esIndividual: true).	Cambio de input Cantidad consumida de Sacos de Arena de 0 a 7	Consumos iniciales en 0; fila actualiza a restituir a 3 un. y la barra resumen calcula asignación, consumo y devolución total.	Valores iniciales en 0, cálculo en vivo 3 un. y barra "A restituir a bodega:" verificados en ModalCerrarEventoPrevencion.test.tsx.	APROBADO	17/12/2026 21:46	-	feat(web): agregar accion Finalizar Mitigacion y modal de cierre de prevencion (H78)
CP-H78-WEB-05	Bloqueo de consumo en 0 y etiqueta "Activo" para activos individuales cuando esIndividual: true está informado	Regla de Negocio / UI (CA-3)	UI / Modal	Alta	ModalCerrarEventoPrevencion recibe recurso con bandera explícita esIndividual: true.	Recurso { recursoId: '0000...0009', nombre: 'Camioneta Municipal', esIndividual: true, cantidadAsignada: 1 }	El input queda disabled con valor 0, max={0}, badge "Activo" y nota "Se restituye íntegro (no consumible)".	Comportamiento verificado en ModalCerrarEventoPrevencion.test.tsx (test 1) cuando esIndividual: true es provisto en la prop evento.	APROBADO	17/12/2026 21:46	-	feat(web): agregar accion Finalizar Mitigacion y modal de cierre de prevencion (H78)
CP-H78-WEB-06	Validación local Zod en cerrarEventoPrevencionSchema impidiendo resumen < 10 caracteres o consumo superior al asignado	Validación / Negocio (CA-2)	UI / Modal y Schema	Crítica	Modal de cierre abierto con 10 unidades asignadas de Sacos de Arena.	resumenCierre: 'Corto'; luego resumen válido + cantidadConsumida: 11	Intercepta el envío localmente mostrando mensajes de error y sin invocar cerrarEventoPrevencion.	Ambos escenarios bloquean el envío, muestran "al menos 10 caracteres" y "No puede superar las 10 unidades asignadas" y cerrarSpy no es llamado.	APROBADO	17/12/2026 21:46	-	feat(types): derivar contrato de cierre de prevencion y regenerar tipos OpenAPI (H78)
CP-H78-WEB-07	Envío exitoso desde ModalCerrarEventoPrevencion, notificación Toast con balance y cierre del modal	Integración / Flujo (CA-2 / CA-3)	UI / Modal	Crítica	Resumen válido (>= 10 caracteres) y consumos dentro de rango en ModalCerrarEventoPrevencion.	{ resumenCierre: 'Se completó la limpieza de sumideros y el dragado del canal.', consumos: [{ recursoId: '...0001', cantidadConsumida: 7 }, { recursoId: '...0009', cantidadConsumida: 0 }] }	Invoca cerrarEventoPrevencion, emite toast con total restituido (4 unidades) y unidades liberadas, ejecuta onSuccess y onClose.	Flujo completado en ModalCerrarEventoPrevencion.test.tsx (test 4): llamada exacta al servicio, toast "Se restituyeron 4 unidades", patrulla liberada y callbacks ejecutados.	APROBADO	17/12/2026 21:46	-	test(web): cubrir modal de cierre, permisos fail-closed y servicio de prevencion (H78)
CP-H78-WEB-08	Manejo concurrente de 409 Conflict y 404 Not Found con bloqueo de reenvío en ModalCerrarEventoPrevencion	Concurrencia / Errores	UI / Modal	Alta	Petición de cierre rechazada con 409 ESTADO_BLOQUEADO o 404 Not Found desde la API.	Error 409 "Solo es posible finalizar..." y error 404 "Evento no encontrado."	Muestra alerta de error, ejecuta onConflictoEstado / onNotFound, emite toast de error y deshabilita controles de confirmación.	Botón "Confirmar y Finalizar Mitigación" queda disabled tras 409, se muestran errores y callbacks son invocados en ModalCerrarEventoPrevencion.test.tsx.	APROBADO	17/12/2026 21:46	-	feat(web): agregar accion Finalizar Mitigacion y modal de cierre de prevencion (H78)
CP-H78-WEB-09	Mapeo de peticiones y códigos HTTP (200, 400, 403, 404, 409) en prevencionService.cerrarEventoPrevencion	Pruebas Unitarias	Service / DAL	Crítica	Suite src/services/__tests__/prevencionService.test.ts ejecutada en Vitest.	POST /api/eventos-atp/prevencion/{id}/cerrar con Authorization: Bearer ... y mocks 200, 400 (errors[]), 409, 404, 403	Retorna respuesta 200, mapea fieldErrors en 400, clasifica 409 como ESTADO_BLOQUEADO, propaga 404 y exige prevencion:eventos:cerrar en 403.	25/25 pruebas de prevencionService.test.ts (incluidas 4/4 de H78) aprobadas en 16ms.	APROBADO	17/12/2026 21:46	-	test(web): cubrir modal de cierre, permisos fail-closed y servicio de prevencion (H78)
CP-H78-WEB-10	Derivación estricta de tipos OpenAPI para POST /api/eventos-atp/prevencion/{id}/cerrar en evento-prevencion.ts y api-generated.d.ts	Contrato OpenAPI	Tipos / Arquitectura	Crítica	Comparación de src/types/api-generated.d.ts (L9020-9280) y src/types/evento-prevencion.ts (L57-65) frente al esquema OpenAPI de sgrai-api.	CerrarEventoPrevencionInputDTO, CerrarEventoPrevencionResponseDTO, CerrarEventoPrevencionData	Tipos derivados directamente de paths['/api/eventos-atp/prevencion/{id}/cerrar']['post'] sin definiciones manuales ni as any.	Contratos alineados con sgrai-api (resumenCierre, consumos, evento, recursosRestituidos, misionesCerradas, patrullaLiberada, cuadrillasLiberadas).	APROBADO	17/12/2026 21:46	-	feat(types): derivar contrato de cierre de prevencion y regenerar tipos OpenAPI (H78)
CP-H78-WEB-11	Visualización del bloque "Conclusión Formal de la Mitigación" en EventoPrevencionDrawer cuando el evento viene COMPLETADA	Funcional (CA-3)	UI / Drawer	Alta	Evento COMPLETADA con fechaCierre y observacionesCierre poblados en prop evento.	estado: 'COMPLETADA', fechaCierre: '2026-12-09T15:00:00Z', observacionesCierre: 'Se completó la limpieza...'	Despliega la sección "Conclusión Formal de la Mitigación", fecha formateada y resumen de obras concluidas.	Bloque y resumen verificados en EventoPrevencionDrawer.test.tsx (test H78 4).	APROBADO	17/12/2026 21:46	-	feat(web): agregar accion Finalizar Mitigacion y modal de cierre de prevencion (H78)
CP-H78-WEB-12	Aislamiento de tecla Escape sobre EventoPrevencionDrawer y bloqueo de cierre de modal durante isSubmitting	Usabilidad / A11y	UI / Modal y Drawer	Media	Modal ModalCerrarEventoPrevencion abierto sobre EventoPrevencionDrawer.	Inspección de EventoPrevencionDrawer.tsx (L99-107) y ModalCerrarEventoPrevencion.tsx (L257-268)	Pulsar Escape con el modal abierto no cierra el Drawer subyacente; onClose del modal ignora cierres mientras isSubmitting === true.	Guardia !modalCierreAbierto en listener keydown del Drawer y guardia if (!isSubmitting) onClose() verificadas por inspección de código.	APROBADO	17/12/2026 21:46	-	feat(web): agregar accion Finalizar Mitigacion y modal de cierre de prevencion (H78)
CP-H78-WEB-13	Cumplimiento de guía visual institucional (GEMINI.md) y manual de usuario docs/manuals/H78-cerrar-evento-prevencion.md	Estándar UI / Docs	Estático / Docs	Media	Inspección de archivos fuente H78, CSS Modules, layout.tsx y docs/manuals/H78-cerrar-evento-prevencion.md.	grep -rn "next/font/google" src y escaneo de emojis Unicode en los 10 artefactos H78	0 imports next/font/google, 0 emojis, esquinas rectas 0px, componentes institucionales y manual con rutas/errores documentados.	0 imports de next/font/google, 0 emojis detectados, CSS Modules con variables y 0px radius; manual documenta flujos y errores (assets PNG pendientes).	APROBADO	17/12/2026 21:46	-	docs(web): agregar manual de usuario y casos de prueba de cierre de prevencion (H78)
CP-H78-WEB-14	Análisis estático ESLint, chequeo TypeScript (tsc --noEmit) y compilación productiva Next.js	Estándar / Build	Repositorio	Crítica	Caché .next limpia antes de generar tipos de rutas y compilar.	npm run lint && rm -rf .next && npx next typegen && npx tsc --noEmit --project tsconfig.json && npm run build	0 errores ESLint, 0 errores TypeScript y generación exitosa de rutas estáticas/dinámicas.	npm run lint (exit 0, 0 warnings), tsc --noEmit (exit 0) y npm run build exitoso generando 52/52 páginas en 994ms.	APROBADO	17/12/2026 21:46	-	feat(web): agregar accion Finalizar Mitigacion y modal de cierre de prevencion (H78)
CP-H78-WEB-15	Regresión global de sgrai-web (npx vitest run) y validación de contrato backend en sgrai-api	Regresión / Contrato	Suites Completas	Crítica	Dependencias instaladas en sgrai-web y repositorio hermano sgrai-api en rama feature/H78-cerrar-evento-prevencion.	npx vitest run en sgrai-web y suite H78 en sgrai-api (route.test.ts, cerrar.service.test.ts, 101_evento_prevencion_cierre.test.ts)	100% de las suites web y de contrato backend ejecutadas sin fallos.	sgrai-web: 190/190 archivos (1494/1494 tests passing en 35.58s); sgrai-api: 3/3 archivos (33/33 tests passing en 763ms).	APROBADO	17/12/2026 21:46	-	test(web): cubrir modal de cierre, permisos fail-closed y servicio de prevencion (H78)
````

---

## 5. Guía de Ejecución Paso a Paso y Evidencia Replicable

### 5.1 Pruebas Automatizadas (Vitest)

#### Comando 1: Ejecución focalizada del filtro HU-78 (`ModalCerrarEventoPrevencion`, `usePuedeCerrarPrevencion`, `prevencionService`)
```bash
npx vitest run \
  src/components/mando/prevencion/__tests__/ModalCerrarEventoPrevencion.test.tsx \
  src/hooks/__tests__/usePuedeCerrarPrevencion.test.ts \
  src/services/__tests__/prevencionService.test.ts \
  -t "H78"
```

**Evidencia real observada:**
```text
 ✓ src/services/__tests__/prevencionService.test.ts (25 tests | 21 skipped) 6ms
 ✓ src/hooks/__tests__/usePuedeCerrarPrevencion.test.ts (7 tests) 22ms
 ✓ src/components/mando/prevencion/__tests__/ModalCerrarEventoPrevencion.test.tsx (6 tests) 233ms

 Test Files  3 passed (3)
      Tests  17 passed | 21 skipped (38)
   Duration  1.31s
```

#### Comando 2: Ejecución por filtro de acción `"Finalizar Mitigación"` en `EventoPrevencionDrawer`
```bash
npm test -- -t "Finalizar Mitigación"
```

**Evidencia real observada:**
```text
 ✓ src/components/mando/prevencion/__tests__/EventoPrevencionDrawer.test.tsx (15 tests | 11 skipped) 820ms
   - Incluye 9 advertencias act(...) en stderr originadas por SelectorEventoAtp
 Test Files  1 passed | 189 skipped (190)
      Tests  4 passed | 1490 skipped (1494)
   Duration  24.37s
```

#### Comando 3: Suite focalizada completa del módulo de Prevención (`8` archivos)
```bash
npx vitest run \
  src/components/mando/prevencion/__tests__/ModalCerrarEventoPrevencion.test.tsx \
  src/components/mando/prevencion/__tests__/EventoPrevencionDrawer.test.tsx \
  src/components/mando/prevencion/__tests__/EventosPrevencionView.test.tsx \
  src/components/prevencion/__tests__/DetalleEventoPrevencionClient.test.tsx \
  src/hooks/__tests__/usePuedeCerrarPrevencion.test.ts \
  src/hooks/__tests__/usePrevencionSocket.test.ts \
  src/hooks/__tests__/useEventosPrevencion.test.ts \
  src/services/__tests__/prevencionService.test.ts
```

**Evidencia real observada:**
```text
 ✓ src/services/__tests__/prevencionService.test.ts (25 tests) 16ms
 ✓ src/hooks/__tests__/usePrevencionSocket.test.ts (7 tests) 44ms
 ✓ src/hooks/__tests__/usePuedeCerrarPrevencion.test.ts (7 tests) 28ms
 ✓ src/components/mando/prevencion/__tests__/ModalCerrarEventoPrevencion.test.tsx (6 tests) 338ms
 ✓ src/hooks/__tests__/useEventosPrevencion.test.ts (7 tests) 704ms
 ✓ src/components/mando/prevencion/__tests__/EventosPrevencionView.test.tsx (6 tests) 424ms
 ✓ src/components/mando/prevencion/__tests__/EventoPrevencionDrawer.test.tsx (15 tests) 543ms
 ✓ src/components/prevencion/__tests__/DetalleEventoPrevencionClient.test.tsx (15 tests) 979ms

 Test Files  8 passed (8)
      Tests  88 passed (88)
   Duration  2.54s
```

#### Comando 4: Suite de regresión global `sgrai-web` y suite de contrato `sgrai-api`
```bash
npx vitest run
```
```bash
(cd ../api && npx vitest run \
  src/app/api/eventos-atp/prevencion/[id]/cerrar \
  src/modules/eventos-atp/__tests__/evento-prevencion.cerrar.service.test.ts \
  src/lib/db/migrations/__tests__/101_evento_prevencion_cierre.test.ts)
```

**Evidencia real observada:**
```text
sgrai-web -> Test Files  190 passed (190) | Tests  1494 passed (1494) | Duration 35.58s
sgrai-api -> Test Files  3 passed (3)     | Tests  33 passed (33)     | Duration 763ms
```

---

### 5.2 Análisis Estático, Tipado, Compilación y Verificación de Merge

```bash
npm run lint
rm -rf .next && npx next typegen && npx tsc --noEmit --project tsconfig.json
npm run build
grep -rn "next/font/google" src || echo "OK: sin Google Fonts"
git merge-tree --write-tree HEAD origin/develop
```

**Evidencia real observada:**
```text
npm run lint: Exit code 0 (0 errores, 0 advertencias)
npx next typegen && npx tsc --noEmit: Exit code 0 (0 errores tras limpiar .next)
npm run build: Exit code 0 — Compiled successfully in 20.8s, Finished TypeScript in 8.5s, Generating static pages (52/52) in 994ms
next/font/google: OK: sin Google Fonts
git merge-tree --write-tree HEAD origin/develop:
  CONFLICTO (contenido): Conflicto de fusión en src/components/mando/prevencion/EventoPrevencionDrawer.tsx
  CONFLICTO (contenido): Conflicto de fusión en src/components/mando/prevencion/EventosPrevencionView.tsx
```

---

### 5.3 Referencia de Contrato HTTP/JSON (`POST /api/eventos-atp/prevencion/{id}/cerrar`)

> Los comandos `curl` siguientes replican el contrato implementado en `sgrai-api` (`POST /api/eventos-atp/prevencion/[id]/cerrar`) y consumido por `cerrarEventoPrevencion()` en `src/services/prevencionService.ts`. Durante la presente auditoría no se encontró una instancia local de `sgrai-api` ni PostgreSQL activa en puertos `3001`/`4001`, por lo que las respuestas mostradas se corresponden con los esquemas OpenAPI y las `33/33` pruebas unitarias y de ruta ejecutadas en `sgrai-api`.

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
      "fechaCierre": "2026-12-17T21:40:00.000Z",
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

#### Escenario B: Rechazo por consumo > 0 sobre activo individual (`400 Bad Request` — asociado a `BUG-H78-WEB-02`)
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

| Criterio de Aceptación (CA) | Casos Asociados | Estado QA | Observaciones Técnicas |
|---|---|:---:|---|
| **CA-1:** En el detalle del evento preventivo, debe estar disponible la acción `'Finalizar Mitigación'`. | `CP-H78-WEB-01`, `CP-H78-WEB-02`, `CP-H78-WEB-03`, `BUG-H78-WEB-01`, `BUG-H78-WEB-05` | **OBSERVADO** | Disponible en `EventoPrevencionDrawer` y `DetalleEventoPrevencionClient` bajo `usePuedeCerrarPrevencion`; sin embargo, `EventosPrevencionView.tsx` presenta conflictos con `origin/develop` y evaluación transitoria *Fail-Open* durante carga de `AuthContext`, y `DetalleEventoPrevencionClient.test.tsx` carece de cobertura H78. |
| **CA-2:** Al presionar finalizar, se solicita confirmación con un modal de resumen de obras concluidas. | `CP-H78-WEB-04`, `CP-H78-WEB-06`, `CP-H78-WEB-07`, `CP-H78-WEB-08`, `CP-H78-WEB-12`, `BUG-H78-WEB-02` | **OBSERVADO** | `ModalCerrarEventoPrevencion` valida `10..2000` caracteres, calcula remanentes en vivo y bloquea reenvíos ante `409`/`404`; requiere consolidar recursos por `recursoId` para evitar bloqueo de `superRefine` cuando existen múltiples asignaciones del mismo insumo. |
| **CA-3:** La API debe transicionar atómicamente: (1) `evento_prevencion.estado = 'COMPLETADA'`, (2) Liberar las cuadrillas/patrullas a `DISPONIBLE`, y (3) Restituir herramientas asignadas. | `CP-H78-WEB-05`, `CP-H78-WEB-09`, `CP-H78-WEB-10`, `CP-H78-WEB-11`, `CP-H78-WEB-15`, `BUG-H78-WEB-02`, `BUG-H78-WEB-03` | **NO CUMPLIDO EN UI** | El contrato y transacción en `sgrai-api` (`33/33` tests) operan correctamente, pero en `sgrai-web`: (a) el flujo Drawer → Modal pierde `esIndividual`, exponiendo herramientas individuales a consumo > 0 y `400`; (b) `obtenerEventoPrevencion()` descarta `fechaCierre`, `observacionesCierre` y `cerradoPorId` en la ficha completa; y (c) el Drawer no actualiza el estado liberado de la unidad cuando el filtro `EN_EJECUCION` está activo. |
| **CA-4:** El sistema debe emitir la notificación WebSocket `punto_critico:actualizado` al Centro de Mando. | `BUG-H78-WEB-03`, `BUG-H78-WEB-04` | **NO CUMPLIDO EN CENTRO DE MANDO** | `sgrai-api` emite `punto_critico:actualizado` y `prevencion:actualizada` (`accion: 'CERRADA'`), pero en `sgrai-web` el Centro de Mando (`usePrevencionSocket`, `KanbanBoard`, `MapaOperativoMando`) ignora `punto_critico:actualizado`, no retira eventos cerrados del mapa operativo, `misionHitos.ts` no humaniza `MITIGACION_CONCLUIDA` y `DetalleEventoPrevencionClient` muestra un toast falso de `"nueva asignación"` tras el cierre. |
