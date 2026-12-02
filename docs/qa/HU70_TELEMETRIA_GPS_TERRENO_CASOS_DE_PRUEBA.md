# Plan y Reporte de Pruebas QA — HU-70: Visualización en Tiempo Real de Telemetría GPS de Unidades en el Mapa del Centro de Mando (`sgrai-web`)

**Proyecto:** SGRAI — Sistema de Gestión de Recursos para Atención de Incidentes (DGRD Municipalidad de Valdivia)  
**Repositorio:** `sgrai-web`  
**Rama Evaluada:** `feature/H70-telemetria-gps-terreno`  
**Historia de Usuario:** HU-70 — *Transmisión en segundo plano y visualización en tiempo real de telemetría GPS de Patrullas Verificadoras y Cuadrillas Operativas en el Mapa del Centro de Mando*  
**Desarrollador Asignado:** DsAlenRupailaf  
**Auditor Técnico:** Aseguramiento de Calidad (QA Lead) — SGRAI  
**Estado de Certificación QA:** `CERTIFICADO EN RE-TEST — 5 DEFECTOS SUBSANADOS (APTO PARA INTEGRACIÓN EN DEVELOP)`  
**Fecha de Auditoría Inicial:** `28/11/2026 23:48`  
**Fecha de Re-Test:** `28/11/2026 23:58`

---

## 1. Resumen Ejecutivo de Auditoría Técnica y Re-Test

Se realizó la auditoría forense inicial (`28/11/2026 23:48`) y el ciclo de **Re-Test de verificación integral** (`28/11/2026 23:58`) sobre la rama `feature/H70-telemetria-gps-terreno` del repositorio `sgrai-web`, contrastando el cliente web con la especificación OpenAPI `0.13.0`, el servidor Socket.io autenticado y el endpoint REST `GET /api/geolocalizacion/posiciones` en ejecución real sobre `sgrai-api`.

En el Re-Test se validó la derivación directa de contratos desde `src/types/api-generated.d.ts`, la autenticación JWT en el handshake Socket.io con resolución compatible con despliegues mismo origen detrás de Caddy, la liberación inmediata de la sala `mapa` ante respuestas `401`/`403` o rechazo de handshake, el control de monotonicidad temporal y prevención de marcadores fantasma ante `telemetria:inactiva` concurrente con hidratación REST, la persistencia del manejador interactivo `"Ver Ficha de Cuadrilla"` tras refrescos de `setPopupContent`, la limpieza del círculo de precisión `L.circle` en `popupclose`, la habilitación filtrada de la pestaña **Mapa Operativo** para perfil `SUPERVISOR`, el cumplimiento de la guía visual institucional (`GEMINI.md`), el manual `docs/manuals/H70-telemetria-gps-mapa-mando.md` y la compilación completa sin errores.

Los **5 defectos** identificados en la auditoría inicial (`BUG-H70-WEB-01` al `BUG-H70-WEB-05`) fueron subsanados y verificados en Re-Test (**20 / 20 ítems aprobados o corregidos**):

| Métrica de Calidad | Auditoría Inicial (`28/11/2026 23:48`) | Re-Test Final (`28/11/2026 23:58`) | Estado Final |
| :--- | :--- | :--- | :--- |
| **Total de Ítems en Matriz** | 20 (`5` Defectos + `15` Casos de Prueba) | 20 (`5` Defectos + `15` Casos de Prueba) | **20 Evaluados** |
| **Ítems Aprobados / Corregidos** | 9 / 20 (`45.0%`) | 20 / 20 (`100.0%`) | **Cumple 100%** |
| **Ítems Abiertos / Fallidos** | 11 / 20 (`5` Bugs `ABIERTO` + `6` TCs `FALLIDO`) | 0 / 20 (`0%`) | **Sin bloqueantes** |
| **Defectos por Severidad** | `3` Altos, `2` Medios (`ABIERTO`) | `0` abiertos (`5` en estado `CORREGIDO`) | **Subsanados** |
| **Suite Focalizada BUG-H70 (`-t "BUG-H70"`)** | N/A | 8 / 8 (`6` archivos ejecutados; `30` omitidos) | **Passing** |
| **Suite Focalizada HU-70 (`-t "HU-70"`)** | 26 / 26 (`6` archivos) | 34 / 34 (`6` archivos; `2` omitidos) | **Passing** |
| **Suites HU-70 + Regresión Mando (`9` archivos)** | 40 / 41 (`KanbanBoard.rechazo.test.tsx` fallando) | 49 / 49 (`9` archivos en `2.60s`) | **Passing** |
| **Suite Global Vitest (`npm test`)** | 1101 / 1104 (`2` archivos fallidos) | 1112 / 1112 (`148 / 148` archivos en `30.34s`) | **Passing** |
| **Integración Viva REST + Socket.io (`sgrai-api`)** | Contrato verificado (`401`/`403`/`400`/`200`) | Verificado `401`/`403`/`400`/`200` + `join('mapa')` | **Cumple** |
| **Compilación TypeScript (`npx tsc --noEmit`)** | 0 errores | 0 errores (`TSC_EXIT:0`) | **Cumple** |
| **ESLint (`npm run lint`)** | 0 problemas | 0 problemas (`0` errores, `0` warnings; `LINT_EXIT:0`) | **Cumple** |
| **Build Producción (`npm run build`)** | 49 / 49 rutas compiladas | 49 / 49 rutas compiladas (`BUILD_EXIT:0`) | **Cumple** |

---

## 2. Registro Técnico de Defectos

### 2.1. Defectos Detectados en Auditoría Inicial y Verificación de Corrección (`28/11/2026 23:58`)

#### `BUG-H70-WEB-01` (Severidad: Alta — **CORREGIDO**) — Fuga de suscripción en sala `mapa` tras `403`/`401` REST, condición de carrera `telemetria:inactiva` vs fetch REST en vuelo, ausencia de monotonicidad en `telemetria:posicion` y validación WGS84 incompleta
- **Archivos intervenidos en la corrección:**
  - `src/hooks/useMapaTelemetria.ts` (`abandonarSalaMapaSiCorresponde`, `inactivasRecientesRef`, `obtenerMarcaTemporalMs`, `handlePosicionRecibida`, `handleTelemetriaInactiva`)
  - `src/services/geolocalizacionService.ts` (`esPosicionUnidadValida`)
  - `src/hooks/__tests__/useMapaTelemetria.test.ts` y `src/services/__tests__/geolocalizacionService.test.ts`
- **Descripción técnica del defecto inicial:**
  1. Al montar el mapa, `useMapaTelemetria` emitía `join('mapa')` en paralelo a la consulta REST `GET /api/geolocalizacion/posiciones`. Dado que `sgrai-api` valida JWT en el handshake de Socket.io mientras el permiso granular `misiones:leer` se valida en el endpoint REST, un usuario autenticado sin `misiones:leer` (por ejemplo, `CALL_CENTER`) recibía `ack: { ok: true }` en `mapa` y `403 Forbidden` en REST, permaneciendo suscrito a la sala `mapa` en el servidor porque el hook no emitía `leave('mapa')`.
  2. Si una unidad emitía `telemetria:inactiva` mientras una consulta REST de hidratación inicial o reconexión se encontraba en vuelo, la resolución posterior de la snapshot anterior de Redis volvía a insertar el marcador en pantalla (marcador fantasma hasta expiración de TTL 300 s).
  3. `handlePosicionRecibida` sobrescribía `posicionesPorClave[clave]` sin comparar la marca temporal contra la posición existente, permitiendo retrocesos espaciales ante tramas fuera de orden.
  4. `esPosicionUnidadValida` aceptaba coordenadas fuera del rango WGS84 (`lat` fuera de `[-90, 90]`, `lng` fuera de `[-180, 180]`) y fechas vacías o no parseables.
- **Corrección implementada y verificada en Re-Test:**
  Se incorporó `abandonarSalaMapaSiCorresponde()` para emitir `socket.emit('leave', 'mapa')` de forma inmediata ante `401`/`403` REST o rechazo de autenticación en socket; se registró `inactivasRecientesRef` para impedir la resurrección de unidades retiradas durante consultas REST en vuelo; se aplicó control de monotonicidad en `handlePosicionRecibida` mediante `obtenerMarcaTemporalMs`; y se endureció `esPosicionUnidadValida` exigiendo rangos WGS84 válidos (`[-90, 90]`, `[-180, 180]`) y marcas temporales ISO 8601 parseables. Verificado con pruebas dedicadas `BUG-H70-WEB-01`.

