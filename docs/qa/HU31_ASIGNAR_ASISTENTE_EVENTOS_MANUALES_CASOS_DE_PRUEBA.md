# Plan y Reporte de Pruebas QA — HU-31: Asignación de Asistente Social a Eventos Manuales (Frontend / Web)

**Proyecto:** SGRAI — Sistema de Gestión de Recursos para Atención de Incidentes (DGRD Municipalidad de Valdivia)  
**Repositorio:** `sgrai-web`  
**Rama Evaluada:** `feature/h31-asignar-asistente-eventos-manuales`  
**Desarrollador Asignado:** `@zetastormy`  
**Historia de Usuario:** HU-31 — *Como Encargado Quiero asignar un asistente social a un evento de asistencia social creado previamente de forma manual (H28) Para atender los casos excepcionales de vulnerabilidad social y coordinar el levantamiento de la ficha FIBE para familias registradas fuera del flujo estándar de incidentes.*  
**Estado de Certificación QA:** `CHANGES REQUESTED (AUDITORÍA INICIAL — 6 DEFECTOS ABIERTOS)`  
**Fecha de Ejecución Inicial:** `30/11/2026 13:45`  
**Fecha de Re-Test:** `(Pendiente)`

---

## 1. Resumen Ejecutivo de Auditoría Técnica

La presente auditoría técnica de aseguramiento de calidad evalúa la implementación de la historia de usuario **HU-31** en el cliente web institucional (`sgrai-web`), correspondiente a la asignación de profesionales con rol `ASISTENTE_SOCIAL` en estado `disponible` sobre eventos de asistencia social registrados manualmente (**HU-28**), así como las extensiones integradas en la rama para asignación inmediata opcional durante la creación, normalización de `detallesEvaluacion`, acceso directo *Crear Evento FIBE* desde el detalle de incidentes y sincronización en tiempo real mediante Socket.io (`asistencia_social:actualizada`).

Durante la auditoría inicial (`30/11/2026 13:45`) se evaluaron **22 casos de prueba** (6 hallazgos de defectos reales y 16 casos funcionales, de seguridad RBAC, tiempo real, regresión H28 y compilación). Si bien el flujo feliz de asignación en la bandeja `/gestion/asistente-social`, la compilación de producción (`npm run build`), el chequeo de tipos tras generación (`npx tsc --noEmit`) y el análisis estático ESLint completan sin errores, la inspección forense identificó **6 defectos reales** (**3 Altos**, **2 Medios** y **1 Bajo**) que impiden la aprobación del Pull Request en su estado actual:

- **Contrato OpenAPI desincronizado (`BUG-H31-WEB-01`):** `PATCH /api/eventos-atp/asistencia-social/{id}` y los nuevos campos de `POST`/`GET` no existen en `src/types/api-generated.d.ts`, eludiéndose el tipado estático mediante triples conversiones `as unknown as`.
- **Falso positivo de asignación ante caída de red (`BUG-H31-WEB-02`):** `asignarAsistenteSocial()` simula una respuesta exitosa con estado `ASIGNADO` cuando ocurre un error de red (`TypeError` de `fetch`), induciendo a error operativo al Encargado sin persistencia en base de datos.
- **Selección fantasma y silenciamiento de errores en modal (`BUG-H31-WEB-03`):** `ModalAsignarAsistenteSocial` ignora el estado `error` de `useAsistentesSociales`, no invalida la selección cuando el filtro de búsqueda o la recarga ocultan al profesional seleccionado y ejecuta búsquedas sin debounce.
- **Brechas de reactividad WebSocket y detalle congelado (`BUG-H31-WEB-04`):** `actualizarEventoLocalmente` no incorpora eventos recién asignados cuando la bandeja está filtrada por `estado: 'ASIGNADO'`, el `useEffect` de Socket.io se re-suscribe en cada cambio de filtro al depender de `fetchData`, y el modal de detalle conserva un snapshot estático.
- **Inconsistencia RBAC en accesos relacionados (`BUG-H31-WEB-05`):** `IncidenteDetalleDrawer` habilita *Crear Evento FIBE* de forma permisiva (`!auth ? true`) y por nombre de rol en lugar de exigir exclusivamente `asistencia_social:crear`; `AsistenciaSocialClient` aplica criterios divergentes entre `puedeCrear` y `puedeAsignar`.
- **Advertencias `act(...)` en suite automatizada y brecha de cobertura de borde (`BUG-H31-WEB-06`):** `EventoAsistenciaSocialForm.test.tsx` emite 8 advertencias `act(...)` en `stderr` durante la ejecución de Vitest y `ModalAsignarAsistenteSocial.test.tsx` no cubre fallos de carga ni invalidación de selección.

| Métrica de Calidad | Auditoría Inicial (`30/11/2026 13:45`) | Estado |
| :--- | :--- | :--- |
| **Total de Casos Evaluados** | 22 (`6` Defectos Abiertos + `16` Casos Aprobados) | **Observado** |
| **Casos Aprobados** | 16 / 22 (`72.7%`) | **Parcial** |
| **Defectos Abiertos (`ABIERTO`)** | 6 (`3` Altos, `2` Medios, `1` Bajo) | **Bloqueante para Merge** |
| **Pruebas Automatizadas Vitest (Módulo HU-31 / H28)** | 70 / 70 tests passing (`8/8` suites; 8 warnings `act(...)` en `stderr`) | **Observado** |
| **Suite Global de Regresión (`npm test -- --run`)** | 903 / 903 tests passing (`130/130` archivos) | **Cumple** |
| **Verificación de Tipos (`npx tsc --noEmit`)** | 0 errores (con evasión de contrato OpenAPI vía cast) | **Observado** |
| **Análisis Estático ESLint (`npx eslint`)** | 0 errores, 0 warnings en los 27 archivos de la rama | **Cumple** |
| **Compilación de Producción (`npm run build`)** | Exitosa (`47/47` rutas generadas; sin `next/font/google`) | **Cumple** |

---

## 2. Registro Técnico de Defectos Detectados

### 2.1. `BUG-H31-WEB-01` (Severidad: Alta — Abierto) — Contrato OpenAPI desactualizado en `api-generated.d.ts` y evasión de tipos con `as unknown as` en `asistenciaSocialService.ts`
- **Estado:** `ABIERTO`
- **Archivos afectados:** `src/types/api-generated.d.ts` (líneas 5067–5440) y `src/services/asistenciaSocialService.ts` (líneas 207–220, 343–353 y 401–415).
- **Descripción técnica:** La especificación generada `src/types/api-generated.d.ts` únicamente declara la ruta `"/api/eventos-atp/asistencia-social"` (`GET` y `POST` sin los campos nuevos `asistenteSocialId` ni `detallesEvaluacion`) y carece por completo de la ruta `"/api/eventos-atp/asistencia-social/{id}"` con método `PATCH`. Para sortear los errores de compilación, `asignarAsistenteSocial()` fuerza las llamadas de `openapi-fetch` con triples conversiones de tipo (`as unknown as Parameters<typeof apiClient.PATCH>[...]`), además de enviar el encabezado `x-user-id` duplicado en `params.header` y en `headers`.
- **Impacto:** Se anula la garantía de tipado end-to-end contra el contrato real de `sgrai-api` y se incumple la subtarea explícita de HU-31 (*"Conectar con `openapi-fetch` tipado desde `api-generated.d.ts`"*). Cualquier divergencia en parámetros, nombres de campo o códigos de respuesta pasará inadvertida en compilación y fallará en tiempo de ejecución.
- **Pasos para reproducir:**
  1. Ejecutar `grep -n "eventos-atp/asistencia-social" src/types/api-generated.d.ts`.
  2. Inspeccionar las líneas 401–415 de `src/services/asistenciaSocialService.ts`.
- **Comportamiento actual:** Solo existe la entrada `"/api/eventos-atp/asistencia-social"` (línea 5067) y el cliente HTTP utiliza `as unknown as` para invocar `PATCH /api/eventos-atp/asistencia-social/{id}`.
- **Comportamiento esperado:** Regenerar `src/types/api-generated.d.ts` desde el spec OpenAPI actualizado de `sgrai-api` incluyendo `PATCH /api/eventos-atp/asistencia-social/{id}` y los atributos extendidos de `POST`/`GET`, eliminando todos los casts `as unknown as` en `asistenciaSocialService.ts`.

---

