# Informe y Matriz de Casos de Prueba de Frontend (QA): HU-33 — Asignar Patrullas y Recursos Logísticos a Eventos de Prevención Comunal

> **Documento Oficial de Aseguramiento de Calidad (QA) — Frontend Web**  
> **Proyecto:** Sistema de Gestión de Recursos para Atención de Incidentes (SGRAI) — Dirección de Gestión de Riesgos de Desastres, Municipalidad de Valdivia.  
> **Módulo:** Centro de Mando / Gestión de Eventos Preventivos (`sgrai-web` — `/eventos-atp/prevencion/[id]` y `/gestion/centro-incidentes?tab=prevencion`).  
> **Historia de Usuario:** HU-33 — *"Como Encargado Quiero asignar patrullas y recursos logísticos a eventos programados de prevención comunal Para desplegar personal y materiales en puntos críticos para la ejecución de obras preventivas y mitigación antes de la ocurrencia de emergencias."*  
> **Desarrollador Asignado:** zetastormy (Cristóbal Veas)  
> **Auditor Técnico:** Departamento de Aseguramiento de Calidad SGRAI  
> **Servicio Web Auditado:** `sgrai-web` (Next.js 16.3.4 App Router + React 19.2.8 + TypeScript 5 + openapi-fetch + Socket.io Client + Leaflet + Vitest v3.2.7 + Testing Library + CSS Modules).  
> **Rama Git Evaluada:** `feature/h33-asignar-recursos-prevencion`  
> **Commits Clave Evaluados:**  
> * `chore(types): regenerar tipos OpenAPI con endpoints de prevencion HU-33`  
> * `fix(types): alinear cabeceras BearerAuth y payload de misiones con schema OpenAPI`  
> * `feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33)`  
> * `test(prevencion): agregar pruebas unitarias e integracion para HU-33`  
> * `docs(manuals): documentar asignacion preventiva HU-33 y diagrama de secuencia`  
> * `fix(prevencion,mando): unificar asignacion de recursos por mision, humanizar enums y retirar citas de reglas`  
> * `test(prevencion,mando): actualizar pruebas de misiones, creacion/edicion preventiva y relevo tactico`  
>
> **Fecha de Auditoría Inicial QA:** 30 de Noviembre de 2026 12:55.  
> **Fecha de Re-Test:** (Pendiente).  
> **Estado de Certificación:** 🔴 **RECHAZADO EN CODE REVIEW — CAMBIOS SOLICITADOS (7 Defectos Abiertos: 1 Crítico, 3 Altos, 3 Medios)**.

---

## 1. Resumen Ejecutivo de Pruebas Frontend

| Métrica | Resultado | Observaciones |
|---|:---:|---|
| **Total de Ítems Evaluados en Matriz** | **27** | 7 Defectos Reales Abiertos (`BUG-H33-WEB-01` a `07`) + 20 Casos Funcionales/Integración/UI/Seguridad (`CP-H33-WEB-01` a `20`) |
| **Casos Aprobados (Passed)** | **20** | Flujo feliz de asignación, UI institucional, pre-validaciones base, mapa PostGIS, historial de misiones, compilación y tests automatizados |
| **Defectos Abiertos (Failed / Open)** | **7** | 1 Crítico (corrupción de contrato OpenAPI), 3 Altos (bloqueo de vista de lectura, evicción de salas WebSocket, bypass Fail-Closed RBAC) y 3 Medios (validación §3.6 incompleta, clasificación 409 parcial, manual sin capturas/recursos huérfanos) |
| **Casos Bloqueados (Blocked)** | **0** | Entorno de análisis estático, compilación y suite Vitest plenamente operativo; pruebas cURL de contrato contrastadas con `sgrai-api` |
| **Tasa de Aprobación Global (% Pass)** | **74.1%** | 20/27 ítems aprobados; no cumple umbral institucional de 100% para merge a `develop` |
| **Análisis Estático de Código (`npm run lint`)** | 🟢 **0 errores** | ESLint finaliza con código de salida `0` sin errores bloqueantes |
| **Chequeo de Tipos Estáticos (`npx tsc --noEmit`)** | 🟢 **0 errores** | Compilación limpia tras regenerar `.next/types` (`npx next typegen`); existe divergencia de contrato por edición manual en `api-generated.d.ts` (`BUG-H33-WEB-01`) |
| **Compilación de Producción (`npm run build`)** | 🟢 **Exitosa** | Next.js 16.3.4 webpack compila 47 rutas estáticas y ruta dinámica `ƒ /eventos-atp/prevencion/[id]` sin errores |
| **Suite Automatizada Dedicada HU-33 (Vitest)** | 🟢 **78/78 tests pass** | 10 archivos de prueba (`DetalleEventoPrevencionClient`, `BuscadorRecursosSelect`, `prevencionService`, `usePrevencionSocket`, `usePuedeAsignarMision`, `page`, `proxy`, `EventoPrevencionDrawer`, `EventosPrevencionTabla`, `EventosPrevencionView`) |
| **Suite Global del Proyecto (Vitest)** | 🟢 **938/938 tests pass** | 138 archivos de prueba ejecutados sin fallos (se observa advertencia de `act(...)` en `EventosPrevencionView.test.tsx`) |
| **Integridad de Contrato OpenAPI (`GEMINI.md` §4)** | 🔴 **NO CONFORME** | `src/types/api-generated.d.ts` fue editado manualmente alterando `patrullaId` a opcional/nullable en `POST /api/eventos-atp/prevencion/{id}/recursos` (`BUG-H33-WEB-01`) |
| **Integridad RBAC y Tiempo Real (Socket.io)** | 🔴 **NO CONFORME** | Bypass de política Fail-Closed en `usePuedeAsignarMision` (`BUG-H33-WEB-04`) y expulsión de salas compartidas en socket singleton (`BUG-H33-WEB-03`) |
| **Documentación de Usuario (`GEMINI.md` §7)** | 🔴 **INCOMPLETA** | Manual `H33-asignar-recursos-prevencion.md` sin capturas de pantalla (`assets/` vacío) y con sección desactualizada respecto a la UI (`BUG-H33-WEB-07`) |

---

## 2. Registro Técnico de Defectos Detectados en Auditoría

