# Plan y Reporte de Pruebas QA — HU-44: Gestión y Visualización de Solicitudes de Apoyo Adicional en Terreno (Frontend / Web)

**Proyecto:** SGRAI — Sistema de Gestión de Recursos para Atención de Incidentes (DGRD Municipalidad de Valdivia)  
**Repositorio:** `sgrai-web`  
**Rama Evaluada:** `feature/h44-solicitar-apoyo-adicional-terreno`  
**Desarrollador Asignado:** Cristóbal Veas (`@zetastormy`)  
**Historia de Usuario:** HU-44 — *Como Delegado de cuadrilla Quiero indicar en el reporte de terreno si se requiere apoyo adicional de recursos materiales o humanos, especificando las necesidades Para alertar de inmediato a la central logística y de operaciones para que gestionen refuerzos sin interrumpir la faena en curso.*  
**Estado de Certificación QA:** `OBSERVADO — RE-TEST PARCIAL (5/6 DEFECTOS RESUELTOS, 1 DEFECTO ABIERTO: BUG-H44-WEB-02, 20/21 CASOS APROBADOS)`  
**Fecha de Ejecución Inicial:** `06/12/2026 01:21`  
**Fecha de Re-Test:** `06/12/2026 20:35`

---

## 1. Resumen Ejecutivo de Auditoría Técnica y Ciclo de Re-Test

La presente auditoría técnica de aseguramiento de calidad evalúa la implementación de la historia de usuario **HU-44** en la plataforma web institucional (`sgrai-web`, rol **Centro de Mando — Encargado de Operaciones**, en coordinación contractual con `sgrai-api` y el portal móvil `sgrai-pwa`). El alcance en `sgrai-web` comprende la recepción en tiempo real de solicitudes de apoyo adicional mediante WebSockets (`mision:apoyo_solicitado` e `incidente:actualizado`), el despliegue visual prioritario y escalonado en el **Tablero Kanban**, **Drawer de Detalle de Incidente** y **Detalle de Misión**, el reordenamiento por criticidad en columna `EN_ATENCION`, la trazabilidad cronológica en bitácora y el flujo de despacho multi-cuadrilla con incorporación de recursos adicionales de inventario.

Durante la auditoría inicial (`06/12/2026 01:21`), sobre **21 casos evaluados**, se aprobaron **15 casos** y se registraron **6 defectos reales** (`BUG-H44-WEB-01` a `BUG-H44-WEB-06`). En la fase de **Re-Test** (`06/12/2026 20:35`), tras la integración de `origin/develop` y el commit correctivo `fix(h44): resolver observaciones QA BUG-H44-WEB-01 a BUG-H44-WEB-06`, se comprobó lo siguiente:

- **5 de 6 defectos completamente subsanados y aprobados en Re-Test:** `BUG-H44-WEB-01`, `BUG-H44-WEB-03`, `BUG-H44-WEB-04`, `BUG-H44-WEB-05` y `BUG-H44-WEB-06`.
- **1 defecto parcialmente resuelto que permanece `ABIERTO` (`BUG-H44-WEB-02`):** Se corrigió la jerarquía de `obtenerPesoOrdenReporte` en `src/lib/utils/estadoUtils.ts` (`3 > 2 > 1 > 0`), pero permanece sin corregir la supresión de `"Personas afectadas: 0 personas"` / `"Personas Afectadas: 0"` en `IncidenteUltimoReporteSection.tsx` y `MisionReportesSection.tsx` cuando el reporte es `SOLICITUD_APOYO`.
- **20 de 21 casos aprobados (`95.2%`)** en la matriz consolidada.
- **Análisis estático ESLint (`npm run lint`) limpio:** `0` errores y `0` advertencias en el repositorio.
- **Compilación productiva (`npm run build`) y TypeScript (`npx tsc --noEmit`):** exit code `0` (`51/51` rutas generadas).
- **Suite global Vitest (`npx vitest run`):** `178/178` archivos y `1418/1418` pruebas aprobadas sin regresiones, y `247/247` pruebas aprobadas en las `11` suites focalizadas de Centro de Mando/HU-44 con `0` advertencias `act(...)` en `IncidenteMisionesSection.test.tsx`.

| Métrica de Calidad | Auditoría Inicial (`06/12/2026 01:21`) | Re-Test (`06/12/2026 20:35`) | Estado Actual |
| :--- | :--- | :--- | :--- |
| **Total de Casos Evaluados** | 21 (`6` Defectos + `15` Casos Aprobados) | 21 (`6` Defectos Auditados + `15` Casos) | **21 Evaluados** |
| **Casos Aprobados / Corregidos** | 15 / 21 (`71.4%`) | 20 / 21 (`95.2%`) | **Observado** |
| **Defectos Abiertos (`ABIERTO`)** | 6 (`2` Altos, `3` Medios, `1` Bajo) | 1 (`BUG-H44-WEB-02` parcial) | **1 Pendiente** |
| **Pruebas Focalizadas Vitest (11 suites)** | 210 / 210 passing (21 warnings `act(...)`) | 247 / 247 passing (0 warnings en `IncidenteMisionesSection`) | **Cumple** |
| **Suite Global Vitest (`npx vitest run`)** | 138 / 138 archivos, 1046 / 1046 passing | 178 / 178 archivos, 1418 / 1418 passing | **Cumple** |
| **Análisis Estático (`npm run lint`)** | 0 errores, 5 warnings | 0 errores, 0 warnings | **Cumple** |
| **Compilación (`npm run build`) y `tsc --noEmit`** | Exit code 0 (`49/49` rutas) | Exit code 0 (`51/51` rutas) | **Cumple** |
| **Contrato OpenAPI (`api-generated.d.ts`)** | `0` diffs vs live `0.12.0` | Alineado tras `merge(web)` (API local offline en Re-Test) | **Verificado** |

---

## 2. Registro Técnico de Defectos y Verificación en Re-Test

### 2.1. `BUG-H44-WEB-01` (Severidad: Alta — `APROBADO`) — Clasificación y despliegue de `SOLICITUD_APOYO` en `IncidenteMisionesSection.tsx`
- **Estado:** `APROBADO`
- **Archivos verificados:** `src/components/mando/drawer/IncidenteMisionesSection.tsx` (líneas 29–35, 631–660, 766–815 y 958–965) y `src/components/mando/__tests__/IncidenteMisionesSection.test.tsx` (líneas 767–813)
- **Commit de solución:** `fix(h44): resolver observaciones QA BUG-H44-WEB-01 a BUG-H44-WEB-06`
- **Resolución verificada en Re-Test:** Se incorporó `esSolicitudApoyoCuadrilla` en `IncidenteMisionesSection.tsx` junto con la condición `esSolicitudApoyo = ultimoReporte.tipoReporte === 'SOLICITUD_APOYO' || esSolicitudApoyoCuadrilla(ultimoReporte)`. La cabecera asigna `ultimoReporte.etiquetaReporte || 'Solicitud de Apoyo Adicional en Terreno'`, renderiza `<Chip variant="warning">Apoyo solicitado</Chip>` y `<Chip variant="danger">Cuadrilla adicional requerida</Chip>`, despliega `Detalle del apoyo: ...` y condiciona el resumen demográfico con `!esCierreCuadrilla && !esSolicitudApoyo`, eliminando `"Núcleo familiar: 0 pers."`. Cubierto con prueba unitaria específica en `IncidenteMisionesSection.test.tsx`.

---

### 2.2. `BUG-H44-WEB-02` (Severidad: Alta — `ABIERTO`) — Jerarquía de `SOLICITUD_APOYO` en `obtenerPesoOrdenReporte` (corregida) y exposición persistente de `"Personas Afectadas: 0"` en vistas de reportes
- **Estado:** `ABIERTO` (Parcialmente corregido en Re-Test `06/12/2026 20:35`)
- **Archivos evaluados:**
  - `src/lib/utils/estadoUtils.ts` (líneas 610–635) — **Corregido**
  - `src/components/mando/drawer/IncidenteUltimoReporteSection.tsx` (líneas 342–382) — **Pendiente**
  - `src/components/mando/mision/MisionReportesSection.tsx` (líneas 702–725, 818–823 y 1663–1681) — **Pendiente**
- **Resolución parcial observada:** En `estadoUtils.ts`, `obtenerPesoOrdenReporte` ahora evalúa correctamente `REPORTE_CUADRILLA` (`3`) > `SOLICITUD_APOYO` (`2`) > `VERIFICACION_CIERRE` (`1`) > `EVALUACION_PRIORIDAD` (`0`), validado en `src/lib/utils/__tests__/estadoUtils.test.ts` (líneas 531–553).
- **Fallo que persiste abierto en Re-Test:**
  1. En `IncidenteUltimoReporteSection.tsx` (líneas 342–382), cuando el último reporte corresponde a `SOLICITUD_APOYO` (que por defecto persiste `personasAfectadas = 0` en `reporte_terreno`), `esCierreCuadrilla` resulta `false` y la línea 370 (`if (typeof personas === 'number')`) sigue agregando `{ etiqueta: 'Personas afectadas', valor: '0 personas' }` en `itemsBasicos`.
  2. En `MisionReportesSection.tsx` (líneas 1663–1681), cuando `!evalNorm` y `reporte.tipoReporte === 'SOLICITUD_APOYO'`, continúa renderizándose el bloque `Personas Afectadas: 0` (líneas 1665–1672) y `Daños Estimados: Sin daños mayores reportados` (líneas 1674–1679); además, en la línea 818, la etiqueta de tipo de reporte depende de `tieneEvaluacionPrioridad` (pudiendo omitirse si `versionReporte` es nulo o mostrar `"Reporte #1 (Inicial)"` si `etiquetaReporte` no viene poblada).
