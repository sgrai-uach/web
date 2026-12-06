# Plan y Reporte de Pruebas QA — HU-44: Gestión y Visualización de Solicitudes de Apoyo Adicional en Terreno (Frontend / Web)

**Proyecto:** SGRAI — Sistema de Gestión de Recursos para Atención de Incidentes (DGRD Municipalidad de Valdivia)  
**Repositorio:** `sgrai-web`  
**Rama Evaluada:** `feature/h44-solicitar-apoyo-adicional-terreno`  
**Desarrollador Asignado:** Cristóbal Veas (`@zetastormy`)  
**Historia de Usuario:** HU-44 — *Como Delegado de cuadrilla Quiero indicar en el reporte de terreno si se requiere apoyo adicional de recursos materiales o humanos, especificando las necesidades Para alertar de inmediato a la central logística y de operaciones para que gestionen refuerzos sin interrumpir la faena en curso.*  
**Estado de Certificación QA:** `OBSERVADO — PENDIENTE DE CORRECCIONES (6 DEFECTOS ABIERTOS, 15/21 CASOS APROBADOS)`  
**Fecha de Ejecución Inicial:** `06/12/2026 01:21`  
**Fecha de Re-Test:** `(Pendiente)`

---

## 1. Resumen Ejecutivo de Auditoría Técnica

La presente auditoría técnica de aseguramiento de calidad evalúa la implementación de la historia de usuario **HU-44** en la plataforma web institucional (`sgrai-web`, rol **Centro de Mando — Encargado de Operaciones**, en coordinación contractual con `sgrai-api` y el portal móvil `sgrai-pwa`). El alcance en `sgrai-web` comprende la recepción en tiempo real de solicitudes de apoyo adicional mediante WebSockets (`mision:apoyo_solicitado` e `incidente:actualizado`), el despliegue visual prioritario y escalonado en el **Tablero Kanban**, **Drawer de Detalle de Incidente** y **Detalle de Misión**, el reordenamiento por criticidad en columna `EN_ATENCION`, la trazabilidad cronológica en bitácora y el flujo de despacho multi-cuadrilla con incorporación de recursos adicionales de inventario.

Durante la auditoría inicial (`06/12/2026 01:21`), sobre un total de **21 casos evaluados**, se aprobaron **15 casos funcionales, de contrato OpenAPI, tiempo real y compilación** y se identificaron **6 defectos reales** (`BUG-H44-WEB-01` a `BUG-H44-WEB-06`: **2 Altos**, **3 Medios** y **1 Bajo**) que impiden certificar la historia hasta su subsanación:

1. **`BUG-H44-WEB-01` (Alta):** En `IncidenteMisionesSection.tsx`, los reportes de tipo `SOLICITUD_APOYO` son clasificados por descarte como `"Reporte #1 — Evaluación Inicial"`, omiten los chips y el detalle `detalleApoyoRequerido` y despliegan `"Núcleo familiar: 0 pers."`.
2. **`BUG-H44-WEB-02` (Alta):** En `estadoUtils.ts`, `obtenerPesoOrdenReporte` asigna peso `0` a `SOLICITUD_APOYO`, por debajo de `VERIFICACION_CIERRE` (peso `1`), desplazando una solicitud de refuerzo reciente detrás de evaluaciones previas de patrulla en `IncidenteUltimoReporteSection` y `MisionReportesSection`; además, ambas vistas exhiben `"Personas afectadas: 0"` para reportes `SOLICITUD_APOYO`.
3. **`BUG-H44-WEB-03` (Media):** En `MisionDetalleModal.tsx`, `handleIncidenteActualizado` no extrae `requiereCuadrillaAdicional` ni `detalleApoyoRequerido` al incorporar el reporte entrante, y la recarga por `mision:apoyo_solicitado` carece de guarda de desmontaje.
4. **`BUG-H44-WEB-04` (Media):** En `ModalAsignarCuadrilla.tsx` y `misionesService.ts`, el selector de recursos adicionales carece de restricción entera (`step={1}` / `Math.trunc`), permitiendo enviar decimales rechazados con HTTP 400 por `sgrai-api`; falta bloqueo síncrono (`useRef`) anti doble-despacho, se silencian errores de `GET /api/recursos` y `despacharCuadrilla` descarta `errors[]` de la API.
5. **`BUG-H44-WEB-05` (Media):** `IncidenteDetalleDrawer.tsx` registra dos listeners duplicados sobre `incidente:actualizado`, carece de cancelación ante cambios rápidos de `incidenteId`, presenta inconsistencia RBAC (`!auth` / `rolCodigo`), usa un `<span>` fuera del estándar `<Chip>`, y `KanbanBoard.tsx` no limpia localmente `alertasApoyoActivas` tras despachar refuerzos desde el Drawer.
6. **`BUG-H44-WEB-06` (Baja):** `IncidenteMisionesSection.tsx` mantiene 5 advertencias ESLint por código muerto, consulta estados crudos `m.estado` en lugar de `misionesConEstado` y genera advertencias React `act(...)` en `stderr` en las 21 pruebas de `IncidenteMisionesSection.test.tsx`.

| Métrica de Calidad | Auditoría Inicial (`06/12/2026 01:21`) | Estado |
| :--- | :--- | :--- |
| **Total de Casos Evaluados** | 21 (`6` Defectos + `15` Casos Aprobados) | **21 Evaluados** |
| **Casos Aprobados** | 15 / 21 (`71.4%`) | **En Curso** |
| **Defectos Abiertos (`ABIERTO`)** | 6 (`2` Altos, `3` Medios, `1` Bajo) | **Requiere Corrección** |
| **Pruebas Focalizadas Vitest (11 suites)** | 210 / 210 tests passing (21 warnings `act(...)` en `stderr`) | **Observado** |
| **Suite Global Vitest (`npx vitest run`)** | 138 / 138 archivos, 1046 / 1046 tests passing | **Cumple** |
| **Análisis Estático (`npm run lint`)** | 0 errores, 5 warnings (`IncidenteMisionesSection.tsx`) | **Observado** |
| **Compilación (`npm run build`) y Tipos (`tsc --noEmit`)** | Exit code 0 tras limpieza de caché `.next` (49/49 rutas) | **Cumple** |
| **Alineación OpenAPI (`api-generated.d.ts`)** | `0` diferencias contra `http://localhost:3001/openapi.json` (`v0.12.0`) | **Cumple** |

---

## 2. Registro Técnico de Defectos Detectados

### 2.1. `BUG-H44-WEB-01` (Severidad: Alta — `ABIERTO`) — Clasificación y renderizado incorrecto de reportes `SOLICITUD_APOYO` en `IncidenteMisionesSection.tsx`
- **Estado:** `ABIERTO`
- **Archivos afectados:** `src/components/mando/drawer/IncidenteMisionesSection.tsx` (líneas 688–707, 819–914 y 972–999)
- **Pasos para reproducir:**
  1. Abrir `IncidenteDetalleDrawer` sobre un incidente en atención cuya misión `ATENCION_CUADRILLA` tenga un reporte con `tipoReporte: 'SOLICITUD_APOYO'`, `requiereApoyoAdicional: true`, `detalleApoyoRequerido: 'Se solicita motoniveladora y cuadrilla adicional de despeje'`, `personasAfectadas: 0` y `etiquetaReporte: 'Solicitud de Apoyo Adicional en Terreno'`.
  2. Inspeccionar la subtarjeta *Último Reporte Realizado* dentro de la sección de misiones.
- **Comportamiento actual:** Las banderas `esCierreCuadrilla` y `esCierre` evalúan ambas en `false` (líneas 689–690), por lo que el encabezado muestra literalmente `"Último Reporte Realizado: Reporte #1 — Evaluación Inicial"` (línea 707), se omiten los chips `"Apoyo Solicitado"` / `"Cuadrilla adicional solicitada"` y el texto de `detalleApoyoRequerido`, y el bloque de la línea 972 despliega `"Núcleo familiar: 0 pers."` (línea 990).
- **Comportamiento esperado:** Identificar `esSolicitudApoyo = esSolicitudApoyoCuadrilla(ultimoReporte)`, mostrar la etiqueta real `"Solicitud de Apoyo Adicional en Terreno"` (respetando `ultimoReporte.etiquetaReporte`), renderizar los `<Chip>` de apoyo y el bloque destacado con `detalleApoyoRequerido`, y suprimir la cifra demográfica `"Núcleo familiar: 0 pers."`.
- **Sugerencia técnica:** Incorporar `esSolicitudApoyoCuadrilla` en `IncidenteMisionesSection.tsx`, priorizar `if (esSolicitudApoyo)` antes de la rama de evaluación inicial en el cálculo de `etiquetaUltimo`, renderizar los `<Chip>` y el bloque de detalle de apoyo, y condicionar el resumen demográfico con `{!esCierreCuadrilla && !esSolicitudApoyo && (...)}`.

