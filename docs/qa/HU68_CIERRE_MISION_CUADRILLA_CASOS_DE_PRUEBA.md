# Plan y Reporte de Pruebas QA — HU-68: Informe Técnico Final y Cierre de Misión de Cuadrilla en el Centro de Mando (Frontend / Web)

**Proyecto:** SGRAI — Sistema de Gestión de Recursos para Atención de Incidentes (DGRD Municipalidad de Valdivia)  
**Repositorio:** `sgrai-web`  
**Rama Evaluada:** `feature/H68-cierre-mision-cuadrilla`  
**Historia de Usuario:** HU-68 — *Informe Técnico Final de Resolución de Emergencia y Cierre de Misión de Cuadrilla (Impacto y Monitoreo en Centro de Mando Web)*  
**Desarrollador Asignado:** `zetastormy`  
**Estado de Certificación QA:** `APROBADO EN RE-TEST — 5 DEFECTOS SUBSANADOS (APTO PARA MERGE A DEVELOP)`  
**Fecha de Auditoría Inicial:** `29/11/2026 00:35`  
**Fecha de Re-Test Final:** `30/11/2026 12:22`

---

## 1. Resumen Ejecutivo de Auditoría Técnica

Durante la auditoría inicial (`29/11/2026 00:35`) sobre la rama `feature/H68-cierre-mision-cuadrilla` del repositorio `sgrai-web`, se inspeccionó el código fuente, los contratos OpenAPI, la sincronización WebSocket (Socket.io), las reglas de negocio del Sistema de Comando de Incidentes (ICS), el perímetro RBAC y la documentación de usuario. En dicho ciclo se detectaron **5 defectos reales** (`BUG-H68-WEB-01` Crítico, `BUG-H68-WEB-02` Alto, `BUG-H68-WEB-03` Medio, `BUG-H68-WEB-04` Medio y `BUG-H68-WEB-05` Bajo), destacándose una regresión crítica sobre HU-38 en `esReporteCierreCuadrilla()` y la desincronización de `src/types/api-generated.d.ts`.

Tras la integración de `develop` y la remediación formal implementada en `fix(mando): resolver observaciones QA de HU-68 (BUG-H68-WEB-01..05)`, el **Re-Test Final (`30/11/2026 12:22`)** confirma el cierre efectivo de los 5 defectos, la incorporación de 36 nuevas pruebas automatizadas de regresión (alcanzando 224/224 pruebas en la suite focalizada HU-68 y 1105/1105 en la suite global), la paridad completa del contrato OpenAPI en `src/types/api-generated.d.ts`, 0 errores en ESLint/TypeScript y la compilación limpia de las 49 rutas de producción.

| Métrica de Calidad | Auditoría Inicial (`29/11/2026 00:35`) | Re-Test Final (`30/11/2026 12:22`) | Estado |
| :--- | :--- | :--- | :--- |
| **Total de Ítems en Matriz** | 25 (`5` Bugs + `20` TCs) | 25 (`5` Bugs + `20` TCs) | **25 Evaluados** |
| **Ítems Aprobados / Corregidos** | 18 / 25 (`72%`) | 25 / 25 (`100%`) | **100% Aprobado** |
| **Ítems Fallidos / Abiertos** | 7 (`5` Bugs + `2` TCs Fallidos) | 0 | **Sin Bloqueantes** |
| **Defectos Abiertos (`ABIERTO`)** | 5 (`1` Crítico, `1` Alto, `2` Medios, `1` Bajo) | 0 | **Todos Subsanados** |
| **Suite Unitaria Focalizada HU-68 (Vitest)** | 188 / 188 (`18` archivos) | 224 / 224 (`18` archivos) | **100% Passing** |
| **Suite Global Vitest (`npm test`)** | 948 / 948 (`132` archivos) | 1105 / 1105 (`146` archivos) | **100% Passing** |
| **Compilación TypeScript (`npx tsc --noEmit`)** | 0 errores | 0 errores | **Cumple** |
| **ESLint (`npm run lint`)** | 0 errores, 0 warnings | 0 errores (3 warnings previos en `useIncidentesKanban.test.ts`) | **Cumple** |
| **Build Producción (`npm run build`)** | 47 / 47 rutas OK | 49 / 49 rutas OK | **Cumple** |
| **Contrato OpenAPI (`openapi.json` vs `api-generated.d.ts`)** | Desincronizado (`BUG-H68-WEB-02`) | Sincronizado con todos los campos HU-68 | **Cumple** |

---

## 2. Registro Técnico de Defectos

### `BUG-H68-WEB-01` (Severidad: Crítica — **CORREGIDO**) — Falso positivo en `esReporteCierreCuadrilla()` que reclasificaba reportes `EVALUACION_PRIORIDAD` (HU-38) como cierre de cuadrilla (`REPORTE_CUADRILLA`)

- **Archivos verificados:**
  - `src/lib/utils/estadoUtils.ts` (líneas 443–471)
  - `src/hooks/useEncargadoKanbanSocket.ts` (líneas 237–325)
  - `src/components/mando/mision/MisionDetalleModal.tsx` (líneas 302–309)
  - `src/lib/utils/__tests__/estadoUtils.test.ts`, `src/hooks/__tests__/useEncargadoKanbanSocket.test.ts`, `src/components/mando/mision/__tests__/MisionDetalleModal.test.tsx`
- **Resolución verificada en Re-Test (`30/11/2026 12:22`):**
  1. `esReporteCierreCuadrilla()` en `src/lib/utils/estadoUtils.ts` retorna `reporte.tipoReporte.trim().toUpperCase() === 'REPORTE_CUADRILLA'` inmediatamente cuando `tipoReporte` está presente, descartando de raíz `EVALUACION_PRIORIDAD` y `VERIFICACION_CIERRE`; además, en el respaldo sin `tipoReporte` exige `Array.isArray(reporte.materialesConsumidos) && reporte.materialesConsumidos.length > 0`.
  2. `normalizarReporteTerrenoSocket()` en `useEncargadoKanbanSocket.ts` y `handleIncidenteActualizado` en `MisionDetalleModal.tsx` solo normalizan `materialesConsumidos` si el campo viene explícitamente presente en el payload entrante; en caso contrario mantienen `undefined`.
  3. Verificación directa ejecutada con `npx tsx`: `esReporteCierreCuadrilla({ tipoReporte: 'EVALUACION_PRIORIDAD', materialesConsumidos: [] }) === false`, `esReporteCierreCuadrilla({ materialesConsumidos: [] }) === false` y `esReporteCierreCuadrilla({ tipoReporte: 'REPORTE_CUADRILLA', materialesConsumidos: [] }) === true`. Cubierto por pruebas de regresión en las tres suites.

---

### `BUG-H68-WEB-02` (Severidad: Alta — **CORREGIDO**) — Contrato OpenAPI desincronizado (`src/types/api-generated.d.ts`) y extensiones manuales redundantes en `src/services/incidentesService.ts`

- **Archivos verificados:**
  - `src/types/api-generated.d.ts`
  - `src/services/incidentesService.ts` (líneas 32–75)
- **Resolución verificada en Re-Test (`30/11/2026 12:22`):**
  1. `src/types/api-generated.d.ts` incorpora todos los campos de proyección HU-68 emitidos por `sgrai-api` (`faenasCuadrillaCompletadas`, `estadoTerrenoFinal`, `horasHombreRegistradas`, `dictamenTerreno`, `materialesConsumidos`, `horasHombre`, `etiquetaReporte`, `requiereApoyoAdicional`).
  2. `src/services/incidentesService.ts` retiró las extensiones manuales redundantes en `IncidenteResumen`, `UltimoReporteIncidenteResumen` e `IncidenteDetalle`, derivando directamente de los esquemas OpenAPI autogenerados conforme a `GEMINI.md §4`.

---

### `BUG-H68-WEB-03` (Severidad: Media — **CORREGIDO**) — Normalización `snake_case` en `mision:actualizada`, refresco silencioso consolidado en `IncidenteDetalleDrawer.tsx` y guarda de montaje en `MisionDetalleModal.tsx`

- **Archivos verificados:**
  - `src/hooks/useEncargadoKanbanSocket.ts` (líneas 237–325, 607–618)
  - `src/components/mando/IncidenteDetalleDrawer.tsx` (líneas 111–174, 550–654)
  - `src/components/mando/mision/MisionDetalleModal.tsx` (líneas 121, 193–198, 435–441, 508–514, 528–546)
- **Resolución verificada en Re-Test (`30/11/2026 12:22`):**
  1. Se extrajo `normalizarReporteTerrenoSocket()` en `useEncargadoKanbanSocket.ts` y se reutiliza tanto en `incidente:actualizado` como en `mision:actualizada` (incluyendo soporte para `reporte_terreno`, `horas_hombre`, `estado_terreno`, `resumen_faenas` y `materiales_consumidos`).
  2. `IncidenteDetalleDrawer.tsx` consolidó el listener de `incidente:actualizado` en una única suscripción, añadió soporte de recarga silenciosa (`cargarDetalle(true)`) con debounce de 80 ms y control de secuencia (`solicitudDetalleSeqRef`) sin ejecutar `setCargando(true)` ni desmontar el contenido del drawer.
  3. `MisionDetalleModal.tsx` protege todas las recargas asíncronas gatilladas por eventos WebSocket (`adjunto:creado`, `incidente:actualizado`, `mision:actualizada`, `mision:rechazada`) con la bandera `activo` limpiada en el retorno del `useEffect`.