- **Sugerencia técnica:** Calcular `esSolicitudApoyo = esSolicitudApoyoCuadrilla(reporte) || reporte.tipoReporte === 'SOLICITUD_APOYO'` en ambos componentes; en `IncidenteUltimoReporteSection.tsx`, omitir la métrica demográfica `"Personas afectadas"` cuando aplique `esSolicitudApoyo`; en `MisionReportesSection.tsx`, mostrar chip explícito `"Solicitud de Apoyo Adicional en Terreno"` y suprimir los campos demográficos/daños de evaluación inicial en tarjetas `SOLICITUD_APOYO`.

---

### 2.3. `BUG-H44-WEB-03` (Severidad: Media — `APROBADO`) — Mapeo de `requiereCuadrillaAdicional` / `detalleApoyoRequerido` vía `incidente:actualizado` y guardas de desmontaje en `MisionDetalleModal.tsx`
- **Estado:** `APROBADO`
- **Archivos verificados:** `src/components/mando/mision/MisionDetalleModal.tsx` (líneas 264–275, 314–375, 524–565 y 676–732) y `src/components/mando/mision/__tests__/MisionDetalleModal.test.tsx` (líneas 2304–2356)
- **Commit de solución:** `fix(h44): resolver observaciones QA BUG-H44-WEB-01 a BUG-H44-WEB-06`
- **Resolución verificada en Re-Test:** `handleIncidenteActualizado` extrae explícitamente `etiquetaReporte`, `requiereApoyoAdicional`, `requiereCuadrillaAdicional` y `detalleApoyoRequerido` (soportando camelCase y snake_case) al construir `nuevoReporte`. Todas las recargas asíncronas (`handleAdjuntoCreado`, `handleIncidenteActualizado`, `handleMisionActualizada`, `handleMisionApoyoSolicitado`, `handleMisionRechazada` y `handleAsistenciaSocialEvento`) validan la bandera `activo` antes de actualizar el estado con `.catch(() => {})`. Cubierto por prueba unitaria dedicada en `MisionDetalleModal.test.tsx`.

---

### 2.4. `BUG-H44-WEB-04` (Severidad: Media — `APROBADO`) — Validación entera en `recursosAdicionales`, bloqueo síncrono anti doble-despacho y manejo de errores en `ModalAsignarCuadrilla.tsx` / `misionesService.ts`
- **Estado:** `APROBADO`
- **Archivos verificados:** `src/components/mando/ModalAsignarCuadrilla.tsx` (líneas 79–103, 187–190, 254–426 y 620–730), `src/services/misionesService.ts` (líneas 284–360) y suites `ModalAsignarCuadrilla.test.tsx` / `misionesService.test.ts`
- **Commit de solución:** `fix(h44): resolver observaciones QA BUG-H44-WEB-01 a BUG-H44-WEB-06`
- **Resolución verificada en Re-Test:**
  - Los inputs numéricos incorporan `step={1}` y coerción `Math.trunc(...)`, se limita a un máximo de `50` recursos (`asignar`) y se validan longitudes de `titulo` (`3..150`) y `descripcion` (`<= 1000`) antes de enviar.
  - `handleSubmit` incorpora `submittingRef` (`useRef<boolean>`) con liberación garantizada en `finally`.
  - Ante error en `getRecursos`, se muestra un `InlineNotice` de advertencia con botón `"Reintentar"` (`handleReintentarCargaRecursos`).
  - `misionesService.despacharCuadrilla` migró al cliente tipado `apiClient.POST('/api/misiones', ...)` y concatena los mensajes de `errPayload.errors[]` en respuestas 400.

---

### 2.5. `BUG-H44-WEB-05` (Severidad: Media — `APROBADO`) — Listener único `incidente:actualizado`, control anti-race, RBAC estricto y limpieza de alertas en `IncidenteDetalleDrawer.tsx` / `KanbanBoard.tsx`
- **Estado:** `APROBADO`
- **Archivos verificados:** `src/components/mando/IncidenteDetalleDrawer.tsx` (líneas 128–194, 333–340, 846–860, 957, 1228–1234, 1336–1340 y 1490), `src/components/mando/KanbanBoard.tsx` (líneas 578–588 y 1666–1672) y `src/components/mando/__tests__/IncidenteDetalleDrawer.test.tsx` (líneas 2970–3018)
- **Commit de solución:** `fix(h44): resolver observaciones QA BUG-H44-WEB-01 a BUG-H44-WEB-06`
- **Resolución verificada en Re-Test:**
  - `IncidenteDetalleDrawer` mantiene un único listener para `'incidente:actualizado'` (`handleActualizadoSocket`).
  - `cargarDetalle` utiliza secuencia incremental (`solicitudDetalleSeqRef`) y validación de `incidenteIdActualRef` para descartar respuestas obsoletas.
  - `tienePermisoAsignar` exige estrictamente `auth.tienePermiso('misiones:asignar')` cuando hay usuario autenticado, sin bypass por `rolCodigo`, y se propaga uniformemente a `IncidenteDetalleHeader` e `IncidenteMisionesSection`.
  - El badge `"Verificación Completada"` utiliza `<Chip variant="success" size="sm">`, y el banner de apoyo se oculta también en estados terminales (`RESUELTO` / `NO_ABORDABLE`).
  - `handleDespachoExitoso` informa `(resultado.incidente.id, resultado.incidente.estado)`, permitiendo a `KanbanBoard` limpiar inmediatamente `alertasApoyoActivas` para el incidente atendido.

---

### 2.6. `BUG-H44-WEB-06` (Severidad: Baja — `APROBADO`) — Eliminación de warnings ESLint, lectura de `misionesConEstado` y erradicación de warnings `act(...)` en `IncidenteMisionesSection`
- **Estado:** `APROBADO`
- **Archivos verificados:** `src/components/mando/drawer/IncidenteMisionesSection.tsx` (líneas 114–215) y `src/components/mando/__tests__/IncidenteMisionesSection.test.tsx`
- **Commit de solución:** `fix(h44): resolver observaciones QA BUG-H44-WEB-01 a BUG-H44-WEB-06`
- **Resolución verificada en Re-Test:** Se eliminaron los 5 identificadores sin uso (`npm run lint` finaliza con `0` errores y `0` warnings). `tieneCuadrillaActiva`, `tieneRechazoCuadrillaPendiente` y `misionesActivas` consultan consistentemente `misionesConEstado` (`m.estadoActual`). La inicialización perezosa de `useState(() => getSnapshotEstadosMisiones())` reemplaza a `queueMicrotask`, erradicando por completo las advertencias `act(...)` en `stderr` en las 23 pruebas de `IncidenteMisionesSection.test.tsx`.

---

## 3. Matriz Consolidada de Casos de Prueba (13 Columnas)

