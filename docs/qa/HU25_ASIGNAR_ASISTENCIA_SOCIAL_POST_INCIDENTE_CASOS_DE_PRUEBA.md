# Informe de Auditoría Técnica y Casos de Prueba QA — HU-25: Asignación de Asistente Social a Incidente Resuelto (Frontend / Web)

**Proyecto:** SGRAI — Sistema de Gestión de Recursos para Atención de Incidentes (Dirección de Gestión de Riesgos de Desastres, Municipalidad de Valdivia)  
**Repositorio:** `sgrai-web`  
**Rama Evaluada:** `feature/h25-asignar-asistencia-social-post-incidente`  
**Desarrollador Asignado:** Cristóbal Veas (`@zetastormy`)  
**Historia de Usuario:** HU-25 — *Como Encargado Quiero asignar un profesional del área social a un incidente resuelto tras constatar afectación a personas en el informe final de terreno Para iniciar inmediatamente el levantamiento de la Ficha Básica de Emergencia (FIBE) y la gestión de casos de vulnerabilidad por la DGRD sin demoras.*  
**Estado de Certificación QA:** `CHANGES REQUESTED (6 DEFECTOS ABIERTOS — 14/20 CASOS APROBADOS)`  
**Fecha de Ejecución Inicial:** `02/12/2026 00:12`  
**Fecha de Re-Test:** `(Pendiente)`

---

## 1. Resumen Ejecutivo de Auditoría Técnica

La presente auditoría de aseguramiento de calidad evalúa la implementación de la historia de usuario **HU-25** en el cliente web institucional (`sgrai-web`), cubriendo la habilitación condicional de la derivación post-resolución en tarjetas Kanban y detalle de incidentes, el modal selector de asistentes sociales disponibles, la integración con el endpoint `POST /api/incidentes/{id}/asistencia-social`, la suscripción WebSocket en tiempo real (`asistencia_social:creada` y `asistencia_social:actualizada`), el cumplimiento estricto de la regla de negocio §3.5 (exclusión de módulos de albergues/DIDECO en favor exclusivo de FIBE/DGRD), la trazabilidad en bitácora, el control RBAC (`asistencia_social:crear`) y la documentación técnica/manual de usuario.

Durante la auditoría se diseñaron y ejecutaron **20 casos de prueba** (`6` defectos técnicos registrados y `14` casos funcionales, de integración, seguridad RBAC, WebSocket y estándares UI), contrastando el código fuente de la rama frente al contrato OpenAPI en vivo de `sgrai-api` (`http://localhost:3001/openapi.json`) y las respuestas HTTP reales del servidor de desarrollo.

El dictamen técnico inicial corresponde a **CHANGES REQUESTED**, debido a **2 defectos críticos**, **2 defectos altos** y **2 defectos medios** que impiden la correcta sincronización end-to-end con `sgrai-api` en producción y afectan la ejecución aislada de pruebas y consistencia documental:

1. **Desalineación crítica de propiedad del evento social en incidentes (`asistenciaSocial` vs `eventoAsistenciaSocial`):** `sgrai-api` devuelve `eventoAsistenciaSocial` en `GET /api/incidentes`, `GET /api/incidentes/{id}` y `incidente:actualizado`, mientras `sgrai-web` lee exclusivamente `asistenciaSocial` y sobrescribe el estado optimista local al ejecutar `recargar()` / `cargarDetalle()`.
2. **Desalineación de contrato de respuesta y ausencia de regeneración OpenAPI (`api-generated.d.ts`):** `derivarIncidenteAAsistenciaSocial` evade los tipos generados mediante casteos `as unknown as` y lee `hitoRegistrado` y `accion` dentro de `data`, cuando la API los devuelve en la raíz del JSON bajo `accion` y `hito`.
3. **Contradicción de longitud máxima en `observaciones`:** `ModalDerivarAsistenciaSocial.tsx` fija `maxLength={1000}` en `<textarea>`, muestra un contador `/500 caracteres` y valida `.max(500)` en Zod, mientras `sgrai-api` acepta hasta `1000` caracteres.
4. **Falta de visualización de `bitacoraHitos` en `IncidenteDetalleDrawer` y recarga indiscriminada en `MisionDetalleModal`:** el drawer no renderiza `bitacoraHitos` del incidente y `MisionDetalleModal` recarga ante eventos sociales de cualquier incidente.
5. **Falla de aislamiento en prueba automatizada (`npm test -- -t "HU-25"`):** `useEventosAsistenciaSocial.test.ts` invoca `vi.mocked(...)` sin `vi.spyOn`, fallando con `TypeError` al ejecutarse de forma filtrada o aislada.
6. **Inconsistencias de navegación, reinicio de modal, enlaces locales absolutos en manual y desfase de rama con `develop`:** enlace fijo a `?estado=ASIGNADO` en `IncidenteDetalleDrawer`, falta de `key` en `ModalDerivarAsistenciaSocial`, enlaces `file:///home/zetastormy/...` y códigos HTTP erróneos (`422` vs `409`) / rutas inexistentes (`/api/asistencia-social`) en documentación, además de 147 commits de desfase respecto a `develop`.

| Métrica de Calidad | Resultado Auditoría Inicial (`02/12/2026 00:12`) | Observación Técnica |
| :--- | :--- | :--- |
| **Total de Casos Evaluados** | **20** (`6` Defectos + `14` Casos Funcionales/No Funcionales) | Cobertura de CA-1 a CA-7, contrato OpenAPI, RBAC, WebSocket y UI |
| **Casos Aprobados (`APROBADO`)** | **14 / 20 (`70.0%`)** | Lógica de elegibilidad base, selector disponibles, RBAC en API y estilos UI |
| **Defectos Abiertos (`ABIERTO`)** | **6** (`2` Críticos, `2` Altos, `2` Medios) | Requieren corrección antes de integrar a `develop` |
| **Análisis Estático ESLint (`npm run lint`)** | **0 errores, 0 warnings** | Verificado sobre el repositorio completo y los 22 archivos modificados |
| **Compilación TypeScript (`npx tsc --noEmit`)** | **10 errores `TS2307` en `.next/types/`** | Errores en rutas divergentes respecto a `develop` (`eventos-atp`); `0` en `src/` |
| **Suite Completa Vitest (`npm test`)** | **136/136 archivos, 1004/1004 tests passing** | Enmascara fallo de aislamiento en `useEventosAsistenciaSocial.test.ts` y usa mocks desalineados |
| **Suite Filtrada Vitest (`npm test -- -t "HU-25"`)** | **1 failed / 8 passed / 127 skipped** | Falla determinística en `useEventosAsistenciaSocial.test.ts:316` |

---

## 2. Registro Técnico de Defectos Detectados

### 2.1. `BUG-H25-WEB-01` (Severidad: Crítica — `ABIERTO`) — Desalineación del atributo de evento social vinculado (`asistenciaSocial` vs `eventoAsistenciaSocial`) provoca pérdida de estado tras recarga
- **Estado:** `ABIERTO`
- **Archivos afectados:**
  - `src/services/incidentesService.ts` (líneas 151, 176, 286, 360)
  - `src/lib/utils/asistenciaSocialIncidenteUtils.ts` (líneas 22, 324, 355)
  - `src/hooks/useIncidentesKanban.ts` (líneas 336–350, 586–635, 947–971)
  - `src/hooks/useEncargadoKanbanSocket.ts` (líneas 276–441)
  - `src/components/mando/IncidenteDetalleDrawer.tsx` (líneas 1118–1157)
- **Descripción técnica:** El contrato OpenAPI real de `sgrai-api` (`ListarIncidentesResponse` e `IncidenteDetalleResponse`, verificado en vivo contra `GET /api/incidentes?estado=RESUELTO` y `GET /api/incidentes/{id}`) expone el resumen del evento social vinculado bajo la propiedad **`eventoAsistenciaSocial`**, sin incluir ningún campo llamado `asistenciaSocial`. Sin embargo, `sgrai-web` tipa y lee exclusivamente `asistenciaSocial` en `evaluarElegibilidadDerivacionSocial` (`src/lib/utils/asistenciaSocialIncidenteUtils.ts`, línea 355), `IncidenteResumen` e `IncidenteDetalle`. Adicionalmente, `KanbanBoard.tsx` (línea 1039) ejecuta `recargar()` inmediatamente después de `marcarIncidenteDerivadoSocial(...)`, e `IncidenteDetalleDrawer.tsx` (línea 1154) ejecuta `cargarDetalle()` inmediatamente después de `setDetalle(...)`; en ambos casos, `ejecutarConsulta` (`useIncidentesKanban.ts`, líneas 336–350) y `obtenerDetalle` sobrescriben el estado local optimista con el payload del API que trae `eventoAsistenciaSocial` y deja `asistenciaSocial` como `undefined`. Asimismo, `useEncargadoKanbanSocket` ignora `eventoAsistenciaSocial` en el evento `incidente:actualizado`.
- **Impacto funcional:** Tras derivar un incidente o recargar el tablero/drawer, desaparecen de inmediato el chip `Derivado FIBE`, el resumen del profesional asignado, el banner de confirmación `banner-derivacion-social-confirmada` y el aviso de evento `PENDIENTE` para upsert, manteniendo habilitado el botón **"Derivar a Asistencia Social"** sobre incidentes ya derivados.