---

### 2.2. `BUG-H44-WEB-02` (Severidad: Alta — `ABIERTO`) — Peso inferior de `SOLICITUD_APOYO` en `obtenerPesoOrdenReporte` y exposición de `"Personas Afectadas: 0"` en reportes de apoyo
- **Estado:** `ABIERTO`
- **Archivos afectados:**
  - `src/lib/utils/estadoUtils.ts` (líneas 548–564)
  - `src/components/mando/drawer/IncidenteUltimoReporteSection.tsx` (líneas 54–63 y 358–370)
  - `src/components/mando/mision/MisionReportesSection.tsx` (líneas 390–399, 818–823 y 1650–1657)
- **Pasos para reproducir:**
  1. Evaluar un incidente que cuente con un informe previo de patrulla (`tipoReporte: 'VERIFICACION_CIERRE'`) y una solicitud posterior emitida por cuadrilla (`tipoReporte: 'SOLICITUD_APOYO'`, `personasAfectadas: 0`).
  2. Ejecutar `obtenerPesoOrdenReporte` o renderizar `IncidenteUltimoReporteSection` sin el campo precalculado `detalle.ultimoReporte` (modo fallback), y abrir la pestaña de reportes en `MisionDetalleModal`.
- **Comportamiento actual:** `obtenerPesoOrdenReporte` retorna `2` para `REPORTE_CUADRILLA`, `1` para `VERIFICACION_CIERRE` y `0` para cualquier otro tipo, incluido `SOLICITUD_APOYO`. El ordenamiento descendente por peso ubica `VERIFICACION_CIERRE` (peso `1`) por encima de `SOLICITUD_APOYO` (peso `0`) independientemente de `creadoEn`. Asimismo, en `IncidenteUltimoReporteSection.tsx` (línea 358) y `MisionReportesSection.tsx` (línea 1650), se imprime `"Personas afectadas: 0 personas"` / `"Personas Afectadas: 0"`, y en `MisionReportesSection.tsx` (línea 818) no se muestra etiqueta de tipo si `versionReporte` es nulo.
- **Comportamiento esperado:** Asignar a `SOLICITUD_APOYO` un peso superior a `VERIFICACION_CIERRE` (o equivalente al flujo operativo de cuadrilla, ej. `REPORTE_CUADRILLA = 3 > SOLICITUD_APOYO = 2 > VERIFICACION_CIERRE = 1 > Evaluación = 0`), mostrar chip de tipo `"Solicitud de Apoyo Adicional en Terreno"` en `MisionReportesSection`, y ocultar el conteo de personas afectadas cuando el reporte sea exclusivamente de solicitud de apoyo.
- **Sugerencia técnica:** Actualizar `obtenerPesoOrdenReporte` en `estadoUtils.ts` contemplando `esSolicitudApoyoCuadrilla(reporte)` y omitir la fila demográfica de personas en `IncidenteUltimoReporteSection.tsx` y `MisionReportesSection.tsx` cuando `esSolicitudApoyo` sea verdadero.

---

### 2.3. `BUG-H44-WEB-03` (Severidad: Media — `ABIERTO`) — Omisión de `requiereCuadrillaAdicional` y `detalleApoyoRequerido` al sintetizar reporte vía `incidente:actualizado` en `MisionDetalleModal.tsx`
- **Estado:** `ABIERTO`
- **Archivos afectados:** `src/components/mando/mision/MisionDetalleModal.tsx` (líneas 310–375 y 586–591)
- **Pasos para reproducir:**
  1. Abrir `MisionDetalleModal` sobre la misión activa de una cuadrilla.
  2. Emitir un evento WebSocket `incidente:actualizado` con `datos.reporteTerreno` de tipo `SOLICITUD_APOYO` que incluya `requiereApoyoAdicional: true`, `requiereCuadrillaAdicional: true` y `detalleApoyoRequerido: 'Se solicita motoniveladora adicional'`.
  3. Cerrar el modal inmediatamente mientras una recarga por `mision:apoyo_solicitado` sigue pendiente.
- **Comportamiento actual:** Al construir `nuevoReporte` (líneas 336–345), `handleIncidenteActualizado` extrae `requiereApoyoAdicional`, pero omite `requiereCuadrillaAdicional` y `detalleApoyoRequerido`, provocando un estado transitorio sin chip `"Cuadrilla adicional solicitada"` y mostrando el texto genérico fallback hasta que responda otra recarga HTTP. Adicionalmente, `handleMisionApoyoSolicitado` (líneas 586–590) invoca `setMision(res.datos)` sin verificar si el componente sigue montado o en el mismo `misionId`.
- **Comportamiento esperado:** Mapear explícitamente `requiereCuadrillaAdicional`, `detalleApoyoRequerido` y `etiquetaReporte` dentro de `nuevoReporte`, y proteger todas las resoluciones de `obtenerDetalleMision` en efectos WebSocket con bandera `activo` / verificación de `misionId` vigente.
- **Sugerencia técnica:** Agregar las propiedades faltantes en el mapeo de `repRaw` (soportando camelCase y snake_case) y declarar `let activo = true;` con limpieza en el retorno del `useEffect` (línea 598) antes de invocar `setMision`.

---

### 2.4. `BUG-H44-WEB-04` (Severidad: Media — `ABIERTO`) — Validación de enteros en `recursosAdicionales`, ausencia de bloqueo síncrono anti doble-despacho y manejo de errores en `ModalAsignarCuadrilla.tsx` / `misionesService.ts`
- **Estado:** `ABIERTO`
- **Archivos afectados:**
  - `src/components/mando/ModalAsignarCuadrilla.tsx` (líneas 176–186, 312–392 y 617–665)
  - `src/services/misionesService.ts` (líneas 293–344)
- **Pasos para reproducir:**
  1. En `ModalAsignarCuadrilla`, seleccionar un recurso no individual e introducir una cantidad decimal (ej. `1.5`) en `#input-cantidad-recurso-adicional` y enviar el despacho hacia `POST /api/misiones`.
  2. Hacer doble clic consecutivo en `Confirmar y Despachar` antes de completarse el primer ciclo de renderizado.
  3. Simular error HTTP `403`/`500` o caída de red en `GET /api/recursos?pagina=1&limite=100`.
- **Comportamiento actual:**
  - Ni los campos `<Input type="number">` (líneas 617 y 654) definen `step={1}` ni `handleAgregarRecurso` / `handleActualizarCantidadRecurso` (líneas 312–340) fuerzan enteros (`Math.trunc` / `Number.isInteger`); al enviar `1.5` hacia la API live (`POST /api/misiones`), el backend rechaza con `HTTP 400 Bad Request` (`"La cantidad del recurso adicional debe ser un número entero."`). Tampoco existen validaciones preventivas de longitud para `titulo` (`3..150`), `descripcion` (`<= 1000`) ni tope máximo de `50` recursos establecido en `AsignarCuadrillaMisionInputSchema`.
  - `handleSubmit` (líneas 346–392) carece de bloqueo síncrono mediante `useRef`, permitiendo disparos concurrentes antes de que `setEnviando(true)` surta efecto.
  - `cargaRecursos` (líneas 182–186) captura cualquier fallo silenciosamente y renderiza `"-- Sin recursos elegibles disponibles en inventario --"`.
  - `misionesService.despacharCuadrilla` (líneas 293–344) usa `fetch` directo con fallback erróneo `http://localhost:4001` e ignora el arreglo `data?.errors` en respuestas 400.
- **Comportamiento esperado:** Restringir cantidades a enteros >= 1 y máximo 50 recursos, agregar bloqueo síncrono `submittingRef`, informar error recuperable si falla la carga de inventario, validar longitudes de texto según OpenAPI y parsear `data.errors[]` en `misionesService.despacharCuadrilla`.
- **Sugerencia técnica:** Añadir `step={1}` y `Math.trunc` en cantidades, `useRef(false)` en `handleSubmit`, estado `errorCargaRecursos` con mensaje en UI, y concatenación de `data.errors` en `misionesService.ts` migrando al uso consistente de `apiClient`.

---

### 2.5. `BUG-H44-WEB-05` (Severidad: Media — `ABIERTO`) — Suscripción duplicada a `incidente:actualizado`, riesgo de race condition, bypass RBAC en `IncidenteDetalleDrawer.tsx` y limpieza local de alerta en `KanbanBoard.tsx`
- **Estado:** `ABIERTO`
- **Archivos afectados:**
  - `src/components/mando/IncidenteDetalleDrawer.tsx` (líneas 105–174, 300–312, 787–805 y 1102–1121)
  - `src/components/mando/KanbanBoard.tsx` (líneas 1041–1117 y 1164–1171)