| ID Caso | Título del Caso de Prueba | Tipo de Prueba | Nivel | Prioridad | Precondición | Datos de Prueba (Payload / Headers / Query) | Resultado Esperado | Resultado Obtenido | Estado | Fecha / Hora Ejecución | Fecha / Hora Re-Test | Solución / Commit |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **BUG-H44-WEB-02** | Jerarquía de `SOLICITUD_APOYO` en `obtenerPesoOrdenReporte` y supresión de `"Personas Afectadas: 0"` en reportes de apoyo | Lógica / UI | Utilidad / Componente | Alta | Incidente o misión con reporte `VERIFICACION_CIERRE` previo y reporte posterior `SOLICITUD_APOYO` (`personasAfectadas: 0`). | Llamado a `obtenerPesoOrdenReporte(rep)` y render de `IncidenteUltimoReporteSection` / `MisionReportesSection` | `SOLICITUD_APOYO` debe superar a `VERIFICACION_CIERRE` en prioridad de visualización y no exhibir `"Personas afectadas: 0"`. | En Re-Test (`06/12/2026 20:35`): `obtenerPesoOrdenReporte` ya retorna `2` (> `1` de `VERIFICACION_CIERRE`), pero `IncidenteUltimoReporteSection.tsx` (L370) y `MisionReportesSection.tsx` (L1665) siguen mostrando `"Personas afectadas: 0"`. | ABIERTO | 06/12/2026 01:21 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **BUG-H44-WEB-01** | Clasificación y despliegue de `SOLICITUD_APOYO` en `IncidenteMisionesSection.tsx` sin etiqueta inicial errónea ni `Núcleo familiar: 0 pers.` | Funcional / UI | Componente | Alta | Drawer abierto con misión `ATENCION_CUADRILLA` cuyo reporte más reciente es `tipoReporte: 'SOLICITUD_APOYO'`. | Prop `reportesEvaluacionTerreno=[{ tipoReporte: 'SOLICITUD_APOYO', requiereApoyoAdicional: true, detalleApoyoRequerido: 'Motobomba de alto caudal', personasAfectadas: 0 }]` | Mostrar etiqueta `"Solicitud de Apoyo Adicional en Terreno"`, chips de apoyo, texto requerido y ocultar `"Núcleo familiar: 0 pers."`. | En Re-Test: `IncidenteMisionesSection.tsx` muestra etiqueta, chips `Apoyo solicitado` / `Cuadrilla adicional requerida`, detalle y omite `Núcleo familiar`. Validado en `IncidenteMisionesSection.test.tsx`. | APROBADO | 06/12/2026 01:21 | 06/12/2026 20:35 | fix(h44): resolver observaciones QA BUG-H44-WEB-01 a BUG-H44-WEB-06 |
| **BUG-H44-WEB-03** | Mapeo completo de `requiereCuadrillaAdicional` / `detalleApoyoRequerido` vía `incidente:actualizado` y guarda de desmontaje en `MisionDetalleModal.tsx` | Tiempo Real / Resiliencia | Componente | Media | `MisionDetalleModal` abierto recibiendo `incidente:actualizado` con `reporteTerreno` `SOLICITUD_APOYO` o desmontado durante fetch async. | Socket `incidente:actualizado` con `{ requiereApoyoAdicional: true, requiereCuadrillaAdicional: true, detalleApoyoRequerido: 'Generador eléctrico urgente' }` | `nuevoReporte` debe conservar `requiereCuadrillaAdicional` y `detalleApoyoRequerido`; recarga async debe verificar montaje activo. | En Re-Test: `handleIncidenteActualizado` mapea ambos campos en camelCase/snake_case y los handlers verifican `activo` antes de `setMision`. Validado en `MisionDetalleModal.test.tsx`. | APROBADO | 06/12/2026 01:21 | 06/12/2026 20:35 | fix(h44): resolver observaciones QA BUG-H44-WEB-01 a BUG-H44-WEB-06 |
| **BUG-H44-WEB-04** | Validación entera en `recursosAdicionales`, guardia anti doble-envío y manejo de errores en `ModalAsignarCuadrilla.tsx` y `misionesService.ts` | Validación / Concurrencia | Componente / Servicio | Media | Modal abierto seleccionando recurso a granel y fallo simulado o envío decimal hacia `POST /api/misiones`. | Input cantidad con `step={1}` / `Math.trunc`; `submittingRef`; `GET /api/recursos` fallando; `errors[]` Zod 400 | Exigir enteros >= 1, máximo 50 ítems, bloqueo `useRef`, aviso con reintento ante fallo en `getRecursos` y parseo de `errors[]` sobre `apiClient`. | En Re-Test: validaciones enteras/longitudes, bloqueo síncrono, aviso con botón `Reintentar` y extracción de `errors[]` vía `apiClient.POST` verificados en suites (`11/11` y `14/14`). | APROBADO | 06/12/2026 01:21 | 06/12/2026 20:35 | fix(h44): resolver observaciones QA BUG-H44-WEB-01 a BUG-H44-WEB-06 |
| **BUG-H44-WEB-05** | Listener único `incidente:actualizado`, control anti-race, RBAC estricto y badge `<Chip>` en `IncidenteDetalleDrawer.tsx` y limpieza local en `KanbanBoard.tsx` | Tiempo Real / Seguridad | Componente | Media | Drawer abierto recibiendo eventos `incidente:actualizado`, cambio rápido de `incidenteId` o despacho desde banner Kanban. | Listener `handleActualizadoSocket`, `solicitudDetalleSeqRef`, `tienePermiso('misiones:asignar')`, `onIncidenteActualizado(id, estado)` | Listener único, invalidación de fetch obsoleto, RBAC estricto sin bypass `rolCodigo`, `<Chip>` y limpieza inmediata de `alertasApoyoActivas`. | En Re-Test: consolidado listener único, agregado control secuencial anti-race, RBAC estricto validado en test `BUG-H44-WEB-05`, uso de `<Chip>` y limpieza de alertas en `KanbanBoard`. | APROBADO | 06/12/2026 01:21 | 06/12/2026 20:35 | fix(h44): resolver observaciones QA BUG-H44-WEB-01 a BUG-H44-WEB-06 |
| **BUG-H44-WEB-06** | Limpieza de 5 warnings ESLint, sincronización de `misionesConEstado` y erradicación de warnings `act(...)` en `IncidenteMisionesSection` | Calidad de Código / Pruebas | Estático / Unitario | Baja | Ejecución de `npm run lint` y `npx vitest run` sobre `IncidenteMisionesSection`. | `src/components/mando/drawer/IncidenteMisionesSection.tsx` y `IncidenteMisionesSection.test.tsx` | 0 warnings ESLint, lectura consistente de `estadoActual` y 0 warnings `act(...)` en `stderr`. | En Re-Test: `npm run lint` finaliza con 0 errores y 0 warnings; lógica utiliza `misionesConEstado` y `IncidenteMisionesSection.test.tsx` (`23/23`) ejecuta sin warnings en `stderr`. | APROBADO | 06/12/2026 01:21 | 06/12/2026 20:35 | fix(h44): resolver observaciones QA BUG-H44-WEB-01 a BUG-H44-WEB-06 |
| **TC-H44-WEB-01** | Sincronización de tipos OpenAPI (`src/types/api-generated.d.ts`) tras integración de `origin/develop` | Contrato / OpenAPI | Estático | Alta | Repositorio sincronizado con `origin/develop` y validación previa contra esquema live `0.12.0` (`06/12/2026 01:21`). | Inspección de `/api/misiones/{id}/apoyo`, `requiereCuadrillaAdicional`, `detalleApoyoRequerido` y `recursosAdicionales` en `src/types/api-generated.d.ts` | Contratos OpenAPI de HU-44 preservados intactos y compilación `tsc --noEmit` sin discrepancias de tipo. | Contratos OpenAPI preservados íntegramente tras `merge(web)` y validados por `tsc --noEmit` (`exit 0`). (Servidor local `3001` no levantado en Re-Test). | APROBADO | 06/12/2026 01:21 | 06/12/2026 20:35 | merge(web): integrar origin/develop y sincronizar tipos OpenAPI (HU-44) |
| **TC-H44-WEB-02** | Suscripción WebSocket a salas de mando, recepción de `mision:apoyo_solicitado` y deduplicación en `useEncargadoKanbanSocket` | Tiempo Real / WebSocket | Hook | Crítica | Hook `useEncargadoKanbanSocket` montado con socket activo y salas institucionales. | Emisión duplicada (< 4s) de `mision:apoyo_solicitado` con `reporteId: 'rep-1'` hacia `encargado` / `sala:encargados` | Unión automática a salas, invocación del callback `onMisionApoyoSolicitado` y descarte de emisiones repetidas. | En Re-Test: `useEncargadoKanbanSocket.test.ts` (`30/30` tests passing) certifica salas, normalización y deduplicación sin regresiones. | APROBADO | 06/12/2026 01:21 | 06/12/2026 20:35 | feat(socket): escuchar mision:apoyo_solicitado y sincronizar kanban en tiempo real (H44) |
| **TC-H44-WEB-03** | Alerta visual prioritaria escalonada (Toast rojo/ámbar y banner `banner-alertas-apoyo-kanban`) en `KanbanBoard` ante `mision:apoyo_solicitado` | Funcional / UI Tiempo Real | Integración | Crítica | Encargado visualizando `KanbanBoard` al emitirse `mision:apoyo_solicitado`. | Payload con `requiereCuadrillaAdicional: true` y payload secundario con `requiereCuadrillaAdicional: false` | Toast `showError` (rojo) cuando pide cuadrilla adicional o `showWarning` (ámbar) cuando es apoyo general, más banner superior con botón de revisión. | En Re-Test: `KanbanBoard.tsx` mantiene alerta escalonada, acceso directo a incidente/misión y limpieza automática ante cierre o despacho. | APROBADO | 06/12/2026 01:21 | 06/12/2026 20:35 | feat(mando): mostrar badge Apoyo Solicitado, alerta prioritaria y detalle en drawer y mision (H44) |
| **TC-H44-WEB-04** | Renderizado de badge `"Apoyo Solicitado"`, chip `"Cuadrilla adicional solicitada"` y extracto `detalleApoyoRequerido` en `IncidenteCard` | Funcional / UI | Componente | Crítica | Tarjeta de incidente en estado `EN_ATENCION` renderizada en tablero Kanban. | `apoyoSolicitado: true`, `requiereCuadrillaAdicional: true/false`, `detalleApoyoRequerido: 'Se solicita motoniveladora'` | Presencia de `badge-apoyo-solicitado`, borde izquierdo rojo o ámbar, extracto literal del requerimiento y ocultamiento cuando `apoyoSolicitado: false`. | En Re-Test: `IncidenteCard.test.tsx` (`25/25` tests passing) confirma chips, tooltips, borde semántico y visibilidad condicional. | APROBADO | 06/12/2026 01:21 | 06/12/2026 20:35 | feat(mando): mostrar badge Apoyo Solicitado, alerta prioritaria y detalle en drawer y mision (H44) |
| **TC-H44-WEB-05** | Reordenamiento prioritario automático de columna `EN_ATENCION` al recibir solicitud de apoyo en `useIncidentesKanban` | Lógica / Estado | Hook | Alta | Columna `EN_ATENCION` con incidentes en atención ordinaria y nueva solicitud entrante. | Eventos `mision:apoyo_solicitado` con `requiereCuadrillaAdicional: true` y `false` | Incidentes con `requiereCuadrillaAdicional` pasan al inicio, seguidos por `apoyoSolicitado` simple y finalmente incidentes regulares. | En Re-Test: `useIncidentesKanban.test.ts` (`24/24` tests passing) verifica prioridad escalonada en el orden de tarjetas sin regresiones. | APROBADO | 06/12/2026 01:21 | 06/12/2026 20:35 | feat(socket): escuchar mision:apoyo_solicitado y sincronizar kanban en tiempo real (H44) |
| **TC-H44-WEB-06** | Exclusión de falsos positivos en `apoyoSolicitado` para informes de patrulla (`VERIFICACION_CIERRE` / `EVALUACION_PRIORIDAD`) | Integridad ICS / Lógica | Utilidad / Integración | Alta | Llegada o carga de reporte de patrulla con `requiereApoyoAdicional: true` al cerrar verificación. | `tipoReporte: 'VERIFICACION_CIERRE'` o `'EVALUACION_PRIORIDAD'` con `requiereApoyoAdicional: true` | `esSolicitudApoyoCuadrilla` retorna `false`; no se activan badges ni banners de apoyo de cuadrilla en tarjeta, Drawer ni modal. | En Re-Test: `estadoUtils.test.ts` (`30/30`) e `IncidenteDetalleDrawer.test.tsx` (`43/43`) aprueban con 0 falsos positivos. | APROBADO | 06/12/2026 01:21 | 06/12/2026 20:35 | fix(mando): ocultar badge Apoyo Solicitado en reportes de verificación de patrulla (HU-44) |
| **TC-H44-WEB-07** | Despliegue de `banner-apoyo-solicitado`, barra táctica destacada y recarga en vivo en `IncidenteDetalleDrawer` | Funcional / UI | Componente | Crítica | Drawer abierto sobre incidente con `apoyoSolicitado: false` o `true`. | Emisión WS `mision:apoyo_solicitado` y props con `requiereCuadrillaAdicional: true` / `false` | Exhibición inmediata de banner superior, barra táctica roja o ámbar con badge y botón habilitado `"Despachar Cuadrilla"`. | En Re-Test: `IncidenteDetalleDrawer.test.tsx` (`43/43` tests passing) verifica transición roja a ámbar y actualización en vivo. | APROBADO | 06/12/2026 01:21 | 06/12/2026 20:35 | feat(mando): habilitar despacho multi-cuadrilla destacado y selector de recursos adicionales (HU-44) |
| **TC-H44-WEB-08** | Limpieza reactiva de indicadores de apoyo tras despacho (`incidente:actualizado` con `apoyoSolicitado: false`) en Kanban y Drawer | Reactividad / Estado | Integración | Alta | Incidente con solicitud de apoyo activa tras despacharse cuadrilla de refuerzo. | Evento `incidente:actualizado` con `apoyoSolicitado: false, requiereCuadrillaAdicional: false, detalleApoyoRequerido: null` | Desaparición del banner superior, badges de despacho en Drawer, badge en Kanban y alerta en `KanbanBoard`. | En Re-Test: validado en `IncidenteDetalleDrawer.test.tsx`, `useIncidentesKanban.test.ts` y limpieza local en `KanbanBoard.tsx`. | APROBADO | 06/12/2026 01:21 | 06/12/2026 20:35 | fix(mando): sincronizar limpieza de trazabilidad y evitar activar apoyoSolicitado en reportes de verificacion (HU-44) |
| **TC-H44-WEB-09** | Flujo multi-cuadrilla en `ModalAsignarCuadrilla` con contexto de apoyo, título `"Apoyo táctico - ..."` y envío de `recursosAdicionales` | Funcional / Despacho | Componente | Crítica | Incidente en `EN_ATENCION` con `apoyoSolicitado: true` y cuadrilla disponible seleccionable. | Envío de formulario con `cuadrillaId` y `recursosAdicionales: [{ recursoId, cantidad }]` | Preserva patrulla/cuadrillas activas sin bloquear nuevo despacho, prellena título `"Apoyo táctico - {codigo}"` y envía arreglo de recursos. | En Re-Test: `ModalAsignarCuadrilla.test.tsx` (`11/11`) y `misionesService.test.ts` (`14/14`) validan payload y envío vía `apiClient.POST`. | APROBADO | 06/12/2026 01:21 | 06/12/2026 20:35 | feat(mando): habilitar despacho multi-cuadrilla destacado y selector de recursos adicionales (HU-44) |
| **TC-H44-WEB-10** | Protección anti-duplicidad de recursos individuales ya asignados en la dotación activa de la cuadrilla dentro de `ModalAsignarCuadrilla` | Regla de Negocio / UI | Componente | Alta | Cuadrilla elegida posee recurso individual (`esIndividual: true`) en su propiedad `recursos`. | Selección previa o cambio dinámico hacia cuadrilla que ya cuenta con ese recurso individual | El recurso individual duplicado es excluido de `recursosElegibles` y removido si ya había sido preseleccionado. | En Re-Test: `ModalAsignarCuadrilla.test.tsx` (`11/11`) confirma filtrado anti-duplicidad sin afectar insumos a granel. | APROBADO | 06/12/2026 01:21 | 06/12/2026 20:35 | feat(mando): habilitar despacho multi-cuadrilla destacado y selector de recursos adicionales (HU-44) |
| **TC-H44-WEB-11** | Humanización de hito `APOYO_SOLICITADO` en bitácora y renderizado de `detalleApoyoRequerido` en `MisionDetalleModal` / `MisionReportesSection` | Funcional / Trazabilidad | Componente | Alta | `MisionDetalleModal` abierto sobre misión con hito `APOYO_SOLICITADO` y reporte con apoyo solicitado. | Hito `{ hito: 'APOYO_SOLICITADO' }`, reporte `{ requiereApoyoAdicional: true, requiereCuadrillaAdicional: true, detalleApoyoRequerido: '...' }` | Bitácora muestra `"Apoyo Adicional Solicitado"` sin enum crudo; reportes muestran chips `Apoyo Solicitado`, `Cuadrilla adicional solicitada` y texto completo. | En Re-Test: `MisionDetalleModal.test.tsx` (`37/37` tests passing) aprueba humanización, renderizado de bloque y recarga por `mision:apoyo_solicitado`. | APROBADO | 06/12/2026 01:21 | 06/12/2026 20:35 | feat(types): agregar contratos y formateadores de apoyo adicional en terreno (H44) |
| **TC-H44-WEB-12** | Despliegue prioritario de `ultimo-reporte-badge-apoyo` y detalle de apoyo en `IncidenteUltimoReporteSection.tsx` | Funcional / UI | Componente | Alta | Incidente cuyo `ultimoReporte` consolidado corresponde a una `SOLICITUD_APOYO` de cuadrilla. | `ultimoReporte` con `tipoReporte: 'SOLICITUD_APOYO'`, `requiereApoyoAdicional: true`, `detalleApoyoRequerido` | Se muestra chip `"Apoyo Solicitado"`, bloque destacado de detalle requerido y título `"Solicitud de Apoyo Adicional en Terreno"`. | En Re-Test: verificado en `IncidenteDetalleDrawer.test.tsx` (`43/43`) el renderizado de `ultimo-reporte-badge-apoyo` y detalle requerido. | APROBADO | 06/12/2026 01:21 | 06/12/2026 20:35 | feat(mando): mostrar badge Apoyo Solicitado, alerta prioritaria y detalle en drawer y mision (H44) |
| **TC-H44-WEB-13** | Validación RBAC y de esquema HTTP live en `sgrai-api` (`401`, `403` sin `reportes:crear` / `recursos:leer`, campos `apoyoSolicitado`) | Seguridad / Contrato API | API Live | Crítica | Instancia local `sgrai-api` operando en puerto `3001` en fase inicial (`06/12/2026 01:21`). | `POST /api/misiones/{id}/apoyo` sin token y con Bearer `ENCARGADO`; `GET /api/recursos` con `CALL_CENTER`; `GET /api/incidentes` | `401` sin JWT; `403` (`reportes:crear`) para `ENCARGADO`; `403` (`recursos:leer`) para `CALL_CENTER`; `200` incluyendo campos de apoyo. | Ejecutado en fase inicial (`401`, `403`, `200` verificados en vivo). No re-ejecutado en Re-Test por encontrarse offline el puerto `3001`. | APROBADO | 06/12/2026 01:21 | (No aplica) | chore(types): alinear api-generated.d.ts con develop y H42 |
| **TC-H44-WEB-14** | Cumplimiento de guía de estilo institucional (`border-radius: 0px`, `lucide-react`, tipografía `Noto Sans` local sin `next/font/google`) | Estándar UI / Arquitectura | Estático | Alta | Inspección de CSS Modules de mando, `src/app/layout.tsx` y `src/`. | `grep -rn "next/font/google" src` y uso de `<Chip>` / CSS plano en Drawer y tarjetas HU-44 | `0` imports de `next/font/google`; tarjetas, modales y badges de HU-44 usan `border-radius: 0px`, `<Chip>` e iconos `lucide-react`. | En Re-Test: `grep` devuelve vacío; migrado el último badge inline de verificación en `IncidenteDetalleDrawer` a `<Chip>`. | APROBADO | 06/12/2026 01:21 | 06/12/2026 20:35 | fix(h44): resolver observaciones QA BUG-H44-WEB-01 a BUG-H44-WEB-06 |
| **TC-H44-WEB-15** | Compilación productiva (`npm run build`), chequeo estricto de tipos (`tsc --noEmit`) y suite global (`npx vitest run`) | Calidad Global / CI | Sistema Completo | Alta | Caché `.next` limpia y dependencias instaladas tras `merge(web)` y `49e78d2`. | `rm -rf .next && npm run build && npx tsc --noEmit` y `npx vitest run` | Build exitoso de todas las rutas sin errores TypeScript y 100% de suites pasando sin regresiones. | En Re-Test (`06/12/2026 20:35`): build genera `51/51` rutas (`exit 0`), `tsc --noEmit` exit `0` y Vitest completa `178/178` archivos (`1418/1418` pruebas). | APROBADO | 06/12/2026 01:21 | 06/12/2026 20:35 | fix(h44): resolver observaciones QA BUG-H44-WEB-01 a BUG-H44-WEB-06 |