---

### 2.2. `BUG-H25-WEB-02` (Severidad: Crítica — `ABIERTO`) — Contrato de respuesta roto en `derivarIncidenteAAsistenciaSocial` y omisión de regeneración OpenAPI (`api-generated.d.ts`)
- **Estado:** `ABIERTO`
- **Archivos afectados:**
  - `src/types/api-generated.d.ts` (desactualizado; no contiene `/api/incidentes/{id}/asistencia-social`, `eventoAsistenciaSocial` ni `bitacoraHitos`)
  - `src/services/asistenciaSocialService.ts` (líneas 611–667)
  - `src/services/__tests__/asistenciaSocialService.test.ts` (líneas 436–531)
- **Descripción técnica:** No se regeneró `src/types/api-generated.d.ts` desde el spec OpenAPI de `sgrai-api` (contraviniendo el estándar §4 del repositorio), forzando el llamado en `derivarIncidenteAAsistenciaSocial` mediante casteos `as unknown as Parameters<typeof apiClient.POST>[0]` y `as unknown as Parameters<typeof apiClient.POST>[1]['body']`. Al no contar con los tipos reales (`DerivarAsistenciaSocialIncidenteResponse`), el servicio asume un envelope inexistente (`{ data: { evento, accion, hitoRegistrado } }`) y busca `inner.hitoRegistrado` e `inner.accion` dentro de `envelope.data`, mientras la respuesta real de `POST /api/incidentes/{id}/asistencia-social` entrega:
  `{ message: string, accion: 'CREADO' | 'ACTUALIZADO', data: EventoAsistenciaSocial, hito: HitoDerivacionSocial | null }`.
- **Impacto funcional:** `hitoRegistrado` retornado por `derivarIncidenteAAsistenciaSocial` resulta siempre `null` frente a respuestas reales de `sgrai-api` porque el campo en el JSON raíz se denomina `hito`, no `hitoRegistrado` dentro de `data`. Los tests unitarios de servicio enmascararon la falla al mockear la estructura errónea.

---

### 2.3. `BUG-H25-WEB-03` (Severidad: Alta — `ABIERTO`) — Contradicción de límite y validación de `observaciones` (500 vs 1000 caracteres) en `ModalDerivarAsistenciaSocial`
- **Estado:** `ABIERTO`
- **Archivos afectados:**
  - `src/components/mando/ModalDerivarAsistenciaSocial.tsx` (líneas 245–254)
  - `src/types/asistenciaSocial.ts` (líneas 344–349)
- **Descripción técnica:** En `ModalDerivarAsistenciaSocial.tsx` línea 248, el campo `<textarea id="derivacion-social-observaciones">` define el atributo HTML `maxLength={1000}` (acorde al esquema OpenAPI `DerivarAsistenciaSocialIncidenteInput.observaciones.maxLength = 1000` de `sgrai-api`), pero la línea 254 despliega el contador `{observaciones.length}/500 caracteres` y el esquema Zod `derivarAsistenciaSocialSchema` (`src/types/asistenciaSocial.ts`, línea 346) impone `.max(500, 'Las observaciones no pueden superar los 500 caracteres.')`.
- **Impacto funcional:** El operador puede escribir entre 501 y 1000 caracteres visualizando un indicador inconsistente (ej. `650/500 caracteres`), y al presionar **Confirmar Derivación** la validación del cliente bloquea el envío pese a que la API permite hasta 1000 caracteres.

---

### 2.4. `BUG-H25-WEB-04` (Severidad: Alta — `ABIERTO`) — Ausencia de visualización de `bitacoraHitos` del incidente en `IncidenteDetalleDrawer` y recarga indiscriminada en `MisionDetalleModal`
- **Estado:** `ABIERTO`
- **Archivos afectados:**
  - `src/components/mando/IncidenteDetalleDrawer.tsx` y `src/components/mando/drawer/`
  - `src/services/incidentesService.ts` (`IncidenteDetalle`)
  - `src/components/mando/mision/MisionDetalleModal.tsx` (líneas 394–416)
- **Descripción técnica:** Para satisfacer el CA-6 (*"El incidente debe reflejar en su bitácora (`mision_hito`) el evento de derivación social y el profesional asignado"*), `sgrai-api` amplió `GET /api/incidentes/{id}` incorporando `bitacoraHitos` con todos los hitos cronológicos de las misiones del incidente (incluido `DERIVACION_ASISTENCIA_SOCIAL`). En `sgrai-web`, `IncidenteDetalleDrawer` y sus subcomponentes en `src/components/mando/drawer/` no consumen ni renderizan `bitacoraHitos`. Como resultado, si el incidente posee múltiples misiones (ej. verificación + cuadrilla) y el usuario abre `MisionDetalleModal` de la misión de verificación, o si el incidente no tuvo misiones asociadas, la bitácora con el hito de derivación queda invisible. Adicionalmente, en `MisionDetalleModal.tsx` (líneas 394–416), `handleAsistenciaSocialEvento` solo valida `if (!incId) return;` sin verificar que `incId` corresponda al incidente de la misión abierta, provocando llamadas HTTP `obtenerDetalleMision(misionId, userId)` ante eventos sociales de otros incidentes.

---

### 2.5. `BUG-H25-WEB-05` (Severidad: Media — `ABIERTO`) — Falla de aislamiento en prueba automatizada de `useEventosAsistenciaSocial.test.ts` bajo ejecución filtrada (`-t "HU-25"`)
- **Estado:** `ABIERTO`
- **Archivos afectados:**
  - `src/hooks/__tests__/useEventosAsistenciaSocial.test.ts` (línea 316)
- **Descripción técnica:** Los primeros 6 casos de `useEventosAsistenciaSocial.test.ts` utilizan `vi.spyOn(asistenciaSocialService, 'obtenerEventosAsistenciaSocial')` y en `beforeEach` solo se ejecuta `vi.clearAllMocks()` (que no restaura espías). El caso añadido para HU-25 en la línea 315 invoca directamente `vi.mocked(asistenciaSocialService.obtenerEventosAsistenciaSocial).mockResolvedValueOnce(...)` sin haber creado previamente un `vi.spyOn` ni haber declarado `vi.mock('@/services/asistenciaSocialService')`.
- **Impacto funcional:** Al ejecutar la suite completa (`npm test`), el caso aprueba únicamente por contaminación de estado de los tests precedentes; al ejecutarlo filtrado (`npm test -- -t "HU-25"` o de forma aislada), falla sistemáticamente con `TypeError: vi.mocked(...).mockResolvedValueOnce is not a function`.

---

### 2.6. `BUG-H25-WEB-06` (Severidad: Media — `ABIERTO`) — Enlace fijo a `?estado=ASIGNADO`, falta de `key` en modal, inconsistencias documentales y desfase de rama con `develop`
- **Estado:** `ABIERTO`
- **Archivos afectados:**
  - `src/components/mando/IncidenteDetalleDrawer.tsx` (líneas 698–699 y 1113)
  - `docs/manuals/H25-derivar-asistencia-social-post-incidente.md` (líneas 66, 77, 86, 89–92)
  - `docs/api/asistencia-social.md` (líneas 35, 47, 70–72)
  - `docs/diagrams/src/H25-secuencia.puml` (líneas 28, 35)
- **Descripción técnica:**
  1. En `IncidenteDetalleDrawer.tsx` línea 699, el enlace `"Ver en Panel Asistencia Social"` dirige siempre a `/gestion/asistente-social?estado=ASIGNADO`, incluso cuando `elegibilidadSocial.eventoSocial.estado` es `EN_EVALUACION_FIBE` o `FINALIZADO`, impidiendo visualizar el caso al abrir el panel con el filtro precargado.
  2. `ModalDerivarAsistenciaSocial` se monta en `IncidenteDetalleDrawer.tsx` (línea 1113) y `KanbanBoard.tsx` (línea 1003) sin atributo `key={incidente?.id}` ni sincronización al cambiar de incidente o cerrarse externamente.
  3. `docs/manuals/H25-derivar-asistencia-social-post-incidente.md` (líneas 86 y 89–92) contiene enlaces rotos con rutas locales absolutas (`file:///home/zetastormy/Development/SGRAI/web/docs/...`) en lugar de rutas relativas, y documenta HTTP `422` cuando `sgrai-api` responde `409 Conflict` (verificado en vivo sobre `INC-2026-0006`).
  4. `docs/api/asistencia-social.md` documenta código HTTP `422` (línea 47) y rutas inexistentes (`/api/asistencia-social` y `PATCH /api/asistencia-social/{id}/asignar`, líneas 70–72, que retornan HTTP `404` frente a `GET/POST /api/eventos-atp/asistencia-social` y `PATCH /api/eventos-atp/asistencia-social/{id}`), mientras `docs/diagrams/src/H25-secuencia.puml` (línea 35) documenta `{ exito: true, evento, hito }`.
  5. La rama `feature/h25-asignar-asistencia-social-post-incidente` acumula un desfase de 147 commits detrás de `develop`, causando 10 errores `TS2307` en `npx tsc --noEmit` sobre `.next/types/` por rutas divergentes.