| ID Defecto | Descripción Resumida del Defecto | Severidad | Módulo / Archivo Afectado | Fecha Hallazgo | Estado | Solución / Commit | Fecha Re-Test | Dictamen QA |
|---|---|:---:|---|:---:|:---:|---|:---:|---|
| `BUG-H33-WEB-01` | **Edición manual y corrupción de contrato OpenAPI en `api-generated.d.ts`:** En el commit `fix(prevencion,mando): unificar asignacion de recursos por mision, humanizar enums y retirar citas de reglas`, se modificó manualmente el archivo autogenerado reemplazando `patrullaId: string` por `patrullaId?: string \| null` en `POST /api/eventos-atp/prevencion/{id}/recursos` (línea 6371) y otros endpoints no relacionados (líneas 4882, 5723, 9196, 9334). En `sgrai-api` (`AsignarRecursosPrevencionInputSchema`), `patrullaId` es estrictamente obligatorio (`z.string().uuid()`), rompiendo la validación en tiempo de compilación y contraviniendo `GEMINI.md` §4. | Crítica | `src/types/api-generated.d.ts` (L6371, L4882, L5723, L9196, L9334)<br>`src/types/evento-prevencion.ts` (L47-L48, L112) | 30/11/2026 12:45 | `ABIERTO` | Pendiente (Rechazado en Code Review) | (Pendiente) | 🔴 **BLOQUEANTE:** Regenerar `src/types/api-generated.d.ts` con `npm run generate-api-types` desde el spec oficial de `sgrai-api` sin ediciones manuales. |
| `BUG-H33-WEB-02` | **Bloqueo fatal de la vista de detalle ante fallo o `403 Forbidden` de `getRecursos`:** En `DetalleEventoPrevencionClient.tsx` (`inicializar`, líneas 144–173), se agrupan `obtenerEventoPrevencion(id)`, `patrullasService.listar(...)` y `getRecursos(...)` en un único `Promise.all` sin aislamiento. Dado que `GET /api/recursos` exige `recursos:leer` (y lanza `RecursoServiceError` ante 403/500), cualquier perfil autorizado a leer el evento (`prevencion:eventos:leer` o `misiones:leer`) pero sin `recursos:leer` recibe la pantalla de error fatal *"No se pudo cargar el evento de prevención"*, perdiendo acceso a la ficha, mapa PostGIS e historial. Además dispara consultas de catálogos innecesarias cuando `!puedeAsignar` o el evento ya está cerrado. | Alta | `src/components/prevencion/DetalleEventoPrevencionClient.tsx` (L141-L173) | 30/11/2026 12:46 | `ABIERTO` | Pendiente (Rechazado en Code Review) | (Pendiente) | 🔴 **BLOQUEANTE:** Aislar la carga del evento principal respecto a los catálogos operativos (`Promise.allSettled` o invocación condicional solo si `puedeAsignar` y el evento está activo). |
| `BUG-H33-WEB-03` | **Evicción de salas WebSocket compartidas en socket singleton al desmontar `usePrevencionSocket`:** `getSocket()` devuelve una instancia singleton global. Al navegar a la pestaña "Eventos de Prevención" dentro de `KanbanBoard` (ambos suscriben `usePrevencionSocket`) y luego volver a "Tablero Kanban" o "Mapa Operativo", el cleanup de `usePrevencionSocket` (líneas 165–178) emite `salir` y `leave` para `'encargado'`, `'sala:encargados'` y `'mapa'`, ejecutando `socket.leave(room)` en `sgrai-api` y desconectando al resto del Centro de Mando de todas las actualizaciones en tiempo real (`prevencion:actualizada`, `recurso:actualizado`, `patrulla:actualizada`, `incidente:actualizado`). Adicionalmente, `unirseSalas()` invoca `setConectado(true)` síncronamente dentro de `useEffect` (líneas 72 y 90) cuando el socket ya estaba conectado. | Alta | `src/hooks/usePrevencionSocket.ts` (L71-L91, L165-L178)<br>`src/lib/socket/client.ts` | 30/11/2026 12:47 | `ABIERTO` | Pendiente (Rechazado en Code Review) | (Pendiente) | 🔴 **BLOQUEANTE:** Implementar conteo de referencias por sala en el cliente Socket.io o retirar `emit('salir'/'leave')` de salas globales en cleanup; diferir `setConectado(true)` con `queueMicrotask`. |
| `BUG-H33-WEB-04` | **Bypass de política Fail-Closed en `usePuedeAsignarMision` y `EventosPrevencionView`:** Cuando `AuthProvider` y `SimulatedSessionProvider` coexisten en `src/app/layout.tsx`, `usePuedeAsignarMision()` (líneas 14–23) no retorna `false` cuando `auth` existe con `cargando === false && estaAutenticado === false`, cayendo al bloque `simulated` (donde el usuario por defecto es `Administrador General` con `esAdmin: true` y `misiones:asignar`), retornando `true` sin autenticación real. Asimismo, `EventosPrevencionView.tsx` (líneas 54–57) combina `puedeAsignarHook \|\| hasPermission('misiones:asignar') \|\| esAdmin`, anulando el bloqueo Fail-Closed durante la hidratación de `AuthContext` (`auth.cargando === true`). | Alta | `src/hooks/usePuedeAsignarMision.ts` (L10-L26)<br>`src/components/mando/prevencion/EventosPrevencionView.tsx` (L54-L57) | 30/11/2026 12:48 | `ABIERTO` | Pendiente (Rechazado en Code Review) | (Pendiente) | 🔴 **BLOQUEANTE:** Hacer Fail-Closed explícito en `usePuedeAsignarMision` cuando `auth` existe y `!auth.estaAutenticado`, y eliminar el fallback redundante de `EventosPrevencionView`. |
| `BUG-H33-WEB-05` | **Validación §3.6 incompleta en cliente para activos individuales con `cantidadEnUso >= 1` y recursos no individuales en `EN_MANTENCION` / `NO_DISPONIBLE`:** En `BuscadorRecursosSelect.tsx` (`esRecursoDeshabilitado`, L22-L37) y `DetalleEventoPrevencionClient.tsx` (`calcularValidacionFormulario`, L302-L324), los activos individuales solo verifican `estado` sin validar `cantidadEnUso >= 1` ni `stock <= 0` (aunque `sgrai-api` rechaza ambos con 409), y los recursos a granel no bloquean ni muestran alerta ante estados `EN_MANTENCION` o `NO_DISPONIBLE` (pese a que `sgrai-api` los rechaza con 409). | Media | `src/components/common/BuscadorRecursosSelect.tsx` (L22-L37, L224-L239)<br>`src/components/prevencion/DetalleEventoPrevencionClient.tsx` (L302-L324) | 30/11/2026 12:49 | `ABIERTO` | Pendiente (Rechazado en Code Review) | (Pendiente) | 🟠 **REQUIERE CORRECCIÓN:** Homologar `esRecursoDeshabilitado` y `calcularValidacionFormulario` con las validaciones exactas de §3.6 en `sgrai-api`. |
| `BUG-H33-WEB-06` | **Clasificación incompleta de conflicto HTTP 409 ante evento desactivado y pérdida del mensaje detallado del servidor:** `sgrai-api` responde HTTP 409 con *"...porque se encuentra desactivado del sistema"* si `evento.activo === false`, pero `prevencionService.ts` (L727-L733) solo evalúa `completad`, `cancelad`, `inactivo` y `cerrad`, omitiendo `desactivad` y clasificándolo como `OTRO` (evitando el refresco automático del detalle). Además, `DetalleEventoPrevencionClient.tsx` (L370-L388) sobrescribe `err.message` del backend con textos genéricos, ocultando qué recurso específico provocó el conflicto y su stock remanente real en despachos multi-insumo. | Media | `src/services/prevencionService.ts` (L723-L755)<br>`src/components/prevencion/DetalleEventoPrevencionClient.tsx` (L369-L393) | 30/11/2026 12:50 | `ABIERTO` | Pendiente (Rechazado en Code Review) | (Pendiente) | 🟠 **REQUIERE CORRECCIÓN:** Incluir `desactivad` en la detección de `EVENTO_CERRADO` y preservar `err.message` en el `InlineNotice` de conflicto. |
| `BUG-H33-WEB-07` | **Manual de usuario HU-33 sin capturas de pantalla, sección desactualizada y ocultamiento de recursos previos sin `misionId`:** `docs/manuals/assets/H33-asignar-recursos-prevencion/` solo contiene `.gitkeep` (0 imágenes) y `H33-asignar-recursos-prevencion.md` no incluye capturas de pantalla, incumpliendo `GEMINI.md` §7. Asimismo, la Sección 3 (L47) documenta una *"Dotación Logística Inicial / Previa"* eliminada de `DetalleEventoPrevencionClient.tsx` (commit `6dc8e93`), dejando invisibles en la interfaz cualquier registro en `evento_prevencion_recurso` con `misionId = null`. | Media | `docs/manuals/H33-asignar-recursos-prevencion.md` (L47)<br>`docs/manuals/assets/H33-asignar-recursos-prevencion/`<br>`src/components/prevencion/DetalleEventoPrevencionClient.tsx` (L801-L873) | 30/11/2026 12:52 | `ABIERTO` | Pendiente (Rechazado en Code Review) | (Pendiente) | 🟠 **REQUIERE CORRECCIÓN:** Agregar capturas reales del flujo, alinear el manual con la interfaz y renderizar respaldo para recursos heredados con `misionId = null`. |

---

## 3. Matriz Consolidada de Casos de Prueba (13 Columnas Institucionales)

