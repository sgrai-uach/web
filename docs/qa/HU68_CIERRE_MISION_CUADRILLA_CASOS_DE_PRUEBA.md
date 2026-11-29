# Plan y Reporte de Pruebas QA — HU-68: Informe Técnico Final y Cierre de Misión de Cuadrilla en el Centro de Mando (Frontend / Web)

**Proyecto:** SGRAI — Sistema de Gestión de Recursos para Atención de Incidentes (DGRD Municipalidad de Valdivia)  
**Repositorio:** `sgrai-web`  
**Rama Evaluada:** `feature/H68-cierre-mision-cuadrilla`  
**Historia de Usuario:** HU-68 — *Informe Técnico Final de Resolución de Emergencia y Cierre de Misión de Cuadrilla (Impacto y Monitoreo en Centro de Mando Web)*  
**Desarrollador Asignado:** `zetastormy`  
**Estado de Certificación QA:** `RECHAZADO EN CODE REVIEW — 5 DEFECTOS ABIERTOS (1 CRÍTICO, 1 ALTO, 2 MEDIOS, 1 BAJO)`  
**Fecha de Auditoría Inicial:** `29/11/2026 00:35`  
**Fecha de Re-Test:** `(Pendiente)`

---

## 1. Resumen Ejecutivo de Auditoría Técnica

Se realizó la auditoría forense de código fuente, contratos OpenAPI, sincronización WebSocket (Socket.io), reglas de negocio del Sistema de Comando de Incidentes (ICS), control de acceso perimetral (RBAC), guía visual institucional (`GEMINI.md`) y ejecución de pruebas automatizadas sobre la rama `feature/H68-cierre-mision-cuadrilla` del repositorio `sgrai-web`.

En el ecosistema SGRAI, el formulario móvil de cierre de misión pertenece a `sgrai-pwa` y la transacción atómica `POST /api/misiones/{id}/cerrar` pertenece a `sgrai-api`. El alcance de `sgrai-web` cubre la recepción en tiempo real de los eventos `mision:actualizada`, `incidente:actualizado`, `cuadrilla:actualizada` y `recurso:actualizado`; la visualización del **Informe Técnico Final de Cuadrilla (`REPORTE_CUADRILLA`)** con horas hombre, estado final del terreno, tabla de materiales consumidos y evidencia multimedia; la preservación del incidente en columna `EN_ATENCION` a la espera de resolución final (`HU-86`); la actualización inmediata de disponibilidad de cuadrillas e inventario; el bloqueo perimetral del rol `DELEGADO_CUADRILLA` en `/gestion/*`; y la documentación operativa en `docs/manuals/`.

Si bien las suites unitarias existentes, ESLint, TypeScript y el build de producción compilan sin fallos, la inspección forense y la verificación en vivo contra `http://localhost:3001/openapi.json` identificaron **5 defectos reales** (`1` Crítico, `1` Alto, `2` Medios y `1` Bajo), destacándose una **regresión crítica sobre HU-38** (`BUG-H68-WEB-01`) donde la normalización incondicional de `materialesConsumidos` a arreglo vacío (`[]`) provoca que `esReporteCierreCuadrilla()` clasifique falsamente reportes `EVALUACION_PRIORIDAD` de patrulla como cierres finales de cuadrilla (`REPORTE_CUADRILLA`), cerrando visualmente misiones de verificación activas en `MisionDetalleModal.tsx` y corrompiendo el estado Kanban en `useIncidentesKanban.ts`.

| Métrica de Calidad | Resultado Auditoría Inicial (`29/11/2026 00:35`) | Estado |
| :--- | :--- | :--- |
| **Total de Ítems en Matriz** | 25 (`5` Bugs + `20` TCs) | **25 Evaluados** |
| **Ítems Aprobados (`APROBADO`)** | 18 / 25 (`72%`) | **Parcial** |
| **Ítems Fallidos / Abiertos** | 7 (`5` Bugs `ABIERTO` + `2` TCs `FALLIDO`) | **Bloqueantes Activos** |
| **Defectos Abiertos (`ABIERTO`)** | 5 (`1` Crítico, `1` Alto, `2` Medios, `1` Bajo) | **Requiere Corrección** |
| **Suite Unitaria Focalizada HU-68 (Vitest)** | 188 / 188 (`18` archivos) | **100% Passing** |
| **Suite Global Vitest (`npm test`)** | 948 / 948 (`132` archivos) | **100% Passing** |
| **Compilación TypeScript (`npx tsc --noEmit`)** | 0 errores | **Cumple** |
| **ESLint (`npm run lint`)** | 0 errores, 0 warnings | **Cumple** |
| **Build Producción (`npm run build`)** | 47 / 47 rutas generadas OK | **Cumple** |
| **Contrato OpenAPI Vivo (`openapi.json` vs `api-generated.d.ts`)** | Desincronizado (`faenasCuadrillaCompletadas`, `estadoTerrenoFinal`, `horasHombreRegistradas`, `ultimoReporte`) | **Incumple (`BUG-H68-WEB-02`)** |

---

## 2. Registro Técnico de Defectos

### `BUG-H68-WEB-01` (Severidad: Crítica — **ABIERTO**) — Falso positivo en `esReporteCierreCuadrilla()` que reclasifica reportes `EVALUACION_PRIORIDAD` (HU-38) como cierre de cuadrilla (`REPORTE_CUADRILLA`) y cierra prematuramente misiones de verificación en tiempo real

- **Archivos afectados:**
  - `src/lib/utils/estadoUtils.ts` (líneas 443–472)
  - `src/hooks/useEncargadoKanbanSocket.ts` (líneas 293–295, 336–337, 427–435)
  - `src/components/mando/mision/MisionDetalleModal.tsx` (líneas 282–284, 300–318)
  - `src/hooks/useIncidentesKanban.ts` (líneas 533, 578–591)
- **Causa raíz:**
  1. En `src/lib/utils/estadoUtils.ts:468`, la función `esReporteCierreCuadrilla()` evalúa `if (typeof reporte.horasHombre === 'number' || Array.isArray(reporte.materialesConsumidos)) return true;` sin descartar previamente reportes cuyo `tipoReporte` esté explícitamente definido como `'EVALUACION_PRIORIDAD'` y sin requerir elementos (`length > 0`) en el arreglo.
  2. En `src/hooks/useEncargadoKanbanSocket.ts:293-295` y `src/components/mando/mision/MisionDetalleModal.tsx:282-284`, se asigna de forma incondicional `materialesConsumidos: normalizarMaterialesConsumidos(rawReporteObj.materialesConsumidos ?? rawReporteObj.materiales_consumidos)` a todo reporte recibido vía `incidente:actualizado`. Debido a que `normalizarMaterialesConsumidos(undefined)` devuelve `[]`, todo reporte `EVALUACION_PRIORIDAD` queda con `materialesConsumidos: []` (`Array.isArray([]) === true`).
- **Comportamiento actual:**
  - Al recibirse un evento WebSocket `incidente:actualizado` con un reporte de prioridad de patrulla (`tipoReporte: 'EVALUACION_PRIORIDAD'`, sin `materialesConsumidos`), `esReporteCierreCuadrilla()` retorna `true`.
  - En `useEncargadoKanbanSocket.ts:427-435`, se emite el texto `"Informe final de cuadrilla recibido..."` en lugar de `"Reporte #1 (Evaluación Inicial)..."`, dejando inalcanzable el bloque `else if` de líneas 447–457.
  - En `useIncidentesKanban.ts:578-591`, se asigna erróneamente `faenasCuadrillaCompletadas: true` y `tieneMisionEnCurso: false` sobre incidentes aún en verificación; en `KanbanBoard.tsx:223-236` se dispara el toast de cierre de cuadrilla en vez del toast de evaluación/rectificación de patrulla.
  - En `MisionDetalleModal.tsx:300-318`, `esCierre` se vuelve `true`, marcando visualmente una misión `VERIFICACION` activa como `COMPLETADA` con `fechaCierre` generada en cliente y renderizando el reporte de patrulla como tarjeta `REPORTE_CUADRILLA`.
- **Comportamiento esperado:**
  - `esReporteCierreCuadrilla()` debe retornar `false` para cualquier reporte con `tipoReporte` distinto de `'REPORTE_CUADRILLA'` (incluyendo `'EVALUACION_PRIORIDAD'` y `'VERIFICACION_CIERRE'`) y no debe activar falsos positivos ante arreglos vacíos `[]`.
  - `useEncargadoKanbanSocket.ts` y `MisionDetalleModal.tsx` solo deben normalizar `materialesConsumidos` cuando el campo venga presente en el payload entrante; de lo contrario, mantener `undefined`.
- **Evidencia de reproducción:**
  Ejecución directa sobre `src/lib/utils/estadoUtils.ts` con `npx tsx`:
  `esReporteCierreCuadrilla({ tipoReporte: 'EVALUACION_PRIORIDAD', versionReporte: 1, materialesConsumidos: normalizarMaterialesConsumidos(undefined) })` devolvió `true`.

---

### `BUG-H68-WEB-02` (Severidad: Alta — **ABIERTO**) — Contrato OpenAPI desincronizado (`src/types/api-generated.d.ts`) y extensiones manuales de tipos de respuesta en `src/services/incidentesService.ts`

- **Archivos afectados:**
  - `src/types/api-generated.d.ts` (líneas 11520–11598 y 11840–11858)
  - `src/services/incidentesService.ts` (líneas 131–172)
- **Causa raíz:**
  - El archivo autogenerado `src/types/api-generated.d.ts` no fue regenerado tras la incorporación de los campos de proyección HU-68 en `sgrai-api`. Para compilar, `src/services/incidentesService.ts` agregó manualmente propiedades mediante intersecciones `& { faenasCuadrillaCompletadas?: boolean; estadoTerrenoFinal?: string | null; horasHombreRegistradas?: number | null; ... }` y `Omit<..., 'reportesEvaluacionTerreno' | 'ultimoReporte'>`.