---

## 3. Matriz Consolidada de Casos de Prueba (13 Columnas)

| ID Caso | Título del Caso de Prueba | Tipo de Prueba | Nivel | Prioridad | Precondición | Datos de Prueba (Payload / Headers / Query) | Resultado Esperado | Resultado Obtenido | Estado | Fecha / Hora Ejecución | Fecha / Hora Re-Test | Solución / Commit |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **BUG-H25-WEB-01** | Persistencia y lectura del campo `eventoAsistenciaSocial` desde `GET /api/incidentes`, `GET /api/incidentes/{id}` y `incidente:actualizado` tras recarga | Integración / Contrato API | Servicio / Hook / UI | Crítica | Incidente `RESUELTO` con evento social vinculado retornado por `sgrai-api` como `eventoAsistenciaSocial`. | Respuesta API: `{ "eventoAsistenciaSocial": { "id": "...", "codigo": "AS-2026-0001", "estado": "ASIGNADO" } }` | El frontend lee `eventoAsistenciaSocial`, muestra chip `Derivado FIBE`, oculta el botón de derivación y conserva el estado tras `recargar()` / `cargarDetalle()`. | El cliente solo lee `asistenciaSocial`; `recargar()` y `cargarDetalle()` borran el estado derivado optimista y reactivan el botón de derivación. | ABIERTO | 02/12/2026 00:12 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **BUG-H25-WEB-02** | Alineación de `derivarIncidenteAAsistenciaSocial` con esquema OpenAPI real (`accion`, `data`, `hito`) y regeneración de `api-generated.d.ts` | Integración / Contrato OpenAPI | DAL / Estático | Crítica | Spec OpenAPI activo en `http://localhost:3001/openapi.json` con `DerivarAsistenciaSocialIncidenteResponse`. | Respuesta real `POST /api/incidentes/{id}/asistencia-social`: `{ "message": "...", "accion": "CREADO", "data": { ... }, "hito": { ... } }` | `src/types/api-generated.d.ts` regenerado; servicio tipado sin casteos `as unknown as`, extrayendo `accion` y `hito` desde la raíz del JSON. | `api-generated.d.ts` no contiene el endpoint; el servicio busca `inner.hitoRegistrado` dentro de `data`, retornando siempre `hitoRegistrado: null`. | ABIERTO | 02/12/2026 00:12 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **BUG-H25-WEB-03** | Consistencia de límite máximo y validación de campo `observaciones` en `ModalDerivarAsistenciaSocial` y esquema Zod | Validación / Formularios | Componente / Schema | Alta | Modal `ModalDerivarAsistenciaSocial` abierto sobre incidente `RESUELTO` elegible. | Texto de `observaciones` de longitud `650` caracteres (entre 501 y 1000) | Límite unificado entre `<textarea maxLength>`, contador visual y `derivarAsistenciaSocialSchema` conforme al OpenAPI (`1000` o `500` consistente). | `<textarea>` permite `1000` caracteres, el contador muestra `650/500 caracteres` y Zod rechaza el envío superando `500`. | ABIERTO | 02/12/2026 00:12 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **BUG-H25-WEB-04** | Renderizado de `bitacoraHitos` en `IncidenteDetalleDrawer` (CA-6) y filtrado por `incidenteId` en `MisionDetalleModal` | Funcional / WebSocket | Componente / Modal | Alta | Incidente `RESUELTO` derivado con hito `DERIVACION_ASISTENCIA_SOCIAL` en `bitacoraHitos` y `MisionDetalleModal` abierto en otra misión. | `GET /api/incidentes/{id}` con `bitacoraHitos: [{ hito: 'DERIVACION_ASISTENCIA_SOCIAL', ... }]` y evento socket para otro `incidenteId` | El detalle del incidente muestra su bitácora con el hito de derivación y `MisionDetalleModal` solo recarga cuando `incId` pertenece a la misión abierta. | `IncidenteDetalleDrawer` no renderiza `bitacoraHitos`; `MisionDetalleModal` recarga ante eventos sociales de cualquier incidente. | ABIERTO | 02/12/2026 00:12 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **BUG-H25-WEB-05** | Aislamiento independiente de prueba unitaria `useEventosAsistenciaSocial.test.ts` al ejecutar `npm test -- -t "HU-25"` | Calidad de Pruebas / CI | Unitario | Media | Ejecución filtrada de Vitest con `-t "HU-25"` omitiendo tests previos del archivo. | Comando: `npm test -- src/hooks/__tests__/useEventosAsistenciaSocial.test.ts -t "HU-25"` | La prueba crea su propio `vi.spyOn` y aprueba tanto en corrida completa como en ejecución filtrada/aislada. | Falla con `TypeError: vi.mocked(...).mockResolvedValueOnce is not a function` en línea 316 al ejecutarse sin contaminación previa. | ABIERTO | 02/12/2026 00:12 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **BUG-H25-WEB-06** | Navegación dinámica a estado en panel social, reinicio de modal por `key`, consistencia documental y actualización con `develop` | Estándares / Documentación / UI | Repositorio / UI | Media | Revisión de `IncidenteDetalleDrawer`, `docs/manuals/H25-*`, `docs/api/asistencia-social.md`, `H25-secuencia.puml` y estado Git vs `develop`. | Evento en estado `EN_EVALUACION_FIBE`; links de manual; rutas `/api/asistencia-social` vs `/api/eventos-atp/asistencia-social`; `npx tsc --noEmit` | Enlace usa estado real del evento, modal reinicia por `key`, docs usan links relativos y HTTP `409`/rutas reales, rama al día con `develop`. | Link fijo a `?estado=ASIGNADO`, docs con `file:///home/zetastormy/...`, HTTP `422` y ruta inexistente `/api/asistencia-social` (404), 147 commits detrás de `develop`. | ABIERTO | 02/12/2026 00:12 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **TC-H25-WEB-01** | Habilitación de botón "Derivar a Asistencia Social" y badge de damnificados en tarjeta `RESUELTO` con `personasAfectadas > 0` o marca FIBE (CA-1) | Funcional / UI | Componente | Crítica | Tarjeta `IncidenteCard` en columna `RESUELTO` con `puedeDerivarAsistenciaSocial = true` y sin derivación activa. | `estado: 'RESUELTO'`, `personasAfectadas: 3`, `requiereAsistenciaSocial: false` | Muestra chip `3 damnificados` y botón activo `Derivar a Asistencia Social` con ícono `HeartHandshake`. | Botón y badge renderizados correctamente; al hacer clic ejecuta `onDerivarAsistenciaSocial` con el incidente. | APROBADO | 02/12/2026 00:12 | - | feat(mando): habilitar derivacion a Asistencia Social en incidentes resueltos (HU-25) |
| **TC-H25-WEB-02** | Ocultamiento del botón "Derivar a Asistencia Social" en incidentes `RESUELTO` sin afectación y en estados no resueltos (CA-1) | Regla de Negocio / UI | Componente / Unitario | Alta | Evaluación en `IncidenteCard` y `evaluarElegibilidadDerivacionSocial`. | Caso A: `RESUELTO`, `personasAfectadas: 0`, `requiereAsistenciaSocial: false`. Caso B: `EN_ATENCION`, `personasAfectadas: 4`, `requiereAsistenciaSocial: true`. | En ambos casos el botón `Derivar a Asistencia Social` no se renderiza y `elegible` retorna `false`. | Botón excluido del DOM en ambos casos; `evaluarElegibilidadDerivacionSocial` retorna `elegible: false`. | APROBADO | 02/12/2026 00:12 | - | feat(asistencia-social): agregar contrato y elegibilidad para derivacion post-incidente (HU-25) |
| **TC-H25-WEB-03** | Banner de derivación en `IncidenteDetalleDrawer` para incidente `RESUELTO` elegible y supresión de botón duplicado "Crear Evento FIBE" en cabecera | Funcional / UX | Componente | Alta | `IncidenteDetalleDrawer` abierto sobre incidente `RESUELTO` con `personasAfectadas: 3` y `requiereAsistenciaSocial: true`. | `GET /api/incidentes/{id}` mockeado con `estado: 'RESUELTO'`, `personasAfectadas: 3`, `requiereAsistenciaSocial: true` | Se muestra `banner-derivar-asistencia-social` con botón `Derivar a Asistencia Social` y se oculta `Crear Evento FIBE` en `IncidenteDetalleHeader`. | Banner de derivación visible y enlace duplicado `Crear Evento FIBE` ocultado correctamente cuando `estado === 'RESUELTO'`. | APROBADO | 02/12/2026 00:12 | - | feat(mando): habilitar derivacion a Asistencia Social en incidentes resueltos (HU-25) |
| **TC-H25-WEB-04** | Consolidación de elegibilidad social desde informe final de terreno `REPORTE_CUADRILLA` (H68) o `VERIFICACION_CIERRE` (H39) | Lógica de Negocio | Unitario | Alta | Incidente `RESUELTO` con campos raíz en cero pero reporte de cierre en terreno con afectación social. | `reportesEvaluacionTerreno: [{ tipoReporte: 'REPORTE_CUADRILLA', personasAfectadas: 2, requiereAsistenciaSocial: true }]` | `evaluarElegibilidadDerivacionSocial` consolida `personasAfectadas: 2`, `requiereAsistenciaSocial: true` y `elegible: true`. | Función consolida correctamente el conteo y marca FIBE desde los reportes de cierre de cuadrilla/patrulla. | APROBADO | 02/12/2026 00:12 | - | feat(asistencia-social): agregar contrato y elegibilidad para derivacion post-incidente (HU-25) |
| **TC-H25-WEB-05** | Carga y filtrado exclusivo de profesionales `ASISTENTE_SOCIAL` en estado `disponible` en `SelectorAsistenteSocialDisponible` (CA-2) | Funcional / Regla de Negocio | Componente / Integración | Crítica | Modal `ModalDerivarAsistenciaSocial` abierto; nómina con profesionales `disponible` y `en_terreno`. | Query `GET /api/personal?rolCodigo=ASISTENTE_SOCIAL&estadoOperativo=disponible` | El selector lista exclusivamente a `Camila Soto Méndez` (`disponible`) y excluye a `Luis Paredes` (`en_terreno`); botón confirmar deshabilitado sin selección. | Selector consulta endpoint con parámetros correctos, filtra estrictamente `estadoOperativo === 'disponible'` y mantiene botón deshabilitado hasta seleccionar radio. | APROBADO | 02/12/2026 00:12 | - | feat(mando): habilitar derivacion a Asistencia Social en incidentes resueltos (HU-25) |
| **TC-H25-WEB-06** | Aviso preventivo de actualización (upsert `PENDIENTE` → `ASIGNADO`) y envío válido desde `ModalDerivarAsistenciaSocial` (CA-3) | Funcional / UI | Componente | Alta | Incidente `RESUELTO` con evento previo `PENDIENTE` en memoria y profesional disponible seleccionado. | Selección radio `asoc-1` + `observaciones: 'Priorizar grupo familiar con niños'` | Modal exhibe aviso amarillo de evento `PENDIENTE` y ejecuta `derivarIncidenteAAsistenciaSocial` con `incidenteId`, `asistenteSocialId` y `observaciones`. | Aviso visible; servicio invocado con payload saneado y cierre limpio del modal tras `onDerivado`. | APROBADO | 02/12/2026 00:12 | - | feat(mando): habilitar derivacion a Asistencia Social en incidentes resueltos (HU-25) |
| **TC-H25-WEB-07** | Captura de conflicto HTTP `409 Conflict`, despliegue de alerta accesible y recarga automática de nómina de disponibles | Concurrencia / Resiliencia | Componente / Servicio | Alta | Asistente social seleccionado pasa a no disponible concurrentemente antes de confirmar. | Respuesta HTTP `409` con `{ message: 'El profesional ya no se encuentra disponible' }` | Modal captura `AsistenciaSocialServiceError(409)`, muestra alerta `role="alert"` y recarga el selector de disponibles. | Alerta roja renderizada con mensaje exacto y `recargar()` ejecutado automáticamente en `SelectorAsistenteSocialDisponible`. | APROBADO | 02/12/2026 00:12 | - | feat(mando): habilitar derivacion a Asistencia Social en incidentes resueltos (HU-25) |
| **TC-H25-WEB-08** | Cumplimiento estricto de Regla de Negocio §3.5: ausencia de módulos o referencias a "Albergues" o "DIDECO" (CA-4) | Regla de Negocio / Cumplimiento | Componente / E2E / Doc | Crítica | Renderizado de `ModalDerivarAsistenciaSocial`, flujo E2E e inspección de componentes/documentos HU-25. | Inspección de DOM renderizado y búsqueda en `ModalDerivarAsistenciaSocial`, `IncidenteCard`, `IncidenteDetalleDrawer` y docs H25 | Cero menciones operativas a módulos de albergues ni integración DIDECO; orientación exclusiva a Ficha FIBE y DGRD. | Verificado en pruebas y grep estático: sin módulos de albergues ni DIDECO; mensajes aluden exclusivamente a FIBE / DGRD. | APROBADO | 02/12/2026 00:12 | - | feat(mando): habilitar derivacion a Asistencia Social en incidentes resueltos (HU-25) |
| **TC-H25-WEB-09** | Suscripción WebSocket multi-sala, normalización de payload y deduplicación para `asistencia_social:creada` y `asistencia_social:actualizada` (CA-5) | Tiempo Real / WebSocket | Hook / Unitario | Crítica | Montaje de `useEncargadoKanbanSocket` con `enabled: true`. | Emisión duplicada de `asistencia_social:creada` en `<4000 ms` y payload snake_case en `asistencia_social:actualizada` | Se suscribe a `encargado`, `sala:encargados` y `mapa`; normaliza snake_case/camelCase y descarta duplicados dentro de 4000 ms. | Callbacks invocados 1 sola vez ante duplicados; campos `incidente_id`, `asistente_social_id` y `asistente_social_nombre` normalizados. | APROBADO | 02/12/2026 00:12 | - | feat(socket): suscribir eventos asistencia_social:creada y actualizada en tiempo real (HU-25) |
| **TC-H25-WEB-10** | Sincronización reactiva de bandeja social en `useEventosAsistenciaSocial` ante `asistencia_social:creada` con filtro por defecto `Todos los estados` | Tiempo Real / UX | Hook / Componente | Alta | `AsistenciaSocialClient` y `useEventosAsistenciaSocial` montados con filtro inicial sin estado (`undefined`). | Carga inicial de `AsistenciaSocialClient` y recepción de payload en `useEventosAsistenciaSocial` | Filtro por defecto inicia en `"Todos los estados"` (`estado: undefined`) y agrega/actualiza eventos recibidos vía Socket.io. | `selectEstado.value === ''` verificado por test; eventos agregados y actualizados en memoria sin recargar página. | APROBADO | 02/12/2026 00:12 | - | feat(asistencia-social): establecer Todos los estados como filtro por defecto en bandeja social |
| **TC-H25-WEB-11** | Notificación Toast institucional deduplicada (`asistencia_social`, `HeartHandshake`) tras derivación exitosa y evento socket | Feedback / UI | Componente / Toast | Alta | Confirmación de derivación en `KanbanBoard` o `IncidenteDetalleDrawer` acompañada de evento socket `asistencia_social:creada`. | Toast con `icon: 'asistencia_social'` y `dedupKey: 'asoc-creada:<id>'` | Renderiza ícono `HeartHandshake` en `ToastItem` y evita toasts duplicados entre respuesta POST y Socket.io. | Toast renderizado con título `Derivación a Asistencia Social` y clave compartida `asoc-creada:<id>`. | APROBADO | 02/12/2026 00:12 | - | feat(mando): habilitar derivacion a Asistencia Social en incidentes resueltos (HU-25) |
| **TC-H25-WEB-12** | Formateo amigable de hito `DERIVACION_ASISTENCIA_SOCIAL` y estados sociales sin exposición de enums crudos (CA-6) | Calidad UI / Formateadores | Unitario | Media | Invocación de `formatearHitoBitacora` y `formatearEstado` sobre valores de HU-25. | Inputs: `'DERIVACION_ASISTENCIA_SOCIAL'`, `'ASISTENCIA_SOCIAL_ASIGNADA'`, `'PENDIENTE'`, `'EN_EVALUACION_FIBE'` | Traducción legible a vocabulario institucional municipal sin cadenas `SNAKE_CASE` en la interfaz. | Salidas exactas verificadas en `estadoUtils.test.ts`: `'Derivación a Asistencia Social (DGRD — Ficha FIBE)'`, `'Pendiente'`, `'En evaluación FIBE'`. | APROBADO | 02/12/2026 00:12 | - | feat(asistencia-social): agregar contrato y elegibilidad para derivacion post-incidente (HU-25) |
| **TC-H25-WEB-13** | Control de acceso RBAC por permiso `asistencia_social:crear` en cliente (`usePuedeDerivarAsistenciaSocial`) y endpoint API (`401` / `403` / `404`) (CA-7) | Seguridad / RBAC | Hook / API HTTP | Crítica | Usuario sin permiso `asistencia_social:crear` (ej. `Call Center`) y solicitudes sin token / UUID inexistente hacia `http://localhost:3001`. | `POST /api/incidentes/{id}/asistencia-social` sin token, con JWT `callcenter@valdivia.cl` y con UUID inexistente `99999999-...` | Cliente oculta botón sin permiso; API responde `401` sin JWT, `403` sin `asistencia_social:crear` y `404` si el incidente no existe. | Verificado en vivo: API retorna `401`, `403` (`"No cuenta con el permiso requerido: asistencia_social:crear"`) y `404`. | APROBADO | 02/12/2026 00:12 | - | feat(mando): habilitar derivacion a Asistencia Social en incidentes resueltos (HU-25) |
| **TC-H25-WEB-14** | Cumplimiento de estándares visuales (`GEMINI.md`), análisis estático ESLint (`0` errores) y flujo E2E de componentes | Calidad / E2E / UI | Estático / E2E | Media | Ejecución de `npm run lint` y `FlujoDerivacionSocialPostIncidente.test.tsx`. | `npm run lint` y flujo Tarjeta `RESUELTO` → Modal → POST → Toast → actualización reactiva | `0` errores/warnings en ESLint; esquinas rectas (`border-radius: 0px`), iconografía `lucide-react` y flujo E2E completo aprobado en entorno aislado. | ESLint finaliza con código 0 (`0` errores, `0` warnings) y `FlujoDerivacionSocialPostIncidente.test.tsx` aprueba en `537ms`. | APROBADO | 02/12/2026 00:12 | - | test(mando): agregar pruebas unitarias, de componentes y flujo E2E para HU-25 |