#### `BUG-H70-WEB-02` (Severidad: Alta — **CORREGIDO**) — Pérdida del evento clic en `"Ver Ficha de Cuadrilla"` tras actualización GPS/tick de 5 s y círculo de precisión `L.circle` huérfano al cerrar el popup
- **Archivos intervenidos en la corrección:**
  - `src/components/mando/MapaOperativoMandoInner.tsx` (`vincularBotonFichaCuadrilla`, `marker.on('popupclose')`)
  - `src/components/mando/mapaTelemetriaHelpers.ts` (`data-action="ver-cuadrilla"`, `data-cuadrilla-id`)
  - `src/components/mando/__tests__/MapaOperativoMandoInner.test.tsx`
- **Descripción técnica del defecto inicial:**
  1. Cada 5 segundos (`ahoraTickMs`) o al arribar una nueva coordenada GPS, `MapaOperativoMandoInner` actualizaba el popup mediante `existingMarker.setPopupContent(popupHtml)`. En Leaflet, `setPopupContent` reemplaza el DOM del popup abierto sin volver a disparar `popupopen`, destruyendo el listener `onclick` del botón `"Ver Ficha de Cuadrilla"` y dejándolo inoperante.
  2. Al seleccionar una unidad se dibujaba su círculo de precisión `L.circle`, pero al cerrar el popup no existía handler `popupclose` que limpiara `unidadSeleccionadaClave`, dejando el círculo superpuesto indefinidamente en el mapa.
- **Corrección implementada y verificada en Re-Test:**
  Se encapsuló la vinculación del botón en `vincularBotonFichaCuadrilla`, ejecutándola tanto en `popupopen` como inmediatamente después de `setPopupContent` para cuadrillas, y se registró `marker.on('popupclose', () => onSelectUnidadRef.current?.(null))` para retirar el círculo de precisión al cerrar la ficha cuando la capa global de precisión no está activada. Verificado con prueba `BUG-H70-WEB-02`.

#### `BUG-H70-WEB-03` (Severidad: Alta — **CORREGIDO**) — Regresión fallida en `KanbanBoard.rechazo.test.tsx`, omisión de `userId` activo al cargar patrullas y exposición de pestaña `Tablero Kanban` a perfil `SUPERVISOR`
- **Archivos intervenidos en la corrección:**
  - `src/components/mando/KanbanBoard.tsx` (`cargarPatrullas(userId)`, props de visibilidad para `KanbanViewSwitcher`)
  - `src/components/mando/KanbanViewSwitcher.tsx` (`mostrarKanban`, `mostrarMapa`, `mostrarRecuperacion`)
  - `src/components/mando/__tests__/KanbanBoard.rechazo.test.tsx` y `src/components/mando/__tests__/KanbanViewSwitcher.test.tsx`
- **Descripción técnica del defecto inicial:**
  1. La suite de regresión `KanbanBoard.rechazo.test.tsx` fallaba por timeout (`5000ms`) porque `KanbanBoard.tsx` pasó a depender de `usePermisosMando` y `patrullasService.listar` sin los mocks correspondientes en dicha suite.
  2. `cargarPatrullas` invocaba `patrullasService.listar({ page: 1, limit: 100 })` sin propagar el `userId` de sesión activa, enviando siempre el identificador por defecto del Encargado en entornos con sesión simulada.
  3. `KanbanViewSwitcher` exhibía siempre el botón `"Tablero Kanban"` incluso a usuarios `SUPERVISOR` sin permiso `incidentes:kanban`, ocasionando un rebote abrupto al intentar presionarlo.
- **Corrección implementada y verificada en Re-Test:**
  Se propagó `userId` explícitamente a `cargarPatrullas(userId)` desde el ciclo sincronizado con `useIncidentesKanban` y `handleRefrescoCompleto`; se agregaron props opcionales retrocompatibles `mostrarKanban`, `mostrarMapa` y `mostrarRecuperacion` en `KanbanViewSwitcher`; y se actualizaron los mocks en `KanbanBoard.rechazo.test.tsx`. Verificado con `KanbanBoard.rechazo.test.tsx` (`1/1`) y `KanbanViewSwitcher.test.tsx` (`5/5`, incluyendo `BUG-H70-WEB-03`).

#### `BUG-H70-WEB-04` (Severidad: Media — **CORREGIDO**) — Fallback `http://localhost:3001` en `src/lib/socket/client.ts` incompatible con despliegue Caddy mismo origen y bucle `"Reconectando..."` ante JWT expirado en `connect_error`
- **Archivos intervenidos en la corrección:**
  - `src/lib/socket/client.ts` (`resolveSocketUrl`)
  - `src/hooks/useMapaTelemetria.ts` (`esErrorAutenticacionMensaje`, `handleConnectError`)
  - `src/lib/socket/__tests__/client.test.ts` y `src/hooks/__tests__/useMapaTelemetria.test.ts`
- **Descripción técnica del defecto inicial:**
  1. Cuando `NEXT_PUBLIC_SOCKET_URL` y `NEXT_PUBLIC_API_URL` no estaban definidas en producción detrás de Caddy (mismo origen HTTPS), `getSocket()` conectaba hacia `http://localhost:3001` en el navegador, causando bloqueos Mixed Content / `ERR_CONNECTION_REFUSED`.
  2. `handleConnectError` ignoraba el objeto de error entregado por Socket.io (`"Autenticación inválida: token no válido o expirado"`), manteniendo el badge en `"Reconectando..."` de forma indefinida ante tokens expirados.
- **Corrección implementada y verificada en Re-Test:**
  Se extrajo `resolveSocketUrl()` retornando `undefined` en navegador fuera de pruebas cuando no hay URL pública configurada (conectando al origen HTTPS servido por Caddy), y `handleConnectError(err)` detecta errores de autenticación JWT para degradar de manera silenciosa a `sin_permiso` y abandonar la sala `mapa`. Verificado con pruebas `BUG-H70-WEB-04`.

#### `BUG-H70-WEB-05` (Severidad: Media — **CORREGIDO**) — Desincronización del selector `"Centrar"` al seleccionar unidad desde el mapa y omisión de estado visual durante la hidratación REST inicial
- **Archivos intervenidos en la corrección:**
  - `src/components/mando/MapaOperativoMando.tsx` (`handleSelectUnidadDesdeMapa`, renderizado de `cargandoInicial`)
  - `src/components/mando/__tests__/MapaOperativoMando.telemetria.test.tsx`
- **Descripción técnica del defecto inicial:**
  1. Hacer clic directamente sobre un marcador de unidad en el mapa actualizaba `unidadSeleccionadaClave`, pero dejaba desincronizado el `<select>` de centrado rápido (`unidadSelectManual`), provocando que el botón `"Centrar"` desplazara la vista hacia otra unidad.
  2. `cargandoInicial` proveniente de `useMapaTelemetria` no tenía representación visual en la barra de estado durante la hidratación inicial.
- **Corrección implementada y verificada en Re-Test:**
  `handleSelectUnidadDesdeMapa` sincroniza `unidadSelectManual` cuando el usuario selecciona una unidad en el mapa (sin alterar la selección del combo al cerrar popups), y la barra exhibe el chip no bloqueante `"Sincronizando..."` mientras `cargandoInicial` es verdadero. Verificado con prueba `BUG-H70-WEB-05`.

---

## 3. Matriz Consolidada de Casos de Prueba (13 Columnas)