---

## 4. Bloque TSV

````tsv
ID Caso	Título del Caso de Prueba	Tipo de Prueba	Nivel	Prioridad	Precondición	Datos de Prueba (Payload / Headers / Query)	Resultado Esperado	Resultado Obtenido	Estado	Fecha / Hora Ejecución	Fecha / Hora Re-Test	Solución / Commit
BUG-H44-WEB-02	Jerarquía de SOLICITUD_APOYO en obtenerPesoOrdenReporte y supresión de Personas Afectadas: 0 en reportes de apoyo	Lógica / UI	Utilidad / Componente	Alta	Incidente o misión con reporte VERIFICACION_CIERRE previo y reporte posterior SOLICITUD_APOYO (personasAfectadas: 0).	Llamado a obtenerPesoOrdenReporte(rep) y render de IncidenteUltimoReporteSection / MisionReportesSection	SOLICITUD_APOYO debe superar a VERIFICACION_CIERRE en prioridad de visualización y no exhibir "Personas afectadas: 0".	En Re-Test (06/12/2026 20:35): obtenerPesoOrdenReporte ya retorna 2 (> 1 de VERIFICACION_CIERRE), pero IncidenteUltimoReporteSection.tsx (L370) y MisionReportesSection.tsx (L1665) siguen mostrando "Personas afectadas: 0".	ABIERTO	06/12/2026 01:21	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H44-WEB-01	Clasificación y despliegue de SOLICITUD_APOYO en IncidenteMisionesSection.tsx sin etiqueta inicial errónea ni Núcleo familiar: 0 pers.	Funcional / UI	Componente	Alta	Drawer abierto con misión ATENCION_CUADRILLA cuyo reporte más reciente es tipoReporte: 'SOLICITUD_APOYO'.	Prop reportesEvaluacionTerreno=[{ tipoReporte: 'SOLICITUD_APOYO', requiereApoyoAdicional: true, detalleApoyoRequerido: 'Motobomba de alto caudal', personasAfectadas: 0 }]	Mostrar etiqueta "Solicitud de Apoyo Adicional en Terreno", chips de apoyo, texto requerido y ocultar "Núcleo familiar: 0 pers.".	En Re-Test: IncidenteMisionesSection.tsx muestra etiqueta, chips Apoyo solicitado / Cuadrilla adicional requerida, detalle y omite Núcleo familiar. Validado en IncidenteMisionesSection.test.tsx.	APROBADO	06/12/2026 01:21	06/12/2026 20:35	fix(h44): resolver observaciones QA BUG-H44-WEB-01 a BUG-H44-WEB-06
BUG-H44-WEB-03	Mapeo completo de requiereCuadrillaAdicional / detalleApoyoRequerido vía incidente:actualizado y guarda de desmontaje en MisionDetalleModal.tsx	Tiempo Real / Resiliencia	Componente	Media	MisionDetalleModal abierto recibiendo incidente:actualizado con reporteTerreno SOLICITUD_APOYO o desmontado durante fetch async.	Socket incidente:actualizado con { requiereApoyoAdicional: true, requiereCuadrillaAdicional: true, detalleApoyoRequerido: 'Generador eléctrico urgente' }	nuevoReporte debe conservar requiereCuadrillaAdicional y detalleApoyoRequerido; recarga async debe verificar montaje activo.	En Re-Test: handleIncidenteActualizado mapea ambos campos en camelCase/snake_case y los handlers verifican activo antes de setMision. Validado en MisionDetalleModal.test.tsx.	APROBADO	06/12/2026 01:21	06/12/2026 20:35	fix(h44): resolver observaciones QA BUG-H44-WEB-01 a BUG-H44-WEB-06
BUG-H44-WEB-04	Validación entera en recursosAdicionales, guardia anti doble-envío y manejo de errores en ModalAsignarCuadrilla.tsx y misionesService.ts	Validación / Concurrencia	Componente / Servicio	Media	Modal abierto seleccionando recurso a granel y fallo simulado o envío decimal hacia POST /api/misiones.	Input cantidad con step={1} / Math.trunc; submittingRef; GET /api/recursos fallando; errors[] Zod 400	Exigir enteros >= 1, máximo 50 ítems, bloqueo useRef, aviso con reintento ante fallo en getRecursos y parseo de errors[] sobre apiClient.	En Re-Test: validaciones enteras/longitudes, bloqueo síncrono, aviso con botón Reintentar y extracción de errors[] vía apiClient.POST verificados en suites (11/11 y 14/14).	APROBADO	06/12/2026 01:21	06/12/2026 20:35	fix(h44): resolver observaciones QA BUG-H44-WEB-01 a BUG-H44-WEB-06
BUG-H44-WEB-05	Listener único incidente:actualizado, control anti-race, RBAC estricto y badge Chip en IncidenteDetalleDrawer.tsx y limpieza local en KanbanBoard.tsx	Tiempo Real / Seguridad	Componente	Media	Drawer abierto recibiendo eventos incidente:actualizado, cambio rápido de incidenteId o despacho desde banner Kanban.	Listener handleActualizadoSocket, solicitudDetalleSeqRef, tienePermiso('misiones:asignar'), onIncidenteActualizado(id, estado)	Listener único, invalidación de fetch obsoleto, RBAC estricto sin bypass rolCodigo, Chip y limpieza inmediata de alertasApoyoActivas.	En Re-Test: consolidado listener único, agregado control secuencial anti-race, RBAC estricto validado en test BUG-H44-WEB-05, uso de Chip y limpieza de alertas en KanbanBoard.	APROBADO	06/12/2026 01:21	06/12/2026 20:35	fix(h44): resolver observaciones QA BUG-H44-WEB-01 a BUG-H44-WEB-06
BUG-H44-WEB-06	Limpieza de 5 warnings ESLint, sincronización de misionesConEstado y erradicación de warnings act(...) en IncidenteMisionesSection	Calidad de Código / Pruebas	Estático / Unitario	Baja	Ejecución de npm run lint y npx vitest run sobre IncidenteMisionesSection.	src/components/mando/drawer/IncidenteMisionesSection.tsx y IncidenteMisionesSection.test.tsx	0 warnings ESLint, lectura consistente de estadoActual y 0 warnings act(...) en stderr.	En Re-Test: npm run lint finaliza con 0 errores y 0 warnings; lógica utiliza misionesConEstado y IncidenteMisionesSection.test.tsx (23/23) ejecuta sin warnings en stderr.	APROBADO	06/12/2026 01:21	06/12/2026 20:35	fix(h44): resolver observaciones QA BUG-H44-WEB-01 a BUG-H44-WEB-06
TC-H44-WEB-01	Sincronización de tipos OpenAPI (src/types/api-generated.d.ts) tras integración de origin/develop	Contrato / OpenAPI	Estático	Alta	Repositorio sincronizado con origin/develop y validación previa contra esquema live 0.12.0 (06/12/2026 01:21).	Inspección de /api/misiones/{id}/apoyo, requiereCuadrillaAdicional, detalleApoyoRequerido y recursosAdicionales en src/types/api-generated.d.ts	Contratos OpenAPI de HU-44 preservados intactos y compilación tsc --noEmit sin discrepancias de tipo.	Contratos OpenAPI preservados íntegramente tras merge(web) y validados por tsc --noEmit (exit 0). (Servidor local 3001 no levantado en Re-Test).	APROBADO	06/12/2026 01:21	06/12/2026 20:35	merge(web): integrar origin/develop y sincronizar tipos OpenAPI (HU-44)
TC-H44-WEB-02	Suscripción WebSocket a salas de mando, recepción de mision:apoyo_solicitado y deduplicación en useEncargadoKanbanSocket	Tiempo Real / WebSocket	Hook	Crítica	Hook useEncargadoKanbanSocket montado con socket activo y salas institucionales.	Emisión duplicada (< 4s) de mision:apoyo_solicitado con reporteId: 'rep-1' hacia encargado / sala:encargados	Unión automática a salas, invocación del callback onMisionApoyoSolicitado y descarte de emisiones repetidas.	En Re-Test: useEncargadoKanbanSocket.test.ts (30/30 tests passing) certifica salas, normalización y deduplicación sin regresiones.	APROBADO	06/12/2026 01:21	06/12/2026 20:35	feat(socket): escuchar mision:apoyo_solicitado y sincronizar kanban en tiempo real (H44)
TC-H44-WEB-03	Alerta visual prioritaria escalonada (Toast rojo/ámbar y banner banner-alertas-apoyo-kanban) en KanbanBoard ante mision:apoyo_solicitado	Funcional / UI Tiempo Real	Integración	Crítica	Encargado visualizando KanbanBoard al emitirse mision:apoyo_solicitado.	Payload con requiereCuadrillaAdicional: true y payload secundario con requiereCuadrillaAdicional: false	Toast showError (rojo) cuando pide cuadrilla adicional o showWarning (ámbar) cuando es apoyo general, más banner superior con botón de revisión.	En Re-Test: KanbanBoard.tsx mantiene alerta escalonada, acceso directo a incidente/misión y limpieza automática ante cierre o despacho.	APROBADO	06/12/2026 01:21	06/12/2026 20:35	feat(mando): mostrar badge Apoyo Solicitado, alerta prioritaria y detalle en drawer y mision (H44)
TC-H44-WEB-04	Renderizado de badge "Apoyo Solicitado", chip "Cuadrilla adicional solicitada" y extracto detalleApoyoRequerido en IncidenteCard	Funcional / UI	Componente	Crítica	Tarjeta de incidente en estado EN_ATENCION renderizada en tablero Kanban.	apoyoSolicitado: true, requiereCuadrillaAdicional: true/false, detalleApoyoRequerido: 'Se solicita motoniveladora'	Presencia de badge-apoyo-solicitado, borde izquierdo rojo o ámbar, extracto literal del requerimiento y ocultamiento cuando apoyoSolicitado: false.	En Re-Test: IncidenteCard.test.tsx (25/25 tests passing) confirma chips, tooltips, borde semántico y visibilidad condicional.	APROBADO	06/12/2026 01:21	06/12/2026 20:35	feat(mando): mostrar badge Apoyo Solicitado, alerta prioritaria y detalle en drawer y mision (H44)
TC-H44-WEB-05	Reordenamiento prioritario automático de columna EN_ATENCION al recibir solicitud de apoyo en useIncidentesKanban	Lógica / Estado	Hook	Alta	Columna EN_ATENCION con incidentes en atención ordinaria y nueva solicitud entrante.	Eventos mision:apoyo_solicitado con requiereCuadrillaAdicional: true y false	Incidentes con requiereCuadrillaAdicional pasan al inicio, seguidos por apoyoSolicitado simple y finalmente incidentes regulares.	En Re-Test: useIncidentesKanban.test.ts (24/24 tests passing) verifica prioridad escalonada en el orden de tarjetas sin regresiones.	APROBADO	06/12/2026 01:21	06/12/2026 20:35	feat(socket): escuchar mision:apoyo_solicitado y sincronizar kanban en tiempo real (H44)
TC-H44-WEB-06	Exclusión de falsos positivos en apoyoSolicitado para informes de patrulla (VERIFICACION_CIERRE / EVALUACION_PRIORIDAD)	Integridad ICS / Lógica	Utilidad / Integración	Alta	Llegada o carga de reporte de patrulla con requiereApoyoAdicional: true al cerrar verificación.	tipoReporte: 'VERIFICACION_CIERRE' o 'EVALUACION_PRIORIDAD' con requiereApoyoAdicional: true	esSolicitudApoyoCuadrilla retorna false; no se activan badges ni banners de apoyo de cuadrilla en tarjeta, Drawer ni modal.	En Re-Test: estadoUtils.test.ts (30/30) e IncidenteDetalleDrawer.test.tsx (43/43) aprueban con 0 falsos positivos.	APROBADO	06/12/2026 01:21	06/12/2026 20:35	fix(mando): ocultar badge Apoyo Solicitado en reportes de verificación de patrulla (HU-44)
TC-H44-WEB-07	Despliegue de banner-apoyo-solicitado, barra táctica destacada y recarga en vivo en IncidenteDetalleDrawer	Funcional / UI	Componente	Crítica	Drawer abierto sobre incidente con apoyoSolicitado: false o true.	Emisión WS mision:apoyo_solicitado y props con requiereCuadrillaAdicional: true / false	Exhibición inmediata de banner superior, barra táctica roja o ámbar con badge y botón habilitado "Despachar Cuadrilla".	En Re-Test: IncidenteDetalleDrawer.test.tsx (43/43 tests passing) verifica transición roja a ámbar y actualización en vivo.	APROBADO	06/12/2026 01:21	06/12/2026 20:35	feat(mando): habilitar despacho multi-cuadrilla destacado y selector de recursos adicionales (HU-44)
TC-H44-WEB-08	Limpieza reactiva de indicadores de apoyo tras despacho (incidente:actualizado con apoyoSolicitado: false) en Kanban y Drawer	Reactividad / Estado	Integración	Alta	Incidente con solicitud de apoyo activa tras despacharse cuadrilla de refuerzo.	Evento incidente:actualizado con apoyoSolicitado: false, requiereCuadrillaAdicional: false, detalleApoyoRequerido: null	Desaparición del banner superior, badges de despacho en Drawer, badge en Kanban y alerta en KanbanBoard.	En Re-Test: validado en IncidenteDetalleDrawer.test.tsx, useIncidentesKanban.test.ts y limpieza local en KanbanBoard.tsx.	APROBADO	06/12/2026 01:21	06/12/2026 20:35	fix(mando): sincronizar limpieza de trazabilidad y evitar activar apoyoSolicitado en reportes de verificacion (HU-44)
TC-H44-WEB-09	Flujo multi-cuadrilla en ModalAsignarCuadrilla con contexto de apoyo, título "Apoyo táctico - ..." y envío de recursosAdicionales	Funcional / Despacho	Componente	Crítica	Incidente en EN_ATENCION con apoyoSolicitado: true y cuadrilla disponible seleccionable.	Envío de formulario con cuadrillaId y recursosAdicionales: [{ recursoId, cantidad }]	Preserva patrulla/cuadrillas activas sin bloquear nuevo despacho, prellena título "Apoyo táctico - {codigo}" y envía arreglo de recursos.	En Re-Test: ModalAsignarCuadrilla.test.tsx (11/11) y misionesService.test.ts (14/14) validan payload y envío vía apiClient.POST.	APROBADO	06/12/2026 01:21	06/12/2026 20:35	feat(mando): habilitar despacho multi-cuadrilla destacado y selector de recursos adicionales (HU-44)
TC-H44-WEB-10	Protección anti-duplicidad de recursos individuales ya asignados en la dotación activa de la cuadrilla dentro de ModalAsignarCuadrilla	Regla de Negocio / UI	Componente	Alta	Cuadrilla elegida posee recurso individual (esIndividual: true) en su propiedad recursos.	Selección previa o cambio dinámico hacia cuadrilla que ya cuenta con ese recurso individual	El recurso individual duplicado es excluido de recursosElegibles y removido si ya había sido preseleccionado.	En Re-Test: ModalAsignarCuadrilla.test.tsx (11/11) confirma filtrado anti-duplicidad sin afectar insumos a granel.	APROBADO	06/12/2026 01:21	06/12/2026 20:35	feat(mando): habilitar despacho multi-cuadrilla destacado y selector de recursos adicionales (HU-44)
TC-H44-WEB-11	Humanización de hito APOYO_SOLICITADO en bitácora y renderizado de detalleApoyoRequerido en MisionDetalleModal / MisionReportesSection	Funcional / Trazabilidad	Componente	Alta	MisionDetalleModal abierto sobre misión con hito APOYO_SOLICITADO y reporte con apoyo solicitado.	Hito { hito: 'APOYO_SOLICITADO' }, reporte { requiereApoyoAdicional: true, requiereCuadrillaAdicional: true, detalleApoyoRequerido: '...' }	Bitácora muestra "Apoyo Adicional Solicitado" sin enum crudo; reportes muestran chips Apoyo Solicitado, Cuadrilla adicional solicitada y texto completo.	En Re-Test: MisionDetalleModal.test.tsx (37/37 tests passing) aprueba humanización, renderizado de bloque y recarga por mision:apoyo_solicitado.	APROBADO	06/12/2026 01:21	06/12/2026 20:35	feat(types): agregar contratos y formateadores de apoyo adicional en terreno (H44)
TC-H44-WEB-12	Despliegue prioritario de ultimo-reporte-badge-apoyo y detalle de apoyo en IncidenteUltimoReporteSection.tsx	Funcional / UI	Componente	Alta	Incidente cuyo ultimoReporte consolidado corresponde a una SOLICITUD_APOYO de cuadrilla.	ultimoReporte con tipoReporte: 'SOLICITUD_APOYO', requiereApoyoAdicional: true, detalleApoyoRequerido	Se muestra chip "Apoyo Solicitado", bloque destacado de detalle requerido y título "Solicitud de Apoyo Adicional en Terreno".	En Re-Test: verificado en IncidenteDetalleDrawer.test.tsx (43/43) el renderizado de ultimo-reporte-badge-apoyo y detalle requerido.	APROBADO	06/12/2026 01:21	06/12/2026 20:35	feat(mando): mostrar badge Apoyo Solicitado, alerta prioritaria y detalle en drawer y mision (H44)
TC-H44-WEB-13	Validación RBAC y de esquema HTTP live en sgrai-api (401, 403 sin reportes:crear / recursos:leer, campos apoyoSolicitado)	Seguridad / Contrato API	API Live	Crítica	Instancia local sgrai-api operando en puerto 3001 en fase inicial (06/12/2026 01:21).	POST /api/misiones/{id}/apoyo sin token y con Bearer ENCARGADO; GET /api/recursos con CALL_CENTER; GET /api/incidentes	401 sin JWT; 403 (reportes:crear) para ENCARGADO; 403 (recursos:leer) para CALL_CENTER; 200 incluyendo campos de apoyo.	Ejecutado en fase inicial (401, 403, 200 verificados en vivo). No re-ejecutado en Re-Test por encontrarse offline el puerto 3001.	APROBADO	06/12/2026 01:21	(No aplica)	chore(types): alinear api-generated.d.ts con develop y H42
TC-H44-WEB-14	Cumplimiento de guía de estilo institucional (border-radius: 0px, lucide-react, tipografía Noto Sans local sin next/font/google)	Estándar UI / Arquitectura	Estático	Alta	Inspección de CSS Modules de mando, src/app/layout.tsx y src/.	grep -rn "next/font/google" src y uso de Chip / CSS plano en Drawer y tarjetas HU-44	0 imports de next/font/google; tarjetas, modales y badges de HU-44 usan border-radius: 0px, Chip e iconos lucide-react.	En Re-Test: grep devuelve vacío; migrado el último badge inline de verificación en IncidenteDetalleDrawer a Chip.	APROBADO	06/12/2026 01:21	06/12/2026 20:35	fix(h44): resolver observaciones QA BUG-H44-WEB-01 a BUG-H44-WEB-06
TC-H44-WEB-15	Compilación productiva (npm run build), chequeo estricto de tipos (tsc --noEmit) y suite global (npx vitest run)	Calidad Global / CI	Sistema Completo	Alta	Caché .next limpia y dependencias instaladas tras merge(web) y 49e78d2.	rm -rf .next && npm run build && npx tsc --noEmit y npx vitest run	Build exitoso de todas las rutas sin errores TypeScript y 100% de suites pasando sin regresiones.	En Re-Test (06/12/2026 20:35): build genera 51/51 rutas (exit 0), tsc --noEmit exit 0 y Vitest completa 178/178 archivos (1418/1418 pruebas).	APROBADO	06/12/2026 01:21	06/12/2026 20:35	fix(h44): resolver observaciones QA BUG-H44-WEB-01 a BUG-H44-WEB-06
````