---

## 4. Bloque TSV

````tsv
ID Caso	Título del Caso de Prueba	Tipo de Prueba	Nivel	Prioridad	Precondición	Datos de Prueba (Payload / Headers / Query)	Resultado Esperado	Resultado Obtenido	Estado	Fecha / Hora Ejecución	Fecha / Hora Re-Test	Solución / Commit
BUG-H25-WEB-01	Persistencia y lectura del campo eventoAsistenciaSocial desde GET /api/incidentes, GET /api/incidentes/{id} y incidente:actualizado tras recarga	Integración / Contrato API	Servicio / Hook / UI	Crítica	Incidente RESUELTO con evento social vinculado retornado por sgrai-api como eventoAsistenciaSocial.	Respuesta API: { "eventoAsistenciaSocial": { "id": "...", "codigo": "AS-2026-0001", "estado": "ASIGNADO" } }	El frontend lee eventoAsistenciaSocial, muestra chip Derivado FIBE, oculta el botón de derivación y conserva el estado tras recargar() / cargarDetalle().	El cliente solo lee asistenciaSocial; recargar() y cargarDetalle() borran el estado derivado optimista y reactivan el botón de derivación.	ABIERTO	02/12/2026 00:12	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H25-WEB-02	Alineación de derivarIncidenteAAsistenciaSocial con esquema OpenAPI real (accion, data, hito) y regeneración de api-generated.d.ts	Integración / Contrato OpenAPI	DAL / Estático	Crítica	Spec OpenAPI activo en http://localhost:3001/openapi.json con DerivarAsistenciaSocialIncidenteResponse.	Respuesta real POST /api/incidentes/{id}/asistencia-social: { "message": "...", "accion": "CREADO", "data": { ... }, "hito": { ... } }	src/types/api-generated.d.ts regenerado; servicio tipado sin casteos as unknown as, extrayendo accion y hito desde la raíz del JSON.	api-generated.d.ts no contiene el endpoint; el servicio busca inner.hitoRegistrado dentro de data, retornando siempre hitoRegistrado: null.	ABIERTO	02/12/2026 00:12	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H25-WEB-03	Consistencia de límite máximo y validación de campo observaciones en ModalDerivarAsistenciaSocial y esquema Zod	Validación / Formularios	Componente / Schema	Alta	Modal ModalDerivarAsistenciaSocial abierto sobre incidente RESUELTO elegible.	Texto de observaciones de longitud 650 caracteres (entre 501 y 1000)	Límite unificado entre <textarea maxLength>, contador visual y derivarAsistenciaSocialSchema conforme al OpenAPI (1000 o 500 consistente).	<textarea> permite 1000 caracteres, el contador muestra 650/500 caracteres y Zod rechaza el envío superando 500.	ABIERTO	02/12/2026 00:12	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H25-WEB-04	Renderizado de bitacoraHitos en IncidenteDetalleDrawer (CA-6) y filtrado por incidenteId en MisionDetalleModal	Funcional / WebSocket	Componente / Modal	Alta	Incidente RESUELTO derivado con hito DERIVACION_ASISTENCIA_SOCIAL en bitacoraHitos y MisionDetalleModal abierto en otra misión.	GET /api/incidentes/{id} con bitacoraHitos: [{ hito: 'DERIVACION_ASISTENCIA_SOCIAL', ... }] y evento socket para otro incidenteId	El detalle del incidente muestra su bitácora con el hito de derivación y MisionDetalleModal solo recarga cuando incId pertenece a la misión abierta.	IncidenteDetalleDrawer no renderiza bitacoraHitos; MisionDetalleModal recarga ante eventos sociales de cualquier incidente.	ABIERTO	02/12/2026 00:12	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H25-WEB-05	Aislamiento independiente de prueba unitaria useEventosAsistenciaSocial.test.ts al ejecutar npm test -- -t "HU-25"	Calidad de Pruebas / CI	Unitario	Media	Ejecución filtrada de Vitest con -t "HU-25" omitiendo tests previos del archivo.	Comando: npm test -- src/hooks/__tests__/useEventosAsistenciaSocial.test.ts -t "HU-25"	La prueba crea su propio vi.spyOn y aprueba tanto en corrida completa como en ejecución filtrada/aislada.	Falla con TypeError: vi.mocked(...).mockResolvedValueOnce is not a function en línea 316 al ejecutarse sin contaminación previa.	ABIERTO	02/12/2026 00:12	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H25-WEB-06	Navegación dinámica a estado en panel social, reinicio de modal por key, consistencia documental y actualización con develop	Estándares / Documentación / UI	Repositorio / UI	Media	Revisión de IncidenteDetalleDrawer, docs/manuals/H25-*, docs/api/asistencia-social.md, H25-secuencia.puml y estado Git vs develop.	Evento en estado EN_EVALUACION_FIBE; links de manual; rutas /api/asistencia-social vs /api/eventos-atp/asistencia-social; npx tsc --noEmit	Enlace usa estado real del evento, modal reinicia por key, docs usan links relativos y HTTP 409/rutas reales, rama al día con develop.	Link fijo a ?estado=ASIGNADO, docs con file:///home/zetastormy/..., HTTP 422 y ruta inexistente /api/asistencia-social (404), 147 commits detrás de develop.	ABIERTO	02/12/2026 00:12	(Pendiente)	Pendiente (Rechazado en Code Review)
TC-H25-WEB-01	Habilitación de botón "Derivar a Asistencia Social" y badge de damnificados en tarjeta RESUELTO con personasAfectadas > 0 o marca FIBE (CA-1)	Funcional / UI	Componente	Crítica	Tarjeta IncidenteCard en columna RESUELTO con puedeDerivarAsistenciaSocial = true y sin derivación activa.	estado: 'RESUELTO', personasAfectadas: 3, requiereAsistenciaSocial: false	Muestra chip 3 damnificados y botón activo Derivar a Asistencia Social con ícono HeartHandshake.	Botón y badge renderizados correctamente; al hacer clic ejecuta onDerivarAsistenciaSocial con el incidente.	APROBADO	02/12/2026 00:12	-	feat(mando): habilitar derivacion a Asistencia Social en incidentes resueltos (HU-25)
TC-H25-WEB-02	Ocultamiento del botón "Derivar a Asistencia Social" en incidentes RESUELTO sin afectación y en estados no resueltos (CA-1)	Regla de Negocio / UI	Componente / Unitario	Alta	Evaluación en IncidenteCard y evaluarElegibilidadDerivacionSocial.	Caso A: RESUELTO, personasAfectadas: 0, requiereAsistenciaSocial: false. Caso B: EN_ATENCION, personasAfectadas: 4, requiereAsistenciaSocial: true.	En ambos casos el botón Derivar a Asistencia Social no se renderiza y elegible retorna false.	Botón excluido del DOM en ambos casos; evaluarElegibilidadDerivacionSocial retorna elegible: false.	APROBADO	02/12/2026 00:12	-	feat(asistencia-social): agregar contrato y elegibilidad para derivacion post-incidente (HU-25)
TC-H25-WEB-03	Banner de derivación en IncidenteDetalleDrawer para incidente RESUELTO elegible y supresión de botón duplicado "Crear Evento FIBE" en cabecera	Funcional / UX	Componente	Alta	IncidenteDetalleDrawer abierto sobre incidente RESUELTO con personasAfectadas: 3 y requiereAsistenciaSocial: true.	GET /api/incidentes/{id} mockeado con estado: 'RESUELTO', personasAfectadas: 3, requiereAsistenciaSocial: true	Se muestra banner-derivar-asistencia-social con botón Derivar a Asistencia Social y se oculta Crear Evento FIBE en IncidenteDetalleHeader.	Banner de derivación visible y enlace duplicado Crear Evento FIBE ocultado correctamente cuando estado === 'RESUELTO'.	APROBADO	02/12/2026 00:12	-	feat(mando): habilitar derivacion a Asistencia Social en incidentes resueltos (HU-25)
TC-H25-WEB-04	Consolidación de elegibilidad social desde informe final de terreno REPORTE_CUADRILLA (H68) o VERIFICACION_CIERRE (H39)	Lógica de Negocio	Unitario	Alta	Incidente RESUELTO con campos raíz en cero pero reporte de cierre en terreno con afectación social.	reportesEvaluacionTerreno: [{ tipoReporte: 'REPORTE_CUADRILLA', personasAfectadas: 2, requiereAsistenciaSocial: true }]	evaluarElegibilidadDerivacionSocial consolida personasAfectadas: 2, requiereAsistenciaSocial: true y elegible: true.	Función consolida correctamente el conteo y marca FIBE desde los reportes de cierre de cuadrilla/patrulla.	APROBADO	02/12/2026 00:12	-	feat(asistencia-social): agregar contrato y elegibilidad para derivacion post-incidente (HU-25)
TC-H25-WEB-05	Carga y filtrado exclusivo de profesionales ASISTENTE_SOCIAL en estado disponible en SelectorAsistenteSocialDisponible (CA-2)	Funcional / Regla de Negocio	Componente / Integración	Crítica	Modal ModalDerivarAsistenciaSocial abierto; nómina con profesionales disponible y en_terreno.	Query GET /api/personal?rolCodigo=ASISTENTE_SOCIAL&estadoOperativo=disponible	El selector lista exclusivamente a Camila Soto Méndez (disponible) y excluye a Luis Paredes (en_terreno); botón confirmar deshabilitado sin selección.	Selector consulta endpoint con parámetros correctos, filtra estrictamente estadoOperativo === 'disponible' y mantiene botón deshabilitado hasta seleccionar radio.	APROBADO	02/12/2026 00:12	-	feat(mando): habilitar derivacion a Asistencia Social en incidentes resueltos (HU-25)
TC-H25-WEB-06	Aviso preventivo de actualización (upsert PENDIENTE -> ASIGNADO) y envío válido desde ModalDerivarAsistenciaSocial (CA-3)	Funcional / UI	Componente	Alta	Incidente RESUELTO con evento previo PENDIENTE en memoria y profesional disponible seleccionado.	Selección radio asoc-1 + observaciones: 'Priorizar grupo familiar con niños'	Modal exhibe aviso amarillo de evento PENDIENTE y ejecuta derivarIncidenteAAsistenciaSocial con incidenteId, asistenteSocialId y observaciones.	Aviso visible; servicio invocado con payload saneado y cierre limpio del modal tras onDerivado.	APROBADO	02/12/2026 00:12	-	feat(mando): habilitar derivacion a Asistencia Social en incidentes resueltos (HU-25)
TC-H25-WEB-07	Captura de conflicto HTTP 409 Conflict, despliegue de alerta accesible y recarga automática de nómina de disponibles	Concurrencia / Resiliencia	Componente / Servicio	Alta	Asistente social seleccionado pasa a no disponible concurrentemente antes de confirmar.	Respuesta HTTP 409 con { message: 'El profesional ya no se encuentra disponible' }	Modal captura AsistenciaSocialServiceError(409), muestra alerta role="alert" y recarga el selector de disponibles.	Alerta roja renderizada con mensaje exacto y recargar() ejecutado automáticamente en SelectorAsistenteSocialDisponible.	APROBADO	02/12/2026 00:12	-	feat(mando): habilitar derivacion a Asistencia Social en incidentes resueltos (HU-25)
TC-H25-WEB-08	Cumplimiento estricto de Regla de Negocio §3.5: ausencia de módulos o referencias a "Albergues" o "DIDECO" (CA-4)	Regla de Negocio / Cumplimiento	Componente / E2E / Doc	Crítica	Renderizado de ModalDerivarAsistenciaSocial, flujo E2E e inspección de componentes/documentos HU-25.	Inspección de DOM renderizado y búsqueda en ModalDerivarAsistenciaSocial, IncidenteCard, IncidenteDetalleDrawer y docs H25	Cero menciones operativas a módulos de albergues ni integración DIDECO; orientación exclusiva a Ficha FIBE y DGRD.	Verificado en pruebas y grep estático: sin módulos de albergues ni DIDECO; mensajes aluden exclusivamente a FIBE / DGRD.	APROBADO	02/12/2026 00:12	-	feat(mando): habilitar derivacion a Asistencia Social en incidentes resueltos (HU-25)
TC-H25-WEB-09	Suscripción WebSocket multi-sala, normalización de payload y deduplicación para asistencia_social:creada y asistencia_social:actualizada (CA-5)	Tiempo Real / WebSocket	Hook / Unitario	Crítica	Montaje de useEncargadoKanbanSocket con enabled: true.	Emisión duplicada de asistencia_social:creada en <4000 ms y payload snake_case en asistencia_social:actualizada	Se suscribe a encargado, sala:encargados y mapa; normaliza snake_case/camelCase y descarta duplicados dentro de 4000 ms.	Callbacks invocados 1 sola vez ante duplicados; campos incidente_id, asistente_social_id y asistente_social_nombre normalizados.	APROBADO	02/12/2026 00:12	-	feat(socket): suscribir eventos asistencia_social:creada y actualizada en tiempo real (HU-25)
TC-H25-WEB-10	Sincronización reactiva de bandeja social en useEventosAsistenciaSocial ante asistencia_social:creada con filtro por defecto Todos los estados	Tiempo Real / UX	Hook / Componente	Alta	AsistenciaSocialClient y useEventosAsistenciaSocial montados con filtro inicial sin estado (undefined).	Carga inicial de AsistenciaSocialClient y recepción de payload en useEventosAsistenciaSocial	Filtro por defecto inicia en "Todos los estados" (estado: undefined) y agrega/actualiza eventos recibidos vía Socket.io.	selectEstado.value === '' verificado por test; eventos agregados y actualizados en memoria sin recargar página.	APROBADO	02/12/2026 00:12	-	feat(asistencia-social): establecer Todos los estados como filtro por defecto en bandeja social
TC-H25-WEB-11	Notificación Toast institucional deduplicada (asistencia_social, HeartHandshake) tras derivación exitosa y evento socket	Feedback / UI	Componente / Toast	Alta	Confirmación de derivación en KanbanBoard o IncidenteDetalleDrawer acompañada de evento socket asistencia_social:creada.	Toast con icon: 'asistencia_social' y dedupKey: 'asoc-creada:<id>'	Renderiza ícono HeartHandshake en ToastItem y evita toasts duplicados entre respuesta POST y Socket.io.	Toast renderizado con título Derivación a Asistencia Social y clave compartida asoc-creada:<id>.	APROBADO	02/12/2026 00:12	-	feat(mando): habilitar derivacion a Asistencia Social en incidentes resueltos (HU-25)
TC-H25-WEB-12	Formateo amigable de hito DERIVACION_ASISTENCIA_SOCIAL y estados sociales sin exposición de enums crudos (CA-6)	Calidad UI / Formateadores	Unitario	Media	Invocación de formatearHitoBitacora y formatearEstado sobre valores de HU-25.	Inputs: 'DERIVACION_ASISTENCIA_SOCIAL', 'ASISTENCIA_SOCIAL_ASIGNADA', 'PENDIENTE', 'EN_EVALUACION_FIBE'	Traducción legible a vocabulario institucional municipal sin cadenas SNAKE_CASE en la interfaz.	Salidas exactas verificadas en estadoUtils.test.ts: 'Derivación a Asistencia Social (DGRD — Ficha FIBE)', 'Pendiente', 'En evaluación FIBE'.	APROBADO	02/12/2026 00:12	-	feat(asistencia-social): agregar contrato y elegibilidad para derivacion post-incidente (HU-25)
TC-H25-WEB-13	Control de acceso RBAC por permiso asistencia_social:crear en cliente (usePuedeDerivarAsistenciaSocial) y endpoint API (401 / 403 / 404) (CA-7)	Seguridad / RBAC	Hook / API HTTP	Crítica	Usuario sin permiso asistencia_social:crear (ej. Call Center) y solicitudes sin token / UUID inexistente hacia http://localhost:3001.	POST /api/incidentes/{id}/asistencia-social sin token, con JWT callcenter@valdivia.cl y con UUID inexistente 99999999-...	Cliente oculta botón sin permiso; API responde 401 sin JWT, 403 sin asistencia_social:crear y 404 si el incidente no existe.	Verificado en vivo: API retorna 401, 403 ("No cuenta con el permiso requerido: asistencia_social:crear") y 404.	APROBADO	02/12/2026 00:12	-	feat(mando): habilitar derivacion a Asistencia Social en incidentes resueltos (HU-25)
TC-H25-WEB-14	Cumplimiento de estándares visuales (GEMINI.md), análisis estático ESLint (0 errores) y flujo E2E de componentes	Calidad / E2E / UI	Estático / E2E	Media	Ejecución de npm run lint y FlujoDerivacionSocialPostIncidente.test.tsx.	npm run lint y flujo Tarjeta RESUELTO -> Modal -> POST -> Toast -> actualización reactiva	0 errores/warnings en ESLint; esquinas rectas (border-radius: 0px), iconografía lucide-react y flujo E2E completo aprobado en entorno aislado.	ESLint finaliza con código 0 (0 errores, 0 warnings) y FlujoDerivacionSocialPostIncidente.test.tsx aprueba en 537ms.	APROBADO	02/12/2026 00:12	-	test(mando): agregar pruebas unitarias, de componentes y flujo E2E para HU-25
````