### 2.2. `BUG-H31-WEB-02` (Severidad: Alta — Abierto) — Falso positivo de asignación exitosa (mock silencioso) ante error de red en mutación `PATCH`
- **Estado:** `ABIERTO`
- **Archivo afectado:** `src/services/asistenciaSocialService.ts` (líneas 482–530).
- **Descripción técnica:** Dentro del bloque `catch` de `asignarAsistenteSocial()`, cuando `fetch` lanza un `TypeError` de conectividad (`Failed to fetch` / `NetworkError`), el servicio captura silenciosamente la excepción y retorna un objeto fabricado en memoria con `estado: 'ASIGNADO'` y `asistenteSocialNombre: 'Asistente Social Asignado'`.
- **Impacto:** Ante una interrupción transitoria de red o caída de `sgrai-api` durante una emergencia, `ModalAsignarAsistenteSocial` interpreta el retorno como exitoso, se cierra automáticamente, actualiza visualmente la fila a `ASIGNADO` y muestra el banner verde de confirmación (*"Caso AS-2026-XXXX asignado a Asistente Social Asignado."*). El Encargado asume que una familia vulnerable ya tiene cobertura social cuando en realidad no hubo transacción atómica, persistencia en PostgreSQL ni emisión de `asistencia_social:actualizada`.
- **Pasos para reproducir:**
  1. Abrir `/gestion/asistente-social` con un evento en estado `PENDIENTE`.
  2. Interrumpir la conectividad hacia `sgrai-api` (o simular `TypeError('Failed to fetch')` en `apiClient.PATCH`).
  3. Abrir **Asignar Asistente**, seleccionar un profesional disponible y presionar **Confirmar Asignación**.
- **Comportamiento actual:** El modal se cierra y la interfaz marca el evento como `ASIGNADO` con un banner verde de éxito ficticio.
- **Comportamiento esperado:** Toda mutación de escritura (`PATCH`) ante fallo de red debe lanzar `AsistenciaSocialServiceError` con mensaje claro de indisponibilidad de red, manteniendo el modal abierto y preservando el estado `PENDIENTE` en la tabla para permitir reintento seguro.

---

### 2.3. `BUG-H31-WEB-03` (Severidad: Alta — Abierto) — Selección fantasma al filtrar/actualizar nómina y silenciamiento de errores de carga en `ModalAsignarAsistenteSocial.tsx`
- **Estado:** `ABIERTO`
- **Archivo afectado:** `src/components/asistencia-social/ModalAsignarAsistenteSocial.tsx` (líneas 40, 44–53, 115, 152, 170–194).
- **Descripción técnica:**
  1. **Selección fantasma:** Al seleccionar un radio button (`asistenteSeleccionadoId`), si posteriormente el usuario filtra por texto en el buscador excluyendo al profesional seleccionado (o presiona **Actualizar** y el profesional dejó de estar disponible), `asistenteSeleccionadoId` no se limpia ni se valida contra el arreglo `disponibles`. El botón **Confirmar Asignación** permanece habilitado incluso cuando la lista visible está vacía (`disponibles.length === 0`), permitiendo despachar a un profesional que no figura en pantalla.
  2. **Ocultamiento de errores de API:** El componente desestructura únicamente `{ asistentes, cargando, recargar }` de `useAsistentesSociales(...)`, descartando `error` y `statusCode`. Si `GET /api/personal?rolCodigo=ASISTENTE_SOCIAL&estadoOperativo=disponible` retorna `403 Forbidden` o `401 Unauthorized`, la lista queda vacía y el modal muestra erróneamente *"No hay asistentes sociales con estado disponible en este momento."* en lugar de alertar el error de permisos/sesión.
  3. **Búsqueda sin debounce ni cancelación:** Pasar `busqueda` directamente a `useAsistentesSociales` gatilla solicitudes HTTP en cada pulsación de tecla sin debounce ni `AbortController`, exponiendo condiciones de carrera entre respuestas fuera de orden.
- **Pasos para reproducir:**
  1. Abrir **Asignar Asistente** sobre un caso `PENDIENTE` y seleccionar un profesional disponible.
  2. Escribir `"ZZZ-NO-EXISTE"` en el buscador hasta vaciar el listado.
  3. Observar el botón **Confirmar Asignación**: continúa habilitado y al presionarlo envía el `PATCH` con el ID previamente seleccionado.
  4. En paralelo, simular `403` desde `obtenerAsistentesSociales`: el modal muestra el mensaje de nómina vacía en vez de un error `role="alert"`.
- **Comportamiento esperado:** Derivar `seleccionValida = disponibles.some((a) => a.usuarioId === asistenteSeleccionadoId)` para habilitar la confirmación (o limpiar selección cuando ya no figure en `disponibles`), renderizar `error` de `useAsistentesSociales` en `role="alert"`, y aplicar debounce (p. ej. 250–300 ms) al término de búsqueda.

---

### 2.4. `BUG-H31-WEB-04` (Severidad: Media — Abierto) — Sincronización incompleta en bandeja filtrada por `ASIGNADO`, re-suscripción redundante de Socket.io y detalle modal congelado
- **Estado:** `ABIERTO`
- **Archivos afectados:** `src/hooks/useEventosAsistenciaSocial.ts` (líneas 148–178 y 181–230) y `src/components/asistencia-social/AsistenciaSocialTabla.tsx` (líneas 113 y 469–498).
- **Descripción técnica:**
  1. **Ausencia de inserción reactiva en filtro `ASIGNADO`:** En `actualizarEventoLocalmente()`, si el evento actualizado vía `asistencia_social:actualizada` no existía previamente en `prev.data`, se ejecuta `if (!existe) return prev;`. Si un Asistente Social o Encargado monitorea `/gestion/asistente-social?estado=ASIGNADO` y otro operador asigna un evento `PENDIENTE`, el caso recién asignado no aparece en la tabla en tiempo real sin recargar la página.
  2. **Re-suscripción redundante de Socket.io:** El `useEffect` de WebSockets (línea 230) incluye `fetchData` en su arreglo de dependencias. Como `fetchData` cambia cada vez que el usuario modifica `busqueda`, `pagina`, `delegacionId`, `prioridad` o `estado`, cada interacción desmonta todos los listeners y re-emite 8 eventos `join`/`unirse` (4 salas × 2 eventos).
  3. **Snapshot estático en modal de detalle:** `AsistenciaSocialTabla` almacena el objeto completo `eventoSeleccionado` en estado local en lugar de su `id`. Si llega `asistencia_social:actualizada` mientras el usuario inspecciona **Ver Detalle**, el modal mantiene los datos obsoletos (`PENDIENTE / Sin asignar`).
- **Comportamiento esperado:** Cuando `actualizarEventoLocalmente` reciba un evento ausente cuyo `estado` coincida con el filtro activo (o sin filtro de estado en página 1), incorporarlo reactivamente (o refrescar de forma controlada); estabilizar `fetchData` mediante `useRef` en el efecto de Socket.io; y almacenar `eventoSeleccionadoId` en `AsistenciaSocialTabla` resolviendo el objeto vivo desde `eventos`.

---

### 2.5. `BUG-H31-WEB-05` (Severidad: Media — Abierto) — Brecha de autorización RBAC en acceso *Crear Evento FIBE* y divergencia entre `puedeCrear` y `puedeAsignar`
- **Estado:** `ABIERTO`
- **Archivos afectados:** `src/components/mando/IncidenteDetalleDrawer.tsx` (líneas 79–84) y `src/components/asistencia-social/AsistenciaSocialClient.tsx` (líneas 38–52 y 166).
- **Descripción técnica:**
  1. En `IncidenteDetalleDrawer.tsx`, el acceso directo **Crear Evento FIBE** introducido en esta rama evalúa `const puedeCrearEventoFibe = !auth ? true : auth.tienePermiso('asistencia_social:crear') || auth.usuario?.rolCodigo === 'ENCARGADO' || auth.usuario?.rolCodigo === 'ADMIN' || auth.usuario?.rolCodigo === 'ADMINISTRADOR'`. Ante ausencia de `AuthContext` (sesión simulada sin privilegios), falla en abierto (`true`), y ante revocación explícita de `asistencia_social:crear` sobre el rol `ENCARGADO` (HU-5), el chequeo por código de rol evade el control granular de permisos.
  2. En `AsistenciaSocialClient.tsx`, mientras `puedeAsignar` evalúa estrictamente `tienePermisoCrear` (cumpliendo CA-7), `puedeCrear` (línea 52) utiliza `esEncargado || esAdmin || tienePermisoCrear`, generando una inconsistencia de interfaz donde un Encargado sin el permiso `asistencia_social:crear` sigue visualizando **+ Nuevo Evento Social** mientras se le oculta **Asignar Asistente**.
- **Comportamiento esperado:** Gobernar ambos controles (`puedeCrearEventoFibe` y `puedeCrear`) por la verificación dinámica del permiso `asistencia_social:crear` (consultando `AuthContext` o `SimulatedSessionContext` sin modo fail-open ni bypass por nombre de rol).

---