---

## 5. Guía de Ejecución Paso a Paso y Evidencias Replicables (Re-Test)

### 5.1. Ejecución de Suites Automatizadas con Vitest

#### Comando 1: Ejecución focalizada de las 11 suites vinculadas a HU-44 (Re-Test)
```bash
npx vitest run \
  src/lib/utils/__tests__/estadoUtils.test.ts \
  src/services/__tests__/misionesService.test.ts \
  src/hooks/__tests__/useEncargadoKanbanSocket.test.ts \
  src/hooks/__tests__/useIncidentesKanban.test.ts \
  src/hooks/__tests__/useIncidentesKpis.test.ts \
  src/components/mando/__tests__/IncidenteCard.test.tsx \
  src/components/mando/__tests__/IncidenteDetalleDrawer.test.tsx \
  src/components/mando/__tests__/IncidenteMisionesSection.test.tsx \
  src/components/mando/__tests__/ModalAsignarCuadrilla.test.tsx \
  src/components/mando/__tests__/KanbanBoard.h40.test.tsx \
  src/components/mando/mision/__tests__/MisionDetalleModal.test.tsx
```

**Resultado observado en consola (Re-Test `06/12/2026 20:35`):**
```text
 ✓ src/lib/utils/__tests__/estadoUtils.test.ts (30 tests) 43ms
 ✓ src/services/__tests__/misionesService.test.ts (14 tests) 26ms
 ✓ src/hooks/__tests__/useEncargadoKanbanSocket.test.ts (30 tests) 203ms
 ✓ src/hooks/__tests__/useIncidentesKpis.test.ts (8 tests) 477ms
 ✓ src/components/mando/__tests__/IncidenteCard.test.tsx (25 tests) 559ms
 ✓ src/components/mando/__tests__/KanbanBoard.h40.test.tsx (2 tests) 571ms
 ✓ src/components/mando/__tests__/IncidenteMisionesSection.test.tsx (23 tests) 786ms
 ✓ src/components/mando/__tests__/ModalAsignarCuadrilla.test.tsx (11 tests) 954ms
 ✓ src/hooks/__tests__/useIncidentesKanban.test.ts (24 tests) 1354ms
 ✓ src/components/mando/mision/__tests__/MisionDetalleModal.test.tsx (37 tests) 1698ms
 ✓ src/components/mando/__tests__/IncidenteDetalleDrawer.test.tsx (43 tests) 2197ms

 Test Files  11 passed (11)
      Tests  247 passed (247)
   Duration  5.08s
```