- **Pasos para reproducir:**
  1. Abrir `IncidenteDetalleDrawer` y emitir un evento WebSocket `incidente:actualizado`.
  2. Alternar rápidamente `incidenteId` entre dos incidentes mientras la petición previa de `obtenerDetalleIncidente` está en vuelo.
  3. Despachar cuadrilla de apoyo desde el Drawer abierto vía `banner-alertas-apoyo-kanban` cuando el evento WS de confirmación se retrasa.
  4. Evaluar un perfil con `rolCodigo: 'ENCARGADO'` al cual se revocó `misiones:asignar`.
- **Comportamiento actual:**
  - `IncidenteDetalleDrawer.tsx` registra dos manejadores separados para `'incidente:actualizado'` en las líneas 787 (`handleActualizadoSocket`) y 792 (`handleIncidenteActualizado`), ejecutando doble procesamiento y una recarga HTTP redundante `cargarDetalle(true)` en cada actualización.
  - `cargarDetalle` (líneas 112–174) no invalida respuestas de peticiones previas tras un cambio de `incidenteId` o desmontaje.
  - `tienePermisoAsignar` (líneas 105–110) evalúa `true` cuando `!auth` o mediante `rolCodigo === 'ENCARGADO'`, permitiendo bypass de revocación de permisos, mientras que a los subcomponentes (líneas 880 y 1260) se les pasa `puedeAsignar`; además, el indicador `"Verificación Completada"` (línea 1103) utiliza un `<span>` inline en lugar de `<Chip>`.
  - `handleDespachoExitoso` (línea 311) llama `onIncidenteActualizado?.()` sin argumentos; `KanbanBoard.tsx` (línea 1164) no remueve preventivamente de `alertasApoyoActivas` la alerta del incidente atendido hasta recibir evento de socket.
- **Comportamiento esperado:** Consolidar el listener único de `'incidente:actualizado'`, incorporar control de petición vigente (`requestIdRef` / `AbortController`), aplicar RBAC estricto sin fallback `!auth` ni bypass por `rolCodigo`, reemplazar el `<span>` inline por `<Chip variant="success" size="sm">`, y pasar `resultado.incidente.id` en `onIncidenteActualizado` para depurar `alertasApoyoActivas`.
- **Sugerencia técnica:** Fusionar ambos callbacks de `incidente:actualizado`, guardar el `incidenteId` esperado antes de aplicar `setDetalle`, usar `tienePermiso('misiones:asignar')` de forma homogénea, utilizar `<Chip>` y limpiar `alertasApoyoActivas` en `KanbanBoard` al confirmarse despacho.

---

### 2.6. `BUG-H44-WEB-06` (Severidad: Baja — `ABIERTO`) — Advertencias ESLint por código muerto, lectura de estado crudo en `IncidenteMisionesSection.tsx` y warnings React `act(...)` en pruebas unitarias
- **Estado:** `ABIERTO`
- **Archivos afectados:**
  - `src/components/mando/drawer/IncidenteMisionesSection.tsx` (líneas 81, 128, 140, 150, 204–225, 236 y 242–269)
  - `src/components/mando/__tests__/IncidenteMisionesSection.test.tsx` (21 de 21 pruebas)
- **Pasos para reproducir:** Ejecutar `npm run lint` y `npx vitest run src/components/mando/__tests__/IncidenteMisionesSection.test.tsx`.
- **Comportamiento actual:**
  - `npm run lint` reporta `5 warnings` en `IncidenteMisionesSection.tsx` (`traducirEstadoMision`, `traducirTipoMision`, `traducirPrioridad`, `traducirEstadoEquipo`, `misionesVigentes` declaradas sin uso).
  - `tieneCuadrillaActiva` (línea 242), `tieneRechazoCuadrillaPendiente` (línea 248) y `misionesActivas` (línea 257) inspeccionan `misiones` (`m.estado`) en vez de `misionesConEstado` (`m.estadoActual`), pudiendo desfasarse frente a eventos en tiempo real de `trazabilidadStore`.
  - El uso de `queueMicrotask(() => setEstadosTiempoReal(...))` en la línea 206 dispara actualizaciones fuera del ciclo sincrónico de testing, provocando mensajes `An update to IncidenteMisionesSection inside a test was not wrapped in act(...)` en las 21 pruebas de `IncidenteMisionesSection.test.tsx`.
- **Comportamiento esperado:** Análisis estático limpio con `0 errors, 0 warnings` en `npm run lint`, uso consistente de `misionesConEstado` en cálculos de cuadrilla activa y ordenamiento, `0` advertencias `act(...)` en `stderr`, y casos unitarios específicos para `SOLICITUD_APOYO` en `IncidenteMisionesSection.test.tsx`.
- **Sugerencia técnica:** Eliminar los 5 símbolos sin uso, operar sobre `misionesConEstado` (`m.estadoActual`), evitar mutación diferida redundante en efecto inicial cuando ya se dispone del snapshot síncrono o sincronizar los tests con `await waitFor`, y agregar pruebas de regresión para `BUG-H44-WEB-01`.

---

## 3. Matriz Consolidada de Casos de Prueba (13 Columnas)