| ID Caso | Título del Caso de Prueba | Tipo de Prueba | Nivel | Prioridad | Precondición | Datos de Prueba (Payload / Headers / Query) | Resultado Esperado | Resultado Obtenido | Estado | Fecha / Hora Ejecución | Fecha / Hora Re-Test | Solución / Commit |
|---|---|---|---|---|---|---|---|---|:---:|:---:|:---:|---|
| `BUG-H33-WEB-01` | Integridad de contrato OpenAPI autogenerado en `api-generated.d.ts` (`patrullaId` obligatorio en POST recursos) | Contrato API / Tipado | CI / Schema | Crítica | Archivo `src/types/api-generated.d.ts` sincronizado con OpenAPI oficial de `sgrai-api` | `grep -n "patrullaId?: string \| null;" src/types/api-generated.d.ts` y contraste con `AsignarRecursosPrevencionInputSchema` | `patrullaId: string` obligatorio en `/api/eventos-atp/prevencion/{id}/recursos`, sin ediciones manuales en el archivo generado | Línea 6371 alterada manualmente a `patrullaId?: string \| null;` (y líneas 4882, 5723, 9196, 9334); permite payloads sin `patrullaId` que fallan con HTTP 400 | **ABIERTO** | 30/11/2026 12:45 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H33-WEB-02` | Acceso en modo lectura a ficha de prevención sin permiso `recursos:leer` o ante fallo de `/api/recursos` | Robustez / RBAC | UI / Integración | Alta | Usuario autenticado con permiso `prevencion:eventos:leer` o `misiones:leer`, sin `recursos:leer` | Navegar a `/eventos-atp/prevencion/{id}`; `GET /api/eventos-atp/prevencion/{id}` retorna 200 y `GET /api/recursos` retorna 403 | Ficha de prevención, mapa PostGIS e historial se renderizan normalmente; panel de asignación muestra aviso RBAC sin error fatal | `Promise.all` en `inicializar()` rechaza por `RecursoServiceError` (403) y sustituye toda la pantalla por "No se pudo cargar el evento de prevención" | **ABIERTO** | 30/11/2026 12:46 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H33-WEB-03` | Preservación de salas WebSocket globales (`encargado`, `sala:encargados`, `mapa`) al desmontar `usePrevencionSocket` | Tiempo Real / Socket | Hook / Integración | Alta | `KanbanBoard` montado en Centro de Mando compartiendo socket singleton `getSocket()` | Abrir pestaña `?tab=prevencion` (`EventosPrevencionView`) y volver a pestaña `Tablero Kanban` o `Mapa Operativo` | Listeners del componente desmontado se remueven con `socket.off` sin expulsar al socket singleton de salas globales activas | Cleanup emite `salir`/`leave` para `encargado`, `sala:encargados` y `mapa`, invocando `socket.leave(room)` en servidor y silenciando eventos en vivo del Centro de Mando | **ABIERTO** | 30/11/2026 12:47 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H33-WEB-04` | Cumplimiento estricto de política Fail-Closed en `usePuedeAsignarMision` y `EventosPrevencionView` | Seguridad / RBAC | Hook / UI | Alta | `AuthProvider` y `SimulatedSessionProvider` montados en `src/app/layout.tsx` | Escenario A: `AuthContext` presente con `cargando: false`, `estaAutenticado: false`; Escenario B: `AuthContext` con `cargando: true` en `EventosPrevencionView` | Ambos escenarios retornan `false` y ocultan botones/formulario de asignación táctica (`misiones:asignar`) | En A cae a `SimulatedSessionContext` (Admin fallback) retornando `true`; en B `EventosPrevencionView` hace OR con `hasPermission \|\| esAdmin` anulando Fail-Closed | **ABIERTO** | 30/11/2026 12:48 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H33-WEB-05` | Validación completa §3.6 en `BuscadorRecursosSelect` y formulario para activos ocupados y granel en mantención | Regla de Negocio §3.6 | UI / Validación | Media | Inventario contiene activo individual con `estado: DISPONIBLE` y `cantidadEnUso: 1`, y recurso granel con `estado: EN_MANTENCION` | Selección de ambos recursos en `BuscadorRecursosSelect` y validación en `calcularValidacionFormulario` | Ambos ítems aparecen inhabilitados en el desplegable y bloqueados antes de enviar al servidor | Ambos ítems permanecen seleccionables y muestran disponibilidad errónea hasta ser rechazados con HTTP 409 por `sgrai-api` | **ABIERTO** | 30/11/2026 12:49 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H33-WEB-06` | Clasificación de conflicto HTTP 409 para evento desactivado y despliegue del detalle de stock/recurso del backend | Manejo de Errores | DAL / UI | Media | Evento con `activo: false` o despacho multi-recurso con quiebre de stock concurrente | Respuesta HTTP 409: `"...porque se encuentra desactivado del sistema."` y `"Stock insuficiente para el recurso 'Sacos de Arena 25kg'. Solicitado: 50, Disponible: 12."` | Clasifica evento desactivado como `EVENTO_CERRADO` recargando el detalle; banner muestra el mensaje específico con nombre de recurso y stock disponible | `prevencionService` clasifica "desactivado" como `OTRO` sin recargar el evento; el banner en UI sobrescribe `err.message` con texto genérico fijo | **ABIERTO** | 30/11/2026 12:50 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H33-WEB-07` | Conformidad de manual de usuario HU-33 con capturas de pantalla (`GEMINI.md` §7) y visibilidad de recursos sin `misionId` | Estándares / Doc / UI | Repositorio / UI | Media | Manual `H33-asignar-recursos-prevencion.md` entregado en rama y evento con `recursosAsignados` donde `misionId = null` | Inspección de `docs/manuals/assets/H33-asignar-recursos-prevencion/` y renderizado de `DetalleEventoPrevencionClient` con `misionId: null` | Manual contiene capturas en `assets/`, texto alineado con UI, y recursos con `misionId = null` se exhiben en el historial | Carpeta `assets/` solo contiene `.gitkeep` (0 capturas), Sección 3 describe bloque eliminado y recursos con `misionId = null` quedan invisibles en UI | **ABIERTO** | 30/11/2026 12:52 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `CP-H33-WEB-01` | Renderizado de vista de detalle del evento preventivo, punto crítico PostGIS, mapa `readOnly` e historial (CA-1) | Funcional / UI | UI / Integración | Crítica | Evento `PREV-2026-0001` en estado `PLANIFICADA` con punto crítico `PC-VAL-001` | Navegar a `/eventos-atp/prevencion/prev-1234` con usuario Encargado | Despliega código, prioridad, estado, punto crítico, metadatos WGS84, mapa Leaflet `readOnly`, sección de asignación e historial | Ficha consolidada renderizada completamente con todos los bloques y controles operativos | **APROBADO** | 30/11/2026 12:53 | - | feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33) |
| `CP-H33-WEB-02` | Visualización de evento preventivo con coordenadas libres sin incidente ni punto crítico previo (Regla §3.4) | Regla de Negocio §3.4 | UI / Integración | Alta | Evento preventivo creado con `puntoCritico: null` y sin incidente asociado | `GET /api/eventos-atp/prevencion/{id}` retorna `puntoCritico: null` | Muestra bloque informativo "Evento con coordenadas libres" y permite asignar patrulla y recursos sin exigir incidente | Aviso institucional desplegado correctamente y formulario de asignación completamente habilitado | **APROBADO** | 30/11/2026 12:53 | - | feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33) |
| `CP-H33-WEB-03` | Filtrado exclusivo y deduplicado de patrullas verificadoras en estado `DISPONIBLE` (CA-2) | Regla de Negocio | UI / Select | Crítica | Catálogo contiene patrullas en estados `DISPONIBLE` y `EN_PREVENCION` | `patrullasService.listar({ estado: 'DISPONIBLE', limit: 100 })` con respuesta mixta | Selector lista únicamente patrullas en estado `DISPONIBLE` sin duplicados; excluye patrullas ocupadas | `Patrulla Centro-Sur (DISPONIBLE)` listada y `Patrulla Costa-1 (EN_PREVENCION)` excluida del `<Select>` | **APROBADO** | 30/11/2026 12:53 | - | feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33) |
| `CP-H33-WEB-04` | Asignación exitosa de patrulla e insumos con transición a `EN_PREVENCION` y creación de misión `PREVENCION` (CA-2, CA-5) | Flujo Funcional E2E | UI / DAL | Crítica | Evento `PLANIFICADA`, patrulla `DISPONIBLE` y stock suficiente (`40` sacos) | `POST /api/eventos-atp/prevencion/prev-1234/recursos` `{ patrullaId: "pat-disponible-1", recursos: [{ recursoId: "rec-sacos", cantidad: 10 }] }` | HTTP 200; toast verde con código `MIS-2026-0099` y transición a `En prevención`; limpia formulario y recarga ficha, patrullas e inventario | Invocación exacta a `asignarRecursosPrevencion`, toast de éxito mostrado, formulario reiniciado y 3 consultas refrescadas | **APROBADO** | 30/11/2026 12:53 | - | feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33) |
| `CP-H33-WEB-05` | Búsqueda reactiva en `BuscadorRecursosSelect` y selección de insumos a granel con cálculo de stock visible (CA-3) | Funcional / UX | UI / Componente | Alta | Inventario con "Sacos de Arena 25kg" (`cantidadInventario: 50`, `cantidadEnUso: 10`) | Escribir `"Sacos"` en `BuscadorRecursosSelect` y seleccionar el ítem | Filtra en vivo por nombre/estado, muestra badge `"40 disponibles"` y habilita input numérico con `min=1` | Filtrado instantáneo, badge `"40 disponibles"` visible e input de cantidad habilitado | **APROBADO** | 30/11/2026 12:53 | - | feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33) |
| `CP-H33-WEB-06` | Bloqueo de cantidad fija en `1` unidad para activos individuales serializados (CA-4 / Regla §3.6) | Regla de Negocio §3.6 | UI / Form | Crítica | Inventario incluye `"Motobomba de Achique 3\""` con `esIndividual: true`, `estado: DISPONIBLE` | Seleccionar activo individual en `BuscadorRecursosSelect` | Muestra badge `"1 Activo"`, fija cantidad en `1` y deshabilita el campo numérico (`disabled`) | Input `spinbutton` fijado en valor `1`, deshabilitado y etiqueta `"1 Activo"` desplegada | **APROBADO** | 30/11/2026 12:53 | - | feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33) |
| `CP-H33-WEB-07` | Inhabilitación de activos individuales en estado `EN_MANTENCION`, `ASIGNADO` o `NO_DISPONIBLE` (CA-4 / Regla §3.6) | Regla de Negocio §3.6 | UI / Componente | Crítica | Inventario incluye `"Generador Diésel Taller"` con `esIndividual: true`, `estado: EN_MANTENCION` | Abrir desplegable de `BuscadorRecursosSelect` e intentar hacer clic en el activo en mantención | Opción marcada como deshabilitada con etiqueta roja `"En Mantención"`; clic no invoca `onChange` | Opción bloqueada visual y funcionalmente; `onChange` no es disparado | **APROBADO** | 30/11/2026 12:53 | - | feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33) |
| `CP-H33-WEB-08` | Validación cliente de sobre-stock en insumos a granel (`cantidad > cantidadInventario - cantidadEnUso`) (CA-4) | Validación / Negocio | UI / Form | Alta | Insumo a granel con stock efectivo de `40` unidades | Ingresar `55` en el campo de cantidad | Muestra error `"Supera el stock disponible en bodega (máx. 40)"` y deshabilita botón de confirmación | Mensaje de exceso de stock visible y botón `"Confirmar y Despachar Misión Preventiva"` deshabilitado | **APROBADO** | 30/11/2026 12:53 | - | feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33) |
| `CP-H33-WEB-09` | Gestión dinámica de grilla de insumos: agregar fila, eliminar fila y bloqueo de recursos duplicados (CA-3) | Funcional / UX | UI / Form | Media | Formulario con fila inicial de insumo | Clic en `"Agregar Otro Insumo"`, seleccionar `"Sacos de Arena 25kg"` en ambas filas y luego eliminar fila 2 | Bloquea envío con alerta `"No puedes agregar el mismo insumo más de una vez en el despacho"`; eliminar fila restablece validez | Validación anti-duplicados activa y eliminación de fila restaura tabla a 1 fila válida | **APROBADO** | 30/11/2026 12:53 | - | feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33) |
| `CP-H33-WEB-10` | Captura y despliegue de conflictos concurrentes `409 Conflict` (`STOCK_INSUFICIENTE`, `PATRULLA_OCUPADA`, `ACTIVO_NO_DISPONIBLE`, `EVENTO_CERRADO`) (CA-4) | Concurrencia / DAL | Service / UI | Crítica | Respuesta API `409 Conflict` simulada en `prevencionService` y `DetalleEventoPrevencionClient` | Mensajes 409 de stock, patrulla ocupada, activo en mantención y evento `COMPLETADA` | `prevencionService` tipa `tipoConflicto`, UI despliega `InlineNotice` de error y refresca catálogos operativos | Los 4 códigos de conflicto mapeados en `PrevencionServiceError`, banners mostrados y catálogos refrescados | **APROBADO** | 30/11/2026 12:53 | - | feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33) |
| `CP-H33-WEB-11` | Escucha y filtrado por `eventoId` de eventos WebSocket `prevencion:actualizada`, `recurso:actualizado` y `patrulla:actualizada` (CA-6) | Tiempo Real / Socket | Hook / UI | Alta | Vista `/eventos-atp/prevencion/prev-1234` montada con `usePrevencionSocket` | Emitir `prevencion:actualizada` (otro ID y luego `prev-1234`), `recurso:actualizado` y `patrulla:actualizada` | Ignora eventos de otros IDs; recarga ficha y catálogos al recibir eventos del ID objetivo (con debounce 300ms en recursos) | Eventos de otro ID filtrados; eventos coincidentes refrescan detalle, patrullas e inventario en vivo | **APROBADO** | 30/11/2026 12:53 | - | feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33) |
| `CP-H33-WEB-12` | Restricción RBAC en UI: ocultamiento del formulario de asignación sin permiso `misiones:asignar` (CA-7) | Seguridad / RBAC | UI / Permisos | Crítica | Usuario autenticado con permiso de lectura pero `usePuedeAsignarMision() === false` | Renderizado de `DetalleEventoPrevencionClient` con `mockPuedeAsignar = false` | Oculta el formulario de despacho y muestra aviso institucional exigiendo permiso `misiones:asignar` | Botón de despacho ausente del DOM y `InlineNotice` de advertencia RBAC desplegado | **APROBADO** | 30/11/2026 12:53 | - | feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33) |
| `CP-H33-WEB-13` | Manejo de respuesta `403 Forbidden` en DAL y UI ante revocación concurrente de `misiones:asignar` (CA-7) | Seguridad / DAL | Service / UI | Crítica | Submit hacia `POST /api/eventos-atp/prevencion/{id}/recursos` rechazado con HTTP 403 | `apiClient.POST` retorna `{ response: { status: 403 } }` | `PrevencionServiceError` con `statusCode: 403` y mensaje explícito de permiso `misiones:asignar` en UI y toast | Error 403 capturado y desplegado claramente al operador sin cerrar ni corromper la vista | **APROBADO** | 30/11/2026 12:53 | - | feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33) |
| `CP-H33-WEB-14` | Bloqueo del formulario de asignación cuando el evento preventivo está `COMPLETADA` o `CANCELADA` | Regla de Negocio | UI / Estado | Alta | Evento en estado final `COMPLETADA` o `CANCELADA` | `GET /api/eventos-atp/prevencion/{id}` retorna `estado: 'COMPLETADA'` | Oculta formulario y muestra aviso informativo indicando que no es posible asignar a una operación cerrada | Formulario bloqueado y `InlineNotice` informativo con estado humanizado ("Completada") visible | **APROBADO** | 30/11/2026 12:53 | - | fix(prevencion,mando): unificar asignacion de recursos por mision, humanizar enums y retirar citas de reglas |
| `CP-H33-WEB-15` | Protección perimetral en `src/proxy.ts` e interceptor `apiClient` para rutas `/eventos-atp/*` | Seguridad / Routing | Middleware / DAL | Alta | Acceso a `/eventos-atp/prevencion/{id}` sin cookie o con rol de terreno (`PATRULLA_VERIFICADORA`) | `src/__tests__/proxy.test.ts` (6 pruebas) y revisión de `RUTAS_PROTEGIDAS` en `src/lib/api/client.ts` | Sin token redirige a `/login?returnUrl=...`; rol de terreno redirige a `/terreno`; 401 dispara `handleUnauthorizedSession` | Las 6 pruebas de `proxy.test.ts` aprobadas y `/eventos-atp` incluido en `RUTAS_PROTEGIDAS` | **APROBADO** | 30/11/2026 12:53 | - | feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33) |
| `CP-H33-WEB-16` | Puntos de acceso integrados desde Tabla de Prevención, Drawer Lateral y Mapa Operativo hacia `/eventos-atp/prevencion/[id]` | Integración / Navegación | UI / Mando | Media | Encargado en `/gestion/centro-incidentes?tab=prevencion` y en Mapa Operativo | `EventosPrevencionTabla.test.tsx` (6), `EventoPrevencionDrawer.test.tsx` (8), `MapaOperativoMandoInner.tsx` | Botón "Asignar" en tabla, CTA "Asignar Patrulla y Recursos" en Drawer y enlace en popup de mapa apuntan a `/eventos-atp/prevencion/{id}` | Los 3 puntos de entrada enlazados correctamente y deshabilitados para eventos cerrados en tabla/drawer | **APROBADO** | 30/11/2026 12:53 | - | feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33) |
| `CP-H33-WEB-17` | Manejo de errores HTTP `400 Bad Request` (validación por campo), `401 Unauthorized` y `404 Not Found` en DAL | Robustez / DAL | Service | Alta | Invocaciones a `obtenerEventoPrevencion` y `asignarRecursosPrevencion` con errores 400/401/404 | `src/services/__tests__/prevencionService.test.ts` (21 pruebas) | Mapeo correcto de `fieldErrors` en 400, mensaje de sesión expirada en 401 y recurso/evento inexistente en 404 | 21/21 pruebas de `prevencionService.test.ts` aprobadas | **APROBADO** | 30/11/2026 12:53 | - | test(prevencion): agregar pruebas unitarias e integracion para HU-33 |
| `CP-H33-WEB-18` | Humanización de enums operativos y estados de misión/patrulla en historial (`EN_PREVENCION` → `En prevención`, `PREVENCION` → `Prevención`) | UX / Presentación | UI / Utils | Media | Historial con misión `tipoMision: 'PREVENCION'` y patrulla `estado: 'EN_PREVENCION'` | `DetalleEventoPrevencionClient.tsx` y `src/lib/utils/estadoUtils.ts` | Etiquetas legibles en español sin códigos técnicos crudos con guiones bajos | Badges y textos renderizan `"Prevención"`, `"Despachada"` y `"Patrulla Verificadora Alfa (En prevención)"` | **APROBADO** | 30/11/2026 12:53 | - | fix(prevencion,mando): unificar asignacion de recursos por mision, humanizar enums y retirar citas de reglas |
| `CP-H33-WEB-19` | Verificación de análisis estático (`npm run lint`), compilación TypeScript (`npx tsc --noEmit`) y build Next.js (`npm run build`) | Calidad / CI | Build / CI | Crítica | Rama `feature/h33-asignar-recursos-prevencion` con dependencias instaladas | `npm run lint`, `npx next typegen && npx tsc --noEmit`, `npm run build` | 0 errores en ESLint, 0 errores en TypeScript y build de producción limpio con ruta `/eventos-atp/prevencion/[id]` | Los 3 comandos finalizan con código de salida `0` (47 rutas estáticas + ruta dinámica de prevención) | **APROBADO** | 30/11/2026 12:58 | - | feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33) |
| `CP-H33-WEB-20` | Ejecución integral de suites Vitest dedicadas a HU-33 y regresión global del proyecto + diagrama de secuencia | Regresión / Calidad | Unit / Integración | Crítica | Suite de pruebas Vitest v3.2.7 del repositorio `sgrai-web` | `npm test` (global) y revisión de `docs/diagrams/src/H33-secuencia.puml` | 100% de pruebas automatizadas aprobadas sin regresiones y diagrama de secuencia PlantUML documentado | 138/138 archivos de prueba (938/938 tests) aprobados; 10/10 suites dedicadas (78/78 tests) aprobadas; diagrama `H33-secuencia.puml` presente | **APROBADO** | 30/11/2026 12:53 | - | test(prevencion,mando): actualizar pruebas de misiones, creacion/edicion preventiva y relevo tactico |

