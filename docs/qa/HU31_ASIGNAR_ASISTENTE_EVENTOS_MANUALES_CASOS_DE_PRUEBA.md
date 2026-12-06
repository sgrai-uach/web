# Plan y Reporte de Pruebas QA — HU-31: Asignación de Asistente Social a Eventos Manuales (Frontend / Web)

**Proyecto:** SGRAI — Sistema de Gestión de Recursos para Atención de Incidentes (DGRD Municipalidad de Valdivia)  
**Repositorio:** `sgrai-web`  
**Rama Evaluada:** `feature/h31-asignar-asistente-eventos-manuales`  
**Desarrollador Asignado:** `@zetastormy`  
**Historia de Usuario:** HU-31 — *Como Encargado Quiero asignar un asistente social a un evento de asistencia social creado previamente de forma manual (H28) Para atender los casos excepcionales de vulnerabilidad social y coordinar el levantamiento de la ficha FIBE para familias registradas fuera del flujo estándar de incidentes.*  
**Estado de Certificación QA:** `APROBADO (RE-TEST SUPERADO 100% — 24/24 CASOS APROBADOS O CORREGIDOS)`  
**Fecha de Ejecución Inicial:** `30/11/2026 13:45`  
**Fecha de Re-Test:** `02/12/2026 18:36`

---

## 1. Resumen Ejecutivo de Auditoría Técnica y Ciclo de Re-Test

La presente auditoría técnica de aseguramiento de calidad certifica la implementación de la historia de usuario **HU-31** en el cliente web institucional (`sgrai-web`), correspondiente a la asignación formal de profesionales con rol `ASISTENTE_SOCIAL` en estado `disponible` sobre eventos de asistencia social registrados manualmente (**HU-28**), junto con la asignación inmediata opcional al momento de crear el evento, la normalización de `detallesEvaluacion`, el acceso directo *Crear Evento FIBE* desde el detalle de incidentes y la sincronización en tiempo real mediante Socket.io (`asistencia_social:actualizada`).

Durante la auditoría inicial (`30/11/2026 13:45`), se evaluaron **22 casos de prueba** y se identificaron **6 defectos reales** (`BUG-H31-WEB-01` a `BUG-H31-WEB-06`: **3 Altos**, **2 Medios** y **1 Bajo**) que motivaron un veredicto de `CHANGES REQUESTED`.

En la fase de **Re-Test** (`02/12/2026 18:36`), tras la integración de `origin/develop` (`H60`) y la aplicación del commit correctivo del desarrollador (`fix(asistencia-social): resolver observaciones QA de HU-31 (BUG-H31-WEB-01..06)`), se verificó la subsanación íntegra de los hallazgos:

- **100% de los defectos corregidos y certificados en Re-Test (`6/6`)** sin regresiones ni nuevos bloqueantes.
- **100% de los casos evaluados aprobados o corregidos (`24/24`: `6` `CORREGIDO` + `18` `APROBADO`)**.
- **99/99 pruebas automatizadas en Vitest aprobadas (`8/8` suites focalizadas HU-31 / H28 / Drawer)** y **82/82 pruebas en las `12` suites completas de Asistencia Social**, con **`0` advertencias `act(...)` en las suites intervenidas**.
- **Suite global de regresión del repositorio aprobada al 100% (`169/169` archivos, `1286/1286` pruebas)**.
- **Contrato OpenAPI sincronizado contra `sgrai-api` v0.13.0 (`http://localhost:3001/openapi.json`)** y **validación HTTP en vivo (`200`, `400`, `401`, `403`, `404`)** sobre los endpoints de Asistencia Social y Personal.
- **0 errores en ESLint (`npm run lint`)**, **0 errores de tipos (`npx next typegen && npx tsc --noEmit`)**, **0 imports de `next/font/google`**, **`0` conflictos con `origin/develop`** y **compilación limpia de producción (`npm run build`, `51/51` páginas estáticas)**.

| Métrica de Calidad | Auditoría Inicial (`30/11/2026 13:45`) | Re-Test (`02/12/2026 18:36`) | Estado Final |
| :--- | :--- | :--- | :--- |
| **Total de Casos Evaluados** | 22 (`6` Defectos + `16` Casos) | 24 (`6` Defectos + `18` Casos) | **24 / 24 Evaluados** |
| **Casos Aprobados / Corregidos** | 16 / 22 (`72.7%`) | 24 / 24 (`100.0%`) | **100% Certificado** |
| **Defectos Abiertos (`ABIERTO`)** | 6 (`3` Altos, `2` Medios, `1` Bajo) | 0 | **0 Defectos Abiertos** |
| **Suites HU-31 / H28 / Drawer (Vitest)** | 70 / 70 passing (`8` warnings `act`) | 99 / 99 passing (`0` warnings `act`) | **100% Passing** |
| **Suite Global de Regresión (`npm test -- --run`)** | 903 / 903 passing (`130/130` archivos) | 1286 / 1286 passing (`169/169` archivos) | **Cumple** |
| **Verificación de Tipos (`npx next typegen && npx tsc --noEmit`)** | 0 errores (con cast `as unknown as`) | 0 errores (tipado estricto OpenAPI) | **Cumple** |
| **Análisis Estático ESLint (`npm run lint`)** | 0 errores, 0 warnings en HU-31 | 0 errores, 0 warnings en HU-31 | **Cumple** |
| **Compilación de Producción (`npm run build`)** | Exitosa (`47/47` páginas) | Exitosa (`51/51` páginas; sin `next/font/google`) | **Cumple** |
| **Sincronización Git (`git merge-tree` vs `origin/develop`)** | Rama previa a merge `H60` | 0 conflictos | **Alineada** |

---

## 2. Registro Técnico de Defectos Detectados y Verificados en Re-Test

### 2.1. `BUG-H31-WEB-01` (Severidad: Alta — Corregido) — Contrato OpenAPI sincronizado en `api-generated.d.ts` y consumo tipado estricto sin `as unknown as`
- **Estado:** `CORREGIDO`
- **Archivos verificados:** `src/types/api-generated.d.ts` (líneas 6275–7035 y esquema `EventoAsistenciaSocialResponse`) y `src/services/asistenciaSocialService.ts` (líneas 218–223, 355–362 y 402–410).
- **Commit de solución:** `fix(asistencia-social): resolver observaciones QA de HU-31 (BUG-H31-WEB-01..06)`
- **Resolución verificada:** Se regeneró `src/types/api-generated.d.ts` alineado con `sgrai-api` (`openapi.json` v0.13.0), declarando `"/api/eventos-atp/asistencia-social/{id}"` (`patch`) junto con los atributos `eventoAtpId`, `asistenteSocialId`, `detallesEvaluacion`, `asignadoPor` y `asignadoEn`. En `asistenciaSocialService.ts` se eliminaron todas las conversiones forzadas `as unknown as` y la duplicación de `x-user-id`, consumiendo directamente `apiClient.POST`, `apiClient.GET` y `apiClient.PATCH` con inferencia tipada de `openapi-fetch`. `npx next typegen && npx tsc --noEmit` y `asistenciaSocialService.test.ts` certifican el cumplimiento estricto del contrato.

---

### 2.2. `BUG-H31-WEB-02` (Severidad: Alta — Corregido) — Rechazo explícito ante fallo de red en `asignarAsistenteSocial` sin simular asignación exitosa
- **Estado:** `CORREGIDO`
- **Archivos verificados:** `src/services/asistenciaSocialService.ts` (líneas 474–490) y `src/services/__tests__/asistenciaSocialService.test.ts` (líneas 234–246).
- **Commit de solución:** `fix(asistencia-social): resolver observaciones QA de HU-31 (BUG-H31-WEB-01..06)`
- **Resolución verificada:** En el bloque `catch` de `asignarAsistenteSocial()`, se suprimió el mock de contingencia que fabricaba un objeto `ASIGNADO` ante errores `TypeError` de `fetch`. Ante fallo de conectividad (`isNetworkError`), el servicio lanza `AsistenciaSocialServiceError` con `statusCode: 0` y mensaje claro (*"No fue posible conectar con el servidor para confirmar la asignación. Verifique su conexión e intente nuevamente."*), preservando el modal abierto y el evento en estado `PENDIENTE`. Validado mediante prueba unitaria dedicada `BUG-H31-WEB-02`.

---

### 2.3. `BUG-H31-WEB-03` (Severidad: Alta — Corregido) — Invalidación de selección fantasma, debounce y manejo visible de errores en `ModalAsignarAsistenteSocial.tsx`
- **Estado:** `CORREGIDO`
- **Archivos verificados:** `src/components/asistencia-social/ModalAsignarAsistenteSocial.tsx` (líneas 39–65, 128, 187–203) y `src/components/asistencia-social/__tests__/ModalAsignarAsistenteSocial.test.tsx` (líneas 145–212).
- **Commit de solución:** `fix(asistencia-social): resolver observaciones QA de HU-31 (BUG-H31-WEB-01..06)`
- **Resolución verificada:** `ModalAsignarAsistenteSocial` incorpora debounce de `250 ms` sobre el término de búsqueda (`busquedaDebounced`), desestructura `error` desde `useAsistentesSociales` desplegando un bloque `role="alert"` con botón **Reintentar** ante fallos de carga (`403`/`401`/`500`) en lugar de simular una nómina vacía, y evalúa `seleccionValida` / `asistenteSeleccionadoVigente` contra el subconjunto `disponibles` visible para deshabilitar **Confirmar Asignación** si la búsqueda o recarga excluye al profesional previamente marcado.

---