| ID Caso | Título del Caso de Prueba | Tipo de Prueba | Nivel | Prioridad | Precondición | Datos de Prueba (Payload / Headers / Query) | Resultado Esperado | Resultado Obtenido | Estado | Fecha / Hora Ejecución | Fecha / Hora Re-Test | Solución / Commit |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **BUG-H44-WEB-01** | Clasificación y despliegue de `SOLICITUD_APOYO` en `IncidenteMisionesSection.tsx` sin etiqueta inicial errónea ni `Núcleo familiar: 0 pers.` | Funcional / UI | Componente | Alta | Drawer abierto con misión `ATENCION_CUADRILLA` cuyo reporte más reciente es `tipoReporte: 'SOLICITUD_APOYO'`. | Prop `reportesEvaluacionTerreno=[{ tipoReporte: 'SOLICITUD_APOYO', requiereApoyoAdicional: true, detalleApoyoRequerido: 'Se solicita motoniveladora', personasAfectadas: 0 }]` | Mostrar etiqueta `"Solicitud de Apoyo Adicional en Terreno"`, chip `"Apoyo Solicitado"`, texto de requerimiento y ocultar `"Núcleo familiar: 0 pers."`. | Renderiza `"Reporte #1 — Evaluación Inicial"`, omite badges/detalle de apoyo y muestra `"Núcleo familiar: 0 pers."`. | ABIERTO | 06/12/2026 01:21 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **BUG-H44-WEB-02** | Jerarquía de `SOLICITUD_APOYO` en `obtenerPesoOrdenReporte` y supresión de `"Personas Afectadas: 0"` en reportes de apoyo | Lógica / UI | Utilidad / Componente | Alta | Incidente o misión con reporte `VERIFICACION_CIERRE` previo y reporte posterior `SOLICITUD_APOYO` (`personasAfectadas: 0`). | Llamado a `obtenerPesoOrdenReporte(rep)` y render de `IncidenteUltimoReporteSection` / `MisionReportesSection` | `SOLICITUD_APOYO` debe superar a `VERIFICACION_CIERRE` en prioridad de visualización y no exhibir `"Personas afectadas: 0"`. | `obtenerPesoOrdenReporte` retorna `0` (< `1` de `VERIFICACION_CIERRE`) y ambas secciones imprimen `0` personas afectadas. | ABIERTO | 06/12/2026 01:21 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **BUG-H44-WEB-03** | Mapeo completo de `requiereCuadrillaAdicional` / `detalleApoyoRequerido` vía `incidente:actualizado` y guarda de desmontaje en `MisionDetalleModal.tsx` | Tiempo Real / Resiliencia | Componente | Media | `MisionDetalleModal` abierto recibiendo `incidente:actualizado` con `reporteTerreno` `SOLICITUD_APOYO` o desmontado durante fetch async. | Socket `incidente:actualizado` con `{ requiereApoyoAdicional: true, requiereCuadrillaAdicional: true, detalleApoyoRequerido: '...' }` | `nuevoReporte` debe conservar `requiereCuadrillaAdicional` y `detalleApoyoRequerido`; recarga async debe verificar montaje activo. | `handleIncidenteActualizado` omite ambos campos al construir `nuevoReporte` y `handleMisionApoyoSolicitado` llama `setMision` sin guarda `isMounted`. | ABIERTO | 06/12/2026 01:21 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **BUG-H44-WEB-04** | Validación entera en `recursosAdicionales`, guardia anti doble-envío y manejo de errores en `ModalAsignarCuadrilla.tsx` y `misionesService.ts` | Validación / Concurrencia | Componente / Servicio | Media | Modal abierto seleccionando recurso a granel y fallo simulado o envío decimal hacia `POST /api/misiones`. | Input cantidad `1.5`; doble submit rápido; `GET /api/recursos` retornando `403` | Exigir enteros >= 1 (`step={1}` / `Math.trunc`), bloqueo `useRef`, aviso ante fallo en `getRecursos` y parseo de `errors[]`. | Permite decimal `1.5` (API live responde HTTP 400), falta `useRef` anti doble-submit, `.catch()` silencia fallos y servicio omite `data.errors[]`. | ABIERTO | 06/12/2026 01:21 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **BUG-H44-WEB-05** | Listener duplicado `incidente:actualizado`, control anti-race, RBAC y badge `<Chip>` en `IncidenteDetalleDrawer.tsx` y limpieza local en `KanbanBoard.tsx` | Tiempo Real / Seguridad | Componente | Media | Drawer abierto recibiendo eventos `incidente:actualizado`, cambio rápido de `incidenteId` o despacho desde banner Kanban. | Suscripciones socket en líneas 787/792, `tienePermisoAsignar`, `onIncidenteActualizado()` | Listener único, invalidación de fetch obsoleto, RBAC estricto sin bypass `rolCodigo`, uso de `<Chip>` y limpieza local de `alertasApoyoActivas`. | Doble listener ejecuta doble lógica/fetch; `cargarDetalle` sin guarda de carrera; `rolCodigo` elude RBAC; `<span>` inline; banner espera WS. | ABIERTO | 06/12/2026 01:21 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **BUG-H44-WEB-06** | Limpieza de 5 warnings ESLint, sincronización de `misionesConEstado` y eliminación de 21 warnings `act(...)` en `IncidenteMisionesSection` | Calidad de Código / Pruebas | Estático / Unitario | Baja | Ejecución de `npm run lint` y `npx vitest run` sobre `IncidenteMisionesSection`. | `src/components/mando/drawer/IncidenteMisionesSection.tsx` y `IncidenteMisionesSection.test.tsx` | 0 warnings ESLint, lectura consistente de `estadoActual` y 0 warnings `act(...)` en `stderr`. | `npm run lint` arroja 5 warnings por variables/funciones sin uso; lógica usa `m.estado` crudo y Vitest emite 21 warnings `act(...)`. | ABIERTO | 06/12/2026 01:21 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **TC-H44-WEB-01** | Sincronización de tipos OpenAPI (`src/types/api-generated.d.ts`) contra esquema live `0.12.0` de `sgrai-api` | Contrato / OpenAPI | Estático | Alta | Servidor `sgrai-api` levantado exponiendo `/openapi.json`. | `npx openapi-typescript http://localhost:3001/openapi.json` comparado con `src/types/api-generated.d.ts` | 0 diferencias entre tipos generados y contrato live (`POST /api/misiones/{id}/apoyo`, `apoyoSolicitado`, `recursosAdicionales`). | `diff -u` finaliza vacío (`exit code 0`), confirmando alineación byte a byte con versión `0.12.0`. | APROBADO | 06/12/2026 01:21 | (No aplica) | chore(types): alinear api-generated.d.ts con develop y H42 |
| **TC-H44-WEB-02** | Suscripción WebSocket a salas de mando, recepción de `mision:apoyo_solicitado` y deduplicación en `useEncargadoKanbanSocket` | Tiempo Real / WebSocket | Hook | Crítica | Hook `useEncargadoKanbanSocket` montado con socket activo y salas institucionales. | Emisión duplicada (< 4s) de `mision:apoyo_solicitado` con `reporteId: 'rep-1'` hacia `encargado` / `sala:encargados` | Unión automática a salas, invocación del callback `onMisionApoyoSolicitado` y descarte de emisiones repetidas. | Hook se une a salas requeridas, normaliza snake/camelCase y deduplica duplicados en ventana temporal. | APROBADO | 06/12/2026 01:21 | (No aplica) | feat(socket): escuchar mision:apoyo_solicitado y sincronizar kanban en tiempo real (H44) |
| **TC-H44-WEB-03** | Alerta visual prioritaria escalonada (Toast rojo/ámbar y banner `banner-alertas-apoyo-kanban`) en `KanbanBoard` ante `mision:apoyo_solicitado` | Funcional / UI Tiempo Real | Integración | Crítica | Encargado visualizando `KanbanBoard` al emitirse `mision:apoyo_solicitado`. | Payload con `requiereCuadrillaAdicional: true` y payload secundario con `requiereCuadrillaAdicional: false` | Toast `showError` (rojo) cuando pide cuadrilla adicional o `showWarning` (ámbar) cuando es apoyo general, más banner superior con botón de revisión. | `KanbanBoard` renderiza alerta escalonada, deduplica toast y despliega acceso directo `"Revisar incidente"` / `"Revisar misión"`. | APROBADO | 06/12/2026 01:21 | (No aplica) | feat(mando): mostrar badge Apoyo Solicitado, alerta prioritaria y detalle en drawer y mision (H44) |
| **TC-H44-WEB-04** | Renderizado de badge `"Apoyo Solicitado"`, chip `"Cuadrilla adicional solicitada"` y extracto `detalleApoyoRequerido` en `IncidenteCard` | Funcional / UI | Componente | Crítica | Tarjeta de incidente en estado `EN_ATENCION` renderizada en tablero Kanban. | `apoyoSolicitado: true`, `requiereCuadrillaAdicional: true/false`, `detalleApoyoRequerido: 'Se solicita motoniveladora'` | Presencia de `badge-apoyo-solicitado`, borde izquierdo rojo o ámbar, extracto literal del requerimiento y ocultamiento cuando `apoyoSolicitado: false`. | Aserciones en `IncidenteCard.test.tsx` (24/24) confirman chips, tooltips, borde semántico y visibilidad condicional. | APROBADO | 06/12/2026 01:21 | (No aplica) | feat(mando): mostrar badge Apoyo Solicitado, alerta prioritaria y detalle en drawer y mision (H44) |
| **TC-H44-WEB-05** | Reordenamiento prioritario automático de columna `EN_ATENCION` al recibir solicitud de apoyo en `useIncidentesKanban` | Lógica / Estado | Hook | Alta | Columna `EN_ATENCION` con incidentes en atención ordinaria y nueva solicitud entrante. | Eventos `mision:apoyo_solicitado` con `requiereCuadrillaAdicional: true` y `false` | Incidentes con `requiereCuadrillaAdicional` pasan al inicio, seguidos por `apoyoSolicitado` simple y finalmente incidentes regulares. | Pruebas en `useIncidentesKanban.test.ts` (24/24) verifican prioridad escalonada en el orden de tarjetas. | APROBADO | 06/12/2026 01:21 | (No aplica) | feat(socket): escuchar mision:apoyo_solicitado y sincronizar kanban en tiempo real (H44) |
| **TC-H44-WEB-06** | Exclusión de falsos positivos en `apoyoSolicitado` para informes de patrulla (`VERIFICACION_CIERRE` / `EVALUACION_PRIORIDAD`) | Integridad ICS / Lógica | Utilidad / Integración | Alta | Llegada o carga de reporte de patrulla con `requiereApoyoAdicional: true` al cerrar verificación. | `tipoReporte: 'VERIFICACION_CIERRE'` o `'EVALUACION_PRIORIDAD'` con `requiereApoyoAdicional: true` | `esSolicitudApoyoCuadrilla` retorna `false`; no se activan badges ni banners de apoyo de cuadrilla en tarjeta, Drawer ni modal. | Verificado en `estadoUtils.test.ts` (27/27) e `IncidenteDetalleDrawer.test.tsx` (0 falsos positivos). | APROBADO | 06/12/2026 01:21 | (No aplica) | fix(mando): ocultar badge Apoyo Solicitado en reportes de verificación de patrulla (HU-44) |
| **TC-H44-WEB-07** | Despliegue de `banner-apoyo-solicitado`, barra táctica destacada y recarga en vivo en `IncidenteDetalleDrawer` | Funcional / UI | Componente | Crítica | Drawer abierto sobre incidente con `apoyoSolicitado: false` o `true`. | Emisión WS `mision:apoyo_solicitado` y props con `requiereCuadrillaAdicional: true` / `false` | Exhibición inmediata de banner superior, barra táctica roja o ámbar con badge y botón habilitado `"Despachar Cuadrilla"`. | Pruebas en `IncidenteDetalleDrawer.test.tsx` (29/29) verifican transición roja a ámbar y actualización en vivo. | APROBADO | 06/12/2026 01:21 | (No aplica) | feat(mando): habilitar despacho multi-cuadrilla destacado y selector de recursos adicionales (HU-44) |
| **TC-H44-WEB-08** | Limpieza reactiva de indicadores de apoyo tras despacho (`incidente:actualizado` con `apoyoSolicitado: false`) en Kanban y Drawer | Reactividad / Estado | Integración | Alta | Incidente con solicitud de apoyo activa tras despacharse cuadrilla de refuerzo. | Evento `incidente:actualizado` con `apoyoSolicitado: false, requiereCuadrillaAdicional: false, detalleApoyoRequerido: null` | Desaparición del banner superior, badges de despacho en Drawer, badge en Kanban y alerta en `KanbanBoard`. | Validado en `IncidenteDetalleDrawer.test.tsx`, `useIncidentesKanban.test.ts` y verificación en `KanbanBoard.tsx`. | APROBADO | 06/12/2026 01:21 | (No aplica) | fix(mando): sincronizar limpieza de trazabilidad y evitar activar apoyoSolicitado en reportes de verificacion (HU-44) |
| **TC-H44-WEB-09** | Flujo multi-cuadrilla en `ModalAsignarCuadrilla` con contexto de apoyo, título `"Apoyo táctico - ..."` y envío de `recursosAdicionales` | Funcional / Despacho | Componente | Crítica | Incidente en `EN_ATENCION` con `apoyoSolicitado: true` y cuadrilla disponible seleccionable. | Envío de formulario con `cuadrillaId` y `recursosAdicionales: [{ recursoId, cantidad }]` | Preserva patrulla/cuadrillas activas sin bloquear nuevo despacho, prellena título `"Apoyo táctico - {codigo}"` y envía arreglo de recursos. | `ModalAsignarCuadrilla.test.tsx` (8/8) y `misionesService.test.ts` (13/13) validan payload exacto hacia `POST /api/misiones`. | APROBADO | 06/12/2026 01:21 | (No aplica) | feat(mando): habilitar despacho multi-cuadrilla destacado y selector de recursos adicionales (HU-44) |
| **TC-H44-WEB-10** | Protección anti-duplicidad de recursos individuales ya asignados en la dotación activa de la cuadrilla dentro de `ModalAsignarCuadrilla` | Regla de Negocio / UI | Componente | Alta | Cuadrilla elegida posee recurso individual (`esIndividual: true`) en su propiedad `recursos`. | Selección previa o cambio dinámico hacia cuadrilla que ya cuenta con ese recurso individual | El recurso individual duplicado es excluido de `recursosElegibles` y removido si ya había sido preseleccionado. | Validado en pruebas de `ModalAsignarCuadrilla.test.tsx` manteniendo intactos los recursos a granel. | APROBADO | 06/12/2026 01:21 | (No aplica) | feat(mando): habilitar despacho multi-cuadrilla destacado y selector de recursos adicionales (HU-44) |
| **TC-H44-WEB-11** | Humanización de hito `APOYO_SOLICITADO` en bitácora y renderizado de `detalleApoyoRequerido` en `MisionDetalleModal` / `MisionReportesSection` | Funcional / Trazabilidad | Componente | Alta | `MisionDetalleModal` abierto sobre misión con hito `APOYO_SOLICITADO` y reporte con apoyo solicitado. | Hito `{ hito: 'APOYO_SOLICITADO' }`, reporte `{ requiereApoyoAdicional: true, requiereCuadrillaAdicional: true, detalleApoyoRequerido: '...' }` | Bitácora muestra `"Apoyo Adicional Solicitado"` sin enum crudo; reportes muestran chips `Apoyo Solicitado`, `Cuadrilla adicional solicitada` y texto completo. | `MisionDetalleModal.test.tsx` (27/27) aprueba humanización, renderizado de bloque y recarga por `mision:apoyo_solicitado`. | APROBADO | 06/12/2026 01:21 | (No aplica) | feat(types): agregar contratos y formateadores de apoyo adicional en terreno (H44) |
| **TC-H44-WEB-12** | Despliegue prioritario de `ultimo-reporte-badge-apoyo` y detalle de apoyo en `IncidenteUltimoReporteSection.tsx` | Funcional / UI | Componente | Alta | Incidente cuyo `ultimoReporte` consolidado corresponde a una `SOLICITUD_APOYO` de cuadrilla. | `ultimoReporte` con `tipoReporte: 'SOLICITUD_APOYO'`, `requiereApoyoAdicional: true`, `detalleApoyoRequerido` | Se muestra chip `"Apoyo Solicitado"`, bloque destacado de detalle requerido y título `"Solicitud de Apoyo Adicional en Terreno"`. | Verificado en `IncidenteDetalleDrawer.test.tsx` al renderizar `ultimo-reporte-badge-apoyo`. | APROBADO | 06/12/2026 01:21 | (No aplica) | feat(mando): mostrar badge Apoyo Solicitado, alerta prioritaria y detalle en drawer y mision (H44) |
| **TC-H44-WEB-13** | Validación RBAC y de esquema HTTP live en `sgrai-api` (`401`, `403` sin `reportes:crear` / `recursos:leer`, campos `apoyoSolicitado`) | Seguridad / Contrato API | API Live | Crítica | Instancia local `sgrai-api` operando en puerto `3001` con usuarios seed `encargado@valdivia.cl` y `callcenter@valdivia.cl`. | `POST /api/misiones/{id}/apoyo` sin token y con Bearer `ENCARGADO`; `GET /api/recursos` con `CALL_CENTER`; `GET /api/incidentes` | `401` sin JWT; `403` (`reportes:crear`) para `ENCARGADO`; `403` (`recursos:leer`) para `CALL_CENTER`; `200` incluyendo campos de apoyo en incidentes. | Respuestas HTTP `401`, `403` y `200` verificadas en vivo exactamente conforme al contrato OpenAPI. | APROBADO | 06/12/2026 01:21 | (No aplica) | chore(types): alinear api-generated.d.ts con develop y H42 |
| **TC-H44-WEB-14** | Cumplimiento de guía de estilo institucional (`border-radius: 0px`, `lucide-react`, tipografía `Noto Sans` local sin `next/font/google`) | Estándar UI / Arquitectura | Estático | Alta | Inspección de CSS Modules de mando, `src/app/layout.tsx` y `src/`. | `grep -rn "next/font/google" src` y CSS `.incidenteApoyoSolicitado` / `.contextoApoyoRojoCard` | `0` imports de `next/font/google`; tarjetas, modales y badges de HU-44 usan `border-radius: 0px` e iconos `lucide-react`. | Verificación `grep` devuelve vacío; CSS de HU-44 cumple geometría plana y paleta semántica. | APROBADO | 06/12/2026 01:21 | (No aplica) | feat(mando): mostrar badge Apoyo Solicitado, alerta prioritaria y detalle en drawer y mision (H44) |
| **TC-H44-WEB-15** | Compilación productiva (`npm run build`), chequeo estricto de tipos (`tsc --noEmit`) y suite global (`npm test`) | Calidad Global / CI | Sistema Completo | Alta | Caché `.next` limpia y dependencias instaladas en `sgrai-web`. | `rm -rf .next && npm run build && npx tsc --noEmit` y `npx vitest run` | Build exitoso de todas las rutas sin errores TypeScript y 100% de suites pasando sin regresiones. | Build genera 49/49 rutas (`exit code 0`), `tsc --noEmit` exit `0` y Vitest completa `138/138` archivos (`1046/1046` pruebas). | APROBADO | 06/12/2026 01:21 | (No aplica) | test(mando): cubrir mision:apoyo_solicitado, badge kanban, drawer, bitacora y reportes (H44) |