---

## 4. Bloque TSV para Google Sheets

```tsv
ID Caso	Título del Caso de Prueba	Tipo de Prueba	Nivel	Prioridad	Precondición	Datos de Prueba (Payload / Headers / Query)	Resultado Esperado	Resultado Obtenido	Estado	Fecha / Hora Ejecución	Fecha / Hora Re-Test	Solución / Commit
BUG-H33-WEB-01	Integridad de contrato OpenAPI autogenerado en api-generated.d.ts (patrullaId obligatorio en POST recursos)	Contrato API / Tipado	CI / Schema	Crítica	Archivo src/types/api-generated.d.ts sincronizado con OpenAPI oficial de sgrai-api	grep -n "patrullaId?: string | null;" src/types/api-generated.d.ts y contraste con AsignarRecursosPrevencionInputSchema	patrullaId: string obligatorio en /api/eventos-atp/prevencion/{id}/recursos, sin ediciones manuales en el archivo generado	Línea 6371 alterada manualmente a patrullaId?: string | null; (y líneas 4882, 5723, 9196, 9334); permite payloads sin patrullaId que fallan con HTTP 400	ABIERTO	30/11/2026 12:45	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H33-WEB-02	Acceso en modo lectura a ficha de prevención sin permiso recursos:leer o ante fallo de /api/recursos	Robustez / RBAC	UI / Integración	Alta	Usuario autenticado con permiso prevencion:eventos:leer o misiones:leer, sin recursos:leer	Navegar a /eventos-atp/prevencion/{id}; GET /api/eventos-atp/prevencion/{id} retorna 200 y GET /api/recursos retorna 403	Ficha de prevención, mapa PostGIS e historial se renderizan normalmente; panel de asignación muestra aviso RBAC sin error fatal	Promise.all en inicializar() rechaza por RecursoServiceError (403) y sustituye toda la pantalla por "No se pudo cargar el evento de prevención"	ABIERTO	30/11/2026 12:46	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H33-WEB-03	Preservación de salas WebSocket globales (encargado, sala:encargados, mapa) al desmontar usePrevencionSocket	Tiempo Real / Socket	Hook / Integración	Alta	KanbanBoard montado en Centro de Mando compartiendo socket singleton getSocket()	Abrir pestaña ?tab=prevencion (EventosPrevencionView) y volver a pestaña Tablero Kanban o Mapa Operativo	Listeners del componente desmontado se remueven con socket.off sin expulsar al socket singleton de salas globales activas	Cleanup emite salir/leave para encargado, sala:encargados y mapa, invocando socket.leave(room) en servidor y silenciando eventos en vivo del Centro de Mando	ABIERTO	30/11/2026 12:47	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H33-WEB-04	Cumplimiento estricto de política Fail-Closed en usePuedeAsignarMision y EventosPrevencionView	Seguridad / RBAC	Hook / UI	Alta	AuthProvider y SimulatedSessionProvider montados en src/app/layout.tsx	Escenario A: AuthContext presente con cargando: false, estaAutenticado: false; Escenario B: AuthContext con cargando: true en EventosPrevencionView	Ambos escenarios retornan false y ocultan botones/formulario de asignación táctica (misiones:asignar)	En A cae a SimulatedSessionContext (Admin fallback) retornando true; en B EventosPrevencionView hace OR con hasPermission || esAdmin anulando Fail-Closed	ABIERTO	30/11/2026 12:48	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H33-WEB-05	Validación completa §3.6 en BuscadorRecursosSelect y formulario para activos ocupados y granel en mantención	Regla de Negocio §3.6	UI / Validación	Media	Inventario contiene activo individual con estado: DISPONIBLE y cantidadEnUso: 1, y recurso granel con estado: EN_MANTENCION	Selección de ambos recursos en BuscadorRecursosSelect y validación en calcularValidacionFormulario	Ambos ítems aparecen inhabilitados en el desplegable y bloqueados antes de enviar al servidor	Ambos ítems permanecen seleccionables y muestran disponibilidad errónea hasta ser rechazados con HTTP 409 por sgrai-api	ABIERTO	30/11/2026 12:49	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H33-WEB-06	Clasificación de conflicto HTTP 409 para evento desactivado y despliegue del detalle de stock/recurso del backend	Manejo de Errores	DAL / UI	Media	Evento con activo: false o despacho multi-recurso con quiebre de stock concurrente	Respuesta HTTP 409: "...porque se encuentra desactivado del sistema." y "Stock insuficiente para el recurso 'Sacos de Arena 25kg'. Solicitado: 50, Disponible: 12."	Clasifica evento desactivado como EVENTO_CERRADO recargando el detalle; banner muestra el mensaje específico con nombre de recurso y stock disponible	prevencionService clasifica "desactivado" como OTRO sin recargar el evento; el banner en UI sobrescribe err.message con texto genérico fijo	ABIERTO	30/11/2026 12:50	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H33-WEB-07	Conformidad de manual de usuario HU-33 con capturas de pantalla (GEMINI.md §7) y visibilidad de recursos sin misionId	Estándares / Doc / UI	Repositorio / UI	Media	Manual H33-asignar-recursos-prevencion.md entregado en rama y evento con recursosAsignados donde misionId = null	Inspección de docs/manuals/assets/H33-asignar-recursos-prevencion/ y renderizado de DetalleEventoPrevencionClient con misionId: null	Manual contiene capturas en assets/, texto alineado con UI, y recursos con misionId = null se exhiben en el historial	Carpeta assets/ solo contiene .gitkeep (0 capturas), Sección 3 describe bloque eliminado y recursos con misionId = null quedan invisibles en UI	ABIERTO	30/11/2026 12:52	(Pendiente)	Pendiente (Rechazado en Code Review)
CP-H33-WEB-01	Renderizado de vista de detalle del evento preventivo, punto crítico PostGIS, mapa readOnly e historial (CA-1)	Funcional / UI	UI / Integración	Crítica	Evento PREV-2026-0001 en estado PLANIFICADA con punto crítico PC-VAL-001	Navegar a /eventos-atp/prevencion/prev-1234 con usuario Encargado	Despliega código, prioridad, estado, punto crítico, metadatos WGS84, mapa Leaflet readOnly, sección de asignación e historial	Ficha consolidada renderizada completamente con todos los bloques y controles operativos	APROBADO	30/11/2026 12:53	-	feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33)
CP-H33-WEB-02	Visualización de evento preventivo con coordenadas libres sin incidente ni punto crítico previo (Regla §3.4)	Regla de Negocio §3.4	UI / Integración	Alta	Evento preventivo creado con puntoCritico: null y sin incidente asociado	GET /api/eventos-atp/prevencion/{id} retorna puntoCritico: null	Muestra bloque informativo "Evento con coordenadas libres" y permite asignar patrulla y recursos sin exigir incidente	Aviso institucional desplegado correctamente y formulario de asignación completamente habilitado	APROBADO	30/11/2026 12:53	-	feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33)
CP-H33-WEB-03	Filtrado exclusivo y deduplicado de patrullas verificadoras en estado DISPONIBLE (CA-2)	Regla de Negocio	UI / Select	Crítica	Catálogo contiene patrullas en estados DISPONIBLE y EN_PREVENCION	patrullasService.listar({ estado: 'DISPONIBLE', limit: 100 }) con respuesta mixta	Selector lista únicamente patrullas en estado DISPONIBLE sin duplicados; excluye patrullas ocupadas	Patrulla Centro-Sur (DISPONIBLE) listada y Patrulla Costa-1 (EN_PREVENCION) excluida del Select	APROBADO	30/11/2026 12:53	-	feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33)
CP-H33-WEB-04	Asignación exitosa de patrulla e insumos con transición a EN_PREVENCION y creación de misión PREVENCION (CA-2, CA-5)	Flujo Funcional E2E	UI / DAL	Crítica	Evento PLANIFICADA, patrulla DISPONIBLE y stock suficiente (40 sacos)	POST /api/eventos-atp/prevencion/prev-1234/recursos { patrullaId: "pat-disponible-1", recursos: [{ recursoId: "rec-sacos", cantidad: 10 }] }	HTTP 200; toast verde con código MIS-2026-0099 y transición a En prevención; limpia formulario y recarga ficha, patrullas e inventario	Invocación exacta a asignarRecursosPrevencion, toast de éxito mostrado, formulario reiniciado y 3 consultas refrescadas	APROBADO	30/11/2026 12:53	-	feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33)
CP-H33-WEB-05	Búsqueda reactiva en BuscadorRecursosSelect y selección de insumos a granel con cálculo de stock visible (CA-3)	Funcional / UX	UI / Componente	Alta	Inventario con "Sacos de Arena 25kg" (cantidadInventario: 50, cantidadEnUso: 10)	Escribir "Sacos" en BuscadorRecursosSelect y seleccionar el ítem	Filtra en vivo por nombre/estado, muestra badge "40 disponibles" y habilita input numérico con min=1	Filtrado instantáneo, badge "40 disponibles" visible e input de cantidad habilitado	APROBADO	30/11/2026 12:53	-	feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33)
CP-H33-WEB-06	Bloqueo de cantidad fija en 1 unidad para activos individuales serializados (CA-4 / Regla §3.6)	Regla de Negocio §3.6	UI / Form	Crítica	Inventario incluye "Motobomba de Achique 3" con esIndividual: true, estado: DISPONIBLE	Seleccionar activo individual en BuscadorRecursosSelect	Muestra badge "1 Activo", fija cantidad en 1 y deshabilita el campo numérico (disabled)	Input spinbutton fijado en valor 1, deshabilitado y etiqueta "1 Activo" desplegada	APROBADO	30/11/2026 12:53	-	feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33)
CP-H33-WEB-07	Inhabilitación de activos individuales en estado EN_MANTENCION, ASIGNADO o NO_DISPONIBLE (CA-4 / Regla §3.6)	Regla de Negocio §3.6	UI / Componente	Crítica	Inventario incluye "Generador Diésel Taller" con esIndividual: true, estado: EN_MANTENCION	Abrir desplegable de BuscadorRecursosSelect e intentar hacer clic en el activo en mantención	Opción marcada como deshabilitada con etiqueta roja "En Mantención"; clic no invoca onChange	Opción bloqueada visual y funcionalmente; onChange no es disparado	APROBADO	30/11/2026 12:53	-	feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33)
CP-H33-WEB-08	Validación cliente de sobre-stock en insumos a granel (cantidad > cantidadInventario - cantidadEnUso) (CA-4)	Validación / Negocio	UI / Form	Alta	Insumo a granel con stock efectivo de 40 unidades	Ingresar 55 en el campo de cantidad	Muestra error "Supera el stock disponible en bodega (máx. 40)" y deshabilita botón de confirmación	Mensaje de exceso de stock visible y botón "Confirmar y Despachar Misión Preventiva" deshabilitado	APROBADO	30/11/2026 12:53	-	feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33)
CP-H33-WEB-09	Gestión dinámica de grilla de insumos: agregar fila, eliminar fila y bloqueo de recursos duplicados (CA-3)	Funcional / UX	UI / Form	Media	Formulario con fila inicial de insumo	Clic en "Agregar Otro Insumo", seleccionar "Sacos de Arena 25kg" en ambas filas y luego eliminar fila 2	Bloquea envío con alerta "No puedes agregar el mismo insumo más de una vez en el despacho"; eliminar fila restablece validez	Validación anti-duplicados activa y eliminación de fila restaura tabla a 1 fila válida	APROBADO	30/11/2026 12:53	-	feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33)
CP-H33-WEB-10	Captura y despliegue de conflictos concurrentes 409 Conflict (STOCK_INSUFICIENTE, PATRULLA_OCUPADA, ACTIVO_NO_DISPONIBLE, EVENTO_CERRADO) (CA-4)	Concurrencia / DAL	Service / UI	Crítica	Respuesta API 409 Conflict simulada en prevencionService y DetalleEventoPrevencionClient	Mensajes 409 de stock, patrulla ocupada, activo en mantención y evento COMPLETADA	prevencionService tipa tipoConflicto, UI despliega InlineNotice de error y refresca catálogos operativos	Los 4 códigos de conflicto mapeados en PrevencionServiceError, banners mostrados y catálogos refrescados	APROBADO	30/11/2026 12:53	-	feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33)
CP-H33-WEB-11	Escucha y filtrado por eventoId de eventos WebSocket prevencion:actualizada, recurso:actualizado y patrulla:actualizada (CA-6)	Tiempo Real / Socket	Hook / UI	Alta	Vista /eventos-atp/prevencion/prev-1234 montada con usePrevencionSocket	Emitir prevencion:actualizada (otro ID y luego prev-1234), recurso:actualizado y patrulla:actualizada	Ignora eventos de otros IDs; recarga ficha y catálogos al recibir eventos del ID objetivo (con debounce 300ms en recursos)	Eventos de otro ID filtrados; eventos coincidentes refrescan detalle, patrullas e inventario en vivo	APROBADO	30/11/2026 12:53	-	feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33)
CP-H33-WEB-12	Restricción RBAC en UI: ocultamiento del formulario de asignación sin permiso misiones:asignar (CA-7)	Seguridad / RBAC	UI / Permisos	Crítica	Usuario autenticado con permiso de lectura pero usePuedeAsignarMision() === false	Renderizado de DetalleEventoPrevencionClient con mockPuedeAsignar = false	Oculta el formulario de despacho y muestra aviso institucional exigiendo permiso misiones:asignar	Botón de despacho ausente del DOM y InlineNotice de advertencia RBAC desplegado	APROBADO	30/11/2026 12:53	-	feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33)
CP-H33-WEB-13	Manejo de respuesta 403 Forbidden en DAL y UI ante revocación concurrente de misiones:asignar (CA-7)	Seguridad / DAL	Service / UI	Crítica	Submit hacia POST /api/eventos-atp/prevencion/{id}/recursos rechazado con HTTP 403	apiClient.POST retorna { response: { status: 403 } }	PrevencionServiceError con statusCode: 403 y mensaje explícito de permiso misiones:asignar en UI y toast	Error 403 capturado y desplegado claramente al operador sin cerrar ni corromper la vista	APROBADO	30/11/2026 12:53	-	feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33)
CP-H33-WEB-14	Bloqueo del formulario de asignación cuando el evento preventivo está COMPLETADA o CANCELADA	Regla de Negocio	UI / Estado	Alta	Evento en estado final COMPLETADA o CANCELADA	GET /api/eventos-atp/prevencion/{id} retorna estado: 'COMPLETADA'	Oculta formulario y muestra aviso informativo indicando que no es posible asignar a una operación cerrada	Formulario bloqueado y InlineNotice informativo con estado humanizado ("Completada") visible	APROBADO	30/11/2026 12:53	-	fix(prevencion,mando): unificar asignacion de recursos por mision, humanizar enums y retirar citas de reglas
CP-H33-WEB-15	Protección perimetral en src/proxy.ts e interceptor apiClient para rutas /eventos-atp/*	Seguridad / Routing	Middleware / DAL	Alta	Acceso a /eventos-atp/prevencion/{id} sin cookie o con rol de terreno (PATRULLA_VERIFICADORA)	src/__tests__/proxy.test.ts (6 pruebas) y revisión de RUTAS_PROTEGIDAS en src/lib/api/client.ts	Sin token redirige a /login?returnUrl=...; rol de terreno redirige a /terreno; 401 dispara handleUnauthorizedSession	Las 6 pruebas de proxy.test.ts aprobadas y /eventos-atp incluido en RUTAS_PROTEGIDAS	APROBADO	30/11/2026 12:53	-	feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33)
CP-H33-WEB-16	Puntos de acceso integrados desde Tabla de Prevención, Drawer Lateral y Mapa Operativo hacia /eventos-atp/prevencion/[id]	Integración / Navegación	UI / Mando	Media	Encargado en /gestion/centro-incidentes?tab=prevencion y en Mapa Operativo	EventosPrevencionTabla.test.tsx (6), EventoPrevencionDrawer.test.tsx (8), MapaOperativoMandoInner.tsx	Botón "Asignar" en tabla, CTA "Asignar Patrulla y Recursos" en Drawer y enlace en popup de mapa apuntan a /eventos-atp/prevencion/{id}	Los 3 puntos de entrada enlazados correctamente y deshabilitados para eventos cerrados en tabla/drawer	APROBADO	30/11/2026 12:53	-	feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33)
CP-H33-WEB-17	Manejo de errores HTTP 400 Bad Request (validación por campo), 401 Unauthorized y 404 Not Found en DAL	Robustez / DAL	Service	Alta	Invocaciones a obtenerEventoPrevencion y asignarRecursosPrevencion con errores 400/401/404	src/services/__tests__/prevencionService.test.ts (21 pruebas)	Mapeo correcto de fieldErrors en 400, mensaje de sesión expirada en 401 y recurso/evento inexistente en 404	21/21 pruebas de prevencionService.test.ts aprobadas	APROBADO	30/11/2026 12:53	-	test(prevencion): agregar pruebas unitarias e integracion para HU-33
CP-H33-WEB-18	Humanización de enums operativos y estados de misión/patrulla en historial (EN_PREVENCION a En prevención, PREVENCION a Prevención)	UX / Presentación	UI / Utils	Media	Historial con misión tipoMision: 'PREVENCION' y patrulla estado: 'EN_PREVENCION'	DetalleEventoPrevencionClient.tsx y src/lib/utils/estadoUtils.ts	Etiquetas legibles en español sin códigos técnicos crudos con guiones bajos	Badges y textos renderizan "Prevención", "Despachada" y "Patrulla Verificadora Alfa (En prevención)"	APROBADO	30/11/2026 12:53	-	fix(prevencion,mando): unificar asignacion de recursos por mision, humanizar enums y retirar citas de reglas
CP-H33-WEB-19	Verificación de análisis estático (npm run lint), compilación TypeScript (npx tsc --noEmit) y build Next.js (npm run build)	Calidad / CI	Build / CI	Crítica	Rama feature/h33-asignar-recursos-prevencion con dependencias instaladas	npm run lint, npx next typegen && npx tsc --noEmit, npm run build	0 errores en ESLint, 0 errores en TypeScript y build de producción limpio con ruta /eventos-atp/prevencion/[id]	Los 3 comandos finalizan con código de salida 0 (47 rutas estáticas + ruta dinámica de prevención)	APROBADO	30/11/2026 12:58	-	feat(prevencion): implementar asignacion de patrullas y recursos preventivos (HU-33)
CP-H33-WEB-20	Ejecución integral de suites Vitest dedicadas a HU-33 y regresión global del proyecto + diagrama de secuencia	Regresión / Calidad	Unit / Integración	Crítica	Suite de pruebas Vitest v3.2.7 del repositorio sgrai-web	npm test (global) y revisión de docs/diagrams/src/H33-secuencia.puml	100% de pruebas automatizadas aprobadas sin regresiones y diagrama de secuencia PlantUML documentado	138/138 archivos de prueba (938/938 tests) aprobados; 10/10 suites dedicadas (78/78 tests) aprobadas; diagrama H33-secuencia.puml presente	APROBADO	30/11/2026 12:53	-	test(prevencion,mando): actualizar pruebas de misiones, creacion/edicion preventiva y relevo tactico
```