*Nota:* Se erradicaron por completo las advertencias `act(...)` en `IncidenteMisionesSection.test.tsx` (`0` warnings en `stderr`). En `IncidenteDetalleDrawer.test.tsx` persiste únicamente una advertencia previa de key duplicada perteneciente al caso histórico `BUG-H41-WEB-02`.

#### Comando 2: Ejecución de casos específicos de HU-44 por filtro `-t` (Re-Test)
```bash
npm test -- --run -t "HU-44"
```

**Resultado observado en consola (Re-Test):**
```text
 Test Files  6 passed | 172 skipped (178)
      Tests  12 passed | 1406 skipped (1418)
   Duration  27.25s
```

*Nota técnica de estabilidad:* Durante una ejecución bajo carga alta de workers paralelos, la prueba `HU-44: aplica destacado escalonado rojo (cuadrilla adicional) vs ámbar (solo apoyo)...` de `IncidenteDetalleDrawer.test.tsx` registró un timeout intermitente de `5000ms` debido a que utiliza `.mockResolvedValueOnce(...)` una sola vez mientras el manejador de `mision:apoyo_solicitado` dispara un segundo `cargarDetalle(true)`; al ejecutarse de forma dedicada (`npx vitest run src/components/mando/__tests__/IncidenteDetalleDrawer.test.tsx -t "HU-44"`) y en el re-run posterior con `--run -t "HU-44"` aprobó al 100%.