---

## 4. Bloque TSV

````tsv
ID Caso	Título del Caso de Prueba	Tipo de Prueba	Nivel	Prioridad	Precondición	Datos de Prueba (Payload / Headers / Query)	Resultado Esperado	Resultado Obtenido	Estado	Fecha / Hora Ejecución	Fecha / Hora Re-Test	Solución / Commit
BUG-H44-WEB-01	Clasificación y despliegue de SOLICITUD_APOYO en IncidenteMisionesSection.tsx sin etiqueta inicial errónea ni Núcleo familiar: 0 pers.	Funcional / UI	Componente	Alta	Drawer abierto con misión ATENCION_CUADRILLA cuyo reporte más reciente es tipoReporte: 'SOLICITUD_APOYO'.	Prop reportesEvaluacionTerreno=[{ tipoReporte: 'SOLICITUD_APOYO', requiereApoyoAdicional: true, detalleApoyoRequerido: 'Se solicita motoniveladora', personasAfectadas: 0 }]	Mostrar etiqueta "Solicitud de Apoyo Adicional en Terreno", chip "Apoyo Solicitado", texto de requerimiento y ocultar "Núcleo familiar: 0 pers.".	Renderiza "Reporte #1 — Evaluación Inicial", omite badges/detalle de apoyo y muestra "Núcleo familiar: 0 pers.".	ABIERTO	06/12/2026 01:21	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H44-WEB-02	Jerarquía de SOLICITUD_APOYO en obtenerPesoOrdenReporte y supresión de Personas Afectadas: 0 en reportes de apoyo	Lógica / UI	Utilidad / Componente	Alta	Incidente o misión con reporte VERIFICACION_CIERRE previo y reporte posterior SOLICITUD_APOYO (personasAfectadas: 0).	Llamado a obtenerPesoOrdenReporte(rep) y render de IncidenteUltimoReporteSection / MisionReportesSection	SOLICITUD_APOYO debe superar a VERIFICACION_CIERRE en prioridad de visualización y no exhibir "Personas afectadas: 0".	obtenerPesoOrdenReporte retorna 0 (< 1 de VERIFICACION_CIERRE) y ambas secciones imprimen 0 personas afectadas.	ABIERTO	06/12/2026 01:21	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H44-WEB-03	Mapeo completo de requiereCuadrillaAdicional / detalleApoyoRequerido vía incidente:actualizado y guarda de desmontaje en MisionDetalleModal.tsx	Tiempo Real / Resiliencia	Componente	Media	MisionDetalleModal abierto recibiendo incidente:actualizado con reporteTerreno SOLICITUD_APOYO o desmontado durante fetch async.	Socket incidente:actualizado con { requiereApoyoAdicional: true, requiereCuadrillaAdicional: true, detalleApoyoRequerido: '...' }	nuevoReporte debe conservar requiereCuadrillaAdicional y detalleApoyoRequerido; recarga async debe verificar montaje activo.	handleIncidenteActualizado omite ambos campos al construir nuevoReporte y handleMisionApoyoSolicitado llama setMision sin guarda isMounted.	ABIERTO	06/12/2026 01:21	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H44-WEB-04	Validación entera en recursosAdicionales, guardia anti doble-envío y manejo de errores en ModalAsignarCuadrilla.tsx y misionesService.ts	Validación / Concurrencia	Componente / Servicio	Media	Modal abierto seleccionando recurso a granel y fallo simulado o envío decimal hacia POST /api/misiones.	Input cantidad 1.5; doble submit rápido; GET /api/recursos retornando 403	Exigir enteros >= 1 (step={1} / Math.trunc), bloqueo useRef, aviso ante fallo en getRecursos y parseo de errors[].	Permite decimal 1.5 (API live responde HTTP 400), falta useRef anti doble-submit, .catch() silencia fallos y servicio omite data.errors[].	ABIERTO	06/12/2026 01:21	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H44-WEB-05	Listener duplicado incidente:actualizado, control anti-race, RBAC y badge Chip en IncidenteDetalleDrawer.tsx y limpieza local en KanbanBoard.tsx	Tiempo Real / Seguridad	Componente	Media	Drawer abierto recibiendo eventos incidente:actualizado, cambio rápido de incidenteId o despacho desde banner Kanban.	Suscripciones socket en líneas 787/792, tienePermisoAsignar, onIncidenteActualizado()	Listener único, invalidación de fetch obsoleto, RBAC estricto sin bypass rolCodigo, uso de Chip y limpieza local de alertasApoyoActivas.	Doble listener ejecuta doble lógica/fetch; cargarDetalle sin guarda de carrera; rolCodigo elude RBAC; span inline; banner espera WS.	ABIERTO	06/12/2026 01:21	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H44-WEB-06	Limpieza de 5 warnings ESLint, sincronización de misionesConEstado y eliminación de 21 warnings act(...) en IncidenteMisionesSection	Calidad de Código / Pruebas	Estático / Unitario	Baja	Ejecución de npm run lint y npx vitest run sobre IncidenteMisionesSection.	src/components/mando/drawer/IncidenteMisionesSection.tsx y IncidenteMisionesSection.test.tsx	0 warnings ESLint, lectura consistente de estadoActual y 0 warnings act(...) en stderr.	npm run lint arroja 5 warnings por variables/funciones sin uso; lógica usa m.estado crudo y Vitest emite 21 warnings act(...).	ABIERTO	06/12/2026 01:21	(Pendiente)	Pendiente (Rechazado en Code Review)
TC-H44-WEB-01	Sincronización de tipos OpenAPI (src/types/api-generated.d.ts) contra esquema live 0.12.0 de sgrai-api	Contrato / OpenAPI	Estático	Alta	Servidor sgrai-api levantado exponiendo /openapi.json.	npx openapi-typescript http://localhost:3001/openapi.json comparado con src/types/api-generated.d.ts	0 diferencias entre tipos generados y contrato live (POST /api/misiones/{id}/apoyo, apoyoSolicitado, recursosAdicionales).	diff -u finaliza vacío (exit code 0), confirmando alineación byte a byte con versión 0.12.0.	APROBADO	06/12/2026 01:21	(No aplica)	chore(types): alinear api-generated.d.ts con develop y H42
TC-H44-WEB-02	Suscripción WebSocket a salas de mando, recepción de mision:apoyo_solicitado y deduplicación en useEncargadoKanbanSocket	Tiempo Real / WebSocket	Hook	Crítica	Hook useEncargadoKanbanSocket montado con socket activo y salas institucionales.	Emisión duplicada (< 4s) de mision:apoyo_solicitado con reporteId: 'rep-1' hacia encargado / sala:encargados	Unión automática a salas, invocación del callback onMisionApoyoSolicitado y descarte de emisiones repetidas.	Hook se une a salas requeridas, normaliza snake/camelCase y deduplica duplicados en ventana temporal.	APROBADO	06/12/2026 01:21	(No aplica)	feat(socket): escuchar mision:apoyo_solicitado y sincronizar kanban en tiempo real (H44)
TC-H44-WEB-03	Alerta visual prioritaria escalonada (Toast rojo/ámbar y banner banner-alertas-apoyo-kanban) en KanbanBoard ante mision:apoyo_solicitado	Funcional / UI Tiempo Real	Integración	Crítica	Encargado visualizando KanbanBoard al emitirse mision:apoyo_solicitado.	Payload con requiereCuadrillaAdicional: true y payload secundario con requiereCuadrillaAdicional: false	Toast showError (rojo) cuando pide cuadrilla adicional o showWarning (ámbar) cuando es apoyo general, más banner superior con botón de revisión.	KanbanBoard renderiza alerta escalonada, deduplica toast y despliega acceso directo "Revisar incidente" / "Revisar misión".	APROBADO	06/12/2026 01:21	(No aplica)	feat(mando): mostrar badge Apoyo Solicitado, alerta prioritaria y detalle en drawer y mision (H44)
TC-H44-WEB-04	Renderizado de badge "Apoyo Solicitado", chip "Cuadrilla adicional solicitada" y extracto detalleApoyoRequerido en IncidenteCard	Funcional / UI	Componente	Crítica	Tarjeta de incidente en estado EN_ATENCION renderizada en tablero Kanban.	apoyoSolicitado: true, requiereCuadrillaAdicional: true/false, detalleApoyoRequerido: 'Se solicita motoniveladora'	Presencia de badge-apoyo-solicitado, borde izquierdo rojo o ámbar, extracto literal del requerimiento y ocultamiento cuando apoyoSolicitado: false.	Aserciones en IncidenteCard.test.tsx (24/24) confirman chips, tooltips, borde semántico y visibilidad condicional.	APROBADO	06/12/2026 01:21	(No aplica)	feat(mando): mostrar badge Apoyo Solicitado, alerta prioritaria y detalle en drawer y mision (H44)
TC-H44-WEB-05	Reordenamiento prioritario automático de columna EN_ATENCION al recibir solicitud de apoyo en useIncidentesKanban	Lógica / Estado	Hook	Alta	Columna EN_ATENCION con incidentes en atención ordinaria y nueva solicitud entrante.	Eventos mision:apoyo_solicitado con requiereCuadrillaAdicional: true y false	Incidentes con requiereCuadrillaAdicional pasan al inicio, seguidos por apoyoSolicitado simple y finalmente incidentes regulares.	Pruebas en useIncidentesKanban.test.ts (24/24) verifican prioridad escalonada en el orden de tarjetas.	APROBADO	06/12/2026 01:21	(No aplica)	feat(socket): escuchar mision:apoyo_solicitado y sincronizar kanban en tiempo real (H44)
TC-H44-WEB-06	Exclusión de falsos positivos en apoyoSolicitado para informes de patrulla (VERIFICACION_CIERRE / EVALUACION_PRIORIDAD)	Integridad ICS / Lógica	Utilidad / Integración	Alta	Llegada o carga de reporte de patrulla con requiereApoyoAdicional: true al cerrar verificación.	tipoReporte: 'VERIFICACION_CIERRE' o 'EVALUACION_PRIORIDAD' con requiereApoyoAdicional: true	esSolicitudApoyoCuadrilla retorna false; no se activan badges ni banners de apoyo de cuadrilla en tarjeta, Drawer ni modal.	Verificado en estadoUtils.test.ts (27/27) e IncidenteDetalleDrawer.test.tsx (0 falsos positivos).	APROBADO	06/12/2026 01:21	(No aplica)	fix(mando): ocultar badge Apoyo Solicitado en reportes de verificación de patrulla (HU-44)
TC-H44-WEB-07	Despliegue de banner-apoyo-solicitado, barra táctica destacada y recarga en vivo en IncidenteDetalleDrawer	Funcional / UI	Componente	Crítica	Drawer abierto sobre incidente con apoyoSolicitado: false o true.	Emisión WS mision:apoyo_solicitado y props con requiereCuadrillaAdicional: true / false	Exhibición inmediata de banner superior, barra táctica roja o ámbar con badge y botón habilitado "Despachar Cuadrilla".	Pruebas en IncidenteDetalleDrawer.test.tsx (29/29) verifican transición roja a ámbar y actualización en vivo.	APROBADO	06/12/2026 01:21	(No aplica)	feat(mando): habilitar despacho multi-cuadrilla destacado y selector de recursos adicionales (HU-44)
TC-H44-WEB-08	Limpieza reactiva de indicadores de apoyo tras despacho (incidente:actualizado con apoyoSolicitado: false) en Kanban y Drawer	Reactividad / Estado	Integración	Alta	Incidente con solicitud de apoyo activa tras despacharse cuadrilla de refuerzo.	Evento incidente:actualizado con apoyoSolicitado: false, requiereCuadrillaAdicional: false, detalleApoyoRequerido: null	Desaparición del banner superior, badges de despacho en Drawer, badge en Kanban y alerta en KanbanBoard.	Validado en IncidenteDetalleDrawer.test.tsx, useIncidentesKanban.test.ts y verificación en KanbanBoard.tsx.	APROBADO	06/12/2026 01:21	(No aplica)	fix(mando): sincronizar limpieza de trazabilidad y evitar activar apoyoSolicitado en reportes de verificacion (HU-44)
TC-H44-WEB-09	Flujo multi-cuadrilla en ModalAsignarCuadrilla con contexto de apoyo, título "Apoyo táctico - ..." y envío de recursosAdicionales	Funcional / Despacho	Componente	Crítica	Incidente en EN_ATENCION con apoyoSolicitado: true y cuadrilla disponible seleccionable.	Envío de formulario con cuadrillaId y recursosAdicionales: [{ recursoId, cantidad }]	Preserva patrulla/cuadrillas activas sin bloquear nuevo despacho, prellena título "Apoyo táctico - {codigo}" y envía arreglo de recursos.	ModalAsignarCuadrilla.test.tsx (8/8) y misionesService.test.ts (13/13) validan payload exacto hacia POST /api/misiones.	APROBADO	06/12/2026 01:21	(No aplica)	feat(mando): habilitar despacho multi-cuadrilla destacado y selector de recursos adicionales (HU-44)
TC-H44-WEB-10	Protección anti-duplicidad de recursos individuales ya asignados en la dotación activa de la cuadrilla dentro de ModalAsignarCuadrilla	Regla de Negocio / UI	Componente	Alta	Cuadrilla elegida posee recurso individual (esIndividual: true) en su propiedad recursos.	Selección previa o cambio dinámico hacia cuadrilla que ya cuenta con ese recurso individual	El recurso individual duplicado es excluido de recursosElegibles y removido si ya había sido preseleccionado.	Validado en pruebas de ModalAsignarCuadrilla.test.tsx manteniendo intactos los recursos a granel.	APROBADO	06/12/2026 01:21	(No aplica)	feat(mando): habilitar despacho multi-cuadrilla destacado y selector de recursos adicionales (HU-44)
TC-H44-WEB-11	Humanización de hito APOYO_SOLICITADO en bitácora y renderizado de detalleApoyoRequerido en MisionDetalleModal / MisionReportesSection	Funcional / Trazabilidad	Componente	Alta	MisionDetalleModal abierto sobre misión con hito APOYO_SOLICITADO y reporte con apoyo solicitado.	Hito { hito: 'APOYO_SOLICITADO' }, reporte { requiereApoyoAdicional: true, requiereCuadrillaAdicional: true, detalleApoyoRequerido: '...' }	Bitácora muestra "Apoyo Adicional Solicitado" sin enum crudo; reportes muestran chips Apoyo Solicitado, Cuadrilla adicional solicitada y texto completo.	MisionDetalleModal.test.tsx (27/27) aprueba humanización, renderizado de bloque y recarga por mision:apoyo_solicitado.	APROBADO	06/12/2026 01:21	(No aplica)	feat(types): agregar contratos y formateadores de apoyo adicional en terreno (H44)
TC-H44-WEB-12	Despliegue prioritario de ultimo-reporte-badge-apoyo y detalle de apoyo en IncidenteUltimoReporteSection.tsx	Funcional / UI	Componente	Alta	Incidente cuyo ultimoReporte consolidado corresponde a una SOLICITUD_APOYO de cuadrilla.	ultimoReporte con tipoReporte: 'SOLICITUD_APOYO', requiereApoyoAdicional: true, detalleApoyoRequerido	Se muestra chip "Apoyo Solicitado", bloque destacado de detalle requerido y título "Solicitud de Apoyo Adicional en Terreno".	Verificado en IncidenteDetalleDrawer.test.tsx al renderizar ultimo-reporte-badge-apoyo.	APROBADO	06/12/2026 01:21	(No aplica)	feat(mando): mostrar badge Apoyo Solicitado, alerta prioritaria y detalle en drawer y mision (H44)
TC-H44-WEB-13	Validación RBAC y de esquema HTTP live en sgrai-api (401, 403 sin reportes:crear / recursos:leer, campos apoyoSolicitado)	Seguridad / Contrato API	API Live	Crítica	Instancia local sgrai-api operando en puerto 3001 con usuarios seed encargado@valdivia.cl y callcenter@valdivia.cl.	POST /api/misiones/{id}/apoyo sin token y con Bearer ENCARGADO; GET /api/recursos con CALL_CENTER; GET /api/incidentes	401 sin JWT; 403 (reportes:crear) para ENCARGADO; 403 (recursos:leer) para CALL_CENTER; 200 incluyendo campos de apoyo en incidentes.	Respuestas HTTP 401, 403 y 200 verificadas en vivo exactamente conforme al contrato OpenAPI.	APROBADO	06/12/2026 01:21	(No aplica)	chore(types): alinear api-generated.d.ts con develop y H42
TC-H44-WEB-14	Cumplimiento de guía de estilo institucional (border-radius: 0px, lucide-react, tipografía Noto Sans local sin next/font/google)	Estándar UI / Arquitectura	Estático	Alta	Inspección de CSS Modules de mando, src/app/layout.tsx y src/.	grep -rn "next/font/google" src y CSS .incidenteApoyoSolicitado / .contextoApoyoRojoCard	0 imports de next/font/google; tarjetas, modales y badges de HU-44 usan border-radius: 0px e iconos lucide-react.	Verificación grep devuelve vacío; CSS de HU-44 cumple geometría plana y paleta semántica.	APROBADO	06/12/2026 01:21	(No aplica)	feat(mando): mostrar badge Apoyo Solicitado, alerta prioritaria y detalle en drawer y mision (H44)
TC-H44-WEB-15	Compilación productiva (npm run build), chequeo estricto de tipos (tsc --noEmit) y suite global (npm test)	Calidad Global / CI	Sistema Completo	Alta	Caché .next limpia y dependencias instaladas en sgrai-web.	rm -rf .next && npm run build && npx tsc --noEmit y npx vitest run	Build exitoso de todas las rutas sin errores TypeScript y 100% de suites pasando sin regresiones.	Build genera 49/49 rutas (exit code 0), tsc --noEmit exit 0 y Vitest completa 138/138 archivos (1046/1046 pruebas).	APROBADO	06/12/2026 01:21	(No aplica)	test(mando): cubrir mision:apoyo_solicitado, badge kanban, drawer, bitacora y reportes (H44)
````