---

## 5. Guía de Ejecución Paso a Paso y Evidencias Replicables

### 5.1 Análisis Estático (`npm run lint`)

**Comando ejecutado:**
```bash
npm run lint
```

**Resultado obtenido:**
```text
npm notice run sgrai-web@0.9.0 lint
npm notice run eslint
LINT_EXIT=0
```

---

### 5.2 Generación de Tipos de Rutas y Validación TypeScript (`npx tsc --noEmit`)

**Comando ejecutado:**
```bash
rm -rf .next/types && npx next typegen && npx tsc --noEmit
```

**Resultado obtenido:**
```text
npm notice run sgrai-web@0.9.0 npx
npm notice run 'next' typegen
Generating route types...
✓ Types generated successfully
npm notice run sgrai-web@0.9.0 npx
npm notice run 'tsc' --noEmit
TSC_CLEAN_EXIT=0
```

---

### 5.3 Compilación de Producción (`npm run build`)

**Comando ejecutado:**
```bash
npm run build
```

**Resultado obtenido:**
```text
▲ Next.js 16.3.4 (webpack)
- Environments: .env.local
✓ Running next.config.ts took 40ms
✓ Compiled successfully in 10.9s
✓ Finished TypeScript in 7.4s
✓ Collecting page data using 15 workers in 683ms
✓ Generating static pages using 15 workers (47/47) in 850ms
✓ Collecting build traces in 9.9s
✓ Finalizing page optimization in 10.0s

├ ƒ /eventos-atp/prevencion/[id]
BUILD_EXIT=0
```