- **Comportamiento actual:**
  - La inspección directa del endpoint vivo `GET http://localhost:3001/openapi.json` confirma que `sgrai-api` ya declara `faenasCuadrillaCompletadas`, `estadoTerrenoFinal`, `horasHombreRegistradas` y `dictamenTerreno` en `ListarIncidentesResponse.data[]`, así como `estadoTerreno`, `etiquetaReporte`, `horasHombre`, `requiereApoyoAdicional` y `materialesConsumidos` en `IncidenteDetalleResponse.data.ultimoReporte`.
  - Ninguno de estos campos existe en `src/types/api-generated.d.ts`, vulnerando el principio arquitectónico de `GEMINI.md §4` (*"Nunca escribas a mano los tipos de request/response de la API"*).
- **Comportamiento esperado:**
  - Regenerar `src/types/api-generated.d.ts` con `npm run generate-api-types` frente al `openapi.json` vigente de `sgrai-api` y eliminar las extensiones manuales redundantes en `src/services/incidentesService.ts`.

---

### `BUG-H68-WEB-03` (Severidad: Media — **ABIERTO**) — Falta de normalización `snake_case` en `mision:actualizada`, recarga duplicada con parpadeo destructivo en `IncidenteDetalleDrawer.tsx` y ausencia de guarda de montaje en `MisionDetalleModal.tsx`

- **Archivos afectados:**
  - `src/hooks/useEncargadoKanbanSocket.ts` (líneas 541–578)
  - `src/components/mando/IncidenteDetalleDrawer.tsx` (líneas 101–129, 313–325, 478–513, 534–538, 837)
  - `src/components/mando/mision/MisionDetalleModal.tsx` (líneas 182–188, 365–371, 385–391)
- **Causa raíz y comportamiento actual:**
  1. En `useEncargadoKanbanSocket.ts:541-544`, `handleMisionEvent` realiza un cast directo `raw.reporteTerreno as ReporteEvaluacionTerreno` sin normalizar claves `snake_case` (`horas_hombre`, `estado_terreno`, `resumen_faenas`, `materiales_consumidos`), lo que provoca pérdida de métricas si `mision:actualizada` llega con nomenclatura de base de datos.
  2. En `IncidenteDetalleDrawer.tsx:534, 538`, existen dos listeners independientes sobre `incidente:actualizado` (`handleActualizadoSocket` y `handleIncidenteActualizado`) más `handleMisionActualizada` en `mision:actualizada`. Al producirse el cierre de cuadrilla (que emite ambos eventos), se invoca `cargarDetalle()` múltiples veces consecutivas llamando `setCargando(true)` (línea 103), desmontando todo el cuerpo del drawer (`{!cargando && detalle && ...}` en línea 837) y perdiendo el scroll y el estado local del operador.
  3. En `MisionDetalleModal.tsx:182-188, 365-371, 385-391`, las recargas disparadas por eventos WebSocket invocan `setMision(res.datos)` sin verificar una bandera de montaje (`activo`), arriesgando actualizaciones tardías sobre estado cerrado o de otra misión.
- **Comportamiento esperado:**
  - Unificar la normalización de `reporteTerreno` en un helper compartido para `incidente:actualizado` y `mision:actualizada`.
  - Consolidar el listener de `incidente:actualizado` en `IncidenteDetalleDrawer.tsx` e incorporar modo de recarga silenciosa (`silencioso = true`) para refrescos WebSocket sin desmontar el cuerpo del drawer.
  - Proteger todas las promesas de recarga en `MisionDetalleModal.tsx` con una bandera `activo` limpiada en el retorno del `useEffect`.

---

### `BUG-H68-WEB-04` (Severidad: Media — **ABIERTO**) — Bypass del gestor centralizado de salas (`roomManager.ts`) en drawers/modales de HU-68 y omisión de `sala:encargados` en `useRecursos.ts`

- **Archivos afectados:**
  - `src/components/mando/ModalAsignarCuadrilla.tsx` (líneas 117–127, 153–160)
  - `src/components/admin/cuadrillas/CuadrillaDetalleDrawer.tsx` (líneas 170–180, 225–234)
  - `src/components/mando/IncidenteDetalleDrawer.tsx` (líneas 253–263)
  - `src/components/mando/mision/MisionDetalleModal.tsx` (líneas 117–127)
  - `src/hooks/useRecursos.ts` (líneas 165–168)
- **Causa raíz y comportamiento actual:**
  - A pesar de haberse introducido `src/lib/socket/roomManager.ts` (`suscribirSalasSocket`) con conteo de referencias por socket compartido, los 4 componentes secundarios (`ModalAsignarCuadrilla`, `CuadrillaDetalleDrawer`, `IncidenteDetalleDrawer`, `MisionDetalleModal`) continúan emitiendo `socket.emit('join', 'encargado')` y `socket.emit('unirse', 'sala:encargados')` directamente sin registrarse en el `WeakMap` del `roomManager`. Si un hook registrado (como `useCuadrillas` o `useMisiones`) se desmonta mientras uno de estos drawers permanece abierto, el contador llega a `0` y expulsa al socket compartido de las salas.
  - Por su parte, `useRecursos.ts:165-168` solo se suscribe a `encargado` y `supervisor`, omitiendo `sala:encargados`.
- **Comportamiento esperado:**
  - Toda vista, modal y drawer que requiera recepción WebSocket en tiempo real debe gestionar su ciclo de vida mediante `suscribirSalasSocket`, e incluir `sala:encargados` en `useRecursos.ts` para garantizar recepción consistente de `recurso:actualizado`.

---

### `BUG-H68-WEB-05` (Severidad: Baja — **ABIERTO**) — Brechas documentales frente a `GEMINI.md §7` y `§3`: ausencia de capturas de pantalla en manual HU-68 y emoji residual en `H17-detalle-mision.md`

- **Archivos afectados:**
  - `docs/manuals/H68-cierre-mision-cuadrilla-mando.md`
  - `docs/manuals/H17-detalle-mision.md` (línea 43)
- **Causa raíz y comportamiento actual:**
  - `docs/manuals/H68-cierre-mision-cuadrilla-mando.md` cubre los apartados funcionales y técnicos sin emojis, pero carece del directorio de capturas `docs/manuals/assets/H68-cierre-mision-cuadrilla-mando/` exigido por `GEMINI.md §7`.
  - En `docs/manuals/H17-detalle-mision.md:43` (archivo modificado en esta rama) persiste un emoji pictográfico (`U+1F441`) en la etiqueta de `[ Ver Detalles ]`, contraviniendo la prohibición estricta de emojis de `GEMINI.md §3`.
- **Comportamiento esperado:**
  - Incorporar capturas de pantalla representativas en `docs/manuals/assets/H68-cierre-mision-cuadrilla-mando/` referenciadas desde `H68-cierre-mision-cuadrilla-mando.md` y reemplazar el emoji de `H17-detalle-mision.md:43` por referencia textual limpia (ej. `Ver Detalles`).

---

## 3. Matriz Consolidada de Casos de Prueba (13 Columnas)