---

## 5. Guía de Ejecución Paso a Paso y Evidencias Técnicas Replicables

### 5.1. Ejecución de Suites Automatizadas con Vitest

#### Comando 1: Ejecución filtrada por `HU-25` (Reproducción de `BUG-H25-WEB-05`)
```bash
npm test -- src/hooks/__tests__/useEventosAsistenciaSocial.test.ts -t "HU-25"
```

**Resultado obtenido en consola:**
```text
 RUN  v3.2.7 /home/ds2fery/Documentos/Proyecto/sgrai-uach/web

 ❯ src/hooks/__tests__/useEventosAsistenciaSocial.test.ts (7 tests | 1 failed | 6 skipped) 11ms
   ↓ useEventosAsistenciaSocial > debe cargar la lista de eventos inicialmente
   ↓ useEventosAsistenciaSocial > debe agregar reactivamente un nuevo evento cuando se recibe por Socket.io
   ↓ useEventosAsistenciaSocial > debe actualizar reactivamente el estado a ASIGNADO cuando recibe asistencia_social:actualizada por Socket.io
   ↓ useEventosAsistenciaSocial > no inserta en la bandeja PENDIENTE un evento recibido por asistencia_social:creada con estado ASIGNADO
   ↓ useEventosAsistenciaSocial > normaliza detallesEvaluacion al recibir asistencia_social:creada por Socket.io (caso 5 integrantes, 2 niños, 1 discapacidad)
   ↓ useEventosAsistenciaSocial > preserva detallesEvaluacion existente si asistencia_social:actualizada omite el campo
   × useEventosAsistenciaSocial > HU-25: soporta payload envuelto { evento } en asistencia_social:creada y actualiza/remueve evento PENDIENTE al pasar a ASIGNADO 8ms
     → vi.mocked(...).mockResolvedValueOnce is not a function

 FAIL  src/hooks/__tests__/useEventosAsistenciaSocial.test.ts > useEventosAsistenciaSocial > HU-25: soporta payload envuelto { evento } en asistencia_social:creada y actualiza/remueve evento PENDIENTE al pasar a ASIGNADO
TypeError: vi.mocked(...).mockResolvedValueOnce is not a function
 ❯ src/hooks/__tests__/useEventosAsistenciaSocial.test.ts:316:71
```