### 2.6. `BUG-H31-WEB-06` (Severidad: Baja — Abierto) — Advertencias React `act(...)` en `stderr` y falta de cobertura de casos de borde en pruebas de modal
- **Estado:** `ABIERTO`
- **Archivos afectados:** `src/components/asistencia-social/__tests__/EventoAsistenciaSocialForm.test.tsx` y `src/components/asistencia-social/__tests__/ModalAsignarAsistenteSocial.test.tsx`.
- **Descripción técnica:** Al ejecutar Vitest sobre `EventoAsistenciaSocialForm.test.tsx`, las pruebas `descarta totalmente una aproximación previa al añadir familias, muestra anotación y limpia al volver al modo aproximado` y `muestra error de coherencia demográfica sin inflar total cuando niños supera el total de integrantes y separa contacto por familia` emiten en conjunto **8 advertencias** `An update to EventoAsistenciaSocialForm inside a test was not wrapped in act(...)` en `stderr`, debido a promesas de montaje (`incidentesService.listar` y `obtenerAsistentesSociales`) que resuelven fuera de bloques `waitFor`/`act`. Adicionalmente, `ModalAsignarAsistenteSocial.test.tsx` contiene únicamente 2 pruebas y omite cobertura para lista vacía de disponibles, manejo de error `403`/`500` al cargar la nómina e invalidación de selección tras filtrar búsqueda.
- **Comportamiento esperado:** Esperar la estabilización del montaje asíncrono dentro de `waitFor`/`act` logrando 0 advertencias en `stderr`, y ampliar `ModalAsignarAsistenteSocial.test.tsx` para cubrir estados vacíos, errores de carga e invalidación de selección filtrada.

---

## 3. Matriz Consolidada de Casos de Prueba (13 Columnas)