---

## 5. Guía de Ejecución Paso a Paso y Evidencias Replicables

### 5.1. Ejecución de Suites Automatizadas con Vitest

#### Comando 1: Ejecución focalizada de las 11 suites vinculadas a HU-44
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

**Resultado observado en consola:**
```text
 ✓ src/lib/utils/__tests__/estadoUtils.test.ts (27 tests) 42ms
 ✓ src/services/__tests__/misionesService.test.ts (13 tests) 35ms
 ✓ src/hooks/__tests__/useEncargadoKanbanSocket.test.ts (26 tests) 230ms
 ✓ src/hooks/__tests__/useIncidentesKpis.test.ts (9 tests) 549ms
 ✓ src/components/mando/__tests__/IncidenteCard.test.tsx (24 tests) 682ms
 ✓ src/components/mando/__tests__/KanbanBoard.h40.test.tsx (2 tests) 999ms
 ✓ src/components/mando/__tests__/IncidenteMisionesSection.test.tsx (21 tests) 1093ms
 ✓ src/components/mando/__tests__/ModalAsignarCuadrilla.test.tsx (8 tests) 1238ms
 ✓ src/hooks/__tests__/useIncidentesKanban.test.ts (24 tests) 1376ms
 ✓ src/components/mando/mision/__tests__/MisionDetalleModal.test.tsx (27 tests) 2209ms
 ✓ src/components/mando/__tests__/IncidenteDetalleDrawer.test.tsx (29 tests) 2907ms

 Test Files  11 passed (11)
      Tests  210 passed (210)
   Duration  6.35s
```