### 2.4. `BUG-H31-WEB-04` (Severidad: Media — Corregido) — Sincronización reactiva WebSocket en bandeja `ASIGNADO`, estabilidad de salas y modal de detalle vivo
- **Estado:** `CORREGIDO`
- **Archivos verificados:** `src/hooks/useEventosAsistenciaSocial.ts` (líneas 151–282), `src/components/asistencia-social/AsistenciaSocialTabla.tsx` (líneas 113–120 y 473–509), `src/hooks/__tests__/useEventosAsistenciaSocial.test.ts` (líneas 400–445) y `src/components/asistencia-social/__tests__/AsistenciaSocialClient.test.tsx` (líneas 233–268).
- **Commit de solución:** `fix(asistencia-social): resolver observaciones QA de HU-31 (BUG-H31-WEB-01..06)`
- **Resolución verificada:**
  1. `actualizarEventoLocalmente()` incorpora reactivamente en página 1 (sin filtros complejos) los eventos recibidos por `asistencia_social:actualizada` cuyo estado coincide con el filtro activo (ej. `?estado=ASIGNADO`), o dispara recarga controlada mediante `fetchDataRef` cuando existen filtros adicionales.
  2. El `useEffect` de Socket.io mantiene dependencias vacías `[]` apoyándose en `useRef` (`fetchDataRef`, `agregarEventoRef`, `actualizarEventoRef`) y utiliza `suscribirSalasSocket` sin re-emitir `join`/`unirse` al modificar filtros.
  3. `AsistenciaSocialTabla` almacena `eventoSeleccionadoId` y deriva el objeto vivo desde `eventos`, actualizando en tiempo real el modal **Ver Detalle** abierto cuando arriba `asistencia_social:actualizada`.

---

### 2.5. `BUG-H31-WEB-05` (Severidad: Media — Corregido) — Autorización RBAC estricta por permiso `asistencia_social:crear` en Drawer de Incidente y Bandeja Social
- **Estado:** `CORREGIDO`
- **Archivos verificados:** `src/components/mando/IncidenteDetalleDrawer.tsx` (líneas 106–111), `src/components/asistencia-social/AsistenciaSocialClient.tsx` (líneas 38–55 y 168), `src/components/mando/__tests__/IncidenteDetalleDrawer.test.tsx` (líneas 2287–2347) y `src/components/asistencia-social/__tests__/AsistenciaSocialClient.test.tsx` (líneas 270–314).
- **Commit de solución:** `fix(asistencia-social): resolver observaciones QA de HU-31 (BUG-H31-WEB-01..06)`
- **Resolución verificada:** En `IncidenteDetalleDrawer.tsx`, `puedeCrearEventoFibe` aplica política *fail-closed* verificando `Boolean(auth && !auth.cargando && auth.estaAutenticado && auth.tienePermiso('asistencia_social:crear'))`, eliminando el fallback permisivo `!auth ? true` y el bypass por `rolCodigo`. En `AsistenciaSocialClient.tsx`, tanto `puedeCrear` como `puedeAsignar` quedan unificados bajo `tienePermisoCrear` (evaluado estrictamente con `AuthContext` autenticado cuando está presente, o `hasPermission` en modo simulado), ocultando **+ Nuevo Evento Social** y **Asignar Asistente** si falta el permiso `asistencia_social:crear`.

---

### 2.6. `BUG-H31-WEB-06` (Severidad: Baja — Corregido) — Eliminación de advertencias `act(...)` en `stderr` y ampliación de cobertura de borde
- **Estado:** `CORREGIDO`
- **Archivos verificados:** `src/components/asistencia-social/__tests__/EventoAsistenciaSocialForm.test.tsx` (líneas 839 y 867), `src/components/asistencia-social/__tests__/ModalAsignarAsistenteSocial.test.tsx` (líneas 145–212) y `src/services/__tests__/asistenciaSocialService.test.ts` (líneas 234–246).
- **Commit de solución:** `fix(asistencia-social): resolver observaciones QA de HU-31 (BUG-H31-WEB-01..06)`
- **Resolución verificada:** En `EventoAsistenciaSocialForm.test.tsx`, la espera explícita sobre la estabilización asíncrona inicial (`findByRole('option', ...)`) erradicó los `8` warnings `act(...)` en `stderr`. Se añadieron pruebas unitarias/componente para fallo `403` con reintento en modal, invalidación de selección al filtrar búsqueda y manejo de error de red en `asignarAsistenteSocial`. La ejecución conjunta de las `8` suites (`99/99` tests) finaliza completamente limpia en `stderr`.

---

## 3. Matriz Consolidada de Casos de Prueba (13 Columnas)

