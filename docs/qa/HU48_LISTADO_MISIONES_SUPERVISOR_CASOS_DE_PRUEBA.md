# Informe Técnico de Auditoría QA y Casos de Prueba — HU-48: Listado de Misiones Tácticas para Supervisor (Solo Lectura)

**Proyecto:** SGRAI — Sistema de Gestión de Recursos para Atención de Incidentes (Dirección de Gestión de Riesgos de Desastres, Municipalidad de Valdivia)  
**Repositorio:** `sgrai-web`  
**Rama Evaluada:** `feature/h48-listado-misiones-supervisor`  
**Rama Destino:** `develop` (Issue #64)  
**Desarrollador Asignado:** Cristóbal Veas (`zetastormy`)  
**Historia de Usuario:** HU-48 — *Como Supervisor Quiero consultar el listado completo de misiones tácticas desplegadas en la comuna en una vista de solo lectura Para supervisar el despliegue operativo de patrullas y cuadrillas, su estado de ejecución y el cumplimiento de las atenciones sin intervenir en el mando táctico.*  
**Estado de Certificación QA:** `CAMBIOS SOLICITADOS (CHANGES REQUESTED) — 5 DEFECTOS ABIERTOS (2 ALTOS, 3 MEDIOS) | 14 CASOS APROBADOS`  
**Fecha de Ejecución Inicial:** `07/12/2026 23:16`  
**Fecha de Re-Test:** `(Pendiente)`

---

## 1. Resumen Ejecutivo de Auditoría Técnica

La presente auditoría técnica de aseguramiento de calidad evalúa la implementación de la historia de usuario **HU-48** sobre la rama `feature/h48-listado-misiones-supervisor` del cliente web institucional (`sgrai-web`), en contraste con los Criterios de Aceptación (CA-1 a CA-7), las reglas del Sistema de Comando de Incidentes (ICS), la guía visual institucional (`GEMINI.md`) y el contrato OpenAPI expuesto por `sgrai-api` (`v0.13.0`).

El alcance auditado comprende:
- Ruta protegida `/gestion/supervisor/misiones` ([`src/app/(gestion)/gestion/supervisor/misiones/page.tsx`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/app/(gestion)/gestion/supervisor/misiones/page.tsx)), integración con el menú lateral [`src/components/layout/navItems.ts`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/components/layout/navItems.ts), grilla de portal [`src/components/gestion/GestionModulosGrid.tsx`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/components/gestion/GestionModulosGrid.tsx) y descripción legible de `misiones:leer` en [`src/components/common/AccesoDenegadoState.tsx`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/components/common/AccesoDenegadoState.tsx).
- Componentes de interfaz del módulo de supervisión: [`SupervisorMisionesFiltros.tsx`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/components/supervisor/misiones/SupervisorMisionesFiltros.tsx), [`SupervisorMisionesTabla.tsx`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/components/supervisor/misiones/SupervisorMisionesTabla.tsx), [`SupervisorMisionDetalleDrawer.tsx`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/components/supervisor/misiones/SupervisorMisionDetalleDrawer.tsx) y hojas de estilo CSS Modules asociadas.
- Capa de datos y estado reactivo: [`src/hooks/useMisiones.ts`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/hooks/useMisiones.ts), [`src/services/misionesService.ts`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/services/misionesService.ts) y contrato regenerado en [`src/types/api-generated.d.ts`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/types/api-generated.d.ts).
- Cobertura de pruebas automatizadas (`SupervisorMisionesPage.test.tsx`, `SupervisorMisionDetalleDrawer.test.tsx`, `AppSidebar.test.tsx`) y manual operativo en [`docs/manuals/H48-listado-misiones-supervisor.md`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/docs/manuals/H48-listado-misiones-supervisor.md).

Si bien la compilación, la paridad del contrato OpenAPI (`0` diferencias frente a `sgrai-api`), el modo estricto de solo lectura y la suite automatizada actual aprueban sin errores bloqueantes de compilación, la inspección forense de código detectó **5 defectos reales** (`2` de severidad Alta y `3` de severidad Media) que impiden aprobar el Pull Request hacia `develop` hasta su corrección y verificación en Re-Test.

| Métrica de Calidad | Auditoría Inicial (`07/12/2026 23:16`) | Re-Test | Estado Actual |
| :--- | :--- | :--- | :--- |
| **Total de Ítems en Matriz** | 19 (`5` Defectos + `14` Casos) | `(Pendiente)` | **19 Evaluados** |
| **Defectos Abiertos (`ABIERTO`)** | 5 (`0` Críticos, `2` Altos, `3` Medios, `0` Bajos) | `(Pendiente)` | **Changes Requested** |
| **Casos de Prueba Aprobados (`APROBADO`)** | 14 / 14 (`100%` de los ítems aprobados) | `(Pendiente)` | **73.7% Global (14/19)** |
| **Suites Focalizadas HU-48 (Vitest)** | 26 / 26 (`5` archivos en `2.39s`) | `(Pendiente)` | **Passing (con brechas de cobertura)** |
| **Filtro Vitest `-t "H48"` y `-t "Supervisión de Misiones"`** | `5 / 5` (`2` archivos) y `1 / 1` (`1` archivo) | `(Pendiente)` | **Passing** |
| **Suite Global Vitest (`npm test`)** | 1394 / 1394 (`179` archivos en `51.63s`) | `(Pendiente)` | **100% Passing** |
| **Suite Backend HU-48 (`sgrai-api`)** | 30 / 30 (`3` archivos en `732ms`) y `4 / 4` (`-t "H48"`) | `(Pendiente)` | **Passing** |
| **Paridad OpenAPI (`api-generated.d.ts` vs `sgrai-api v0.13.0`)** | `0` líneas de diferencia (`diff -u`) | `(Pendiente)` | **Cumple** |
| **Compilación TypeScript (`npx tsc --noEmit`)** | `0` errores | `(Pendiente)` | **Cumple** |
| **ESLint (`npm run lint`)** | `0` errores (`5` warnings previos en `develop`) | `(Pendiente)` | **Cumple** |
| **Build Producción (`npx next build --webpack`)** | `52 / 52` rutas compiladas (`10.0s` / TS `12.4s`) | `(Pendiente)` | **Cumple** |
| **Convergencia Git (`git merge-tree origin/develop HEAD`)** | `0` conflictos | `(Pendiente)` | **Cumple** |
| **Verificación de Fuentes y Emojis (`GEMINI.md`)** | `OK: sin Google Fonts` \| `TOTAL_EMOJIS: 0` | `(Pendiente)` | **Cumple** |

---

## 2. Registro Técnico de Defectos

### `BUG-H48-WEB-01` (Severidad: Alta — **ABIERTO**) — Despliegue simultáneo de falso `EmptyState` (*"No existen misiones registradas"*) ante errores HTTP/red no-403 y destello transitorio de `EmptyState` durante hidratación de sesión

- **Archivos afectados:**
  - [`src/app/(gestion)/gestion/supervisor/misiones/page.tsx`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/app/(gestion)/gestion/supervisor/misiones/page.tsx#L20-L126) (líneas 20–35, 91–126)
  - [`src/hooks/useMisiones.ts`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/hooks/useMisiones.ts#L45-L97) (líneas 45, 54–74, 83–97)
  - [`src/components/supervisor/misiones/SupervisorMisionesTabla.tsx`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/components/supervisor/misiones/SupervisorMisionesTabla.tsx#L79-L110) (líneas 79–110)
- **Descripción técnica y evidencia en código:**
  1. En `SupervisorMisionesPage.tsx` (líneas 91–115), cuando `GET /api/misiones` falla con código `500`, `400`, `401` o error de red (`error !== null && codigoError !== 403`), el componente muestra `.errorBanner` (`role="alert"`) **y al mismo tiempo** renderiza `<SupervisorMisionesTabla misiones={[]} cargando={false} ... />`. Al recibir `misiones = []` y `cargando = false`, `SupervisorMisionesTabla` renderiza `<EmptyState title="No existen misiones registradas" />` debajo del mensaje de error, induciendo al Supervisor a creer erróneamente que no hay despliegues en la comuna durante una caída del servidor. Asimismo, si una consulta previa había poblado `misiones` y un cambio posterior de filtros falla, `useMisiones.ts` (líneas 64–67) no limpia el arreglo anterior ni suprime la tabla, exhibiendo filas obsoletas bajo el banner de error del nuevo filtro.
  2. En `useMisiones.ts` (línea 45), `const [cargando, setCargando] = useState<boolean>(enabled);` inicializa en `false` porque `AuthContext` inicia con `cargando = true` (lo que hace `puedeLeerMisiones = false` en el montaje inicial de `page.tsx` línea 20). Al completarse la verificación de sesión (`cargandoAuth` pasa a `false` y `puedeLeerMisiones` a `true`), en ese primer renderizado síncrono `cargando` sigue en `false` y `misiones` en `[]` hasta que se ejecuta el `setTimeout(..., 0)` del `useEffect` (líneas 87–91), provocando un destello visual de `<EmptyState title="No existen misiones registradas" />` previo al estado de carga.
- **Pasos para reproducir:**
  1. Cargar `/gestion/supervisor/misiones` con sesión `SUPERVISOR` válida y `GET /api/misiones` respondiendo `500 Internal Server Error` (o caída de red).
  2. Observar que simultáneamente se muestran la alerta de error con botón `"Reintentar"` y el componente `EmptyState` con el texto `"No existen misiones registradas"`.
  3. En navegador real con sesión persistida en cookie, cargar `/gestion/supervisor/misiones` y observar el frame de transición cuando `AuthContext.cargando` cambia de `true` a `false`: `SupervisorMisionesTabla` evalúa `cargando === false && misiones.length === 0` antes de disparar `consultar()`.
- **Sugerencia técnica:**
  - En `SupervisorMisionesPage.tsx`, omitir el renderizado de `<SupervisorMisionesTabla>` y `<Pagination>` cuando exista `error` (mostrando un estado dedicado de error con botón `"Reintentar"`).
  - En `useMisiones.ts`, limpiar `setMisiones([])` ante fallas de consulta (o exponer `inicializando`) y sincronizar el estado de carga cuando `enabled` transiciona de `false` a `true`.

---

### `BUG-H48-WEB-02` (Severidad: Alta — **ABIERTO**) — `SupervisorMisionDetalleDrawer` muestra contexto preventivo erróneo y contradictorio en misiones `RECUPERACION` (y `PREVENCION` sin `prevencionId`), omite `recuperacion.recursos` y retiene datos residuales al reabrirse

- **Archivos afectados:**
  - [`src/components/supervisor/misiones/SupervisorMisionDetalleDrawer.tsx`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/components/supervisor/misiones/SupervisorMisionDetalleDrawer.tsx#L61-L282) (líneas 61–93, 240–282)
  - [`src/components/mando/mision/MisionContextoSection.tsx`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/components/mando/mision/MisionContextoSection.tsx#L27-L153) (líneas 27–29, 149–153)
  - [`src/app/(gestion)/gestion/supervisor/misiones/page.tsx`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/app/(gestion)/gestion/supervisor/misiones/page.tsx#L128-L132) (líneas 128–132)
- **Descripción técnica y evidencia en código:**
  1. En `SupervisorMisionDetalleDrawer.tsx` (líneas 240–244), se renderiza incondicionalmente `<MisionContextoSection incidente={mision.incidente} prevencion={mision.prevencion} descripcionMision={mision.descripcion} />`. Según el modelo ICS de `sgrai-api` (`recuperacion.repository.ts` líneas 152–167), las misiones de tipo `RECUPERACION` tienen `incidente = null`, `prevencion = null` y `recuperacion` poblado. En ese caso, `MisionContextoSection.tsx` (líneas 28 y 151) imprime el título **`"Punto Crítico Preventivo Asociado"`** y la leyenda **`"Misión operativa independiente sin incidente ni punto preventivo asociado."`**, lo cual es incorrecto para una misión de recuperación y contradice directamente la tarjeta `"Operativo de Recuperación (REC-...)"` renderizada inmediatamente debajo (líneas 246–282). El mismo comportamiento ocurre con misiones `PREVENCION` creadas sobre un evento sin punto crítico (`prevencion_id = null` permitido en `evento-prevencion.repository.ts` línea 314) o misiones `ASISTENCIA_SOCIAL`.
  2. El bloque de `mision.recuperacion` (`SupervisorMisionDetalleDrawer.tsx` líneas 246–282) muestra únicamente `codigo`, `sector`, `estado` y `reportePatrulla.resumen`, omitiendo `mision.recuperacion.recursos` (recursos e insumos asignados al operativo desde `recuperacion_recurso`) y `reportePatrulla.consumos`, `reportadoPor` y `reportadoEn` expuestos por `GET /api/misiones/{id}`. Dado que en `sgrai-api` (`mision.repository.ts` líneas 363–385) `patrulla.recursos` solo consulta `evento_prevencion_recurso`, las misiones de recuperación quedan sin desglose de recursos en el drawer.
  3. En `SupervisorMisionDetalleDrawer.tsx` (líneas 61–93), el estado `mision` no se limpia cuando `misionId` pasa a `null` ni al cambiar a otro `misionId` (y `page.tsx` línea 128 monta el drawer sin `key={misionSeleccionadaId}`), ni se reinicia `cargando = true` sincrónicamente. Al cerrar la misión A y abrir la misión B, el primer frame muestra los datos residuales de la misión A hasta que el `queueMicrotask` del `useEffect` actualiza `cargando`.
- **Pasos para reproducir:**
  1. Abrir el drawer lateral sobre una misión con `tipoMision: 'RECUPERACION'` (`incidente: null`, `prevencion: null`, `recuperacion: { codigo: 'REC-2026-001', recursos: [...] }`).
  2. Verificar que la primera sección despliega `"Punto Crítico Preventivo Asociado"` y `"Misión operativa independiente sin incidente ni punto preventivo asociado."`, sin mostrar la tabla de `recuperacion.recursos`.
  3. Cerrar el drawer y abrirlo sobre otra misión (`misionId` distinto): durante la carga inicial permanece montado el estado de la misión previa antes de `queueMicrotask`.
- **Sugerencia técnica:**
  - Pasar `key={misionSeleccionadaId ?? 'cerrado'}` al drawer en `page.tsx` (y reiniciar `mision`/`cargando` al cambiar/cerrar `misionId`).
  - Renderizar `MisionContextoSection` solo cuando aplique (`incidente`, `prevencion` o descripción general adaptada al `tipoMision`), evitando afirmar que es preventiva o independiente cuando `mision.recuperacion` o `mision.eventoPrevencionId` existen.
  - Agregar en la sección `drawer-recuperacion-section` la tabla de `mision.recuperacion.recursos` y los datos de autoría/fecha/consumos de `reportePatrulla`.

---

### `BUG-H48-WEB-03` (Severidad: Media — **ABIERTO**) — Exposición de valores crudos de enum (`incidenteTipoAfectacion` / `CAIDA_ARBOL`) en tabla y cabecera del drawer, incumplimiento del tamaño `size="md"` en chips de cabecera y estilos inline

- **Archivos afectados:**
  - [`src/components/supervisor/misiones/SupervisorMisionesTabla.tsx`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/components/supervisor/misiones/SupervisorMisionesTabla.tsx#L38-L215) (líneas 42–46, 155, 171, 191, 211)
  - [`src/components/supervisor/misiones/SupervisorMisionDetalleDrawer.tsx`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/components/supervisor/misiones/SupervisorMisionDetalleDrawer.tsx#L118-L228) (líneas 118–124, 142–153, 228)
- **Descripción técnica y evidencia en código:**
  1. `SupervisorMisionesTabla.tsx` (línea 45) asigna `subtitulo: mision.incidenteTipoAfectacion || mision.titulo` y `SupervisorMisionDetalleDrawer.tsx` (línea 123) construye `` `Verificación: ${mision.incidente.tipoAfectacion} - ${mision.incidente.codigo}` `` sin invocar `formatearTipologia()` de `src/lib/utils/estadoUtils.ts`. Cuando el campo contiene un token de enum como `'CAIDA_ARBOL'` (presente incluso en `SupervisorMisionDetalleDrawer.test.tsx` línea 41), el usuario visualiza `"CAIDA_ARBOL"` en la tabla y en el `<h2>` del drawer mientras `MisionContextoSection` (línea 72) sí muestra `"Caída de Árbol"`.
  2. En `SupervisorMisionDetalleDrawer.tsx` (líneas 142–153), los cuatro `<Chip />` de la cabecera del drawer usan `size="sm"` en contravención a `GEMINI.md § 3` (que prescribe `size="md"` para cabeceras principales de modales/drawers como en `MisionDetalleHeader.tsx`). Adicionalmente, `SupervisorMisionesTabla.tsx` (líneas 155, 171, 191, 211) y `SupervisorMisionDetalleDrawer.tsx` (línea 228) mantienen estilos `style={{ ... }}` inline en lugar de usar clases en sus archivos CSS Modules.
- **Sugerencia técnica:**
  - Envolver `mision.incidenteTipoAfectacion` e `incidente.tipoAfectacion` con `formatearTipologia(...)`.
  - Cambiar los `<Chip />` de la cabecera de `SupervisorMisionDetalleDrawer` a `size="md"` y trasladar los `style` inline a `SupervisorMisiones.module.css` y `SupervisorMisionDetalleDrawer.module.css`.

---

### `BUG-H48-WEB-04` (Severidad: Media — **ABIERTO**) — Multiplicación de recargas HTTP por suscripción simultánea a 3 salas WebSocket en `useMisiones.ts`, omisión de `fechaInicio` en actualizaciones en vivo y fallback inconsistente de `token`/`userId`

- **Archivos afectados:**
  - [`src/hooks/useMisiones.ts`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/hooks/useMisiones.ts#L25-L177) (líneas 25, 110–166)
  - [`src/services/misionesService.ts`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/services/misionesService.ts#L191-L213) (líneas 191–213)
- **Descripción técnica y evidencia en código:**
  1. `useMisiones.ts` (líneas 110–114) suscribe el mismo socket a `'encargado'`, `'sala:encargados'` y `'supervisor'` de forma incondicional. En `sgrai-api` (`src/lib/socket/index.ts` líneas 950–958, 1017–1021 y 1141–1147), los eventos `mision:asignada`, `mision:actualizada` y `mision:rechazada` se emiten mediante `for (const room of rooms) io.to(room).emit(...)` hacia esas salas, generando que un único evento de asignación o rechazo dispare **3 a 4 llamadas concurrentes a `GET /api/misiones`** en el cliente del Supervisor.
  2. En `useMisiones.ts` (líneas 116–152), `handleMisionActualizada` actualiza únicamente `estado` y `fechaCierre` en memoria, omitiendo `fechaInicio` (`raw.fechaInicio` / `raw.fecha_inicio`) y `justificacionRechazo`. Cuando una misión pasa de `DESPACHADA` a `EN_CURSO`, la columna `"Fecha de Inicio"` permanece mostrando `"Sin iniciar"` en la tabla mientras no se realice una recarga manual.
  3. En `misionesService.obtenerDetalle` (líneas 206–212), a diferencia de `misionesService.listar` (líneas 104–118), no se incorpora el respaldo `localStorage.getItem('sgrai_auth_token') || localStorage.getItem('token')` en la cabecera `Authorization` y se duplica `'x-user-id': userId` tanto en `params.header` como en `headers`. Además, `useMisiones` (línea 25) y `SupervisorMisionDetalleDrawer` (línea 60) mantienen `DEFAULT_ENCARGADO_ID` como valor por defecto en el flujo de Supervisor.
- **Sugerencia técnica:**
  - Parametrizar las salas WebSocket en `useMisiones` (para que la vista de Supervisor se suscriba únicamente a `'supervisor'` o aplique deduplicación/debounce en recargas) y actualizar `fechaInicio` en `handleMisionActualizada`.
  - Alinear los encabezados de `misionesService.obtenerDetalle` con `listar` sin duplicar `x-user-id`.

---

### `BUG-H48-WEB-05` (Severidad: Media — **ABIERTO**) — Brechas de cobertura en pruebas automatizadas HU-48 (búsqueda de texto, apertura de drawer, `EmptyState` con filtros activos, errores y tipos `PREVENCION`/`RECUPERACION`) y ausencia de capturas en manual H48

- **Archivos afectados:**
  - [`src/components/supervisor/misiones/__tests__/SupervisorMisionesPage.test.tsx`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/components/supervisor/misiones/__tests__/SupervisorMisionesPage.test.tsx#L177-L234) (líneas 177–234)
  - [`src/components/supervisor/misiones/__tests__/SupervisorMisionDetalleDrawer.test.tsx`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/components/supervisor/misiones/__tests__/SupervisorMisionDetalleDrawer.test.tsx#L13-L141) (líneas 13–141)
  - [`docs/manuals/H48-listado-misiones-supervisor.md`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/docs/manuals/H48-listado-misiones-supervisor.md)
- **Descripción técnica y evidencia en código:**
  1. En `SupervisorMisionesPage.test.tsx` (línea 177), la prueba titulada `'aplica filtros combinados H34 por estado, tipo de misión, delegación y texto'` no ingresa ningún término en `#supervisor-mision-busqueda` ni valida el envío del parámetro `busqueda` tras debounce. La suite de página tampoco cubre: clic en fila o `"Ver detalle"` abriendo `SupervisorMisionDetalleDrawer`, `EmptyState` cuando `hayFiltrosActivos === true` (`"No hay misiones coincidentes"` + `"Limpiar filtros"`), filtro por Evento ATP, cambio de página/límite en `Pagination` ni respuesta de error `500`/`403` desde `misionesService.listar`.
  2. `SupervisorMisionDetalleDrawer.test.tsx` cuenta con un único caso (`ATENCION_CUADRILLA` rechazada), sin cubrir misiones `VERIFICACION`, `PREVENCION`, `RECUPERACION`, cierre con `Escape`/backdrop ni estados de error `403`/`404`.
  3. `docs/manuals/H48-listado-misiones-supervisor.md` cumple la estructura textual institucional sin emojis (`0` emojis), pero no incluye las capturas de pantalla en `docs/manuals/assets/H48-listado-misiones-supervisor/` establecidas en `GEMINI.md § 7`.
- **Sugerencia técnica:**
  - Completar las pruebas unitarias e integración en `SupervisorMisionesPage.test.tsx` y `SupervisorMisionDetalleDrawer.test.tsx` cubriendo búsqueda textual (`busqueda`), `EmptyState` con filtros activos, apertura/cierre del drawer, misiones `RECUPERACION`/`PREVENCION`/`VERIFICACION` y manejo de errores `403`/`500`.
  - Incorporar capturas de pantalla del flujo en `docs/manuals/assets/H48-listado-misiones-supervisor/` y referenciarlas desde el manual H48.

---

## 3. Matriz Consolidada de Casos de Prueba (13 Columnas)

| ID Caso | Título del Caso de Prueba | Tipo de Prueba | Nivel | Prioridad | Precondición | Datos de Prueba (Payload / Headers / Query) | Resultado Esperado | Resultado Obtenido | Estado | Fecha / Hora Ejecución | Fecha / Hora Re-Test | Solución / Commit |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **BUG-H48-WEB-01** | Supresión de falso `EmptyState` ante errores HTTP/red no-403 y eliminación de destello transitorio al hidratar sesión | Resiliencia / UX | Página / Hook | Alta | Vista `/gestion/supervisor/misiones` con sesión `SUPERVISOR` hidratándose o `GET /api/misiones` respondiendo error `500` | Respuesta `{ exito: false, codigoError: 500, mensaje: 'Error 500 al consultar misiones.' }` y transición `cargandoAuth: true -> false` | Al fallar `GET /api/misiones` debe mostrarse solo el estado de error con `"Reintentar"` sin `"No existen misiones registradas"`, y no debe destellar `EmptyState` previo al primer fetch | `SupervisorMisionesPage` renderiza `.errorBanner` junto a `<EmptyState title="No existen misiones registradas" />` y `useMisiones` inicia con `cargando = false` cuando `enabled` parte en `false` | **ABIERTO** | 07/12/2026 23:16 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **BUG-H48-WEB-02** | Contexto correcto en `SupervisorMisionDetalleDrawer` para `RECUPERACION` / `PREVENCION`, despliegue de `recuperacion.recursos` y limpieza de estado residual al reabrir | Funcional / ICS | Componente / Drawer | Alta | Drawer abierto sobre misión `RECUPERACION` (`incidente: null`, `prevencion: null`, `recuperacion` con recursos) y reapertura secuencial de misión A a misión B | Misión `RECUPERACION` (`REC-2026-001`, `recuperacion.recursos` no vacío) y cierre/apertura hacia segunda misión | Debe omitir el encabezado preventivo erróneo y la leyenda `"independiente"`, renderizar `recuperacion.recursos` y `reportePatrulla` completo, y no mostrar datos de misión previa al reabrir | `MisionContextoSection` muestra `"Punto Crítico Preventivo Asociado"` e `"independiente"` en `RECUPERACION`, omite `recuperacion.recursos` y retiene el estado previo de `mision` hasta el microtask | **ABIERTO** | 07/12/2026 23:16 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **BUG-H48-WEB-03** | Formateo institucional de `tipoAfectacion` en tabla/cabecera de drawer, `<Chip size="md" />` en cabecera y eliminación de estilos inline | Estándar UI / Presentación | Componente | Media | Misión vinculada a incidente con `tipoAfectacion: 'CAIDA_ARBOL'` renderizada en tabla y cabecera del drawer | `incidenteTipoAfectacion: 'CAIDA_ARBOL'`, `mision.incidente.tipoAfectacion: 'CAIDA_ARBOL'` y chips de cabecera en `SupervisorMisionDetalleDrawer` | Mostrar `"Caída de Árbol"` vía `formatearTipologia()`, chips de cabecera en `size="md"` (`GEMINI.md § 3`) y estilos encapsulados en CSS Modules | Tabla y cabecera `<h2>` del drawer exponen el token crudo `"CAIDA_ARBOL"`, cabecera del drawer usa `<Chip size="sm" />` y existen atributos `style={{ ... }}` inline | **ABIERTO** | 07/12/2026 23:16 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **BUG-H48-WEB-04** | Deduplicación de salas Socket en `useMisiones`, actualización de `fechaInicio` en vivo y consistencia de `Authorization`/`x-user-id` en `obtenerDetalle` | Tiempo Real / Red | Hook / DAL | Media | `useMisiones` activo en vista Supervisor recibiendo `mision:asignada`/`mision:actualizada` (`EN_CURSO`) y llamada a `obtenerDetalle` | Emisión WS `mision:asignada` a salas `['encargado', 'sala:encargados', 'supervisor']` y `mision:actualizada` con `estado: 'EN_CURSO'`, `fechaInicio` | Suscripción sin multiplicar recargas HTTP por evento, actualización de `fechaInicio` en la fila y paridad de respaldo `Authorization` en `obtenerDetalle` | `useMisiones` une el socket a las 3 salas disparando 3–4 recargas por evento, ignora `fechaInicio` en `mision:actualizada` y `obtenerDetalle` omite fallback `localStorage` | **ABIERTO** | 07/12/2026 23:16 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **BUG-H48-WEB-05** | Completitud de pruebas unitarias/integración HU-48 (búsqueda de texto, drawer, `EmptyState` con filtros, errores, tipos ICS) y capturas en manual H48 | Calidad / Docs | Suite / Docs | Media | Revisión de `SupervisorMisionesPage.test.tsx`, `SupervisorMisionDetalleDrawer.test.tsx` y `docs/manuals/H48-listado-misiones-supervisor.md` | Ejecución de suites H48 e inspección de `docs/manuals/assets/` | Pruebas cubren buscador `busqueda`, apertura de drawer desde tabla, `EmptyState` filtrado, errores `403`/`500` y variantes `PREVENCION`/`RECUPERACION`, más capturas en manual | Test de filtros combinados omite entrada de texto, faltan tests de drawer en página, `EmptyState` filtrado y errores, y no existe `docs/manuals/assets/H48-listado-misiones-supervisor/` | **ABIERTO** | 07/12/2026 23:16 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **CP-H48-WEB-01** | Provisión de ruta `/gestion/supervisor/misiones` consumiendo `GET /api/misiones` bajo estándar H34 (CA-1) | Funcional / Contrato | Vista / Hook | Crítica | Sesión `SUPERVISOR` autenticada con permiso `misiones:leer` | Navegación a `/gestion/supervisor/misiones`, `initialLimit: 20`, opciones `[10, 20, 50]` en `Pagination` | Renderiza `Breadcrumbs`, `PageTitleCard` con chip `"Solo lectura"`, invoca `GET /api/misiones` con `page=1&limit=20` y muestra controles H34 | Verificado en `page.tsx`, `useMisiones.ts`, `SupervisorMisionesPage.test.tsx` (`4/4` pass) y build `next build --webpack` (`52/52` rutas) | **APROBADO** | 07/12/2026 23:16 | - | feat(supervisor): implementar vista de listado de misiones solo lectura y drawer de inspección (H48) |
| **CP-H48-WEB-02** | Visualización en tabla de columnas obligatorias y tipos de misión ICS (`VERIFICACION`, `ATENCION_CUADRILLA`, `PREVENCION`, `RECUPERACION`) (CA-2) | Funcional / UI | Componente / Tabla | Crítica | Respuesta `200 OK` con misiones de los 4 tipos tácticos y estados `EN_CURSO`, `COMPLETADA`, `DESPACHADA`, `CANCELADA`, `RECHAZADA` | Registros `MIS-2026-0001` a `MIS-2026-0004` (`Patrulla Norte 1`, `Cuadrilla Sur 1`, `EPREV-2026-001`, `REC-2026-001`, fechas inicio/cierre) | Despliega Código, Tipo de Misión, Incidente o Evento Asociado, Unidad Asignada, Delegación, Estado, Fecha de Inicio, Fecha de Cierre e Inspección | Verificado en `SupervisorMisionesTabla.tsx` y `SupervisorMisionesPage.test.tsx`: muestra todos los tipos ICS, unidades, chips semánticos y `"Sin iniciar"` | **APROBADO** | 07/12/2026 23:16 | - | feat(supervisor): implementar vista de listado de misiones solo lectura y drawer de inspección (H48) |
| **CP-H48-WEB-03** | Cumplimiento estricto de modo solo lectura sin acciones de reasignación, despacho, edición, cancelación o cierre (CA-3) | Seguridad / Negocio | Vista / Drawer | Crítica | Vista de listado y drawer lateral renderizados con usuario `SUPERVISOR` | Inspección DOM de `SupervisorMisionesPage` y `SupervisorMisionDetalleDrawer` sobre misión `RECHAZADA` y `EN_CURSO` | Cero botones o controles para despachar, reasignar, editar, cancelar o cerrar misiones; ausencia de endpoints `POST`/`PATCH`/`DELETE` en componentes | Verificado por inspección completa de código y aserciones negativas en `SupervisorMisionesPage.test.tsx` y `SupervisorMisionDetalleDrawer.test.tsx` | **APROBADO** | 07/12/2026 23:16 | - | feat(supervisor): implementar vista de listado de misiones solo lectura y drawer de inspección (H48) |
| **CP-H48-WEB-04** | Despliegue en drawer lateral de justificación de rechazo, bitácora de hitos (`mision_hito`) e informe técnico final (`reporte_terreno`) (CA-4) | Funcional / Integración | Componente / Drawer | Crítica | Clic sobre fila o botón `"Ver detalle"` con respuesta `200 OK` de `GET /api/misiones/{id}` | Misión `MIS-2026-0099` (`RECHAZADA`, `justificacionRechazo`, `2` hitos `mision_hito`, `1` reporte `REPORTE_CUADRILLA`) | Renderiza alerta `drawer-justificacion-rechazo`, `Bitácora Cronológica de Operaciones (2)`, sección de equipo y tarjeta desplegable de informe técnico | Verificado en `SupervisorMisionDetalleDrawer.tsx` y `SupervisorMisionDetalleDrawer.test.tsx` (`1/1` pass) junto a subcomponentes `MisionBitacoraSection` y `MisionReportesSection` | **APROBADO** | 07/12/2026 23:16 | - | feat(supervisor): implementar vista de listado de misiones solo lectura y drawer de inspección (H48) |
| **CP-H48-WEB-05** | Cierre accesible del drawer lateral mediante botón `"Cerrar detalle"`, botón `X`, backdrop y tecla `Escape` (CA-4) | Accesibilidad / UX | Componente / Drawer | Media | `SupervisorMisionDetalleDrawer` abierto (`role="dialog"`, `aria-modal="true"`) | Clic en `"Cerrar detalle"`, clic en `aria-label="Cerrar panel de detalle"`, clic en backdrop y evento `keydown` `Escape` | Invoca `onCerrar` exactamente una vez y cierra el drawer sin propagar clic desde el panel `<aside>` al backdrop | Verificado en `SupervisorMisionDetalleDrawer.tsx` (líneas 95–104, 127–135, 186–194, 314–318) y `SupervisorMisionDetalleDrawer.test.tsx` | **APROBADO** | 07/12/2026 23:16 | - | feat(supervisor): implementar vista de listado de misiones solo lectura y drawer de inspección (H48) |
| **CP-H48-WEB-06** | Filtrado combinado `AND` por estado de misión (`6` estados), tipo de misión y delegación territorial con reseteo a `page=1` (CA-5) | Funcional / H34 | Filtros / Hook | Crítica | `SupervisorMisionesFiltros` montado con catálogos de delegaciones | Selección simultánea de estado `CANCELADA`, tipo `RECUPERACION` y delegación `Costa` | Propaga `{ estado: 'CANCELADA', tipoMision: 'RECUPERACION', delegacion: 'Costa', page: 1 }` hacia `misionesService.listar` traduciendo `delegacionId` UUID | Verificado en `SupervisorMisionesFiltros.tsx`, `useMisiones.ts` (líneas 180–197), `misionesService.ts` (líneas 79–101) y `SupervisorMisionesPage.test.tsx` | **APROBADO** | 07/12/2026 23:16 | - | feat(supervisor): implementar vista de listado de misiones solo lectura y drawer de inspección (H48) |
| **CP-H48-WEB-07** | Integración de buscador de texto con debounce de `300 ms`, selector Evento ATP y `ActiveFilterChips` en barra de filtros (CA-5) | Funcional / UX | Componente / Filtros | Alta | `SupervisorMisionesFiltros` montado con `FilterSearchInput` y `listarEventosAtp` | `debounceMs={300}`, `listarEventosAtp({ limit: 100 })` y `ActiveFilterChips` removibles | Emite `busqueda` tras `300 ms`, carga Eventos ATP disponibles (`misiones:leer` habilitado en API) y permite remover filtros individuales o limpiar todos | Verificado por inspección de `SupervisorMisionesFiltros.tsx` (líneas 57–208), `FilterSearchInput.tsx` y `evento-atp.service.ts` (`PERMISOS_CONSULTA_EVENTO_ATP`) | **APROBADO** | 07/12/2026 23:16 | - | feat(supervisor): implementar vista de listado de misiones solo lectura y drawer de inspección (H48) |
| **CP-H48-WEB-08** | Despliegue del componente `EmptyState` cuando no existen misiones registradas o coincidentes con los filtros (CA-6) | Funcional / UX | Componente / Tabla | Alta | Respuesta `200 OK` con `data: []` y `cargando: false` | `misiones: []` con `hayFiltrosActivos: false` y variante lógica `hayFiltrosActivos: true` | Renderiza `<EmptyState />` institucional sin tabla vacía y ofrece botón `"Limpiar filtros"` cuando existen filtros aplicados | Verificado en `SupervisorMisionesTabla.tsx` (líneas 87–110) y `SupervisorMisionesPage.test.tsx` (`"No existen misiones registradas"`) | **APROBADO** | 07/12/2026 23:16 | - | feat(supervisor): implementar vista de listado de misiones solo lectura y drawer de inspección (H48) |
| **CP-H48-WEB-09** | Control de acceso RBAC fail-closed por permiso `misiones:leer`, manejo de `403 Forbidden` y registro en `SimulatedSessionContext` / `AccesoDenegadoState` (CA-7) | Seguridad / RBAC | Vista / Seguridad | Crítica | Usuario sin permiso `misiones:leer` (`CALL_CENTER`) o respuesta HTTP `403` del servidor | `renderConUsuario([], 'CALL_CENTER', 'Operador Call Center')` y `DICCIONARIO_PERMISOS_LEGIBLES['misiones:leer']` | Bloquea el llamado a `misionesService.listar`, despliega `AccesoDenegadoState` con mensaje legible y botón de regreso a `/gestion` | Verificado en `page.tsx` (líneas 20, 49–61), `AccesoDenegadoState.tsx` (línea 23), `SimulatedSessionContext.tsx` (línea 150) y `SupervisorMisionesPage.test.tsx` | **APROBADO** | 07/12/2026 23:16 | - | feat(supervisor): implementar vista de listado de misiones solo lectura y drawer de inspección (H48) |
| **CP-H48-WEB-10** | Visibilidad condicional del módulo `Supervisión de Misiones` en `AppSidebar` y `GestionModulosGrid` para usuarios con `misiones:leer` (CA-7) | Seguridad / Navegación | Layout / Menú | Alta | Sesiones `SUPERVISOR` (`misiones:leer`) y `CALL_CENTER` (`incidentes:avisos:leer`) | `NAV_GROUPS` (`estrategico -> supervisor-misiones`) y `MODULOS_SISTEMA` (`badge: 'Solo lectura'`) | `SUPERVISOR` visualiza `Estratégico -> Supervisión de Misiones` (`/gestion/supervisor/misiones`) y tarjeta en `/gestion`; roles sin permiso no la ven | Verificado en `navItems.ts`, `GestionModulosGrid.tsx` y `AppSidebar.test.tsx` (`6/6` pass, incluyendo caso `SUPERVISOR con misiones:leer`) | **APROBADO** | 07/12/2026 23:16 | - | feat(supervisor): implementar vista de listado de misiones solo lectura y drawer de inspección (H48) |
| **CP-H48-WEB-11** | Paridad total del contrato OpenAPI en `src/types/api-generated.d.ts` frente a `sgrai-api` `v0.13.0` (`GET /api/misiones` y `GET /api/misiones/{id}`) (CA-1, CA-2) | Contrato / Tipos | Repositorio / Tipos | Crítica | Esquema OpenAPI generado desde `../api/src/lib/openapi/index.ts` | `generarOpenAPISpec()` -> `openapi-typescript` -> `diff -u src/types/api-generated.d.ts` | Contrato tipado incluye campos de prevención, recuperación, Evento ATP y respuesta `403` con `0` diferencias frente al backend | `diff -u` arrojó exactamente `0` líneas de diferencia contra `SGRAI API v0.13.0` y `misionesService.test.ts` aprueba `13/13` | **APROBADO** | 07/12/2026 23:16 | - | feat(supervisor): implementar vista de listado de misiones solo lectura y drawer de inspección (H48) |
| **CP-H48-WEB-12** | Validación de permisos RBAC `misiones:leer`, migración `093` para `SUPERVISOR` y consulta Kysely unificada en backend hermano `sgrai-api` (CA-1, CA-7) | Contrato / Backend | API / Migración | Crítica | Repositorio `../api` en rama `feature/h48-listado-misiones-supervisor` | `npm --prefix ../api test -- src/app/api/misiones/__tests__/route.test.ts src/modules/misiones/__tests__/mision-listado.test.ts src/lib/db/migrations/__tests__/093_permiso_misiones_leer_supervisor_e_indices.test.ts` | `GET /api/misiones` exige `misiones:leer`, retorna `401`/`403`/`400`/`200`, migración `093` asigna `misiones:leer` a `SUPERVISOR` e índices, y mapea las 4+1 entidades | `3/3` archivos (`30/30` tests) aprobados en `732ms` y filtro `-t "H48"` con `4/4` tests en verde en `sgrai-api` | **APROBADO** | 07/12/2026 23:16 | - | feat(supervisor): implementar vista de listado de misiones solo lectura y drawer de inspección (H48) |
| **CP-H48-WEB-13** | Conformidad con guía visual municipal (`GEMINI.md`: `border-radius: 0px`, `lucide-react`, `0` emojis, sin `next/font/google`) y entrega de manual H48 | Estándar UI / Docs | Estático / Docs | Media | Escaneo de código fuente, CSS Modules y `docs/manuals/H48-listado-misiones-supervisor.md` | `grep -rn "next/font/google" src`, análisis Unicode `/\p{Extended_Pictographic}/gu` y revisión del manual `H48` | Cero imports de Google Fonts, `0` emojis en los `7` archivos auditados, esquinas rectas `0px` y manual con objetivo, RBAC, pasos y relación multi-repositorio | `OK: sin Google Fonts`, `TOTAL_EMOJIS: 0`, `border-radius: var(--radius-none, 0px)` y manual completo (`66` líneas) | **APROBADO** | 07/12/2026 23:16 | - | docs(manuals): agregar manual de usuario de supervisión de misiones (H48) |
| **CP-H48-WEB-14** | Convergencia Git con `origin/develop`, compilación limpia (`tsc`, `eslint`, `next build --webpack`) y regresión completa Vitest | Integración / CI | Sistema | Crítica | Rama `feature/h48-listado-misiones-supervisor` frente a `origin/develop` | `git merge-tree --write-tree origin/develop HEAD`, `npx tsc --noEmit`, `npm run lint`, `npm test`, `npx next build --webpack` | `0` conflictos de fusión, `0` errores TS/ESLint, `100%` de suites Vitest en verde y compilación exitosa de rutas de producción | `git merge-tree` `0` conflictos, `tsc` `0` errores, `eslint` `0` errores, Vitest `179/179` archivos (`1394/1394` tests) y `next build` `52/52` rutas | **APROBADO** | 07/12/2026 23:16 | - | feat(supervisor): implementar vista de listado de misiones solo lectura y drawer de inspección (H48) |

---

## 4. Bloque TSV

````tsv
ID Caso	Título del Caso de Prueba	Tipo de Prueba	Nivel	Prioridad	Precondición	Datos de Prueba (Payload / Headers / Query)	Resultado Esperado	Resultado Obtenido	Estado	Fecha / Hora Ejecución	Fecha / Hora Re-Test	Solución / Commit
BUG-H48-WEB-01	Supresión de falso EmptyState ante errores HTTP/red no-403 y eliminación de destello transitorio al hidratar sesión	Resiliencia / UX	Página / Hook	Alta	Vista /gestion/supervisor/misiones con sesión SUPERVISOR hidratándose o GET /api/misiones respondiendo error 500	Respuesta { exito: false, codigoError: 500, mensaje: 'Error 500 al consultar misiones.' } y transición cargandoAuth: true -> false	Al fallar GET /api/misiones debe mostrarse solo el estado de error con "Reintentar" sin "No existen misiones registradas", y no debe destellar EmptyState previo al primer fetch	SupervisorMisionesPage renderiza .errorBanner junto a EmptyState ("No existen misiones registradas") y useMisiones inicia con cargando = false cuando enabled parte en false	ABIERTO	07/12/2026 23:16	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H48-WEB-02	Contexto correcto en SupervisorMisionDetalleDrawer para RECUPERACION / PREVENCION, despliegue de recuperacion.recursos y limpieza de estado residual al reabrir	Funcional / ICS	Componente / Drawer	Alta	Drawer abierto sobre misión RECUPERACION (incidente: null, prevencion: null, recuperacion con recursos) y reapertura secuencial de misión A a misión B	Misión RECUPERACION (REC-2026-001, recuperacion.recursos no vacío) y cierre/apertura hacia segunda misión	Debe omitir el encabezado preventivo erróneo y la leyenda "independiente", renderizar recuperacion.recursos y reportePatrulla completo, y no mostrar datos de misión previa al reabrir	MisionContextoSection muestra "Punto Crítico Preventivo Asociado" e "independiente" en RECUPERACION, omite recuperacion.recursos y retiene el estado previo de mision hasta el microtask	ABIERTO	07/12/2026 23:16	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H48-WEB-03	Formateo institucional de tipoAfectacion en tabla/cabecera de drawer, Chip size="md" en cabecera y eliminación de estilos inline	Estándar UI / Presentación	Componente	Media	Misión vinculada a incidente con tipoAfectacion: 'CAIDA_ARBOL' renderizada en tabla y cabecera del drawer	incidenteTipoAfectacion: 'CAIDA_ARBOL', mision.incidente.tipoAfectacion: 'CAIDA_ARBOL' y chips de cabecera en SupervisorMisionDetalleDrawer	Mostrar "Caída de Árbol" vía formatearTipologia(), chips de cabecera en size="md" (GEMINI.md § 3) y estilos encapsulados en CSS Modules	Tabla y cabecera h2 del drawer exponen el token crudo "CAIDA_ARBOL", cabecera del drawer usa Chip size="sm" y existen atributos style inline	ABIERTO	07/12/2026 23:16	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H48-WEB-04	Deduplicación de salas Socket en useMisiones, actualización de fechaInicio en vivo y consistencia de Authorization/x-user-id en obtenerDetalle	Tiempo Real / Red	Hook / DAL	Media	useMisiones activo en vista Supervisor recibiendo mision:asignada/mision:actualizada (EN_CURSO) y llamada a obtenerDetalle	Emisión WS mision:asignada a salas ['encargado', 'sala:encargados', 'supervisor'] y mision:actualizada con estado: 'EN_CURSO', fechaInicio	Suscripción sin multiplicar recargas HTTP por evento, actualización de fechaInicio en la fila y paridad de respaldo Authorization en obtenerDetalle	useMisiones une el socket a las 3 salas disparando 3-4 recargas por evento, ignora fechaInicio en mision:actualizada y obtenerDetalle omite fallback localStorage	ABIERTO	07/12/2026 23:16	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H48-WEB-05	Completitud de pruebas unitarias/integración HU-48 (búsqueda de texto, drawer, EmptyState con filtros, errores, tipos ICS) y capturas en manual H48	Calidad / Docs	Suite / Docs	Media	Revisión de SupervisorMisionesPage.test.tsx, SupervisorMisionDetalleDrawer.test.tsx y docs/manuals/H48-listado-misiones-supervisor.md	Ejecución de suites H48 e inspección de docs/manuals/assets/	Pruebas cubren buscador busqueda, apertura de drawer desde tabla, EmptyState filtrado, errores 403/500 y variantes PREVENCION/RECUPERACION, más capturas en manual	Test de filtros combinados omite entrada de texto, faltan tests de drawer en página, EmptyState filtrado y errores, y no existe docs/manuals/assets/H48-listado-misiones-supervisor/	ABIERTO	07/12/2026 23:16	(Pendiente)	Pendiente (Rechazado en Code Review)
CP-H48-WEB-01	Provisión de ruta /gestion/supervisor/misiones consumiendo GET /api/misiones bajo estándar H34 (CA-1)	Funcional / Contrato	Vista / Hook	Crítica	Sesión SUPERVISOR autenticada con permiso misiones:leer	Navegación a /gestion/supervisor/misiones, initialLimit: 20, opciones [10, 20, 50] en Pagination	Renderiza Breadcrumbs, PageTitleCard con chip "Solo lectura", invoca GET /api/misiones con page=1&limit=20 y muestra controles H34	Verificado en page.tsx, useMisiones.ts, SupervisorMisionesPage.test.tsx (4/4 pass) y build next build --webpack (52/52 rutas)	APROBADO	07/12/2026 23:16	-	feat(supervisor): implementar vista de listado de misiones solo lectura y drawer de inspección (H48)
CP-H48-WEB-02	Visualización en tabla de columnas obligatorias y tipos de misión ICS (VERIFICACION, ATENCION_CUADRILLA, PREVENCION, RECUPERACION) (CA-2)	Funcional / UI	Componente / Tabla	Crítica	Respuesta 200 OK con misiones de los 4 tipos tácticos y estados EN_CURSO, COMPLETADA, DESPACHADA, CANCELADA, RECHAZADA	Registros MIS-2026-0001 a MIS-2026-0004 (Patrulla Norte 1, Cuadrilla Sur 1, EPREV-2026-001, REC-2026-001, fechas inicio/cierre)	Despliega Código, Tipo de Misión, Incidente o Evento Asociado, Unidad Asignada, Delegación, Estado, Fecha de Inicio, Fecha de Cierre e Inspección	Verificado en SupervisorMisionesTabla.tsx y SupervisorMisionesPage.test.tsx: muestra todos los tipos ICS, unidades, chips semánticos y "Sin iniciar"	APROBADO	07/12/2026 23:16	-	feat(supervisor): implementar vista de listado de misiones solo lectura y drawer de inspección (H48)
CP-H48-WEB-03	Cumplimiento estricto de modo solo lectura sin acciones de reasignación, despacho, edición, cancelación o cierre (CA-3)	Seguridad / Negocio	Vista / Drawer	Crítica	Vista de listado y drawer lateral renderizados con usuario SUPERVISOR	Inspección DOM de SupervisorMisionesPage y SupervisorMisionDetalleDrawer sobre misión RECHAZADA y EN_CURSO	Cero botones o controles para despachar, reasignar, editar, cancelar o cerrar misiones; ausencia de endpoints POST/PATCH/DELETE en componentes	Verificado por inspección completa de código y aserciones negativas en SupervisorMisionesPage.test.tsx y SupervisorMisionDetalleDrawer.test.tsx	APROBADO	07/12/2026 23:16	-	feat(supervisor): implementar vista de listado de misiones solo lectura y drawer de inspección (H48)
CP-H48-WEB-04	Despliegue en drawer lateral de justificación de rechazo, bitácora de hitos (mision_hito) e informe técnico final (reporte_terreno) (CA-4)	Funcional / Integración	Componente / Drawer	Crítica	Clic sobre fila o botón "Ver detalle" con respuesta 200 OK de GET /api/misiones/{id}	Misión MIS-2026-0099 (RECHAZADA, justificacionRechazo, 2 hitos mision_hito, 1 reporte REPORTE_CUADRILLA)	Renderiza alerta drawer-justificacion-rechazo, Bitácora Cronológica de Operaciones (2), sección de equipo y tarjeta desplegable de informe técnico	Verificado en SupervisorMisionDetalleDrawer.tsx y SupervisorMisionDetalleDrawer.test.tsx (1/1 pass) junto a subcomponentes MisionBitacoraSection y MisionReportesSection	APROBADO	07/12/2026 23:16	-	feat(supervisor): implementar vista de listado de misiones solo lectura y drawer de inspección (H48)
CP-H48-WEB-05	Cierre accesible del drawer lateral mediante botón "Cerrar detalle", botón X, backdrop y tecla Escape (CA-4)	Accesibilidad / UX	Componente / Drawer	Media	SupervisorMisionDetalleDrawer abierto (role="dialog", aria-modal="true")	Clic en "Cerrar detalle", clic en aria-label="Cerrar panel de detalle", clic en backdrop y evento keydown Escape	Invoca onCerrar exactamente una vez y cierra el drawer sin propagar clic desde el panel aside al backdrop	Verificado en SupervisorMisionDetalleDrawer.tsx (líneas 95-104, 127-135, 186-194, 314-318) y SupervisorMisionDetalleDrawer.test.tsx	APROBADO	07/12/2026 23:16	-	feat(supervisor): implementar vista de listado de misiones solo lectura y drawer de inspección (H48)
CP-H48-WEB-06	Filtrado combinado AND por estado de misión (6 estados), tipo de misión y delegación territorial con reseteo a page=1 (CA-5)	Funcional / H34	Filtros / Hook	Crítica	SupervisorMisionesFiltros montado con catálogos de delegaciones	Selección simultánea de estado CANCELADA, tipo RECUPERACION y delegación Costa	Propaga { estado: 'CANCELADA', tipoMision: 'RECUPERACION', delegacion: 'Costa', page: 1 } hacia misionesService.listar traduciendo delegacionId UUID	Verificado en SupervisorMisionesFiltros.tsx, useMisiones.ts (líneas 180-197), misionesService.ts (líneas 79-101) y SupervisorMisionesPage.test.tsx	APROBADO	07/12/2026 23:16	-	feat(supervisor): implementar vista de listado de misiones solo lectura y drawer de inspección (H48)
CP-H48-WEB-07	Integración de buscador de texto con debounce de 300 ms, selector Evento ATP y ActiveFilterChips en barra de filtros (CA-5)	Funcional / UX	Componente / Filtros	Alta	SupervisorMisionesFiltros montado con FilterSearchInput y listarEventosAtp	debounceMs=300, listarEventosAtp({ limit: 100 }) y ActiveFilterChips removibles	Emite busqueda tras 300 ms, carga Eventos ATP disponibles (misiones:leer habilitado en API) y permite remover filtros individuales o limpiar todos	Verificado por inspección de SupervisorMisionesFiltros.tsx (líneas 57-208), FilterSearchInput.tsx y evento-atp.service.ts (PERMISOS_CONSULTA_EVENTO_ATP)	APROBADO	07/12/2026 23:16	-	feat(supervisor): implementar vista de listado de misiones solo lectura y drawer de inspección (H48)
CP-H48-WEB-08	Despliegue del componente EmptyState cuando no existen misiones registradas o coincidentes con los filtros (CA-6)	Funcional / UX	Componente / Tabla	Alta	Respuesta 200 OK con data: [] y cargando: false	misiones: [] con hayFiltrosActivos: false y variante lógica hayFiltrosActivos: true	Renderiza EmptyState institucional sin tabla vacía y ofrece botón "Limpiar filtros" cuando existen filtros aplicados	Verificado en SupervisorMisionesTabla.tsx (líneas 87-110) y SupervisorMisionesPage.test.tsx ("No existen misiones registradas")	APROBADO	07/12/2026 23:16	-	feat(supervisor): implementar vista de listado de misiones solo lectura y drawer de inspección (H48)
CP-H48-WEB-09	Control de acceso RBAC fail-closed por permiso misiones:leer, manejo de 403 Forbidden y registro en SimulatedSessionContext / AccesoDenegadoState (CA-7)	Seguridad / RBAC	Vista / Seguridad	Crítica	Usuario sin permiso misiones:leer (CALL_CENTER) o respuesta HTTP 403 del servidor	renderConUsuario([], 'CALL_CENTER', 'Operador Call Center') y DICCIONARIO_PERMISOS_LEGIBLES['misiones:leer']	Bloquea el llamado a misionesService.listar, despliega AccesoDenegadoState con mensaje legible y botón de regreso a /gestion	Verificado en page.tsx (líneas 20, 49-61), AccesoDenegadoState.tsx (línea 23), SimulatedSessionContext.tsx (línea 150) y SupervisorMisionesPage.test.tsx	APROBADO	07/12/2026 23:16	-	feat(supervisor): implementar vista de listado de misiones solo lectura y drawer de inspección (H48)
CP-H48-WEB-10	Visibilidad condicional del módulo Supervisión de Misiones en AppSidebar y GestionModulosGrid para usuarios con misiones:leer (CA-7)	Seguridad / Navegación	Layout / Menú	Alta	Sesiones SUPERVISOR (misiones:leer) y CALL_CENTER (incidentes:avisos:leer)	NAV_GROUPS (estrategico -> supervisor-misiones) y MODULOS_SISTEMA (badge: 'Solo lectura')	SUPERVISOR visualiza Estratégico -> Supervisión de Misiones (/gestion/supervisor/misiones) y tarjeta en /gestion; roles sin permiso no la ven	Verificado en navItems.ts, GestionModulosGrid.tsx y AppSidebar.test.tsx (6/6 pass, incluyendo caso SUPERVISOR con misiones:leer)	APROBADO	07/12/2026 23:16	-	feat(supervisor): implementar vista de listado de misiones solo lectura y drawer de inspección (H48)
CP-H48-WEB-11	Paridad total del contrato OpenAPI en src/types/api-generated.d.ts frente a sgrai-api v0.13.0 (GET /api/misiones y GET /api/misiones/{id}) (CA-1, CA-2)	Contrato / Tipos	Repositorio / Tipos	Crítica	Esquema OpenAPI generado desde ../api/src/lib/openapi/index.ts	generarOpenAPISpec() -> openapi-typescript -> diff -u src/types/api-generated.d.ts	Contrato tipado incluye campos de prevención, recuperación, Evento ATP y respuesta 403 con 0 diferencias frente al backend	diff -u arrojó exactamente 0 líneas de diferencia contra SGRAI API v0.13.0 y misionesService.test.ts aprueba 13/13	APROBADO	07/12/2026 23:16	-	feat(supervisor): implementar vista de listado de misiones solo lectura y drawer de inspección (H48)
CP-H48-WEB-12	Validación de permisos RBAC misiones:leer, migración 093 para SUPERVISOR y consulta Kysely unificada en backend hermano sgrai-api (CA-1, CA-7)	Contrato / Backend	API / Migración	Crítica	Repositorio ../api en rama feature/h48-listado-misiones-supervisor	npm --prefix ../api test -- src/app/api/misiones/__tests__/route.test.ts src/modules/misiones/__tests__/mision-listado.test.ts src/lib/db/migrations/__tests__/093_permiso_misiones_leer_supervisor_e_indices.test.ts	GET /api/misiones exige misiones:leer, retorna 401/403/400/200, migración 093 asigna misiones:leer a SUPERVISOR e índices, y mapea las 4+1 entidades	3/3 archivos (30/30 tests) aprobados en 732ms y filtro -t "H48" con 4/4 tests en verde en sgrai-api	APROBADO	07/12/2026 23:16	-	feat(supervisor): implementar vista de listado de misiones solo lectura y drawer de inspección (H48)
CP-H48-WEB-13	Conformidad con guía visual municipal (GEMINI.md: border-radius: 0px, lucide-react, 0 emojis, sin next/font/google) y entrega de manual H48	Estándar UI / Docs	Estático / Docs	Media	Escaneo de código fuente, CSS Modules y docs/manuals/H48-listado-misiones-supervisor.md	grep -rn "next/font/google" src, análisis Unicode /\p{Extended_Pictographic}/gu y revisión del manual H48	Cero imports de Google Fonts, 0 emojis en los 7 archivos auditados, esquinas rectas 0px y manual con objetivo, RBAC, pasos y relación multi-repositorio	OK: sin Google Fonts, TOTAL_EMOJIS: 0, border-radius: var(--radius-none, 0px) y manual completo (66 líneas)	APROBADO	07/12/2026 23:16	-	docs(manuals): agregar manual de usuario de supervisión de misiones (H48)
CP-H48-WEB-14	Convergencia Git con origin/develop, compilación limpia (tsc, eslint, next build --webpack) y regresión completa Vitest	Integración / CI	Sistema	Crítica	Rama feature/h48-listado-misiones-supervisor frente a origin/develop	git merge-tree --write-tree origin/develop HEAD, npx tsc --noEmit, npm run lint, npm test, npx next build --webpack	0 conflictos de fusión, 0 errores TS/ESLint, 100% de suites Vitest en verde y compilación exitosa de rutas de producción	git merge-tree 0 conflictos, tsc 0 errores, eslint 0 errores, Vitest 179/179 archivos (1394/1394 tests) y next build 52/52 rutas	APROBADO	07/12/2026 23:16	-	feat(supervisor): implementar vista de listado de misiones solo lectura y drawer de inspección (H48)
````

---

## 5. Guía de Ejecución y Replicabilidad Paso a Paso

### 5.1. Ejecución de Suites Automatizadas en `sgrai-web` (Vitest)

#### Comando 1: Suites focalizadas del módulo de supervisión, sidebar, hook y DAL
```bash
npm test -- \
  src/components/supervisor/misiones/__tests__/ \
  src/components/layout/__tests__/AppSidebar.test.tsx \
  src/hooks/__tests__/useMisiones.test.ts \
  src/services/__tests__/misionesService.test.ts
```

**Salida real observada (`07/12/2026 23:08`):**
```text
 ✓ src/services/__tests__/misionesService.test.ts (13 tests) 26ms
 ✓ src/hooks/__tests__/useMisiones.test.ts (2 tests) 188ms
 ✓ src/components/layout/__tests__/AppSidebar.test.tsx (6 tests) 351ms
 ✓ src/components/supervisor/misiones/__tests__/SupervisorMisionDetalleDrawer.test.tsx (1 test) 280ms
 ✓ src/components/supervisor/misiones/__tests__/SupervisorMisionesPage.test.tsx (4 tests) 486ms

 Test Files  5 passed (5)
      Tests  26 passed (26)
   Duration  2.39s
```

#### Comando 2: Filtros específicos por historia `H48` y acceso en menú lateral
```bash
npm test -- -t "H48"
npm test -- -t "Supervisión de Misiones"
```

**Salidas reales observadas (`07/12/2026 23:15` – `23:16`):**
```text
# npm test -- -t "H48"
 ✓ src/components/supervisor/misiones/__tests__/SupervisorMisionesPage.test.tsx (4 tests) 1394ms
 ✓ src/components/supervisor/misiones/__tests__/SupervisorMisionDetalleDrawer.test.tsx (1 test) 785ms
 Test Files  2 passed | 177 skipped (179)
      Tests  5 passed | 1389 skipped (1394)
   Duration  43.11s

# npm test -- -t "Supervisión de Misiones"
 ✓ src/components/layout/__tests__/AppSidebar.test.tsx (6 tests | 5 skipped) 159ms
 Test Files  1 passed | 178 skipped (179)
      Tests  1 passed | 1393 skipped (1394)
   Duration  27.18s
```

#### Comando 3: Suite global completa de `sgrai-web`
```bash
npm test
```

**Salida real observada (`07/12/2026 23:10`):**
```text
 Test Files  179 passed (179)
      Tests  1394 passed (1394)
   Duration  51.63s
```

---

### 5.2. Verificación Estática, Build de Producción, Convergencia Git y Guía Visual

```bash
git merge-tree --write-tree origin/develop HEAD
npx tsc --noEmit
npm run lint
npx next build --webpack
grep -rn "next/font/google" src || echo "OK: sin Google Fonts"
node -e "const fs=require('fs'); const files=['docs/manuals/H48-listado-misiones-supervisor.md','src/app/(gestion)/gestion/supervisor/misiones/page.tsx','src/components/supervisor/misiones/SupervisorMisionesFiltros.tsx','src/components/supervisor/misiones/SupervisorMisionesTabla.tsx','src/components/supervisor/misiones/SupervisorMisionDetalleDrawer.tsx','src/hooks/useMisiones.ts','src/services/misionesService.ts']; let total=0; for(const f of files){const c=fs.readFileSync(f,'utf8'); const m=c.match(/\p{Extended_Pictographic}/gu)||[]; total+=m.length;} console.log('TOTAL_EMOJIS:', total);"
```

**Salidas reales observadas (`07/12/2026 23:09` – `23:12`):**
```text
git merge-tree --write-tree origin/develop HEAD -> 3cde679329b4666a8db8ff4e3b63640b153c5538 (0 conflictos, exit 0)
npx tsc --noEmit                               -> 0 errores (exit 0)
npm run lint                                   -> 0 errors, 5 warnings preexistentes en develop (exit 0)
npx next build --webpack                       -> Compiled successfully in 10.0s | Finished TypeScript in 12.4s | 52/52 rutas incluyendo /gestion/supervisor/misiones (exit 0)
grep -rn "next/font/google" src                -> OK: sin Google Fonts
TOTAL_EMOJIS: 0
```

---

### 5.3. Verificación de Contrato OpenAPI, RBAC y Endpoints (`sgrai-api` + `cURL`)

#### Paso 1: Paridad entre `src/types/api-generated.d.ts` y el esquema OpenAPI de `sgrai-api`
```bash
(cd ../api && npx tsx -e "import { generarOpenAPISpec } from './src/lib/openapi/index.ts'; console.log(JSON.stringify(generarOpenAPISpec(), null, 2));") > /tmp/api-openapi-h48.json
npx openapi-typescript /tmp/api-openapi-h48.json -o /tmp/api-generated-h48.d.ts
diff -u src/types/api-generated.d.ts /tmp/api-generated-h48.d.ts | wc -l
```

**Salida real observada (`07/12/2026 23:12`):**
```text
SGRAI API v0.13.0
GET /api/misiones query params: page, limit, estado, tipoMision, prioridad, delegacionId, incidenteId, cuadrillaId, patrullaId, eventoAtpId, busqueda, ordenarPor, orden
GET /api/misiones responses: 200, 400, 401, 403, 500
GET /api/misiones/{id} responses: 200, 400, 401, 403, 404, 500
diff -u src/types/api-generated.d.ts /tmp/api-generated-h48.d.ts | wc -l -> 0
```

#### Paso 2: Verificación de handlers HTTP, migración RBAC `093` y consulta en `sgrai-api`
```bash
npm --prefix ../api test -- \
  src/app/api/misiones/__tests__/route.test.ts \
  src/modules/misiones/__tests__/mision-listado.test.ts \
  src/lib/db/migrations/__tests__/093_permiso_misiones_leer_supervisor_e_indices.test.ts

npm --prefix ../api test -- -t "H48"
```

**Salidas reales observadas (`07/12/2026 23:12` – `23:16`):**
```text
# Suites focalizadas H48 en sgrai-api
 ✓ src/lib/db/migrations/__tests__/093_permiso_misiones_leer_supervisor_e_indices.test.ts (3 tests) 14ms
 ✓ src/modules/misiones/__tests__/mision-listado.test.ts (10 tests) 12ms
 ✓ src/app/api/misiones/__tests__/route.test.ts (17 tests) 29ms
 Test Files  3 passed (3) | Tests  30 passed (30) | Duration 732ms

# Filtro -t "H48" en sgrai-api
 Test Files  2 passed | 145 skipped (147) | Tests  4 passed | 1483 skipped (1487) | Duration 26.90s
```

#### Paso 3: Comandos `cURL` reproducibles contra instancia viva de `sgrai-api` (`http://localhost:3001`)
```bash
# 1. Verificación de esquema OpenAPI y endpoint sin autenticación (401 esperado)
curl -sS -o /dev/null -w "OPENAPI_HTTP:%{http_code}\n" "http://localhost:3001/openapi.json"
curl -sS -w "\nHTTP_CODE:%{http_code}\n" "http://localhost:3001/api/misiones?page=1&limit=20"

# 2. Autenticación como Supervisor (requiere servidor API y PostgreSQL activos con migración 093)
LOGIN_SUP=$(curl -sS -X POST "http://localhost:3001/api/seguridad/login" \
  -H "Content-Type: application/json" \
  -d '{"identificador":"supervisor@valdivia.cl","password":"<PASSWORD_SUPERVISOR>"}')
TOKEN_SUP=$(node -e "const d=JSON.parse(process.argv[1]); console.log(d.token||d.data?.token||'');" "$LOGIN_SUP")

# 3. Consulta paginada con filtros H34/H48 y detalle de misión (200 OK esperado)
curl -sS -w "\nHTTP_CODE:%{http_code}\n" \
  -H "Authorization: Bearer $TOKEN_SUP" \
  "http://localhost:3001/api/misiones?page=1&limit=20&estado=EN_CURSO&tipoMision=VERIFICACION&busqueda=MIS"

curl -sS -w "\nHTTP_CODE:%{http_code}\n" \
  -H "Authorization: Bearer $TOKEN_SUP" \
  "http://localhost:3001/api/misiones/00000000-0000-4000-8000-000000000001"

# 4. Control RBAC negativo con rol sin misiones:leer (ej. Call Center -> 403 Forbidden esperado)
LOGIN_CC=$(curl -sS -X POST "http://localhost:3001/api/seguridad/login" \
  -H "Content-Type: application/json" \
  -d '{"identificador":"callcenter@valdivia.cl","password":"<PASSWORD_CALLCENTER>"}')
TOKEN_CC=$(node -e "const d=JSON.parse(process.argv[1]); console.log(d.token||d.data?.token||'');" "$LOGIN_CC")

curl -sS -w "\nHTTP_CODE:%{http_code}\n" \
  -H "Authorization: Bearer $TOKEN_CC" \
  "http://localhost:3001/api/misiones?page=1&limit=20"
```

**Estado observado en el entorno de auditoría (`07/12/2026 23:08`):**
```text
curl -s -o /dev/null -w "HTTP:%{http_code}\n" http://localhost:3001/openapi.json -> HTTP:000
curl -s -o /dev/null -w "HTTP:%{http_code}\n" http://localhost:4001/openapi.json -> HTTP:000
```
*Nota de entorno:* Durante la ejecución de esta auditoría el servicio HTTP local `sgrai-api` (`:3001`) se encontró apagado (`HTTP:000`), por lo que la validación del comportamiento HTTP (`401`, `403`, `400`, `200`) y del esquema JSON de respuesta se sustentó directamente sobre la suite `route.test.ts`, `mision-listado.test.ts` y `generarOpenAPISpec()` de `sgrai-api` en la rama homóloga `feature/h48-listado-misiones-supervisor`.

---

## 6. Matriz de Trazabilidad de Criterios de Aceptación (HU-48)

| Criterio de Aceptación (CA) | Casos Asociados | Estado Inicial | Observación Técnica de QA |
| :--- | :--- | :---: | :--- |
| **CA-1:** Vista de listado en `/gestion/supervisor/misiones` que consuma `GET /api/misiones` bajo el estándar H34. | `CP-H48-WEB-01`, `CP-H48-WEB-11`, `CP-H48-WEB-12`, `BUG-H48-WEB-01`, `BUG-H48-WEB-04` | **Observado** | Ruta compilada y consumo H34 operativo; pendiente corregir falso `EmptyState` en error HTTP/red (`BUG-H48-WEB-01`) y recargas Socket múltiples (`BUG-H48-WEB-04`). |
| **CA-2:** Tabla presenta Código, Tipo de misión (`VERIFICACION`, `ATENCION_CUADRILLA`, `PREVENCION`, `RECUPERACION`), Incidente o evento asociado, Unidad asignada, Estado (`6` estados), Fecha de inicio y Fecha de cierre. | `CP-H48-WEB-02`, `CP-H48-WEB-11`, `BUG-H48-WEB-03`, `BUG-H48-WEB-04` | **Observado** | Columnas y tipos ICS presentes; pendiente formatear `incidenteTipoAfectacion` con `formatearTipologia()` (`BUG-H48-WEB-03`) y sincronizar `fechaInicio` en vivo (`BUG-H48-WEB-04`). |
| **CA-3:** Modo de solo lectura estricto: la interfaz no debe permitir reasignar, cancelar o cerrar misiones. | `CP-H48-WEB-03` | **Cumple** | Cero controles de mutación en página, filtros, tabla y drawer. |
| **CA-4:** Al hacer clic en una misión se despliega un drawer lateral con justificación de rechazo, hitos (`mision_hito`) e informe técnico final (`reporte_terreno`). | `CP-H48-WEB-04`, `CP-H48-WEB-05`, `BUG-H48-WEB-02`, `BUG-H48-WEB-03` | **Observado** | Funciona para `ATENCION_CUADRILLA` y `VERIFICACION`; pendiente corregir contexto erróneo y falta de `recuperacion.recursos` en `RECUPERACION`/reapertura (`BUG-H48-WEB-02`), más tipología y `Chip size="md"` (`BUG-H48-WEB-03`). |
| **CA-5:** Filtros por estado de misión, tipo de misión, delegación y buscador de texto. | `CP-H48-WEB-06`, `CP-H48-WEB-07`, `BUG-H48-WEB-05` | **Observado** | Todos los filtros existen en UI y service; falta prueba automatizada explícita del buscador textual (`BUG-H48-WEB-05`). |
| **CA-6:** Si no hay misiones coincidentes, debe renderizar el componente `EmptyState`. | `CP-H48-WEB-08`, `BUG-H48-WEB-01`, `BUG-H48-WEB-05` | **Observado** | `EmptyState` se renderiza cuando `misiones.length === 0`, pero aparece erróneamente durante errores `500` y al hidratar auth (`BUG-H48-WEB-01`), y falta test de variante filtrada (`BUG-H48-WEB-05`). |
| **CA-7:** El endpoint debe requerir el permiso RBAC `misiones:leer` asignado al rol `SUPERVISOR`. | `CP-H48-WEB-09`, `CP-H48-WEB-10`, `CP-H48-WEB-12` | **Cumple** | Guardas en `page.tsx`, `navItems.ts`, `GestionModulosGrid.tsx`, `SimulatedSessionContext.tsx` y `route.ts` / migración `093` verificadas. |