---

### `BUG-H68-WEB-04` (Severidad: Media — **CORREGIDO**) — Homogeneización de salas Socket.io mediante `roomManager.ts` en drawers/modales y adición de `sala:encargados` en `useRecursos.ts`

- **Archivos verificados:**
  - `src/components/admin/cuadrillas/CuadrillaDetalleDrawer.tsx` (líneas 174–177, 227)
  - `src/components/mando/ModalAsignarCuadrilla.tsx` (líneas 143–146, 176)
  - `src/components/mando/IncidenteDetalleDrawer.tsx` (líneas 301–304, 647)
  - `src/components/mando/mision/MisionDetalleModal.tsx` (líneas 127–130, 541)
  - `src/hooks/useRecursos.ts` (líneas 165–169)
- **Resolución verificada en Re-Test (`30/11/2026 12:22`):**
  1. Los 4 componentes secundarios (`CuadrillaDetalleDrawer`, `ModalAsignarCuadrilla`, `IncidenteDetalleDrawer` y `MisionDetalleModal`) migraron a `suscribirSalasSocket(socket, [{ sala: 'encargado' }, { sala: 'sala:encargados' }])` con liberación `desuscribirSalas()` al desmontar, evitando desincronización del contador de referencias sobre el socket compartido.
  2. `useRecursos.ts` incorporó la sala `sala:encargados` junto a `encargado` y `supervisor`, validado en `useRecursos.test.ts` y en pruebas dedicadas de los 4 componentes.

---

### `BUG-H68-WEB-05` (Severidad: Baja — **CORREGIDO**) — Eliminación de emoji residual en `docs/manuals/H17-detalle-mision.md` y verificación documental HU-68

- **Archivos verificados:**
  - `docs/manuals/H17-detalle-mision.md` (línea 43)
  - `docs/manuals/H68-cierre-mision-cuadrilla-mando.md`
- **Resolución verificada en Re-Test (`30/11/2026 12:22`):**
  - Se eliminó el emoji pictográfico (`U+1F441`) de `docs/manuals/H17-detalle-mision.md:43`, confirmando mediante escaneo Unicode **0 emojis** en ambos manuales (`H17-detalle-mision.md` y `H68-cierre-mision-cuadrilla-mando.md`).
  - *Observación no bloqueante de documentación visual:* el directorio `docs/manuals/assets/H68-cierre-mision-cuadrilla-mando/` podrá incorporarse de forma incremental en la fase de documentación gráfica de usuario, consistente con el estándar vigente de los manuales de Centro de Mando ya integrados en `develop` (`H35`, `H37`, `H39`, `H41`).

---

## 3. Matriz Consolidada de Casos de Prueba (13 Columnas)