| ID Caso | Título del Caso de Prueba | Tipo de Prueba | Nivel | Prioridad | Precondición | Datos de Prueba (Payload / Headers / Query) | Resultado Esperado | Resultado Obtenido | Estado | Fecha / Hora Ejecución | Fecha / Hora Re-Test | Solución / Commit |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **BUG-H31-WEB-01** | Sincronización de contrato OpenAPI en `api-generated.d.ts` y eliminación de casts `as unknown as` en `asignarAsistenteSocial` | Contrato API / Tipado Estático | Estático / Servicio | Alta | Rama `feature/h31-asignar-asistente-eventos-manuales` con `openapi-fetch` sobre `src/types/api-generated.d.ts`. | Ruta `PATCH /api/eventos-atp/asistencia-social/{id}` y campos `asistenteSocialId`/`detallesEvaluacion` en `src/types/api-generated.d.ts` | El spec generado declara `PATCH /api/eventos-atp/asistencia-social/{id}` y `asistenciaSocialService.ts` consume `apiClient.PATCH` sin casts `as unknown as` ni header duplicado. | `PATCH /api/eventos-atp/asistencia-social/{id}` no existe en `api-generated.d.ts`; `asistenciaSocialService.ts` usa triples casts `as unknown as` y duplica `x-user-id` en `params.header` y `headers`. | ABIERTO | 30/11/2026 13:45 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **BUG-H31-WEB-02** | Manejo seguro de errores de red en mutación `PATCH` sin simular asignación exitosa | Integridad Operacional / Resiliencia | Unitario / Servicio | Alta | Evento en estado `PENDIENTE` y falla de conectividad hacia `sgrai-api` durante `asignarAsistenteSocial`. | `apiClient.PATCH` rechaza con `new TypeError('Failed to fetch')` | El servicio lanza `AsistenciaSocialServiceError`, el modal permanece abierto mostrando alerta y el evento sigue en estado `PENDIENTE`. | El bloque `catch` detecta `isNetworkError` y retorna un objeto mock con `estado: 'ASIGNADO'` y `asistenteSocialNombre: 'Asistente Social Asignado'`, cerrando el modal con banner verde ficticio. | ABIERTO | 30/11/2026 13:45 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **BUG-H31-WEB-03** | Invalidación de selección fantasma al filtrar/actualizar y despliegue de errores de nómina en `ModalAsignarAsistenteSocial` | Funcional / Robustez UI | Componente / Integración | Alta | Modal abierto con profesional seleccionado; luego búsqueda sin resultados o error `403` en `GET /api/personal`. | Selección de `50000000-...-0001` seguida de búsqueda `'ZZZ'` o rechazo `AsistentesSocialesServiceError(403)` | Se deshabilita/limpia la selección que deja de estar en `disponibles`, se aplica debounce y se muestra `role="alert"` ante error de carga. | El botón `Confirmar Asignación` permanece habilitado con selección oculta incluso con lista vacía; el `error` de `useAsistentesSociales` se ignora mostrando mensaje de nómina vacía. | ABIERTO | 30/11/2026 13:45 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **BUG-H31-WEB-04** | Reactividad WebSocket en bandeja filtrada `estado=ASIGNADO`, estabilidad de suscripción y detalle modal vivo | Tiempo Real / WebSocket | Hook / Componente | Media | Operador en `/gestion/asistente-social?estado=ASIGNADO` o con modal `Ver Detalle` abierto al llegar `asistencia_social:actualizada`. | Evento Socket.io `asistencia_social:actualizada` con `{ id, estado: 'ASIGNADO', asistenteSocialNombre }` y cambio de filtros | El evento aparece en bandeja `ASIGNADO`, el modal de detalle refleja el cambio sin reabrir y los filtros no disparan re-suscripciones de socket. | `actualizarEventoLocalmente` descarta eventos no presentes en `prev.data`, el efecto de socket re-emite 8 `join`/`unirse` en cada cambio de filtro y `eventoSeleccionado` guarda un snapshot estático. | ABIERTO | 30/11/2026 13:45 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **BUG-H31-WEB-05** | Control estricto de permiso RBAC `asistencia_social:crear` en *Crear Evento FIBE* y consistencia con `puedeCrear` | Seguridad / RBAC | Componente | Media | Usuario Encargado con permiso `asistencia_social:crear` revocado o sesión sin `AuthContext` en `IncidenteDetalleDrawer`. | `auth = null` o `auth.tienePermiso('asistencia_social:crear') === false` con `rolCodigo: 'ENCARGADO'` | Tanto `Crear Evento FIBE` como `+ Nuevo Evento Social` y `Asignar Asistente` se ocultan si falta el permiso `asistencia_social:crear`. | `IncidenteDetalleDrawer` retorna `true` cuando `!auth` y permite acceso por `rolCodigo === 'ENCARGADO'`; `AsistenciaSocialClient` mantiene bypass por rol en `puedeCrear`. | ABIERTO | 30/11/2026 13:45 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **BUG-H31-WEB-06** | Eliminación de advertencias React `act(...)` en `EventoAsistenciaSocialForm.test.tsx` y cobertura de borde en `ModalAsignarAsistenteSocial.test.tsx` | Calidad de Pruebas / CI | Unitario / Componente | Baja | Ejecución de suites con `npx vitest run`. | `src/components/asistencia-social/__tests__/EventoAsistenciaSocialForm.test.tsx` y `ModalAsignarAsistenteSocial.test.tsx` | 0 advertencias `act(...)` en `stderr` y pruebas automatizadas para lista vacía, error de carga e invalidación de selección en modal. | Se registran 8 advertencias `act(...)` en `stderr` en dos pruebas de `EventoAsistenciaSocialForm.test.tsx`; `ModalAsignarAsistenteSocial.test.tsx` solo incluye 2 casos básicos. | ABIERTO | 30/11/2026 13:45 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **TC-H31-WEB-01** | Visibilidad de acción 'Asignar Asistente' en eventos `PENDIENTE` de `/gestion/asistente-social` para perfil autorizado | Funcional / UI | Componente | Crítica | Usuario Encargado con permiso `asistencia_social:crear` y al menos un evento en estado `PENDIENTE`. | Evento `AS-2026-0001` con `estado: 'PENDIENTE'`, `hasPermission('asistencia_social:crear') = true` | La columna Acciones muestra el botón primario `Asignar Asistente` con ícono `UserCheck` (Lucide) junto a `Ver Detalle`. | Botón `Asignar Asistente` renderizado exclusivamente en filas con `estado === 'PENDIENTE'` y `puedeAsignar === true`. | APROBADO | 30/11/2026 13:45 | - | feat(asistencia-social): implementar asignación de asistente social a eventos manuales (H31) |
| **TC-H31-WEB-02** | Ocultamiento de acción 'Asignar Asistente' en eventos que no están en estado `PENDIENTE` | Regla de Negocio / UI | Componente | Alta | Eventos en estados `ASIGNADO`, `EN_EVALUACION_FIBE`, `FINALIZADO` o `DESCARTADO` en la tabla. | Filas con `estado: 'ASIGNADO'` tras confirmación o carga inicial | El botón `Asignar Asistente` no se renderiza en eventos ya asignados o cerrados; se muestra `Asig.: <Nombre>`. | Acción ocultada inmediatamente tras transición a `ASIGNADO`, mostrando el profesional asignado bajo el badge. | APROBADO | 30/11/2026 13:45 | - | feat(asistencia-social): implementar asignación de asistente social a eventos manuales (H31) |
| **TC-H31-WEB-03** | Ocultamiento estricto del botón 'Asignar Asistente' para usuario con permiso solo `asistencia_social:leer` | Seguridad / RBAC | Componente / Integración | Crítica | Sesión activa con rol `Asistente Social` y permisos limitados a `asistencia_social:leer`. | `mockRol = 'Asistente Social'`, `hasPermission('asistencia_social:crear') = false` | La tabla despliega los casos sociales pero oculta completamente el botón `Asignar Asistente`. | `queryByRole('button', { name: /Asignar Asistente/i })` retorna `null`; validado por `AsistenciaSocialClient.test.tsx`. | APROBADO | 30/11/2026 13:45 | - | test(asistencia-social): agregar pruebas unitarias y de integración para asignación H31 |
| **TC-H31-WEB-04** | Despliegue del modal selector filtrando exclusivamente profesionales `ASISTENTE_SOCIAL` en estado `disponible` | Funcional / Modal | Componente | Crítica | Clic en `Asignar Asistente` sobre un evento `PENDIENTE` en la tabla. | Consulta `GET /api/personal?rolCodigo=ASISTENTE_SOCIAL&estadoOperativo=disponible&page=1&limit=50` | Se abre `ModalAsignarAsistenteSocial` con resumen del caso y radio-cards solo de profesionales con `estadoOperativo === 'disponible'`, mostrando RUT, delegación y fichas FIBE activas. | Modal desplegado con CSS Modules institucional plano, filtro defensivo `estadoOperativo === 'disponible'` y metadatos completos. | APROBADO | 30/11/2026 13:45 | - | feat(asistencia-social): implementar asignación de asistente social a eventos manuales (H31) |
| **TC-H31-WEB-05** | Confirmación de asignación vía `PATCH /api/eventos-atp/asistencia-social/{id}` con payload validado por Zod | Funcional / Integración | Servicio / Componente | Crítica | Profesional disponible seleccionado en modal (`asistenteSocialId` UUID válido). | `PATCH /api/eventos-atp/asistencia-social/70000000-0000-4000-8000-000000000001`, body `{"asistenteSocialId":"50000000-0000-4000-8000-000000000001"}`, header `x-user-id` | Se invoca `asignarAsistenteSocial`, retorna entidad actualizada con `estado: 'ASIGNADO'`, `asistenteSocialId` y `actualizadoEn`, y cierra el modal. | Invocación única de `apiClient.PATCH`, retorno normalizado con `estado: 'ASIGNADO'` y cierre correcto del modal. | APROBADO | 30/11/2026 13:45 | - | feat(asistencia-social): implementar asignación de asistente social a eventos manuales (H31) |
| **TC-H31-WEB-06** | Actualización inmediata del badge a `ASIGNADO` y banner de confirmación en la tabla sin recargar página | Reactividad UI | Integración | Crítica | Asignación confirmada desde `ModalAsignarAsistenteSocial` dentro de `AsistenciaSocialClient`. | Respuesta 200 OK con `estado: 'ASIGNADO'` y `asistenteSocialNombre: 'Camila Valenzuela Castro'` | El badge de la fila cambia a `ASIGNADO`, aparece `Asig.: Camila Valenzuela Castro`, desaparece el botón de asignación y se muestra aviso verde `role="status"`. | Badge actualizado a `ASIGNADO` instantáneamente en DOM sin recarga; validado en `AsistenciaSocialClient.test.tsx`. | APROBADO | 30/11/2026 13:45 | - | test(asistencia-social): agregar pruebas unitarias y de integración para asignación H31 |
| **TC-H31-WEB-07** | Gestión de conflicto concurrente `409 Conflict` con alerta en modal y recarga automática de disponibles | Concurrencia / Robustez | Servicio / Componente | Alta | Profesional seleccionado deja de estar disponible antes de confirmar la asignación. | Respuesta HTTP `409 Conflict` con `{"message":"El asistente social seleccionado ya no se encuentra disponible."}` | El servicio lanza `AsistenciaSocialServiceError(409)`, el modal muestra alerta `role="alert"`, limpia la selección y ejecuta `recargar()` de disponibles. | Alerta visible y nueva invocación automática a `obtenerAsistentesSociales` certificadas por Vitest. | APROBADO | 30/11/2026 13:45 | - | feat(asistencia-social): implementar asignación de asistente social a eventos manuales (H31) |
| **TC-H31-WEB-08** | Propagación de rechazo RBAC `403 Forbidden` y validación `400 Bad Request` desde `asignarAsistenteSocial` | Seguridad / Validación | Unitario / Servicio | Alta | Intento de invocación `PATCH` sin permiso `asistencia_social:crear` o con payload inválido. | Respuesta HTTP `403` o `400` con `errors: [{ campo, mensaje }]` | `asignarAsistenteSocial` lanza `AsistenciaSocialServiceError` preservando `statusCode` (`403`/`400`) y `fieldErrors`. | Excepciones tipadas con `statusCode: 403` y parseo de `fieldErrors` validadas en `asistenciaSocialService.test.ts`. | APROBADO | 30/11/2026 13:45 | - | test(asistencia-social): agregar pruebas unitarias y de integración para asignación H31 |
| **TC-H31-WEB-09** | Recepción WebSocket `asistencia_social:actualizada` en `useEventosAsistenciaSocial` y preservación de `detallesEvaluacion` | Tiempo Real / WebSocket | Hook / Unitario | Alta | Bandeja cargada con evento `PENDIENTE` que posee `detallesEvaluacion` en memoria. | Emisión Socket.io `asistencia_social:actualizada` con `estado: 'ASIGNADO'` omitiendo `detallesEvaluacion` | El hook se suscribe a salas `asistente_social`, `sala:encargados`, `encargado`, `centro_mando`, actualiza estado a `ASIGNADO` y preserva `detallesEvaluacion` previo. | Estado actualizado a `ASIGNADO` con preservación íntegra de familias, niños y personas con discapacidad en `useEventosAsistenciaSocial.test.ts`. | APROBADO | 30/11/2026 13:45 | - | feat(asistencia-social): normalizar y preservar detallesEvaluacion en sincronización en tiempo real |
| **TC-H31-WEB-10** | Creación con asignación opcional inmediata (Opción A) en `EventoAsistenciaSocialForm` y redirección a `?estado=ASIGNADO` | Regresión H28 / Integración | Componente / Servicio | Alta | Encargado registra un evento manual en `/gestion/asistente-social/nuevo` seleccionando un asistente disponible en Sección 4. | `POST /api/eventos-atp/asistencia-social` con `asistenteSocialId` válido | El payload incluye `asistenteSocialId`, el evento nace en estado `ASIGNADO` y redirige a `/gestion/asistente-social?estado=ASIGNADO`, inicializando el filtro desde `searchParams`. | Creación atómica en estado `ASIGNADO`, redirección con query param y lectura inicial en `AsistenciaSocialClient` verificadas. | APROBADO | 30/11/2026 13:45 | - | feat(asistencia-social): asignar asistente social opcional al crear evento (Opción A) y alinear contexto H39 |
| **TC-H31-WEB-11** | Precarga consolidada de contexto H39/H38 y desglose demográfico por familia con validación de coherencia y contactos separados | Regresión H28 / Dominio | Unitario / Componente | Alta | Vinculación opcional a incidente verificado o ingreso manual de múltiples familias en `EventoAsistenciaSocialForm`. | Desglose con 2 familias, niños/adultos mayores/discapacidad/electrodependientes, contacto preliminar por familia y validación de RUT | Al añadir familias se descarta la aproximación previa, se bloquean incoherencias demográficas (`niños + adultos > total`) y cada familia mantiene su contacto independiente. | Validación de coherencia demográfica, descarte de aproximación y separación de contacto por familia verificados en 23 pruebas unitarias/componente. | APROBADO | 30/11/2026 13:45 | - | feat(asistencia-social): separar contacto preliminar por familia, validar coherencia y renombrar detalle |
| **TC-H31-WEB-12** | Despliegue del detalle completo del evento con asistente asignado, trazabilidad `actualizadoEn` y desglose familiar | Funcional / UI | Componente | Media | Clic en `Ver Detalle` sobre evento en estado `ASIGNADO` con desglose por familias. | `estado: 'ASIGNADO'`, `asistenteSocialNombre: 'Camila Valenzuela Castro'`, `actualizadoEn: '2026-10-05T16:30:00.000Z'` | `EventoAsistenciaSocialDetalleModal` titulado *Detalle de Evento de Asistencia Social* exhibe profesional asignado, última actualización, grupos vulnerables y contactos por familia. | Todos los bloques y la delimitación preliminar respecto a FIBE renderizan correctamente (6/6 tests en `EventoAsistenciaSocialDetalleModal.test.tsx`). | APROBADO | 30/11/2026 13:45 | - | feat(asistencia-social): completar vista de ficha con desglose demográfico y descartar aproximación al ingresar familias |
| **TC-H31-WEB-13** | Acceso directo 'Crear Evento FIBE' desde `IncidenteDetalleDrawer` cuando `requiereAsistenciaSocial` es verdadero | Funcional / Integración | Componente | Media | Incidente abierto en `IncidenteDetalleDrawer` marcado con `requiereAsistenciaSocial: true`. | Prop `detalle.requiereAsistenciaSocial = true`, `detalle.id = 'i1000000-...'` | La cabecera despliega el enlace `Crear Evento FIBE` apuntando a `/gestion/asistente-social/nuevo?incidenteId=<id>`. | Enlace renderizado con ruta precargada exacta; verificado en `IncidenteDetalleDrawer.test.tsx`. | APROBADO | 30/11/2026 13:45 | - | feat(mando): agregar acceso directo Crear Evento FIBE en detalle de incidente |
| **TC-H31-WEB-14** | Cumplimiento de diseño institucional municipal, iconografía Lucide y prohibición de `next/font/google` | Estándar UI / Arquitectura | Estático | Alta | Auditoría de `ModalAsignarAsistenteSocial.tsx`, `ModalAsignarAsistenteSocial.module.css` y `src/`. | `grep -rn "next/font/google" src` e inspección de CSS Modules y componentes base `<Button>`/`<Heading>` | 0 imports de `next/font/google`, 0 emojis en UI, esquinas rectas (`border-radius: 0px`), uso exclusivo de `lucide-react` y tokens municipales. | `OK: sin Google Fonts`; diseño plano con tokens `--color-primary-teal`, `--color-bg-light`, `--radius-none` e íconos Lucide verificados. | APROBADO | 30/11/2026 13:45 | - | feat(asistencia-social): implementar asignación de asistente social a eventos manuales (H31) |
| **TC-H31-WEB-15** | Documentación funcional en manuales de usuario H31 y H28 | Documentación | Revisión | Media | Revisión de `docs/manuals/H31-asignar-asistente-social.md` y `docs/manuals/H28-crear-evento-asistencia-social.md`. | Rutas `/docs/manuals/H31-asignar-asistente-social.md` y `/docs/manuals/H28-crear-evento-asistencia-social.md` | Manuales describen rol, objetivo, ciclo de estados (`PENDIENTE` -> `ASIGNADO` -> `EN_EVALUACION_FIBE` -> `FINALIZADO`), pasos numerados, errores (409/403) y relación con `sgrai-api`/`sgrai-pwa`. | Ambos manuales presentes, claros, con vínculos relativos válidos y delimitación de antecedentes preliminares vs FIBE. | APROBADO | 30/11/2026 13:45 | - | docs(manuals): agregar manual de usuario H31 para asignación de asistente social |
| **TC-H31-WEB-16** | Regresión global de suites Vitest, análisis estático ESLint y compilación Next.js de producción | Regresión / CI-CD | Sistema | Crítica | Ejecución completa de validaciones de integración continua sobre la rama. | `npm test -- --run`, `npx eslint ...`, `npx tsc --noEmit`, `npm run build` | 100% de suites de regresión aprobadas, 0 errores ESLint, 0 errores `tsc` y build standalone de Next.js exitoso. | `130/130` archivos (`903/903` tests) passing, ESLint exit 0, `tsc --noEmit` exit 0 y `next build` exitoso (`47/47` rutas). | APROBADO | 30/11/2026 13:45 | - | test(asistencia-social): cubrir coherencia demográfica, contactos por familia y nuevo título de detalle |