---

### 5.4 Suites Automatizadas Dedicadas a HU-33 y Suite Global (Vitest)

**Comando ejecutado (Suites HU-33):**
```bash
npm test -- src/components/prevencion/__tests__/DetalleEventoPrevencionClient.test.tsx \
  src/components/common/__tests__/BuscadorRecursosSelect.test.tsx \
  src/services/__tests__/prevencionService.test.ts \
  src/hooks/__tests__/usePrevencionSocket.test.ts \
  src/hooks/__tests__/usePuedeAsignarMision.test.tsx \
  "src/app/(mando)/eventos-atp/prevencion/[id]/__tests__/page.test.tsx" \
  src/__tests__/proxy.test.ts \
  src/components/mando/prevencion/__tests__/EventoPrevencionDrawer.test.tsx \
  src/components/mando/prevencion/__tests__/EventosPrevencionTabla.test.tsx \
  src/components/mando/prevencion/__tests__/EventosPrevencionView.test.tsx
```

**Resultado obtenido:**
```text
 RUN  v3.2.7 /home/ds2fery/Documentos/Proyecto/sgrai-uach/web

 ✓ src/__tests__/proxy.test.ts (6 tests) 31ms
 ✓ src/app/(mando)/eventos-atp/prevencion/[id]/__tests__/page.test.tsx (2 tests) 39ms
 ✓ src/hooks/__tests__/usePrevencionSocket.test.ts (5 tests) 48ms
 ✓ src/services/__tests__/prevencionService.test.ts (21 tests) 30ms
 ✓ src/hooks/__tests__/usePuedeAsignarMision.test.tsx (6 tests) 38ms
 ✓ src/components/common/__tests__/BuscadorRecursosSelect.test.tsx (9 tests) 522ms
 ✓ src/components/mando/prevencion/__tests__/EventosPrevencionTabla.test.tsx (6 tests) 514ms
 ✓ src/components/mando/prevencion/__tests__/EventoPrevencionDrawer.test.tsx (8 tests) 632ms
 ✓ src/components/mando/prevencion/__tests__/EventosPrevencionView.test.tsx (3 tests) 546ms
 ✓ src/components/prevencion/__tests__/DetalleEventoPrevencionClient.test.tsx (12 tests) 1487ms

 Test Files  10 passed (10)
      Tests  78 passed (78)
   Duration  4.45s
```