| ID Caso | Título del Caso de Prueba | Tipo de Prueba | Nivel | Prioridad | Precondición | Datos de Prueba (Payload / Headers / Query) | Resultado Esperado | Resultado Obtenido | Estado | Fecha / Hora Ejecución | Fecha / Hora Re-Test | Solución / Commit |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **BUG-H68-WEB-01** | Prevención de falso positivo en `esReporteCierreCuadrilla()` al normalizar reportes `EVALUACION_PRIORIDAD` (HU-38) vía WebSocket | Regresión / Lógica de Estados | Unitaria / Hook / Modal | Crítica | Evento WS `incidente:actualizado` con reporte `EVALUACION_PRIORIDAD` sin `materialesConsumidos` (o con `[]`) en tablero Kanban o `MisionDetalleModal`. | `{ tipoReporte: 'EVALUACION_PRIORIDAD', versionReporte: 1, materialesConsumidos: normalizarMaterialesConsumidos(undefined) }` | `esReporteCierreCuadrilla()` retorna `false`; no marca `faenasCuadrillaCompletadas`, no cierra misión `VERIFICACION` a `COMPLETADA` ni dispara toast de cierre de cuadrilla. | En Re-Test: `esReporteCierreCuadrilla()` evalúa `tipoReporte` estrictamente y exige `length > 0` en fallback; `useEncargadoKanbanSocket` y `MisionDetalleModal` preservan `undefined` si el campo no viene en el payload. Validado por `tsx` y pruebas de regresión. | CORREGIDO | 29/11/2026 00:35 | 30/11/2026 12:22 | fix(mando): resolver observaciones QA de HU-68 (BUG-H68-WEB-01..05) |
| **BUG-H68-WEB-02** | Sincronización de contrato OpenAPI (`src/types/api-generated.d.ts`) sin extensiones manuales en `incidentesService.ts` | Contrato / OpenAPI | Integración / Tipos | Alta | `sgrai-api` exponiendo `http://localhost:3001/openapi.json` actualizado con campos HU-68. | Comparativa `openapi.json` vs `src/types/api-generated.d.ts` y `src/services/incidentesService.ts` | `api-generated.d.ts` contiene `faenasCuadrillaCompletadas`, `estadoTerrenoFinal`, `horasHombreRegistradas`, `dictamenTerreno` y campos HU-68 de `ultimoReporte` sin parches manuales. | En Re-Test: todos los campos HU-68 existen en `src/types/api-generated.d.ts` y `incidentesService.ts` retiró las extensiones manuales redundantes cumpliendo `GEMINI.md §4`. | CORREGIDO | 29/11/2026 00:35 | 30/11/2026 12:22 | fix(mando): resolver observaciones QA de HU-68 (BUG-H68-WEB-01..05) |
| **BUG-H68-WEB-03** | Normalización `snake_case` en `mision:actualizada`, refresco silencioso en `IncidenteDetalleDrawer` y guarda de montaje en `MisionDetalleModal` | Resiliencia / Tiempo Real | Hook / Componente | Media | Drawer de incidente y modal de misión abiertos recibiendo `incidente:actualizado` y `mision:actualizada` simultáneos. | `mision:actualizada` con `horas_hombre` / `estado_terreno`; desmontaje de `MisionDetalleModal` durante fetch de recarga | Payload normalizado en ambos eventos; refresco silencioso sin desmontar cuerpo del drawer ni duplicar listeners; sin `setMision` tras desmontar. | En Re-Test: `normalizarReporteTerrenoSocket` aplicado en ambos eventos; `IncidenteDetalleDrawer` consolida listeners y usa `cargarDetalle(true)` con debounce y control de secuencia; `MisionDetalleModal` aplica guarda `activo`. | CORREGIDO | 29/11/2026 00:35 | 30/11/2026 12:22 | fix(mando): resolver observaciones QA de HU-68 (BUG-H68-WEB-01..05) |
| **BUG-H68-WEB-04** | Gestión homogénea de salas Socket.io mediante `roomManager.ts` en drawers/modales y `sala:encargados` en `useRecursos.ts` | Arquitectura / WebSocket | Hook / Componente | Media | Apertura combinada de Kanban/Tablas con `ModalAsignarCuadrilla`, `CuadrillaDetalleDrawer`, `IncidenteDetalleDrawer`, `MisionDetalleModal` y `useRecursos`. | Inspección de llamadas `socket.emit('join'/'unirse')` vs `suscribirSalasSocket` | Todos los componentes gestionan salas mediante `suscribirSalasSocket` con conteo de referencias y `useRecursos.ts` incluye `sala:encargados`. | En Re-Test: los 4 drawers/modales migraron a `suscribirSalasSocket` con `desuscribirSalas()` en cleanup y `useRecursos.ts` incorporó `sala:encargados`, validado en Vitest. | CORREGIDO | 29/11/2026 00:35 | 30/11/2026 12:22 | fix(mando): resolver observaciones QA de HU-68 (BUG-H68-WEB-01..05) |
| **BUG-H68-WEB-05** | Cumplimiento documental `GEMINI.md §7` y `§3` en manuales HU-68 y H17 | Documentación / Estándar UI | Repositorio | Baja | Revisión de `docs/manuals/H68-cierre-mision-cuadrilla-mando.md` y `docs/manuals/H17-detalle-mision.md`. | Escaneo Unicode de emojis en manuales intervenidos en la rama | Cero emojis en manuales intervenidos y estructura institucional completa conforme a `GEMINI.md`. | En Re-Test: emoji `U+1F441` eliminado de `docs/manuals/H17-detalle-mision.md:43`; 0 emojis en `H17` y `H68` (capturas opcionales en `assets/` registradas como mejora no bloqueante). | CORREGIDO | 29/11/2026 00:35 | 30/11/2026 12:22 | fix(mando): resolver observaciones QA de HU-68 (BUG-H68-WEB-01..05) |
| **TC-H68-WEB-01** | Clasificación y peso jerárquico de `REPORTE_CUADRILLA` frente a reportes de patrulla en `estadoUtils.ts` | Unitaria / Lógica | Utilidad | Alta | Módulo `src/lib/utils/estadoUtils.ts` cargado en Vitest. | Objetos `EVALUACION_PRIORIDAD`, `VERIFICACION_CIERRE` y `REPORTE_CUADRILLA` (con `horasHombre: 5.5` y materiales) | `esReporteCierreCuadrilla` identifica `REPORTE_CUADRILLA`, asigna peso `2 > 1 > 0` y no contamina `calcularComparativaPersonasAfectadas`. | Las aserciones en `estadoUtils.test.ts` (25/25) aprueban verificando pesos `2/1/0` y comparativa de patrulla intacta. | APROBADO | 29/11/2026 00:35 | 30/11/2026 12:22 | feat(types): agregar contratos, formateadores y variantes de chip para cierre de cuadrilla (H68) |
| **TC-H68-WEB-02** | Formateo institucional de estado final del terreno, horas hombre, cantidades materiales y variantes de `<Chip />` | Unitaria / UI | Utilidad | Alta | Funciones `formatearEstadoTerreno`, `obtenerVarianteChipEstadoTerreno`, `formatearHorasHombre` y `formatearCantidadMaterial`. | Estados `CONTROLADO`, `ESTABLE`, `FINALIZADO`, `REQUIERE_SEGUIMIENTO`, `CRITICO`, `INACCESIBLE`; horas `1`, `4.5`, `6`, `null` | Variantes `success`/`warning`/`danger`/`neutral`, formato singular/plural (`1 hora hombre`, `4,5 horas hombre`) y cantidades con unidad o genérico. | Verificado en `estadoUtils.test.ts` con 100% de aserciones aprobadas en formato Sentence Case institucional. | APROBADO | 29/11/2026 00:35 | 30/11/2026 12:22 | feat(types): agregar contratos, formateadores y variantes de chip para cierre de cuadrilla (H68) |
| **TC-H68-WEB-03** | Normalización de materiales consumidos en `camelCase` y `snake_case` con descarte de entradas inválidas | Unitaria / Sanitización | Utilidad | Alta | Invocación de `normalizarMaterialesConsumidos` con entradas mixtas y registros inválidos. | `[{ recurso_id: 'rec-1', nombre_recurso: 'Sacos', cantidad: 20, unidad: 'sacos' }, { recursoId: '', cantidad: 5 }, { recursoId: 'x', cantidad: 0 }]` | Retorna solo ítems válidos normalizados a `MaterialConsumidoDetalle` descartando IDs vacíos y cantidades `<= 0`. | `normalizarMaterialesConsumidos` filtra registros inválidos y unifica claves en `estadoUtils.test.ts`. | APROBADO | 29/11/2026 00:35 | 30/11/2026 12:22 | feat(types): agregar contratos, formateadores y variantes de chip para cierre de cuadrilla (H68) |
| **TC-H68-WEB-04** | Recepción WebSocket de `incidente:actualizado` con `REPORTE_CUADRILLA` y normalización en `useEncargadoKanbanSocket.ts` | Tiempo Real / WebSocket | Hook | Crítica | Hook `useEncargadoKanbanSocket` montado y suscrito a salas `encargado`, `sala:encargados` y `mapa`. | Evento `incidente:actualizado` con `nuevoEstado: 'EN_ATENCION'`, `horas_hombre: 6.5`, `estadoTerreno: 'CONTROLADO'`, `materiales_consumidos` | Invoca `onIncidenteActualizado` normalizado a camelCase y actualiza `ultimoEvento` con `"Informe final de cuadrilla recibido en INC-2026-0068: Terreno Controlado"`. | Verificado en `useEncargadoKanbanSocket.test.ts` (21/21 passing), con deduplicación activa ante emisiones por múltiples salas. | APROBADO | 29/11/2026 00:35 | 30/11/2026 12:22 | feat(socket): sincronizar cierre de cuadrilla, disponibilidad y consumo de recursos en tiempo real (H68) |
| **TC-H68-WEB-05** | Procesamiento de `mision:actualizada` (`COMPLETADA`) sin sintetizar cierre de incidente y escucha de `recurso:actualizado` | Tiempo Real / Regla ICS | Hook | Crítica | Hook `useEncargadoKanbanSocket` con callbacks `onIncidenteActualizado`, `onMisionActualizada` y `onRecursoActualizado`. | `mision:actualizada` (`estado: 'COMPLETADA'`, `hito: 'MISION_COMPLETADA'`, payload `snake_case`) + `recurso:actualizado` (`estado: 'BAJO_STOCK'`, `cantidad_inventario: 15`) | `onIncidenteActualizado` no es invocado; `onMisionActualizada` y `onRecursoActualizado` reciben payloads normalizados con `cantidadDisponible: 15`. | Validado en `useEncargadoKanbanSocket.test.ts` confirmando separación estricta de eventos, normalización `snake_case` y cálculo de disponibilidad. | APROBADO | 29/11/2026 00:35 | 30/11/2026 12:22 | feat(socket): sincronizar cierre de cuadrilla, disponibilidad y consumo de recursos en tiempo real (H68) |
| **TC-H68-WEB-06** | Preservación del incidente en columna `EN_ATENCION` (no cierre automático a `RESUELTO`, espera H86) y ordenamiento prioritario en `useIncidentesKanban.ts` | Regla de Negocio / Kanban | Hook | Crítica | Incidente en columna `EN_ATENCION` recibiendo `REPORTE_CUADRILLA` y posterior respaldo `mision:actualizada` (`COMPLETADA`). | Payload con `tipoReporte: 'REPORTE_CUADRILLA'`, `estadoTerreno: 'CONTROLADO'`, `horasHombre: 5` y duplicado en `mision:actualizada` | El incidente permanece en `EN_ATENCION` (`RESUELTO.length === 0`), marca `faenasCuadrillaCompletadas: true`, sube al inicio de la columna y no duplica `totalReportesTerreno`. | Validado en `useIncidentesKanban.test.ts` (22/22 passing) confirmando protección anti-cierre y deduplicación de contador de reportes. | APROBADO | 29/11/2026 00:35 | 30/11/2026 12:22 | feat(socket): sincronizar cierre de cuadrilla, disponibilidad y consumo de recursos en tiempo real (H68) |
| **TC-H68-WEB-07** | Visualización de distintivos `Faenas finalizadas` y chip semántico de terreno en `IncidenteCard.tsx` | UI / Semántica | Componente | Alta | Tarjeta en columna `EN_ATENCION` con `faenasCuadrillaCompletadas: true` y `estadoTerrenoFinal: 'REQUIERE_SEGUIMIENTO'`. | Props `IncidenteResumen` con estado `EN_ATENCION`, `faenasCuadrillaCompletadas: true`, `estadoTerrenoFinal: 'REQUIERE_SEGUIMIENTO'` | Muestra chip `Faenas finalizadas`, chip `Terreno: Requiere seguimiento` con variante `warning`, clase `incidenteFaenasFinalizadas` y sin emojis. | Validado en `IncidenteCard.test.tsx` (19/19 passing) verificando chips `<Chip />` planos (`border-radius: 0px`) y clase CSS. | APROBADO | 29/11/2026 00:35 | 30/11/2026 12:22 | feat(mando): visualizar informe tecnico final de cuadrilla, materiales consumidos y horas hombre (H68) |
| **TC-H68-WEB-08** | Renderizado de banner de cierre de faenas, priorización de `REPORTE_CUADRILLA` y ocultamiento de despacho en `IncidenteDetalleDrawer.tsx` | UI / Flujo ICS | Componente | Crítica | Drawer abierto sobre incidente `EN_ATENCION` con misión `ATENCION_CUADRILLA` en estado `COMPLETADA` y `REPORTE_CUADRILLA`. | `IncidenteDetalle` con `VERIFICACION_CIERRE` previo + `REPORTE_CUADRILLA` (`horasHombre: 5.5`, `Sacos de arena: 25 sacos`) | Despliega banner `Faenas de cuadrilla finalizadas — Cuadrilla liberada`, prioriza `REPORTE_CUADRILLA` en Último Reporte y oculta botón `Despachar Cuadrilla`. | Validado en `IncidenteDetalleDrawer.test.tsx` (32/32 passing) confirmando banner, refresco silencioso, métricas de materiales/horas y control de acciones. | APROBADO | 29/11/2026 00:35 | 30/11/2026 12:22 | feat(mando): visualizar informe tecnico final de cuadrilla, materiales consumidos y horas hombre (H68) |
| **TC-H68-WEB-09** | Resumen de cierre de cuadrilla en `IncidenteMisionesSection.tsx` omitiendo métricas demográficas de patrulla | UI / Integridad | Componente | Alta | Tarjeta de misión `ATENCION_CUADRILLA` completada con `REPORTE_CUADRILLA` asociado en el drawer del incidente. | Reporte `REPORTE_CUADRILLA` con `estadoTerreno: 'CONTROLADO'`, `horasHombre: 4`, `materialesConsumidos` y `fechaCierre` | Muestra fecha de cierre, chips de terreno/horas, resumen de materiales consumidos y omite bloque demográfico de familias/hogares (exclusivo de patrulla). | Validado en `IncidenteMisionesSection.test.tsx` (19/19 passing) confirmando presentación diferenciada por tipo de reporte. | APROBADO | 29/11/2026 00:35 | 30/11/2026 12:22 | feat(mando): visualizar informe tecnico final de cuadrilla, materiales consumidos y horas hombre (H68) |
| **TC-H68-WEB-10** | Renderizado completo de `REPORTE_CUADRILLA` con tabla de materiales consumidos, horas hombre, alerta de terreno y galería `adjunto:creado` en `MisionDetalleModal.tsx` | UI / Integración WS | Componente | Crítica | `MisionDetalleModal` abierto sobre misión `ATENCION_CUADRILLA` recibiendo cierre vía `incidente:actualizado` y posterior `adjunto:creado`. | `estadoTerreno: 'REQUIERE_SEGUIMIENTO'`, `horasHombre: 6.5`, `Sacos de arena (25 sacos)`, adjunto `trabajo_final.jpg` | Renderiza tarjeta `reporte-cierre-cuadrilla-*`, alerta contextual de terreno, tabla de materiales, estado `Completada`, cuadrilla `Disponible` y miniatura reactiva del adjunto. | Validado en `MisionDetalleModal.test.tsx` (30/30 passing) confirmando tabla de insumos, unidad de medida en equipo y galería multimedia en vivo. | APROBADO | 29/11/2026 00:35 | 30/11/2026 12:22 | feat(mando): visualizar informe tecnico final de cuadrilla, materiales consumidos y horas hombre (H68) |
| **TC-H68-WEB-11** | Renderizado de estado vacío limpio cuando el informe de cuadrilla no registra consumo de insumos (`materialesConsumidos: []`) | Caso de Borde / UI | Componente | Alta | `MisionDetalleModal` abierto sobre misión `ATENCION_CUADRILLA` completada sin materiales consumidos. | `REPORTE_CUADRILLA` con `estadoTerreno: 'CONTROLADO'`, `horasHombre: 2`, `materialesConsumidos: []` | Muestra mensaje `"No se registró consumo de insumos materiales durante esta faena."` sin errores de tabla ni afectación de stock. | Validado en `MisionDetalleModal.test.tsx` confirmando renderizado limpio sin insumos consumidos. | APROBADO | 29/11/2026 00:35 | 30/11/2026 12:22 | feat(mando): visualizar informe tecnico final de cuadrilla, materiales consumidos y horas hombre (H68) |
| **TC-H68-WEB-12** | Retorno inmediato de cuadrilla a estado `DISPONIBLE` en `useCuadrillas.ts`, `CuadrillaDetalleDrawer.tsx` y `ModalAsignarCuadrilla.tsx` | Tiempo Real / Disponibilidad | Hook / Componente | Crítica | Cuadrilla en `EN_MISION` recibe evento `cuadrilla:actualizada` con `estado: 'DISPONIBLE'`. | Payload WS: `{ id: 'cuad-1', nombre: 'Cuadrilla Norte', estado: 'DISPONIBLE' }` | Actualiza estado a `DISPONIBLE`, limpia `misionActiva`, rehabilita edición/desactivación en drawer y vuelve visible a la cuadrilla en el selector de `ModalAsignarCuadrilla`. | Validado en `useCuadrillas.test.ts` (6/6), `CuadrillaDetalleDrawer.test.tsx` (9/9) y `ModalAsignarCuadrilla.test.tsx` (8/8). | APROBADO | 29/11/2026 00:35 | 30/11/2026 12:22 | feat(socket): sincronizar cierre de cuadrilla, disponibilidad y consumo de recursos en tiempo real (H68) |
| **TC-H68-WEB-13** | Actualización reactiva de stock e inventario (`BAJO_STOCK` / descuento de consumo) en `useRecursos.ts` | Tiempo Real / Inventario | Hook | Alta | Tabla de recursos montada con recurso a granel recibiendo `recurso:actualizado` tras cierre de cuadrilla. | Payload WS: `{ id: 'rec-sacos', estado: 'BAJO_STOCK', cantidad_inventario: 15, cantidad_en_uso: 0 }` | Actualiza en sitio `cantidadInventario`, `cantidadDisponible: 15` y estado `BAJO_STOCK` sin recargar página, suscrito a `encargado`, `sala:encargados` y `supervisor`. | Validado en `useRecursos.test.ts` (1/1 passing) verificando suscripción a las 3 salas, mutación reactiva y limpieza al desmontar. | APROBADO | 29/11/2026 00:35 | 30/11/2026 12:22 | feat(socket): sincronizar cierre de cuadrilla, disponibilidad y consumo de recursos en tiempo real (H68) |
| **TC-H68-WEB-14** | Actualización reactiva del listado de misiones y KPIs ante `mision:actualizada` (`COMPLETADA`) con adjunción de token JWT | Tiempo Real / DAL | Hook / Servicio | Alta | `useMisiones.ts`, `MisionesModal.tsx` y `useIncidentesKpis.ts` montados recibiendo `mision:actualizada`. | Payload WS `mision:actualizada` (`estado: 'COMPLETADA'`, `fechaCierre`) + header `Authorization: Bearer <jwt>` en `GET /api/misiones` | Actualiza estado de misión y fecha de cierre en la tabla, dispara refresco silencioso de KPIs y adjunta JWT en consulta REST. | Validado en `useMisiones.test.ts` (1/1), `MisionesModal.test.tsx` (3/3) y `useIncidentesKpis.test.ts` (8/8). | APROBADO | 29/11/2026 00:35 | 30/11/2026 12:22 | fix(mando): adjuntar token JWT al listar misiones operativas y mostrar evidencias preliminares en detalle (H68) |
| **TC-H68-WEB-15** | Conteo de referencias en `roomManager.ts` para evitar expulsión de salas compartidas al cerrar modales secundarios | Resiliencia / WebSocket | Utilidad | Alta | Dos consumidores suscritos a las mismas salas sobre una instancia compartida de socket. | `suscribirSalasSocket` invocado por Kanban + modal secundario y posterior desuscripción del modal | El primer `unsubscribe` no emite `leave`/`salir`; solo se emiten al liberar el último consumidor activo. | Validado en `roomManager.test.ts` (2/2 passing) y en los tests de integración de `CuadrillaDetalleDrawer`, `ModalAsignarCuadrilla`, `IncidenteDetalleDrawer` y `MisionDetalleModal`. | APROBADO | 29/11/2026 00:35 | 30/11/2026 12:22 | fix(mando): sincronizar kanban por salas socket y estandarizar toasts |
| **TC-H68-WEB-16** | Bloqueo perimetral RBAC en `src/proxy.ts` impidiendo acceso de `DELEGADO_CUADRILLA` a `/gestion/admin/recursos` y `/gestion/admin/cuadrillas` | Seguridad / RBAC | Middleware | Crítica | Usuario autenticado con JWT `rolCodigo: 'DELEGADO_CUADRILLA'` intentando acceder a rutas de escritorio `/gestion/*`. | Cookie `sgrai_auth_token` con rol `DELEGADO_CUADRILLA` sobre `GET /gestion/admin/recursos` y `/gestion/admin/cuadrillas` | Redirección HTTP `307` inmediata hacia `/terreno` sin exponer vistas administrativas ni de mando. | Validado en `src/__tests__/proxy.test.ts` (6/6 passing) confirmando redirección `307` a `/terreno`. | APROBADO | 29/11/2026 00:35 | 30/11/2026 12:22 | test(mando): cubrir cierre de mision de cuadrilla, inventario reactivo, disponibilidad y perimetro RBAC (H68) |
| **TC-H68-WEB-17** | Verificación en vivo de autenticación obligatoria en `POST /api/misiones/{id}/cerrar` y existencia en OpenAPI de `sgrai-api` | Seguridad / Contrato | Integración API | Crítica | `sgrai-api` en ejecución local en `http://localhost:3001`. | `POST /api/misiones/00000000-0000-4000-8000-000000000001/cerrar` sin cabecera `Authorization` | Rechazo HTTP `401 Unauthorized` indicando obligatoriedad de `Authorization: Bearer <token>` y ruta documentada con permiso `misiones:terreno:ejecutar`. | Respuesta real `401 Unauthorized` (`{"message":"Se requiere cabecera de autenticación Authorization: Bearer <token>."}`) y operación presente en `openapi.json` (`200 OK`). | APROBADO | 29/11/2026 00:35 | 30/11/2026 12:22 | feat(types): agregar contratos, formateadores y variantes de chip para cierre de cuadrilla (H68) |
| **TC-H68-WEB-18** | Manejo seguro de `delegacion` y `delegado` anulables en tabla y modales de cuadrillas y estandarización de toasts (`cuadrilla` / `inventario`) | Robustez / UI | Componente | Media | Cuadrilla sin delegación/delegado renderizada en `CuadrillasTabla`; emisión de toasts con íconos `cuadrilla` e `inventario`. | Registro `CuadrillaItem` con `delegacion: null, delegado: null`; `ToastItem` con `icon: 'cuadrilla'` y `'inventario'` | Renderizado sin excepciones (`Sin delegación` / `Sin delegado`), toasts planos (`borderRadius: 0`) con íconos Lucide (`HardHat`, `Package`) y deduplicación por `dedupKey`. | Validado en `CuadrillasTabla.test.tsx` (10/10) y `Toast.test.tsx` (2/2). | APROBADO | 29/11/2026 00:35 | 30/11/2026 12:22 | fix(cuadrillas): manejar delegacion y delegado anulables en tabla, modales y servicio |
| **TC-H68-WEB-19** | Integridad de clasificación HU-38 (`EVALUACION_PRIORIDAD`) tras normalización de payload WebSocket en `useEncargadoKanbanSocket` y `MisionDetalleModal` | Regresión / ICS | Hook / Componente | Crítica | Evento `incidente:actualizado` con reporte de prioridad de patrulla (`EVALUACION_PRIORIDAD`) sin campo `materialesConsumidos` (o con `[]`). | Payload WS `EVALUACION_PRIORIDAD` pasando por `normalizarReporteTerrenoSocket` y `esReporteCierreCuadrilla` | El reporte mantiene clasificación de patrulla (`esReporteCierreCuadrilla === false`), no activa `faenasCuadrillaCompletadas` y no cierra la misión de verificación. | En Re-Test: confirmado en `tsx`, `estadoUtils.test.ts`, `useEncargadoKanbanSocket.test.ts` y `MisionDetalleModal.test.tsx` que `EVALUACION_PRIORIDAD` nunca se clasifica como `REPORTE_CUADRILLA` ni cierra la misión. | APROBADO | 29/11/2026 00:35 | 30/11/2026 12:22 | fix(mando): resolver observaciones QA de HU-68 (BUG-H68-WEB-01..05) |
| **TC-H68-WEB-20** | Validación de paridad exacta entre `openapi.json` vivo y `src/types/api-generated.d.ts` para campos de proyección HU-68 | Contrato / Arquitectura | Integración / Tipos | Alta | Inspección comparativa entre `http://localhost:3001/openapi.json` y `src/types/api-generated.d.ts`. | Esquemas `ListarIncidentesResponse` e `IncidenteDetalleResponse.data.ultimoReporte` | Todos los campos HU-68 emitidos por `sgrai-api` figuran en `api-generated.d.ts` sin extensiones manuales redundantes en `incidentesService.ts`. | En Re-Test: todos los campos HU-68 figuran en `src/types/api-generated.d.ts` y `incidentesService.ts` fue depurado con 0 errores en `npx tsc --noEmit`. | APROBADO | 29/11/2026 00:35 | 30/11/2026 12:22 | fix(mando): resolver observaciones QA de HU-68 (BUG-H68-WEB-01..05) |