| ID Caso | Título del Caso de Prueba | Tipo de Prueba | Nivel | Prioridad | Precondición | Datos de Prueba (Payload / Headers / Query) | Resultado Esperado | Resultado Obtenido | Estado | Fecha / Hora Ejecución | Fecha / Hora Re-Test | Solución / Commit |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **BUG-H68-WEB-01** | Prevención de falso positivo en `esReporteCierreCuadrilla()` al normalizar reportes `EVALUACION_PRIORIDAD` (HU-38) vía WebSocket | Regresión / Lógica de Estados | Unitaria / Hook / Modal | Crítica | Evento WS `incidente:actualizado` con reporte `EVALUACION_PRIORIDAD` sin `materialesConsumidos` (o con `[]`) en tablero Kanban o `MisionDetalleModal`. | `{ tipoReporte: 'EVALUACION_PRIORIDAD', versionReporte: 1, materialesConsumidos: normalizarMaterialesConsumidos(undefined) }` | `esReporteCierreCuadrilla()` retorna `false`; no marca `faenasCuadrillaCompletadas`, no cierra misión `VERIFICACION` a `COMPLETADA` ni dispara toast de cierre de cuadrilla. | `normalizarMaterialesConsumidos(undefined)` inyecta `[]` y `esReporteCierreCuadrilla()` retorna `true`, reclasificando reportes HU-38 como `REPORTE_CUADRILLA` y cerrando visualmente misiones de verificación. | ABIERTO | 29/11/2026 00:35 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **BUG-H68-WEB-02** | Sincronización de contrato OpenAPI (`src/types/api-generated.d.ts`) sin extensiones manuales en `incidentesService.ts` | Contrato / OpenAPI | Integración / Tipos | Alta | `sgrai-api` exponiendo `http://localhost:3001/openapi.json` actualizado con campos HU-68. | Comparativa `openapi.json` vs `src/types/api-generated.d.ts` y `src/services/incidentesService.ts` | `api-generated.d.ts` contiene `faenasCuadrillaCompletadas`, `estadoTerrenoFinal`, `horasHombreRegistradas`, `dictamenTerreno` y campos HU-68 de `ultimoReporte` sin parches manuales `& { ... }`. | El spec vivo en `localhost:3001` sí incluye los campos, pero `api-generated.d.ts` carece de ellos y `incidentesService.ts` los extiende manualmente violando `GEMINI.md §4`. | ABIERTO | 29/11/2026 00:35 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **BUG-H68-WEB-03** | Normalización `snake_case` en `mision:actualizada`, refresco silencioso en `IncidenteDetalleDrawer` y guarda de montaje en `MisionDetalleModal` | Resiliencia / Tiempo Real | Hook / Componente | Media | Drawer de incidente y modal de misión abiertos recibiendo `incidente:actualizado` y `mision:actualizada` simultáneos. | `mision:actualizada` con `horas_hombre` / `estado_terreno`; desmontaje de `MisionDetalleModal` durante fetch de recarga | Payload normalizado en ambos eventos; refresco silencioso sin desmontar cuerpo del drawer ni duplicar listeners; sin `setMision` tras desmontar. | `handleMisionEvent` no normaliza `snake_case`; `IncidenteDetalleDrawer` registra 2 listeners de `incidente:actualizado` y ejecuta `setCargando(true)` desmontando el cuerpo; `MisionDetalleModal` omite guarda `activo`. | ABIERTO | 29/11/2026 00:35 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **BUG-H68-WEB-04** | Gestión homogénea de salas Socket.io mediante `roomManager.ts` en drawers/modales y `sala:encargados` en `useRecursos.ts` | Arquitectura / WebSocket | Hook / Componente | Media | Apertura combinada de Kanban/Tablas con `ModalAsignarCuadrilla`, `CuadrillaDetalleDrawer`, `IncidenteDetalleDrawer`, `MisionDetalleModal` y `useRecursos`. | Inspección de llamadas `socket.emit('join'/'unirse')` vs `suscribirSalasSocket` | Todos los componentes gestionan salas mediante `suscribirSalasSocket` con conteo de referencias y `useRecursos.ts` incluye `sala:encargados`. | Los 4 drawers/modales emiten `join`/`unirse` fuera de `roomManager.ts` (riesgo de desuscripción al desmontar hooks hermanos) y `useRecursos.ts` omite `sala:encargados`. | ABIERTO | 29/11/2026 00:35 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **BUG-H68-WEB-05** | Cumplimiento documental `GEMINI.md §7` y `§3` en manuales HU-68 y H17 | Documentación / Estándar UI | Repositorio | Baja | Revisión de `docs/manuals/H68-cierre-mision-cuadrilla-mando.md`, `docs/manuals/assets/` y `docs/manuals/H17-detalle-mision.md`. | Escaneo Unicode de emojis y verificación de directorio `docs/manuals/assets/H68-cierre-mision-cuadrilla-mando/` | Manual HU-68 incluye capturas en `docs/manuals/assets/` y ningún manual editado en la rama contiene emojis. | Falta directorio de capturas para HU-68 y persiste emoji `U+1F441` en `docs/manuals/H17-detalle-mision.md:43`. | ABIERTO | 29/11/2026 00:35 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **TC-H68-WEB-01** | Clasificación y peso jerárquico de `REPORTE_CUADRILLA` frente a reportes de patrulla en `estadoUtils.ts` | Unitaria / Lógica | Utilidad | Alta | Módulo `src/lib/utils/estadoUtils.ts` cargado en Vitest. | Objetos `EVALUACION_PRIORIDAD`, `VERIFICACION_CIERRE` y `REPORTE_CUADRILLA` (con `horasHombre: 5.5` y materiales) | `esReporteCierreCuadrilla` identifica `REPORTE_CUADRILLA`, asigna peso `2 > 1 > 0` y no contamina `calcularComparativaPersonasAfectadas`. | Las aserciones en `estadoUtils.test.ts` (24/24) aprueban verificando pesos `2/1/0` y comparativa de patrulla intacta. | APROBADO | 29/11/2026 00:35 | N/A | feat(types): agregar contratos, formateadores y variantes de chip para cierre de cuadrilla (H68) |
| **TC-H68-WEB-02** | Formateo institucional de estado final del terreno, horas hombre, cantidades materiales y variantes de `<Chip />` | Unitaria / UI | Utilidad | Alta | Funciones `formatearEstadoTerreno`, `obtenerVarianteChipEstadoTerreno`, `formatearHorasHombre` y `formatearCantidadMaterial`. | Estados `CONTROLADO`, `ESTABLE`, `FINALIZADO`, `REQUIERE_SEGUIMIENTO`, `CRITICO`, `INACCESIBLE`; horas `1`, `4.5`, `6`, `null` | Variantes `success`/`warning`/`danger`/`neutral`, formato singular/plural (`1 hora hombre`, `4,5 horas hombre`) y cantidades con unidad o genérico. | Verificado en `estadoUtils.test.ts` con 100% de aserciones aprobadas en formato Sentence Case institucional. | APROBADO | 29/11/2026 00:35 | N/A | feat(types): agregar contratos, formateadores y variantes de chip para cierre de cuadrilla (H68) |
| **TC-H68-WEB-03** | Normalización de materiales consumidos en `camelCase` y `snake_case` con descarte de entradas inválidas | Unitaria / Sanitización | Utilidad | Alta | Invocación de `normalizarMaterialesConsumidos` con entradas mixtas y registros inválidos. | `[{ recurso_id: 'rec-1', nombre_recurso: 'Sacos', cantidad: 20, unidad: 'sacos' }, { recursoId: '', cantidad: 5 }, { recursoId: 'x', cantidad: 0 }]` | Retorna solo ítems válidos normalizados a `MaterialConsumidoDetalle` descartando IDs vacíos y cantidades `<= 0`. | `normalizarMaterialesConsumidos` filtra registros inválidos y unifica claves en `estadoUtils.test.ts`. | APROBADO | 29/11/2026 00:35 | N/A | feat(types): agregar contratos, formateadores y variantes de chip para cierre de cuadrilla (H68) |
| **TC-H68-WEB-04** | Recepción WebSocket de `incidente:actualizado` con `REPORTE_CUADRILLA` y normalización en `useEncargadoKanbanSocket.ts` | Tiempo Real / WebSocket | Hook | Crítica | Hook `useEncargadoKanbanSocket` montado y suscrito a salas `encargado`, `sala:encargados` y `mapa`. | Evento `incidente:actualizado` con `nuevoEstado: 'EN_ATENCION'`, `horas_hombre: 6.5`, `estadoTerreno: 'CONTROLADO'`, `materiales_consumidos` | Invoca `onIncidenteActualizado` normalizado a camelCase y actualiza `ultimoEvento` con `"Informe final de cuadrilla recibido en INC-2026-0068: Terreno Controlado"`. | Verificado en `useEncargadoKanbanSocket.test.ts` (16/16 passing), con deduplicación activa ante emisiones por múltiples salas. | APROBADO | 29/11/2026 00:35 | N/A | feat(socket): sincronizar cierre de cuadrilla, disponibilidad y consumo de recursos en tiempo real (H68) |
| **TC-H68-WEB-05** | Procesamiento de `mision:actualizada` (`COMPLETADA`) sin sintetizar cierre de incidente y escucha de `recurso:actualizado` | Tiempo Real / Regla ICS | Hook | Crítica | Hook `useEncargadoKanbanSocket` con callbacks `onIncidenteActualizado`, `onMisionActualizada` y `onRecursoActualizado`. | `mision:actualizada` (`estado: 'COMPLETADA'`, `hito: 'MISION_COMPLETADA'`) + `recurso:actualizado` (`estado: 'BAJO_STOCK'`, `cantidad_inventario: 15`) | `onIncidenteActualizado` no es invocado; `onMisionActualizada` y `onRecursoActualizado` reciben payloads normalizados con `cantidadDisponible: 15`. | Validado en `useEncargadoKanbanSocket.test.ts` confirmando separación estricta de eventos y cálculo de disponibilidad. | APROBADO | 29/11/2026 00:35 | N/A | feat(socket): sincronizar cierre de cuadrilla, disponibilidad y consumo de recursos en tiempo real (H68) |
| **TC-H68-WEB-06** | Preservación del incidente en columna `EN_ATENCION` (no cierre automático a `RESUELTO`, espera H86) y ordenamiento prioritario en `useIncidentesKanban.ts` | Regla de Negocio / Kanban | Hook | Crítica | Incidente en columna `EN_ATENCION` recibiendo `REPORTE_CUADRILLA` y posterior respaldo `mision:actualizada` (`COMPLETADA`). | Payload con `tipoReporte: 'REPORTE_CUADRILLA'`, `estadoTerreno: 'CONTROLADO'`, `horasHombre: 5` y duplicado en `mision:actualizada` | El incidente permanece en `EN_ATENCION` (`RESUELTO.length === 0`), marca `faenasCuadrillaCompletadas: true`, sube al inicio de la columna y no duplica `totalReportesTerreno`. | Validado en `useIncidentesKanban.test.ts` (13/13 passing) confirmando protección anti-cierre y deduplicación de contador de reportes. | APROBADO | 29/11/2026 00:35 | N/A | feat(socket): sincronizar cierre de cuadrilla, disponibilidad y consumo de recursos en tiempo real (H68) |
| **TC-H68-WEB-07** | Visualización de distintivos `Faenas finalizadas` y chip semántico de terreno en `IncidenteCard.tsx` | UI / Semántica | Componente | Alta | Tarjeta en columna `EN_ATENCION` con `faenasCuadrillaCompletadas: true` y `estadoTerrenoFinal: 'REQUIERE_SEGUIMIENTO'`. | Props `IncidenteResumen` con estado `EN_ATENCION`, `faenasCuadrillaCompletadas: true`, `estadoTerrenoFinal: 'REQUIERE_SEGUIMIENTO'` | Muestra chip `Faenas finalizadas`, chip `Terreno: Requiere seguimiento` con variante `warning`, clase `incidenteFaenasFinalizadas` y sin emojis. | Validado en `IncidenteCard.test.tsx` (18/18 passing) verificando chips `<Chip />` planos (`border-radius: 0px`) y clase CSS. | APROBADO | 29/11/2026 00:35 | N/A | feat(mando): visualizar informe tecnico final de cuadrilla, materiales consumidos y horas hombre (H68) |
| **TC-H68-WEB-08** | Renderizado de banner de cierre de faenas, priorización de `REPORTE_CUADRILLA` y ocultamiento de despacho en `IncidenteDetalleDrawer.tsx` | UI / Flujo ICS | Componente | Crítica | Drawer abierto sobre incidente `EN_ATENCION` con misión `ATENCION_CUADRILLA` en estado `COMPLETADA` y `REPORTE_CUADRILLA`. | `IncidenteDetalle` con `VERIFICACION_CIERRE` previo + `REPORTE_CUADRILLA` (`horasHombre: 5.5`, `Sacos de arena: 25 sacos`) | Despliega banner `Faenas de cuadrilla finalizadas — Cuadrilla liberada`, prioriza `REPORTE_CUADRILLA` en Último Reporte y oculta botón `Despachar Cuadrilla`. | Validado en `IncidenteDetalleDrawer.test.tsx` (23/23 passing) confirmando banner, métricas de materiales/horas y control de acciones. | APROBADO | 29/11/2026 00:35 | N/A | feat(mando): visualizar informe tecnico final de cuadrilla, materiales consumidos y horas hombre (H68) |
| **TC-H68-WEB-09** | Resumen de cierre de cuadrilla en `IncidenteMisionesSection.tsx` omitiendo métricas demográficas de patrulla | UI / Integridad | Componente | Alta | Tarjeta de misión `ATENCION_CUADRILLA` completada con `REPORTE_CUADRILLA` asociado en el drawer del incidente. | Reporte `REPORTE_CUADRILLA` con `estadoTerreno: 'CONTROLADO'`, `horasHombre: 4`, `materialesConsumidos` y `fechaCierre` | Muestra fecha de cierre, chips de terreno/horas, resumen de materiales consumidos y omite bloque demográfico de familias/hogares (exclusivo de patrulla). | Validado en `IncidenteMisionesSection.test.tsx` (18/18 passing) confirmando presentación diferenciada por tipo de reporte. | APROBADO | 29/11/2026 00:35 | N/A | feat(mando): visualizar informe tecnico final de cuadrilla, materiales consumidos y horas hombre (H68) |
| **TC-H68-WEB-10** | Renderizado completo de `REPORTE_CUADRILLA` con tabla de materiales consumidos, horas hombre, alerta de terreno y galería `adjunto:creado` en `MisionDetalleModal.tsx` | UI / Integración WS | Componente | Crítica | `MisionDetalleModal` abierto sobre misión `ATENCION_CUADRILLA` recibiendo cierre vía `incidente:actualizado` y posterior `adjunto:creado`. | `estadoTerreno: 'REQUIERE_SEGUIMIENTO'`, `horasHombre: 6.5`, `Sacos de arena (25 sacos)`, adjunto `trabajo_final.jpg` | Renderiza tarjeta `reporte-cierre-cuadrilla-*`, alerta contextual de terreno, tabla de materiales, estado `Completada`, cuadrilla `Disponible` y miniatura reactiva del adjunto. | Validado en `MisionDetalleModal.test.tsx` (22/22 passing) confirmando tabla de insumos, unidad de medida en equipo y galería multimedia en vivo. | APROBADO | 29/11/2026 00:35 | N/A | feat(mando): visualizar informe tecnico final de cuadrilla, materiales consumidos y horas hombre (H68) |
| **TC-H68-WEB-11** | Renderizado de estado vacío limpio cuando el informe de cuadrilla no registra consumo de insumos (`materialesConsumidos: []`) | Caso de Borde / UI | Componente | Alta | `MisionDetalleModal` abierto sobre misión `ATENCION_CUADRILLA` completada sin materiales consumidos. | `REPORTE_CUADRILLA` con `estadoTerreno: 'CONTROLADO'`, `horasHombre: 2`, `materialesConsumidos: []` | Muestra mensaje `"No se registró consumo de insumos materiales durante esta faena."` sin errores de tabla ni afectación de stock. | Validado en `MisionDetalleModal.test.tsx` confirmando renderizado limpio sin insumos consumidos. | APROBADO | 29/11/2026 00:35 | N/A | feat(mando): visualizar informe tecnico final de cuadrilla, materiales consumidos y horas hombre (H68) |
| **TC-H68-WEB-12** | Retorno inmediato de cuadrilla a estado `DISPONIBLE` en `useCuadrillas.ts`, `CuadrillaDetalleDrawer.tsx` y `ModalAsignarCuadrilla.tsx` | Tiempo Real / Disponibilidad | Hook / Componente | Crítica | Cuadrilla en `EN_MISION` recibe evento `cuadrilla:actualizada` con `estado: 'DISPONIBLE'`. | Payload WS: `{ id: 'cuad-1', nombre: 'Cuadrilla Norte', estado: 'DISPONIBLE' }` | Actualiza estado a `DISPONIBLE`, limpia `misionActiva`, rehabilita edición/desactivación en drawer y vuelve visible a la cuadrilla en el selector de `ModalAsignarCuadrilla`. | Validado en `useCuadrillas.test.ts` (6/6), `CuadrillaDetalleDrawer.test.tsx` (8/8) y `ModalAsignarCuadrilla.test.tsx` (6/6). | APROBADO | 29/11/2026 00:35 | N/A | feat(socket): sincronizar cierre de cuadrilla, disponibilidad y consumo de recursos en tiempo real (H68) |
| **TC-H68-WEB-13** | Actualización reactiva de stock e inventario (`BAJO_STOCK` / descuento de consumo) en `useRecursos.ts` | Tiempo Real / Inventario | Hook | Alta | Tabla de recursos montada con recurso a granel recibiendo `recurso:actualizado` tras cierre de cuadrilla. | Payload WS: `{ id: 'rec-sacos', estado: 'BAJO_STOCK', cantidad_inventario: 15, cantidad_en_uso: 0 }` | Actualiza en sitio `cantidadInventario`, `cantidadDisponible: 15` y estado `BAJO_STOCK` sin recargar página. | Validado en `useRecursos.test.ts` (1/1 passing) verificando mutación reactiva y limpieza de listener al desmontar. | APROBADO | 29/11/2026 00:35 | N/A | feat(socket): sincronizar cierre de cuadrilla, disponibilidad y consumo de recursos en tiempo real (H68) |
| **TC-H68-WEB-14** | Actualización reactiva del listado de misiones y KPIs ante `mision:actualizada` (`COMPLETADA`) con adjunción de token JWT | Tiempo Real / DAL | Hook / Servicio | Alta | `useMisiones.ts`, `MisionesModal.tsx` y `useIncidentesKpis.ts` montados recibiendo `mision:actualizada`. | Payload WS `mision:actualizada` (`estado: 'COMPLETADA'`, `fechaCierre`) + header `Authorization: Bearer <jwt>` en `GET /api/misiones` | Actualiza estado de misión y fecha de cierre en la tabla, dispara refresco silencioso de KPIs y adjunta JWT en consulta REST. | Validado en `useMisiones.test.ts` (1/1), `MisionesModal.test.tsx` (3/3) y `useIncidentesKpis.test.ts` (9/9). | APROBADO | 29/11/2026 00:35 | N/A | fix(mando): adjuntar token JWT al listar misiones operativas y mostrar evidencias preliminares en detalle (H68) |
| **TC-H68-WEB-15** | Conteo de referencias en `roomManager.ts` para evitar expulsión de salas compartidas al cerrar modales secundarios | Resiliencia / WebSocket | Utilidad | Alta | Dos consumidores suscritos a las mismas salas sobre una instancia compartida de socket. | `suscribirSalasSocket` invocado por Kanban + modal secundario y posterior desuscripción del modal | El primer `unsubscribe` no emite `leave`/`salir`; solo se emiten al liberar el último consumidor activo. | Validado en `roomManager.test.ts` (2/2 passing) verificando ref-counting y reconexión. | APROBADO | 29/11/2026 00:35 | N/A | fix(mando): sincronizar kanban por salas socket y estandarizar toasts |
| **TC-H68-WEB-16** | Bloqueo perimetral RBAC en `src/proxy.ts` impidiendo acceso de `DELEGADO_CUADRILLA` a `/gestion/admin/recursos` y `/gestion/admin/cuadrillas` | Seguridad / RBAC | Middleware | Crítica | Usuario autenticado con JWT `rolCodigo: 'DELEGADO_CUADRILLA'` intentando acceder a rutas de escritorio `/gestion/*`. | Cookie `sgrai_auth_token` con rol `DELEGADO_CUADRILLA` sobre `GET /gestion/admin/recursos` y `/gestion/admin/cuadrillas` | Redirección HTTP `307` inmediata hacia `/terreno` sin exponer vistas administrativas ni de mando. | Validado en `src/__tests__/proxy.test.ts` (6/6 passing) confirmando redirección `307` a `/terreno`. | APROBADO | 29/11/2026 00:35 | N/A | test(mando): cubrir cierre de mision de cuadrilla, inventario reactivo, disponibilidad y perimetro RBAC (H68) |
| **TC-H68-WEB-17** | Verificación en vivo de autenticación obligatoria en `POST /api/misiones/{id}/cerrar` y existencia en OpenAPI de `sgrai-api` | Seguridad / Contrato | Integración API | Crítica | `sgrai-api` en ejecución local en `http://localhost:3001`. | `POST /api/misiones/00000000-0000-4000-8000-000000000001/cerrar` sin cabecera `Authorization` | Rechazo HTTP `401 Unauthorized` indicando obligatoriedad de `Authorization: Bearer <token>` y ruta documentada con permiso `misiones:terreno:ejecutar`. | Respuesta real `401 Unauthorized` (`{"message":"Se requiere cabecera de autenticación Authorization: Bearer <token>."}`) y operación presente en `openapi.json`. | APROBADO | 29/11/2026 00:35 | N/A | feat(types): agregar contratos, formateadores y variantes de chip para cierre de cuadrilla (H68) |
| **TC-H68-WEB-18** | Manejo seguro de `delegacion` y `delegado` anulables en tabla y modales de cuadrillas y estandarización de toasts (`cuadrilla` / `inventario`) | Robustez / UI | Componente | Media | Cuadrilla sin delegación/delegado renderizada en `CuadrillasTabla`; emisión de toasts con íconos `cuadrilla` e `inventario`. | Registro `CuadrillaItem` con `delegacion: null, delegado: null`; `ToastItem` con `icon: 'cuadrilla'` y `'inventario'` | Renderizado sin excepciones (`Sin delegación` / `Sin delegado`), toasts planos (`borderRadius: 0`) con íconos Lucide (`HardHat`, `Package`) y deduplicación por `dedupKey`. | Validado en `CuadrillasTabla.test.tsx` (10/10) y `Toast.test.tsx` (2/2). | APROBADO | 29/11/2026 00:35 | N/A | fix(cuadrillas): manejar delegacion y delegado anulables en tabla, modales y servicio |
| **TC-H68-WEB-19** | Integridad de clasificación HU-38 (`EVALUACION_PRIORIDAD`) tras normalización de payload WebSocket en `useEncargadoKanbanSocket` y `MisionDetalleModal` | Regresión / ICS | Hook / Componente | Crítica | Evento `incidente:actualizado` con reporte de prioridad de patrulla (`EVALUACION_PRIORIDAD`) sin campo `materialesConsumidos`. | Payload WS `EVALUACION_PRIORIDAD` pasando por `normalizarMaterialesConsumidos(undefined)` | El reporte mantiene clasificación de patrulla (`esReporteCierreCuadrilla === false`), no activa `faenasCuadrillaCompletadas` y no cierra la misión de verificación. | Falla por `BUG-H68-WEB-01`: `normalizarMaterialesConsumidos(undefined)` devuelve `[]` y dispara clasificación errónea como `REPORTE_CUADRILLA`. | FALLIDO | 29/11/2026 00:35 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **TC-H68-WEB-20** | Validación de paridad exacta entre `openapi.json` vivo y `src/types/api-generated.d.ts` para campos de proyección HU-68 | Contrato / Arquitectura | Integración / Tipos | Alta | Inspección comparativa entre `http://localhost:3001/openapi.json` y `src/types/api-generated.d.ts`. | Esquemas `ListarIncidentesResponse` e `IncidenteDetalleResponse.data.ultimoReporte` | Todos los campos HU-68 emitidos por `sgrai-api` figuran en `api-generated.d.ts` sin necesidad de extensiones manuales en `incidentesService.ts`. | Falla por `BUG-H68-WEB-02`: `api-generated.d.ts` está desactualizado respecto al spec vivo de `sgrai-api`. | FALLIDO | 29/11/2026 00:35 | (Pendiente) | Pendiente (Rechazado en Code Review) |