*Observación en `stderr` (`BUG-H44-WEB-06`):* Las 21 pruebas de `src/components/mando/__tests__/IncidenteMisionesSection.test.tsx` arrojaron advertencias `An update to IncidenteMisionesSection inside a test was not wrapped in act(...)`.

#### Comando 2: Ejecución de casos específicos de HU-44 por filtro `-t`
```bash
npm test -- -t "HU-44"
```

**Resultado observado en consola:**
```text
 Test Files  6 passed | 132 skipped (138)
      Tests  12 passed | 1034 skipped (1046)
   Duration  28.22s
```

#### Comando 3: Ejecución de la suite global de regresión del repositorio
```bash
npx vitest run --reporter=default
```

**Resultado observado en consola:**
```text
 Test Files  138 passed (138)
      Tests  1046 passed (1046)
   Start at  01:21:11
   Duration  32.18s
```

---

### 5.2. Verificación Estática (ESLint), Tipografía, Build de Producción y TypeScript

#### Comando 4: Análisis estático sobre módulos de Centro de Mando (`npm run lint`)
```bash
npm run lint
```

**Resultado observado en consola:**
```text
/home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/components/mando/drawer/IncidenteMisionesSection.tsx
   81:10  warning  'traducirEstadoMision' is defined but never used       @typescript-eslint/no-unused-vars
  128:10  warning  'traducirTipoMision' is defined but never used         @typescript-eslint/no-unused-vars
  140:10  warning  'traducirPrioridad' is defined but never used          @typescript-eslint/no-unused-vars
  150:10  warning  'traducirEstadoEquipo' is defined but never used       @typescript-eslint/no-unused-vars
  236:9   warning  'misionesVigentes' is assigned a value but never used  @typescript-eslint/no-unused-vars

✖ 5 problems (0 errors, 5 warnings)
```