También reproducible globalmente con:
```bash
npm test -- -t "HU-25"
```
**Resultado obtenido:**
```text
 Test Files  1 failed | 8 passed | 127 skipped (136)
      Tests  1 failed | 11 passed | 992 skipped (1004)
   Duration  21.64s
```

#### Comando 2: Ejecución consolidada de las 10 suites asociadas a HU-25
```bash
npx vitest run \
  src/lib/utils/__tests__/asistenciaSocialIncidenteUtils.test.ts \
  src/lib/utils/__tests__/estadoUtils.test.ts \
  src/services/__tests__/asistenciaSocialService.test.ts \
  src/hooks/__tests__/useEncargadoKanbanSocket.test.ts \
  src/hooks/__tests__/useEventosAsistenciaSocial.test.ts \
  src/components/asistencia-social/__tests__/AsistenciaSocialClient.test.tsx \
  src/components/mando/__tests__/IncidenteCard.test.tsx \
  src/components/mando/__tests__/IncidenteDetalleDrawer.test.tsx \
  src/components/mando/__tests__/ModalDerivarAsistenciaSocial.test.tsx \
  src/components/mando/__tests__/FlujoDerivacionSocialPostIncidente.test.tsx
```

**Resultado obtenido en consola:**
```text
 RUN  v3.2.7 /home/ds2fery/Documentos/Proyecto/sgrai-uach/web

 ✓ src/lib/utils/__tests__/estadoUtils.test.ts (25 tests) 37ms
 ✓ src/services/__tests__/asistenciaSocialService.test.ts (13 tests) 30ms
 ✓ src/hooks/__tests__/useEncargadoKanbanSocket.test.ts (19 tests) 85ms
 ✓ src/lib/utils/__tests__/asistenciaSocialIncidenteUtils.test.ts (9 tests) 19ms
 ✓ src/hooks/__tests__/useEventosAsistenciaSocial.test.ts (7 tests)
 ✓ src/components/mando/__tests__/IncidenteCard.test.tsx (20 tests) 625ms
 ✓ src/components/mando/__tests__/FlujoDerivacionSocialPostIncidente.test.tsx (1 test) 537ms
 ✓ src/components/mando/__tests__/ModalDerivarAsistenciaSocial.test.tsx (3 tests) 687ms
 ✓ src/components/asistencia-social/__tests__/AsistenciaSocialClient.test.tsx (7 tests) 1009ms
 ✓ src/components/mando/__tests__/IncidenteDetalleDrawer.test.tsx (26 tests) 2052ms

 Test Files  10 passed (10)
      Tests  130 passed (130)
   Duration  5.74s
```