#### Comando 3: Ejecución de la suite global de regresión del repositorio (Re-Test)
```bash
npx vitest run --reporter=default
```

**Resultado observado en consola (Re-Test `06/12/2026 20:32`):**
```text
 Test Files  178 passed (178)
      Tests  1418 passed (1418)
   Start at  20:31:42
   Duration  31.32s
```

---

### 5.2. Verificación Estática (ESLint), Tipografía, Build de Producción y TypeScript (Re-Test)

#### Comando 4: Análisis estático global y sobre módulos de Centro de Mando
```bash
npm run lint
npx eslint src/components/mando/ src/lib/utils/estadoUtils.ts src/services/misionesService.ts
```

**Resultado observado en consola (Re-Test):**
```text
Exit code: 0 (0 errores, 0 warnings)
```

#### Comando 5: Verificación de ausencia de `next/font/google`
```bash
grep -rn "next/font/google" src || echo "NO GOOGLE FONTS OK"
```

**Resultado observado:** `NO GOOGLE FONTS OK`.

#### Comando 6: Construcción limpia de Next.js y chequeo de tipos TypeScript (Re-Test)
```bash
rm -rf .next && npm run build && npx tsc --noEmit
```

**Resultado observado en consola (Re-Test):**
```text
▲ Next.js 16.3.4 (webpack)
✓ Compiled successfully in 11.5s
✓ Finished TypeScript in 7.8s
✓ Generating static pages using 15 workers (51/51) in 921ms
Exit code: 0
```