---

## 4. Bloque TSV

````tsv
ID Caso	Título del Caso de Prueba	Tipo de Prueba	Nivel	Prioridad	Precondición	Datos de Prueba (Payload / Headers / Query)	Resultado Esperado	Resultado Obtenido	Estado	Fecha / Hora Ejecución	Fecha / Hora Re-Test	Solución / Commit
BUG-H68-WEB-01	Prevención de falso positivo en esReporteCierreCuadrilla() al normalizar reportes EVALUACION_PRIORIDAD (HU-38) vía WebSocket	Regresión / Lógica de Estados	Unitaria / Hook / Modal	Crítica	Evento WS incidente:actualizado con reporte EVALUACION_PRIORIDAD sin materialesConsumidos (o con []) en tablero Kanban o MisionDetalleModal.	{ tipoReporte: 'EVALUACION_PRIORIDAD', versionReporte: 1, materialesConsumidos: normalizarMaterialesConsumidos(undefined) }	esReporteCierreCuadrilla() retorna false; no marca faenasCuadrillaCompletadas, no cierra misión VERIFICACION a COMPLETADA ni dispara toast de cierre de cuadrilla.	normalizarMaterialesConsumidos(undefined) inyecta [] y esReporteCierreCuadrilla() retorna true, reclasificando reportes HU-38 como REPORTE_CUADRILLA y cerrando visualmente misiones de verificación.	ABIERTO	29/11/2026 00:35	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H68-WEB-02	Sincronización de contrato OpenAPI (src/types/api-generated.d.ts) sin extensiones manuales en incidentesService.ts	Contrato / OpenAPI	Integración / Tipos	Alta	sgrai-api exponiendo http://localhost:3001/openapi.json actualizado con campos HU-68.	Comparativa openapi.json vs src/types/api-generated.d.ts y src/services/incidentesService.ts	api-generated.d.ts contiene faenasCuadrillaCompletadas, estadoTerrenoFinal, horasHombreRegistradas, dictamenTerreno y campos HU-68 de ultimoReporte sin parches manuales.	El spec vivo en localhost:3001 sí incluye los campos, pero api-generated.d.ts carece de ellos y incidentesService.ts los extiende manualmente violando GEMINI.md §4.	ABIERTO	29/11/2026 00:35	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H68-WEB-03	Normalización snake_case en mision:actualizada, refresco silencioso en IncidenteDetalleDrawer y guarda de montaje en MisionDetalleModal	Resiliencia / Tiempo Real	Hook / Componente	Media	Drawer de incidente y modal de misión abiertos recibiendo incidente:actualizado y mision:actualizada simultáneos.	mision:actualizada con horas_hombre / estado_terreno; desmontaje de MisionDetalleModal durante fetch de recarga	Payload normalizado en ambos eventos; refresco silencioso sin desmontar cuerpo del drawer ni duplicar listeners; sin setMision tras desmontar.	handleMisionEvent no normaliza snake_case; IncidenteDetalleDrawer registra 2 listeners de incidente:actualizado y ejecuta setCargando(true) desmontando el cuerpo; MisionDetalleModal omite guarda activo.	ABIERTO	29/11/2026 00:35	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H68-WEB-04	Gestión homogénea de salas Socket.io mediante roomManager.ts en drawers/modales y sala:encargados en useRecursos.ts	Arquitectura / WebSocket	Hook / Componente	Media	Apertura combinada de Kanban/Tablas con ModalAsignarCuadrilla, CuadrillaDetalleDrawer, IncidenteDetalleDrawer, MisionDetalleModal y useRecursos.	Inspección de llamadas socket.emit('join'/'unirse') vs suscribirSalasSocket	Todos los componentes gestionan salas mediante suscribirSalasSocket con conteo de referencias y useRecursos.ts incluye sala:encargados.	Los 4 drawers/modales emiten join/unirse fuera de roomManager.ts (riesgo de desuscripción al desmontar hooks hermanos) y useRecursos.ts omite sala:encargados.	ABIERTO	29/11/2026 00:35	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H68-WEB-05	Cumplimiento documental GEMINI.md §7 y §3 en manuales HU-68 y H17	Documentación / Estándar UI	Repositorio	Baja	Revisión de docs/manuals/H68-cierre-mision-cuadrilla-mando.md, docs/manuals/assets/ y docs/manuals/H17-detalle-mision.md.	Escaneo Unicode de emojis y verificación de directorio docs/manuals/assets/H68-cierre-mision-cuadrilla-mando/	Manual HU-68 incluye capturas en docs/manuals/assets/ y ningún manual editado en la rama contiene emojis.	Falta directorio de capturas para HU-68 y persiste emoji en docs/manuals/H17-detalle-mision.md:43.	ABIERTO	29/11/2026 00:35	(Pendiente)	Pendiente (Rechazado en Code Review)
TC-H68-WEB-01	Clasificación y peso jerárquico de REPORTE_CUADRILLA frente a reportes de patrulla en estadoUtils.ts	Unitaria / Lógica	Utilidad	Alta	Módulo src/lib/utils/estadoUtils.ts cargado en Vitest.	Objetos EVALUACION_PRIORIDAD, VERIFICACION_CIERRE y REPORTE_CUADRILLA (con horasHombre: 5.5 y materiales)	esReporteCierreCuadrilla identifica REPORTE_CUADRILLA, asigna peso 2 > 1 > 0 y no contamina calcularComparativaPersonasAfectadas.	Las aserciones en estadoUtils.test.ts (24/24) aprueban verificando pesos 2/1/0 y comparativa de patrulla intacta.	APROBADO	29/11/2026 00:35	N/A	feat(types): agregar contratos, formateadores y variantes de chip para cierre de cuadrilla (H68)
TC-H68-WEB-02	Formateo institucional de estado final del terreno, horas hombre, cantidades materiales y variantes de Chip	Unitaria / UI	Utilidad	Alta	Funciones formatearEstadoTerreno, obtenerVarianteChipEstadoTerreno, formatearHorasHombre y formatearCantidadMaterial.	Estados CONTROLADO, ESTABLE, FINALIZADO, REQUIERE_SEGUIMIENTO, CRITICO, INACCESIBLE; horas 1, 4.5, 6, null	Variantes success/warning/danger/neutral, formato singular/plural (1 hora hombre, 4,5 horas hombre) y cantidades con unidad o genérico.	Verificado en estadoUtils.test.ts con 100% de aserciones aprobadas en formato Sentence Case institucional.	APROBADO	29/11/2026 00:35	N/A	feat(types): agregar contratos, formateadores y variantes de chip para cierre de cuadrilla (H68)
TC-H68-WEB-03	Normalización de materiales consumidos en camelCase y snake_case con descarte de entradas inválidas	Unitaria / Sanitización	Utilidad	Alta	Invocación de normalizarMaterialesConsumidos con entradas mixtas y registros inválidos.	[{ recurso_id: 'rec-1', nombre_recurso: 'Sacos', cantidad: 20, unidad: 'sacos' }, { recursoId: '', cantidad: 5 }, { recursoId: 'x', cantidad: 0 }]	Retorna solo ítems válidos normalizados a MaterialConsumidoDetalle descartando IDs vacíos y cantidades <= 0.	normalizarMaterialesConsumidos filtra registros inválidos y unifica claves en estadoUtils.test.ts.	APROBADO	29/11/2026 00:35	N/A	feat(types): agregar contratos, formateadores y variantes de chip para cierre de cuadrilla (H68)
TC-H68-WEB-04	Recepción WebSocket de incidente:actualizado con REPORTE_CUADRILLA y normalización en useEncargadoKanbanSocket.ts	Tiempo Real / WebSocket	Hook	Crítica	Hook useEncargadoKanbanSocket montado y suscrito a salas encargado, sala:encargados y mapa.	Evento incidente:actualizado con nuevoEstado: 'EN_ATENCION', horas_hombre: 6.5, estadoTerreno: 'CONTROLADO', materiales_consumidos	Invoca onIncidenteActualizado normalizado a camelCase y actualiza ultimoEvento con "Informe final de cuadrilla recibido en INC-2026-0068: Terreno Controlado".	Verificado en useEncargadoKanbanSocket.test.ts (16/16 passing), con deduplicación activa ante emisiones por múltiples salas.	APROBADO	29/11/2026 00:35	N/A	feat(socket): sincronizar cierre de cuadrilla, disponibilidad y consumo de recursos en tiempo real (H68)
TC-H68-WEB-05	Procesamiento de mision:actualizada (COMPLETADA) sin sintetizar cierre de incidente y escucha de recurso:actualizado	Tiempo Real / Regla ICS	Hook	Crítica	Hook useEncargadoKanbanSocket con callbacks onIncidenteActualizado, onMisionActualizada y onRecursoActualizado.	mision:actualizada (estado: 'COMPLETADA', hito: 'MISION_COMPLETADA') + recurso:actualizado (estado: 'BAJO_STOCK', cantidad_inventario: 15)	onIncidenteActualizado no es invocado; onMisionActualizada y onRecursoActualizado reciben payloads normalizados con cantidadDisponible: 15.	Validado en useEncargadoKanbanSocket.test.ts confirmando separación estricta de eventos y cálculo de disponibilidad.	APROBADO	29/11/2026 00:35	N/A	feat(socket): sincronizar cierre de cuadrilla, disponibilidad y consumo de recursos en tiempo real (H68)
TC-H68-WEB-06	Preservación del incidente en columna EN_ATENCION (no cierre automático a RESUELTO, espera H86) y ordenamiento prioritario en useIncidentesKanban.ts	Regla de Negocio / Kanban	Hook	Crítica	Incidente en columna EN_ATENCION recibiendo REPORTE_CUADRILLA y posterior respaldo mision:actualizada (COMPLETADA).	Payload con tipoReporte: 'REPORTE_CUADRILLA', estadoTerreno: 'CONTROLADO', horasHombre: 5 y duplicado en mision:actualizada	El incidente permanece en EN_ATENCION (RESUELTO.length === 0), marca faenasCuadrillaCompletadas: true, sube al inicio de la columna y no duplica totalReportesTerreno.	Validado en useIncidentesKanban.test.ts (13/13 passing) confirmando protección anti-cierre y deduplicación de contador de reportes.	APROBADO	29/11/2026 00:35	N/A	feat(socket): sincronizar cierre de cuadrilla, disponibilidad y consumo de recursos en tiempo real (H68)
TC-H68-WEB-07	Visualización de distintivos Faenas finalizadas y chip semántico de terreno en IncidenteCard.tsx	UI / Semántica	Componente	Alta	Tarjeta en columna EN_ATENCION con faenasCuadrillaCompletadas: true y estadoTerrenoFinal: 'REQUIERE_SEGUIMIENTO'.	Props IncidenteResumen con estado EN_ATENCION, faenasCuadrillaCompletadas: true, estadoTerrenoFinal: 'REQUIERE_SEGUIMIENTO'	Muestra chip Faenas finalizadas, chip Terreno: Requiere seguimiento con variante warning, clase incidenteFaenasFinalizadas y sin emojis.	Validado en IncidenteCard.test.tsx (18/18 passing) verificando chips planos (border-radius: 0px) y clase CSS.	APROBADO	29/11/2026 00:35	N/A	feat(mando): visualizar informe tecnico final de cuadrilla, materiales consumidos y horas hombre (H68)
TC-H68-WEB-08	Renderizado de banner de cierre de faenas, priorización de REPORTE_CUADRILLA y ocultamiento de despacho en IncidenteDetalleDrawer.tsx	UI / Flujo ICS	Componente	Crítica	Drawer abierto sobre incidente EN_ATENCION con misión ATENCION_CUADRILLA en estado COMPLETADA y REPORTE_CUADRILLA.	IncidenteDetalle con VERIFICACION_CIERRE previo + REPORTE_CUADRILLA (horasHombre: 5.5, Sacos de arena: 25 sacos)	Despliega banner Faenas de cuadrilla finalizadas — Cuadrilla liberada, prioriza REPORTE_CUADRILLA en Último Reporte y oculta botón Despachar Cuadrilla.	Validado en IncidenteDetalleDrawer.test.tsx (23/23 passing) confirmando banner, métricas de materiales/horas y control de acciones.	APROBADO	29/11/2026 00:35	N/A	feat(mando): visualizar informe tecnico final de cuadrilla, materiales consumidos y horas hombre (H68)
TC-H68-WEB-09	Resumen de cierre de cuadrilla en IncidenteMisionesSection.tsx omitiendo métricas demográficas de patrulla	UI / Integridad	Componente	Alta	Tarjeta de misión ATENCION_CUADRILLA completada con REPORTE_CUADRILLA asociado en el drawer del incidente.	Reporte REPORTE_CUADRILLA con estadoTerreno: 'CONTROLADO', horasHombre: 4, materialesConsumidos y fechaCierre	Muestra fecha de cierre, chips de terreno/horas, resumen de materiales consumidos y omite bloque demográfico de familias/hogares (exclusivo de patrulla).	Validado en IncidenteMisionesSection.test.tsx (18/18 passing) confirmando presentación diferenciada por tipo de reporte.	APROBADO	29/11/2026 00:35	N/A	feat(mando): visualizar informe tecnico final de cuadrilla, materiales consumidos y horas hombre (H68)
TC-H68-WEB-10	Renderizado completo de REPORTE_CUADRILLA con tabla de materiales consumidos, horas hombre, alerta de terreno y galería adjunto:creado en MisionDetalleModal.tsx	UI / Integración WS	Componente	Crítica	MisionDetalleModal abierto sobre misión ATENCION_CUADRILLA recibiendo cierre vía incidente:actualizado y posterior adjunto:creado.	estadoTerreno: 'REQUIERE_SEGUIMIENTO', horasHombre: 6.5, Sacos de arena (25 sacos), adjunto trabajo_final.jpg	Renderiza tarjeta reporte-cierre-cuadrilla-*, alerta contextual de terreno, tabla de materiales, estado Completada, cuadrilla Disponible y miniatura reactiva del adjunto.	Validado en MisionDetalleModal.test.tsx (22/22 passing) confirmando tabla de insumos, unidad de medida en equipo y galería multimedia en vivo.	APROBADO	29/11/2026 00:35	N/A	feat(mando): visualizar informe tecnico final de cuadrilla, materiales consumidos y horas hombre (H68)
TC-H68-WEB-11	Renderizado de estado vacío limpio cuando el informe de cuadrilla no registra consumo de insumos (materialesConsumidos: [])	Caso de Borde / UI	Componente	Alta	MisionDetalleModal abierto sobre misión ATENCION_CUADRILLA completada sin materiales consumidos.	REPORTE_CUADRILLA con estadoTerreno: 'CONTROLADO', horasHombre: 2, materialesConsumidos: []	Muestra mensaje "No se registró consumo de insumos materiales durante esta faena." sin errores de tabla ni afectación de stock.	Validado en MisionDetalleModal.test.tsx confirmando renderizado limpio sin insumos consumidos.	APROBADO	29/11/2026 00:35	N/A	feat(mando): visualizar informe tecnico final de cuadrilla, materiales consumidos y horas hombre (H68)
TC-H68-WEB-12	Retorno inmediato de cuadrilla a estado DISPONIBLE en useCuadrillas.ts, CuadrillaDetalleDrawer.tsx y ModalAsignarCuadrilla.tsx	Tiempo Real / Disponibilidad	Hook / Componente	Crítica	Cuadrilla en EN_MISION recibe evento cuadrilla:actualizada con estado: 'DISPONIBLE'.	Payload WS: { id: 'cuad-1', nombre: 'Cuadrilla Norte', estado: 'DISPONIBLE' }	Actualiza estado a DISPONIBLE, limpia misionActiva, rehabilita edición/desactivación en drawer y vuelve visible a la cuadrilla en el selector de ModalAsignarCuadrilla.	Validado en useCuadrillas.test.ts (6/6), CuadrillaDetalleDrawer.test.tsx (8/8) y ModalAsignarCuadrilla.test.tsx (6/6).	APROBADO	29/11/2026 00:35	N/A	feat(socket): sincronizar cierre de cuadrilla, disponibilidad y consumo de recursos en tiempo real (H68)
TC-H68-WEB-13	Actualización reactiva de stock e inventario (BAJO_STOCK / descuento de consumo) en useRecursos.ts	Tiempo Real / Inventario	Hook	Alta	Tabla de recursos montada con recurso a granel recibiendo recurso:actualizado tras cierre de cuadrilla.	Payload WS: { id: 'rec-sacos', estado: 'BAJO_STOCK', cantidad_inventario: 15, cantidad_en_uso: 0 }	Actualiza en sitio cantidadInventario, cantidadDisponible: 15 y estado BAJO_STOCK sin recargar página.	Validado en useRecursos.test.ts (1/1 passing) verificando mutación reactiva y limpieza de listener al desmontar.	APROBADO	29/11/2026 00:35	N/A	feat(socket): sincronizar cierre de cuadrilla, disponibilidad y consumo de recursos en tiempo real (H68)
TC-H68-WEB-14	Actualización reactiva del listado de misiones y KPIs ante mision:actualizada (COMPLETADA) con adjunción de token JWT	Tiempo Real / DAL	Hook / Servicio	Alta	useMisiones.ts, MisionesModal.tsx y useIncidentesKpis.ts montados recibiendo mision:actualizada.	Payload WS mision:actualizada (estado: 'COMPLETADA', fechaCierre) + header Authorization: Bearer <jwt> en GET /api/misiones	Actualiza estado de misión y fecha de cierre en la tabla, dispara refresco silencioso de KPIs y adjunta JWT en consulta REST.	Validado en useMisiones.test.ts (1/1), MisionesModal.test.tsx (3/3) y useIncidentesKpis.test.ts (9/9).	APROBADO	29/11/2026 00:35	N/A	fix(mando): adjuntar token JWT al listar misiones operativas y mostrar evidencias preliminares en detalle (H68)
TC-H68-WEB-15	Conteo de referencias en roomManager.ts para evitar expulsión de salas compartidas al cerrar modales secundarios	Resiliencia / WebSocket	Utilidad	Alta	Dos consumidores suscritos a las mismas salas sobre una instancia compartida de socket.	suscribirSalasSocket invocado por Kanban + modal secundario y posterior desuscripción del modal	El primer unsubscribe no emite leave/salir; solo se emiten al liberar el último consumidor activo.	Validado en roomManager.test.ts (2/2 passing) verificando ref-counting y reconexión.	APROBADO	29/11/2026 00:35	N/A	fix(mando): sincronizar kanban por salas socket y estandarizar toasts
TC-H68-WEB-16	Bloqueo perimetral RBAC en src/proxy.ts impidiendo acceso de DELEGADO_CUADRILLA a /gestion/admin/recursos y /gestion/admin/cuadrillas	Seguridad / RBAC	Middleware	Crítica	Usuario autenticado con JWT rolCodigo: 'DELEGADO_CUADRILLA' intentando acceder a rutas de escritorio /gestion/*.	Cookie sgrai_auth_token con rol DELEGADO_CUADRILLA sobre GET /gestion/admin/recursos y /gestion/admin/cuadrillas	Redirección HTTP 307 inmediata hacia /terreno sin exponer vistas administrativas ni de mando.	Validado en src/__tests__/proxy.test.ts (6/6 passing) confirmando redirección 307 a /terreno.	APROBADO	29/11/2026 00:35	N/A	test(mando): cubrir cierre de mision de cuadrilla, inventario reactivo, disponibilidad y perimetro RBAC (H68)
TC-H68-WEB-17	Verificación en vivo de autenticación obligatoria en POST /api/misiones/{id}/cerrar y existencia en OpenAPI de sgrai-api	Seguridad / Contrato	Integración API	Crítica	sgrai-api en ejecución local en http://localhost:3001.	POST /api/misiones/00000000-0000-4000-8000-000000000001/cerrar sin cabecera Authorization	Rechazo HTTP 401 Unauthorized indicando obligatoriedad de Authorization: Bearer <token> y ruta documentada con permiso misiones:terreno:ejecutar.	Respuesta real 401 Unauthorized ({"message":"Se requiere cabecera de autenticación Authorization: Bearer <token>."}) y operación presente en openapi.json.	APROBADO	29/11/2026 00:35	N/A	feat(types): agregar contratos, formateadores y variantes de chip para cierre de cuadrilla (H68)
TC-H68-WEB-18	Manejo seguro de delegacion y delegado anulables en tabla y modales de cuadrillas y estandarización de toasts (cuadrilla / inventario)	Robustez / UI	Componente	Media	Cuadrilla sin delegación/delegado renderizada en CuadrillasTabla; emisión de toasts con íconos cuadrilla e inventario.	Registro CuadrillaItem con delegacion: null, delegado: null; ToastItem con icon: 'cuadrilla' y 'inventario'	Renderizado sin excepciones (Sin delegación / Sin delegado), toasts planos (borderRadius: 0) con íconos Lucide (HardHat, Package) y deduplicación por dedupKey.	Validado en CuadrillasTabla.test.tsx (10/10) y Toast.test.tsx (2/2).	APROBADO	29/11/2026 00:35	N/A	fix(cuadrillas): manejar delegacion y delegado anulables en tabla, modales y servicio
TC-H68-WEB-19	Integridad de clasificación HU-38 (EVALUACION_PRIORIDAD) tras normalización de payload WebSocket en useEncargadoKanbanSocket y MisionDetalleModal	Regresión / ICS	Hook / Componente	Crítica	Evento incidente:actualizado con reporte de prioridad de patrulla (EVALUACION_PRIORIDAD) sin campo materialesConsumidos.	Payload WS EVALUACION_PRIORIDAD pasando por normalizarMaterialesConsumidos(undefined)	El reporte mantiene clasificación de patrulla (esReporteCierreCuadrilla === false), no activa faenasCuadrillaCompletadas y no cierra la misión de verificación.	Falla por BUG-H68-WEB-01: normalizarMaterialesConsumidos(undefined) devuelve [] y dispara clasificación errónea como REPORTE_CUADRILLA.	FALLIDO	29/11/2026 00:35	(Pendiente)	Pendiente (Rechazado en Code Review)
TC-H68-WEB-20	Validación de paridad exacta entre openapi.json vivo y src/types/api-generated.d.ts para campos de proyección HU-68	Contrato / Arquitectura	Integración / Tipos	Alta	Inspección comparativa entre http://localhost:3001/openapi.json y src/types/api-generated.d.ts.	Esquemas ListarIncidentesResponse e IncidenteDetalleResponse.data.ultimoReporte	Todos los campos HU-68 emitidos por sgrai-api figuran en api-generated.d.ts sin necesidad de extensiones manuales en incidentesService.ts.	Falla por BUG-H68-WEB-02: api-generated.d.ts está desactualizado respecto al spec vivo de sgrai-api.	FALLIDO	29/11/2026 00:35	(Pendiente)	Pendiente (Rechazado en Code Review)
````

---

## 5. Guía de Ejecución Paso a Paso y Evidencias Técnicas Replicables

### 5.1. Ejecución Focalizada de Suites HU-68 (Vitest)

```bash
npx vitest run \
  src/lib/utils/__tests__/estadoUtils.test.ts \
  src/lib/socket/__tests__/roomManager.test.ts \
  src/hooks/__tests__/useEncargadoKanbanSocket.test.ts \
  src/hooks/__tests__/useIncidentesKanban.test.ts \
  src/hooks/__tests__/useIncidentesKpis.test.ts \
  src/hooks/__tests__/useCuadrillas.test.ts \
  src/hooks/__tests__/useMisiones.test.ts \
  src/hooks/__tests__/useRecursos.test.ts \
  src/components/mando/__tests__/IncidenteCard.test.tsx \
  src/components/mando/__tests__/IncidenteDetalleDrawer.test.tsx \
  src/components/mando/__tests__/IncidenteMisionesSection.test.tsx \
  src/components/mando/__tests__/ModalAsignarCuadrilla.test.tsx \
  src/components/mando/mision/__tests__/MisionDetalleModal.test.tsx \
  src/components/mando/misiones/__tests__/MisionesModal.test.tsx \
  src/components/admin/cuadrillas/__tests__/CuadrillaDetalleDrawer.test.tsx \
  src/components/admin/cuadrillas/__tests__/CuadrillasTabla.test.tsx \
  src/components/ui/__tests__/Toast.test.tsx \
  src/__tests__/proxy.test.ts
```

También es posible filtrar únicamente los casos etiquetados `HU-68`:

```bash
npm test -- -t "HU-68|H68"
```

*Resultado observado (`29/11/2026 00:35`):*

```text
 ✓ src/__tests__/proxy.test.ts (6 tests) 23ms
 ✓ src/hooks/__tests__/useEncargadoKanbanSocket.test.ts (16 tests) 97ms
 ✓ src/hooks/__tests__/useRecursos.test.ts (1 test) 92ms
 ✓ src/hooks/__tests__/useCuadrillas.test.ts (6 tests) 430ms
 ✓ src/components/ui/__tests__/Toast.test.tsx (2 tests) 440ms
 ✓ src/hooks/__tests__/useIncidentesKpis.test.ts (9 tests) 589ms
 ✓ src/components/mando/__tests__/IncidenteCard.test.tsx (18 tests) 745ms
 ✓ src/hooks/__tests__/useIncidentesKanban.test.ts (13 tests) 818ms
 ✓ src/components/admin/cuadrillas/__tests__/CuadrillaDetalleDrawer.test.tsx (8 tests) 926ms
 ✓ src/components/admin/cuadrillas/__tests__/CuadrillasTabla.test.tsx (10 tests) 1047ms
 ✓ src/components/mando/misiones/__tests__/MisionesModal.test.tsx (3 tests) 673ms
 ✓ src/components/mando/__tests__/IncidenteMisionesSection.test.tsx (18 tests) 1229ms
 ✓ src/lib/utils/__tests__/estadoUtils.test.ts (24 tests) 28ms
 ✓ src/components/mando/__tests__/ModalAsignarCuadrilla.test.tsx (6 tests) 975ms
 ✓ src/lib/socket/__tests__/roomManager.test.ts (2 tests) 6ms
 ✓ src/hooks/__tests__/useMisiones.test.ts (1 test) 71ms
 ✓ src/components/mando/mision/__tests__/MisionDetalleModal.test.tsx (22 tests) 1480ms
 ✓ src/components/mando/__tests__/IncidenteDetalleDrawer.test.tsx (23 tests) 1608ms

 Test Files  18 passed (18)
      Tests  188 passed (188)
```

### 5.2. Reproducción Directa de `BUG-H68-WEB-01` (Falso Positivo sobre `EVALUACION_PRIORIDAD`)

```bash
npx tsx -e '
import { esReporteCierreCuadrilla, normalizarMaterialesConsumidos } from "./src/lib/utils/estadoUtils";
const repH38 = {
  id: "rep-1",
  misionId: "mis-1",
  tipoReporte: "EVALUACION_PRIORIDAD",
  versionReporte: 1,
  etiquetaReporte: "Reporte #1 (Inicial)",
  prioridadSugerida: "ALTA",
  prioridadAsignada: "ALTA",
  materialesConsumidos: normalizarMaterialesConsumidos(undefined),
};
console.log("normalizarMaterialesConsumidos(undefined) =", repH38.materialesConsumidos);
console.log("esReporteCierreCuadrilla(repH38) =", esReporteCierreCuadrilla(repH38));
'
```

*Resultado observado (evidencia de defecto):*

```text
normalizarMaterialesConsumidos(undefined) = []
esReporteCierreCuadrilla(repH38) = true
```

### 5.3. Verificación de Contrato OpenAPI Vivo y Seguridad HTTP contra `sgrai-api` (cURL)

1. **Verificación de paridad entre `http://localhost:3001/openapi.json` y `src/types/api-generated.d.ts` (`BUG-H68-WEB-02` / `TC-H68-WEB-20`):**

```bash
curl -sS http://localhost:3001/openapi.json | node -e '
const fs = require("fs");
const spec = JSON.parse(fs.readFileSync(0, "utf8"));
const incItem = spec.components?.schemas?.ListarIncidentesResponse?.properties?.data?.items?.properties || {};
const incDet = spec.components?.schemas?.IncidenteDetalleResponse?.properties?.data?.properties || {};
console.log("Has faenasCuadrillaCompletadas in ListarIncidentesResponse?", "faenasCuadrillaCompletadas" in incItem);
console.log("Has estadoTerrenoFinal in ListarIncidentesResponse?", "estadoTerrenoFinal" in incItem);
console.log("Has horasHombreRegistradas in ListarIncidentesResponse?", "horasHombreRegistradas" in incItem);
console.log("IncidenteDetalleResponse.ultimoReporte keys:", Object.keys(incDet.ultimoReporte?.properties || {}));
console.log("POST /api/misiones/{id}/cerrar exists?", Boolean(spec.paths?.["/api/misiones/{id}/cerrar"]?.post));
'
```

*Resultado real observado:*

```text
Has faenasCuadrillaCompletadas in ListarIncidentesResponse? true
Has estadoTerrenoFinal in ListarIncidentesResponse? true
Has horasHombreRegistradas in ListarIncidentesResponse? true
IncidenteDetalleResponse.ultimoReporte keys: [
  'origen', 'reporteId', 'misionId', 'misionCodigo', 'evaluadorNombre',
  'creadoEn', 'resumen', 'prioridadAsignada', 'dictamen', 'motivoNoAbordable',
  'tipoReporte', 'estadoTerreno', 'etiquetaReporte', 'horasHombre',
  'requiereApoyoAdicional', 'materialesConsumidos', 'versionReporte', 'esRectificacion'
]
POST /api/misiones/{id}/cerrar exists? true
```

2. **Verificación de rechazo HTTP `401` sin JWT en `POST /api/misiones/{id}/cerrar` (`TC-H68-WEB-17`):**

```bash
curl -sS -i -X POST "http://localhost:3001/api/misiones/00000000-0000-4000-8000-000000000001/cerrar" \
  -H "Content-Type: application/json" \
  -d '{"resumen_faenas":"Prueba sin autenticacion de cierre de mision","horas_hombre":2,"estado_terreno":"CONTROLADO","materiales_consumidos":[]}'
```

*Respuesta real observada:*

```http
HTTP/1.1 401 Unauthorized
content-type: application/json

{"message":"Se requiere cabecera de autenticación Authorization: Bearer <token>."}
```

3. **Verificación de rechazo HTTP `401` sin Bearer en `GET /api/incidentes`:**

```bash
curl -sS "http://localhost:3001/api/incidentes?estado=EN_ATENCION&limit=3" \
  -H "x-user-id: 00000000-0000-4000-8000-000000000003"
```

*Respuesta real observada:*

```json
{"message":"Se requiere cabecera de autenticación Authorization: Bearer <token>."}
```

### 5.4. Suite Global, ESLint, Build de Producción y TypeScript

```bash
npm test
npm run lint
npm run build
npx tsc --noEmit
```

*Resultados reales observados (`29/11/2026 00:35`):*

```text
npm test         -> Test Files  132 passed (132) | Tests  948 passed (948)
npm run lint     -> 0 errors, 0 warnings
npm run build    -> Compiled successfully | 47/47 rutas generadas
npx tsc --noEmit -> 0 errores
```

---

## 6. Matriz de Trazabilidad de Criterios de Aceptación (HU-68 — Alcance `sgrai-web`)

| Criterio de Aceptación / Requisito HU-68 | Alcance en `sgrai-web` | Casos de Prueba Asociados | Resultado en QA |
| :--- | :--- | :--- | :--- |
| **CA-1 (Interfaz de cierre para Delegado de Cuadrilla)** | Bloqueo perimetral en `proxy.ts` redirigiendo `DELEGADO_CUADRILLA` hacia `/terreno` (`sgrai-pwa`) y documentación operativa en `docs/manuals/`. | `TC-H68-WEB-16`, `BUG-H68-WEB-05` | **PARCIAL** (RBAC perimetral aprobado; pendiente `BUG-H68-WEB-05` en manuales) |
| **CA-2 (Visualización de resumen de faenas, materiales consumidos, horas hombre y estado final del terreno)** | Renderizado del `REPORTE_CUADRILLA` en `IncidenteCard`, `IncidenteDetalleDrawer`, `IncidenteUltimoReporteSection`, `IncidenteMisionesSection` y `MisionDetalleModal`, con y sin consumo de insumos. | `TC-H68-WEB-01`, `TC-H68-WEB-02`, `TC-H68-WEB-03`, `TC-H68-WEB-07`, `TC-H68-WEB-08`, `TC-H68-WEB-09`, `TC-H68-WEB-10`, `TC-H68-WEB-11`, `BUG-H68-WEB-01`, `TC-H68-WEB-19` | **FALLIDO** (Regresión crítica `BUG-H68-WEB-01` reclasifica reportes HU-38 como `REPORTE_CUADRILLA`) |
| **CA-3 (Reflejo de transacción atómica: `COMPLETADA`, `cuadrilla.estado = DISPONIBLE`, descuento de stock, hito y preservación de incidente en `EN_ATENCION`)** | Actualización en vivo de tablero Kanban, disponibilidad en tabla/drawer/selector de cuadrillas, inventario reactivo y bitácora de misión, sin cerrar el incidente a `RESUELTO` (espera HU-86). | `TC-H68-WEB-06`, `TC-H68-WEB-12`, `TC-H68-WEB-13`, `TC-H68-WEB-14`, `BUG-H68-WEB-02`, `TC-H68-WEB-20` | **FALLIDO** (Contrato `api-generated.d.ts` desincronizado — `BUG-H68-WEB-02`) |
| **CA-4 (Recepción WebSocket de `mision:actualizada`, `incidente:actualizado`, `cuadrilla:actualizada` y `recurso:actualizado` en salas `encargado` y `mapa`)** | Suscripción, normalización, deduplicación y gestión de salas compartidas en hooks, Kanban, drawers y modales. | `TC-H68-WEB-04`, `TC-H68-WEB-05`, `TC-H68-WEB-15`, `BUG-H68-WEB-03`, `BUG-H68-WEB-04` | **FALLIDO** (Pendientes `BUG-H68-WEB-03` y `BUG-H68-WEB-04`) |
| **CA-5 (Endpoint `POST /api/misiones/{id}/cerrar` con permiso RBAC `misiones:terreno:ejecutar`)** | Constante `MISIONES_TERRENO_EJECUTAR` en `src/types/seguridad.ts`, verificación de contrato OpenAPI y validación de rechazo `401` sin JWT. | `TC-H68-WEB-17` | **APROBADO** |

> *Nota de alcance entre repositorios:* El formulario móvil y soporte offline de `Finalizar Misión e Informe Técnico` pertenecen a `sgrai-pwa`, y la transacción atómica SQL/Kysely junto al control RBAC `misiones:terreno:ejecutar` de `POST /api/misiones/{id}/cerrar` pertenecen a `sgrai-api`, siendo certificados en sus respectivos repositorios.

---

## 7. Veredicto de Auditoría QA

- **Estado Actual:** `RECHAZADO EN CODE REVIEW (CHANGES REQUESTED — NO APTO PARA MERGE A DEVELOP)`.
- **Criterios de Salida para Re-Test:**
  1. Corregir `BUG-H68-WEB-01` (severidad Crítica) en `src/lib/utils/estadoUtils.ts`, `src/hooks/useEncargadoKanbanSocket.ts` y `src/components/mando/mision/MisionDetalleModal.tsx`, añadiendo pruebas de regresión que aseguren que un reporte `EVALUACION_PRIORIDAD` sin `materialesConsumidos` (o con `[]`) jamás sea clasificado como `REPORTE_CUADRILLA` ni cierre visualmente una misión de verificación.
  2. Corregir `BUG-H68-WEB-02` (severidad Alta) regenerando `src/types/api-generated.d.ts` mediante `npm run generate-api-types` frente al `openapi.json` actualizado de `sgrai-api` y eliminando las extensiones manuales redundantes en `src/services/incidentesService.ts`.
  3. Corregir `BUG-H68-WEB-03` (severidad Media) normalizando `reporteTerreno` en `handleMisionEvent`, consolidando el listener duplicado y refresco silencioso en `IncidenteDetalleDrawer.tsx`, y agregando guarda de montaje en las recargas asíncronas de `MisionDetalleModal.tsx`.
  4. Corregir `BUG-H68-WEB-04` (severidad Media) migrando la suscripción de salas de `ModalAsignarCuadrilla.tsx`, `CuadrillaDetalleDrawer.tsx`, `IncidenteDetalleDrawer.tsx` y `MisionDetalleModal.tsx` a `suscribirSalasSocket` (`roomManager.ts`) e incluyendo `sala:encargados` en `useRecursos.ts`.
  5. Subsanar `BUG-H68-WEB-05` (severidad Baja) agregando capturas en `docs/manuals/assets/H68-cierre-mision-cuadrilla-mando/` y eliminando el emoji residual en `docs/manuals/H17-detalle-mision.md:43`.