| ID Caso | Título del Caso de Prueba | Tipo de Prueba | Nivel | Prioridad | Precondición | Datos de Prueba (Payload / Headers / Query) | Resultado Esperado | Resultado Obtenido | Estado | Fecha / Hora Ejecución | Fecha / Hora Re-Test | Solución / Commit |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **BUG-H31-WEB-01** | Sincronización de contrato OpenAPI en `api-generated.d.ts` y eliminación de casts `as unknown as` en `asignarAsistenteSocial` | Contrato API / Tipado Estático | Estático / Servicio | Alta | Rama `feature/h31-asignar-asistente-eventos-manuales` con `openapi-fetch` sobre `src/types/api-generated.d.ts`. | Ruta `PATCH /api/eventos-atp/asistencia-social/{id}` y campos `asistenteSocialId`/`detallesEvaluacion`/`asignadoPor` en `src/types/api-generated.d.ts` | El spec generado declara `PATCH /api/eventos-atp/asistencia-social/{id}` y `asistenciaSocialService.ts` consume `apiClient.PATCH` sin casts `as unknown as` ni header duplicado. | En Re-Test: `api-generated.d.ts` sincronizado con OpenAPI v0.13.0; `asistenciaSocialService.ts` sin `as unknown as` ni `x-user-id` duplicado; `tsc --noEmit` con 0 errores. | CORREGIDO | 30/11/2026 13:45 | 02/12/2026 18:36 | fix(asistencia-social): resolver observaciones QA de HU-31 (BUG-H31-WEB-01..06) |
| **BUG-H31-WEB-02** | Manejo seguro de errores de red en mutación `PATCH` sin simular asignación exitosa | Integridad Operacional / Resiliencia | Unitario / Servicio | Alta | Evento en estado `PENDIENTE` y falla de conectividad hacia `sgrai-api` durante `asignarAsistenteSocial`. | `apiClient.PATCH` rechaza con `new TypeError('Failed to fetch')` | El servicio lanza `AsistenciaSocialServiceError`, el modal permanece abierto mostrando alerta y el evento sigue en estado `PENDIENTE`. | En Re-Test: `asignarAsistenteSocial` lanza `AsistenciaSocialServiceError` con `statusCode: 0` sin mock ficticio; validado con prueba unitaria `BUG-H31-WEB-02`. | CORREGIDO | 30/11/2026 13:45 | 02/12/2026 18:36 | fix(asistencia-social): resolver observaciones QA de HU-31 (BUG-H31-WEB-01..06) |
| **BUG-H31-WEB-03** | Invalidación de selección fantasma al filtrar/actualizar y despliegue de errores de nómina en `ModalAsignarAsistenteSocial` | Funcional / Robustez UI | Componente / Integración | Alta | Modal abierto con profesional seleccionado; luego búsqueda sin resultados o error `403` en `GET /api/personal`. | Selección de `50000000-...-0001` seguida de búsqueda `'ZZZ'` o rechazo `Error('... 403')` | Se deshabilita/invalida la selección que deja de estar en `disponibles`, se aplica debounce de 250ms y se muestra `role="alert"` con reintento ante error de carga. | En Re-Test: debounce de 250ms operativo, `seleccionValida` deshabilita Confirmar al filtrar y el modal despliega `role="alert"` + botón `Reintentar` ante error de carga (`4/4` tests). | CORREGIDO | 30/11/2026 13:45 | 02/12/2026 18:36 | fix(asistencia-social): resolver observaciones QA de HU-31 (BUG-H31-WEB-01..06) |
| **BUG-H31-WEB-04** | Reactividad WebSocket en bandeja filtrada `estado=ASIGNADO`, estabilidad de suscripción y detalle modal vivo | Tiempo Real / WebSocket | Hook / Componente | Media | Operador en `/gestion/asistente-social?estado=ASIGNADO` o con modal `Ver Detalle` abierto al llegar `asistencia_social:actualizada`. | Evento Socket.io `asistencia_social:actualizada` con `{ id, estado: 'ASIGNADO', asistenteSocialNombre }` y cambio de filtros | El evento aparece en bandeja `ASIGNADO`, el modal de detalle refleja el cambio sin reabrir y los filtros no disparan re-suscripciones de socket. | En Re-Test: bandeja `ASIGNADO` incorpora el evento, dependencias de socket `[]` con `suscribirSalasSocket` evitan re-emisiones y `eventoSeleccionadoId` actualiza el detalle en vivo. | CORREGIDO | 30/11/2026 13:45 | 02/12/2026 18:36 | fix(asistencia-social): resolver observaciones QA de HU-31 (BUG-H31-WEB-01..06) |
| **BUG-H31-WEB-05** | Control estricto de permiso RBAC `asistencia_social:crear` en *Crear Evento FIBE* y consistencia con `puedeCrear` | Seguridad / RBAC | Componente | Media | Usuario Encargado con permiso `asistencia_social:crear` revocado o sesión sin `AuthContext` en `IncidenteDetalleDrawer` y `AsistenciaSocialClient`. | `auth = null` o `auth.tienePermiso('asistencia_social:crear') === false` con `rolCodigo: 'ENCARGADO'` | Tanto `Crear Evento FIBE` como `+ Nuevo Evento Social` y `Asignar Asistente` se ocultan si falta el permiso `asistencia_social:crear`. | En Re-Test: `IncidenteDetalleDrawer` aplica fail-closed estricto y `AsistenciaSocialClient` unifica `puedeCrear` y `puedeAsignar` bajo `tienePermisoCrear`; verificado en `IncidenteDetalleDrawer.test.tsx` y `AsistenciaSocialClient.test.tsx`. | CORREGIDO | 30/11/2026 13:45 | 02/12/2026 18:36 | fix(asistencia-social): resolver observaciones QA de HU-31 (BUG-H31-WEB-01..06) |
| **BUG-H31-WEB-06** | Eliminación de advertencias React `act(...)` en `EventoAsistenciaSocialForm.test.tsx` y cobertura de borde en `ModalAsignarAsistenteSocial.test.tsx` | Calidad de Pruebas / CI | Unitario / Componente | Baja | Ejecución de suites con `npx vitest run`. | `src/components/asistencia-social/__tests__/EventoAsistenciaSocialForm.test.tsx`, `ModalAsignarAsistenteSocial.test.tsx`, `asistenciaSocialService.test.ts` | 0 advertencias `act(...)` en `stderr` y pruebas automatizadas para error de carga, invalidación de selección en modal y fallo de red en servicio. | En Re-Test: 0 advertencias `act(...)` en `stderr` en las 8 suites (`99/99` tests passing) y nuevos tests de borde aprobados. | CORREGIDO | 30/11/2026 13:45 | 02/12/2026 18:36 | fix(asistencia-social): resolver observaciones QA de HU-31 (BUG-H31-WEB-01..06) |
| **TC-H31-WEB-01** | Visibilidad de acción 'Asignar Asistente' en eventos `PENDIENTE` de `/gestion/asistente-social` para perfil autorizado | Funcional / UI | Componente | Crítica | Usuario Encargado con permiso `asistencia_social:crear` y al menos un evento en estado `PENDIENTE`. | Evento `AS-2026-0001` con `estado: 'PENDIENTE'`, `hasPermission('asistencia_social:crear') = true` | La columna Acciones muestra el botón primario `Asignar Asistente` con ícono `UserCheck` (Lucide) junto a `Ver Detalle`. | Botón `Asignar Asistente` renderizado exclusivamente en filas con `estado === 'PENDIENTE'` y `puedeAsignar === true`. | APROBADO | 30/11/2026 13:45 | 02/12/2026 18:36 | feat(asistencia-social): implementar asignación de asistente social a eventos manuales (H31) |
| **TC-H31-WEB-02** | Ocultamiento de acción 'Asignar Asistente' en eventos que no están en estado `PENDIENTE` | Regla de Negocio / UI | Componente | Alta | Eventos en estados `ASIGNADO`, `EN_EVALUACION_FIBE`, `FINALIZADO` o `DESCARTADO` en la tabla. | Filas con `estado: 'ASIGNADO'` tras confirmación o carga inicial | El botón `Asignar Asistente` no se renderiza en eventos ya asignados o cerrados; se muestra `Asig.: <Nombre>`. | Acción ocultada inmediatamente tras transición a `ASIGNADO`, mostrando el profesional asignado bajo el badge. | APROBADO | 30/11/2026 13:45 | 02/12/2026 18:36 | feat(asistencia-social): implementar asignación de asistente social a eventos manuales (H31) |
| **TC-H31-WEB-03** | Ocultamiento estricto del botón 'Asignar Asistente' para usuario con permiso solo `asistencia_social:leer` | Seguridad / RBAC | Componente / Integración | Crítica | Sesión activa con rol `Asistente Social` y permisos limitados a `asistencia_social:leer`. | `mockRol = 'Asistente Social'`, `hasPermission('asistencia_social:crear') = false` | La tabla despliega los casos sociales pero oculta completamente el botón `Asignar Asistente`. | `queryByRole('button', { name: /Asignar Asistente/i })` retorna `null`; validado por `AsistenciaSocialClient.test.tsx`. | APROBADO | 30/11/2026 13:45 | 02/12/2026 18:36 | test(asistencia-social): agregar pruebas unitarias y de integración para asignación H31 |
| **TC-H31-WEB-04** | Despliegue del modal selector filtrando exclusivamente profesionales `ASISTENTE_SOCIAL` en estado `disponible` | Funcional / Modal | Componente | Crítica | Clic en `Asignar Asistente` sobre un evento `PENDIENTE` en la tabla. | Consulta `GET /api/personal?rolCodigo=ASISTENTE_SOCIAL&estadoOperativo=disponible&page=1&limit=50` | Se abre `ModalAsignarAsistenteSocial` con resumen del caso y radio-cards solo de profesionales con `estadoOperativo === 'disponible'`, mostrando RUT, delegación y fichas FIBE activas. | Modal desplegado con CSS Modules institucional plano, filtro defensivo `estadoOperativo === 'disponible'` y metadatos completos. | APROBADO | 30/11/2026 13:45 | 02/12/2026 18:36 | feat(asistencia-social): implementar asignación de asistente social a eventos manuales (H31) |
| **TC-H31-WEB-05** | Confirmación de asignación vía `PATCH /api/eventos-atp/asistencia-social/{id}` con payload validado por Zod | Funcional / Integración | Servicio / Componente | Crítica | Profesional disponible seleccionado en modal (`asistenteSocialId` UUID válido). | `PATCH /api/eventos-atp/asistencia-social/70000000-0000-4000-8000-000000000001`, body `{"asistenteSocialId":"50000000-0000-4000-8000-000000000001"}`, Bearer JWT | Se invoca `asignarAsistenteSocial` con tipado OpenAPI estricto sin headers redundantes, retorna entidad actualizada con `estado: 'ASIGNADO'`, `asistenteSocialId` y `actualizadoEn`, y cierra el modal. | Invocación única de `apiClient.PATCH`, retorno normalizado con `estado: 'ASIGNADO'` y cierre correcto del modal. | APROBADO | 30/11/2026 13:45 | 02/12/2026 18:36 | fix(asistencia-social): resolver observaciones QA de HU-31 (BUG-H31-WEB-01..06) |
| **TC-H31-WEB-06** | Actualización inmediata del badge a `ASIGNADO` y banner de confirmación en la tabla sin recargar página | Reactividad UI | Integración | Crítica | Asignación confirmada desde `ModalAsignarAsistenteSocial` dentro de `AsistenciaSocialClient`. | Respuesta 200 OK con `estado: 'ASIGNADO'` y `asistenteSocialNombre: 'Camila Valenzuela Castro'` | El badge de la fila cambia a `ASIGNADO`, aparece `Asig.: Camila Valenzuela Castro`, desaparece el botón de asignación y se muestra aviso verde `role="status"`. | Badge actualizado a `ASIGNADO` instantáneamente en DOM sin recarga; validado en `AsistenciaSocialClient.test.tsx`. | APROBADO | 30/11/2026 13:45 | 02/12/2026 18:36 | test(asistencia-social): agregar pruebas unitarias y de integración para asignación H31 |
| **TC-H31-WEB-07** | Gestión de conflicto concurrente `409 Conflict` con alerta en modal y recarga automática de disponibles | Concurrencia / Robustez | Servicio / Componente | Alta | Profesional seleccionado deja de estar disponible antes de confirmar la asignación. | Respuesta HTTP `409 Conflict` con `{"message":"El asistente social seleccionado ya no se encuentra disponible."}` | El servicio lanza `AsistenciaSocialServiceError(409)`, el modal muestra alerta `role="alert"`, limpia la selección y ejecuta `recargar()` de disponibles. | Alerta visible y nueva invocación automática a `obtenerAsistentesSociales` certificadas por Vitest. | APROBADO | 30/11/2026 13:45 | 02/12/2026 18:36 | feat(asistencia-social): implementar asignación de asistente social a eventos manuales (H31) |
| **TC-H31-WEB-08** | Propagación de rechazo RBAC `403 Forbidden` y validación `400 Bad Request` desde `asignarAsistenteSocial` | Seguridad / Validación | Unitario / Servicio | Alta | Intento de invocación `PATCH` sin permiso `asistencia_social:crear` o con payload inválido. | Respuesta HTTP `403` o `400` con `errors: [{ campo, mensaje }]` | `asignarAsistenteSocial` lanza `AsistenciaSocialServiceError` preservando `statusCode` (`403`/`400`) y `fieldErrors`. | Excepciones tipadas con `statusCode: 403` y parseo de `fieldErrors` validadas en `asistenciaSocialService.test.ts`. | APROBADO | 30/11/2026 13:45 | 02/12/2026 18:36 | test(asistencia-social): agregar pruebas unitarias y de integración para asignación H31 |
| **TC-H31-WEB-09** | Recepción WebSocket `asistencia_social:actualizada` en `useEventosAsistenciaSocial` y preservación de `detallesEvaluacion` | Tiempo Real / WebSocket | Hook / Unitario | Alta | Bandeja cargada con evento `PENDIENTE` que posee `detallesEvaluacion` en memoria. | Emisión Socket.io `asistencia_social:actualizada` con `estado: 'ASIGNADO'` omitiendo `detallesEvaluacion` | El hook se suscribe a salas `asistente_social`, `sala:encargados`, `encargado`, `centro_mando`, actualiza estado a `ASIGNADO` y preserva `detallesEvaluacion` previo. | Estado actualizado a `ASIGNADO` con preservación íntegra de familias, niños y personas con discapacidad en `useEventosAsistenciaSocial.test.ts`. | APROBADO | 30/11/2026 13:45 | 02/12/2026 18:36 | feat(asistencia-social): normalizar y preservar detallesEvaluacion en sincronización en tiempo real |
| **TC-H31-WEB-10** | Creación con asignación opcional inmediata (Opción A) en `EventoAsistenciaSocialForm` y redirección a `?estado=ASIGNADO` | Regresión H28 / Integración | Componente / Servicio | Alta | Encargado registra un evento manual en `/gestion/asistente-social/nuevo` seleccionando un asistente disponible en Sección 4. | `POST /api/eventos-atp/asistencia-social` con `asistenteSocialId` válido | El payload incluye `asistenteSocialId`, el evento nace en estado `ASIGNADO` y redirige a `/gestion/asistente-social?estado=ASIGNADO`, inicializando el filtro desde `searchParams`. | Creación atómica en estado `ASIGNADO`, redirección con query param y lectura inicial en `AsistenciaSocialClient` verificadas. | APROBADO | 30/11/2026 13:45 | 02/12/2026 18:36 | feat(asistencia-social): asignar asistente social opcional al crear evento (Opción A) y alinear contexto H39 |
| **TC-H31-WEB-11** | Precarga consolidada de contexto H39/H38 y desglose demográfico por familia con validación de coherencia y contactos separados | Regresión H28 / Dominio | Unitario / Componente | Alta | Vinculación opcional a incidente verificado o ingreso manual de múltiples familias en `EventoAsistenciaSocialForm`. | Desglose con 2 familias, niños/adultos mayores/discapacidad/electrodependientes, contacto preliminar por familia y validación de RUT | Al añadir familias se descarta la aproximación previa, se bloquean incoherencias demográficas (`niños + adultos > total`) y cada familia mantiene su contacto independiente. | Validación de coherencia demográfica, descarte de aproximación y separación de contacto por familia verificados en 23 pruebas unitarias/componente. | APROBADO | 30/11/2026 13:45 | 02/12/2026 18:36 | feat(asistencia-social): separar contacto preliminar por familia, validar coherencia y renombrar detalle |
| **TC-H31-WEB-12** | Despliegue del detalle completo del evento con asistente asignado, responsable (`asignadoPor`), `actualizadoEn` y desglose familiar | Funcional / UI | Componente | Media | Clic en `Ver Detalle` sobre evento en estado `ASIGNADO` con desglose por familias. | `estado: 'ASIGNADO'`, `asistenteSocialNombre: 'Camila Valenzuela Castro'`, `asignadoPor: { nombre: 'Encargado de Operaciones' }`, `actualizadoEn: '2026-10-05T16:30:00.000Z'` | `EventoAsistenciaSocialDetalleModal` titulado *Detalle de Evento de Asistencia Social* exhibe profesional asignado, quien asignó, última actualización, grupos vulnerables y contactos por familia. | Todos los bloques y la delimitación preliminar respecto a FIBE renderizan correctamente (`7/7` tests en `EventoAsistenciaSocialDetalleModal.test.tsx`). | APROBADO | 30/11/2026 13:45 | 02/12/2026 18:36 | fix(asistencia-social): resolver observaciones QA de HU-31 (BUG-H31-WEB-01..06) |
| **TC-H31-WEB-13** | Acceso directo 'Crear Evento FIBE' desde `IncidenteDetalleDrawer` cuando `requiereAsistenciaSocial` es verdadero | Funcional / Integración | Componente | Media | Incidente abierto en `IncidenteDetalleDrawer` marcado con `requiereAsistenciaSocial: true` y permiso `asistencia_social:crear`. | Prop `detalle.requiereAsistenciaSocial = true`, `AuthContext` autenticado con `asistencia_social:crear` | La cabecera despliega el enlace `Crear Evento FIBE` apuntando a `/gestion/asistente-social/nuevo?incidenteId=<id>`. | Enlace renderizado con ruta precargada exacta; verificado en `IncidenteDetalleDrawer.test.tsx`. | APROBADO | 30/11/2026 13:45 | 02/12/2026 18:36 | feat(mando): agregar acceso directo Crear Evento FIBE en detalle de incidente |
| **TC-H31-WEB-14** | Cumplimiento de diseño institucional municipal, iconografía Lucide y prohibición de `next/font/google` | Estándar UI / Arquitectura | Estático | Alta | Auditoría de `ModalAsignarAsistenteSocial.tsx`, `ModalAsignarAsistenteSocial.module.css` y `src/`. | `grep -rn "next/font/google" src` e inspección de CSS Modules y componentes base `<Button>`/`<Heading>` | 0 imports de `next/font/google`, 0 emojis en UI, esquinas rectas (`border-radius: 0px`), uso exclusivo de `lucide-react` y tokens municipales. | `OK: sin Google Fonts`; diseño plano con tokens `--color-primary-teal`, `--color-bg-light`, `--radius-none` e íconos Lucide verificados. | APROBADO | 30/11/2026 13:45 | 02/12/2026 18:36 | feat(asistencia-social): implementar asignación de asistente social a eventos manuales (H31) |
| **TC-H31-WEB-15** | Documentación funcional en manuales de usuario H31 y H28 | Documentación | Revisión | Media | Revisión de `docs/manuals/H31-asignar-asistente-social.md` y `docs/manuals/H28-crear-evento-asistencia-social.md`. | Rutas `/docs/manuals/H31-asignar-asistente-social.md` y `/docs/manuals/H28-crear-evento-asistencia-social.md` | Manuales describen rol, objetivo, ciclo de estados (`PENDIENTE` -> `ASIGNADO` -> `EN_EVALUACION_FIBE` -> `FINALIZADO`), pasos numerados, errores (409/403) y relación con `sgrai-api`/`sgrai-pwa`. | Ambos manuales presentes, claros, con vínculos relativos válidos y delimitación de antecedentes preliminares vs FIBE. | APROBADO | 30/11/2026 13:45 | 02/12/2026 18:36 | docs(manuals): agregar manual de usuario H31 para asignación de asistente social |
| **TC-H31-WEB-16** | Regresión global de suites Vitest, análisis estático ESLint, TypeScript y compilación Next.js de producción | Regresión / CI-CD | Sistema | Crítica | Ejecución completa de validaciones de integración continua sobre la rama tras Re-Test. | `npm test -- --run`, `npm run lint`, `npx next typegen && npx tsc --noEmit`, `npm run build` | 100% de suites de regresión aprobadas, 0 errores ESLint, 0 errores `tsc` y build standalone de Next.js exitoso. | `169/169` archivos (`1286/1286` tests) passing, `npm run lint` 0 errores, `tsc --noEmit` 0 errores y `next build` exitoso (`51/51` páginas). | APROBADO | 30/11/2026 13:45 | 02/12/2026 18:36 | fix(asistencia-social): resolver observaciones QA de HU-31 (BUG-H31-WEB-01..06) |
| **TC-H31-WEB-17** | Validación HTTP en vivo contra `sgrai-api` (`http://localhost:3001`) de contrato OpenAPI, auth JWT, RBAC 403, validación 400 y 404 | Integración API / RBAC | API / cURL | Crítica | Servicio `sgrai-api` activo en `http://localhost:3001` (`OpenAPI v0.13.0`). | `GET /api/health`, `GET /api/personal`, `GET /api/eventos-atp/asistencia-social`, `PATCH /api/eventos-atp/asistencia-social/{id}` (sin token, con `callcenter@valdivia.cl`, UUID inválido y UUID inexistente con `encargado@valdivia.cl`) | `200 OK` en health y consultas autenticadas; `401` sin Bearer token; `403` para Call Center sin `asistencia_social:crear`; `400` para UUID inválido; `404` para evento inexistente. | Respuestas HTTP en vivo observadas y alineadas al 100% con el contrato tipado de `src/types/api-generated.d.ts`. | APROBADO | 02/12/2026 18:36 | - | fix(asistencia-social): resolver observaciones QA de HU-31 (BUG-H31-WEB-01..06) |
| **TC-H31-WEB-18** | Integración limpia con `origin/develop` (`H60`) manteniendo filtro `eventoAtpId` y vinculación ATP en bandeja social | Integración / Ramas | Git / Integración | Alta | Merge de `origin/develop` sobre `feature/h31-asignar-asistente-eventos-manuales`. | `git merge-tree --write-tree HEAD origin/develop` y suites `AsistenciaSocialFiltros.test.tsx` + `EventoAsistenciaSocialDetalleModal.test.tsx` | 0 conflictos de merge con `origin/develop`, filtro `eventoAtpId` y panel `VinculoEventoAtpPanel` operativos junto a las funcionalidades de HU-31. | `git merge-tree` limpio (`0` conflictos) y `12/12` suites de Asistencia Social (`82/82` tests) aprobadas. | APROBADO | 02/12/2026 18:36 | - | merge: integrar origin/develop en feature/h31-asignar-asistente-eventos-manuales |