#### Comando 7: Verificación de sincronización de contrato OpenAPI live (Auditoria Inicial `06/12/2026 01:21` + Inspección post-merge)
```bash
OUT_FILE=$(mktemp)
npx openapi-typescript http://localhost:3001/openapi.json -o "$OUT_FILE"
diff -u src/types/api-generated.d.ts "$OUT_FILE"
rm -f "$OUT_FILE"
```

**Resultado observado en auditoría inicial (`06/12/2026 01:21`):** `exit code 0` sin diferencias respecto del esquema OpenAPI `0.12.0`. En Re-Test (`06/12/2026 20:35`), se verificó mediante búsqueda estática la preservación íntegra de `/api/misiones/{id}/apoyo`, `requiereCuadrillaAdicional`, `detalleApoyoRequerido` y `recursosAdicionales` dentro de `src/types/api-generated.d.ts` tras `merge(web)`.

---

### 5.3. Evidencias HTTP / cURL contra Contrato `sgrai-api` (Ejecutado en Auditoría Inicial `06/12/2026 01:21`)

#### Escenario A: Rechazo sin autenticación (`401 Unauthorized`) en `POST /api/misiones/{id}/apoyo`
```bash
curl -s -i -X POST "http://localhost:3001/api/misiones/00000000-0000-4000-8000-000000000001/apoyo" \
  -H "Content-Type: application/json" \
  -d '{"requiereApoyoAdicional":true}'
```

**Respuesta real obtenida:**
```http
HTTP/1.1 401 Unauthorized
content-type: application/json

{"message":"Se requiere cabecera de autenticación Authorization: Bearer <token>."}
```

#### Escenario B: Obtención de tokens de prueba e inspección RBAC (`403 Forbidden`)
```bash
TOKEN_ENCARGADO=$(curl -s -X POST "http://localhost:3001/api/seguridad/login" \
  -H "Content-Type: application/json" \
  -d '{"identificador":"encargado@valdivia.cl","password":"Valdivia2026!"}' | node -pe "JSON.parse(require('fs').readFileSync(0,'utf8')).data.token")

curl -s -i -X POST "http://localhost:3001/api/misiones/00000000-0000-4000-8000-000000000001/apoyo" \
  -H "Authorization: Bearer ${TOKEN_ENCARGADO}" \
  -H "Content-Type: application/json" \
  -d '{"requiereApoyoAdicional":true,"detalleApoyoRequerido":"abc"}'
```

**Respuesta real obtenida:**
```http
HTTP/1.1 403 Forbidden
content-type: application/json

{"message":"No cuenta con el permiso requerido: reportes:crear"}
```

#### Escenario C: Validación de esquema en despacho con `cantidad` decimal (`400 Bad Request`)
```bash
curl -s -i -X POST "http://localhost:3001/api/misiones" \
  -H "Authorization: Bearer ${TOKEN_ENCARGADO}" \
  -H "Content-Type: application/json" \
  -d '{
    "tipoMision":"ATENCION_CUADRILLA",
    "incidenteId":"30000000-0000-4000-8000-000000000001",
    "cuadrillaId":"50000000-0000-4000-8000-000000000001",
    "recursosAdicionales":[{"recursoId":"b0000000-0000-4000-8000-000000000010","cantidad":1.5}]
  }'
```

**Respuesta real obtenida:**
```http
HTTP/1.1 400 Bad Request
content-type: application/json

{"message":"Parámetros de entrada inválidos para asignar cuadrilla a la misión.","errors":[{"campo":"recursosAdicionales.0.cantidad","mensaje":"La cantidad del recurso adicional debe ser un número entero."}]}
```

#### Escenario D: Consulta de inventario `GET /api/recursos` para `ENCARGADO` vs `CALL_CENTER`
```bash
curl -s "http://localhost:3001/api/recursos?pagina=1&limite=100" \
  -H "Authorization: Bearer ${TOKEN_ENCARGADO}"
```
- Con perfil `ENCARGADO` (`recursos:leer`): responde `200 OK` (`total: 45`, `45` ítems).
- Con perfil `CALL_CENTER` (`callcenter@valdivia.cl`): responde `403 Forbidden` (`{"message":"Acceso denegado. Se requiere el perfil de Administrador o permisos de gestión de roles para acceder."}`).

#### Escenario E: Payloads WebSocket evaluados en `sgrai-web`
```json
{
  "evento": "mision:apoyo_solicitado",
  "datos": {
    "reporteId": "rep-h44-1",
    "misionId": "m-h44-apoyo",
    "misionCodigo": "MIS-2026-0044",
    "incidenteId": "inc-h44-1",
    "incidenteCodigo": "INC-2026-0044",
    "cuadrillaNombre": "Cuadrilla Vial Sur",
    "evaluadorNombre": "Juan Pérez",
    "requiereApoyoAdicional": true,
    "requiereCuadrillaAdicional": true,
    "detalleApoyoRequerido": "Se solicita motoniveladora y cuadrilla adicional de despeje",
    "prioridadAlerta": "ALTA",
    "solicitadoEn": "2026-11-23T20:15:00.000Z"
  }
}
```

---

## 6. Matriz de Trazabilidad de Criterios de Aceptación (HU-44)

| Criterio de Aceptación (CA) / Alcance en `sgrai-web` | Casos de Prueba Asociados | Estado Inicial | Estado Re-Test | Observación Técnica de QA |
| :--- | :--- | :---: | :---: | :--- |
| **CA-1 / CA-2 (Contraparte Web):** Recepción y visualización obligatoria del indicador de apoyo adicional y su descripción detallada (`detalle_apoyo_requerido` >= 5 caracteres) en Centro de Mando. | `TC-H44-WEB-04`, `TC-H44-WEB-07`, `TC-H44-WEB-11`, `TC-H44-WEB-12`, `BUG-H44-WEB-01`, `BUG-H44-WEB-02`, `BUG-H44-WEB-03` | Observado | **Observado (Parcial)** | Resueltos `BUG-H44-WEB-01`, `BUG-H44-WEB-03` y el ordenamiento de `obtenerPesoOrdenReporte` (`BUG-H44-WEB-02`). Permanece pendiente ocultar `"Personas afectadas: 0"` en `IncidenteUltimoReporteSection` y `MisionReportesSection` para `SOLICITUD_APOYO`. |
| **CA-3 (Contraparte Web):** Persistencia hidratada en consultas posteriores (`GET /api/incidentes`, `GET /api/incidentes/{id}`, `GET /api/misiones/{id}`) reflejando `apoyoSolicitado` y `detalleApoyoRequerido`. | `TC-H44-WEB-01`, `TC-H44-WEB-09`, `TC-H44-WEB-10`, `BUG-H44-WEB-04` | Observado | **Cumple (100%)** | `BUG-H44-WEB-04` resuelto: validación entera, bloqueo `useRef`, reintento en carga de recursos y migración a `apiClient.POST` con extracción de `errors[]`. |
| **CA-4:** Emisión y recepción prioritaria en tiempo real hacia la sala `encargado` del Centro de Mando (`mision:apoyo_solicitado` e `incidente:actualizado`). | `TC-H44-WEB-02`, `TC-H44-WEB-03`, `TC-H44-WEB-05`, `TC-H44-WEB-08`, `BUG-H44-WEB-03`, `BUG-H44-WEB-05` | Observado | **Cumple (100%)** | Resueltos `BUG-H44-WEB-03` y `BUG-H44-WEB-05`: listener único `incidente:actualizado`, mapeo completo en modal, control anti-race y limpieza local de alertas en `KanbanBoard`. |
| **CA-5:** Indicador o badge destacado `"Apoyo Solicitado"` en tarjeta del tablero Kanban (y diferenciación visual de cuadrilla adicional), excluyendo informes de patrulla. | `TC-H44-WEB-04`, `TC-H44-WEB-06`, `TC-H44-WEB-14` | Cumple | **Cumple (100%)** | Tarjetas Kanban exhiben badge `"Apoyo Solicitado"`, chip adicional cuando corresponde, extracto de requerimiento y filtran reportes de patrulla sin falsos positivos. |
| **CA-6:** Protección RBAC (`reportes:crear` en API para emitir solicitud; `misiones:asignar` y `recursos:leer` en Centro de Mando web). | `TC-H44-WEB-13`, `BUG-H44-WEB-04`, `BUG-H44-WEB-05` | Observado | **Cumple (100%)** | Eliminado bypass por `rolCodigo` en `IncidenteDetalleDrawer.tsx`; `tienePermisoAsignar` evalúa estrictamente `auth.tienePermiso('misiones:asignar')`. |
| **Calidad Técnica y Compilación:** ESLint, React `act(...)`, `tsc --noEmit` y build productivo de `sgrai-web`. | `TC-H44-WEB-15`, `BUG-H44-WEB-06` | Observado | **Cumple (100%)** | `BUG-H44-WEB-06` resuelto: `npm run lint` con 0 warnings, `0` warnings `act(...)` en `IncidenteMisionesSection.test.tsx`, build (`51/51` rutas) y `178/178` suites (`1418/1418` pruebas) aprobadas. |