---

## 4. Bloque TSV

````tsv
ID Caso	Título del Caso de Prueba	Tipo de Prueba	Nivel	Prioridad	Precondición	Datos de Prueba (Payload / Headers / Query)	Resultado Esperado	Resultado Obtenido	Estado	Fecha / Hora Ejecución	Fecha / Hora Re-Test	Solución / Commit
BUG-H31-WEB-01	Sincronización de contrato OpenAPI en api-generated.d.ts y eliminación de casts as unknown as en asignarAsistenteSocial	Contrato API / Tipado Estático	Estático / Servicio	Alta	Rama feature/h31-asignar-asistente-eventos-manuales con openapi-fetch sobre src/types/api-generated.d.ts.	Ruta PATCH /api/eventos-atp/asistencia-social/{id} y campos asistenteSocialId/detallesEvaluacion en src/types/api-generated.d.ts	El spec generado declara PATCH /api/eventos-atp/asistencia-social/{id} y asistenciaSocialService.ts consume apiClient.PATCH sin casts as unknown as ni header duplicado.	PATCH /api/eventos-atp/asistencia-social/{id} no existe en api-generated.d.ts; asistenciaSocialService.ts usa triples casts as unknown as y duplica x-user-id en params.header y headers.	ABIERTO	30/11/2026 13:45	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H31-WEB-02	Manejo seguro de errores de red en mutación PATCH sin simular asignación exitosa	Integridad Operacional / Resiliencia	Unitario / Servicio	Alta	Evento en estado PENDIENTE y falla de conectividad hacia sgrai-api durante asignarAsistenteSocial.	apiClient.PATCH rechaza con new TypeError('Failed to fetch')	El servicio lanza AsistenciaSocialServiceError, el modal permanece abierto mostrando alerta y el evento sigue en estado PENDIENTE.	El bloque catch detecta isNetworkError y retorna un objeto mock con estado: 'ASIGNADO' y asistenteSocialNombre: 'Asistente Social Asignado', cerrando el modal con banner verde ficticio.	ABIERTO	30/11/2026 13:45	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H31-WEB-03	Invalidación de selección fantasma al filtrar/actualizar y despliegue de errores de nómina en ModalAsignarAsistenteSocial	Funcional / Robustez UI	Componente / Integración	Alta	Modal abierto con profesional seleccionado; luego búsqueda sin resultados o error 403 en GET /api/personal.	Selección de 50000000-...-0001 seguida de búsqueda 'ZZZ' o rechazo AsistentesSocialesServiceError(403)	Se deshabilita/limpia la selección que deja de estar en disponibles, se aplica debounce y se muestra role="alert" ante error de carga.	El botón Confirmar Asignación permanece habilitado con selección oculta incluso con lista vacía; el error de useAsistentesSociales se ignora mostrando mensaje de nómina vacía.	ABIERTO	30/11/2026 13:45	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H31-WEB-04	Reactividad WebSocket en bandeja filtrada estado=ASIGNADO, estabilidad de suscripción y detalle modal vivo	Tiempo Real / WebSocket	Hook / Componente	Media	Operador en /gestion/asistente-social?estado=ASIGNADO o con modal Ver Detalle abierto al llegar asistencia_social:actualizada.	Evento Socket.io asistencia_social:actualizada con { id, estado: 'ASIGNADO', asistenteSocialNombre } y cambio de filtros	El evento aparece en bandeja ASIGNADO, el modal de detalle refleja el cambio sin reabrir y los filtros no disparan re-suscripciones de socket.	actualizarEventoLocalmente descarta eventos no presentes en prev.data, el efecto de socket re-emite 8 join/unirse en cada cambio de filtro y eventoSeleccionado guarda un snapshot estático.	ABIERTO	30/11/2026 13:45	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H31-WEB-05	Control estricto de permiso RBAC asistencia_social:crear en Crear Evento FIBE y consistencia con puedeCrear	Seguridad / RBAC	Componente	Media	Usuario Encargado con permiso asistencia_social:crear revocado o sesión sin AuthContext en IncidenteDetalleDrawer.	auth = null o auth.tienePermiso('asistencia_social:crear') === false con rolCodigo: 'ENCARGADO'	Tanto Crear Evento FIBE como + Nuevo Evento Social y Asignar Asistente se ocultan si falta el permiso asistencia_social:crear.	IncidenteDetalleDrawer retorna true cuando !auth y permite acceso por rolCodigo === 'ENCARGADO'; AsistenciaSocialClient mantiene bypass por rol en puedeCrear.	ABIERTO	30/11/2026 13:45	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H31-WEB-06	Eliminación de advertencias React act(...) en EventoAsistenciaSocialForm.test.tsx y cobertura de borde en ModalAsignarAsistenteSocial.test.tsx	Calidad de Pruebas / CI	Unitario / Componente	Baja	Ejecución de suites con npx vitest run.	src/components/asistencia-social/__tests__/EventoAsistenciaSocialForm.test.tsx y ModalAsignarAsistenteSocial.test.tsx	0 advertencias act(...) en stderr y pruebas automatizadas para lista vacía, error de carga e invalidación de selección en modal.	Se registran 8 advertencias act(...) en stderr en dos pruebas de EventoAsistenciaSocialForm.test.tsx; ModalAsignarAsistenteSocial.test.tsx solo incluye 2 casos básicos.	ABIERTO	30/11/2026 13:45	(Pendiente)	Pendiente (Rechazado en Code Review)
TC-H31-WEB-01	Visibilidad de acción 'Asignar Asistente' en eventos PENDIENTE de /gestion/asistente-social para perfil autorizado	Funcional / UI	Componente	Crítica	Usuario Encargado con permiso asistencia_social:crear y al menos un evento en estado PENDIENTE.	Evento AS-2026-0001 con estado: 'PENDIENTE', hasPermission('asistencia_social:crear') = true	La columna Acciones muestra el botón primario Asignar Asistente con ícono UserCheck (Lucide) junto a Ver Detalle.	Botón Asignar Asistente renderizado exclusivamente en filas con estado === 'PENDIENTE' y puedeAsignar === true.	APROBADO	30/11/2026 13:45	-	feat(asistencia-social): implementar asignación de asistente social a eventos manuales (H31)
TC-H31-WEB-02	Ocultamiento de acción 'Asignar Asistente' en eventos que no están en estado PENDIENTE	Regla de Negocio / UI	Componente	Alta	Eventos en estados ASIGNADO, EN_EVALUACION_FIBE, FINALIZADO o DESCARTADO en la tabla.	Filas con estado: 'ASIGNADO' tras confirmación o carga inicial	El botón Asignar Asistente no se renderiza en eventos ya asignados o cerrados; se muestra Asig.: <Nombre>.	Acción ocultada inmediatamente tras transición a ASIGNADO, mostrando el profesional asignado bajo el badge.	APROBADO	30/11/2026 13:45	-	feat(asistencia-social): implementar asignación de asistente social a eventos manuales (H31)
TC-H31-WEB-03	Ocultamiento estricto del botón 'Asignar Asistente' para usuario con permiso solo asistencia_social:leer	Seguridad / RBAC	Componente / Integración	Crítica	Sesión activa con rol Asistente Social y permisos limitados a asistencia_social:leer.	mockRol = 'Asistente Social', hasPermission('asistencia_social:crear') = false	La tabla despliega los casos sociales pero oculta completamente el botón Asignar Asistente.	queryByRole('button', { name: /Asignar Asistente/i }) retorna null; validado por AsistenciaSocialClient.test.tsx.	APROBADO	30/11/2026 13:45	-	test(asistencia-social): agregar pruebas unitarias y de integración para asignación H31
TC-H31-WEB-04	Despliegue del modal selector filtrando exclusivamente profesionales ASISTENTE_SOCIAL en estado disponible	Funcional / Modal	Componente	Crítica	Clic en Asignar Asistente sobre un evento PENDIENTE en la tabla.	Consulta GET /api/personal?rolCodigo=ASISTENTE_SOCIAL&estadoOperativo=disponible&page=1&limit=50	Se abre ModalAsignarAsistenteSocial con resumen del caso y radio-cards solo de profesionales con estadoOperativo === 'disponible', mostrando RUT, delegación y fichas FIBE activas.	Modal desplegado con CSS Modules institucional plano, filtro defensivo estadoOperativo === 'disponible' y metadatos completos.	APROBADO	30/11/2026 13:45	-	feat(asistencia-social): implementar asignación de asistente social a eventos manuales (H31)
TC-H31-WEB-05	Confirmación de asignación vía PATCH /api/eventos-atp/asistencia-social/{id} con payload validado por Zod	Funcional / Integración	Servicio / Componente	Crítica	Profesional disponible seleccionado en modal (asistenteSocialId UUID válido).	PATCH /api/eventos-atp/asistencia-social/70000000-0000-4000-8000-000000000001, body {"asistenteSocialId":"50000000-0000-4000-8000-000000000001"}, header x-user-id	Se invoca asignarAsistenteSocial, retorna entidad actualizada con estado: 'ASIGNADO', asistenteSocialId y actualizadoEn, y cierra el modal.	Invocación única de apiClient.PATCH, retorno normalizado con estado: 'ASIGNADO' y cierre correcto del modal.	APROBADO	30/11/2026 13:45	-	feat(asistencia-social): implementar asignación de asistente social a eventos manuales (H31)
TC-H31-WEB-06	Actualización inmediata del badge a ASIGNADO y banner de confirmación en la tabla sin recargar página	Reactividad UI	Integración	Crítica	Asignación confirmada desde ModalAsignarAsistenteSocial dentro de AsistenciaSocialClient.	Respuesta 200 OK con estado: 'ASIGNADO' y asistenteSocialNombre: 'Camila Valenzuela Castro'	El badge de la fila cambia a ASIGNADO, aparece Asig.: Camila Valenzuela Castro, desaparece el botón de asignación y se muestra aviso verde role="status".	Badge actualizado a ASIGNADO instantáneamente en DOM sin recarga; validado en AsistenciaSocialClient.test.tsx.	APROBADO	30/11/2026 13:45	-	test(asistencia-social): agregar pruebas unitarias y de integración para asignación H31
TC-H31-WEB-07	Gestión de conflicto concurrente 409 Conflict con alerta en modal y recarga automática de disponibles	Concurrencia / Robustez	Servicio / Componente	Alta	Profesional seleccionado deja de estar disponible antes de confirmar la asignación.	Respuesta HTTP 409 Conflict con {"message":"El asistente social seleccionado ya no se encuentra disponible."}	El servicio lanza AsistenciaSocialServiceError(409), el modal muestra alerta role="alert", limpia la selección y ejecuta recargar() de disponibles.	Alerta visible y nueva invocación automática a obtenerAsistentesSociales certificadas por Vitest.	APROBADO	30/11/2026 13:45	-	feat(asistencia-social): implementar asignación de asistente social a eventos manuales (H31)
TC-H31-WEB-08	Propagación de rechazo RBAC 403 Forbidden y validación 400 Bad Request desde asignarAsistenteSocial	Seguridad / Validación	Unitario / Servicio	Alta	Intento de invocación PATCH sin permiso asistencia_social:crear o con payload inválido.	Respuesta HTTP 403 o 400 con errors: [{ campo, mensaje }]	asignarAsistenteSocial lanza AsistenciaSocialServiceError preservando statusCode (403/400) y fieldErrors.	Excepciones tipadas con statusCode: 403 y parseo de fieldErrors validadas en asistenciaSocialService.test.ts.	APROBADO	30/11/2026 13:45	-	test(asistencia-social): agregar pruebas unitarias y de integración para asignación H31
TC-H31-WEB-09	Recepción WebSocket asistencia_social:actualizada en useEventosAsistenciaSocial y preservación de detallesEvaluacion	Tiempo Real / WebSocket	Hook / Unitario	Alta	Bandeja cargada con evento PENDIENTE que posee detallesEvaluacion en memoria.	Emisión Socket.io asistencia_social:actualizada con estado: 'ASIGNADO' omitiendo detallesEvaluacion	El hook se suscribe a salas asistente_social, sala:encargados, encargado, centro_mando, actualiza estado a ASIGNADO y preserva detallesEvaluacion previo.	Estado actualizado a ASIGNADO con preservación íntegra de familias, niños y personas con discapacidad en useEventosAsistenciaSocial.test.ts.	APROBADO	30/11/2026 13:45	-	feat(asistencia-social): normalizar y preservar detallesEvaluacion en sincronización en tiempo real
TC-H31-WEB-10	Creación con asignación opcional inmediata (Opción A) en EventoAsistenciaSocialForm y redirección a ?estado=ASIGNADO	Regresión H28 / Integración	Componente / Servicio	Alta	Encargado registra un evento manual en /gestion/asistente-social/nuevo seleccionando un asistente disponible en Sección 4.	POST /api/eventos-atp/asistencia-social con asistenteSocialId válido	El payload incluye asistenteSocialId, el evento nace en estado ASIGNADO y redirige a /gestion/asistente-social?estado=ASIGNADO, inicializando el filtro desde searchParams.	Creación atómica en estado ASIGNADO, redirección con query param y lectura inicial en AsistenciaSocialClient verificadas.	APROBADO	30/11/2026 13:45	-	feat(asistencia-social): asignar asistente social opcional al crear evento (Opción A) y alinear contexto H39
TC-H31-WEB-11	Precarga consolidada de contexto H39/H38 y desglose demográfico por familia con validación de coherencia y contactos separados	Regresión H28 / Dominio	Unitario / Componente	Alta	Vinculación opcional a incidente verificado o ingreso manual de múltiples familias en EventoAsistenciaSocialForm.	Desglose con 2 familias, niños/adultos mayores/discapacidad/electrodependientes, contacto preliminar por familia y validación de RUT	Al añadir familias se descarta la aproximación previa, se bloquean incoherencias demográficas (niños + adultos > total) y cada familia mantiene su contacto independiente.	Validación de coherencia demográfica, descarte de aproximación y separación de contacto por familia verificados en 23 pruebas unitarias/componente.	APROBADO	30/11/2026 13:45	-	feat(asistencia-social): separar contacto preliminar por familia, validar coherencia y renombrar detalle
TC-H31-WEB-12	Despliegue del detalle completo del evento con asistente asignado, trazabilidad actualizadoEn y desglose familiar	Funcional / UI	Componente	Media	Clic en Ver Detalle sobre evento en estado ASIGNADO con desglose por familias.	estado: 'ASIGNADO', asistenteSocialNombre: 'Camila Valenzuela Castro', actualizadoEn: '2026-10-05T16:30:00.000Z'	EventoAsistenciaSocialDetalleModal titulado Detalle de Evento de Asistencia Social exhibe profesional asignado, última actualización, grupos vulnerables y contactos por familia.	Todos los bloques y la delimitación preliminar respecto a FIBE renderizan correctamente (6/6 tests en EventoAsistenciaSocialDetalleModal.test.tsx).	APROBADO	30/11/2026 13:45	-	feat(asistencia-social): completar vista de ficha con desglose demográfico y descartar aproximación al ingresar familias
TC-H31-WEB-13	Acceso directo 'Crear Evento FIBE' desde IncidenteDetalleDrawer cuando requiereAsistenciaSocial es verdadero	Funcional / Integración	Componente	Media	Incidente abierto en IncidenteDetalleDrawer marcado con requiereAsistenciaSocial: true.	Prop detalle.requiereAsistenciaSocial = true, detalle.id = 'i1000000-...'	La cabecera despliega el enlace Crear Evento FIBE apuntando a /gestion/asistente-social/nuevo?incidenteId=<id>.	Enlace renderizado con ruta precargada exacta; verificado en IncidenteDetalleDrawer.test.tsx.	APROBADO	30/11/2026 13:45	-	feat(mando): agregar acceso directo Crear Evento FIBE en detalle de incidente
TC-H31-WEB-14	Cumplimiento de diseño institucional municipal, iconografía Lucide y prohibición de next/font/google	Estándar UI / Arquitectura	Estático	Alta	Auditoría de ModalAsignarAsistenteSocial.tsx, ModalAsignarAsistenteSocial.module.css y src/.	grep -rn "next/font/google" src e inspección de CSS Modules y componentes base <Button>/<Heading>	0 imports de next/font/google, 0 emojis en UI, esquinas rectas (border-radius: 0px), uso exclusivo de lucide-react y tokens municipales.	OK: sin Google Fonts; diseño plano con tokens --color-primary-teal, --color-bg-light, --radius-none e íconos Lucide verificados.	APROBADO	30/11/2026 13:45	-	feat(asistencia-social): implementar asignación de asistente social a eventos manuales (H31)
TC-H31-WEB-15	Documentación funcional en manuales de usuario H31 y H28	Documentación	Revisión	Media	Revisión de docs/manuals/H31-asignar-asistente-social.md y docs/manuals/H28-crear-evento-asistencia-social.md.	Rutas /docs/manuals/H31-asignar-asistente-social.md y /docs/manuals/H28-crear-evento-asistencia-social.md	Manuales describen rol, objetivo, ciclo de estados (PENDIENTE -> ASIGNADO -> EN_EVALUACION_FIBE -> FINALIZADO), pasos numerados, errores (409/403) y relación con sgrai-api/sgrai-pwa.	Ambos manuales presentes, claros, con vínculos relativos válidos y delimitación de antecedentes preliminares vs FIBE.	APROBADO	30/11/2026 13:45	-	docs(manuals): agregar manual de usuario H31 para asignación de asistente social
TC-H31-WEB-16	Regresión global de suites Vitest, análisis estático ESLint y compilación Next.js de producción	Regresión / CI-CD	Sistema	Crítica	Ejecución completa de validaciones de integración continua sobre la rama.	npm test -- --run, npx eslint ..., npx tsc --noEmit, npm run build	100% de suites de regresión aprobadas, 0 errores ESLint, 0 errores tsc y build standalone de Next.js exitoso.	130/130 archivos (903/903 tests) passing, ESLint exit 0, tsc --noEmit exit 0 y next build exitoso (47/47 rutas).	APROBADO	30/11/2026 13:45	-	test(asistencia-social): cubrir coherencia demográfica, contactos por familia y nuevo título de detalle
````