---

## 4. Bloque TSV

````tsv
ID Caso	Título del Caso de Prueba	Tipo de Prueba	Nivel	Prioridad	Precondición	Datos de Prueba (Payload / Headers / Query)	Resultado Esperado	Resultado Obtenido	Estado	Fecha / Hora Ejecución	Fecha / Hora Re-Test	Solución / Commit
BUG-H31-WEB-01	Sincronización de contrato OpenAPI en api-generated.d.ts y eliminación de casts as unknown as en asignarAsistenteSocial	Contrato API / Tipado Estático	Estático / Servicio	Alta	Rama feature/h31-asignar-asistente-eventos-manuales con openapi-fetch sobre src/types/api-generated.d.ts.	Ruta PATCH /api/eventos-atp/asistencia-social/{id} y campos asistenteSocialId/detallesEvaluacion/asignadoPor en src/types/api-generated.d.ts	El spec generado declara PATCH /api/eventos-atp/asistencia-social/{id} y asistenciaSocialService.ts consume apiClient.PATCH sin casts as unknown as ni header duplicado.	En Re-Test: api-generated.d.ts sincronizado con OpenAPI v0.13.0; asistenciaSocialService.ts sin as unknown as ni x-user-id duplicado; tsc --noEmit con 0 errores.	CORREGIDO	30/11/2026 13:45	02/12/2026 18:36	fix(asistencia-social): resolver observaciones QA de HU-31 (BUG-H31-WEB-01..06)
BUG-H31-WEB-02	Manejo seguro de errores de red en mutación PATCH sin simular asignación exitosa	Integridad Operacional / Resiliencia	Unitario / Servicio	Alta	Evento en estado PENDIENTE y falla de conectividad hacia sgrai-api durante asignarAsistenteSocial.	apiClient.PATCH rechaza con new TypeError('Failed to fetch')	El servicio lanza AsistenciaSocialServiceError, el modal permanece abierto mostrando alerta y el evento sigue en estado PENDIENTE.	En Re-Test: asignarAsistenteSocial lanza AsistenciaSocialServiceError con statusCode: 0 sin mock ficticio; validado con prueba unitaria BUG-H31-WEB-02.	CORREGIDO	30/11/2026 13:45	02/12/2026 18:36	fix(asistencia-social): resolver observaciones QA de HU-31 (BUG-H31-WEB-01..06)
BUG-H31-WEB-03	Invalidación de selección fantasma al filtrar/actualizar y despliegue de errores de nómina en ModalAsignarAsistenteSocial	Funcional / Robustez UI	Componente / Integración	Alta	Modal abierto con profesional seleccionado; luego búsqueda sin resultados o error 403 en GET /api/personal.	Selección de 50000000-...-0001 seguida de búsqueda 'ZZZ' o rechazo Error('... 403')	Se deshabilita/invalida la selección que deja de estar en disponibles, se aplica debounce de 250ms y se muestra role="alert" con reintento ante error de carga.	En Re-Test: debounce de 250ms operativo, seleccionValida deshabilita Confirmar al filtrar y el modal despliega role="alert" + botón Reintentar ante error de carga (4/4 tests).	CORREGIDO	30/11/2026 13:45	02/12/2026 18:36	fix(asistencia-social): resolver observaciones QA de HU-31 (BUG-H31-WEB-01..06)
BUG-H31-WEB-04	Reactividad WebSocket en bandeja filtrada estado=ASIGNADO, estabilidad de suscripción y detalle modal vivo	Tiempo Real / WebSocket	Hook / Componente	Media	Operador en /gestion/asistente-social?estado=ASIGNADO o con modal Ver Detalle abierto al llegar asistencia_social:actualizada.	Evento Socket.io asistencia_social:actualizada con { id, estado: 'ASIGNADO', asistenteSocialNombre } y cambio de filtros	El evento aparece en bandeja ASIGNADO, el modal de detalle refleja el cambio sin reabrir y los filtros no disparan re-suscripciones de socket.	En Re-Test: bandeja ASIGNADO incorpora el evento, dependencias de socket [] con suscribirSalasSocket evitan re-emisiones y eventoSeleccionadoId actualiza el detalle en vivo.	CORREGIDO	30/11/2026 13:45	02/12/2026 18:36	fix(asistencia-social): resolver observaciones QA de HU-31 (BUG-H31-WEB-01..06)
BUG-H31-WEB-05	Control estricto de permiso RBAC asistencia_social:crear en Crear Evento FIBE y consistencia con puedeCrear	Seguridad / RBAC	Componente	Media	Usuario Encargado con permiso asistencia_social:crear revocado o sesión sin AuthContext en IncidenteDetalleDrawer y AsistenciaSocialClient.	auth = null o auth.tienePermiso('asistencia_social:crear') === false con rolCodigo: 'ENCARGADO'	Tanto Crear Evento FIBE como + Nuevo Evento Social y Asignar Asistente se ocultan si falta el permiso asistencia_social:crear.	En Re-Test: IncidenteDetalleDrawer aplica fail-closed estricto y AsistenciaSocialClient unifica puedeCrear y puedeAsignar bajo tienePermisoCrear; verificado en IncidenteDetalleDrawer.test.tsx y AsistenciaSocialClient.test.tsx.	CORREGIDO	30/11/2026 13:45	02/12/2026 18:36	fix(asistencia-social): resolver observaciones QA de HU-31 (BUG-H31-WEB-01..06)
BUG-H31-WEB-06	Eliminación de advertencias React act(...) en EventoAsistenciaSocialForm.test.tsx y cobertura de borde en ModalAsignarAsistenteSocial.test.tsx	Calidad de Pruebas / CI	Unitario / Componente	Baja	Ejecución de suites con npx vitest run.	src/components/asistencia-social/__tests__/EventoAsistenciaSocialForm.test.tsx, ModalAsignarAsistenteSocial.test.tsx, asistenciaSocialService.test.ts	0 advertencias act(...) en stderr y pruebas automatizadas para error de carga, invalidación de selección en modal y fallo de red en servicio.	En Re-Test: 0 advertencias act(...) en stderr en las 8 suites (99/99 tests passing) y nuevos tests de borde aprobados.	CORREGIDO	30/11/2026 13:45	02/12/2026 18:36	fix(asistencia-social): resolver observaciones QA de HU-31 (BUG-H31-WEB-01..06)
TC-H31-WEB-01	Visibilidad de acción 'Asignar Asistente' en eventos PENDIENTE de /gestion/asistente-social para perfil autorizado	Funcional / UI	Componente	Crítica	Usuario Encargado con permiso asistencia_social:crear y al menos un evento en estado PENDIENTE.	Evento AS-2026-0001 con estado: 'PENDIENTE', hasPermission('asistencia_social:crear') = true	La columna Acciones muestra el botón primario Asignar Asistente con ícono UserCheck (Lucide) junto a Ver Detalle.	Botón Asignar Asistente renderizado exclusivamente en filas con estado === 'PENDIENTE' y puedeAsignar === true.	APROBADO	30/11/2026 13:45	02/12/2026 18:36	feat(asistencia-social): implementar asignación de asistente social a eventos manuales (H31)
TC-H31-WEB-02	Ocultamiento de acción 'Asignar Asistente' en eventos que no están en estado PENDIENTE	Regla de Negocio / UI	Componente	Alta	Eventos en estados ASIGNADO, EN_EVALUACION_FIBE, FINALIZADO o DESCARTADO en la tabla.	Filas con estado: 'ASIGNADO' tras confirmación o carga inicial	El botón Asignar Asistente no se renderiza en eventos ya asignados o cerrados; se muestra Asig.: <Nombre>.	Acción ocultada inmediatamente tras transición a ASIGNADO, mostrando el profesional asignado bajo el badge.	APROBADO	30/11/2026 13:45	02/12/2026 18:36	feat(asistencia-social): implementar asignación de asistente social a eventos manuales (H31)
TC-H31-WEB-03	Ocultamiento estricto del botón 'Asignar Asistente' para usuario con permiso solo asistencia_social:leer	Seguridad / RBAC	Componente / Integración	Crítica	Sesión activa con rol Asistente Social y permisos limitados a asistencia_social:leer.	mockRol = 'Asistente Social', hasPermission('asistencia_social:crear') = false	La tabla despliega los casos sociales pero oculta completamente el botón Asignar Asistente.	queryByRole('button', { name: /Asignar Asistente/i }) retorna null; validado por AsistenciaSocialClient.test.tsx.	APROBADO	30/11/2026 13:45	02/12/2026 18:36	test(asistencia-social): agregar pruebas unitarias y de integración para asignación H31
TC-H31-WEB-04	Despliegue del modal selector filtrando exclusivamente profesionales ASISTENTE_SOCIAL en estado disponible	Funcional / Modal	Componente	Crítica	Clic en Asignar Asistente sobre un evento PENDIENTE en la tabla.	Consulta GET /api/personal?rolCodigo=ASISTENTE_SOCIAL&estadoOperativo=disponible&page=1&limit=50	Se abre ModalAsignarAsistenteSocial con resumen del caso y radio-cards solo de profesionales con estadoOperativo === 'disponible', mostrando RUT, delegación y fichas FIBE activas.	Modal desplegado con CSS Modules institucional plano, filtro defensivo estadoOperativo === 'disponible' y metadatos completos.	APROBADO	30/11/2026 13:45	02/12/2026 18:36	feat(asistencia-social): implementar asignación de asistente social a eventos manuales (H31)
TC-H31-WEB-05	Confirmación de asignación vía PATCH /api/eventos-atp/asistencia-social/{id} con payload validado por Zod	Funcional / Integración	Servicio / Componente	Crítica	Profesional disponible seleccionado en modal (asistenteSocialId UUID válido).	PATCH /api/eventos-atp/asistencia-social/70000000-0000-4000-8000-000000000001, body {"asistenteSocialId":"50000000-0000-4000-8000-000000000001"}, Bearer JWT	Se invoca asignarAsistenteSocial con tipado OpenAPI estricto sin headers redundantes, retorna entidad actualizada con estado: 'ASIGNADO', asistenteSocialId y actualizadoEn, y cierra el modal.	Invocación única de apiClient.PATCH, retorno normalizado con estado: 'ASIGNADO' y cierre correcto del modal.	APROBADO	30/11/2026 13:45	02/12/2026 18:36	fix(asistencia-social): resolver observaciones QA de HU-31 (BUG-H31-WEB-01..06)
TC-H31-WEB-06	Actualización inmediata del badge a ASIGNADO y banner de confirmación en la tabla sin recargar página	Reactividad UI	Integración	Crítica	Asignación confirmada desde ModalAsignarAsistenteSocial dentro de AsistenciaSocialClient.	Respuesta 200 OK con estado: 'ASIGNADO' y asistenteSocialNombre: 'Camila Valenzuela Castro'	El badge de la fila cambia a ASIGNADO, aparece Asig.: Camila Valenzuela Castro, desaparece el botón de asignación y se muestra aviso verde role="status".	Badge actualizado a ASIGNADO instantáneamente en DOM sin recarga; validado en AsistenciaSocialClient.test.tsx.	APROBADO	30/11/2026 13:45	02/12/2026 18:36	test(asistencia-social): agregar pruebas unitarias y de integración para asignación H31
TC-H31-WEB-07	Gestión de conflicto concurrente 409 Conflict con alerta en modal y recarga automática de disponibles	Concurrencia / Robustez	Servicio / Componente	Alta	Profesional seleccionado deja de estar disponible antes de confirmar la asignación.	Respuesta HTTP 409 Conflict con {"message":"El asistente social seleccionado ya no se encuentra disponible."}	El servicio lanza AsistenciaSocialServiceError(409), el modal muestra alerta role="alert", limpia la selección y ejecuta recargar() de disponibles.	Alerta visible y nueva invocación automática a obtenerAsistentesSociales certificadas por Vitest.	APROBADO	30/11/2026 13:45	02/12/2026 18:36	feat(asistencia-social): implementar asignación de asistente social a eventos manuales (H31)
TC-H31-WEB-08	Propagación de rechazo RBAC 403 Forbidden y validación 400 Bad Request desde asignarAsistenteSocial	Seguridad / Validación	Unitario / Servicio	Alta	Intento de invocación PATCH sin permiso asistencia_social:crear o con payload inválido.	Respuesta HTTP 403 o 400 con errors: [{ campo, mensaje }]	asignarAsistenteSocial lanza AsistenciaSocialServiceError preservando statusCode (403/400) y fieldErrors.	Excepciones tipadas con statusCode: 403 y parseo de fieldErrors validadas en asistenciaSocialService.test.ts.	APROBADO	30/11/2026 13:45	02/12/2026 18:36	test(asistencia-social): agregar pruebas unitarias y de integración para asignación H31
TC-H31-WEB-09	Recepción WebSocket asistencia_social:actualizada en useEventosAsistenciaSocial y preservación de detallesEvaluacion	Tiempo Real / WebSocket	Hook / Unitario	Alta	Bandeja cargada con evento PENDIENTE que posee detallesEvaluacion en memoria.	Emisión Socket.io asistencia_social:actualizada con estado: 'ASIGNADO' omitiendo detallesEvaluacion	El hook se suscribe a salas asistente_social, sala:encargados, encargado, centro_mando, actualiza estado a ASIGNADO y preserva detallesEvaluacion previo.	Estado actualizado a ASIGNADO con preservación íntegra de familias, niños y personas con discapacidad en useEventosAsistenciaSocial.test.ts.	APROBADO	30/11/2026 13:45	02/12/2026 18:36	feat(asistencia-social): normalizar y preservar detallesEvaluacion en sincronización en tiempo real
TC-H31-WEB-10	Creación con asignación opcional inmediata (Opción A) en EventoAsistenciaSocialForm y redirección a ?estado=ASIGNADO	Regresión H28 / Integración	Componente / Servicio	Alta	Encargado registra un evento manual en /gestion/asistente-social/nuevo seleccionando un asistente disponible en Sección 4.	POST /api/eventos-atp/asistencia-social con asistenteSocialId válido	El payload incluye asistenteSocialId, el evento nace en estado ASIGNADO y redirige a /gestion/asistente-social?estado=ASIGNADO, inicializando el filtro desde searchParams.	Creación atómica en estado ASIGNADO, redirección con query param y lectura inicial en AsistenciaSocialClient verificadas.	APROBADO	30/11/2026 13:45	02/12/2026 18:36	feat(asistencia-social): asignar asistente social opcional al crear evento (Opción A) y alinear contexto H39
TC-H31-WEB-11	Precarga consolidada de contexto H39/H38 y desglose demográfico por familia con validación de coherencia y contactos separados	Regresión H28 / Dominio	Unitario / Componente	Alta	Vinculación opcional a incidente verificado o ingreso manual de múltiples familias en EventoAsistenciaSocialForm.	Desglose con 2 familias, niños/adultos mayores/discapacidad/electrodependientes, contacto preliminar por familia y validación de RUT	Al añadir familias se descarta la aproximación previa, se bloquean incoherencias demográficas (niños + adultos > total) y cada familia mantiene su contacto independiente.	Validación de coherencia demográfica, descarte de aproximación y separación de contacto por familia verificados en 23 pruebas unitarias/componente.	APROBADO	30/11/2026 13:45	02/12/2026 18:36	feat(asistencia-social): separar contacto preliminar por familia, validar coherencia y renombrar detalle
TC-H31-WEB-12	Despliegue del detalle completo del evento con asistente asignado, responsable (asignadoPor), actualizadoEn y desglose familiar	Funcional / UI	Componente	Media	Clic en Ver Detalle sobre evento en estado ASIGNADO con desglose por familias.	estado: 'ASIGNADO', asistenteSocialNombre: 'Camila Valenzuela Castro', asignadoPor: { nombre: 'Encargado de Operaciones' }, actualizadoEn: '2026-10-05T16:30:00.000Z'	EventoAsistenciaSocialDetalleModal titulado Detalle de Evento de Asistencia Social exhibe profesional asignado, quien asignó, última actualización, grupos vulnerables y contactos por familia.	Todos los bloques y la delimitación preliminar respecto a FIBE renderizan correctamente (7/7 tests en EventoAsistenciaSocialDetalleModal.test.tsx).	APROBADO	30/11/2026 13:45	02/12/2026 18:36	fix(asistencia-social): resolver observaciones QA de HU-31 (BUG-H31-WEB-01..06)
TC-H31-WEB-13	Acceso directo 'Crear Evento FIBE' desde IncidenteDetalleDrawer cuando requiereAsistenciaSocial es verdadero	Funcional / Integración	Componente	Media	Incidente abierto en IncidenteDetalleDrawer marcado con requiereAsistenciaSocial: true y permiso asistencia_social:crear.	Prop detalle.requiereAsistenciaSocial = true, AuthContext autenticado con asistencia_social:crear	La cabecera despliega el enlace Crear Evento FIBE apuntando a /gestion/asistente-social/nuevo?incidenteId=<id>.	Enlace renderizado con ruta precargada exacta; verificado en IncidenteDetalleDrawer.test.tsx.	APROBADO	30/11/2026 13:45	02/12/2026 18:36	feat(mando): agregar acceso directo Crear Evento FIBE en detalle de incidente
TC-H31-WEB-14	Cumplimiento de diseño institucional municipal, iconografía Lucide y prohibición de next/font/google	Estándar UI / Arquitectura	Estático	Alta	Auditoría de ModalAsignarAsistenteSocial.tsx, ModalAsignarAsistenteSocial.module.css y src/.	grep -rn "next/font/google" src e inspección de CSS Modules y componentes base <Button>/<Heading>	0 imports de next/font/google, 0 emojis en UI, esquinas rectas (border-radius: 0px), uso exclusivo de lucide-react y tokens municipales.	OK: sin Google Fonts; diseño plano con tokens --color-primary-teal, --color-bg-light, --radius-none e íconos Lucide verificados.	APROBADO	30/11/2026 13:45	02/12/2026 18:36	feat(asistencia-social): implementar asignación de asistente social a eventos manuales (H31)
TC-H31-WEB-15	Documentación funcional en manuales de usuario H31 y H28	Documentación	Revisión	Media	Revisión de docs/manuals/H31-asignar-asistente-social.md y docs/manuals/H28-crear-evento-asistencia-social.md.	Rutas /docs/manuals/H31-asignar-asistente-social.md y /docs/manuals/H28-crear-evento-asistencia-social.md	Manuales describen rol, objetivo, ciclo de estados (PENDIENTE -> ASIGNADO -> EN_EVALUACION_FIBE -> FINALIZADO), pasos numerados, errores (409/403) y relación con sgrai-api/sgrai-pwa.	Ambos manuales presentes, claros, con vínculos relativos válidos y delimitación de antecedentes preliminares vs FIBE.	APROBADO	30/11/2026 13:45	02/12/2026 18:36	docs(manuals): agregar manual de usuario H31 para asignación de asistente social
TC-H31-WEB-16	Regresión global de suites Vitest, análisis estático ESLint, TypeScript y compilación Next.js de producción	Regresión / CI-CD	Sistema	Crítica	Ejecución completa de validaciones de integración continua sobre la rama tras Re-Test.	npm test -- --run, npm run lint, npx next typegen && npx tsc --noEmit, npm run build	100% de suites de regresión aprobadas, 0 errores ESLint, 0 errores tsc y build standalone de Next.js exitoso.	169/169 archivos (1286/1286 tests) passing, npm run lint 0 errores, tsc --noEmit 0 errores y next build exitoso (51/51 páginas).	APROBADO	30/11/2026 13:45	02/12/2026 18:36	fix(asistencia-social): resolver observaciones QA de HU-31 (BUG-H31-WEB-01..06)
TC-H31-WEB-17	Validación HTTP en vivo contra sgrai-api (http://localhost:3001) de contrato OpenAPI, auth JWT, RBAC 403, validación 400 y 404	Integración API / RBAC	API / cURL	Crítica	Servicio sgrai-api activo en http://localhost:3001 (OpenAPI v0.13.0).	GET /api/health, GET /api/personal, GET /api/eventos-atp/asistencia-social, PATCH /api/eventos-atp/asistencia-social/{id} (sin token, con callcenter@valdivia.cl, UUID inválido y UUID inexistente con encargado@valdivia.cl)	200 OK en health y consultas autenticadas; 401 sin Bearer token; 403 para Call Center sin asistencia_social:crear; 400 para UUID inválido; 404 para evento inexistente.	Respuestas HTTP en vivo observadas y alineadas al 100% con el contrato tipado de src/types/api-generated.d.ts.	APROBADO	02/12/2026 18:36	-	fix(asistencia-social): resolver observaciones QA de HU-31 (BUG-H31-WEB-01..06)
TC-H31-WEB-18	Integración limpia con origin/develop (H60) manteniendo filtro eventoAtpId y vinculación ATP en bandeja social	Integración / Ramas	Git / Integración	Alta	Merge de origin/develop sobre feature/h31-asignar-asistente-eventos-manuales.	git merge-tree --write-tree HEAD origin/develop y suites AsistenciaSocialFiltros.test.tsx + EventoAsistenciaSocialDetalleModal.test.tsx	0 conflictos de merge con origin/develop, filtro eventoAtpId y panel VinculoEventoAtpPanel operativos junto a las funcionalidades de HU-31.	git merge-tree limpio (0 conflictos) y 12/12 suites de Asistencia Social (82/82 tests) aprobadas.	APROBADO	02/12/2026 18:36	-	merge: integrar origin/develop en feature/h31-asignar-asistente-eventos-manuales
````

---

## 5. Guía de Ejecución Paso a Paso y Evidencias Técnicas Replicables (Re-Test)

### 5.1. Ejecución de Suites Automatizadas con Vitest

#### Comando 1: Ejecución consolidada de las 8 suites auditadas de HU-31 / H28 / Drawer
```bash
npx vitest run --reporter=verbose \
  src/services/__tests__/asistenciaSocialService.test.ts \
  src/hooks/__tests__/useEventosAsistenciaSocial.test.ts \
  src/components/asistencia-social/__tests__/ModalAsignarAsistenteSocial.test.tsx \
  src/components/asistencia-social/__tests__/AsistenciaSocialClient.test.tsx \
  src/components/asistencia-social/__tests__/EventoAsistenciaSocialDetalleModal.test.tsx \
  src/components/asistencia-social/__tests__/EventoAsistenciaSocialForm.test.tsx \
  src/components/mando/__tests__/IncidenteDetalleDrawer.test.tsx \
  src/lib/utils/__tests__/asistenciaSocialIncidenteUtils.test.ts
```

**Resultado obtenido en consola (Re-Test — `0` warnings `act(...)` en `stderr`):**
```text
 RUN  v3.2.7 /home/ds2fery/Documentos/Proyecto/sgrai-uach/web

 ✓ src/services/__tests__/asistenciaSocialService.test.ts (13 tests) 16ms
 ✓ src/lib/utils/__tests__/asistenciaSocialIncidenteUtils.test.ts (8 tests) 9ms
 ✓ src/hooks/__tests__/useEventosAsistenciaSocial.test.ts (9 tests) 562ms
 ✓ src/components/asistencia-social/__tests__/ModalAsignarAsistenteSocial.test.tsx (4 tests) 676ms
 ✓ src/components/asistencia-social/__tests__/EventoAsistenciaSocialDetalleModal.test.tsx (7 tests) 617ms
 ✓ src/components/asistencia-social/__tests__/AsistenciaSocialClient.test.tsx (8 tests) 918ms
 ✓ src/components/asistencia-social/__tests__/EventoAsistenciaSocialForm.test.tsx (15 tests) 1853ms
 ✓ src/components/mando/__tests__/IncidenteDetalleDrawer.test.tsx (35 tests) 1863ms

 Test Files  8 passed (8)
      Tests  99 passed (99)
   Duration  4.19s
```

#### Comando 2: Verificación focalizada con `-t` de los fixes `BUG-H31-WEB-02` a `BUG-H31-WEB-05`
```bash
npm test -- src/services/__tests__/asistenciaSocialService.test.ts -t "asignar"
npm test -- src/components/asistencia-social/__tests__/ModalAsignarAsistenteSocial.test.tsx -t "BUG-H31-WEB-03"
npm test -- src/hooks/__tests__/useEventosAsistenciaSocial.test.ts -t "BUG-H31-WEB-04"
npm test -- src/components/asistencia-social/__tests__/AsistenciaSocialClient.test.tsx -t "BUG-H31-WEB-0"
npm test -- src/components/mando/__tests__/IncidenteDetalleDrawer.test.tsx -t "BUG-H31-WEB-05"
```

**Resultado obtenido en consola:**
```text
 ✓ src/services/__tests__/asistenciaSocialService.test.ts (13 tests | 11 skipped) 4ms
   ✓ debe asignar un asistente social mediante PATCH y retornar el evento actualizado a ASIGNADO 2ms
   ✓ BUG-H31-WEB-02: asignarAsistenteSocial debe lanzar AsistenciaSocialServiceError ante fallo de red en lugar de simular éxito 1ms

 ✓ src/components/asistencia-social/__tests__/ModalAsignarAsistenteSocial.test.tsx (4 tests | 2 skipped) 482ms
   ✓ BUG-H31-WEB-03: muestra alerta con botón Reintentar si obtenerAsistentesSociales falla (403) 176ms
   ✓ BUG-H31-WEB-03: invalida la selección y deshabilita Confirmar cuando el filtro vacía la lista 304ms

 ✓ src/hooks/__tests__/useEventosAsistenciaSocial.test.ts (9 tests | 8 skipped) 69ms
   ✓ BUG-H31-WEB-04: incorpora evento a la bandeja ASIGNADO al recibir asistencia_social:actualizada y no re-emite join al cambiar filtros 67ms

 ✓ src/components/asistencia-social/__tests__/AsistenciaSocialClient.test.tsx (8 tests | 6 skipped) 304ms
   ✓ BUG-H31-WEB-04: actualiza en vivo el modal de detalle abierto cuando llega asistencia_social:actualizada 261ms
   ✓ BUG-H31-WEB-05: con AuthContext autenticado sin permiso asistencia_social:crear oculta Nuevo Evento Social y Asignar Asistente 42ms

 ✓ src/components/mando/__tests__/IncidenteDetalleDrawer.test.tsx (35 tests | 34 skipped) 130ms
   ✓ BUG-H31-WEB-05: oculta Crear Evento FIBE sin AuthContext (fail-closed) y cuando ENCARGADO no tiene asistencia_social:crear 129ms
```

#### Comando 3: Regresión completa del repositorio
```bash
npm test -- --run
```

**Resultado obtenido en consola:**
```text
 Test Files  169 passed (169)
      Tests  1286 passed (1286)
   Duration  47.11s
```

---

### 5.2. Verificación Estática (OpenAPI, ESLint, TypeScript, Fuentes, Build y Merge)

```bash
grep -n "eventos-atp/asistencia-social" src/types/api-generated.d.ts
grep -rn "as unknown as\|as never\|as any" \
  src/services/asistenciaSocialService.ts \
  src/hooks/useEventosAsistenciaSocial.ts \
  src/components/asistencia-social/ModalAsignarAsistenteSocial.tsx \
  src/components/asistencia-social/AsistenciaSocialClient.tsx \
  src/components/asistencia-social/AsistenciaSocialTabla.tsx || echo "ZERO_UNSAFE_CASTS"
grep -rn "next/font/google" src || echo "OK: sin Google Fonts"
npm run lint
npx next typegen && npx tsc --noEmit
npm run build
git merge-tree --write-tree HEAD origin/develop >/dev/null && echo "MERGE_TREE_CLEAN"
```

**Resultado obtenido en consola:**
```text
6275:    "/api/eventos-atp/asistencia-social": {
6817:    "/api/eventos-atp/asistencia-social/{id}": {
ZERO_UNSAFE_CASTS
OK: sin Google Fonts
npm run lint -> Exit code: 0 (0 errores; 0 warnings en HU-31; 3 warnings preexistentes en useIncidentesKanban.test.ts)
npx next typegen && npx tsc --noEmit -> ✓ Types generated successfully; Exit code: 0 (0 errores)
npm run build -> ✓ Compiled successfully in 4.1s; Finished TypeScript in 1757ms; Generating static pages using 15 workers (51/51) in 1027ms
MERGE_TREE_CLEAN
```

---

### 5.3. Pruebas HTTP en Vivo contra `sgrai-api` (`http://localhost:3001`) y Contrato WebSocket

#### Escenario A: Verificación de disponibilidad del servicio y autenticación JWT (`TC-H31-WEB-17`)
```bash
curl -i -sS "http://localhost:3001/api/health"

TOKEN_ENCARGADO=$(curl -sS -X POST "http://localhost:3001/api/seguridad/login" \
  -H "Content-Type: application/json" \
  -d '{"identificador":"encargado@valdivia.cl","password":"Valdivia2026!"}' | \
  python3 -c 'import sys,json; print(json.load(sys.stdin)["data"]["token"])')

TOKEN_CALLCENTER=$(curl -sS -X POST "http://localhost:3001/api/seguridad/login" \
  -H "Content-Type: application/json" \
  -d '{"identificador":"callcenter@valdivia.cl","password":"Valdivia2026!"}' | \
  python3 -c 'import sys,json; print(json.load(sys.stdin)["data"]["token"])')
```

**Respuesta real obtenida en `/api/health` (`200 OK`):**
```http
HTTP/1.1 200 OK
Content-Type: application/json

{"status":"ok","timestamp":"2026-12-02T21:34:21.463Z"}
```

#### Escenario B: Consultas autenticadas de nómina `ASISTENTE_SOCIAL` disponible y listado de eventos sociales
```bash
curl -i -sS "http://localhost:3001/api/personal?rolCodigo=ASISTENTE_SOCIAL&estadoOperativo=disponible&page=1&limit=50" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer $TOKEN_ENCARGADO"

curl -i -sS "http://localhost:3001/api/eventos-atp/asistencia-social?pagina=1&limite=5" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer $TOKEN_ENCARGADO"
```

**Respuestas reales obtenidas (`200 OK`):**
```json
// GET /api/personal?rolCodigo=ASISTENTE_SOCIAL&estadoOperativo=disponible&page=1&limit=50
{"data":[],"meta":{"total":0,"page":1,"limit":50,"totalPages":0,"hasNext":false,"hasPrev":false}}

// GET /api/eventos-atp/asistencia-social?pagina=1&limite=5
{"data":[],"total":0,"pagina":1,"limite":5,"totalPaginas":0}
```

#### Escenario C: Validación de seguridad (`401` / `403`), validación de parámetros (`400`) y no existencia (`404`) en `PATCH /api/eventos-atp/asistencia-social/{id}`
```bash
# 1. Petición sin Authorization Bearer (HTTP 401)
curl -i -sS -X PATCH "http://localhost:3001/api/eventos-atp/asistencia-social/70000000-0000-4000-8000-000000000001" \
  -H "Content-Type: application/json" \
  -d '{"asistenteSocialId":"50000000-0000-4000-8000-000000000001"}'

# 2. Petición con usuario Call Center sin permiso asistencia_social:crear (HTTP 403)
curl -i -sS -X PATCH "http://localhost:3001/api/eventos-atp/asistencia-social/70000000-0000-4000-8000-000000000001" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN_CALLCENTER" \
  -d '{"asistenteSocialId":"50000000-0000-4000-8000-000000000001"}'

# 3. Petición con identificador inválido (HTTP 400)
curl -i -sS -X PATCH "http://localhost:3001/api/eventos-atp/asistencia-social/invalid-id" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN_ENCARGADO" \
  -d '{"asistenteSocialId":"bad"}'

# 4. Petición con Encargado autorizado sobre evento inexistente (HTTP 404)
curl -i -sS -X PATCH "http://localhost:3001/api/eventos-atp/asistencia-social/70000000-0000-4000-8000-000000999999" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN_ENCARGADO" \
  -d '{"asistenteSocialId":"50000000-0000-4000-8000-000000000001"}'
```

**Respuestas HTTP/JSON reales obtenidas en vivo:**
```http
# 1. Sin cabecera Authorization
HTTP/1.1 401 Unauthorized
{"message":"Se requiere cabecera de autenticación Authorization: Bearer <token>."}

# 2. Usuario Call Center sin permiso asistencia_social:crear
HTTP/1.1 403 Forbidden
{"message":"No cuenta con el permiso requerido: asistencia_social:crear"}

# 3. Identificador inválido
HTTP/1.1 400 Bad Request
{"message":"Identificador de evento de asistencia social inválido.","errors":[{"campo":"id","mensaje":"El identificador del evento de asistencia social debe ser un UUID válido"}]}

# 4. Evento inexistente con usuario autorizado
HTTP/1.1 404 Not Found
{"message":"El evento de asistencia social solicitado no existe."}
```

#### Escenario D: Contrato de asignación exitosa (`200 OK`), conflicto (`409`) y WebSocket `asistencia_social:actualizada` (`TC-H31-WEB-05`, `TC-H31-WEB-07`, `TC-H31-WEB-09`)
```bash
curl -i -X PATCH "http://localhost:3001/api/eventos-atp/asistencia-social/70000000-0000-4000-8000-000000000001" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer $TOKEN_ENCARGADO" \
  -d '{"asistenteSocialId":"50000000-0000-4000-8000-000000000001"}'
```

**Respuesta HTTP/JSON esperada del contrato (`200 OK`):**
```json
{
  "message": "Asistente social asignado exitosamente.",
  "data": {
    "id": "70000000-0000-4000-8000-000000000001",
    "codigo": "AS-2026-0001",
    "estado": "ASIGNADO",
    "asistenteSocialId": "50000000-0000-4000-8000-000000000001",
    "asistenteSocialNombre": "Camila Valenzuela Castro",
    "asignadoPor": {
      "id": "00000000-0000-4000-8000-000000000003",
      "nombre": "Encargado de Operaciones"
    },
    "asignadoEn": "2026-12-02T21:36:00.000Z",
    "actualizadoEn": "2026-12-02T21:36:00.000Z"
  }
}
```

---

## 6. Matriz de Trazabilidad de Criterios de Aceptación (HU-31)

| Criterio de Aceptación (CA) | Casos de Prueba Asociados | Estado Inicial | Estado Re-Test | Observación Técnica de QA |
| :--- | :--- | :---: | :---: | :--- |
| **CA-1:** En `/gestion/asistente-social`, los registros en estado `PENDIENTE` muestran la acción visible 'Asignar Asistente'. | `TC-H31-WEB-01`, `TC-H31-WEB-02`, `TC-H31-WEB-14` | Cumple | **Cumple (100%)** | `AsistenciaSocialTabla` renderiza el botón primario `Asignar Asistente` solo cuando `puedeAsignar && evento.estado === 'PENDIENTE'`. |
| **CA-2:** Al hacer clic en la acción, se despliega un selector modal con los profesionales con rol `ASISTENTE_SOCIAL` en estado `disponible`. | `TC-H31-WEB-04`, `BUG-H31-WEB-03` | Observado | **Cumple (100%)** | `ModalAsignarAsistenteSocial` filtra `ASISTENTE_SOCIAL` + `disponible`, aplica debounce de 250ms, invalida selecciones ocultas al filtrar y muestra alerta con reintento ante errores de carga. |
| **CA-3:** Al confirmar la asignación, la API actualiza atómicamente `asistente_social_id = usuario.id` y transiciona de `PENDIENTE` a `ASIGNADO`. | `TC-H31-WEB-05`, `TC-H31-WEB-07`, `BUG-H31-WEB-01`, `BUG-H31-WEB-02` | Observado | **Cumple (100%)** | `api-generated.d.ts` y `asistenciaSocialService.ts` operan con tipado estricto OpenAPI sin `as unknown as`; errores de red en `PATCH` fallan explícitamente sin falsos positivos y errores `409` recargan disponibles. |
| **CA-4:** Se registra fecha y usuario de la asignación para trazabilidad (`actualizado_en = CURRENT_TIMESTAMP`). | `TC-H31-WEB-05`, `TC-H31-WEB-12`, `BUG-H31-WEB-01` | Observado | **Cumple (100%)** | El cliente autentica vía Bearer JWT según contrato OpenAPI y despliega `asignadoPor`, `asignadoEn` y `actualizadoEn` en `EventoAsistenciaSocialDetalleModal`. |
| **CA-5:** El sistema emite y procesa la notificación WebSocket `asistencia_social:actualizada` hacia la sala `asistente_social` y Centro de Mando. | `TC-H31-WEB-09`, `BUG-H31-WEB-04` | Observado | **Cumple (100%)** | `useEventosAsistenciaSocial` se suscribe de forma estable vía `suscribirSalasSocket`, incorpora casos en bandeja `ASIGNADO` y preserva `detallesEvaluacion`. |
| **CA-6:** El evento en la lista actualiza su badge de estado a `ASIGNADO` inmediatamente sin recargar. | `TC-H31-WEB-06`, `BUG-H31-WEB-04` | Observado | **Cumple (100%)** | Tanto la fila de la tabla como el modal `Ver Detalle` abierto en paralelo reflejan `ASIGNADO`, el profesional asignado y la trazabilidad sin recargar. |
| **CA-7:** El endpoint `PATCH /api/eventos-atp/asistencia-social/{id}` y la UI requieren el permiso RBAC `asistencia_social:crear`. | `TC-H31-WEB-03`, `TC-H31-WEB-08`, `TC-H31-WEB-17`, `BUG-H31-WEB-05`, `BUG-H31-WEB-06` | Observado | **Cumple (100%)** | Política *fail-closed* unificada por `asistencia_social:crear` en `AsistenciaSocialClient` e `IncidenteDetalleDrawer`, y validada en vivo (`401`/`403`) contra `sgrai-api`. |

---

## 7. Adenda de Corrección — Exclusión de Asistentes con Caso Activo en Selectores (`BUG-H31-WEB-07`)

**Fecha:** 06/12/2026

**Estado:** 🟢 CORREGIDO
**Severidad:** Alta (Regla de Negocio / UI)

### Defecto detectado
Los selectores de `ModalAsignarAsistenteSocial`, `SelectorAsistenteSocialDisponible` y `EventoAsistenciaSocialForm` solo filtraban por `estadoOperativo === 'disponible'`. Si el backend devolvía un estado operativo rezagado, el profesional con un caso activo seguía ofreciéndose para una nueva asignación.

### Corrección aplicada
- Los tres selectores exigen ahora `estadoOperativo === 'disponible'` **y** `casosFibeAsignados === 0`.
- Se actualizaron los mocks de pruebas que representaban incorrectamente a un asistente con caso activo como asignable.
- Se agregaron pruebas de regresión para verificar que un asistente con `casosFibeAsignados > 0` no se renderiza ni puede confirmarse.

### Casos de prueba agregados
- `TC-H31-WEB-19`: el modal excluye asistentes con casos FIBE activos.
- `TC-H31-WEB-20`: el selector de creación inmediata H28 también los excluye.
- `TC-H31-WEB-21`: el flujo H25 no permite seleccionar profesionales con caso activo.

**Evidencia:** suite completa `176/176` archivos y `1378/1378` pruebas aprobadas; `tsc --noEmit`, ESLint y build de producción sin errores.