#### Comando 5: Verificación de ausencia de `next/font/google`
```bash
grep -rn "next/font/google" src || echo "NO GOOGLE FONTS OK"
```

**Resultado observado:** `NO GOOGLE FONTS OK`.

#### Comando 6: Construcción limpia de Next.js y chequeo de tipos TypeScript
```bash
rm -rf .next && npm run build && npx tsc --noEmit
```

**Resultado observado en consola:**
```text
▲ Next.js 16.3.4 (webpack)
✓ Compiled successfully in 17.9s
✓ Finished TypeScript in 9.2s
✓ Generating static pages using 15 workers (49/49) in 1023ms
Exit code: 0
```

#### Comando 7: Verificación de sincronización de contrato OpenAPI live
```bash
OUT_FILE=$(mktemp)
npx openapi-typescript http://localhost:3001/openapi.json -o "$OUT_FILE"
diff -u src/types/api-generated.d.ts "$OUT_FILE"
rm -f "$OUT_FILE"
```

**Resultado observado:** `exit code 0` sin diferencias respecto del esquema OpenAPI `0.12.0`.

---

### 5.3. Verificación Live HTTP / cURL contra Contrato `sgrai-api` (`http://localhost:3001`)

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

#### Escenario C: Validación de esquema en despacho con `cantidad` decimal (Evidencia `BUG-H44-WEB-04`)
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

**Respuesta real obtenida (`400 Bad Request`):**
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

| Criterio de Aceptación (CA) / Alcance en `sgrai-web` | Casos de Prueba Asociados | Estado Inicial | Observación Técnica de QA |
| :--- | :--- | :--- | :--- |
| **CA-1 / CA-2 (Contraparte Web):** Recepción y visualización obligatoria del indicador de apoyo adicional y su descripción detallada (`detalle_apoyo_requerido` >= 5 caracteres) en Centro de Mando. | `TC-H44-WEB-04`, `TC-H44-WEB-07`, `TC-H44-WEB-11`, `TC-H44-WEB-12`, `BUG-H44-WEB-01`, `BUG-H44-WEB-02`, `BUG-H44-WEB-03` | **Observado** | El flujo funciona en `IncidenteCard`, `IncidenteDetalleDrawer`, `IncidenteUltimoReporteSection` (con `ultimoReporte`) y `MisionReportesSection`; sin embargo, `IncidenteMisionesSection` clasifica `SOLICITUD_APOYO` como evaluación inicial sin mostrar el detalle, y `obtenerPesoOrdenReporte` subordena `SOLICITUD_APOYO`. |
| **CA-3 (Contraparte Web):** Persistencia hidratada en consultas posteriores (`GET /api/incidentes`, `GET /api/incidentes/{id}`, `GET /api/misiones/{id}`) reflejando `apoyoSolicitado` y `detalleApoyoRequerido`. | `TC-H44-WEB-01`, `TC-H44-WEB-09`, `TC-H44-WEB-10`, `BUG-H44-WEB-04` | **Observado** | Contratos OpenAPI y servicios alineados al `100%`; en el despacho multi-cuadrilla de `ModalAsignarCuadrilla` persisten fallas de validación entera (`cantidad`), doble-submit y silenciamiento de errores en inventario. |
| **CA-4:** Emisión y recepción prioritaria en tiempo real hacia la sala `encargado` del Centro de Mando (`mision:apoyo_solicitado` e `incidente:actualizado`). | `TC-H44-WEB-02`, `TC-H44-WEB-03`, `TC-H44-WEB-05`, `TC-H44-WEB-08`, `BUG-H44-WEB-03`, `BUG-H44-WEB-05` | **Observado** | Recepción escalonada (rojo/ámbar), deduplicación y reordenamiento Kanban aprobados; quedan pendientes la escucha duplicada en `IncidenteDetalleDrawer`, el mapeo incompleto vía `incidente:actualizado` en `MisionDetalleModal` y la limpieza local del banner en `KanbanBoard`. |
| **CA-5:** Indicador o badge destacado `"Apoyo Solicitado"` en tarjeta del tablero Kanban (y diferenciación visual de cuadrilla adicional), excluyendo informes de patrulla. | `TC-H44-WEB-04`, `TC-H44-WEB-06`, `TC-H44-WEB-14` | **Cumple** | Tarjetas Kanban exhiben badge `"Apoyo Solicitado"`, chip adicional cuando corresponde, extracto de requerimiento y filtran reportes de verificación/prioridad de patrulla sin falsos positivos. |
| **CA-6:** Protección RBAC (`reportes:crear` en API para emitir solicitud; `misiones:asignar` y `recursos:leer` en Centro de Mando web). | `TC-H44-WEB-13`, `BUG-H44-WEB-04`, `BUG-H44-WEB-05` | **Observado** | Validado `401` y `403` en `sgrai-api`; en `IncidenteDetalleDrawer.tsx` se mantiene fallback `!auth` / `rolCodigo` que relaja la verificación estricta de `misiones:asignar`. |
| **Calidad Técnica y Compilación:** ESLint, React `act(...)`, `tsc --noEmit` y build productivo de `sgrai-web`. | `TC-H44-WEB-15`, `BUG-H44-WEB-06` | **Observado** | Build (`49/49` rutas), `tsc --noEmit` y suite Vitest (`138/138`, `1046/1046`) aprueban; permanecen 5 warnings ESLint y 21 warnings `act(...)` en `IncidenteMisionesSection`. |