| ID Caso | Título del Caso de Prueba | Tipo de Prueba | Nivel | Prioridad | Precondición | Datos de Prueba (Payload / Headers / Query) | Resultado Esperado | Resultado Obtenido | Estado | Fecha / Hora Ejecución | Fecha / Hora Re-Test | Solución / Commit |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **BUG-H70-WEB-01** | Liberación de sala `mapa` tras `403`/`401` REST, prevención de marcador fantasma ante `telemetria:inactiva` concurrente, monotonicidad y validación WGS84 | Seguridad / Concurrencia / Integridad | Unidad / Hook / DAL | Alta | `useMapaTelemetria` montado con socket conectado y consultas REST en vuelo o respuestas `403`/`401`; tramas GPS fuera de orden o fuera de rango WGS84. | REST `403 Forbidden`; WS `telemetria:inactiva` durante fetch REST pendiente; WS `telemetria:posicion` con `timestamp` atrasado; REST con `lat: 95.5`, `lng: -181.2`, `timestamp: 'fecha-corrupta'` | El hook emite `leave('mapa')` al recibir `403`/`401`, no resucita unidades retiradas durante fetch en vuelo, descarta tramas más antiguas y `esPosicionUnidadValida` rechaza coordenadas/fechas inválidas. | Verificado en Re-Test: `leave('mapa')` emitido ante `403`, sin resurrección tras `telemetria:inactiva`, monotonicidad preservada y rechazo WGS84/fecha inválida validado en `useMapaTelemetria.test.ts` y `geolocalizacionService.test.ts`. | CORREGIDO | 28/11/2026 23:48 | 28/11/2026 23:58 | fix(telemetria): resolver observaciones QA de HU-70 (BUG-H70-WEB-01..05) |
| **BUG-H70-WEB-02** | Persistencia del botón `"Ver Ficha de Cuadrilla"` tras refrescos `setPopupContent` y limpieza del círculo `L.circle` en `popupclose` | UI / Eventos Leaflet | Componente | Alta | Marcador de cuadrilla activa con popup abierto y tick periódico de `ahoraTickMs` (+5 s) o nueva posición GPS; luego cierre de popup. | `unidad = CUADRILLA:cuad-99`, `ahoraTickMs + 5000`, clic en `#btn-ver-telemetria-cuadrilla-cuad-99` y evento `popupclose` | Tras `setPopupContent`, el botón sigue invocando `onSelectCuadrilla('cuad-99')`; al emitir `popupclose` se invoca `onSelectUnidadTelemetria(null)` retirando el círculo de precisión. | Verificado en Re-Test: `vincularBotonFichaCuadrilla` re-enlaza el botón tras `setPopupContent` y `popupclose` limpia la selección (`MapaOperativoMandoInner.test.tsx` `7/7`). | CORREGIDO | 28/11/2026 23:48 | 28/11/2026 23:58 | fix(telemetria): resolver observaciones QA de HU-70 (BUG-H70-WEB-01..05) |
| **BUG-H70-WEB-03** | Regresión de `KanbanBoard.rechazo.test.tsx`, propagación de `userId` en carga de patrullas y filtrado de pestañas por rol en `KanbanViewSwitcher` | Regresión / RBAC / UI | Componente / Integración | Alta | `KanbanBoard` con sesión `ENCARGADO` o `SUPERVISOR` (`misiones:leer`, sin `incidentes:kanban`). | `mostrarKanban={false}`, `mostrarMapa={true}`, `mostrarRecuperacion={true}`; `patrullasService.listar({ page: 1, limit: 100 }, userId)` | `KanbanBoard.rechazo.test.tsx` pasa sin timeout, `cargarPatrullas` propaga el `userId` activo y `KanbanViewSwitcher` oculta `Tablero Kanban` cuando `mostrarKanban` es falso. | Verificado en Re-Test: `KanbanBoard.rechazo.test.tsx` (`1/1` en `158ms`) y `KanbanViewSwitcher.test.tsx` (`5/5`) aprobados; `userId` propagado en `KanbanBoard.tsx`. | CORREGIDO | 28/11/2026 23:48 | 28/11/2026 23:58 | fix(telemetria): resolver observaciones QA de HU-70 (BUG-H70-WEB-01..05) |
| **BUG-H70-WEB-04** | Resolución de URL Socket.io para despliegue mismo origen detrás de Caddy y degradación ante `connect_error` por JWT expirado | Infraestructura / Seguridad WS | Unidad / Hook | Media | Navegador en producción sin `NEXT_PUBLIC_SOCKET_URL`/`NEXT_PUBLIC_API_URL`, o rechazo de handshake WS con JWT vencido. | `NODE_ENV='production'` sin variables públicas en `resolveSocketUrl()`; evento `connect_error` con `Error('Autenticación inválida: token no válido o expirado')` | `resolveSocketUrl()` retorna `undefined` (mismo origen HTTPS Caddy) y `useMapaTelemetria` pasa a `sin_permiso` emitiendo `leave('mapa')` sin quedarse en bucle `Reconectando...`. | Verificado en Re-Test: `client.test.ts` (`5/5`) y `useMapaTelemetria.test.ts` (`10/10`) aprueban ambos escenarios `BUG-H70-WEB-04`. | CORREGIDO | 28/11/2026 23:48 | 28/11/2026 23:58 | fix(telemetria): resolver observaciones QA de HU-70 (BUG-H70-WEB-01..05) |
| **BUG-H70-WEB-05** | Sincronización del selector `"Centrar"` al seleccionar unidad desde el mapa e indicador `"Sincronizando..."` en carga inicial | Usabilidad / UX | Componente | Media | `MapaOperativoMando` con 2 unidades activas (`PATRULLA:pat-1` y `CUADRILLA:cuad-1`) y transición de `cargandoInicial` (`true` -> `false`). | `cargandoInicial: true`, luego `onSelectUnidadTelemetria('CUADRILLA:cuad-1')` seguido de clic en botón `Centrar` | Muestra chip `"Sincronizando..."` durante hidratación inicial y al seleccionar una unidad desde el mapa sincroniza el selector para centrar sobre `CUADRILLA:cuad-1`. | Verificado en Re-Test: `MapaOperativoMando.telemetria.test.tsx` (`5/5`) valida `"Sincronizando..."` y centrado sincronizado en `CUADRILLA:cuad-1`. | CORREGIDO | 28/11/2026 23:48 | 28/11/2026 23:58 | fix(telemetria): resolver observaciones QA de HU-70 (BUG-H70-WEB-01..05) |
| **TC-H70-WEB-01** | Hidratación inicial REST mediante `GET /api/geolocalizacion/posiciones` con cabecera `Authorization: Bearer <token>` y query params opcionales | Funcional / Integración REST | Unidad / Integración | Crítica | Sesión autenticada con cookie JWT válida (`encargado@valdivia.cl` o `supervisor@valdivia.cl`) con permiso `misiones:leer`. | `GET /api/geolocalizacion/posiciones?tipoUnidad=PATRULLA&unidadId=f1000000-0000-4000-8000-000000000001`; `Authorization: Bearer <jwt>` | Respuesta `200 OK` con `{ message, data }` hidratada inmediatamente en el estado del mapa sin esperar pulso WebSocket. | Verificado en pruebas unitarias (`geolocalizacionService.test.ts` `6/6`) y en vivo contra `http://localhost:3001` (`HTTP 200` para Encargado y Supervisor). | APROBADO | 28/11/2026 23:48 | 28/11/2026 23:58 | feat(telemetria): implementar geolocalizacionService y hook useMapaTelemetria con TTL y reconexion (HU-70) |
| **TC-H70-WEB-02** | Autenticación JWT dinámica en handshake Socket.io (`auth: { token }`), ingreso autenticado a sala `mapa` y rechazo anónimo/corrupto | Seguridad / Tiempo Real | Integración / Unidad | Crítica | Cliente `getSocket()` en `sgrai-web` contra servidor Socket.io en `http://localhost:3001/socket.io/`. | Handshake sin token, handshake con `token.corrupto.invalido`, handshake con JWT de `encargado@valdivia.cl`; `socket.emit('join', 'mapa', ack)` | Sin token devuelve `{ ok: false, error }`; token corrupto rechaza en `connect_error`; JWT válido devuelve `{ ok: true }` y actualiza a `En vivo`. | Verificado en `client.test.ts` (`5/5`) y ejecución viva Socket.io: `ANON_JOIN_ACK ok=false`, `BAD_JWT_CONNECT_ERROR`, `AUTH_JOIN_ACK ok=true`. | APROBADO | 28/11/2026 23:48 | 28/11/2026 23:58 | feat(telemetria): agregar contratos, autenticacion JWT en socket y RBAC misiones:leer (HU-70) |
| **TC-H70-WEB-03** | Recepción reactiva de `telemetria:posicion` con creación y actualización incremental de coordenadas sin recrear marcadores ni parpadear incidentes | Tiempo Real / GIS | Hook / Componente | Crítica | Mapa operativo montado y suscrito a sala `mapa`. | WS `telemetria:posicion`: `{ unidadId, tipoUnidad: 'CUADRILLA', lat: -39.821 -> -39.825, lng: -73.231, rumbo: 90 -> 135, precision: 18, velocidad: 6.0, timestamp, recibidoEn }` | Indexación por `${tipoUnidad}:${unidadId}`, actualización in-place mediante `setLatLng`, `setIcon` y `setPopupContent` sobre capa dedicada sin limpiar marcadores de incidentes. | Verificado en `useMapaTelemetria.test.ts` (`10/10`) y `MapaOperativoMandoInner.test.tsx` (`7/7`, `markerMock` invocado 1 sola vez + `setLatLng`). | APROBADO | 28/11/2026 23:48 | 28/11/2026 23:58 | feat(mando): integrar capa GPS en tiempo real, filtros y acceso al mapa operativo (HU-70) |
| **TC-H70-WEB-04** | Retiro inmediato de marcador y círculo de precisión al recibir evento `telemetria:inactiva` | Reglas ICS / Tiempo Real | Hook / Componente | Crítica | Unidad activa renderizada con marcador y círculo de precisión `L.circle` en el mapa. | WS `telemetria:inactiva`: `{ unidadId, tipoUnidad: 'CUADRILLA', motivo: 'MISION_FINALIZADA', detenidoEn }` | Se elimina inmediatamente la unidad del estado y se remueven tanto su marcador como su `L.circle` del mapa (`removeLayer`). | Verificado en `useMapaTelemetria.test.ts` y `MapaOperativoMandoInner.test.tsx` (`removeLayerMock` invocado 2 veces: marcador + círculo). | APROBADO | 28/11/2026 23:48 | 28/11/2026 23:58 | feat(mando): integrar capa GPS en tiempo real, filtros y acceso al mapa operativo (HU-70) |
| **TC-H70-WEB-05** | Expiración local TTL de 300 segundos (5 minutos) sobre `recibidoEn` sin renovación | Resiliencia / TTL | Unidad / Hook | Alta | Unidad hidratada con `recibidoEn` hace 9 s y temporizador de purga activo. | Avance de reloj simulado `280_000 ms` (vigente) y `+20_000 ms` (`> 300_000 ms` vencido) | La unidad permanece visible hasta cumplir 300 s y se purga automáticamente al superar el TTL sincronizado con Redis. | Verificado en `useMapaTelemetria.test.ts` con `vi.useFakeTimers()` (`10/10` pasando). | APROBADO | 28/11/2026 23:48 | 28/11/2026 23:58 | feat(telemetria): implementar geolocalizacionService y hook useMapaTelemetria con TTL y reconexion (HU-70) |
| **TC-H70-WEB-06** | Tolerancia a desconexiones temporales: badge no bloqueante `"Reconectando..."`, re-ingreso a `mapa` y re-hidratación REST al reconectar | Resiliencia / Red | Hook / Componente | Crítica | Conexión activa `En vivo` que sufre evento `disconnect` seguido de evento `connect`. | Secuencia WS `disconnect` -> `connect` con nueva posición en REST (`lat: -39.83`) | El mapa continúa interactivo mostrando chip `"Reconectando..."`; al reconectar re-emite `join('mapa')`, re-consulta `GET /api/geolocalizacion/posiciones` y vuelve a `"En vivo"`. | Verificado en `useMapaTelemetria.test.ts` (`obtenerPosicionesActivas` llamada 2 veces) y `MapaOperativoMando.telemetria.test.tsx`. | APROBADO | 28/11/2026 23:48 | 28/11/2026 23:58 | feat(telemetria): implementar geolocalizacionService y hook useMapaTelemetria con TTL y reconexion (HU-70) |
| **TC-H70-WEB-07** | Manejo no bloqueante de errores HTTP `401 Unauthorized`, `403 Forbidden` y `400 Bad Request` y validación RBAC (`misiones:leer` / `ADMIN`) | Seguridad / RBAC | Unidad / Integración | Crítica | Usuarios `CALL_CENTER` (sin `misiones:leer`), `SUPERVISOR` (con `misiones:leer`), `ADMIN` y petición sin token o con `tipoUnidad=INVALIDO`. | `GET /api/geolocalizacion/posiciones` sin token (`401`), con Call Center (`403`), con `?tipoUnidad=INVALIDO` (`400`); hook `usePuedeLeerTelemetria` | `401`/`403` ocultan la barra de telemetría sin alertas bloqueantes ni redirección forzada y mantienen el mapa operativo; `usePuedeLeerTelemetria` autoriza `misiones:leer` y `ADMIN`. | Verificado en vivo contra `sgrai-api` (`401`, `403`, `400`), `usePermisosMando.test.tsx` (`3/3`), `geolocalizacionService.test.ts` (`6/6`) y `MapaOperativoMando.telemetria.test.tsx`. | APROBADO | 28/11/2026 23:48 | 28/11/2026 23:58 | feat(telemetria): agregar contratos, autenticacion JWT en socket y RBAC misiones:leer (HU-70) |
| **TC-H70-WEB-08** | Diferenciación visual `PATRULLA` vs `CUADRILLA`, rotación de rumbo (`0..360°`) y renderizado del círculo translúcido de precisión (`±m`) | Funcional / GIS / UI | Componente | Alta | Patrulla con `rumbo: 180.5`, `precision: 10.5`, `velocidad: 4.2 m/s` y Cuadrilla activa. | `unidadesTelemetria` con `PATRULLA` y `CUADRILLA`; `unidadSeleccionadaClave` o `mostrarPrecisionTodas={true}` | Iconos institucionales diferenciados (`#14505A`/`#4FAE9B` vs `#3B3F45`/`#E65100`), flecha rotada `rotate(181deg)` y `L.circle` con `radius: 10.5`. | Verificado en `MapaOperativoMandoInner.test.tsx` (`data-rumbo="181"`, `rotate(181deg)`, `L.circle` con `radius: 10.5`). | APROBADO | 28/11/2026 23:48 | 28/11/2026 23:58 | feat(mando): integrar capa GPS en tiempo real, filtros y acceso al mapa operativo (HU-70) |
| **TC-H70-WEB-09** | Ficha/popup enriquecida (cruce con patrullas/cuadrillas, `"Hace 15 s"`, coordenadas, `±m`, rumbo cardinal, velocidad `km/h`) y sanitización XSS | Funcional / Seguridad | Componente / Unidad | Alta | Catálogo de patrullas/cuadrillas cargado y unidad con payload XSS simulado en nombre y delegación. | `nombreUnidad: '<script>alert("xss")</script>Cuadrilla Norte'`; `velocidad: 4.2` (`15.1 km/h`); `timestamp` hace 15 s | Popup exhibe nombre cruzado, `Hace 15 s`, `-39.81422, -73.24589`, `±11 m`, `181° (S)`, `15.1 km/h` y escapa todas las etiquetas HTML/XSS con `escapeHtml`. | Verificado en `MapaOperativoMandoInner.test.tsx` y `timeUtils.test.ts` (`7/7`). | APROBADO | 28/11/2026 23:48 | 28/11/2026 23:58 | feat(mando): integrar capa GPS en tiempo real, filtros y acceso al mapa operativo (HU-70) |
| **TC-H70-WEB-10** | Controles de leyenda, filtros (`Todas`, `Patrullas`, `Cuadrillas`), contador en vivo, toggle de precisión y centrado suave (`flyTo`) en unidad activa | Funcional / UX | Componente | Alta | 1 patrulla y 1 cuadrilla transmitiendo simultáneamente en `MapaOperativoMando`. | Clic en `Patrullas (1)`, `Cuadrillas (1)`, `Todas (2)`, checkbox `Radio de precisión`, selección y clic en `Centrar` | Filtra dinámicamente los marcadores, muestra contador `"2 unidades transmitiendo"`, activa precisión global y ejecuta `flyTo([lat, lng], 15)` abriendo popup. | Verificado en `MapaOperativoMando.telemetria.test.tsx` (`5/5`) y `MapaOperativoMandoInner.test.tsx` (`flyToMock` + `openPopupMock`). | APROBADO | 28/11/2026 23:48 | 28/11/2026 23:58 | feat(mando): integrar capa GPS en tiempo real, filtros y acceso al mapa operativo (HU-70) |
| **TC-H70-WEB-11** | Salida limpia de sala `mapa` (`socket.emit('leave', 'mapa')`) y limpieza de listeners al desmontar la vista sin cerrar el socket global compartido | Resiliencia / Fugas | Unidad / Hook | Alta | Vista de mapa montada compartiendo `getSocket()` con otras pantallas del Centro de Mando. | Desmontaje del hook (`unmount()`) | Invoca `socket.emit('leave', 'mapa')`, ejecuta `socket.off(...)` sobre todos los eventos registrados y NO llama a `socket.disconnect()`. | Verificado en `useMapaTelemetria.test.ts` (`disconnect` no llamado, `leave` y `off` confirmados). | APROBADO | 28/11/2026 23:48 | 28/11/2026 23:58 | feat(telemetria): implementar geolocalizacionService y hook useMapaTelemetria con TTL y reconexion (HU-70) |
| **TC-H70-WEB-12** | Sincronización de tipos OpenAPI `0.13.0` (`src/types/api-generated.d.ts`) y derivación sin duplicación manual en `src/types/telemetria.ts` | Contrato / Tipos | CI / Estático | Alta | `sgrai-api` `0.13.0` en ejecución local (`http://localhost:3001/openapi.json`) con `develop` integrado. | `npm run generate-api-types` y `npx tsc --noEmit` | `api-generated.d.ts` incluye `/api/geolocalizacion/posiciones` y los servicios alinean cabeceras `BearerAuth`/`x-user-id` compilando con 0 errores. | Verificado: `api-generated.d.ts` regenerado con `openapi-typescript`, `telemetria.ts` derivado de `paths`, `TSC_EXIT:0` y `85/85` pruebas de servicios aprobadas. | APROBADO | 28/11/2026 23:48 | 28/11/2026 23:58 | chore(api-types): regenerar OpenAPI 0.13.0 y derivar tipos de telemetria (HU-70) |
| **TC-H70-WEB-13** | Verificación de análisis estático ESLint (`npm run lint`) y prohibición de `next/font/google` (`AGENTS.md`) | Calidad / Estándar | CI / Estático | Alta | Rama `feature/H70-telemetria-gps-terreno` con todos los cambios aplicados. | `npm run lint` y `grep -rn "next/font/google" src` | `0` errores, `0` warnings y `0` referencias a `next/font/google`. | Verificado en Re-Test: `LINT_EXIT:0` y `OK: sin Google Fonts`. | APROBADO | 28/11/2026 23:48 | 28/11/2026 23:58 | fix(telemetria): resolver observaciones QA de HU-70 (BUG-H70-WEB-01..05) |
| **TC-H70-WEB-14** | Suite global de regresión Vitest (`npm test`) y build de producción Next.js (`npm run build`) | Regresión / Build | CI / Sistema | Crítica | Repositorio completo `sgrai-web` en rama `feature/H70-telemetria-gps-terreno`. | `npm test` y `npm run build` | `100%` de suites aprobadas y compilación de producción sin errores. | Verificado en Re-Test: `148 / 148` archivos (`1112 / 1112` tests en `30.34s`) y `49 / 49` rutas compiladas (`BUILD_EXIT:0`). | APROBADO | 28/11/2026 23:48 | 28/11/2026 23:58 | fix(telemetria): resolver observaciones QA de HU-70 (BUG-H70-WEB-01..05) |
| **TC-H70-WEB-15** | Entrega de manual de usuario institucional `docs/manuals/H70-telemetria-gps-mapa-mando.md` conforme a `GEMINI.md` § 7 | Documentación | Repositorio | Media | Revisión documental en el mismo PR que implementa la funcionalidad. | Inspección de `docs/manuals/H70-telemetria-gps-mapa-mando.md` | Documenta roles (`Encargado`, `Supervisor`, `Administrador`), objetivo, pasos numerados, leyenda, casos de error (`401`/`403`/reconexión/TTL) y relación con `sgrai-api` y `sgrai-pwa`. | Verificado: manual completo publicado en `docs/manuals/H70-telemetria-gps-mapa-mando.md` sin emojis y alineado con la UI final. | APROBADO | 28/11/2026 23:48 | 28/11/2026 23:58 | test(telemetria): agregar pruebas unitarias/componente y manual de usuario HU-70 |