#### Comando 3: Ejecución completa del repositorio
```bash
npm test
```

**Resultado obtenido en consola:**
```text
 Test Files  136 passed (136)
      Tests  1004 passed (1004)
   Duration  29.20s
```

---

### 5.2. Verificación Estática (ESLint y TypeScript)

#### Comando 4: Análisis estático ESLint sobre el repositorio y módulos de HU-25
```bash
npm run lint
```
**Resultado obtenido:** `Exit code: 0` (`0` errores, `0` warnings).

```bash
npx eslint \
  src/types/asistenciaSocial.ts \
  src/services/asistenciaSocialService.ts \
  src/services/incidentesService.ts \
  src/lib/utils/asistenciaSocialIncidenteUtils.ts \
  src/lib/utils/estadoUtils.ts \
  src/hooks/usePuedeDerivarAsistenciaSocial.ts \
  src/hooks/useEncargadoKanbanSocket.ts \
  src/hooks/useEventosAsistenciaSocial.ts \
  src/hooks/useIncidentesKanban.ts \
  src/components/asistencia-social/AsistenciaSocialClient.tsx \
  src/components/asistencia-social/AsistenciaSocialFiltros.tsx \
  src/components/asistencia-social/ModalAsignarAsistenteSocial.tsx \
  src/components/asistencia-social/SelectorAsistenteSocialDisponible.tsx \
  src/components/mando/IncidenteCard.tsx \
  src/components/mando/IncidenteDetalleDrawer.tsx \
  src/components/mando/KanbanBoard.tsx \
  src/components/mando/KanbanColumn.tsx \
  src/components/mando/ModalDerivarAsistenciaSocial.tsx \
  src/components/mando/drawer/IncidenteDetalleHeader.tsx \
  src/components/mando/mision/MisionDetalleModal.tsx \
  src/components/ui/Toast.tsx \
  src/components/ui/ToastItem.tsx
```
**Resultado obtenido:** `Exit code: 0` (`0` errores, `0` warnings).

#### Comando 5: Chequeo estricto de tipos TypeScript (`npx tsc --noEmit`)
```bash
npx tsc --noEmit
```
**Resultado obtenido:** `Exit code: 2` (`Found 10 errors in 4 files`, todos sobre rutas inexistentes en `.next/types/` heredadas respecto a `develop`, ej. `.next/types/app/(gestion)/gestion/admin/eventos-atp/nuevo/page.ts` y `.next/types/validator.ts`; `0` errores dentro de `src/`).

---

### 5.3. Pruebas de Contrato e Integración HTTP (cURL contra `sgrai-api` en vivo)

#### Obtención de tokens JWT de prueba (`Encargado` y `Call Center`)
```bash
curl -sS -X POST "http://localhost:3001/api/seguridad/login" \
  -H "Content-Type: application/json" \
  -d '{"identificador":"encargado@valdivia.cl","password":"Valdivia2026!"}'
```