---

## 5. Guía de Ejecución Paso a Paso y Evidencias Técnicas Replicables

### 5.1. Ejecución de Suites Automatizadas con Vitest

#### Comando 1: Suites focalizadas del flujo principal de HU-31
```bash
npx vitest run --reporter=verbose \
  src/services/__tests__/asistenciaSocialService.test.ts \
  src/hooks/__tests__/useEventosAsistenciaSocial.test.ts \
  src/components/asistencia-social/__tests__/ModalAsignarAsistenteSocial.test.tsx \
  src/components/asistencia-social/__tests__/AsistenciaSocialClient.test.tsx
```

**Resultado obtenido en consola:**
```text
 RUN  v3.2.7 /home/ds2fery/Documentos/Proyecto/sgrai-uach/web

 ✓ src/services/__tests__/asistenciaSocialService.test.ts (12 tests) 23ms
   ✓ debe asignar un asistente social mediante PATCH y retornar el evento actualizado a ASIGNADO 1ms
   ✓ debe lanzar AsistenciaSocialServiceError con statusCode 409 cuando el asistente no está disponible 2ms
   ✓ debe lanzar AsistenciaSocialServiceError con statusCode 403 si falta permiso asistencia_social:crear 1ms
   ✓ preserva y normaliza detallesEvaluacion (5 integrantes, 2 niños, 1 discapacidad) entre POST, GET y PATCH 2ms
 ✓ src/hooks/__tests__/useEventosAsistenciaSocial.test.ts (6 tests) 355ms
   ✓ debe actualizar reactivamente el estado a ASIGNADO cuando recibe asistencia_social:actualizada por Socket.io 57ms
   ✓ preserva detallesEvaluacion existente si asistencia_social:actualizada omite el campo 54ms
 ✓ src/components/asistencia-social/__tests__/ModalAsignarAsistenteSocial.test.tsx (2 tests) 435ms
   ✓ lista asistentes sociales disponibles y confirma la asignación exitosamente 352ms
   ✓ muestra alerta y recarga disponibles cuando ocurre un error 409 Conflict 80ms
 ✓ src/components/asistencia-social/__tests__/AsistenciaSocialClient.test.tsx (6 tests) 857ms
   ✓ oculta el botón Asignar Asistente cuando el usuario solo tiene asistencia_social:leer 84ms
   ✓ abre el modal desde Asignar Asistente, confirma y actualiza el badge a ASIGNADO inmediatamente 264ms
   ✓ inicializa el filtro de estado con ?estado=ASIGNADO desde searchParams 35ms

 Test Files  4 passed (4)
      Tests  26 passed (26)
   Duration  3.19s
```