---

## 4. Bloque TSV

````tsv
ID Caso	Título del Caso de Prueba	Tipo de Prueba	Nivel	Prioridad	Precondición	Datos de Prueba (Payload / Headers / Query)	Resultado Esperado	Resultado Obtenido	Estado	Fecha / Hora Ejecución	Fecha / Hora Re-Test	Solución / Commit
BUG-H70-WEB-01	Liberación de sala mapa tras 403/401 REST, prevención de marcador fantasma ante telemetria:inactiva concurrente, monotonicidad y validación WGS84	Seguridad / Concurrencia / Integridad	Unidad / Hook / DAL	Alta	useMapaTelemetria montado con socket conectado y consultas REST en vuelo o respuestas 403/401; tramas GPS fuera de orden o fuera de rango WGS84.	REST 403 Forbidden; WS telemetria:inactiva durante fetch REST pendiente; WS telemetria:posicion con timestamp atrasado; REST con lat: 95.5, lng: -181.2, timestamp: 'fecha-corrupta'	El hook emite leave('mapa') al recibir 403/401, no resucita unidades retiradas durante fetch en vuelo, descarta tramas más antiguas y esPosicionUnidadValida rechaza coordenadas/fechas inválidas.	Verificado en Re-Test: leave('mapa') emitido ante 403, sin resurrección tras telemetria:inactiva, monotonicidad preservada y rechazo WGS84/fecha inválida validado en useMapaTelemetria.test.ts y geolocalizacionService.test.ts.	CORREGIDO	28/11/2026 23:48	28/11/2026 23:58	fix(telemetria): resolver observaciones QA de HU-70 (BUG-H70-WEB-01..05)
BUG-H70-WEB-02	Persistencia del botón "Ver Ficha de Cuadrilla" tras refrescos setPopupContent y limpieza del círculo L.circle en popupclose	UI / Eventos Leaflet	Componente	Alta	Marcador de cuadrilla activa con popup abierto y tick periódico de ahoraTickMs (+5 s) o nueva posición GPS; luego cierre de popup.	unidad = CUADRILLA:cuad-99, ahoraTickMs + 5000, clic en #btn-ver-telemetria-cuadrilla-cuad-99 y evento popupclose	Tras setPopupContent, el botón sigue invocando onSelectCuadrilla('cuad-99'); al emitir popupclose se invoca onSelectUnidadTelemetria(null) retirando el círculo de precisión.	Verificado en Re-Test: vincularBotonFichaCuadrilla re-enlaza el botón tras setPopupContent y popupclose limpia la selección (MapaOperativoMandoInner.test.tsx 7/7).	CORREGIDO	28/11/2026 23:48	28/11/2026 23:58	fix(telemetria): resolver observaciones QA de HU-70 (BUG-H70-WEB-01..05)
BUG-H70-WEB-03	Regresión de KanbanBoard.rechazo.test.tsx, propagación de userId en carga de patrullas y filtrado de pestañas por rol en KanbanViewSwitcher	Regresión / RBAC / UI	Componente / Integración	Alta	KanbanBoard con sesión ENCARGADO o SUPERVISOR (misiones:leer, sin incidentes:kanban).	mostrarKanban={false}, mostrarMapa={true}, mostrarRecuperacion={true}; patrullasService.listar({ page: 1, limit: 100 }, userId)	KanbanBoard.rechazo.test.tsx pasa sin timeout, cargarPatrullas propaga el userId activo y KanbanViewSwitcher oculta Tablero Kanban cuando mostrarKanban es falso.	Verificado en Re-Test: KanbanBoard.rechazo.test.tsx (1/1 en 158ms) y KanbanViewSwitcher.test.tsx (5/5) aprobados; userId propagado en KanbanBoard.tsx.	CORREGIDO	28/11/2026 23:48	28/11/2026 23:58	fix(telemetria): resolver observaciones QA de HU-70 (BUG-H70-WEB-01..05)
BUG-H70-WEB-04	Resolución de URL Socket.io para despliegue mismo origen detrás de Caddy y degradación ante connect_error por JWT expirado	Infraestructura / Seguridad WS	Unidad / Hook	Media	Navegador en producción sin NEXT_PUBLIC_SOCKET_URL/NEXT_PUBLIC_API_URL, o rechazo de handshake WS con JWT vencido.	NODE_ENV='production' sin variables públicas en resolveSocketUrl(); evento connect_error con Error('Autenticación inválida: token no válido o expirado')	resolveSocketUrl() retorna undefined (mismo origen HTTPS Caddy) y useMapaTelemetria pasa a sin_permiso emitiendo leave('mapa') sin quedarse en bucle Reconectando...	Verificado en Re-Test: client.test.ts (5/5) y useMapaTelemetria.test.ts (10/10) aprueban ambos escenarios BUG-H70-WEB-04.	CORREGIDO	28/11/2026 23:48	28/11/2026 23:58	fix(telemetria): resolver observaciones QA de HU-70 (BUG-H70-WEB-01..05)
BUG-H70-WEB-05	Sincronización del selector "Centrar" al seleccionar unidad desde el mapa e indicador "Sincronizando..." en carga inicial	Usabilidad / UX	Componente	Media	MapaOperativoMando con 2 unidades activas (PATRULLA:pat-1 y CUADRILLA:cuad-1) y transición de cargandoInicial (true -> false).	cargandoInicial: true, luego onSelectUnidadTelemetria('CUADRILLA:cuad-1') seguido de clic en botón Centrar	Muestra chip "Sincronizando..." durante hidratación inicial y al seleccionar una unidad desde el mapa sincroniza el selector para centrar sobre CUADRILLA:cuad-1.	Verificado en Re-Test: MapaOperativoMando.telemetria.test.tsx (5/5) valida "Sincronizando..." y centrado sincronizado en CUADRILLA:cuad-1.	CORREGIDO	28/11/2026 23:48	28/11/2026 23:58	fix(telemetria): resolver observaciones QA de HU-70 (BUG-H70-WEB-01..05)
TC-H70-WEB-01	Hidratación inicial REST mediante GET /api/geolocalizacion/posiciones con cabecera Authorization: Bearer <token> y query params opcionales	Funcional / Integración REST	Unidad / Integración	Crítica	Sesión autenticada con cookie JWT válida (encargado@valdivia.cl o supervisor@valdivia.cl) con permiso misiones:leer.	GET /api/geolocalizacion/posiciones?tipoUnidad=PATRULLA&unidadId=f1000000-0000-4000-8000-000000000001; Authorization: Bearer <jwt>	Respuesta 200 OK con { message, data } hidratada inmediatamente en el estado del mapa sin esperar pulso WebSocket.	Verificado en pruebas unitarias (geolocalizacionService.test.ts 6/6) y en vivo contra http://localhost:3001 (HTTP 200 para Encargado y Supervisor).	APROBADO	28/11/2026 23:48	28/11/2026 23:58	feat(telemetria): implementar geolocalizacionService y hook useMapaTelemetria con TTL y reconexion (HU-70)
TC-H70-WEB-02	Autenticación JWT dinámica en handshake Socket.io (auth: { token }), ingreso autenticado a sala mapa y rechazo anónimo/corrupto	Seguridad / Tiempo Real	Integración / Unidad	Crítica	Cliente getSocket() en sgrai-web contra servidor Socket.io en http://localhost:3001/socket.io/.	Handshake sin token, handshake con token.corrupto.invalido, handshake con JWT de encargado@valdivia.cl; socket.emit('join', 'mapa', ack)	Sin token devuelve { ok: false, error }; token corrupto rechaza en connect_error; JWT válido devuelve { ok: true } y actualiza a En vivo.	Verificado en client.test.ts (5/5) y ejecución viva Socket.io: ANON_JOIN_ACK ok=false, BAD_JWT_CONNECT_ERROR, AUTH_JOIN_ACK ok=true.	APROBADO	28/11/2026 23:48	28/11/2026 23:58	feat(telemetria): agregar contratos, autenticacion JWT en socket y RBAC misiones:leer (HU-70)
TC-H70-WEB-03	Recepción reactiva de telemetria:posicion con creación y actualización incremental de coordenadas sin recrear marcadores ni parpadear incidentes	Tiempo Real / GIS	Hook / Componente	Crítica	Mapa operativo montado y suscrito a sala mapa.	WS telemetria:posicion: { unidadId, tipoUnidad: 'CUADRILLA', lat: -39.821 -> -39.825, lng: -73.231, rumbo: 90 -> 135, precision: 18, velocidad: 6.0, timestamp, recibidoEn }	Indexación por ${tipoUnidad}:${unidadId}, actualización in-place mediante setLatLng, setIcon y setPopupContent sobre capa dedicada sin limpiar marcadores de incidentes.	Verificado en useMapaTelemetria.test.ts (10/10) y MapaOperativoMandoInner.test.tsx (7/7, markerMock invocado 1 sola vez + setLatLng).	APROBADO	28/11/2026 23:48	28/11/2026 23:58	feat(mando): integrar capa GPS en tiempo real, filtros y acceso al mapa operativo (HU-70)
TC-H70-WEB-04	Retiro inmediato de marcador y círculo de precisión al recibir evento telemetria:inactiva	Reglas ICS / Tiempo Real	Hook / Componente	Crítica	Unidad activa renderizada con marcador y círculo de precisión L.circle en el mapa.	WS telemetria:inactiva: { unidadId, tipoUnidad: 'CUADRILLA', motivo: 'MISION_FINALIZADA', detenidoEn }	Se elimina inmediatamente la unidad del estado y se remueven tanto su marcador como su L.circle del mapa (removeLayer).	Verificado en useMapaTelemetria.test.ts y MapaOperativoMandoInner.test.tsx (removeLayerMock invocado 2 veces: marcador + círculo).	APROBADO	28/11/2026 23:48	28/11/2026 23:58	feat(mando): integrar capa GPS en tiempo real, filtros y acceso al mapa operativo (HU-70)
TC-H70-WEB-05	Expiración local TTL de 300 segundos (5 minutos) sobre recibidoEn sin renovación	Resiliencia / TTL	Unidad / Hook	Alta	Unidad hidratada con recibidoEn hace 9 s y temporizador de purga activo.	Avance de reloj simulado 280_000 ms (vigente) y +20_000 ms (> 300_000 ms vencido)	La unidad permanece visible hasta cumplir 300 s y se purga automáticamente al superar el TTL sincronizado con Redis.	Verificado en useMapaTelemetria.test.ts con vi.useFakeTimers() (10/10 pasando).	APROBADO	28/11/2026 23:48	28/11/2026 23:58	feat(telemetria): implementar geolocalizacionService y hook useMapaTelemetria con TTL y reconexion (HU-70)
TC-H70-WEB-06	Tolerancia a desconexiones temporales: badge no bloqueante "Reconectando...", re-ingreso a mapa y re-hidratación REST al reconectar	Resiliencia / Red	Hook / Componente	Crítica	Conexión activa En vivo que sufre evento disconnect seguido de evento connect.	Secuencia WS disconnect -> connect con nueva posición en REST (lat: -39.83)	El mapa continúa interactivo mostrando chip "Reconectando..."; al reconectar re-emite join('mapa'), re-consulta GET /api/geolocalizacion/posiciones y vuelve a "En vivo".	Verificado en useMapaTelemetria.test.ts (obtenerPosicionesActivas llamada 2 veces) y MapaOperativoMando.telemetria.test.tsx.	APROBADO	28/11/2026 23:48	28/11/2026 23:58	feat(telemetria): implementar geolocalizacionService y hook useMapaTelemetria con TTL y reconexion (HU-70)
TC-H70-WEB-07	Manejo no bloqueante de errores HTTP 401 Unauthorized, 403 Forbidden y 400 Bad Request y validación RBAC (misiones:leer / ADMIN)	Seguridad / RBAC	Unidad / Integración	Crítica	Usuarios CALL_CENTER (sin misiones:leer), SUPERVISOR (con misiones:leer), ADMIN y petición sin token o con tipoUnidad=INVALIDO.	GET /api/geolocalizacion/posiciones sin token (401), con Call Center (403), con ?tipoUnidad=INVALIDO (400); hook usePuedeLeerTelemetria	401/403 ocultan la barra de telemetría sin alertas bloqueantes ni redirección forzada y mantienen el mapa operativo; usePuedeLeerTelemetria autoriza misiones:leer y ADMIN.	Verificado en vivo contra sgrai-api (401, 403, 400), usePermisosMando.test.tsx (3/3), geolocalizacionService.test.ts (6/6) y MapaOperativoMando.telemetria.test.tsx.	APROBADO	28/11/2026 23:48	28/11/2026 23:58	feat(telemetria): agregar contratos, autenticacion JWT en socket y RBAC misiones:leer (HU-70)
TC-H70-WEB-08	Diferenciación visual PATRULLA vs CUADRILLA, rotación de rumbo (0..360°) y renderizado del círculo translúcido de precisión (±m)	Funcional / GIS / UI	Componente	Alta	Patrulla con rumbo: 180.5, precision: 10.5, velocidad: 4.2 m/s y Cuadrilla activa.	unidadesTelemetria con PATRULLA y CUADRILLA; unidadSeleccionadaClave o mostrarPrecisionTodas={true}	Iconos institucionales diferenciados (#14505A/#4FAE9B vs #3B3F45/#E65100), flecha rotada rotate(181deg) y L.circle con radius: 10.5.	Verificado en MapaOperativoMandoInner.test.tsx (data-rumbo="181", rotate(181deg), L.circle con radius: 10.5).	APROBADO	28/11/2026 23:48	28/11/2026 23:58	feat(mando): integrar capa GPS en tiempo real, filtros y acceso al mapa operativo (HU-70)
TC-H70-WEB-09	Ficha/popup enriquecida (cruce con patrullas/cuadrillas, "Hace 15 s", coordenadas, ±m, rumbo cardinal, velocidad km/h) y sanitización XSS	Funcional / Seguridad	Componente / Unidad	Alta	Catálogo de patrullas/cuadrillas cargado y unidad con payload XSS simulado en nombre y delegación.	nombreUnidad: '<script>alert("xss")</script>Cuadrilla Norte'; velocidad: 4.2 (15.1 km/h); timestamp hace 15 s	Popup exhibe nombre cruzado, Hace 15 s, -39.81422, -73.24589, ±11 m, 181° (S), 15.1 km/h y escapa todas las etiquetas HTML/XSS con escapeHtml.	Verificado en MapaOperativoMandoInner.test.tsx y timeUtils.test.ts (7/7).	APROBADO	28/11/2026 23:48	28/11/2026 23:58	feat(mando): integrar capa GPS en tiempo real, filtros y acceso al mapa operativo (HU-70)
TC-H70-WEB-10	Controles de leyenda, filtros (Todas, Patrullas, Cuadrillas), contador en vivo, toggle de precisión y centrado suave (flyTo) en unidad activa	Funcional / UX	Componente	Alta	1 patrulla y 1 cuadrilla transmitiendo simultáneamente en MapaOperativoMando.	Clic en Patrullas (1), Cuadrillas (1), Todas (2), checkbox Radio de precisión, selección y clic en Centrar	Filtra dinámicamente los marcadores, muestra contador "2 unidades transmitiendo", activa precisión global y ejecuta flyTo([lat, lng], 15) abriendo popup.	Verificado en MapaOperativoMando.telemetria.test.tsx (5/5) y MapaOperativoMandoInner.test.tsx (flyToMock + openPopupMock).	APROBADO	28/11/2026 23:48	28/11/2026 23:58	feat(mando): integrar capa GPS en tiempo real, filtros y acceso al mapa operativo (HU-70)
TC-H70-WEB-11	Salida limpia de sala mapa (socket.emit('leave', 'mapa')) y limpieza de listeners al desmontar la vista sin cerrar el socket global compartido	Resiliencia / Fugas	Unidad / Hook	Alta	Vista de mapa montada compartiendo getSocket() con otras pantallas del Centro de Mando.	Desmontaje del hook (unmount())	Invoca socket.emit('leave', 'mapa'), ejecuta socket.off(...) sobre todos los eventos registrados y NO llama a socket.disconnect().	Verificado en useMapaTelemetria.test.ts (disconnect no llamado, leave y off confirmados).	APROBADO	28/11/2026 23:48	28/11/2026 23:58	feat(telemetria): implementar geolocalizacionService y hook useMapaTelemetria con TTL y reconexion (HU-70)
TC-H70-WEB-12	Sincronización de tipos OpenAPI 0.13.0 (src/types/api-generated.d.ts) y derivación sin duplicación manual en src/types/telemetria.ts	Contrato / Tipos	CI / Estático	Alta	sgrai-api 0.13.0 en ejecución local (http://localhost:3001/openapi.json) con develop integrado.	npm run generate-api-types y npx tsc --noEmit	api-generated.d.ts incluye /api/geolocalizacion/posiciones y los servicios alinean cabeceras BearerAuth/x-user-id compilando con 0 errores.	Verificado: api-generated.d.ts regenerado con openapi-typescript, telemetria.ts derivado de paths, TSC_EXIT:0 y 85/85 pruebas de servicios aprobadas.	APROBADO	28/11/2026 23:48	28/11/2026 23:58	chore(api-types): regenerar OpenAPI 0.13.0 y derivar tipos de telemetria (HU-70)
TC-H70-WEB-13	Verificación de análisis estático ESLint (npm run lint) y prohibición de next/font/google (AGENTS.md)	Calidad / Estándar	CI / Estático	Alta	Rama feature/H70-telemetria-gps-terreno con todos los cambios aplicados.	npm run lint y grep -rn "next/font/google" src	0 errores, 0 warnings y 0 referencias a next/font/google.	Verificado en Re-Test: LINT_EXIT:0 y OK: sin Google Fonts.	APROBADO	28/11/2026 23:48	28/11/2026 23:58	fix(telemetria): resolver observaciones QA de HU-70 (BUG-H70-WEB-01..05)
TC-H70-WEB-14	Suite global de regresión Vitest (npm test) y build de producción Next.js (npm run build)	Regresión / Build	CI / Sistema	Crítica	Repositorio completo sgrai-web en rama feature/H70-telemetria-gps-terreno.	npm test y npm run build	100% de suites aprobadas y compilación de producción sin errores.	Verificado en Re-Test: 148 / 148 archivos (1112 / 1112 tests en 30.34s) y 49 / 49 rutas compiladas (BUILD_EXIT:0).	APROBADO	28/11/2026 23:48	28/11/2026 23:58	fix(telemetria): resolver observaciones QA de HU-70 (BUG-H70-WEB-01..05)
TC-H70-WEB-15	Entrega de manual de usuario institucional docs/manuals/H70-telemetria-gps-mapa-mando.md conforme a GEMINI.md § 7	Documentación	Repositorio	Media	Revisión documental en el mismo PR que implementa la funcionalidad.	Inspección de docs/manuals/H70-telemetria-gps-mapa-mando.md	Documenta roles (Encargado, Supervisor, Administrador), objetivo, pasos numerados, leyenda, casos de error (401/403/reconexión/TTL) y relación con sgrai-api y sgrai-pwa.	Verificado: manual completo publicado en docs/manuals/H70-telemetria-gps-mapa-mando.md sin emojis y alineado con la UI final.	APROBADO	28/11/2026 23:48	28/11/2026 23:58	test(telemetria): agregar pruebas unitarias/componente y manual de usuario HU-70
````

---

## 5. Guía de Ejecución Paso a Paso y Evidencias Técnicas Replicables (Re-Test `28/11/2026`)

### 5.1. Ejecución Focalizada de Correcciones `BUG-H70` y Suite `HU-70` (Vitest)

```bash
# 1. Validación focalizada de las 5 correcciones BUG-H70-WEB-01..05
npm test -- -t "BUG-H70" \
  src/services/__tests__/geolocalizacionService.test.ts \
  src/hooks/__tests__/useMapaTelemetria.test.ts \
  src/lib/socket/__tests__/client.test.ts \
  src/components/mando/__tests__/MapaOperativoMandoInner.test.tsx \
  src/components/mando/__tests__/MapaOperativoMando.telemetria.test.tsx \
  src/components/mando/__tests__/KanbanViewSwitcher.test.tsx
```

**Evidencia obtenida:**
```text
Test Files  6 passed (6)
     Tests  8 passed | 30 skipped (38)
  Duration  1.53s
```

```bash
# 2. Validación focalizada completa de HU-70 y regresión de Mando
npx vitest run \
  src/lib/utils/__tests__/timeUtils.test.ts \
  src/services/__tests__/geolocalizacionService.test.ts \
  src/lib/socket/__tests__/client.test.ts \
  src/hooks/__tests__/useMapaTelemetria.test.ts \
  src/hooks/__tests__/usePermisosMando.test.tsx \
  src/components/mando/__tests__/MapaOperativoMandoInner.test.tsx \
  src/components/mando/__tests__/MapaOperativoMando.telemetria.test.tsx \
  src/components/mando/__tests__/KanbanViewSwitcher.test.tsx \
  src/components/mando/__tests__/KanbanBoard.rechazo.test.tsx
```

**Evidencia obtenida:**
```text
Test Files  9 passed (9)
     Tests  49 passed (49)
  Duration  2.60s
```

### 5.2. Suite Global de Regresión, Compilación TypeScript, ESLint y Build Producción

```bash
grep -rn "next/font/google" src || echo "OK: sin Google Fonts"
npx tsc --noEmit
npm run lint
npm test
npm run build
```

**Evidencia obtenida:**
```text
OK: sin Google Fonts
tsc --noEmit: 0 errors (exit code 0)
npm run lint: 0 errors, 0 warnings (exit code 0)
Test Files  148 passed (148)
     Tests  1112 passed (1112)
  Duration  30.34s
✓ Compiled successfully in 5.2s
✓ Finished TypeScript in 4.7s
✓ Generating static pages using 15 workers (49/49) in 975ms
```

### 5.3. Verificación en Vivo del Contrato REST (`GET /api/geolocalizacion/posiciones`) con cURL

1. **Rechazo sin cabecera de autenticación (`401 Unauthorized`):**
   ```bash
   curl -s -w "\nHTTP_STATUS:%{http_code}\n" "http://localhost:3001/api/geolocalizacion/posiciones"
   ```
   **Respuesta real obtenida:**
   ```json
   {"message":"Se requiere cabecera de autenticación Authorization: Bearer <token>."}
   ```
   `HTTP_STATUS:401`

2. **Rechazo ante token JWT corrupto o expirado (`401 Unauthorized`):**
   ```bash
   curl -s -w "\nHTTP_STATUS:%{http_code}\n" \
     -H "Authorization: Bearer token.corrupto.invalido" \
     "http://localhost:3001/api/geolocalizacion/posiciones"
   ```
   **Respuesta real obtenida:**
   ```json
   {"message":"Token de sesión inválido o expirado."}
   ```
   `HTTP_STATUS:401`

3. **Consulta autenticada de Encargado y Supervisor (`200 OK`) y validación de filtro inválido (`400 Bad Request`):**
   ```bash
   # Obtener JWT de Encargado
   TOKEN_ENC=$(curl -s -X POST "http://localhost:3001/api/seguridad/login" \
     -H "Content-Type: application/json" \
     -d '{"identificador":"encargado@valdivia.cl","password":"Valdivia2026!"}' \
     | node -e "const d=JSON.parse(require('fs').readFileSync(0,'utf8')); console.log(d.token||d.data?.token||'');")

   # Hidratación inicial completa (200 OK)
   curl -s -w "\nHTTP_STATUS:%{http_code}\n" \
     -H "Authorization: Bearer $TOKEN_ENC" \
     "http://localhost:3001/api/geolocalizacion/posiciones"

   # Hidratación filtrada por tipoUnidad=PATRULLA (200 OK)
   curl -s -w "\nHTTP_STATUS:%{http_code}\n" \
     -H "Authorization: Bearer $TOKEN_ENC" \
     "http://localhost:3001/api/geolocalizacion/posiciones?tipoUnidad=PATRULLA"

   # Parámetro tipoUnidad inválido (400 Bad Request)
   curl -s -w "\nHTTP_STATUS:%{http_code}\n" \
     -H "Authorization: Bearer $TOKEN_ENC" \
     "http://localhost:3001/api/geolocalizacion/posiciones?tipoUnidad=INVALIDO"
   ```
   **Respuestas reales obtenidas:**
   ```json
   {"message":"Posiciones activas obtenidas exitosamente.","data":[]}
   ```
   `HTTP_STATUS:200` *(misma respuesta `200 OK` verificada con perfil `supervisor@valdivia.cl`)*

   ```json
   {"message":"Parámetros de consulta inválidos para posiciones de telemetría.","errors":[{"campo":"tipoUnidad","mensaje":"Invalid option: expected one of \"PATRULLA\"|\"CUADRILLA\""}]}
   ```
   `HTTP_STATUS:400`

4. **Rechazo RBAC para rol sin permiso `misiones:leer` (`403 Forbidden`):**
   ```bash
   TOKEN_CC=$(curl -s -X POST "http://localhost:3001/api/seguridad/login" \
     -H "Content-Type: application/json" \
     -d '{"identificador":"callcenter@valdivia.cl","password":"Valdivia2026!"}' \
     | node -e "const d=JSON.parse(require('fs').readFileSync(0,'utf8')); console.log(d.token||d.data?.token||'');")

   curl -s -w "\nHTTP_STATUS:%{http_code}\n" \
     -H "Authorization: Bearer $TOKEN_CC" \
     "http://localhost:3001/api/geolocalizacion/posiciones"
   ```
   **Respuesta real obtenida:**
   ```json
   {"message":"No cuenta con el permiso requerido: misiones:leer"}
   ```
   `HTTP_STATUS:403`

### 5.4. Verificación en Vivo del Handshake Autenticado y Sala `mapa` (Socket.io)

```bash
node -e '
const { io } = require("socket.io-client");
async function run() {
  const anon = io("http://localhost:3001", { path: "/socket.io/", transports: ["websocket"] });
  await new Promise((r) => anon.on("connect", r));
  const anonAck = await new Promise((r) => anon.emit("join", "mapa", r));
  console.log("ANON_JOIN_ACK:", JSON.stringify(anonAck));
  anon.disconnect();

  const bad = io("http://localhost:3001", { path: "/socket.io/", transports: ["websocket"], auth: { token: "token.corrupto.invalido" }, reconnection: false });
  const badErr = await new Promise((r) => bad.on("connect_error", (e) => r(e.message)));
  console.log("BAD_JWT_CONNECT_ERROR:", badErr);
  bad.disconnect();

  const res = await fetch("http://localhost:3001/api/seguridad/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ identificador: "encargado@valdivia.cl", password: "Valdivia2026!" })
  });
  const loginJson = await res.json();
  const token = loginJson.token || loginJson.data?.token;
  const authSock = io("http://localhost:3001", { path: "/socket.io/", transports: ["websocket"], auth: { token } });
  await new Promise((r) => authSock.on("connect", r));
  const authAck = await new Promise((r) => authSock.emit("join", "mapa", r));
  console.log("AUTH_JOIN_ACK:", JSON.stringify(authAck));
  authSock.emit("leave", "mapa");
  authSock.disconnect();
}
run();
'
```

**Salida real obtenida:**
```text
ANON_JOIN_ACK: {"ok":false,"error":"Se requiere autenticación JWT para suscribirse a la sala 'mapa'."}
BAD_JWT_CONNECT_ERROR: Autenticación inválida: token no válido o expirado
AUTH_JOIN_ACK: {"ok":true}
```

---

## 6. Matriz de Trazabilidad de Criterios de Aceptación (CA)

| Criterio de Aceptación (HU-70) | Casos Asociados | Estado en `sgrai-web` | Observaciones Técnicas (Re-Test `28/11/2026`) |
| :--- | :--- | :--- | :--- |
| **CA-1:** Cuando la patrulla o cuadrilla acepte una misión (`EN_CURSO`), la PWA debe solicitar permisos de geolocalización y activar la captura GPS del navegador. | *(Alcance `sgrai-pwa`)* | **NO APLICA DIRECTAMENTE** | La captura GPS móvil corresponde a `sgrai-pwa`; `sgrai-web` consume las posiciones activas vía hidratación REST y Socket.io en el Mapa Operativo del Centro de Mando. |
| **CA-2:** La PWA debe emitir periódicamente (cada 30 a 60 s) el evento WebSocket `telemetria:posicion` con `{ unidadId, tipoUnidad, lat, lng, timestamp }` (más campos opcionales `rumbo`, `precision`, `velocidad`). | `TC-H70-WEB-01`, `TC-H70-WEB-03`, `TC-H70-WEB-08`, `TC-H70-WEB-09`, `BUG-H70-WEB-01` | **CUMPLE** | `sgrai-web` hidrata desde Redis (`GET /api/geolocalizacion/posiciones`), procesa `telemetria:posicion` con monotonicidad y validación WGS84, renderiza rumbo rotado, radio de precisión `L.circle` y ficha enriquecida con velocidad `km/h` y tiempo relativo. |
| **CA-3:** El servidor Socket.io en la API debe retransmitir estas posiciones hacia la sala `mapa`. | `TC-H70-WEB-02`, `TC-H70-WEB-03`, `TC-H70-WEB-10`, `TC-H70-WEB-12`, `BUG-H70-WEB-04` | **CUMPLE** | `src/lib/socket/client.ts` autentica dinámicamente el handshake con JWT y soporta despliegue mismo origen detrás de Caddy; `useMapaTelemetria` se suscribe con `join('mapa', ack)` y filtra por `Todas`/`Patrullas`/`Cuadrillas` con centrado `flyTo`. |
| **CA-4:** La transmisión debe pausarse automáticamente cuando la unidad finalice la misión o vuelva a estado `DISPONIBLE`. | `TC-H70-WEB-04`, `TC-H70-WEB-05`, `TC-H70-WEB-11`, `BUG-H70-WEB-01`, `BUG-H70-WEB-02` | **CUMPLE** | Al recibir `telemetria:inactiva`, el marcador y su círculo de precisión se retiran inmediatamente sin resurrección por fetch REST concurrente; adicionalmente se aplica purga local por TTL de 300 s. |
| **CA-5:** Si el dispositivo pierde conectividad, no debe interrumpir el funcionamiento de la app ni generar alertas bloqueantes en pantalla. | `TC-H70-WEB-06`, `TC-H70-WEB-07`, `BUG-H70-WEB-04`, `BUG-H70-WEB-05` | **CUMPLE** | Ante cortes de WebSocket o errores `401`/`403`/red, el mapa permanece totalmente interactivo sin alertas bloqueantes, exhibiendo un chip discreto (`Reconectando...` / `Sincronizando...`) y re-hidratando automáticamente al reconectar. |