#### Escenario A: Verificación del campo real `eventoAsistenciaSocial` en `GET /api/incidentes` (Evidencia `BUG-H25-WEB-01`)
```bash
curl -i -sS -X GET "http://localhost:3001/api/incidentes?estado=RESUELTO&limit=1" \
  -H "Authorization: Bearer <TOKEN_ENCARGADO>"
```
**Respuesta HTTP/JSON real (`200 OK`):**
```json
{
  "message": "Listado de incidentes obtenido exitosamente",
  "data": [
    {
      "id": "a1000000-0000-4000-8000-000000000006",
      "codigo": "INC-2026-0006",
      "codigoSeguimiento": "10000006",
      "tipoAfectacion": "Inundación",
      "descripcion": "Desobstrucción de colector principal y extracción de agua mediante motobomba, vía habilitada al 100%",
      "direccion": "Av. Pedro Montt 1100, Valdivia",
      "latitud": -39.831,
      "longitud": -73.238,
      "estado": "RESUELTO",
      "prioridad": "MEDIA",
      "requiereAsistenciaSocial": false,
      "personasAfectadas": 0,
      "eventoAsistenciaSocial": null,
      "delegacionNombre": "Delegación Municipal Sur",
      "totalMisiones": 1,
      "faenasCuadrillaCompletadas": true,
      "creadoEn": "2026-11-26T14:58:39.227Z",
      "actualizadoEn": "2026-11-26T18:58:39.227Z"
    }
  ],
  "meta": {
    "total": 4,
    "page": 1,
    "limit": 1,
    "totalPages": 4,
    "hasNext": true,
    "hasPrev": false
  }
}
```
*Nota técnica:* La propiedad retornada es `eventoAsistenciaSocial` (no existe `asistenciaSocial`). En `GET /api/incidentes/a1000000-0000-4000-8000-000000000006` se confirma además la presencia de `eventoAsistenciaSocial` y `bitacoraHitos`.

#### Escenario B: Consulta de nómina de asistentes sociales disponibles (`TC-H25-WEB-05`)
```bash
curl -i -sS -X GET "http://localhost:3001/api/personal?rolCodigo=ASISTENTE_SOCIAL&estadoOperativo=disponible" \
  -H "Authorization: Bearer <TOKEN_ENCARGADO>"
```
**Respuesta HTTP/JSON real (`200 OK`):**
```json
{
  "data": [],
  "meta": {
    "total": 0,
    "page": 1,
    "limit": 20,
    "totalPages": 0,
    "hasNext": false,
    "hasPrev": false
  }
}
```

#### Escenario C: Verificación RBAC sin autenticación (`401`) y sin permiso `asistencia_social:crear` (`403`) (`TC-H25-WEB-13`)
```bash
curl -i -sS -X POST "http://localhost:3001/api/incidentes/a1000000-0000-4000-8000-000000000006/asistencia-social" \
  -H "Content-Type: application/json" \
  -d '{"asistenteSocialId":"00000000-0000-4000-8000-000000000019"}'
```
**Respuesta HTTP/JSON real (`401 Unauthorized`):**
```json
{
  "message": "Se requiere cabecera de autenticación Authorization: Bearer <token> o X-User-Id."
}
```

```bash
curl -i -sS -X POST "http://localhost:3001/api/incidentes/a1000000-0000-4000-8000-000000000006/asistencia-social" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN_CALL_CENTER>" \
  -d '{"asistenteSocialId":"00000000-0000-4000-8000-000000000019"}'
```
**Respuesta HTTP/JSON real (`403 Forbidden`):**
```json
{
  "message": "No cuenta con el permiso requerido: asistencia_social:crear"
}
```

#### Escenario D: Reglas de elegibilidad y código HTTP real `409 Conflict` vs documentación (`BUG-H25-WEB-02` / `BUG-H25-WEB-06`)
```bash
curl -i -sS -X POST "http://localhost:3001/api/incidentes/a1000000-0000-4000-8000-000000000006/asistencia-social" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN_ENCARGADO>" \
  -d '{"asistenteSocialId":"00000000-0000-4000-8000-000000000019"}'
```
**Respuesta HTTP/JSON real (`409 Conflict`):**
```json
{
  "message": "El incidente resuelto no registra personas afectadas ni marca de requerimiento de asistencia social (FIBE)."
}
```

```bash
curl -i -sS -X POST "http://localhost:3001/api/incidentes/a1000000-0000-4000-8000-000000000001/asistencia-social" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN_ENCARGADO>" \
  -d '{"asistenteSocialId":"00000000-0000-4000-8000-000000000019"}'
```
**Respuesta HTTP/JSON real (`409 Conflict`):**
```json
{
  "message": "Solo es posible derivar incidentes en estado RESUELTO (estado actual: 'REPORTADO')."
}
```

#### Escenario E: Validación de rutas de eventos sociales y recurso inexistente (`404 Not Found`)
```bash
curl -i -sS -X POST "http://localhost:3001/api/incidentes/99999999-9999-4999-8999-999999999999/asistencia-social" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN_ENCARGADO>" \
  -d '{"asistenteSocialId":"00000000-0000-4000-8000-000000000019"}'
```
**Respuesta HTTP/JSON real (`404 Not Found`):**
```json
{
  "message": "No se encontró ningún incidente con el identificador proporcionado."
}
```

```bash
curl -i -sS -X GET "http://localhost:3001/api/asistencia-social" \
  -H "Authorization: Bearer <TOKEN_ENCARGADO>"
```
**Respuesta obtenida:** `HTTP/1.1 404 Not Found` (mientras `GET /api/eventos-atp/asistencia-social?pagina=1&limite=2` responde `HTTP/1.1 200 OK`, evidenciando la discrepancia en `docs/api/asistencia-social.md` §4).

---

## 6. Matriz de Trazabilidad de Criterios de Aceptación (HU-25)

| Criterio de Aceptación (CA) | Casos de Prueba Vinculados | Estado QA | Observación Técnica de Auditoría |
| :--- | :--- | :---: | :--- |
| **CA-1:** En incidentes `RESUELTO` con `personas_afectadas > 0` o `requiere_asistencia_social = true`, habilitar botón 'Derivar a Asistencia Social'. | `TC-H25-WEB-01`, `TC-H25-WEB-02`, `TC-H25-WEB-03`, `TC-H25-WEB-04`, `BUG-H25-WEB-01` | **Observado** | La lógica condicional en `IncidenteCard`, `IncidenteDetalleDrawer` y `evaluarElegibilidadDerivacionSocial` funciona ante objetos mock, pero el botón permanece activo tras derivar al recargar porque `sgrai-api` retorna `eventoAsistenciaSocial` en lugar de `asistenciaSocial`. |
| **CA-2:** Al presionar el botón, abrir modal con selector de profesionales con rol `ASISTENTE_SOCIAL` en estado `disponible`. | `TC-H25-WEB-05`, `TC-H25-WEB-07` | **Cumple** | `ModalDerivarAsistenciaSocial` y `SelectorAsistenteSocialDisponible` consultan `GET /api/personal?rolCodigo=ASISTENTE_SOCIAL&estadoOperativo=disponible` y excluyen profesionales no disponibles. |
| **CA-3:** Al confirmar asignación, la API crea/actualiza `evento_asistencia_social` en estado `ASIGNADO` copiando contacto y dirección del incidente. | `TC-H25-WEB-06`, `BUG-H25-WEB-02`, `BUG-H25-WEB-03` | **Observado** | `derivarIncidenteAAsistenciaSocial` usa contrato desalineado con OpenAPI (`hitoRegistrado`/`inner.accion` en lugar de `accion`/`hito` en raíz) y `ModalDerivarAsistenciaSocial` presenta contradicción de límite en `observaciones` (500 vs 1000). |
| **CA-4:** Sin referencia a módulos de 'Albergues' (Regla §3.5: derivación exclusiva a FIBE / DGRD). | `TC-H25-WEB-08` | **Cumple** | Cero menciones operativas a Albergues o DIDECO en componentes, pruebas y documentación de HU-25. |
| **CA-5:** Emisión en tiempo real de evento WebSocket `asistencia_social:creada` a salas `asistente_social` y `encargado`. | `TC-H25-WEB-09`, `TC-H25-WEB-10`, `TC-H25-WEB-11`, `BUG-H25-WEB-05` | **Observado** | `useEncargadoKanbanSocket` y `useEventosAsistenciaSocial` procesan `asistencia_social:creada` y `asistencia_social:actualizada` con deduplicación, pero la prueba `HU-25` de `useEventosAsistenciaSocial.test.ts` falla en ejecución aislada (`-t "HU-25"`). |
| **CA-6:** El incidente debe reflejar en su bitácora (`mision_hito`) el evento de derivación social y el profesional asignado. | `TC-H25-WEB-12`, `BUG-H25-WEB-02`, `BUG-H25-WEB-04` | **Observado** | `estadoUtils.ts` formatea `DERIVACION_ASISTENCIA_SOCIAL`, pero `IncidenteDetalleDrawer` no renderiza `bitacoraHitos`, `derivarIncidenteAAsistenciaSocial` pierde `hito` al leer `hitoRegistrado` y `MisionDetalleModal` recarga sin filtrar `incidenteId`. |
| **CA-7:** El endpoint debe requerir el permiso RBAC `asistencia_social:crear`. | `TC-H25-WEB-13` | **Cumple** | Validado en cliente (`usePuedeDerivarAsistenciaSocial`) y en `sgrai-api` (`401` sin JWT, `403` ante rol `Call Center` sin `asistencia_social:crear`). |