---

## 4. Bloque TSV

````tsv
ID Caso	Título del Caso de Prueba	Tipo de Prueba	Nivel	Prioridad	Precondición	Datos de Prueba (Payload / Headers / Query)	Resultado Esperado	Resultado Obtenido	Estado	Fecha / Hora Ejecución	Fecha / Hora Re-Test	Solución / Commit
BUG-H68-WEB-01	Prevención de falso positivo en esReporteCierreCuadrilla() al normalizar reportes EVALUACION_PRIORIDAD (HU-38) vía WebSocket	Regresión / Lógica de Estados	Unitaria / Hook / Modal	Crítica	Evento WS incidente:actualizado con reporte EVALUACION_PRIORIDAD sin materialesConsumidos (o con []) en tablero Kanban o MisionDetalleModal.	{ tipoReporte: 'EVALUACION_PRIORIDAD', versionReporte: 1, materialesConsumidos: normalizarMaterialesConsumidos(undefined) }	esReporteCierreCuadrilla() retorna false; no marca faenasCuadrillaCompletadas, no cierra misión VERIFICACION a COMPLETADA ni dispara toast de cierre de cuadrilla.	En Re-Test: esReporteCierreCuadrilla() evalúa tipoReporte estrictamente y exige length > 0 en fallback; useEncargadoKanbanSocket y MisionDetalleModal preservan undefined si el campo no viene en el payload. Validado por tsx y pruebas de regresión.	CORREGIDO	29/11/2026 00:35	30/11/2026 12:22	fix(mando): resolver observaciones QA de HU-68 (BUG-H68-WEB-01..05)
BUG-H68-WEB-02	Sincronización de contrato OpenAPI (src/types/api-generated.d.ts) sin extensiones manuales en incidentesService.ts	Contrato / OpenAPI	Integración / Tipos	Alta	sgrai-api exponiendo http://localhost:3001/openapi.json actualizado con campos HU-68.	Comparativa openapi.json vs src/types/api-generated.d.ts y src/services/incidentesService.ts	api-generated.d.ts contiene faenasCuadrillaCompletadas, estadoTerrenoFinal, horasHombreRegistradas, dictamenTerreno y campos HU-68 de ultimoReporte sin parches manuales.	En Re-Test: todos los campos HU-68 existen en src/types/api-generated.d.ts y incidentesService.ts retiró las extensiones manuales redundantes cumpliendo GEMINI.md §4.	CORREGIDO	29/11/2026 00:35	30/11/2026 12:22	fix(mando): resolver observaciones QA de HU-68 (BUG-H68-WEB-01..05)
BUG-H68-WEB-03	Normalización snake_case en mision:actualizada, refresco silencioso en IncidenteDetalleDrawer y guarda de montaje en MisionDetalleModal	Resiliencia / Tiempo Real	Hook / Componente	Media	Drawer de incidente y modal de misión abiertos recibiendo incidente:actualizado y mision:actualizada simultáneos.	mision:actualizada con horas_hombre / estado_terreno; desmontaje de MisionDetalleModal durante fetch de recarga	Payload normalizado en ambos eventos; refresco silencioso sin desmontar cuerpo del drawer ni duplicar listeners; sin setMision tras desmontar.	En Re-Test: normalizarReporteTerrenoSocket aplicado en ambos eventos; IncidenteDetalleDrawer consolida listeners y usa cargarDetalle(true) con debounce y control de secuencia; MisionDetalleModal aplica guarda activo.	CORREGIDO	29/11/2026 00:35	30/11/2026 12:22	fix(mando): resolver observaciones QA de HU-68 (BUG-H68-WEB-01..05)
BUG-H68-WEB-04	Gestión homogénea de salas Socket.io mediante roomManager.ts en drawers/modales y sala:encargados en useRecursos.ts	Arquitectura / WebSocket	Hook / Componente	Media	Apertura combinada de Kanban/Tablas con ModalAsignarCuadrilla, CuadrillaDetalleDrawer, IncidenteDetalleDrawer, MisionDetalleModal y useRecursos.	Inspección de llamadas socket.emit('join'/'unirse') vs suscribirSalasSocket	Todos los componentes gestionan salas mediante suscribirSalasSocket con conteo de referencias y useRecursos.ts incluye sala:encargados.	En Re-Test: los 4 drawers/modales migraron a suscribirSalasSocket con desuscribirSalas() en cleanup y useRecursos.ts incorporó sala:encargados, validado en Vitest.	CORREGIDO	29/11/2026 00:35	30/11/2026 12:22	fix(mando): resolver observaciones QA de HU-68 (BUG-H68-WEB-01..05)
BUG-H68-WEB-05	Cumplimiento documental GEMINI.md §7 y §3 en manuales HU-68 y H17	Documentación / Estándar UI	Repositorio	Baja	Revisión de docs/manuals/H68-cierre-mision-cuadrilla-mando.md y docs/manuals/H17-detalle-mision.md.	Escaneo Unicode de emojis en manuales intervenidos en la rama	Cero emojis en manuales intervenidos y estructura institucional completa conforme a GEMINI.md.	En Re-Test: emoji U+1F441 eliminado de docs/manuals/H17-detalle-mision.md:43; 0 emojis en H17 y H68 (capturas opcionales en assets/ registradas como mejora no bloqueante).	CORREGIDO	29/11/2026 00:35	30/11/2026 12:22	fix(mando): resolver observaciones QA de HU-68 (BUG-H68-WEB-01..05)
TC-H68-WEB-01	Clasificación y peso jerárquico de REPORTE_CUADRILLA frente a reportes de patrulla en estadoUtils.ts	Unitaria / Lógica	Utilidad	Alta	Módulo src/lib/utils/estadoUtils.ts cargado en Vitest.	Objetos EVALUACION_PRIORIDAD, VERIFICACION_CIERRE y REPORTE_CUADRILLA (con horasHombre: 5.5 y materiales)	esReporteCierreCuadrilla identifica REPORTE_CUADRILLA, asigna peso 2 > 1 > 0 y no contamina calcularComparativaPersonasAfectadas.	Las aserciones en estadoUtils.test.ts (25/25) aprueban verificando pesos 2/1/0 y comparativa de patrulla intacta.	APROBADO	29/11/2026 00:35	30/11/2026 12:22	feat(types): agregar contratos, formateadores y variantes de chip para cierre de cuadrilla (H68)
TC-H68-WEB-02	Formateo institucional de estado final del terreno, horas hombre, cantidades materiales y variantes de Chip	Unitaria / UI	Utilidad	Alta	Funciones formatearEstadoTerreno, obtenerVarianteChipEstadoTerreno, formatearHorasHombre y formatearCantidadMaterial.	Estados CONTROLADO, ESTABLE, FINALIZADO, REQUIERE_SEGUIMIENTO, CRITICO, INACCESIBLE; horas 1, 4.5, 6, null	Variantes success/warning/danger/neutral, formato singular/plural (1 hora hombre, 4,5 horas hombre) y cantidades con unidad o genérico.	Verificado en estadoUtils.test.ts con 100% de aserciones aprobadas en formato Sentence Case institucional.	APROBADO	29/11/2026 00:35	30/11/2026 12:22	feat(types): agregar contratos, formateadores y variantes de chip para cierre de cuadrilla (H68)
TC-H68-WEB-03	Normalización de materiales consumidos en camelCase y snake_case con descarte de entradas inválidas	Unitaria / Sanitización	Utilidad	Alta	Invocación de normalizarMaterialesConsumidos con entradas mixtas y registros inválidos.	[{ recurso_id: 'rec-1', nombre_recurso: 'Sacos', cantidad: 20, unidad: 'sacos' }, { recursoId: '', cantidad: 5 }, { recursoId: 'x', cantidad: 0 }]	Retorna solo ítems válidos normalizados a MaterialConsumidoDetalle descartando IDs vacíos y cantidades <= 0.	normalizarMaterialesConsumidos filtra registros inválidos y unifica claves en estadoUtils.test.ts.	APROBADO	29/11/2026 00:35	30/11/2026 12:22	feat(types): agregar contratos, formateadores y variantes de chip para cierre de cuadrilla (H68)
TC-H68-WEB-04	Recepción WebSocket de incidente:actualizado con REPORTE_CUADRILLA y normalización en useEncargadoKanbanSocket.ts	Tiempo Real / WebSocket	Hook	Crítica	Hook useEncargadoKanbanSocket montado y suscrito a salas encargado, sala:encargados y mapa.	Evento incidente:actualizado con nuevoEstado: 'EN_ATENCION', horas_hombre: 6.5, estadoTerreno: 'CONTROLADO', materiales_consumidos	Invoca onIncidenteActualizado normalizado a camelCase y actualiza ultimoEvento con "Informe final de cuadrilla recibido en INC-2026-0068: Terreno Controlado".	Verificado en useEncargadoKanbanSocket.test.ts (21/21 passing), con deduplicación activa ante emisiones por múltiples salas.	APROBADO	29/11/2026 00:35	30/11/2026 12:22	feat(socket): sincronizar cierre de cuadrilla, disponibilidad y consumo de recursos en tiempo real (H68)
TC-H68-WEB-05	Procesamiento de mision:actualizada (COMPLETADA) sin sintetizar cierre de incidente y escucha de recurso:actualizado	Tiempo Real / Regla ICS	Hook	Crítica	Hook useEncargadoKanbanSocket con callbacks onIncidenteActualizado, onMisionActualizada y onRecursoActualizado.	mision:actualizada (estado: 'COMPLETADA', hito: 'MISION_COMPLETADA', payload snake_case) + recurso:actualizado (estado: 'BAJO_STOCK', cantidad_inventario: 15)	onIncidenteActualizado no es invocado; onMisionActualizada y onRecursoActualizado reciben payloads normalizados con cantidadDisponible: 15.	Validado en useEncargadoKanbanSocket.test.ts confirmando separación estricta de eventos, normalización snake_case y cálculo de disponibilidad.	APROBADO	29/11/2026 00:35	30/11/2026 12:22	feat(socket): sincronizar cierre de cuadrilla, disponibilidad y consumo de recursos en tiempo real (H68)
TC-H68-WEB-06	Preservación del incidente en columna EN_ATENCION (no cierre automático a RESUELTO, espera H86) y ordenamiento prioritario en useIncidentesKanban.ts	Regla de Negocio / Kanban	Hook	Crítica	Incidente en columna EN_ATENCION recibiendo REPORTE_CUADRILLA y posterior respaldo mision:actualizada (COMPLETADA).	Payload con tipoReporte: 'REPORTE_CUADRILLA', estadoTerreno: 'CONTROLADO', horasHombre: 5 y duplicado en mision:actualizada	El incidente permanece en EN_ATENCION (RESUELTO.length === 0), marca faenasCuadrillaCompletadas: true, sube al inicio de la columna y no duplica totalReportesTerreno.	Validado en useIncidentesKanban.test.ts (22/22 passing) confirmando protección anti-cierre y deduplicación de contador de reportes.	APROBADO	29/11/2026 00:35	30/11/2026 12:22	feat(socket): sincronizar cierre de cuadrilla, disponibilidad y consumo de recursos en tiempo real (H68)
TC-H68-WEB-07	Visualización de distintivos Faenas finalizadas y chip semántico de terreno en IncidenteCard.tsx	UI / Semántica	Componente	Alta	Tarjeta en columna EN_ATENCION con faenasCuadrillaCompletadas: true y estadoTerrenoFinal: 'REQUIERE_SEGUIMIENTO'.	Props IncidenteResumen con estado EN_ATENCION, faenasCuadrillaCompletadas: true, estadoTerrenoFinal: 'REQUIERE_SEGUIMIENTO'	Muestra chip Faenas finalizadas, chip Terreno: Requiere seguimiento con variante warning, clase incidenteFaenasFinalizadas y sin emojis.	Validado en IncidenteCard.test.tsx (19/19 passing) verificando chips planos (border-radius: 0px) y clase CSS.	APROBADO	29/11/2026 00:35	30/11/2026 12:22	feat(mando): visualizar informe tecnico final de cuadrilla, materiales consumidos y horas hombre (H68)
TC-H68-WEB-08	Renderizado de banner de cierre de faenas, priorización de REPORTE_CUADRILLA y ocultamiento de despacho en IncidenteDetalleDrawer.tsx	UI / Flujo ICS	Componente	Crítica	Drawer abierto sobre incidente EN_ATENCION con misión ATENCION_CUADRILLA en estado COMPLETADA y REPORTE_CUADRILLA.	IncidenteDetalle con VERIFICACION_CIERRE previo + REPORTE_CUADRILLA (horasHombre: 5.5, Sacos de arena: 25 sacos)	Despliega banner Faenas de cuadrilla finalizadas — Cuadrilla liberada, prioriza REPORTE_CUADRILLA en Último Reporte y oculta botón Despachar Cuadrilla.	Validado en IncidenteDetalleDrawer.test.tsx (32/32 passing) confirmando banner, refresco silencioso, métricas de materiales/horas y control de acciones.	APROBADO	29/11/2026 00:35	30/11/2026 12:22	feat(mando): visualizar informe tecnico final de cuadrilla, materiales consumidos y horas hombre (H68)
TC-H68-WEB-09	Resumen de cierre de cuadrilla en IncidenteMisionesSection.tsx omitiendo métricas demográficas de patrulla	UI / Integridad	Componente	Alta	Tarjeta de misión ATENCION_CUADRILLA completada con REPORTE_CUADRILLA asociado en el drawer del incidente.	Reporte REPORTE_CUADRILLA con estadoTerreno: 'CONTROLADO', horasHombre: 4, materialesConsumidos y fechaCierre	Muestra fecha de cierre, chips de terreno/horas, resumen de materiales consumidos y omite bloque demográfico de familias/hogares (exclusivo de patrulla).	Validado en IncidenteMisionesSection.test.tsx (19/19 passing) confirmando presentación diferenciada por tipo de reporte.	APROBADO	29/11/2026 00:35	30/11/2026 12:22	feat(mando): visualizar informe tecnico final de cuadrilla, materiales consumidos y horas hombre (H68)
TC-H68-WEB-10	Renderizado completo de REPORTE_CUADRILLA con tabla de materiales consumidos, horas hombre, alerta de terreno y galería adjunto:creado en MisionDetalleModal.tsx	UI / Integración WS	Componente	Crítica	MisionDetalleModal abierto sobre misión ATENCION_CUADRILLA recibiendo cierre vía incidente:actualizado y posterior adjunto:creado.	estadoTerreno: 'REQUIERE_SEGUIMIENTO', horasHombre: 6.5, Sacos de arena (25 sacos), adjunto trabajo_final.jpg	Renderiza tarjeta reporte-cierre-cuadrilla-*, alerta contextual de terreno, tabla de materiales, estado Completada, cuadrilla Disponible y miniatura reactiva del adjunto.	Validado en MisionDetalleModal.test.tsx (30/30 passing) confirmando tabla de insumos, unidad de medida en equipo y galería multimedia en vivo.	APROBADO	29/11/2026 00:35	30/11/2026 12:22	feat(mando): visualizar informe tecnico final de cuadrilla, materiales consumidos y horas hombre (H68)
TC-H68-WEB-11	Renderizado de estado vacío limpio cuando el informe de cuadrilla no registra consumo de insumos (materialesConsumidos: [])	Caso de Borde / UI	Componente	Alta	MisionDetalleModal abierto sobre misión ATENCION_CUADRILLA completada sin materiales consumidos.	REPORTE_CUADRILLA con estadoTerreno: 'CONTROLADO', horasHombre: 2, materialesConsumidos: []	Muestra mensaje "No se registró consumo de insumos materiales durante esta faena." sin errores de tabla ni afectación de stock.	Validado en MisionDetalleModal.test.tsx confirmando renderizado limpio sin insumos consumidos.	APROBADO	29/11/2026 00:35	30/11/2026 12:22	feat(mando): visualizar informe tecnico final de cuadrilla, materiales consumidos y horas hombre (H68)
TC-H68-WEB-12	Retorno inmediato de cuadrilla a estado DISPONIBLE en useCuadrillas.ts, CuadrillaDetalleDrawer.tsx y ModalAsignarCuadrilla.tsx	Tiempo Real / Disponibilidad	Hook / Componente	Crítica	Cuadrilla en EN_MISION recibe evento cuadrilla:actualizada con estado: 'DISPONIBLE'.	Payload WS: { id: 'cuad-1', nombre: 'Cuadrilla Norte', estado: 'DISPONIBLE' }	Actualiza estado a DISPONIBLE, limpia misionActiva, rehabilita edición/desactivación en drawer y vuelve visible a la cuadrilla en el selector de ModalAsignarCuadrilla.	Validado en useCuadrillas.test.ts (6/6), CuadrillaDetalleDrawer.test.tsx (9/9) y ModalAsignarCuadrilla.test.tsx (8/8).	APROBADO	29/11/2026 00:35	30/11/2026 12:22	feat(socket): sincronizar cierre de cuadrilla, disponibilidad y consumo de recursos en tiempo real (H68)
TC-H68-WEB-13	Actualización reactiva de stock e inventario (BAJO_STOCK / descuento de consumo) en useRecursos.ts	Tiempo Real / Inventario	Hook	Alta	Tabla de recursos montada con recurso a granel recibiendo recurso:actualizado tras cierre de cuadrilla.	Payload WS: { id: 'rec-sacos', estado: 'BAJO_STOCK', cantidad_inventario: 15, cantidad_en_uso: 0 }	Actualiza en sitio cantidadInventario, cantidadDisponible: 15 y estado BAJO_STOCK sin recargar página, suscrito a encargado, sala:encargados y supervisor.	Validado en useRecursos.test.ts (1/1 passing) verificando suscripción a las 3 salas, mutación reactiva y limpieza al desmontar.	APROBADO	29/11/2026 00:35	30/11/2026 12:22	feat(socket): sincronizar cierre de cuadrilla, disponibilidad y consumo de recursos en tiempo real (H68)
TC-H68-WEB-14	Actualización reactiva del listado de misiones y KPIs ante mision:actualizada (COMPLETADA) con adjunción de token JWT	Tiempo Real / DAL	Hook / Servicio	Alta	useMisiones.ts, MisionesModal.tsx y useIncidentesKpis.ts montados recibiendo mision:actualizada.	Payload WS mision:actualizada (estado: 'COMPLETADA', fechaCierre) + header Authorization: Bearer <jwt> en GET /api/misiones	Actualiza estado de misión y fecha de cierre en la tabla, dispara refresco silencioso de KPIs y adjunta JWT en consulta REST.	Validado en useMisiones.test.ts (1/1), MisionesModal.test.tsx (3/3) y useIncidentesKpis.test.ts (8/8).	APROBADO	29/11/2026 00:35	30/11/2026 12:22	fix(mando): adjuntar token JWT al listar misiones operativas y mostrar evidencias preliminares en detalle (H68)
TC-H68-WEB-15	Conteo de referencias en roomManager.ts para evitar expulsión de salas compartidas al cerrar modales secundarios	Resiliencia / WebSocket	Utilidad	Alta	Dos consumidores suscritos a las mismas salas sobre una instancia compartida de socket.	suscribirSalasSocket invocado por Kanban + modal secundario y posterior desuscripción del modal	El primer unsubscribe no emite leave/salir; solo se emiten al liberar el último consumidor activo.	Validado en roomManager.test.ts (2/2 passing) y en los tests de integración de CuadrillaDetalleDrawer, ModalAsignarCuadrilla, IncidenteDetalleDrawer y MisionDetalleModal.	APROBADO	29/11/2026 00:35	30/11/2026 12:22	fix(mando): sincronizar kanban por salas socket y estandarizar toasts
TC-H68-WEB-16	Bloqueo perimetral RBAC en src/proxy.ts impidiendo acceso de DELEGADO_CUADRILLA a /gestion/admin/recursos y /gestion/admin/cuadrillas	Seguridad / RBAC	Middleware	Crítica	Usuario autenticado con JWT rolCodigo: 'DELEGADO_CUADRILLA' intentando acceder a rutas de escritorio /gestion/*.	Cookie sgrai_auth_token con rol DELEGADO_CUADRILLA sobre GET /gestion/admin/recursos y /gestion/admin/cuadrillas	Redirección HTTP 307 inmediata hacia /terreno sin exponer vistas administrativas ni de mando.	Validado en src/__tests__/proxy.test.ts (6/6 passing) confirmando redirección 307 a /terreno.	APROBADO	29/11/2026 00:35	30/11/2026 12:22	test(mando): cubrir cierre de mision de cuadrilla, inventario reactivo, disponibilidad y perimetro RBAC (H68)
TC-H68-WEB-17	Verificación en vivo de autenticación obligatoria en POST /api/misiones/{id}/cerrar y existencia en OpenAPI de sgrai-api	Seguridad / Contrato	Integración API	Crítica	sgrai-api en ejecución local en http://localhost:3001.	POST /api/misiones/00000000-0000-4000-8000-000000000001/cerrar sin cabecera Authorization	Rechazo HTTP 401 Unauthorized indicando obligatoriedad de Authorization: Bearer <token> y ruta documentada con permiso misiones:terreno:ejecutar.	Respuesta real 401 Unauthorized ({"message":"Se requiere cabecera de autenticación Authorization: Bearer <token>."}) y operación presente en openapi.json (200 OK).	APROBADO	29/11/2026 00:35	30/11/2026 12:22	feat(types): agregar contratos, formateadores y variantes de chip para cierre de cuadrilla (H68)
TC-H68-WEB-18	Manejo seguro de delegacion y delegado anulables en tabla y modales de cuadrillas y estandarización de toasts (cuadrilla / inventario)	Robustez / UI	Componente	Media	Cuadrilla sin delegación/delegado renderizada en CuadrillasTabla; emisión de toasts con íconos cuadrilla e inventario.	Registro CuadrillaItem con delegacion: null, delegado: null; ToastItem con icon: 'cuadrilla' y 'inventario'	Renderizado sin excepciones (Sin delegación / Sin delegado), toasts planos (borderRadius: 0) con íconos Lucide (HardHat, Package) y deduplicación por dedupKey.	Validado en CuadrillasTabla.test.tsx (10/10) y Toast.test.tsx (2/2).	APROBADO	29/11/2026 00:35	30/11/2026 12:22	fix(cuadrillas): manejar delegacion y delegado anulables en tabla, modales y servicio
TC-H68-WEB-19	Integridad de clasificación HU-38 (EVALUACION_PRIORIDAD) tras normalización de payload WebSocket en useEncargadoKanbanSocket y MisionDetalleModal	Regresión / ICS	Hook / Componente	Crítica	Evento incidente:actualizado con reporte de prioridad de patrulla (EVALUACION_PRIORIDAD) sin campo materialesConsumidos (o con []).	Payload WS EVALUACION_PRIORIDAD pasando por normalizarReporteTerrenoSocket y esReporteCierreCuadrilla	El reporte mantiene clasificación de patrulla (esReporteCierreCuadrilla === false), no activa faenasCuadrillaCompletadas y no cierra la misión de verificación.	En Re-Test: confirmado en tsx, estadoUtils.test.ts, useEncargadoKanbanSocket.test.ts y MisionDetalleModal.test.tsx que EVALUACION_PRIORIDAD nunca se clasifica como REPORTE_CUADRILLA ni cierra la misión.	APROBADO	29/11/2026 00:35	30/11/2026 12:22	fix(mando): resolver observaciones QA de HU-68 (BUG-H68-WEB-01..05)
TC-H68-WEB-20	Validación de paridad exacta entre openapi.json vivo y src/types/api-generated.d.ts para campos de proyección HU-68	Contrato / Arquitectura	Integración / Tipos	Alta	Inspección comparativa entre http://localhost:3001/openapi.json y src/types/api-generated.d.ts.	Esquemas ListarIncidentesResponse e IncidenteDetalleResponse.data.ultimoReporte	Todos los campos HU-68 emitidos por sgrai-api figuran en api-generated.d.ts sin extensiones manuales redundantes en incidentesService.ts.	En Re-Test: todos los campos HU-68 figuran en src/types/api-generated.d.ts y incidentesService.ts fue depurado con 0 errores en npx tsc --noEmit.	APROBADO	29/11/2026 00:35	30/11/2026 12:22	fix(mando): resolver observaciones QA de HU-68 (BUG-H68-WEB-01..05)
````

---

## 5. Guía de Ejecución Paso a Paso y Evidencias Técnicas Replicables

### 5.1. Ejecución Focalizada de Suites HU-68 en Re-Test (Vitest)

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

También es posible filtrar los casos específicos de HU-68 y sus regresiones QA:

```bash
npm test -- -t "HU-68|H68|BUG-H68"
```

*Resultado observado en Re-Test (`30/11/2026 12:22`):*

```text
 ✓ src/hooks/__tests__/useMisiones.test.ts (1 test) 74ms
 ✓ src/hooks/__tests__/useEncargadoKanbanSocket.test.ts (21 tests) 94ms
 ✓ src/hooks/__tests__/useRecursos.test.ts (1 test) 86ms
 ✓ src/hooks/__tests__/useCuadrillas.test.ts (6 tests) 411ms
 ✓ src/components/ui/__tests__/Toast.test.tsx (2 tests) 392ms
 ✓ src/hooks/__tests__/useIncidentesKpis.test.ts (8 tests) 503ms
 ✓ src/components/mando/__tests__/IncidenteCard.test.tsx (19 tests) 793ms
 ✓ src/components/admin/cuadrillas/__tests__/CuadrillasTabla.test.tsx (10 tests) 960ms
 ✓ src/components/mando/misiones/__tests__/MisionesModal.test.tsx (3 tests) 653ms
 ✓ src/components/admin/cuadrillas/__tests__/CuadrillaDetalleDrawer.test.tsx (9 tests) 1057ms
 ✓ src/components/mando/__tests__/IncidenteMisionesSection.test.tsx (19 tests) 1210ms
 ✓ src/components/mando/__tests__/ModalAsignarCuadrilla.test.tsx (8 tests) 948ms
 ✓ src/hooks/__tests__/useIncidentesKanban.test.ts (22 tests) 1336ms
 ✓ src/lib/utils/__tests__/estadoUtils.test.ts (25 tests) 31ms
 ✓ src/lib/socket/__tests__/roomManager.test.ts (2 tests) 11ms
 ✓ src/__tests__/proxy.test.ts (6 tests) 19ms
 ✓ src/components/mando/mision/__tests__/MisionDetalleModal.test.tsx (30 tests) 1738ms
 ✓ src/components/mando/__tests__/IncidenteDetalleDrawer.test.tsx (32 tests) 2181ms

 Test Files  18 passed (18)
      Tests  224 passed (224)
```

### 5.2. Verificación Directa del Fix de `BUG-H68-WEB-01` (`esReporteCierreCuadrilla`)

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
console.log("esReporteCierreCuadrilla(EVALUACION_PRIORIDAD con []) =", esReporteCierreCuadrilla(repH38));
console.log("esReporteCierreCuadrilla(sin tipo con []) =", esReporteCierreCuadrilla({ materialesConsumidos: [] }));
console.log("esReporteCierreCuadrilla(REPORTE_CUADRILLA con []) =", esReporteCierreCuadrilla({ tipoReporte: "REPORTE_CUADRILLA", materialesConsumidos: [] }));
'
```

*Resultado observado en Re-Test (`30/11/2026 12:22`):*

```text
esReporteCierreCuadrilla(EVALUACION_PRIORIDAD con []) = false
esReporteCierreCuadrilla(sin tipo con []) = false
esReporteCierreCuadrilla(REPORTE_CUADRILLA con []) = true
```

### 5.3. Verificación de Paridad OpenAPI (`BUG-H68-WEB-02`) y Seguridad HTTP contra `sgrai-api` (cURL)

1. **Verificación de presencia de campos HU-68 en `src/types/api-generated.d.ts` y disponibilidad de `openapi.json`:**

```bash
curl -sS -o /dev/null -w "openapi_status=%{http_code}\n" http://localhost:3001/openapi.json
node -e '
const fs = require("fs");
const gen = fs.readFileSync("src/types/api-generated.d.ts", "utf8");
for (const field of ["faenasCuadrillaCompletadas", "estadoTerrenoFinal", "horasHombreRegistradas", "dictamenTerreno", "materialesConsumidos", "horasHombre", "etiquetaReporte", "requiereApoyoAdicional"]) {
  console.log(field, "in api-generated.d.ts:", gen.includes(field));
}
'
```

*Resultado real observado en Re-Test (`30/11/2026 12:22`):*

```text
openapi_status=200
faenasCuadrillaCompletadas in api-generated.d.ts: true
estadoTerrenoFinal in api-generated.d.ts: true
horasHombreRegistradas in api-generated.d.ts: true
dictamenTerreno in api-generated.d.ts: true
materialesConsumidos in api-generated.d.ts: true
horasHombre in api-generated.d.ts: true
etiquetaReporte in api-generated.d.ts: true
requiereApoyoAdicional in api-generated.d.ts: true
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

### 5.4. Suite Global, ESLint, Build de Producción y TypeScript en Re-Test

```bash
npm test
npm run lint
npm run build
npx tsc --noEmit
```

*Resultados reales observados en Re-Test (`30/11/2026 12:22`):*

```text
npm test         -> Test Files  146 passed (146) | Tests  1105 passed (1105)
npm run lint     -> 0 errors (3 warnings previos en src/hooks/__tests__/useIncidentesKanban.test.ts)
npm run build    -> Compiled successfully | 49/49 rutas generadas
npx tsc --noEmit -> 0 errores
```

---

## 6. Matriz de Trazabilidad de Criterios de Aceptación (HU-68 — Alcance `sgrai-web`)

| Criterio de Aceptación / Requisito HU-68 | Alcance en `sgrai-web` | Casos de Prueba Asociados | Resultado en QA |
| :--- | :--- | :--- | :--- |
| **CA-1 (Interfaz de cierre para Delegado de Cuadrilla)** | Bloqueo perimetral en `proxy.ts` redirigiendo `DELEGADO_CUADRILLA` hacia `/terreno` (`sgrai-pwa`) y documentación operativa en `docs/manuals/`. | `TC-H68-WEB-16`, `BUG-H68-WEB-05` | **APROBADO** (`BUG-H68-WEB-05` subsanado) |
| **CA-2 (Visualización de resumen de faenas, materiales consumidos, horas hombre y estado final del terreno)** | Renderizado del `REPORTE_CUADRILLA` en `IncidenteCard`, `IncidenteDetalleDrawer`, `IncidenteUltimoReporteSection`, `IncidenteMisionesSection` y `MisionDetalleModal`, con y sin consumo de insumos, sin regresiones sobre HU-38. | `TC-H68-WEB-01`, `TC-H68-WEB-02`, `TC-H68-WEB-03`, `TC-H68-WEB-07`, `TC-H68-WEB-08`, `TC-H68-WEB-09`, `TC-H68-WEB-10`, `TC-H68-WEB-11`, `BUG-H68-WEB-01`, `TC-H68-WEB-19` | **APROBADO** (`BUG-H68-WEB-01` cerrado en Re-Test) |
| **CA-3 (Reflejo de transacción atómica: `COMPLETADA`, `cuadrilla.estado = DISPONIBLE`, descuento de stock, hito y preservación de incidente en `EN_ATENCION`)** | Actualización en vivo de tablero Kanban, disponibilidad en tabla/drawer/selector de cuadrillas, inventario reactivo y bitácora de misión, sin cerrar el incidente a `RESUELTO` (espera HU-86), respaldado por contrato OpenAPI sincronizado. | `TC-H68-WEB-06`, `TC-H68-WEB-12`, `TC-H68-WEB-13`, `TC-H68-WEB-14`, `BUG-H68-WEB-02`, `TC-H68-WEB-20` | **APROBADO** (`BUG-H68-WEB-02` cerrado en Re-Test) |
| **CA-4 (Recepción WebSocket de `mision:actualizada`, `incidente:actualizado`, `cuadrilla:actualizada` y `recurso:actualizado` en salas `encargado` y `mapa`)** | Suscripción centralizada con `roomManager.ts`, normalización unificada `camelCase`/`snake_case`, deduplicación, refresco silencioso y guardas de montaje en hooks, Kanban, drawers y modales. | `TC-H68-WEB-04`, `TC-H68-WEB-05`, `TC-H68-WEB-15`, `BUG-H68-WEB-03`, `BUG-H68-WEB-04` | **APROBADO** (`BUG-H68-WEB-03` y `BUG-H68-WEB-04` cerrados en Re-Test) |
| **CA-5 (Endpoint `POST /api/misiones/{id}/cerrar` con permiso RBAC `misiones:terreno:ejecutar`)** | Constante `MISIONES_TERRENO_EJECUTAR` en `src/types/seguridad.ts`, verificación de contrato OpenAPI y validación de rechazo `401` sin JWT. | `TC-H68-WEB-17` | **APROBADO** |

> *Nota de alcance entre repositorios:* El formulario móvil y soporte offline de `Finalizar Misión e Informe Técnico` pertenecen a `sgrai-pwa`, y la transacción atómica SQL/Kysely junto al control RBAC `misiones:terreno:ejecutar` de `POST /api/misiones/{id}/cerrar` pertenecen a `sgrai-api`, siendo certificados en sus respectivos repositorios.

---

## 7. Veredicto de Auditoría QA

- **Estado Actual:** `APROBADO EN RE-TEST — APTO PARA MERGE A DEVELOP`.
- **Resumen de Cierre:**
  1. Clasificación estricta de `esReporteCierreCuadrilla()` y preservación condicional de `materialesConsumidos` en `useEncargadoKanbanSocket.ts` y `MisionDetalleModal.tsx`, eliminando la regresión sobre HU-38 (`BUG-H68-WEB-01`).
  2. Paridad total de `src/types/api-generated.d.ts` con el contrato OpenAPI de `sgrai-api` y depuración de extensiones manuales redundantes en `src/services/incidentesService.ts` (`BUG-H68-WEB-02`).
  3. Normalización unificada de `reporteTerreno` en `mision:actualizada`, consolidación de listeners con refresco silencioso en `IncidenteDetalleDrawer.tsx` y guardas `activo` en las recargas asíncronas de `MisionDetalleModal.tsx` (`BUG-H68-WEB-03`).
  4. Adopción homogénea de `suscribirSalasSocket` (`roomManager.ts`) en `CuadrillaDetalleDrawer.tsx`, `ModalAsignarCuadrilla.tsx`, `IncidenteDetalleDrawer.tsx` y `MisionDetalleModal.tsx`, e incorporación de `sala:encargados` en `useRecursos.ts` (`BUG-H68-WEB-04`).
  5. Remoción del emoji residual en `docs/manuals/H17-detalle-mision.md:43`, confirmando 0 emojis en la documentación intervenida (`BUG-H68-WEB-05`).