**Comandos focalizados con `-t` para replicar casos puntuales:**
```bash
npm test -- -t "debe confirmar la asignación preventiva, transicionar la patrulla a EN_PREVENCION y recargar catálogos"
npm test -- -t "regla §3.6: fija cantidad en 1 para activos individuales y valida stock para insumos a granel"
npm test -- -t "debe clasificar correctamente conflictos 409 en asignarRecursosPrevencion"
npm test -- -t "debe filtrar prevencion:actualizada por eventoId y escuchar recurso:actualizado y patrulla:actualizada"
```

**Comando ejecutado (Regresión Global):**
```bash
npm test
```

**Resultado obtenido:**
```text
 RUN  v3.2.7 /home/ds2fery/Documentos/Proyecto/sgrai-uach/web

 Test Files  138 passed (138)
      Tests  938 passed (938)
   Duration  27.03s
```

---

### 5.5 Evidencias Forenses de Verificación de Defectos Abiertos

**Verificación de `BUG-H33-WEB-01` (edición manual en `src/types/api-generated.d.ts`):**
```bash
grep -n "patrullaId?: string | null;" src/types/api-generated.d.ts
```

**Salida obtenida:**
```text
3236:                                patrullaId?: string | null;
4882:                        patrullaId?: string | null;
5723:                        patrullaId?: string | null;
6371:                        patrullaId?: string | null;
9196:                                patrullaId?: string | null;
9334:                                patrullaId?: string | null;
```
*Contraste:* En `sgrai-api` (`src/modules/eventos-atp/evento-prevencion.schema.ts`, L400-L414), `AsignarRecursosPrevencionInputSchema` define `patrullaId: z.string().uuid(...)` como campo estrictamente obligatorio.

**Verificación de `BUG-H33-WEB-07` (ausencia de capturas en manual HU-33):**
```bash
ls -la docs/manuals/assets/H33-asignar-recursos-prevencion/
```

**Salida obtenida:**
```text
total 4
drwxr-xr-x 1 ds2fery ds2fery  16 nov 30 12:36 .
drwxr-xr-x 1 ds2fery ds2fery 254 nov 30 12:36 ..
-rw-r--r-- 1 ds2fery ds2fery   1 nov 30 12:36 .gitkeep
```

---

### 5.6 Pruebas de Contrato HTTP con cURL (`GET` y `POST /api/eventos-atp/prevencion/{id}/recursos`)

> **Nota de entorno:** Durante esta sesión de auditoría estática y unitaria en `sgrai-web`, los servicios locales en puertos `3001`/`4001` se encontraban detenidos (`HTTP 000`). Los comandos cURL y las respuestas JSON documentadas a continuación reflejan exactamente los contratos Zod y los route handlers verificados en `sgrai-api` (`src/app/api/eventos-atp/prevencion/[id]/route.ts` y `recursos/route.ts`) para su ejecución inmediata en entorno integrado.

#### Escenario A: Consulta Consolidada de Detalle de Evento Preventivo (`200 OK`)

```bash
curl -sS -X GET "http://localhost:4001/api/eventos-atp/prevencion/80000000-0000-4000-8000-000000000001" \
  -H "Authorization: Bearer <TOKEN_ENCARGADO>"
```