#### Comando 2: Ejecución consolidada de las 8 suites modificadas en la rama (evidencia de `BUG-H31-WEB-06`)
```bash
npx vitest run \
  src/services/__tests__/asistenciaSocialService.test.ts \
  src/hooks/__tests__/useEventosAsistenciaSocial.test.ts \
  src/components/asistencia-social/__tests__/ModalAsignarAsistenteSocial.test.tsx \
  src/components/asistencia-social/__tests__/AsistenciaSocialClient.test.tsx \
  src/components/asistencia-social/__tests__/EventoAsistenciaSocialDetalleModal.test.tsx \
  src/components/asistencia-social/__tests__/EventoAsistenciaSocialForm.test.tsx \
  src/components/mando/__tests__/IncidenteDetalleDrawer.test.tsx \
  src/lib/utils/__tests__/asistenciaSocialIncidenteUtils.test.ts
```

**Resultado obtenido en consola:**
```text
stderr | src/components/asistencia-social/__tests__/EventoAsistenciaSocialForm.test.tsx > EventoAsistenciaSocialForm > descarta totalmente una aproximación previa al añadir familias, muestra anotación y limpia al volver al modo aproximado
An update to EventoAsistenciaSocialForm inside a test was not wrapped in act(...).
[...]
stderr | src/components/asistencia-social/__tests__/EventoAsistenciaSocialForm.test.tsx > EventoAsistenciaSocialForm > muestra error de coherencia demográfica sin inflar total cuando niños supera el total de integrantes y separa contacto por familia
An update to EventoAsistenciaSocialForm inside a test was not wrapped in act(...).

 ✓ src/components/asistencia-social/__tests__/EventoAsistenciaSocialForm.test.tsx (15 tests) 1537ms

 Test Files  8 passed (8)
      Tests  70 passed (70)
   Duration  4.89s
```

#### Comando 3: Regresión completa del repositorio
```bash
npm test -- --run
```

**Resultado obtenido en consola:**
```text
 Test Files  130 passed (130)
      Tests  903 passed (903)
   Duration  28.43s
```

---

### 5.2. Verificación Estática (OpenAPI, ESLint, TypeScript, Fuentes y Build)

#### Comando 4: Verificación del contrato OpenAPI en `api-generated.d.ts` (evidencia de `BUG-H31-WEB-01`)
```bash
grep -n "eventos-atp/asistencia-social" src/types/api-generated.d.ts
```

**Resultado obtenido en consola:**
```text
5067:    "/api/eventos-atp/asistencia-social": {
```
*(Ausencia confirmada de la ruta `"/api/eventos-atp/asistencia-social/{id}"` y del método `PATCH`.)*

#### Comando 5: Análisis estático ESLint sobre los archivos de la rama
```bash
npx eslint \
  src/services/asistenciaSocialService.ts \
  src/hooks/useEventosAsistenciaSocial.ts \
  src/types/asistenciaSocial.ts \
  src/lib/utils/asistenciaSocialIncidenteUtils.ts \
  src/components/asistencia-social/ \
  src/components/mando/IncidenteDetalleDrawer.tsx \
  src/components/mando/drawer/IncidenteDetalleHeader.tsx \
  src/services/__tests__/asistenciaSocialService.test.ts \
  src/hooks/__tests__/useEventosAsistenciaSocial.test.ts \
  src/lib/utils/__tests__/asistenciaSocialIncidenteUtils.test.ts \
  src/components/mando/__tests__/IncidenteDetalleDrawer.test.tsx \
  "src/app/(gestion)/gestion/asistente-social/" \
  "src/app/(asistente-social)/asistente-social/"
```

**Resultado obtenido en consola:**
```text
Exit code: 0 (0 errores, 0 warnings)
```

