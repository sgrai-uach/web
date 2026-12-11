# Informe Técnico de Auditoría QA y Casos de Prueba — HU-48: Listado de Misiones Tácticas para Supervisor (Solo Lectura)

**Proyecto:** SGRAI — Sistema de Gestión de Recursos para Atención de Incidentes (Dirección de Gestión de Riesgos de Desastres, Municipalidad de Valdivia)  
**Repositorio:** `sgrai-web`  
**Rama Evaluada:** `feature/h48-listado-misiones-supervisor`  
**Rama Destino:** `develop` (Issue #64)  
**Desarrollador Asignado:** Cristóbal Veas (`zetastormy`)  
**Historia de Usuario:** HU-48 — *Como Supervisor Quiero consultar el listado completo de misiones tácticas desplegadas en la comuna en una vista de solo lectura Para supervisar el despliegue operativo de patrullas y cuadrillas, su estado de ejecución y el cumplimiento de las atenciones sin intervenir en el mando táctico.*  
**Estado de Certificación QA:** `APROBADO EN RE-TEST (APPROVED) — 5/5 DEFECTOS CORREGIDOS | 14/14 CASOS APROBADOS (19/19 TOTAL)`  
**Fecha de Ejecución Inicial:** `07/12/2026 23:16`  
**Fecha de Re-Test:** `08/12/2026 23:43`

---

## 1. Resumen Ejecutivo de Auditoría Técnica

La presente auditoría técnica de aseguramiento de calidad evalúa la implementación integral de la historia de usuario **HU-48** sobre la rama `feature/h48-listado-misiones-supervisor` del cliente web institucional (`sgrai-web`) y su contraparte contractual en `sgrai-api` (`v0.13.0`), verificando el cumplimiento de los Criterios de Aceptación (CA-1 a CA-7), las reglas del Sistema de Comando de Incidentes (ICS), la guía visual institucional (`GEMINI.md`) y la normativa de fuentes auto-alojadas (`AGENTS.md`).

El alcance auditado comprende:
- Ruta protegida `/gestion/supervisor/misiones` ([`src/app/(gestion)/gestion/supervisor/misiones/page.tsx`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/app/(gestion)/gestion/supervisor/misiones/page.tsx)), integración con el menú lateral [`src/components/layout/navItems.ts`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/components/layout/navItems.ts), grilla de portal [`src/components/gestion/GestionModulosGrid.tsx`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/components/gestion/GestionModulosGrid.tsx) y diccionario legible en [`src/components/common/AccesoDenegadoState.tsx`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/components/common/AccesoDenegadoState.tsx).
- Componentes de interfaz del módulo de supervisión: [`SupervisorMisionesFiltros.tsx`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/components/supervisor/misiones/SupervisorMisionesFiltros.tsx), [`SupervisorMisionesTabla.tsx`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/components/supervisor/misiones/SupervisorMisionesTabla.tsx), [`SupervisorMisionDetalleDrawer.tsx`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/components/supervisor/misiones/SupervisorMisionDetalleDrawer.tsx), componente compartido [`MisionContextoSection.tsx`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/components/mando/mision/MisionContextoSection.tsx) y hojas de estilo CSS Modules asociadas.
- Capa de datos, tiempo real y contratos: [`src/hooks/useMisiones.ts`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/hooks/useMisiones.ts), [`src/services/misionesService.ts`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/services/misionesService.ts), [`src/types/misiones.ts`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/types/misiones.ts) y contrato regenerado en [`src/types/api-generated.d.ts`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/types/api-generated.d.ts).
- Cobertura de pruebas automatizadas (`SupervisorMisionesPage.test.tsx`, `SupervisorMisionDetalleDrawer.test.tsx`, `useMisiones.test.ts`, `misionesService.test.ts`, `AppSidebar.test.tsx`, más regresión cruzada en `MisionDetalleModal.test.tsx` e `IncidenteDetalleDrawer.test.tsx`) y manual operativo en [`docs/manuals/H48-listado-misiones-supervisor.md`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/docs/manuals/H48-listado-misiones-supervisor.md).

Tras el ciclo de correcciones aplicado en los commits `fix(supervisor): resolver observaciones de QA H48 en listado, drawer, socket y pruebas` (`sgrai-web`) y `fix(misiones): resolver observaciones de QA H48 en listado, detalle y OpenAPI` (`sgrai-api`), el **Re-Test formal confirma la corrección efectiva de los 5 defectos (`BUG-H48-WEB-01` a `BUG-H48-WEB-05`)**, la preservación de `0` diferencias frente al contrato OpenAPI, `0` conflictos con `origin/develop`, `0` errores en TypeScript/ESLint/Next build y `1404 / 1404` pruebas Vitest aprobadas.

> **Observación documental no bloqueante:** El manual de usuario [`docs/manuals/H48-listado-misiones-supervisor.md`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/docs/manuals/H48-listado-misiones-supervisor.md) cumple íntegramente con la estructura institucional, trazabilidad RBAC, flujo operativo en 3 pasos, casos de borde, relación multi-repositorio y `0` emojis; conforme al criterio vigente en el proyecto para ramas validadas sin servidor HTTP desplegado, las capturas visuales PNG en `docs/manuals/assets/H48-listado-misiones-supervisor/` quedan registradas como complemento documental opcional post-despliegue en staging.

| Métrica de Calidad | Auditoría Inicial (`07/12/2026 23:16`) | Re-Test (`08/12/2026 23:43`) | Estado Actual |
| :--- | :--- | :--- | :--- |
| **Total de Ítems en Matriz** | 19 (`5` Defectos + `14` Casos) | 19 (`5` Defectos + `14` Casos) | **19 Evaluados** |
| **Defectos Corregidos / Abiertos** | `0` Corregidos / `5` Abiertos (`2` Altos, `3` Medios) | **`5` Corregidos / `0` Abiertos** | **Approved** |
| **Casos de Prueba Aprobados** | 14 / 14 (`73.7%` Global con `5` bugs abiertos) | **19 / 19 (`100%` Global: `5` Corregidos + `14` Aprobados)** | **100% Cumplimiento** |
| **Suites Focalizadas HU-48 (Vitest)** | 26 / 26 (`5` archivos en `2.39s`) | **36 / 36 (`5` archivos en `3.29s`)** | **100% Passing** |
| **Regresión Centro de Mando (`MisionContextoSection`)** | No requerida en ciclo inicial | **74 / 74 (`2` archivos en `5.18s`)** | **Sin regresiones** |
| **Filtros Vitest (`BUG-H48-WEB`, `H48`, `Supervisión de Misiones`)** | `5 / 5` (`H48`) y `1 / 1` (`Supervisión de Misiones`) | **`8 / 8` (`BUG-H48-WEB`), `15 / 15` (`H48`), `1 / 1`** | **100% Passing** |
| **Suite Global Vitest (`npm test`)** | 1394 / 1394 (`179` archivos en `51.63s`) | **1404 / 1404 (`179` archivos en `45.52s`)** | **100% Passing** |
| **Suites HU-48 en `sgrai-api`** | 30 / 30 (`3` archivos en `732ms`) y `4 / 4` (`-t "H48"`) | **69 / 69 (`8` archivos en `1.61s`) y `11 / 11` (`-t "H48"`)** | **100% Passing** |
| **Paridad OpenAPI (`api-generated.d.ts` vs `sgrai-api v0.13.0`)** | `0` líneas de diferencia (`diff -u`) | **`0` líneas de diferencia (`diff -u`)** | **Cumple** |
| **Compilación TypeScript (`npx tsc --noEmit`)** | `0` errores | **`0` errores** | **Cumple** |
| **ESLint (`npm run lint`)** | `0` errores (`5` warnings previos en `develop`) | **`0` errores (`5` warnings previos en `develop`)** | **Cumple** |
| **Build Producción (`npx next build --webpack`)** | `52 / 52` rutas (`10.0s` / TS `12.4s`) | **`52 / 52` rutas (`9.0s` / TS `13.8s`)** | **Cumple** |
| **Convergencia Git (`git merge-tree origin/develop HEAD`)** | `0` conflictos (`web`) | **`0` conflictos (`web` y `sgrai-api`)** | **Cumple** |
| **Guía Visual y Fuentes (`GEMINI.md` / `AGENTS.md`)** | `OK: sin Google Fonts` \| `TOTAL_EMOJIS: 0` | **`OK: sin Google Fonts` \| `TOTAL_EMOJIS: 0` \| `NO_INLINE_STYLES`** | **Cumple** |

---

## 2. Registro Técnico de Defectos

### `BUG-H48-WEB-01` (Severidad: Alta — **CORREGIDO**) — Despliegue simultáneo de falso `EmptyState` (*"No existen misiones registradas"*) ante errores HTTP/red no-403 y destello transitorio de `EmptyState` durante hidratación de sesión

- **Archivos auditados:**
  - [`src/app/(gestion)/gestion/supervisor/misiones/page.tsx`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/app/(gestion)/gestion/supervisor/misiones/page.tsx#L95-L133)
  - [`src/hooks/useMisiones.ts`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/hooks/useMisiones.ts#L58-L113)
  - [`src/components/supervisor/misiones/SupervisorMisiones.module.css`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/components/supervisor/misiones/SupervisorMisiones.module.css#L213-L231)
- **Hallazgo inicial:** Ante fallos `500`/red en `GET /api/misiones`, `SupervisorMisionesPage` renderizaba simultáneamente el banner de error y `<EmptyState title="No existen misiones registradas" />`; además, `useMisiones` no limpiaba filas previas en error e inicializaba `cargando = false` cuando `AuthContext.cargando` partía en `true`, generando un destello transitorio de `EmptyState` al hidratar sesión.
- **Verificación de corrección en Re-Test (`08/12/2026 23:43`):**
  1. `SupervisorMisionesPage` (`page.tsx` líneas `95–133`) renderiza un bloque exclusivo `supervisor-misiones-error` (`role="alert"`, con ícono `AlertTriangle`, encabezado `<Heading as="h3">No fue posible cargar las misiones</Heading>`, detalle y botón `"Reintentar"`) y ubica `<SupervisorMisionesTabla>` y `<Pagination>` únicamente en la rama `else`.
  2. `useMisiones.ts` (líneas `59`, `83–109`, `286`) limpia `setMisiones([])` y reinicia `meta` en ramas de error (`else` y `catch`), incorpora el estado `haConsultado` y expone `cargando: cargando || (enabled && !haConsultado && !error)`, suprimiendo por completo el destello en la transición `enabled: false -> true`.
  3. Validado en Re-Test con las pruebas de regresión `BUG-H48-WEB-01` en `SupervisorMisionesPage.test.tsx` (`2` pruebas: estado `500` con `"Reintentar"` sin falso `EmptyState`, e hidratación `cargandoAuth: true -> false` seguida de `403`) y `useMisiones.test.ts` (`1` prueba).

---

### `BUG-H48-WEB-02` (Severidad: Alta — **CORREGIDO**) — Contexto preventivo contradictorio en `SupervisorMisionDetalleDrawer` para misiones `RECUPERACION` y `PREVENCION`, omisión de `recuperacion.recursos` y retención de estado residual al reabrir

- **Archivos auditados:**
  - [`src/components/supervisor/misiones/SupervisorMisionDetalleDrawer.tsx`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/components/supervisor/misiones/SupervisorMisionDetalleDrawer.tsx#L79-L97)
  - [`src/components/mando/mision/MisionContextoSection.tsx`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/components/mando/mision/MisionContextoSection.tsx#L19-L43)
  - [`src/app/(gestion)/gestion/supervisor/misiones/page.tsx`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/app/(gestion)/gestion/supervisor/misiones/page.tsx#L135-L140)
  - Contraparte contractual `sgrai-api`: `src/modules/misiones/{mision.schema.ts, mision.repository.ts, mision.service.ts}`
- **Hallazgo inicial:** Para misiones `RECUPERACION` o `PREVENCION` sin `prevencion_id`, `MisionContextoSection` mostraba `"Punto Crítico Preventivo Asociado"` y `"Misión operativa independiente..."`; el bloque de recuperación omitía `recuperacion.recursos`, `reportePatrulla.consumos`, `reportadoPor` y `reportadoEn`; y al cerrar/reabrir el drawer persistían temporalmente los datos de la misión previa.
- **Verificación de corrección en Re-Test (`08/12/2026 23:43`):**
  1. `SupervisorMisionesPage` (`page.tsx` línea `136`) monta `<SupervisorMisionDetalleDrawer key={misionSeleccionadaId ?? 'closed'} ... />` y el propio drawer reinicia `mision`, `cargando`, `error` y `codigoError` al cambiar o limpiar `misionId`.
  2. `MisionContextoSection.tsx` recibe `tipoMision` y `tieneContextoAlternativo={Boolean(mision.recuperacion || mision.eventoPrevencion)}`, omitiendo el bloque cuando hay contexto alternativo sin instrucciones adicionales o titulando `"Instrucciones de la Misión"` / `"Contexto Operativo de la Misión"` según corresponda, sin regresiones en Centro de Mando (`MisionDetalleModal.test.tsx` `33/33` y `IncidenteDetalleDrawer.test.tsx` `41/41` en verde).
  3. Alineado con la ampliación OpenAPI de `sgrai-api` (`eventoPrevencion`, `eventoAtp` y `recuperacion.nombre`), `SupervisorMisionDetalleDrawer.tsx` incorpora las tarjetas `drawer-evento-atp-section`, `drawer-evento-prevencion-section`, `mision.recuperacion.nombre`, la tabla `drawer-recuperacion-recursos` (`formatearTipoRecurso`) y los metadatos de cierre y consumos en `drawer-recuperacion-reporte`.
  4. Validado en Re-Test con `2` pruebas `BUG-H48-WEB-02` en `SupervisorMisionDetalleDrawer.test.tsx` y `2` pruebas `BUG-H48-API-03` en `sgrai-api`.

---

### `BUG-H48-WEB-03` (Severidad: Media — **CORREGIDO**) — Exposición de valores crudos de enum (`CAIDA_ARBOL`) en tabla y cabecera del drawer, incumplimiento de `<Chip size="md" />` y estilos inline

- **Archivos auditados:**
  - [`src/components/supervisor/misiones/SupervisorMisionesTabla.tsx`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/components/supervisor/misiones/SupervisorMisionesTabla.tsx#L43-L49)
  - [`src/components/supervisor/misiones/SupervisorMisionDetalleDrawer.tsx`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/components/supervisor/misiones/SupervisorMisionDetalleDrawer.tsx#L141-L180)
  - [`src/components/supervisor/misiones/SupervisorMisiones.module.css`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/components/supervisor/misiones/SupervisorMisiones.module.css#L209-L211)
  - [`src/components/supervisor/misiones/SupervisorMisionDetalleDrawer.module.css`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/components/supervisor/misiones/SupervisorMisionDetalleDrawer.module.css#L179-L182)
- **Hallazgo inicial:** `SupervisorMisionesTabla` y el encabezado `<h2>` de `SupervisorMisionDetalleDrawer` imprimían el token crudo `tipoAfectacion` (`CAIDA_ARBOL`), los `4` chips de cabecera del drawer usaban `size="sm"` en lugar de `size="md"`, y existían `5` estilos `style={{ ... }}` inline.
- **Verificación de corrección en Re-Test (`08/12/2026 23:43`):**
  1. Ambos componentes aplican `formatearTipologia(...)` (`CAIDA_ARBOL` -> `"Caída de Árbol"`).
  2. Los `4` chips de la cabecera de `SupervisorMisionDetalleDrawer` utilizan `size="md"` conforme a `GEMINI.md § 3`.
  3. Los estilos inline fueron migrados a `.nowrapCell` y `.rechazoIcon` en sus hojas CSS Modules (`grep -rn "style={{"` arrojó `NO_INLINE_STYLES`).
  4. Validado por prueba específica `BUG-H48-WEB-03` en `SupervisorMisionDetalleDrawer.test.tsx` y aserción en `SupervisorMisionesPage.test.tsx`.

---

### `BUG-H48-WEB-04` (Severidad: Media — **CORREGIDO**) — Multiplicación de recargas HTTP por suscripción simultánea a 3 salas WebSocket en `useMisiones.ts`, omisión de `fechaInicio` en vivo y fallback inconsistente en `obtenerDetalle`

- **Archivos auditados:**
  - [`src/hooks/useMisiones.ts`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/hooks/useMisiones.ts#L20-L237)
  - [`src/services/misionesService.ts`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/services/misionesService.ts#L27-L34)
  - [`src/app/(gestion)/gestion/supervisor/misiones/page.tsx`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/app/(gestion)/gestion/supervisor/misiones/page.tsx#L36-L39)
- **Hallazgo inicial:** `useMisiones.ts` unía el socket a `'encargado'`, `'sala:encargados'` y `'supervisor'` provocando `3–4` recargas concurrentes por evento, ignoraba `fechaInicio` en `mision:actualizada`, y `misionesService.obtenerDetalle` omitía el respaldo `localStorage` para `Authorization: Bearer` duplicando `x-user-id`.
- **Verificación de corrección en Re-Test (`08/12/2026 23:43`):**
  1. `useMisiones` parametriza `opciones.rooms` y `SupervisorMisionesPage` restringe la suscripción a `rooms: ['supervisor']`; adicionalmente implementa un debounce `programarRecargaSocket` de `150 ms` con limpieza en unmount, consolidando ráfagas de eventos en una sola llamada HTTP.
  2. `handleMisionActualizada` extrae `raw.fechaInicio` / `raw.fecha_inicio` y actualiza la fila en memoria junto con `estado` y `fechaCierre` (mientras `mision:rechazada` dispara recarga para refrescar justificación y listado).
  3. `misionesService.ts` unifica `obtenerTokenSesion()` entre `listar()` y `obtenerDetalle()`, adjuntando `Authorization: Bearer` desde cookie o `localStorage` y eliminando el duplicado en `params.header`.
  4. Validado con pruebas dedicadas `BUG-H48-WEB-04` en `useMisiones.test.ts` y `misionesService.test.ts`.

---

### `BUG-H48-WEB-05` (Severidad: Media — **CORREGIDO**) — Brechas de cobertura en pruebas automatizadas HU-48 (búsqueda de texto, apertura de drawer, `EmptyState` con filtros activos, errores y tipos `PREVENCION`/`RECUPERACION`) y verificación documental del manual H48

- **Archivos auditados:**
  - [`src/components/supervisor/misiones/__tests__/SupervisorMisionesPage.test.tsx`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/components/supervisor/misiones/__tests__/SupervisorMisionesPage.test.tsx#L219-L554)
  - [`src/components/supervisor/misiones/__tests__/SupervisorMisionDetalleDrawer.test.tsx`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/components/supervisor/misiones/__tests__/SupervisorMisionDetalleDrawer.test.tsx#L142-L368)
  - [`src/hooks/__tests__/useMisiones.test.ts`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/hooks/__tests__/useMisiones.test.ts#L128-L254)
  - [`src/services/__tests__/misionesService.test.ts`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/services/__tests__/misionesService.test.ts#L474-L520)
  - [`docs/manuals/H48-listado-misiones-supervisor.md`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/docs/manuals/H48-listado-misiones-supervisor.md)
- **Hallazgo inicial:** Faltaba entrada real en el buscador textual (`busqueda`), pruebas de `EmptyState` filtrado (`"Limpiar filtros"`), filtro ATP, paginación, apertura de drawer desde la tabla, estados `500`/`403` y cobertura de `RECUPERACION`, `PREVENCION`, `VERIFICACION`, `Escape` y `404`/`403` en el drawer, además de capturas en `docs/manuals/assets/H48-listado-misiones-supervisor/`.
- **Verificación de corrección en Re-Test (`08/12/2026 23:43`):**
  1. `SupervisorMisionesPage.test.tsx` (`7/7` tests) incorpora escritura en el buscador (`busqueda: 'Collico'`), `EmptyState` filtrado con `"Limpiar filtros"`, filtro Evento ATP (`atp-1`), paginación (`page: 2`), apertura de drawer desde `"Ver detalle"`, error `500` con recuperación vía `"Reintentar"`, hidratación `cargandoAuth` y `403`.
  2. `SupervisorMisionDetalleDrawer.test.tsx` (`5/5` tests) cubre `ATENCION_CUADRILLA` rechazada, `RECUPERACION` (con `recursos`, `reportePatrulla` y `eventoAtp`), `PREVENCION` con `eventoPrevencion`, `VERIFICACION` con tipología formateada y `Chip size="md"`, cierre con `Escape` y errores `404`/`403`.
  3. **Nota documental no bloqueante:** El manual textual [`docs/manuals/H48-listado-misiones-supervisor.md`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/docs/manuals/H48-listado-misiones-supervisor.md) (`66` líneas, `0` emojis) cumple con estructura, roles y flujos; las capturas PNG en `docs/manuals/assets/H48-listado-misiones-supervisor/` se registran como mejora documental opcional una vez habilitado el despliegue en ambiente staging, en consistencia con los estándares aplicados en `HU-40`, `HU-41` y `HU-75`.

---

## 3. Matriz Consolidada de Casos de Prueba (13 Columnas)

| ID Caso | Título del Caso de Prueba | Tipo de Prueba | Nivel | Prioridad | Precondición | Datos de Prueba (Payload / Headers / Query) | Resultado Esperado | Resultado Obtenido | Estado | Fecha / Hora Ejecución | Fecha / Hora Re-Test | Solución / Commit |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **BUG-H48-WEB-01** | Supresión de falso `EmptyState` ante errores HTTP/red no-403 y eliminación de destello transitorio al hidratar sesión | Resiliencia / UX | Página / Hook | Alta | Vista `/gestion/supervisor/misiones` con sesión `SUPERVISOR` hidratándose o `GET /api/misiones` respondiendo error `500` | Respuesta `{ exito: false, codigoError: 500, mensaje: 'Error 500 al consultar misiones.' }` y transición `cargandoAuth: true -> false` | Al fallar `GET /api/misiones` debe mostrarse solo el estado de error con `"Reintentar"` sin `"No existen misiones registradas"`, y no debe destellar `EmptyState` previo al primer fetch | `page.tsx` renderiza `supervisor-misiones-error` exclusivo sin tabla ni `EmptyState`, y `useMisiones` usa `haConsultado` + limpieza de `misiones` ante error (`3` tests `BUG-H48-WEB-01` pass) | **CORREGIDO** | 07/12/2026 23:16 | 08/12/2026 23:43 | fix(supervisor): resolver observaciones de QA H48 en listado, drawer, socket y pruebas |
| **BUG-H48-WEB-02** | Contexto correcto en `SupervisorMisionDetalleDrawer` para `RECUPERACION` / `PREVENCION`, despliegue de `recuperacion.recursos` y limpieza de estado residual al reabrir | Funcional / ICS | Componente / Drawer | Alta | Drawer abierto sobre misión `RECUPERACION` (`incidente: null`, `prevencion: null`, `recuperacion` con recursos) o `PREVENCION` (`eventoPrevencion`) y reapertura secuencial | Misión `REC-2026-0001` (`recursos`, `reportePatrulla`, `eventoAtp`), misión `PREV-2026-9005` y `key={misionSeleccionadaId ?? 'closed'}` | Omitir encabezado preventivo erróneo, desplegar `eventoPrevencion`, `eventoAtp`, `recuperacion.recursos` y `reportePatrulla` completo, y limpiar estado previo al reabrir | `MisionContextoSection` adapta contexto, el drawer renderiza `eventoAtp`, `eventoPrevencion`, recursos y consumos de recuperación, y reinicia estado por `key` (`2` tests `BUG-H48-WEB-02` + `74/74` Mando pass) | **CORREGIDO** | 07/12/2026 23:16 | 08/12/2026 23:43 | fix(supervisor): resolver observaciones de QA H48 en listado, drawer, socket y pruebas |
| **BUG-H48-WEB-03** | Formateo institucional de `tipoAfectacion` en tabla/cabecera de drawer, `<Chip size="md" />` en cabecera y eliminación de estilos inline | Estándar UI / Presentación | Componente | Media | Misión vinculada a incidente con `tipoAfectacion: 'CAIDA_ARBOL'` renderizada en tabla y cabecera del drawer | `incidenteTipoAfectacion: 'CAIDA_ARBOL'`, `mision.incidente.tipoAfectacion: 'CAIDA_ARBOL'`, chips de cabecera en `SupervisorMisionDetalleDrawer` | Mostrar `"Caída de Árbol"` vía `formatearTipologia()`, chips de cabecera en `size="md"` (`GEMINI.md § 3`) y estilos encapsulados en CSS Modules | Tabla y `<h2>` del drawer despliegan `"Caída de Árbol"`, los `4` chips de cabecera usan `size="md"` y `grep` confirma `NO_INLINE_STYLES` (`BUG-H48-WEB-03` pass) | **CORREGIDO** | 07/12/2026 23:16 | 08/12/2026 23:43 | fix(supervisor): resolver observaciones de QA H48 en listado, drawer, socket y pruebas |
| **BUG-H48-WEB-04** | Deduplicación de salas Socket en `useMisiones`, actualización de `fechaInicio` en vivo y consistencia de `Authorization`/`x-user-id` en `obtenerDetalle` | Tiempo Real / Red | Hook / DAL | Media | `useMisiones` activo en vista Supervisor (`rooms: ['supervisor']`) recibiendo `mision:asignada`/`mision:actualizada` (`EN_CURSO`) y llamada a `obtenerDetalle` | Ráfaga de `3` eventos `mision:asignada`, `mision:actualizada` con `estado: 'EN_CURSO'`, `fechaInicio` y token en `localStorage` | Suscripción solo a sala `supervisor` con debounce `150 ms` (`1` recarga), actualización en vivo de `fechaInicio` y paridad de respaldo `Authorization` en `obtenerDetalle` | Verificado en `useMisiones.ts`, `misionesService.ts` (`obtenerTokenSesion()`) y `2` tests `BUG-H48-WEB-04` aprobados en `useMisiones.test.ts` y `misionesService.test.ts` | **CORREGIDO** | 07/12/2026 23:16 | 08/12/2026 23:43 | fix(supervisor): resolver observaciones de QA H48 en listado, drawer, socket y pruebas |
| **BUG-H48-WEB-05** | Completitud de pruebas unitarias/integración HU-48 (búsqueda de texto, drawer, `EmptyState` con filtros, errores, tipos ICS) y validación documental H48 | Calidad / Docs | Suite / Docs | Media | Ejecución de suites HU-48 ampliadas e inspección de `docs/manuals/H48-listado-misiones-supervisor.md` | `SupervisorMisionesPage.test.tsx` (`7`), `SupervisorMisionDetalleDrawer.test.tsx` (`5`), `useMisiones.test.ts` (`4`), `misionesService.test.ts` (`14`) | Cobertura completa de buscador `busqueda`, apertura de drawer desde tabla, `EmptyState` filtrado, errores `403`/`500`/`404` y variantes ICS, más manual institucional válido | Suites focalizadas amplían de `26` a `36` tests (`100%` pass) cubriendo todos los flujos y casos negativos; manual H48 completo con `0` emojis (capturas opcionales en staging) | **CORREGIDO** | 07/12/2026 23:16 | 08/12/2026 23:43 | fix(supervisor): resolver observaciones de QA H48 en listado, drawer, socket y pruebas |
| **CP-H48-WEB-01** | Provisión de ruta `/gestion/supervisor/misiones` consumiendo `GET /api/misiones` bajo estándar H34 (CA-1) | Funcional / Contrato | Vista / Hook | Crítica | Sesión `SUPERVISOR` autenticada con permiso `misiones:leer` | Navegación a `/gestion/supervisor/misiones`, `initialLimit: 20`, `rooms: ['supervisor']`, opciones `[10, 20, 50]` en `Pagination` | Renderiza `Breadcrumbs`, `PageTitleCard` con chip `"Solo lectura"`, invoca `GET /api/misiones` con `page=1&limit=20` y muestra controles H34 | Verificado en `page.tsx`, `useMisiones.ts`, `SupervisorMisionesPage.test.tsx` (`7/7` pass) y build `next build --webpack` (`52/52` rutas) | **APROBADO** | 07/12/2026 23:16 | 08/12/2026 23:43 | feat(supervisor): implementar vista de listado de misiones solo lectura y drawer de inspección (H48) |
| **CP-H48-WEB-02** | Visualización en tabla de columnas obligatorias y tipos de misión ICS (`VERIFICACION`, `ATENCION_CUADRILLA`, `PREVENCION`, `RECUPERACION`) (CA-2) | Funcional / UI | Componente / Tabla | Crítica | Respuesta `200 OK` con misiones de los 4 tipos tácticos y estados `EN_CURSO`, `COMPLETADA`, `DESPACHADA`, `CANCELADA`, `RECHAZADA` | Registros `MIS-2026-0001` a `MIS-2026-0004` (`Patrulla Norte 1`, `Cuadrilla Sur 1`, `EPREV-2026-001`, `REC-2026-001`, tipología `CAIDA_ARBOL`) | Despliega Código, Tipo de Misión, Incidente o Evento Asociado formateado, Unidad Asignada, Delegación, Estado, Fecha de Inicio, Fecha de Cierre e Inspección | Verificado en `SupervisorMisionesTabla.tsx` y `SupervisorMisionesPage.test.tsx`: muestra los `4` tipos ICS, tipología legible, unidades, chips semánticos y `"Sin iniciar"` | **APROBADO** | 07/12/2026 23:16 | 08/12/2026 23:43 | feat(supervisor): implementar vista de listado de misiones solo lectura y drawer de inspección (H48) |
| **CP-H48-WEB-03** | Cumplimiento estricto de modo solo lectura sin acciones de reasignación, despacho, edición, cancelación o cierre (CA-3) | Seguridad / Negocio | Vista / Drawer | Crítica | Vista de listado y drawer lateral renderizados con usuario `SUPERVISOR` | Inspección DOM de `SupervisorMisionesPage` y `SupervisorMisionDetalleDrawer` sobre misiones `RECHAZADA`, `EN_CURSO`, `RECUPERACION` y `PREVENCION` | Cero botones o controles para despachar, reasignar, editar, cancelar o cerrar misiones; ausencia de endpoints `POST`/`PATCH`/`DELETE` en componentes | Verificado por inspección completa de código tras `fix(supervisor)` y aserciones negativas en `SupervisorMisionesPage.test.tsx` y `SupervisorMisionDetalleDrawer.test.tsx` | **APROBADO** | 07/12/2026 23:16 | 08/12/2026 23:43 | feat(supervisor): implementar vista de listado de misiones solo lectura y drawer de inspección (H48) |
| **CP-H48-WEB-04** | Despliegue en drawer lateral de justificación de rechazo, bitácora de hitos (`mision_hito`), contexto ICS e informe técnico final (`reporte_terreno`) (CA-4) | Funcional / Integración | Componente / Drawer | Crítica | Clic sobre fila o botón `"Ver detalle"` con respuesta `200 OK` de `GET /api/misiones/{id}` | Misiones `ATENCION_CUADRILLA` (`RECHAZADA`), `RECUPERACION` (`recursos` + `reportePatrulla`), `PREVENCION` (`eventoPrevencion`) y `VERIFICACION` | Renderiza alerta `drawer-justificacion-rechazo`, contexto operativo real, `Evento ATP`, bitácora cronológica, equipo y tarjetas de informe técnico con evidencias | Verificado en `SupervisorMisionDetalleDrawer.tsx` y `SupervisorMisionDetalleDrawer.test.tsx` (`5/5` pass) junto a `MisionBitacoraSection` y `MisionReportesSection` | **APROBADO** | 07/12/2026 23:16 | 08/12/2026 23:43 | fix(supervisor): resolver observaciones de QA H48 en listado, drawer, socket y pruebas |
| **CP-H48-WEB-05** | Cierre accesible del drawer lateral mediante botón `"Cerrar detalle"`, botón `X`, backdrop y tecla `Escape`, más manejo de errores `403`/`404` (CA-4) | Accesibilidad / UX | Componente / Drawer | Media | `SupervisorMisionDetalleDrawer` abierto (`role="dialog"`, `aria-modal="true"`) o fallo `403`/`404` | Clic en `"Cerrar detalle"`, clic en `aria-label="Cerrar panel de detalle"`, clic en backdrop, `keydown` `Escape` y respuestas `403`/`404` | Invoca `onCerrar` sin propagar clic del `<aside>` y despliega mensajes específicos de `"Misión No Encontrada"` (`404`) o `"Acceso Restringido"` (`403`) | Verificado en `SupervisorMisionDetalleDrawer.tsx` y `SupervisorMisionDetalleDrawer.test.tsx` (`5/5` pass incluyendo test dedicado `Escape` + `404`/`403`) | **APROBADO** | 07/12/2026 23:16 | 08/12/2026 23:43 | fix(supervisor): resolver observaciones de QA H48 en listado, drawer, socket y pruebas |
| **CP-H48-WEB-06** | Filtrado combinado `AND` por estado de misión (`6` estados), tipo de misión, delegación territorial y buscador de texto con reseteo a `page=1` (CA-5) | Funcional / H34 | Filtros / Hook | Crítica | `SupervisorMisionesFiltros` montado con catálogos de delegaciones | Selección simultánea de estado `CANCELADA`, tipo `RECUPERACION`, delegación `Costa` y texto `'Collico'` | Propaga `{ estado: 'CANCELADA', tipoMision: 'RECUPERACION', delegacion: 'Costa', busqueda: 'Collico', page: 1 }` hacia `misionesService.listar` | Verificado en `SupervisorMisionesFiltros.tsx`, `useMisiones.ts`, `misionesService.ts` y `SupervisorMisionesPage.test.tsx` (`aplica filtros combinados...`) | **APROBADO** | 07/12/2026 23:16 | 08/12/2026 23:43 | fix(supervisor): resolver observaciones de QA H48 en listado, drawer, socket y pruebas |
| **CP-H48-WEB-07** | Integración de buscador de texto con debounce de `300 ms`, selector Evento ATP, paginación y `ActiveFilterChips` en barra de filtros (CA-5) | Funcional / UX | Componente / Filtros | Alta | `SupervisorMisionesFiltros` montado con `FilterSearchInput` y `listarEventosAtp` | `debounceMs={300}`, `eventoAtpId: 'atp-1'`, `Página siguiente` (`page: 2`) y botón `"Ver detalle"` | Emite `busqueda` tras `300 ms`, filtra por Evento ATP activo, pagina registros y permite abrir el detalle desde la tabla | Verificado en `SupervisorMisionesFiltros.tsx` y `SupervisorMisionesPage.test.tsx` (`permite abrir el drawer desde la tabla, paginar y filtrar por Evento ATP`) | **APROBADO** | 07/12/2026 23:16 | 08/12/2026 23:43 | fix(supervisor): resolver observaciones de QA H48 en listado, drawer, socket y pruebas |
| **CP-H48-WEB-08** | Despliegue del componente `EmptyState` cuando no existen misiones registradas o coincidentes con los filtros (CA-6) | Funcional / UX | Componente / Tabla | Alta | Respuesta `200 OK` con `data: []` y `cargando: false` sin error HTTP activo | `misiones: []` con `hayFiltrosActivos: false` y variante filtrada `estado: 'EN_CURSO'` (`hayFiltrosActivos: true`) | Renderiza `<EmptyState />` institucional sin tabla vacía, muestra `"No hay misiones coincidentes"` con filtros activos y restablece al pulsar `"Limpiar filtros"` | Verificado en `SupervisorMisionesTabla.tsx` y `SupervisorMisionesPage.test.tsx` (`renderiza EmptyState institucional sin filtros y EmptyState filtrado con Limpiar filtros`) | **APROBADO** | 07/12/2026 23:16 | 08/12/2026 23:43 | fix(supervisor): resolver observaciones de QA H48 en listado, drawer, socket y pruebas |
| **CP-H48-WEB-09** | Control de acceso RBAC fail-closed por permiso `misiones:leer`, manejo de `403 Forbidden` y registro en `SimulatedSessionContext` / `AccesoDenegadoState` (CA-7) | Seguridad / RBAC | Vista / Seguridad | Crítica | Usuario sin permiso `misiones:leer` (`CALL_CENTER`) o respuesta HTTP `403` del servidor | `renderConUsuario([], 'CALL_CENTER', 'Operador Call Center')`, respuesta `403` de `listar` y `DICCIONARIO_PERMISOS_LEGIBLES['misiones:leer']` | Bloquea el llamado inicial sin permiso, renderiza `AccesoDenegadoState` ante `403` del API y ofrece regreso seguro a `/gestion` | Verificado en `page.tsx`, `AccesoDenegadoState.tsx`, `SimulatedSessionContext.tsx` y `SupervisorMisionesPage.test.tsx` (`7/7` pass) | **APROBADO** | 07/12/2026 23:16 | 08/12/2026 23:43 | feat(supervisor): implementar vista de listado de misiones solo lectura y drawer de inspección (H48) |
| **CP-H48-WEB-10** | Visibilidad condicional del módulo `Supervisión de Misiones` en `AppSidebar` y `GestionModulosGrid` para usuarios con `misiones:leer` (CA-7) | Seguridad / Navegación | Layout / Menú | Alta | Sesiones `SUPERVISOR` (`misiones:leer`) y `CALL_CENTER` (`incidentes:avisos:leer`) | `NAV_GROUPS` (`estrategico -> supervisor-misiones`) y `MODULOS_SISTEMA` (`badge: 'Solo lectura'`) | `SUPERVISOR` visualiza `Estratégico -> Supervisión de Misiones` (`/gestion/supervisor/misiones`) y tarjeta en `/gestion`; roles sin permiso no la ven | Verificado en `navItems.ts`, `GestionModulosGrid.tsx` y `AppSidebar.test.tsx` (`6/6` pass, incluyendo caso `-t "Supervisión de Misiones"`) | **APROBADO** | 07/12/2026 23:16 | 08/12/2026 23:43 | feat(supervisor): implementar vista de listado de misiones solo lectura y drawer de inspección (H48) |
| **CP-H48-WEB-11** | Paridad total del contrato OpenAPI en `src/types/api-generated.d.ts` frente a `sgrai-api` `v0.13.0` (`GET /api/misiones` y `GET /api/misiones/{id}`) (CA-1, CA-2) | Contrato / Tipos | Repositorio / Tipos | Crítica | Esquema OpenAPI regenerado desde `../api/src/lib/openapi/index.ts` tras `fix(misiones)` | `generarOpenAPISpec()` -> `openapi-typescript` -> `diff -u src/types/api-generated.d.ts` | Contrato tipado incluye `eventoPrevencion`, `eventoAtp`, `recuperacion.nombre`, `security: BearerAuth` y `403` con `0` diferencias frente al backend | `diff -u` arrojó exactamente `0` líneas de diferencia contra `SGRAI API 0.13.0` y `misionesService.test.ts` aprueba `14/14` | **APROBADO** | 07/12/2026 23:16 | 08/12/2026 23:43 | fix(supervisor): resolver observaciones de QA H48 en listado, drawer, socket y pruebas |
| **CP-H48-WEB-12** | Validación de permisos RBAC `misiones:leer`, migración `093` para `SUPERVISOR`, consulta Kysely unificada, orden semántico por prioridad y detalle completo en `sgrai-api` (CA-1, CA-7) | Contrato / Backend | API / Migración | Crítica | Repositorio `../api` en rama `feature/h48-listado-misiones-supervisor` tras `fix(misiones)` | `8` suites Vitest de `../api` (`route.test.ts`, `[id]/route.test.ts`, `mision-listado*`, `mision.schema*`, `mision.service*`, `openapi.json`, `093`) y `-t "H48"` | `GET /api/misiones` y `/api/misiones/{id}` exigen `Bearer` + `misiones:leer`, filtran por `delegacion.id` efectiva, ordenan prioridad semánticamente y exponen contexto completo | `8/8` archivos (`69/69` tests) aprobados en `1.61s` y filtro `-t "H48"` con `11/11` tests (`7/148` archivos) aprobados en `sgrai-api` | **APROBADO** | 07/12/2026 23:16 | 08/12/2026 23:43 | fix(misiones): resolver observaciones de QA H48 en listado, detalle y OpenAPI |
| **CP-H48-WEB-13** | Conformidad con guía visual municipal (`GEMINI.md`: `border-radius: 0px`, `lucide-react`, `0` emojis, sin `style={{}}`, sin `next/font/google`) y entrega de manual H48 | Estándar UI / Docs | Estático / Docs | Media | Escaneo de código fuente tras `fix(supervisor)`, CSS Modules y manual `H48` | `grep -rn "next/font/google" src`, `grep -rn "style={{"`, análisis Unicode `/\p{Extended_Pictographic}/gu` y revisión de `H48-listado-misiones-supervisor.md` | Cero imports de Google Fonts, `0` estilos inline, `0` emojis en los `8` archivos auditados, esquinas rectas `0px` y manual institucional válido | `OK: sin Google Fonts`, `NO_INLINE_STYLES`, `TOTAL_EMOJIS: 0`, `border-radius: var(--radius-none, 0px)` y manual (`66` líneas) conforme | **APROBADO** | 07/12/2026 23:16 | 08/12/2026 23:43 | docs(manuals): agregar manual de usuario de supervisión de misiones (H48) |
| **CP-H48-WEB-14** | Convergencia Git con `origin/develop`, compilación limpia (`tsc`, `eslint`, `next build --webpack`) y regresión completa Vitest | Integración / CI | Sistema | Crítica | Rama `feature/h48-listado-misiones-supervisor` actualizada frente a `origin/develop` | `git merge-tree --write-tree origin/develop HEAD`, `npx tsc --noEmit`, `npm run lint`, `npm test`, `npx next build --webpack` | `0` conflictos de fusión, `0` errores TS/ESLint, `100%` de suites Vitest en verde y compilación exitosa de rutas de producción | `git merge-tree` `0` conflictos (`web` y `api`), `tsc` `0` errores, `eslint` `0` errores, Vitest `179/179` archivos (`1404/1404` tests) y `next build` `52/52` rutas | **APROBADO** | 07/12/2026 23:16 | 08/12/2026 23:43 | fix(supervisor): resolver observaciones de QA H48 en listado, drawer, socket y pruebas |

---

## 4. Bloque TSV

````tsv
ID Caso	Título del Caso de Prueba	Tipo de Prueba	Nivel	Prioridad	Precondición	Datos de Prueba (Payload / Headers / Query)	Resultado Esperado	Resultado Obtenido	Estado	Fecha / Hora Ejecución	Fecha / Hora Re-Test	Solución / Commit
BUG-H48-WEB-01	Supresión de falso EmptyState ante errores HTTP/red no-403 y eliminación de destello transitorio al hidratar sesión	Resiliencia / UX	Página / Hook	Alta	Vista /gestion/supervisor/misiones con sesión SUPERVISOR hidratándose o GET /api/misiones respondiendo error 500	Respuesta { exito: false, codigoError: 500, mensaje: 'Error 500 al consultar misiones.' } y transición cargandoAuth: true -> false	Al fallar GET /api/misiones debe mostrarse solo el estado de error con "Reintentar" sin "No existen misiones registradas", y no debe destellar EmptyState previo al primer fetch	page.tsx renderiza supervisor-misiones-error exclusivo sin tabla ni EmptyState, y useMisiones usa haConsultado + limpieza de misiones ante error (3 tests BUG-H48-WEB-01 pass)	CORREGIDO	07/12/2026 23:16	08/12/2026 23:43	fix(supervisor): resolver observaciones de QA H48 en listado, drawer, socket y pruebas
BUG-H48-WEB-02	Contexto correcto en SupervisorMisionDetalleDrawer para RECUPERACION / PREVENCION, despliegue de recuperacion.recursos y limpieza de estado residual al reabrir	Funcional / ICS	Componente / Drawer	Alta	Drawer abierto sobre misión RECUPERACION (incidente: null, prevencion: null, recuperacion con recursos) o PREVENCION (eventoPrevencion) y reapertura secuencial	Misión REC-2026-0001 (recursos, reportePatrulla, eventoAtp), misión PREV-2026-9005 y key={misionSeleccionadaId ?? 'closed'}	Omitir encabezado preventivo erróneo, desplegar eventoPrevencion, eventoAtp, recuperacion.recursos y reportePatrulla completo, y limpiar estado previo al reabrir	MisionContextoSection adapta contexto, el drawer renderiza eventoAtp, eventoPrevencion, recursos y consumos de recuperación, y reinicia estado por key (2 tests BUG-H48-WEB-02 + 74/74 Mando pass)	CORREGIDO	07/12/2026 23:16	08/12/2026 23:43	fix(supervisor): resolver observaciones de QA H48 en listado, drawer, socket y pruebas
BUG-H48-WEB-03	Formateo institucional de tipoAfectacion en tabla/cabecera de drawer, Chip size="md" en cabecera y eliminación de estilos inline	Estándar UI / Presentación	Componente	Media	Misión vinculada a incidente con tipoAfectacion: 'CAIDA_ARBOL' renderizada en tabla y cabecera del drawer	incidenteTipoAfectacion: 'CAIDA_ARBOL', mision.incidente.tipoAfectacion: 'CAIDA_ARBOL', chips de cabecera en SupervisorMisionDetalleDrawer	Mostrar "Caída de Árbol" vía formatearTipologia(), chips de cabecera en size="md" (GEMINI.md § 3) y estilos encapsulados en CSS Modules	Tabla y h2 del drawer despliegan "Caída de Árbol", los 4 chips de cabecera usan size="md" y grep confirma NO_INLINE_STYLES (BUG-H48-WEB-03 pass)	CORREGIDO	07/12/2026 23:16	08/12/2026 23:43	fix(supervisor): resolver observaciones de QA H48 en listado, drawer, socket y pruebas
BUG-H48-WEB-04	Deduplicación de salas Socket en useMisiones, actualización de fechaInicio en vivo y consistencia de Authorization/x-user-id en obtenerDetalle	Tiempo Real / Red	Hook / DAL	Media	useMisiones activo en vista Supervisor (rooms: ['supervisor']) recibiendo mision:asignada/mision:actualizada (EN_CURSO) y llamada a obtenerDetalle	Ráfaga de 3 eventos mision:asignada, mision:actualizada con estado: 'EN_CURSO', fechaInicio y token en localStorage	Suscripción solo a sala supervisor con debounce 150 ms (1 recarga), actualización en vivo de fechaInicio y paridad de respaldo Authorization en obtenerDetalle	Verificado en useMisiones.ts, misionesService.ts (obtenerTokenSesion()) y 2 tests BUG-H48-WEB-04 aprobados en useMisiones.test.ts y misionesService.test.ts	CORREGIDO	07/12/2026 23:16	08/12/2026 23:43	fix(supervisor): resolver observaciones de QA H48 en listado, drawer, socket y pruebas
BUG-H48-WEB-05	Completitud de pruebas unitarias/integración HU-48 (búsqueda de texto, drawer, EmptyState con filtros, errores, tipos ICS) y validación documental H48	Calidad / Docs	Suite / Docs	Media	Ejecución de suites HU-48 ampliadas e inspección de docs/manuals/H48-listado-misiones-supervisor.md	SupervisorMisionesPage.test.tsx (7), SupervisorMisionDetalleDrawer.test.tsx (5), useMisiones.test.ts (4), misionesService.test.ts (14)	Cobertura completa de buscador busqueda, apertura de drawer desde tabla, EmptyState filtrado, errores 403/500/404 y variantes ICS, más manual institucional válido	Suites focalizadas amplían de 26 a 36 tests (100% pass) cubriendo todos los flujos y casos negativos; manual H48 completo con 0 emojis (capturas opcionales en staging)	CORREGIDO	07/12/2026 23:16	08/12/2026 23:43	fix(supervisor): resolver observaciones de QA H48 en listado, drawer, socket y pruebas
CP-H48-WEB-01	Provisión de ruta /gestion/supervisor/misiones consumiendo GET /api/misiones bajo estándar H34 (CA-1)	Funcional / Contrato	Vista / Hook	Crítica	Sesión SUPERVISOR autenticada con permiso misiones:leer	Navegación a /gestion/supervisor/misiones, initialLimit: 20, rooms: ['supervisor'], opciones [10, 20, 50] en Pagination	Renderiza Breadcrumbs, PageTitleCard con chip "Solo lectura", invoca GET /api/misiones con page=1&limit=20 y muestra controles H34	Verificado en page.tsx, useMisiones.ts, SupervisorMisionesPage.test.tsx (7/7 pass) y build next build --webpack (52/52 rutas)	APROBADO	07/12/2026 23:16	08/12/2026 23:43	feat(supervisor): implementar vista de listado de misiones solo lectura y drawer de inspección (H48)
CP-H48-WEB-02	Visualización en tabla de columnas obligatorias y tipos de misión ICS (VERIFICACION, ATENCION_CUADRILLA, PREVENCION, RECUPERACION) (CA-2)	Funcional / UI	Componente / Tabla	Crítica	Respuesta 200 OK con misiones de los 4 tipos tácticos y estados EN_CURSO, COMPLETADA, DESPACHADA, CANCELADA, RECHAZADA	Registros MIS-2026-0001 a MIS-2026-0004 (Patrulla Norte 1, Cuadrilla Sur 1, EPREV-2026-001, REC-2026-001, tipología CAIDA_ARBOL)	Despliega Código, Tipo de Misión, Incidente o Evento Asociado formateado, Unidad Asignada, Delegación, Estado, Fecha de Inicio, Fecha de Cierre e Inspección	Verificado en SupervisorMisionesTabla.tsx y SupervisorMisionesPage.test.tsx: muestra los 4 tipos ICS, tipología legible, unidades, chips semánticos y "Sin iniciar"	APROBADO	07/12/2026 23:16	08/12/2026 23:43	feat(supervisor): implementar vista de listado de misiones solo lectura y drawer de inspección (H48)
CP-H48-WEB-03	Cumplimiento estricto de modo solo lectura sin acciones de reasignación, despacho, edición, cancelación o cierre (CA-3)	Seguridad / Negocio	Vista / Drawer	Crítica	Vista de listado y drawer lateral renderizados con usuario SUPERVISOR	Inspección DOM de SupervisorMisionesPage y SupervisorMisionDetalleDrawer sobre misiones RECHAZADA, EN_CURSO, RECUPERACION y PREVENCION	Cero botones o controles para despachar, reasignar, editar, cancelar o cerrar misiones; ausencia de endpoints POST/PATCH/DELETE en componentes	Verificado por inspección completa de código tras fix(supervisor) y aserciones negativas en SupervisorMisionesPage.test.tsx y SupervisorMisionDetalleDrawer.test.tsx	APROBADO	07/12/2026 23:16	08/12/2026 23:43	feat(supervisor): implementar vista de listado de misiones solo lectura y drawer de inspección (H48)
CP-H48-WEB-04	Despliegue en drawer lateral de justificación de rechazo, bitácora de hitos (mision_hito), contexto ICS e informe técnico final (reporte_terreno) (CA-4)	Funcional / Integración	Componente / Drawer	Crítica	Clic sobre fila o botón "Ver detalle" con respuesta 200 OK de GET /api/misiones/{id}	Misiones ATENCION_CUADRILLA (RECHAZADA), RECUPERACION (recursos + reportePatrulla), PREVENCION (eventoPrevencion) y VERIFICACION	Renderiza alerta drawer-justificacion-rechazo, contexto operativo real, Evento ATP, bitácora cronológica, equipo y tarjetas de informe técnico con evidencias	Verificado en SupervisorMisionDetalleDrawer.tsx y SupervisorMisionDetalleDrawer.test.tsx (5/5 pass) junto a MisionBitacoraSection y MisionReportesSection	APROBADO	07/12/2026 23:16	08/12/2026 23:43	fix(supervisor): resolver observaciones de QA H48 en listado, drawer, socket y pruebas
CP-H48-WEB-05	Cierre accesible del drawer lateral mediante botón "Cerrar detalle", botón X, backdrop y tecla Escape, más manejo de errores 403/404 (CA-4)	Accesibilidad / UX	Componente / Drawer	Media	SupervisorMisionDetalleDrawer abierto (role="dialog", aria-modal="true") o fallo 403/404	Clic en "Cerrar detalle", clic en aria-label="Cerrar panel de detalle", clic en backdrop, keydown Escape y respuestas 403/404	Invoca onCerrar sin propagar clic del aside y despliega mensajes específicos de "Misión No Encontrada" (404) o "Acceso Restringido" (403)	Verificado en SupervisorMisionDetalleDrawer.tsx y SupervisorMisionDetalleDrawer.test.tsx (5/5 pass incluyendo test dedicado Escape + 404/403)	APROBADO	07/12/2026 23:16	08/12/2026 23:43	fix(supervisor): resolver observaciones de QA H48 en listado, drawer, socket y pruebas
CP-H48-WEB-06	Filtrado combinado AND por estado de misión (6 estados), tipo de misión, delegación territorial y buscador de texto con reseteo a page=1 (CA-5)	Funcional / H34	Filtros / Hook	Crítica	SupervisorMisionesFiltros montado con catálogos de delegaciones	Selección simultánea de estado CANCELADA, tipo RECUPERACION, delegación Costa y texto 'Collico'	Propaga { estado: 'CANCELADA', tipoMision: 'RECUPERACION', delegacion: 'Costa', busqueda: 'Collico', page: 1 } hacia misionesService.listar	Verificado en SupervisorMisionesFiltros.tsx, useMisiones.ts, misionesService.ts y SupervisorMisionesPage.test.tsx (aplica filtros combinados...)	APROBADO	07/12/2026 23:16	08/12/2026 23:43	fix(supervisor): resolver observaciones de QA H48 en listado, drawer, socket y pruebas
CP-H48-WEB-07	Integración de buscador de texto con debounce de 300 ms, selector Evento ATP, paginación y ActiveFilterChips en barra de filtros (CA-5)	Funcional / UX	Componente / Filtros	Alta	SupervisorMisionesFiltros montado con FilterSearchInput y listarEventosAtp	debounceMs=300, eventoAtpId: 'atp-1', Página siguiente (page: 2) y botón "Ver detalle"	Emite busqueda tras 300 ms, filtra por Evento ATP activo, pagina registros y permite abrir el detalle desde la tabla	Verificado en SupervisorMisionesFiltros.tsx y SupervisorMisionesPage.test.tsx (permite abrir el drawer desde la tabla, paginar y filtrar por Evento ATP)	APROBADO	07/12/2026 23:16	08/12/2026 23:43	fix(supervisor): resolver observaciones de QA H48 en listado, drawer, socket y pruebas
CP-H48-WEB-08	Despliegue del componente EmptyState cuando no existen misiones registradas o coincidentes con los filtros (CA-6)	Funcional / UX	Componente / Tabla	Alta	Respuesta 200 OK con data: [] y cargando: false sin error HTTP activo	misiones: [] con hayFiltrosActivos: false y variante filtrada estado: 'EN_CURSO' (hayFiltrosActivos: true)	Renderiza EmptyState institucional sin tabla vacía, muestra "No hay misiones coincidentes" con filtros activos y restablece al pulsar "Limpiar filtros"	Verificado en SupervisorMisionesTabla.tsx y SupervisorMisionesPage.test.tsx (renderiza EmptyState institucional sin filtros y EmptyState filtrado con Limpiar filtros)	APROBADO	07/12/2026 23:16	08/12/2026 23:43	fix(supervisor): resolver observaciones de QA H48 en listado, drawer, socket y pruebas
CP-H48-WEB-09	Control de acceso RBAC fail-closed por permiso misiones:leer, manejo de 403 Forbidden y registro en SimulatedSessionContext / AccesoDenegadoState (CA-7)	Seguridad / RBAC	Vista / Seguridad	Crítica	Usuario sin permiso misiones:leer (CALL_CENTER) o respuesta HTTP 403 del servidor	renderConUsuario([], 'CALL_CENTER', 'Operador Call Center'), respuesta 403 de listar y DICCIONARIO_PERMISOS_LEGIBLES['misiones:leer']	Bloquea el llamado inicial sin permiso, renderiza AccesoDenegadoState ante 403 del API y ofrece regreso seguro a /gestion	Verificado en page.tsx, AccesoDenegadoState.tsx, SimulatedSessionContext.tsx y SupervisorMisionesPage.test.tsx (7/7 pass)	APROBADO	07/12/2026 23:16	08/12/2026 23:43	feat(supervisor): implementar vista de listado de misiones solo lectura y drawer de inspección (H48)
CP-H48-WEB-10	Visibilidad condicional del módulo Supervisión de Misiones en AppSidebar y GestionModulosGrid para usuarios con misiones:leer (CA-7)	Seguridad / Navegación	Layout / Menú	Alta	Sesiones SUPERVISOR (misiones:leer) y CALL_CENTER (incidentes:avisos:leer)	NAV_GROUPS (estrategico -> supervisor-misiones) y MODULOS_SISTEMA (badge: 'Solo lectura')	SUPERVISOR visualiza Estratégico -> Supervisión de Misiones (/gestion/supervisor/misiones) y tarjeta en /gestion; roles sin permiso no la ven	Verificado en navItems.ts, GestionModulosGrid.tsx y AppSidebar.test.tsx (6/6 pass, incluyendo caso -t "Supervisión de Misiones")	APROBADO	07/12/2026 23:16	08/12/2026 23:43	feat(supervisor): implementar vista de listado de misiones solo lectura y drawer de inspección (H48)
CP-H48-WEB-11	Paridad total del contrato OpenAPI en src/types/api-generated.d.ts frente a sgrai-api v0.13.0 (GET /api/misiones y GET /api/misiones/{id}) (CA-1, CA-2)	Contrato / Tipos	Repositorio / Tipos	Crítica	Esquema OpenAPI regenerado desde ../api/src/lib/openapi/index.ts tras fix(misiones)	generarOpenAPISpec() -> openapi-typescript -> diff -u src/types/api-generated.d.ts	Contrato tipado incluye eventoPrevencion, eventoAtp, recuperacion.nombre, security: BearerAuth y 403 con 0 diferencias frente al backend	diff -u arrojó exactamente 0 líneas de diferencia contra SGRAI API 0.13.0 y misionesService.test.ts aprueba 14/14	APROBADO	07/12/2026 23:16	08/12/2026 23:43	fix(supervisor): resolver observaciones de QA H48 en listado, drawer, socket y pruebas
CP-H48-WEB-12	Validación de permisos RBAC misiones:leer, migración 093 para SUPERVISOR, consulta Kysely unificada, orden semántico por prioridad y detalle completo en sgrai-api (CA-1, CA-7)	Contrato / Backend	API / Migración	Crítica	Repositorio ../api en rama feature/h48-listado-misiones-supervisor tras fix(misiones)	8 suites Vitest de ../api (route.test.ts, [id]/route.test.ts, mision-listado*, mision.schema*, mision.service*, openapi.json, 093) y -t "H48"	GET /api/misiones y /api/misiones/{id} exigen Bearer + misiones:leer, filtran por delegacion.id efectiva, ordenan prioridad semánticamente y exponen contexto completo	8/8 archivos (69/69 tests) aprobados en 1.61s y filtro -t "H48" con 11/11 tests (7/148 archivos) aprobados en sgrai-api	APROBADO	07/12/2026 23:16	08/12/2026 23:43	fix(misiones): resolver observaciones de QA H48 en listado, detalle y OpenAPI
CP-H48-WEB-13	Conformidad con guía visual municipal (GEMINI.md: border-radius: 0px, lucide-react, 0 emojis, sin style={{}}, sin next/font/google) y entrega de manual H48	Estándar UI / Docs	Estático / Docs	Media	Escaneo de código fuente tras fix(supervisor), CSS Modules y manual H48	grep -rn "next/font/google" src, grep -rn "style={{", análisis Unicode /\p{Extended_Pictographic}/gu y revisión de H48-listado-misiones-supervisor.md	Cero imports de Google Fonts, 0 estilos inline, 0 emojis en los 8 archivos auditados, esquinas rectas 0px y manual institucional válido	OK: sin Google Fonts, NO_INLINE_STYLES, TOTAL_EMOJIS: 0, border-radius: var(--radius-none, 0px) y manual (66 líneas) conforme	APROBADO	07/12/2026 23:16	08/12/2026 23:43	docs(manuals): agregar manual de usuario de supervisión de misiones (H48)
CP-H48-WEB-14	Convergencia Git con origin/develop, compilación limpia (tsc, eslint, next build --webpack) y regresión completa Vitest	Integración / CI	Sistema	Crítica	Rama feature/h48-listado-misiones-supervisor actualizada frente a origin/develop	git merge-tree --write-tree origin/develop HEAD, npx tsc --noEmit, npm run lint, npm test, npx next build --webpack	0 conflictos de fusión, 0 errores TS/ESLint, 100% de suites Vitest en verde y compilación exitosa de rutas de producción	git merge-tree 0 conflictos (web y api), tsc 0 errores, eslint 0 errores, Vitest 179/179 archivos (1404/1404 tests) y next build 52/52 rutas	APROBADO	07/12/2026 23:16	08/12/2026 23:43	fix(supervisor): resolver observaciones de QA H48 en listado, drawer, socket y pruebas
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

**Salida real observada en Re-Test (`08/12/2026 23:36`):**
```text
 ✓ src/services/__tests__/misionesService.test.ts (14 tests) 25ms
 ✓ src/hooks/__tests__/useMisiones.test.ts (4 tests) 604ms
 ✓ src/components/layout/__tests__/AppSidebar.test.tsx (6 tests) 370ms
 ✓ src/components/supervisor/misiones/__tests__/SupervisorMisionDetalleDrawer.test.tsx (5 tests) 397ms
 ✓ src/components/supervisor/misiones/__tests__/SupervisorMisionesPage.test.tsx (7 tests) 1299ms

 Test Files  5 passed (5)
      Tests  36 passed (36)
   Duration  3.29s
```

#### Comando 2: Regresión de componentes compartidos en Centro de Mando (`MisionContextoSection` y `useMisiones`)
```bash
npm test -- src/components/mando/mision/__tests__/ src/components/mando/__tests__/IncidenteDetalleDrawer.test.tsx
```

**Salida real observada en Re-Test (`08/12/2026 23:42`):**
```text
 ✓ src/components/mando/mision/__tests__/MisionDetalleModal.test.tsx (33 tests) 1688ms
 ✓ src/components/mando/__tests__/IncidenteDetalleDrawer.test.tsx (41 tests) 2735ms

 Test Files  2 passed (2)
      Tests  74 passed (74)
   Duration  5.18s
```

#### Comando 3: Filtros específicos por defectos `BUG-H48-WEB`, historia `H48` y menú lateral
```bash
npm test -- -t "BUG-H48-WEB"
npm test -- -t "H48"
npm test -- -t "Supervisión de Misiones"
```

**Salidas reales observadas en Re-Test (`08/12/2026 23:39` – `23:40`):**
```text
# npm test -- -t "BUG-H48-WEB"
 ✓ src/components/supervisor/misiones/__tests__/SupervisorMisionesPage.test.tsx (7 tests | 5 skipped) 941ms
 ✓ src/hooks/__tests__/useMisiones.test.ts (4 tests | 2 skipped) 345ms
 ✓ src/components/supervisor/misiones/__tests__/SupervisorMisionDetalleDrawer.test.tsx (5 tests | 2 skipped) 496ms
 ✓ src/services/__tests__/misionesService.test.ts (14 tests | 13 skipped) 23ms
 Test Files  4 passed | 175 skipped (179)
      Tests  8 passed | 1396 skipped (1404)
   Duration  30.12s

# npm test -- -t "H48"
 ✓ src/services/__tests__/misionesService.test.ts (14 tests | 13 skipped) 36ms
 ✓ src/hooks/__tests__/useMisiones.test.ts (4 tests | 2 skipped) 385ms
 ✓ src/components/supervisor/misiones/__tests__/SupervisorMisionDetalleDrawer.test.tsx (5 tests) 1435ms
 ✓ src/components/supervisor/misiones/__tests__/SupervisorMisionesPage.test.tsx (7 tests) 3276ms
 Test Files  4 passed | 175 skipped (179)
      Tests  15 passed | 1389 skipped (1404)
   Duration  36.39s

# npm test -- -t "Supervisión de Misiones"
 ✓ src/components/layout/__tests__/AppSidebar.test.tsx (6 tests | 5 skipped) 174ms
 Test Files  1 passed | 178 skipped (179)
      Tests  1 passed | 1403 skipped (1404)
   Duration  31.72s
```

#### Comando 4: Suite global completa de `sgrai-web`
```bash
npm test
```

**Salida real observada en Re-Test (`08/12/2026 23:42`):**
```text
 Test Files  179 passed (179)
      Tests  1404 passed (1404)
   Duration  45.52s
```

---

### 5.2. Verificación Estática, Build de Producción, Convergencia Git y Guía Visual

```bash
git merge-tree --write-tree origin/develop HEAD
npx tsc --noEmit
npm run lint
npx next build --webpack
grep -rn "next/font/google" src || echo "OK: sin Google Fonts"
grep -rn "style={{" src/components/supervisor/misiones/ "src/app/(gestion)/gestion/supervisor/misiones/" || echo "NO_INLINE_STYLES"
node -e "const fs=require('fs'); const files=['docs/manuals/H48-listado-misiones-supervisor.md','src/app/(gestion)/gestion/supervisor/misiones/page.tsx','src/components/supervisor/misiones/SupervisorMisionesFiltros.tsx','src/components/supervisor/misiones/SupervisorMisionesTabla.tsx','src/components/supervisor/misiones/SupervisorMisionDetalleDrawer.tsx','src/components/mando/mision/MisionContextoSection.tsx','src/hooks/useMisiones.ts','src/services/misionesService.ts']; let total=0; for(const f of files){const c=fs.readFileSync(f,'utf8'); const m=c.match(/\p{Extended_Pictographic}/gu)||[]; total+=m.length;} console.log('TOTAL_EMOJIS:', total);"
```

**Salidas reales observadas en Re-Test (`08/12/2026 23:37` – `23:38`):**
```text
git merge-tree --write-tree origin/develop HEAD -> 79ac629bd80d7e40066039c33587b6d30b9a0d53 (0 conflictos, exit 0)
npx tsc --noEmit                               -> 0 errores (exit 0)
npm run lint                                   -> 0 errors, 5 warnings preexistentes en develop (exit 0)
npx next build --webpack                       -> Compiled successfully in 9.0s | Finished TypeScript in 13.8s | Generating static pages (52/52) incluyendo /gestion/supervisor/misiones (exit 0)
grep -rn "next/font/google" src                -> OK: sin Google Fonts
grep -rn "style={{" ...                        -> NO_INLINE_STYLES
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

**Salida real observada en Re-Test (`08/12/2026 23:36`):**
```text
SGRAI API 0.13.0
GET /api/misiones query params: page, limit, estado, tipoMision, prioridad, delegacionId, incidenteId, cuadrillaId, patrullaId, eventoAtpId, busqueda, ordenarPor, orden
GET /api/misiones/{id} responses: 200, 400, 401, 403, 404, 500
diff -u src/types/api-generated.d.ts /tmp/api-generated-h48.d.ts | wc -l -> 0
```

#### Paso 2: Verificación de handlers HTTP, esquemas, repositorio, migración RBAC `093` y servicio en `sgrai-api`
```bash
npm --prefix ../api test -- \
  src/app/api/misiones/__tests__/route.test.ts \
  "src/app/api/misiones/[id]/__tests__/route.test.ts" \
  src/modules/misiones/__tests__/mision-listado.test.ts \
  src/modules/misiones/__tests__/mision-listado.repository.test.ts \
  src/modules/misiones/__tests__/mision.schema.test.ts \
  src/modules/misiones/__tests__/mision.service.test.ts \
  src/app/openapi.json/__tests__/route.test.ts \
  src/lib/db/migrations/__tests__/093_permiso_misiones_leer_supervisor_e_indices.test.ts

npm --prefix ../api test -- -t "H48"
git -C ../api merge-tree --write-tree origin/develop HEAD
```

**Salidas reales observadas en Re-Test (`08/12/2026 23:37`):**
```text
# Suites focalizadas HU-48 en sgrai-api
 ✓ src/lib/db/migrations/__tests__/093_permiso_misiones_leer_supervisor_e_indices.test.ts (3 tests) 6ms
 ✓ src/modules/misiones/__tests__/mision-listado.repository.test.ts (2 tests) 11ms
 ✓ src/modules/misiones/__tests__/mision-listado.test.ts (10 tests) 15ms
 ✓ src/modules/misiones/__tests__/mision.schema.test.ts (16 tests) 36ms
 ✓ src/app/api/misiones/[id]/__tests__/route.test.ts (8 tests) 33ms
 ✓ src/app/api/misiones/__tests__/route.test.ts (18 tests) 60ms
 ✓ src/modules/misiones/__tests__/mision.service.test.ts (11 tests) 18ms
 ✓ src/app/openapi.json/__tests__/route.test.ts (1 test) 278ms
 Test Files  8 passed (8) | Tests  69 passed (69) | Duration 1.61s

# Filtro -t "H48" en sgrai-api
 Test Files  7 passed | 141 skipped (148) | Tests  11 passed | 1482 skipped (1493) | Duration 11.43s

# Convergencia Git en sgrai-api
git -C ../api merge-tree --write-tree origin/develop HEAD -> 02d505e9ab69c54081577b19ca9dd9f52772e2bb (0 conflictos)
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

**Estado observado en el entorno de Re-Test (`08/12/2026 23:36`):**
```text
curl -s -o /dev/null -w "HTTP_3001:%{http_code}\n" http://localhost:3001/openapi.json -> HTTP_3001:000
curl -s -o /dev/null -w "HTTP_4001:%{http_code}\n" http://localhost:4001/openapi.json -> HTTP_4001:000
```
*Nota de entorno:* Durante la ejecución del Re-Test el servicio HTTP local `sgrai-api` (`:3001` y `:4001`) permaneció apagado (`HTTP:000`), por lo que la verificación contractual de los endpoints `GET /api/misiones` y `GET /api/misiones/{id}` se sustentó en las `8` suites Vitest (`69/69` tests) y en la generación/paridad exacta OpenAPI de `sgrai-api` (`0` líneas de diferencia).

---

## 6. Matriz de Trazabilidad de Criterios de Aceptación (HU-48)

| Criterio de Aceptación (CA) | Casos Asociados | Estado Re-Test | Verificación Técnica Final |
| :--- | :--- | :---: | :--- |
| **CA-1:** Vista de listado en `/gestion/supervisor/misiones` que consuma `GET /api/misiones` bajo el estándar H34. | `CP-H48-WEB-01`, `CP-H48-WEB-11`, `CP-H48-WEB-12`, `BUG-H48-WEB-01`, `BUG-H48-WEB-04` | **Cumple** | Ruta compilada en Next.js (`52/52`), manejo exclusivo de errores sin falso `EmptyState`, sin destello al hidratar auth, suscripción WS deduplicada (`rooms: ['supervisor']` + debounce `150 ms`) y `0` diferencias OpenAPI. |
| **CA-2:** Tabla presenta Código, Tipo de misión (`VERIFICACION`, `ATENCION_CUADRILLA`, `PREVENCION`, `RECUPERACION`), Incidente o evento asociado, Unidad asignada, Estado (`6` estados), Fecha de inicio y Fecha de cierre. | `CP-H48-WEB-02`, `CP-H48-WEB-11`, `BUG-H48-WEB-03`, `BUG-H48-WEB-04` | **Cumple** | Todas las columnas e íconos institucionales operativos, tipología formateada con `formatearTipologia()`, sincronización en vivo de `fechaInicio` y estilos sin atributos inline. |
| **CA-3:** Modo de solo lectura estricto: la interfaz no debe permitir reasignar, cancelar o cerrar misiones. | `CP-H48-WEB-03` | **Cumple** | Cero controles de mutación en página, filtros, tabla y drawer; solo lectura certificada por aserciones negativas y revisión de código. |
| **CA-4:** Al hacer clic en una misión se despliega un drawer lateral con justificación de rechazo, hitos (`mision_hito`) e informe técnico final (`reporte_terreno`). | `CP-H48-WEB-04`, `CP-H48-WEB-05`, `BUG-H48-WEB-02`, `BUG-H48-WEB-03` | **Cumple** | Contexto adaptado para `RECUPERACION`, `PREVENCION` (`eventoPrevencion`), `Evento ATP`, recursos/consumos de recuperación, tipología formateada, chips `size="md"`, reseteo limpio por `key` al reabrir y cierre con `Escape`. |
| **CA-5:** Filtros por estado de misión, tipo de misión, delegación y buscador de texto. | `CP-H48-WEB-06`, `CP-H48-WEB-07`, `BUG-H48-WEB-05` | **Cumple** | Filtros combinados `AND` con debounce de `300 ms`, selector de Evento ATP, paginación `[10, 20, 50]` y cobertura automatizada completa de todos los controles en `SupervisorMisionesPage.test.tsx`. |
| **CA-6:** Si no hay misiones coincidentes, debe renderizar el componente `EmptyState`. | `CP-H48-WEB-08`, `BUG-H48-WEB-01`, `BUG-H48-WEB-05` | **Cumple** | Renderiza `EmptyState` sin filtros y variante filtrada con botón `"Limpiar filtros"`, separado estrictamente de errores `500`/red y validado en pruebas. |
| **CA-7:** El endpoint debe requerir el permiso RBAC `misiones:leer` asignado al rol `SUPERVISOR`. | `CP-H48-WEB-09`, `CP-H48-WEB-10`, `CP-H48-WEB-12` | **Cumple** | Guardas fail-closed en `page.tsx`, `navItems.ts`, `GestionModulosGrid.tsx` y `SimulatedSessionContext.tsx`; `GET /api/misiones` y `GET /api/misiones/{id}` protegidos con `BearerAuth` + `misiones:leer` y migración `093` verificada. |