**Respuesta esperada (`200 OK`):**
```json
{
  "message": "Detalle del evento de prevención obtenido exitosamente.",
  "data": {
    "id": "80000000-0000-4000-8000-000000000001",
    "codigo": "PREV-2026-0001",
    "nombre": "Limpieza preventiva de colectores en Angachilla",
    "descripcion": "Despeje preventivo de rejillas",
    "sector": "Humedal Angachilla",
    "direccionTexto": "Pasaje Los Robles s/n",
    "prioridad": "ALTA",
    "estado": "PLANIFICADA",
    "latitud": -39.8456,
    "longitud": -73.2389,
    "ubicacionGeoJson": { "type": "Point", "coordinates": [-73.2389, -39.8456] },
    "puntoCritico": {
      "id": "40000000-0000-4000-8000-000000000001",
      "codigo": "PC-VAL-001",
      "nombre": "Colector Humedal Angachilla",
      "descripcion": "Zona baja propensa a anegamiento por lluvias",
      "tipoRiesgo": "Inundación",
      "prioridad": "ALTA",
      "latitud": -39.8456,
      "longitud": -73.2389,
      "ubicacionGeoJson": { "type": "Point", "coordinates": [-73.2389, -39.8456] }
    },
    "delegacion": { "id": "30000000-0000-4000-8000-000000000001", "codigo": "SUR", "nombre": "Delegación Sur" },
    "misiones": [],
    "recursosAsignados": []
  }
}
```

#### Escenario B: Asignación Atómica de Patrulla y Recursos Logísticos (`200 OK`)

```bash
curl -sS -X POST "http://localhost:4001/api/eventos-atp/prevencion/80000000-0000-4000-8000-000000000001/recursos" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN_ENCARGADO>" \
  -d '{
    "patrullaId": "50000000-0000-4000-8000-000000000001",
    "recursos": [
      { "recursoId": "00000000-0000-4000-8000-000000000001", "cantidad": 10 },
      { "recursoId": "00000000-0000-4000-8000-000000000002", "cantidad": 1 }
    ]
  }'
```

**Respuesta esperada (`200 OK`):**
```json
{
  "message": "Patrulla y recursos logísticos asignados exitosamente al evento de prevención.",
  "data": {
    "evento": {
      "id": "80000000-0000-4000-8000-000000000001",
      "codigo": "PREV-2026-0001",
      "nombre": "Limpieza preventiva de colectores en Angachilla",
      "estado": "EN_CURSO"
    },
    "mision": {
      "id": "60000000-0000-4000-8000-000000000002",
      "codigo": "MIS-2026-0050",
      "titulo": "Despacho preventivo: Limpieza preventiva de colectores en Angachilla",
      "estado": "DESPACHADA",
      "tipoMision": "PREVENCION"
    },
    "patrulla": {
      "id": "50000000-0000-4000-8000-000000000001",
      "nombre": "Patrulla Verificadora Alfa",
      "estado": "EN_PREVENCION"
    },
    "recursos": [
      {
        "recursoId": "00000000-0000-4000-8000-000000000001",
        "nombre": "Sacos de Arena 25kg",
        "esIndividual": false,
        "cantidadAsignada": 10,
        "cantidadEnUso": 20,
        "estadoRecurso": "DISPONIBLE"
      },
      {
        "recursoId": "00000000-0000-4000-8000-000000000002",
        "nombre": "Motobomba de Achique 3\"",
        "esIndividual": true,
        "cantidadAsignada": 1,
        "cantidadEnUso": 1,
        "estadoRecurso": "ASIGNADO"
      }
    ],
    "asignadoEn": "2026-11-30T15:55:00.000Z"
  }
}
```

#### Escenario C: Rechazo Concurrente por Stock Insuficiente o Evento Desactivado (`409 Conflict`)

```bash
curl -sS -X POST "http://localhost:4001/api/eventos-atp/prevencion/80000000-0000-4000-8000-000000000001/recursos" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN_ENCARGADO>" \
  -d '{
    "patrullaId": "50000000-0000-4000-8000-000000000001",
    "recursos": [
      { "recursoId": "00000000-0000-4000-8000-000000000001", "cantidad": 999 }
    ]
  }'
```

**Respuesta esperada (`409 Conflict`):**
```json
{
  "message": "Stock insuficiente para el recurso \"Sacos de Arena 25kg\". Solicitado: 999, Disponible: 40."
}
```

#### Escenario D: Rechazo RBAC sin Permiso `misiones:asignar` (`403 Forbidden`)

```bash
curl -sS -X POST "http://localhost:4001/api/eventos-atp/prevencion/80000000-0000-4000-8000-000000000001/recursos" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN_CALL_CENTER>" \
  -d '{
    "patrullaId": "50000000-0000-4000-8000-000000000001",
    "recursos": [
      { "recursoId": "00000000-0000-4000-8000-000000000001", "cantidad": 5 }
    ]
  }'
```

**Respuesta esperada (`403 Forbidden`):**
```json
{
  "message": "Acceso denegado. Se requiere el permiso 'misiones:asignar' para asignar patrullas y recursos a eventos de prevención."
}
```

---

## 6. Matriz de Trazabilidad de Criterios de Aceptación (CA)

| Criterio de Aceptación (CA) | Casos de Prueba y Defectos Vinculados | Estado QA | Observaciones Técnicas |
|---|---|:---:|---|
| **CA-1:** Dentro de la vista de detalle de un evento de prevención (`evento_prevencion`), el sistema debe proveer una sección para asignar patrullas y recursos del inventario. | `CP-H33-WEB-01`, `CP-H33-WEB-02`, `CP-H33-WEB-14`, `CP-H33-WEB-16`, `BUG-H33-WEB-02`, `BUG-H33-WEB-07` | 🟡 **PARCIAL (DEFECTOS ABIERTOS)** | La sección existe y funciona para usuarios con todos los permisos, pero falla fatalmente si `getRecursos` retorna 403/error (`BUG-H33-WEB-02`) y oculta recursos heredados sin `misionId` (`BUG-H33-WEB-07`). |
| **CA-2:** Permite seleccionar una patrulla disponible; al confirmar, se crea una misión con `tipo_mision = 'PREVENCION'` vinculada a `evento_prevencion_id` y a la patrulla, transicionando su estado a `EN_PREVENCION`. | `CP-H33-WEB-03`, `CP-H33-WEB-04`, `CP-H33-WEB-18`, `BUG-H33-WEB-01` | 🟡 **PARCIAL (DEFECTO CRÍTICO)** | El flujo en UI y servicio opera correctamente, pero el contrato TypeScript `api-generated.d.ts` fue alterado manualmente haciendo `patrullaId` opcional/nullable (`BUG-H33-WEB-01`). |
| **CA-3:** Permite seleccionar insumos del inventario (ej. sacos de arena, motobombas) especificando la cantidad asignada. | `CP-H33-WEB-05`, `CP-H33-WEB-09` | 🟢 **CUMPLE** | `BuscadorRecursosSelect` y la grilla dinámica permiten buscar, agregar/quitar filas, indicar cantidades y evitar duplicados. |
| **CA-4:** Aplica regla de negocio §3.6 de inventario: bloqueo `SELECT FOR UPDATE`, validando disponibilidad efectiva (`cantidad_inventario - cantidad_en_uso >= cantidad_solicitada`) para granel y prohibiendo individuales en mantenimiento. | `CP-H33-WEB-06`, `CP-H33-WEB-07`, `CP-H33-WEB-08`, `CP-H33-WEB-10`, `BUG-H33-WEB-05`, `BUG-H33-WEB-06` | 🟡 **PARCIAL (DEFECTOS ABIERTOS)** | Fija cantidad `1` en individuales y valida sobre-stock en granel, pero omite bloquear individuales con `cantidadEnUso >= 1` y granel en `EN_MANTENCION` (`BUG-H33-WEB-05`) y oculta el detalle del recurso en conflictos 409 (`BUG-H33-WEB-06`). |
| **CA-5:** La asignación de materiales se persiste en `evento_prevencion_recurso` y actualiza atómicamente `cantidad_en_uso` en `recurso`. | `CP-H33-WEB-04`, `CP-H33-WEB-17`, `BUG-H33-WEB-07` | 🟡 **PARCIAL** | El servicio consume el endpoint transaccional y recarga historial/inventario, pero no despliega asignaciones previas con `misionId = null` (`BUG-H33-WEB-07`). |
| **CA-6:** Emisión y consumo en tiempo real de eventos WebSocket `prevencion:actualizada` y `recurso:actualizado`. | `CP-H33-WEB-11`, `BUG-H33-WEB-03` | 🔴 **NO CUMPLE (DEFECTO ALTO)** | El hook escucha ambos eventos y refresca la vista, pero su cleanup expulsa al socket singleton de las salas `encargado`, `sala:encargados` y `mapa` al cambiar de pestaña en Centro de Mando (`BUG-H33-WEB-03`). |
| **CA-7:** El endpoint y la interfaz deben requerir el permiso RBAC `misiones:asignar`. | `CP-H33-WEB-12`, `CP-H33-WEB-13`, `CP-H33-WEB-15`, `BUG-H33-WEB-04` | 🔴 **NO CUMPLE (DEFECTO ALTO)** | Existen controles en UI y captura de HTTP 403, pero `usePuedeAsignarMision` y `EventosPrevencionView` presentan bypass de la política Fail-Closed cuando coexisten `AuthProvider` y `SimulatedSessionProvider` (`BUG-H33-WEB-04`). |
| **Regla §3.4:** Misiones de prevención planificables y despachables sin incidente previo asociado. | `CP-H33-WEB-02`, `CP-H33-WEB-04` | 🟢 **CUMPLE** | El flujo de detalle y despacho opera autónomamente sobre el evento preventivo y su punto crítico o coordenadas libres sin requerir `incidenteId`. |