#### Comando 6: Verificación de fuentes locales, TypeScript y Build de producción
```bash
grep -rn "next/font/google" src || echo "OK: sin Google Fonts"
npm run build
npx tsc --noEmit
```

**Resultado obtenido en consola:**
```text
OK: sin Google Fonts
✓ Compiled successfully in 6.5s
  Finished TypeScript in 6.8s ...
✓ Generating static pages using 15 workers (47/47) in 823ms
Exit code: 0 (Sin errores de tipos en npx tsc --noEmit)
```

---

### 5.3. Pruebas de Contrato HTTP (cURL) y Eventos WebSocket

> **Contexto de ejecución:** Durante la auditoría local aislada del repositorio `sgrai-web`, el servicio backend `sgrai-api` no se encontraba levantado en los puertos locales (`3001`/`4001`), por lo que la validación del cliente HTTP se ejecutó mediante pruebas unitarias/integración sobre `apiClient` en Vitest y auditoría estática contra `src/types/api-generated.d.ts`. Los comandos `cURL` replicables a continuación corresponden al contrato exacto consumido por `asistenciaSocialService.ts` y `asistentesSocialesService.ts` para su ejecución en el entorno de integración con `sgrai-api` activo.

#### Escenario A: Consulta de profesionales `ASISTENTE_SOCIAL` disponibles (`TC-H31-WEB-04`)
```bash
curl -i -X GET "http://localhost:3001/api/personal?rolCodigo=ASISTENTE_SOCIAL&estadoOperativo=disponible&estado_operativo=disponible&page=1&limit=50" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <TOKEN_JWT_ENCARGADO>"
```

**Respuesta HTTP/JSON esperada (`200 OK`):**
```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{
  "data": [
    {
      "usuario_id": "50000000-0000-4000-8000-000000000001",
      "rut": "16.789.012-3",
      "nombres": "Camila Andrea",
      "apellidos": "Valenzuela Castro",
      "email": "cvalenzuela@valdivia.cl",
      "telefono": "+56 9 8765 4321",
      "delegacion_id": "30000000-0000-4000-8000-000000000001",
      "delegacion_codigo": "COSTA",
      "delegacion_nombre": "Delegación Municipal Costa",
      "personal_id": "60000000-0000-4000-8000-000000000001",
      "estado_operativo": "disponible",
      "casos_fibe_asignados": 0
    }
  ],
  "meta": {
    "total": 1,
    "page": 1,
    "limit": 50,
    "totalPages": 1
  }
}
```

#### Escenario B: Asignación exitosa de asistente social (`TC-H31-WEB-05`)
```bash
curl -i -X PATCH "http://localhost:3001/api/eventos-atp/asistencia-social/70000000-0000-4000-8000-000000000001" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <TOKEN_JWT_ENCARGADO>" \
  -H "x-user-id: 00000000-0000-4000-8000-000000000003" \
  -d '{
    "asistenteSocialId": "50000000-0000-4000-8000-000000000001"
  }'
```

**Respuesta HTTP/JSON esperada (`200 OK`):**
```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{
  "message": "Asistente social asignado exitosamente.",
  "data": {
    "id": "70000000-0000-4000-8000-000000000001",
    "codigo": "AS-2026-0001",
    "estado": "ASIGNADO",
    "asistenteSocialId": "50000000-0000-4000-8000-000000000001",
    "asistenteSocialNombre": "Camila Valenzuela Castro",
    "actualizadoEn": "2026-11-30T16:45:00.000Z"
  }
}
```

#### Escenario C: Conflicto concurrente por indisponibilidad del profesional (`TC-H31-WEB-07`)
```bash
curl -i -X PATCH "http://localhost:3001/api/eventos-atp/asistencia-social/70000000-0000-4000-8000-000000000001" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN_JWT_ENCARGADO>" \
  -H "x-user-id: 00000000-0000-4000-8000-000000000003" \
  -d '{
    "asistenteSocialId": "50000000-0000-4000-8000-000000000002"
  }'
```

**Respuesta HTTP/JSON esperada (`409 Conflict`):**
```http
HTTP/1.1 409 Conflict
Content-Type: application/json; charset=utf-8

{
  "message": "El asistente social seleccionado ya no se encuentra disponible o el evento ya fue asignado."
}
```

#### Escenario D: Rechazo RBAC sin permiso `asistencia_social:crear` (`TC-H31-WEB-08`)
```bash
curl -i -X PATCH "http://localhost:3001/api/eventos-atp/asistencia-social/70000000-0000-4000-8000-000000000001" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN_JWT_ASISTENTE_SOCIAL_SOLO_LECTURA>" \
  -H "x-user-id: 50000000-0000-4000-8000-000000000001" \
  -d '{
    "asistenteSocialId": "50000000-0000-4000-8000-000000000001"
  }'
```

**Respuesta HTTP/JSON esperada (`403 Forbidden`):**
```http
HTTP/1.1 403 Forbidden
Content-Type: application/json; charset=utf-8

{
  "message": "No cuenta con el permiso requerido (asistencia_social:crear) para asignar asistentes sociales."
}
```

#### Escenario E: Evento WebSocket `asistencia_social:actualizada` (`TC-H31-WEB-09` y `BUG-H31-WEB-04`)
```json
{
  "id": "70000000-0000-4000-8000-000000000001",
  "codigo": "AS-2026-0001",
  "estado": "ASIGNADO",
  "asistenteSocialId": "50000000-0000-4000-8000-000000000001",
  "asistenteSocialNombre": "Camila Valenzuela Castro",
  "actualizadoEn": "2026-11-30T16:45:00.000Z"
}
```

---

## 6. Matriz de Trazabilidad de Criterios de Aceptación (HU-31)

| Criterio de Aceptación (CA) | Casos de Prueba Asociados | Estado Inicial | Observación Técnica de QA |
| :--- | :--- | :---: | :--- |
| **CA-1:** En `/gestion/asistente-social`, los registros en estado `PENDIENTE` muestran la acción visible 'Asignar Asistente'. | `TC-H31-WEB-01`, `TC-H31-WEB-02`, `TC-H31-WEB-14` | **Cumple** | `AsistenciaSocialTabla` renderiza el botón primario `Asignar Asistente` solo cuando `puedeAsignar && evento.estado === 'PENDIENTE'`. |
| **CA-2:** Al hacer clic en la acción, se despliega un selector modal con los profesionales con rol `ASISTENTE_SOCIAL` en estado `disponible`. | `TC-H31-WEB-04`, `BUG-H31-WEB-03` | **Observado** | El listado filtra `ASISTENTE_SOCIAL` + `disponible`, pero el modal silencia errores de carga (`403`/`401`), carece de debounce y mantiene selección fantasma al filtrar o refrescar. |
| **CA-3:** Al confirmar la asignación, la API actualiza atómicamente `asistente_social_id = usuario.id` y transiciona de `PENDIENTE` a `ASIGNADO`. | `TC-H31-WEB-05`, `TC-H31-WEB-07`, `BUG-H31-WEB-01`, `BUG-H31-WEB-02` | **Observado** | El flujo exitoso y el manejo de `409` funcionan, pero falta el contrato en `api-generated.d.ts` (`as unknown as`) y el fallback de red fabrica un falso positivo `ASIGNADO` ante `Failed to fetch`. |
| **CA-4:** Se registra fecha y usuario de la asignación para trazabilidad (`actualizado_en = CURRENT_TIMESTAMP`). | `TC-H31-WEB-05`, `TC-H31-WEB-12`, `BUG-H31-WEB-01` | **Observado** | El cliente envía `x-user-id` (duplicado en `params.header` y `headers`) y despliega `actualizadoEn` en el modal de detalle; requiere contrato tipado en `api-generated.d.ts`. |
| **CA-5:** El sistema emite y procesa la notificación WebSocket `asistencia_social:actualizada` hacia la sala `asistente_social` y Centro de Mando. | `TC-H31-WEB-09`, `BUG-H31-WEB-04` | **Observado** | `useEventosAsistenciaSocial` se une a las salas y actualiza filas existentes preservando `detallesEvaluacion`, pero no inserta eventos recién asignados en bandejas filtradas por `ASIGNADO` y re-emite suscripciones en cada cambio de filtro. |
| **CA-6:** El evento en la lista actualiza su badge de estado a `ASIGNADO` inmediatamente sin recargar. | `TC-H31-WEB-06`, `BUG-H31-WEB-04` | **Observado** | En la tabla principal el badge cambia a `ASIGNADO` al instante; en el modal `Ver Detalle` abierto en paralelo los datos permanecen congelados por snapshot estático. |
| **CA-7:** El endpoint `PATCH /api/eventos-atp/asistencia-social/{id}` y la UI requieren el permiso RBAC `asistencia_social:crear`. | `TC-H31-WEB-03`, `TC-H31-WEB-08`, `BUG-H31-WEB-05`, `BUG-H31-WEB-06` | **Observado** | `AsistenciaSocialTabla` (`puedeAsignar`) y `asignarAsistenteSocial` (`403`) respetan `asistencia_social:crear`, pero `IncidenteDetalleDrawer` y `puedeCrear` en `AsistenciaSocialClient` mantienen bypass por rol/fail-open. |

