# Informe de Auditoría Técnica y Casos de Prueba QA — HU-25: Asignación de Asistente Social a Incidente Resuelto (Frontend / Web)

**Proyecto:** SGRAI — Sistema de Gestión de Recursos para Atención de Incidentes (Dirección de Gestión de Riesgos de Desastres, Municipalidad de Valdivia)  
**Repositorio:** `sgrai-web`  
**Rama Evaluada:** `feature/h25-asignar-asistencia-social-post-incidente`  
**Desarrollador Asignado:** Cristóbal Veas (`@zetastormy`)  
**Historia de Usuario:** HU-25 — *Como Encargado Quiero asignar un profesional del área social a un incidente resuelto tras constatar afectación a personas en el informe final de terreno Para iniciar inmediatamente el levantamiento de la Ficha Básica de Emergencia (FIBE) y la gestión de casos de vulnerabilidad por la DGRD sin demoras.*  
**Estado de Certificación QA:** `APROBADO (RE-TEST SUPERADO 100% — 20/20 CASOS APROBADOS)`  
**Fecha de Ejecución Inicial:** `02/12/2026 00:12`  
**Fecha de Re-Test:** `02/12/2026 18:48`

---

## 1. Resumen Ejecutivo de Auditoría Técnica y Ciclo de Re-Test

La presente auditoría de aseguramiento de calidad certifica la implementación de la historia de usuario **HU-25** en el cliente web institucional (`sgrai-web`), cubriendo la habilitación condicional de la derivación post-resolución en tarjetas Kanban y detalle de incidentes, el modal selector de asistentes sociales disponibles, la integración tipada con el endpoint `POST /api/incidentes/{id}/asistencia-social`, la suscripción WebSocket en tiempo real (`asistencia_social:creada` y `asistencia_social:actualizada`), el cumplimiento estricto de la regla de negocio §3.5 (exclusión de módulos de albergues/DIDECO en favor exclusivo de FIBE/DGRD), la visualización cronológica en bitácora (`bitacoraHitos`), el control RBAC (`asistencia_social:crear`) y la documentación técnica/manual de usuario.

Durante la auditoría inicial (`02/12/2026 00:12`), se evaluaron **20 casos de prueba** (`14` casos funcionales/no funcionales aprobados y `6` defectos reales abiertos: `2` críticos, `2` altos y `2` medios), quedando observada la integración frente al contrato OpenAPI en vivo de `sgrai-api` (`http://localhost:3001/openapi.json`).

En la fase de **Re-Test** (`02/12/2026 18:48`), tras sincronizar la rama con `origin/develop` e integrar los commits correctivos del desarrollador, se verificó la resolución íntegra de las 6 observaciones técnicas sin regresiones:

1. **Alineación completa de `eventoAsistenciaSocial` en servicios, utilidades, hooks y UI (`BUG-H25-WEB-01`):** `normalizarSocialIncidente` en `incidentesService.ts`, `evaluarElegibilidadDerivacionSocial` en `asistenciaSocialIncidenteUtils.ts`, `useEncargadoKanbanSocket.ts`, `useIncidentesKanban.ts` e `IncidenteDetalleDrawer.tsx` consumen y sincronizan `eventoAsistenciaSocial`, preservando el chip `Derivado FIBE` y el bloqueo del botón tras recargar.
2. **Regeneración de tipos OpenAPI y alineación del envelope `{ message, accion, data, hito }` (`BUG-H25-WEB-02`):** `src/types/api-generated.d.ts` fue regenerado con `/api/incidentes/{id}/asistencia-social`, `eventoAsistenciaSocial` y `bitacoraHitos`; `derivarIncidenteAAsistenciaSocial` consume `apiClient.POST` sin casteos de endpoint y extrae `accion` y `hito` desde la raíz JSON.
3. **Unificación de límite máximo de `1000` caracteres en `observaciones` (`BUG-H25-WEB-03`):** `derivarAsistenciaSocialSchema`, `<textarea maxLength={1000}>` y el contador `{observaciones.length}/1000 caracteres` quedan consistentes con `DerivarAsistenciaSocialIncidenteInput`.
4. **Renderizado de `bitacoraHitos` en detalle de incidente y filtrado en `MisionDetalleModal` (`BUG-H25-WEB-04`):** `IncidenteBitacoraSection` muestra los hitos consolidados (`DERIVACION_ASISTENCIA_SOCIAL`) en `IncidenteDetalleDrawer` y `MisionDetalleModal` filtra eventos WebSocket sociales por `incidenteIdRef` antes de recargar.
5. **Aislamiento independiente de pruebas Vitest filtradas (`BUG-H25-WEB-05`):** `useEventosAsistenciaSocial.test.ts` instancia `vi.spyOn` directamente en el caso HU-25, aprobando tanto en corrida aislada (`npm test -- -t "HU-25"`) como en la suite completa.
6. **Navegación dinámica por estado, reinicio de modal por `key`, consistencia documental y sincronización con `develop` (`BUG-H25-WEB-06`):** `IncidenteDetalleDrawer` enlaza `?estado=${encodeURIComponent(...)}`, los modales en Drawer y Kanban usan `key`, la documentación corrige código HTTP `409 Conflict`, rutas `/api/eventos-atp/asistencia-social` y enlaces relativos, y `npx tsc --noEmit` finaliza con `0` errores.

| Métrica de Calidad | Auditoría Inicial (`02/12/2026 00:12`) | Re-Test (`02/12/2026 18:48`) | Estado Final |
| :--- | :--- | :--- | :--- |
| **Total de Casos Evaluados** | **20** (`6` Defectos + `14` Casos) | **20** (`6` Defectos Corregidos + `14` Casos) | **20 / 20 Evaluados** |
| **Casos Aprobados (`APROBADO`)** | **14 / 20 (`70.0%`)** | **20 / 20 (`100%`)** | **100% Aprobado** |
| **Defectos Abiertos (`ABIERTO`)** | **6** (`2` Críticos, `2` Altos, `2` Medios) | **0** | **0 Defectos Abiertos** |
| **Pruebas Filtradas Vitest (`-t "HU-25"`)** | `1 failed \| 8 passed \| 127 skipped (136)` | `9 passed \| 162 skipped (171)` (`13/13` tests HU-25) | **100% Passing** |
| **Suites Consolidadas Vitest (HU-25)** | `10/10` archivos, `130/130` tests (mocks desalineados) | `14/14` archivos, `228/228` tests passing | **100% Passing** |
| **Suite Completa Vitest (`npm test`)** | `136/136` archivos, `1004/1004` tests | `171/171` archivos, `1298/1298` tests passing | **Sin Regresiones** |
| **Compilación TypeScript (`npx tsc --noEmit`)** | `10` errores `TS2307` en `.next/types/` | **`0` errores (`Exit code: 0`)** | **Cumple** |
| **Análisis Estático ESLint (`npx eslint` módulos HU-25 / `npm run lint`)** | `0` errores, `0` warnings | `0` errores, `0` warnings en 23 módulos HU-25 (`5` warnings previos de `develop` en repo global) | **Cumple** |

---

## 2. Registro Técnico de Defectos Verificados en Re-Test

### 2.1. `BUG-H25-WEB-01` (Severidad: Crítica — Resuelto) — Lectura, normalización y preservación de `eventoAsistenciaSocial` en incidentes y WebSocket
- **Estado:** `APROBADO`
- **Archivos verificados:**
  - `src/services/incidentesService.ts` (líneas 35, 56, 89, 100, 144–156)
  - `src/lib/utils/asistenciaSocialIncidenteUtils.ts` (líneas 23, 326, 357)
  - `src/hooks/useEncargadoKanbanSocket.ts` (líneas 57, 511–516)
  - `src/hooks/useIncidentesKanban.ts` (líneas 718–722, 1134–1137)
  - `src/components/mando/IncidenteDetalleDrawer.tsx` (líneas 1250–1258)
- **Commit de solución:** `fix(asistencia-social): regenerar tipos OpenAPI y alinear contrato eventoAsistenciaSocial/hito (BUG-H25-WEB-01, BUG-H25-WEB-02)`
- **Resolución verificada:** `incidentesService.ts` incorpora la utilidad `normalizarSocialIncidente`, mapeando `incidente.eventoAsistenciaSocial ?? incidente.asistenciaSocial ?? null` hacia ambas propiedades en `listar` y `obtenerDetalle`. De igual modo, `evaluarElegibilidadDerivacionSocial` lee priorizando `eventoAsistenciaSocial`, `useEncargadoKanbanSocket` propaga `eventoAsistenciaSocial` en `incidente:actualizado` y tanto `useIncidentesKanban` como `IncidenteDetalleDrawer` sincronizan ambos campos tras confirmar o recargar. Cubierto con pruebas de regresión en `asistenciaSocialIncidenteUtils.test.ts` e `IncidenteDetalleDrawer.test.tsx`.

---

### 2.2. `BUG-H25-WEB-02` (Severidad: Crítica — Resuelto) — Regeneración OpenAPI (`api-generated.d.ts`) y extracción real `{ message, accion, data, hito }` en `derivarIncidenteAAsistenciaSocial`
- **Estado:** `APROBADO`
- **Archivos verificados:**
  - `src/types/api-generated.d.ts` (líneas 1730, 1927, 2170, 7072–7160, 14501, 14629, 14872)
  - `src/services/asistenciaSocialService.ts` (líneas 609–674)
  - `src/services/__tests__/asistenciaSocialService.test.ts`
- **Commit de solución:** `fix(asistencia-social): regenerar tipos OpenAPI y alinear contrato eventoAsistenciaSocial/hito (BUG-H25-WEB-01, BUG-H25-WEB-02)`
- **Resolución verificada:** `src/types/api-generated.d.ts` fue regenerado desde el spec de `sgrai-api` incluyendo el endpoint `POST /api/incidentes/{id}/asistencia-social`, `DerivarAsistenciaSocialIncidenteResponse`, `eventoAsistenciaSocial` y `bitacoraHitos`. En `derivarIncidenteAAsistenciaSocial`, la llamada `apiClient.POST('/api/incidentes/{id}/asistencia-social', ...)` prescinde de casteos inseguros sobre la ruta/cuerpo y resuelve `accion = envelope.accion ?? inner?.accion ?? (statusNum === 200 ? 'ACTUALIZADO' : 'CREADO')` y `hitoRegistrado = envelope.hito ?? inner?.hitoRegistrado ?? envelope.hitoRegistrado ?? null`. Verificado con `13/13` tests aprobados en `asistenciaSocialService.test.ts`.

---

### 2.3. `BUG-H25-WEB-03` (Severidad: Alta — Resuelto) — Unificación de longitud máxima y contador de `observaciones` en `1000` caracteres
- **Estado:** `APROBADO`
- **Archivos verificados:**
  - `src/types/asistenciaSocial.ts` (líneas 341–358)
  - `src/components/mando/ModalDerivarAsistenciaSocial.tsx` (líneas 248, 254)
  - `src/components/mando/__tests__/ModalDerivarAsistenciaSocial.test.tsx`
- **Commit de solución:** `fix(mando): unificar limite 1000 en observaciones, mostrar bitacoraHitos y filtrar socket en mision (BUG-H25-WEB-03, BUG-H25-WEB-04)`
- **Resolución verificada:** `derivarAsistenciaSocialSchema` amplía la validación `.max(1000, 'Las observaciones no pueden superar los 1000 caracteres.')` y `ModalDerivarAsistenciaSocial.tsx` actualiza el contador visual a `{observaciones.length}/1000 caracteres`, quedando alineado con `maxLength={1000}` del `<textarea>` y el contrato OpenAPI de `sgrai-api`. Validado mediante la prueba `BUG-H25-WEB-03` en `ModalDerivarAsistenciaSocial.test.tsx`.

---

### 2.4. `BUG-H25-WEB-04` (Severidad: Alta — Resuelto) — Sección `IncidenteBitacoraSection` en `IncidenteDetalleDrawer` y filtrado por `incidenteIdRef` en `MisionDetalleModal`
- **Estado:** `APROBADO`
- **Archivos verificados:**
  - `src/components/mando/drawer/IncidenteBitacoraSection.tsx` (líneas 1–160)
  - `src/components/mando/IncidenteDetalleDrawer.tsx` (línea 1182)
  - `src/components/mando/mision/MisionDetalleModal.tsx` (líneas 55–60, 553)
- **Commit de solución:** `fix(mando): unificar limite 1000 en observaciones, mostrar bitacoraHitos y filtrar socket en mision (BUG-H25-WEB-03, BUG-H25-WEB-04)`
- **Resolución verificada:** Se implementó el componente `IncidenteBitacoraSection` (esquinas rectas `0px`, íconos `lucide-react` y formateadores amigables `formatearHitoBitacora` / `limpiarDescripcionBitacora`) integrado dentro de `IncidenteDetalleDrawer` para desplegar `detalle.bitacoraHitos` (incluido `DERIVACION_ASISTENCIA_SOCIAL`). Adicionalmente, `MisionDetalleModal` mantiene `incidenteIdRef` actualizado con `mision?.incidente?.id ?? null` y descarta eventos `asistencia_social:creada` / `asistencia_social:actualizada` cuando `!incId || !incidenteIdRef.current || incId !== incidenteIdRef.current`, evitando recargas innecesarias desde otros incidentes.

---

### 2.5. `BUG-H25-WEB-05` (Severidad: Media — Resuelto) — Aislamiento autónomo mediante `vi.spyOn` en `useEventosAsistenciaSocial.test.ts`
- **Estado:** `APROBADO`
- **Archivos verificados:** `src/hooks/__tests__/useEventosAsistenciaSocial.test.ts` (línea 356)
- **Commit de solución:** `fix(mando): aislar test HU-25, corregir enlace dinamico de estado y actualizar docs H25 (BUG-H25-WEB-05, BUG-H25-WEB-06)`
- **Resolución verificada:** En el caso `HU-25: soporta payload envuelto { evento } en asistencia_social:creada y actualiza/remueve evento PENDIENTE al pasar a ASIGNADO`, se reemplazó `vi.mocked(...)` por `vi.spyOn(asistenciaSocialService, 'obtenerEventosAsistenciaSocial').mockResolvedValueOnce(...)`. En Re-Test, `npm test -- src/hooks/__tests__/useEventosAsistenciaSocial.test.ts -t "HU-25"` aprueba con `1 passed | 8 skipped (9)` y `npm test -- -t "HU-25"` finaliza con `9 passed | 162 skipped (171)` archivos y `13/13` tests HU-25 aprobados (`0` fallos).

---

### 2.6. `BUG-H25-WEB-06` (Severidad: Media — Resuelto) — Enlace dinámico por estado, atributo `key` en modales, corrección documental y sincronización con `develop`
- **Estado:** `APROBADO`
- **Archivos verificados:**
  - `src/components/mando/IncidenteDetalleDrawer.tsx` (líneas 822–824, 1235)
  - `src/components/mando/KanbanBoard.tsx` (línea 1305)
  - `docs/manuals/H25-derivar-asistencia-social-post-incidente.md` (líneas 66, 77, 86, 89–92)
  - `docs/api/asistencia-social.md` (líneas 35, 41–42, 46, 69–71)
  - `docs/diagrams/src/H25-secuencia.puml` (línea 35)
- **Commits de solución:** `fix(mando): aislar test HU-25, corregir enlace dinamico de estado y actualizar docs H25 (BUG-H25-WEB-05, BUG-H25-WEB-06)`, en conjunto con `fix(mando): unificar limite 1000 en observaciones, mostrar bitacoraHitos y filtrar socket en mision (BUG-H25-WEB-03, BUG-H25-WEB-04)` y `chore(merge): sincronizar origin/develop en feature/h25`.
- **Resolución verificada:** `IncidenteDetalleDrawer` construye el enlace `/gestion/asistente-social?estado=${encodeURIComponent(elegibilidadSocial.eventoSocial.estado || 'ASIGNADO')}` preservando el filtro real del evento vinculado; ambos montajes de `ModalDerivarAsistenciaSocial` (Drawer y Kanban) incorporan `key` dependiente del incidente seleccionado; la documentación técnica, manual de usuario y diagrama `.puml` actualizan el límite a `1000` caracteres, código `409 Conflict`, payload `{ message, accion, data, hito }`, rutas `/api/eventos-atp/asistencia-social` y enlaces relativos sin rutas absolutas locales (`0` coincidencias en `grep -rn "file://" docs/`); y tras sincronizar `origin/develop`, `npx tsc --noEmit` culmina con `0` errores.

---

## 3. Matriz Consolidada de Casos de Prueba (13 Columnas)

| ID Caso | Título del Caso de Prueba | Tipo de Prueba | Nivel | Prioridad | Precondición | Datos de Prueba (Payload / Headers / Query) | Resultado Esperado | Resultado Obtenido | Estado | Fecha / Hora Ejecución | Fecha / Hora Re-Test | Solución / Commit |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **BUG-H25-WEB-01** | Persistencia y lectura del campo `eventoAsistenciaSocial` desde `GET /api/incidentes`, `GET /api/incidentes/{id}` y `incidente:actualizado` tras recarga | Integración / Contrato API | Servicio / Hook / UI | Crítica | Incidente `RESUELTO` con evento social vinculado retornado por `sgrai-api` como `eventoAsistenciaSocial`. | Respuesta API: `{ "eventoAsistenciaSocial": { "id": "...", "codigo": "AS-2026-0001", "estado": "ASIGNADO" } }` | El frontend lee `eventoAsistenciaSocial`, muestra chip `Derivado FIBE`, oculta el botón de derivación y conserva el estado tras `recargar()` / `cargarDetalle()`. | En Re-Test: `normalizarSocialIncidente`, `evaluarElegibilidadDerivacionSocial`, socket y Kanban/Drawer leen y sincronizan `eventoAsistenciaSocial`; tests de regresión aprobados. | APROBADO | 02/12/2026 00:12 | 02/12/2026 18:48 | fix(asistencia-social): regenerar tipos OpenAPI y alinear contrato eventoAsistenciaSocial/hito (BUG-H25-WEB-01, BUG-H25-WEB-02) |
| **BUG-H25-WEB-02** | Alineación de `derivarIncidenteAAsistenciaSocial` con esquema OpenAPI real (`accion`, `data`, `hito`) y regeneración de `api-generated.d.ts` | Integración / Contrato OpenAPI | DAL / Estático | Crítica | Spec OpenAPI activo en `http://localhost:3001/openapi.json` con `DerivarAsistenciaSocialIncidenteResponse`. | Respuesta real `POST /api/incidentes/{id}/asistencia-social`: `{ "message": "...", "accion": "CREADO", "data": { ... }, "hito": { ... } }` | `src/types/api-generated.d.ts` regenerado; servicio tipado sin casteos `as unknown as`, extrayendo `accion` y `hito` desde la raíz del JSON. | En Re-Test: `api-generated.d.ts` incluye ruta y esquemas HU-25; servicio tipado extrae `envelope.accion` y `envelope.hito`; `13/13` tests de servicio aprobados. | APROBADO | 02/12/2026 00:12 | 02/12/2026 18:48 | fix(asistencia-social): regenerar tipos OpenAPI y alinear contrato eventoAsistenciaSocial/hito (BUG-H25-WEB-01, BUG-H25-WEB-02) |
| **BUG-H25-WEB-03** | Consistencia de límite máximo y validación de campo `observaciones` en `ModalDerivarAsistenciaSocial` y esquema Zod | Validación / Formularios | Componente / Schema | Alta | Modal `ModalDerivarAsistenciaSocial` abierto sobre incidente `RESUELTO` elegible. | Texto de `observaciones` de longitud `650` caracteres (entre 501 y 1000) | Límite unificado entre `<textarea maxLength>`, contador visual y `derivarAsistenciaSocialSchema` conforme al OpenAPI (`1000` consistente). | En Re-Test: `maxLength={1000}`, contador `{observaciones.length}/1000 caracteres` y `.max(1000)` en Zod unificados; test `BUG-H25-WEB-03` aprobado. | APROBADO | 02/12/2026 00:12 | 02/12/2026 18:48 | fix(mando): unificar limite 1000 en observaciones, mostrar bitacoraHitos y filtrar socket en mision (BUG-H25-WEB-03, BUG-H25-WEB-04) |
| **BUG-H25-WEB-04** | Renderizado de `bitacoraHitos` en `IncidenteDetalleDrawer` (CA-6) y filtrado por `incidenteId` en `MisionDetalleModal` | Funcional / WebSocket | Componente / Modal | Alta | Incidente `RESUELTO` derivado con hito `DERIVACION_ASISTENCIA_SOCIAL` en `bitacoraHitos` y `MisionDetalleModal` abierto en otra misión. | `GET /api/incidentes/{id}` con `bitacoraHitos: [{ hito: 'DERIVACION_ASISTENCIA_SOCIAL', ... }]` y evento socket para otro `incidenteId` | El detalle del incidente muestra su bitácora con el hito de derivación y `MisionDetalleModal` solo recarga cuando `incId` pertenece a la misión abierta. | En Re-Test: `IncidenteBitacoraSection` renderiza `bitacoraHitos` en Drawer y `MisionDetalleModal` filtra eventos por `incidenteIdRef`. | APROBADO | 02/12/2026 00:12 | 02/12/2026 18:48 | fix(mando): unificar limite 1000 en observaciones, mostrar bitacoraHitos y filtrar socket en mision (BUG-H25-WEB-03, BUG-H25-WEB-04) |
| **BUG-H25-WEB-05** | Aislamiento independiente de prueba unitaria `useEventosAsistenciaSocial.test.ts` al ejecutar `npm test -- -t "HU-25"` | Calidad de Pruebas / CI | Unitario | Media | Ejecución filtrada de Vitest con `-t "HU-25"` omitiendo tests previos del archivo. | Comando: `npm test -- src/hooks/__tests__/useEventosAsistenciaSocial.test.ts -t "HU-25"` | La prueba crea su propio `vi.spyOn` y aprueba tanto en corrida completa como en ejecución filtrada/aislada. | En Re-Test: caso HU-25 usa `vi.spyOn`; corrida aislada (`1 passed, 8 skipped`) y global `-t "HU-25"` (`13/13` tests) aprueban al 100%. | APROBADO | 02/12/2026 00:12 | 02/12/2026 18:48 | fix(mando): aislar test HU-25, corregir enlace dinamico de estado y actualizar docs H25 (BUG-H25-WEB-05, BUG-H25-WEB-06) |
| **BUG-H25-WEB-06** | Navegación dinámica a estado en panel social, reinicio de modal por `key`, consistencia documental y actualización con `develop` | Estándares / Documentación / UI | Repositorio / UI | Media | Revisión de `IncidenteDetalleDrawer`, `KanbanBoard`, `docs/manuals/H25-*`, `docs/api/asistencia-social.md`, `H25-secuencia.puml` y estado Git vs `develop`. | Evento en estado `EN_EVALUACION_FIBE`; links de manual; rutas `/api/eventos-atp/asistencia-social`; `npx tsc --noEmit` | Enlace usa estado real del evento, modal reinicia por `key`, docs usan links relativos y HTTP `409`/rutas reales, `tsc` sin errores tras sync con `develop`. | En Re-Test: enlace dinámico `?estado=`, `key` en modales, manual/API/PUML actualizados (`0` rutas absolutas locales) y `npx tsc --noEmit` con `0` errores. | APROBADO | 02/12/2026 00:12 | 02/12/2026 18:48 | fix(mando): aislar test HU-25, corregir enlace dinamico de estado y actualizar docs H25 (BUG-H25-WEB-05, BUG-H25-WEB-06) |
| **TC-H25-WEB-01** | Habilitación de botón "Derivar a Asistencia Social" y badge de damnificados en tarjeta `RESUELTO` con `personasAfectadas > 0` o marca FIBE (CA-1) | Funcional / UI | Componente | Crítica | Tarjeta `IncidenteCard` en columna `RESUELTO` con `puedeDerivarAsistenciaSocial = true` y sin derivación activa. | `estado: 'RESUELTO'`, `personasAfectadas: 3`, `requiereAsistenciaSocial: false` | Muestra chip `3 damnificados` y botón activo `Derivar a Asistencia Social` con ícono `HeartHandshake`. | Botón y badge renderizados correctamente en Re-Test (`IncidenteCard.test.tsx`, `20/20` passing). | APROBADO | 02/12/2026 00:12 | 02/12/2026 18:48 | feat(mando): habilitar derivacion a Asistencia Social en incidentes resueltos (HU-25) |
| **TC-H25-WEB-02** | Ocultamiento del botón "Derivar a Asistencia Social" en incidentes `RESUELTO` sin afectación y en estados no resueltos (CA-1) | Regla de Negocio / UI | Componente / Unitario | Alta | Evaluación en `IncidenteCard` y `evaluarElegibilidadDerivacionSocial`. | Caso A: `RESUELTO`, `personasAfectadas: 0`, `requiereAsistenciaSocial: false`. Caso B: `EN_ATENCION`, `personasAfectadas: 4`, `requiereAsistenciaSocial: true`. | En ambos casos el botón `Derivar a Asistencia Social` no se renderiza y `elegible` retorna `false`. | Verificado en Re-Test: botón excluido del DOM y `elegible: false` (`asistenciaSocialIncidenteUtils.test.ts`, `9/9` passing). | APROBADO | 02/12/2026 00:12 | 02/12/2026 18:48 | feat(asistencia-social): agregar contrato y elegibilidad para derivacion post-incidente (HU-25) |
| **TC-H25-WEB-03** | Banner de derivación en `IncidenteDetalleDrawer` para incidente `RESUELTO` elegible y supresión de botón duplicado "Crear Evento FIBE" en cabecera | Funcional / UX | Componente | Alta | `IncidenteDetalleDrawer` abierto sobre incidente `RESUELTO` con `personasAfectadas: 3` y `requiereAsistenciaSocial: true`. | `GET /api/incidentes/{id}` mockeado con `estado: 'RESUELTO'`, `personasAfectadas: 3`, `requiereAsistenciaSocial: true` | Se muestra `banner-derivar-asistencia-social` con botón `Derivar a Asistencia Social` y se oculta `Crear Evento FIBE` en `IncidenteDetalleHeader`. | Banner de derivación visible y enlace duplicado ocultado correctamente (`IncidenteDetalleDrawer.test.tsx`, `37/37` passing). | APROBADO | 02/12/2026 00:12 | 02/12/2026 18:48 | feat(mando): habilitar derivacion a Asistencia Social en incidentes resueltos (HU-25) |
| **TC-H25-WEB-04** | Consolidación de elegibilidad social desde informe final de terreno `REPORTE_CUADRILLA` (H68) o `VERIFICACION_CIERRE` (H39) | Lógica de Negocio | Unitario | Alta | Incidente `RESUELTO` con campos raíz en cero pero reporte de cierre en terreno con afectación social. | `reportesEvaluacionTerreno: [{ tipoReporte: 'REPORTE_CUADRILLA', personasAfectadas: 2, requiereAsistenciaSocial: true }]` | `evaluarElegibilidadDerivacionSocial` consolida `personasAfectadas: 2`, `requiereAsistenciaSocial: true` y `elegible: true`. | Consolidación verificada en Re-Test sin regresiones tras soportar `eventoAsistenciaSocial`. | APROBADO | 02/12/2026 00:12 | 02/12/2026 18:48 | feat(asistencia-social): agregar contrato y elegibilidad para derivacion post-incidente (HU-25) |
| **TC-H25-WEB-05** | Carga y filtrado exclusivo de profesionales `ASISTENTE_SOCIAL` en estado `disponible` en `SelectorAsistenteSocialDisponible` (CA-2) | Funcional / Regla de Negocio | Componente / Integración | Crítica | Modal `ModalDerivarAsistenciaSocial` abierto; nómina con profesionales `disponible` y `en_terreno`. | Query `GET /api/personal?rolCodigo=ASISTENTE_SOCIAL&estadoOperativo=disponible` | El selector lista exclusivamente a `Camila Soto Méndez` (`disponible`) y excluye a `Luis Paredes` (`en_terreno`); botón confirmar deshabilitado sin selección. | Verificado en Re-Test (`ModalDerivarAsistenciaSocial.test.tsx`, `4/4` passing) y endpoint HTTP `200 OK` en vivo. | APROBADO | 02/12/2026 00:12 | 02/12/2026 18:48 | feat(mando): habilitar derivacion a Asistencia Social en incidentes resueltos (HU-25) |
| **TC-H25-WEB-06** | Aviso preventivo de actualización (upsert `PENDIENTE` → `ASIGNADO`) y envío válido desde `ModalDerivarAsistenciaSocial` (CA-3) | Funcional / UI | Componente | Alta | Incidente `RESUELTO` con evento previo `PENDIENTE` en memoria y profesional disponible seleccionado. | Selección radio `asoc-1` + `observaciones: 'Priorizar grupo familiar con niños'` | Modal exhibe aviso amarillo de evento `PENDIENTE` y ejecuta `derivarIncidenteAAsistenciaSocial` con `incidenteId`, `asistenteSocialId` y `observaciones`. | Aviso visible, payload saneado enviado y actualización reactiva en Drawer y Kanban tras `onDerivado`. | APROBADO | 02/12/2026 00:12 | 02/12/2026 18:48 | feat(mando): habilitar derivacion a Asistencia Social en incidentes resueltos (HU-25) |
| **TC-H25-WEB-07** | Captura de conflicto HTTP `409 Conflict`, despliegue de alerta accesible y recarga automática de nómina de disponibles | Concurrencia / Resiliencia | Componente / Servicio | Alta | Asistente social seleccionado pasa a no disponible concurrentemente antes de confirmar. | Respuesta HTTP `409` con `{ message: 'El profesional ya no se encuentra disponible' }` | Modal captura `AsistenciaSocialServiceError(409)`, muestra alerta `role="alert"` y recarga el selector de disponibles. | Alerta roja renderizada con mensaje exacto y `recargar()` ejecutado automáticamente en Re-Test. | APROBADO | 02/12/2026 00:12 | 02/12/2026 18:48 | feat(mando): habilitar derivacion a Asistencia Social en incidentes resueltos (HU-25) |
| **TC-H25-WEB-08** | Cumplimiento estricto de Regla de Negocio §3.5: ausencia de módulos o referencias a "Albergues" o "DIDECO" (CA-4) | Regla de Negocio / Cumplimiento | Componente / E2E / Doc | Crítica | Renderizado de `ModalDerivarAsistenciaSocial`, flujo E2E e inspección de componentes/documentos HU-25. | Inspección de DOM renderizado y búsqueda en `ModalDerivarAsistenciaSocial`, `IncidenteCard`, `IncidenteDetalleDrawer` y docs H25 | Cero menciones operativas a módulos de albergues ni integración DIDECO; orientación exclusiva a Ficha FIBE y DGRD. | Verificado en Re-Test: pruebas unitarias, E2E y documentación orientadas exclusivamente a FIBE / DGRD. | APROBADO | 02/12/2026 00:12 | 02/12/2026 18:48 | feat(mando): habilitar derivacion a Asistencia Social en incidentes resueltos (HU-25) |
| **TC-H25-WEB-09** | Suscripción WebSocket multi-sala, normalización de payload y deduplicación para `asistencia_social:creada` y `asistencia_social:actualizada` (CA-5) | Tiempo Real / WebSocket | Hook / Unitario | Crítica | Montaje de `useEncargadoKanbanSocket` con `enabled: true`. | Emisión duplicada de `asistencia_social:creada` en `<4000 ms` y payload snake_case en `asistencia_social:actualizada` | Se suscribe a `encargado`, `sala:encargados` y `mapa`; normaliza snake_case/camelCase y descarta duplicados dentro de 4000 ms. | Verificado en Re-Test (`useEncargadoKanbanSocket.test.ts`, `23/23` passing) junto con preservación de `eventoAsistenciaSocial`. | APROBADO | 02/12/2026 00:12 | 02/12/2026 18:48 | feat(socket): suscribir eventos asistencia_social:creada y actualizada en tiempo real (HU-25) |
| **TC-H25-WEB-10** | Sincronización reactiva de bandeja social en `useEventosAsistenciaSocial` ante `asistencia_social:creada` con filtro por defecto `Todos los estados` | Tiempo Real / UX | Hook / Componente | Alta | `AsistenciaSocialClient` y `useEventosAsistenciaSocial` montados con filtro inicial sin estado (`undefined`). | Carga inicial de `AsistenciaSocialClient` y recepción de payload en `useEventosAsistenciaSocial` | Filtro por defecto inicia en `"Todos los estados"` (`estado: undefined`) y agrega/actualiza eventos recibidos vía Socket.io. | Verificado en Re-Test (`useEventosAsistenciaSocial.test.ts` `9/9` y `AsistenciaSocialClient.test.tsx` `7/7` passing). | APROBADO | 02/12/2026 00:12 | 02/12/2026 18:48 | feat(asistencia-social): establecer Todos los estados como filtro por defecto en bandeja social |
| **TC-H25-WEB-11** | Notificación Toast institucional deduplicada (`asistencia_social`, `HeartHandshake`) tras derivación exitosa y evento socket | Feedback / UI | Componente / Toast | Alta | Confirmación de derivación en `KanbanBoard` o `IncidenteDetalleDrawer` acompañada de evento socket `asistencia_social:creada`. | Toast con `icon: 'asistencia_social'` y `dedupKey: 'asoc-creada:<id>'` | Renderiza ícono `HeartHandshake` en `ToastItem` y evita toasts duplicados entre respuesta POST y Socket.io. | Toast renderizado con título `Derivación a Asistencia Social` y deduplicación `asoc-creada:<id>` aprobada en E2E. | APROBADO | 02/12/2026 00:12 | 02/12/2026 18:48 | feat(mando): habilitar derivacion a Asistencia Social en incidentes resueltos (HU-25) |
| **TC-H25-WEB-12** | Formateo amigable de hito `DERIVACION_ASISTENCIA_SOCIAL` y estados sociales sin exposición de enums crudos (CA-6) | Calidad UI / Formateadores | Unitario | Media | Invocación de `formatearHitoBitacora` y `formatearEstado` sobre valores de HU-25. | Inputs: `'DERIVACION_ASISTENCIA_SOCIAL'`, `'ASISTENCIA_SOCIAL_ASIGNADA'`, `'PENDIENTE'`, `'EN_EVALUACION_FIBE'` | Traducción legible a vocabulario institucional municipal sin cadenas `SNAKE_CASE` en la interfaz. | Verificado en Re-Test (`estadoUtils.test.ts`, `26/26` passing) y reutilizado por `IncidenteBitacoraSection`. | APROBADO | 02/12/2026 00:12 | 02/12/2026 18:48 | feat(asistencia-social): agregar contrato y elegibilidad para derivacion post-incidente (HU-25) |
| **TC-H25-WEB-13** | Control de acceso RBAC por permiso `asistencia_social:crear` en cliente (`usePuedeDerivarAsistenciaSocial`) y endpoint API (`401` / `403` / `404`) (CA-7) | Seguridad / RBAC | Hook / API HTTP | Crítica | Usuario sin permiso `asistencia_social:crear` (ej. `Call Center`) y solicitudes sin token / UUID inexistente hacia `http://localhost:3001`. | `POST /api/incidentes/{id}/asistencia-social` sin token, con JWT `callcenter@valdivia.cl` y con UUID inexistente `99999999-...` | Cliente oculta botón sin permiso; API responde `401` sin JWT, `403` sin `asistencia_social:crear` y `404` si el incidente no existe. | Verificado en vivo durante Re-Test: API retorna `401`, `403` (`"No cuenta con el permiso requerido: asistencia_social:crear"`) y `404`. | APROBADO | 02/12/2026 00:12 | 02/12/2026 18:48 | feat(mando): habilitar derivacion a Asistencia Social en incidentes resueltos (HU-25) |
| **TC-H25-WEB-14** | Cumplimiento de estándares visuales (`GEMINI.md`), compilación TypeScript (`0` errores), ESLint en módulos HU-25 (`0` warnings) y flujo E2E | Calidad / E2E / UI | Estático / E2E | Media | Ejecución de `npx tsc --noEmit`, `npx eslint` en módulos HU-25 y `FlujoDerivacionSocialPostIncidente.test.tsx`. | `npx tsc --noEmit`, `npx eslint <23 módulos>` y flujo Tarjeta `RESUELTO` → Modal → POST → Toast → actualización | `0` errores TS/ESLint en módulos HU-25; esquinas rectas (`border-radius: 0px`), iconografía `lucide-react` y flujo E2E aprobado. | En Re-Test: `tsc` exits `0` (`0` errores), ESLint módulos HU-25 `0` errores/`0` warnings y E2E `FlujoDerivacionSocialPostIncidente` passing. | APROBADO | 02/12/2026 00:12 | 02/12/2026 18:48 | test(mando): agregar pruebas unitarias, de componentes y flujo E2E para HU-25 |

---

## 4. Bloque TSV

````tsv
ID Caso	Título del Caso de Prueba	Tipo de Prueba	Nivel	Prioridad	Precondición	Datos de Prueba (Payload / Headers / Query)	Resultado Esperado	Resultado Obtenido	Estado	Fecha / Hora Ejecución	Fecha / Hora Re-Test	Solución / Commit
BUG-H25-WEB-01	Persistencia y lectura del campo eventoAsistenciaSocial desde GET /api/incidentes, GET /api/incidentes/{id} y incidente:actualizado tras recarga	Integración / Contrato API	Servicio / Hook / UI	Crítica	Incidente RESUELTO con evento social vinculado retornado por sgrai-api como eventoAsistenciaSocial.	Respuesta API: { "eventoAsistenciaSocial": { "id": "...", "codigo": "AS-2026-0001", "estado": "ASIGNADO" } }	El frontend lee eventoAsistenciaSocial, muestra chip Derivado FIBE, oculta el botón de derivación y conserva el estado tras recargar() / cargarDetalle().	En Re-Test: normalizarSocialIncidente, evaluarElegibilidadDerivacionSocial, socket y Kanban/Drawer leen y sincronizan eventoAsistenciaSocial; tests de regresión aprobados.	APROBADO	02/12/2026 00:12	02/12/2026 18:48	fix(asistencia-social): regenerar tipos OpenAPI y alinear contrato eventoAsistenciaSocial/hito (BUG-H25-WEB-01, BUG-H25-WEB-02)
BUG-H25-WEB-02	Alineación de derivarIncidenteAAsistenciaSocial con esquema OpenAPI real (accion, data, hito) y regeneración de api-generated.d.ts	Integración / Contrato OpenAPI	DAL / Estático	Crítica	Spec OpenAPI activo en http://localhost:3001/openapi.json con DerivarAsistenciaSocialIncidenteResponse.	Respuesta real POST /api/incidentes/{id}/asistencia-social: { "message": "...", "accion": "CREADO", "data": { ... }, "hito": { ... } }	src/types/api-generated.d.ts regenerado; servicio tipado sin casteos as unknown as, extrayendo accion y hito desde la raíz del JSON.	En Re-Test: api-generated.d.ts incluye ruta y esquemas HU-25; servicio tipado extrae envelope.accion y envelope.hito; 13/13 tests de servicio aprobados.	APROBADO	02/12/2026 00:12	02/12/2026 18:48	fix(asistencia-social): regenerar tipos OpenAPI y alinear contrato eventoAsistenciaSocial/hito (BUG-H25-WEB-01, BUG-H25-WEB-02)
BUG-H25-WEB-03	Consistencia de límite máximo y validación de campo observaciones en ModalDerivarAsistenciaSocial y esquema Zod	Validación / Formularios	Componente / Schema	Alta	Modal ModalDerivarAsistenciaSocial abierto sobre incidente RESUELTO elegible.	Texto de observaciones de longitud 650 caracteres (entre 501 y 1000)	Límite unificado entre <textarea maxLength>, contador visual y derivarAsistenciaSocialSchema conforme al OpenAPI (1000 consistente).	En Re-Test: maxLength={1000}, contador {observaciones.length}/1000 caracteres y .max(1000) en Zod unificados; test BUG-H25-WEB-03 aprobado.	APROBADO	02/12/2026 00:12	02/12/2026 18:48	fix(mando): unificar limite 1000 en observaciones, mostrar bitacoraHitos y filtrar socket en mision (BUG-H25-WEB-03, BUG-H25-WEB-04)
BUG-H25-WEB-04	Renderizado de bitacoraHitos en IncidenteDetalleDrawer (CA-6) y filtrado por incidenteId en MisionDetalleModal	Funcional / WebSocket	Componente / Modal	Alta	Incidente RESUELTO derivado con hito DERIVACION_ASISTENCIA_SOCIAL en bitacoraHitos y MisionDetalleModal abierto en otra misión.	GET /api/incidentes/{id} con bitacoraHitos: [{ hito: 'DERIVACION_ASISTENCIA_SOCIAL', ... }] y evento socket para otro incidenteId	El detalle del incidente muestra su bitácora con el hito de derivación y MisionDetalleModal solo recarga cuando incId pertenece a la misión abierta.	En Re-Test: IncidenteBitacoraSection renderiza bitacoraHitos en Drawer y MisionDetalleModal filtra eventos por incidenteIdRef.	APROBADO	02/12/2026 00:12	02/12/2026 18:48	fix(mando): unificar limite 1000 en observaciones, mostrar bitacoraHitos y filtrar socket en mision (BUG-H25-WEB-03, BUG-H25-WEB-04)
BUG-H25-WEB-05	Aislamiento independiente de prueba unitaria useEventosAsistenciaSocial.test.ts al ejecutar npm test -- -t "HU-25"	Calidad de Pruebas / CI	Unitario	Media	Ejecución filtrada de Vitest con -t "HU-25" omitiendo tests previos del archivo.	Comando: npm test -- src/hooks/__tests__/useEventosAsistenciaSocial.test.ts -t "HU-25"	La prueba crea su propio vi.spyOn y aprueba tanto en corrida completa como en ejecución filtrada/aislada.	En Re-Test: caso HU-25 usa vi.spyOn; corrida aislada (1 passed | 8 skipped) y global -t "HU-25" (13/13 tests) aprueban al 100%.	APROBADO	02/12/2026 00:12	02/12/2026 18:48	fix(mando): aislar test HU-25, corregir enlace dinamico de estado y actualizar docs H25 (BUG-H25-WEB-05, BUG-H25-WEB-06)
BUG-H25-WEB-06	Navegación dinámica a estado en panel social, reinicio de modal por key, consistencia documental y actualización con develop	Estándares / Documentación / UI	Repositorio / UI	Media	Revisión de IncidenteDetalleDrawer, KanbanBoard, docs/manuals/H25-*, docs/api/asistencia-social.md, H25-secuencia.puml y estado Git vs develop.	Evento en estado EN_EVALUACION_FIBE; links de manual; rutas /api/eventos-atp/asistencia-social; npx tsc --noEmit	Enlace usa estado real del evento, modal reinicia por key, docs usan links relativos y HTTP 409/rutas reales, tsc sin errores tras sync con develop.	En Re-Test: enlace dinámico ?estado=, key en modales, manual/API/PUML actualizados (0 rutas absolutas locales) y npx tsc --noEmit con 0 errores.	APROBADO	02/12/2026 00:12	02/12/2026 18:48	fix(mando): aislar test HU-25, corregir enlace dinamico de estado y actualizar docs H25 (BUG-H25-WEB-05, BUG-H25-WEB-06)
TC-H25-WEB-01	Habilitación de botón "Derivar a Asistencia Social" y badge de damnificados en tarjeta RESUELTO con personasAfectadas > 0 o marca FIBE (CA-1)	Funcional / UI	Componente	Crítica	Tarjeta IncidenteCard en columna RESUELTO con puedeDerivarAsistenciaSocial = true y sin derivación activa.	estado: 'RESUELTO', personasAfectadas: 3, requiereAsistenciaSocial: false	Muestra chip 3 damnificados y botón activo Derivar a Asistencia Social con ícono HeartHandshake.	Botón y badge renderizados correctamente en Re-Test (IncidenteCard.test.tsx, 20/20 passing).	APROBADO	02/12/2026 00:12	02/12/2026 18:48	feat(mando): habilitar derivacion a Asistencia Social en incidentes resueltos (HU-25)
TC-H25-WEB-02	Ocultamiento del botón "Derivar a Asistencia Social" en incidentes RESUELTO sin afectación y en estados no resueltos (CA-1)	Regla de Negocio / UI	Componente / Unitario	Alta	Evaluación en IncidenteCard y evaluarElegibilidadDerivacionSocial.	Caso A: RESUELTO, personasAfectadas: 0, requiereAsistenciaSocial: false. Caso B: EN_ATENCION, personasAfectadas: 4, requiereAsistenciaSocial: true.	En ambos casos el botón Derivar a Asistencia Social no se renderiza y elegible retorna false.	Verificado en Re-Test: botón excluido del DOM y elegible: false (asistenciaSocialIncidenteUtils.test.ts, 9/9 passing).	APROBADO	02/12/2026 00:12	02/12/2026 18:48	feat(asistencia-social): agregar contrato y elegibilidad para derivacion post-incidente (HU-25)
TC-H25-WEB-03	Banner de derivación en IncidenteDetalleDrawer para incidente RESUELTO elegible y supresión de botón duplicado "Crear Evento FIBE" en cabecera	Funcional / UX	Componente	Alta	IncidenteDetalleDrawer abierto sobre incidente RESUELTO con personasAfectadas: 3 y requiereAsistenciaSocial: true.	GET /api/incidentes/{id} mockeado con estado: 'RESUELTO', personasAfectadas: 3, requiereAsistenciaSocial: true	Se muestra banner-derivar-asistencia-social con botón Derivar a Asistencia Social y se oculta Crear Evento FIBE en IncidenteDetalleHeader.	Banner de derivación visible y enlace duplicado ocultado correctamente (IncidenteDetalleDrawer.test.tsx, 37/37 passing).	APROBADO	02/12/2026 00:12	02/12/2026 18:48	feat(mando): habilitar derivacion a Asistencia Social en incidentes resueltos (HU-25)
TC-H25-WEB-04	Consolidación de elegibilidad social desde informe final de terreno REPORTE_CUADRILLA (H68) o VERIFICACION_CIERRE (H39)	Lógica de Negocio	Unitario	Alta	Incidente RESUELTO con campos raíz en cero pero reporte de cierre en terreno con afectación social.	reportesEvaluacionTerreno: [{ tipoReporte: 'REPORTE_CUADRILLA', personasAfectadas: 2, requiereAsistenciaSocial: true }]	evaluarElegibilidadDerivacionSocial consolida personasAfectadas: 2, requiereAsistenciaSocial: true y elegible: true.	Consolidación verificada en Re-Test sin regresiones tras soportar eventoAsistenciaSocial.	APROBADO	02/12/2026 00:12	02/12/2026 18:48	feat(asistencia-social): agregar contrato y elegibilidad para derivacion post-incidente (HU-25)
TC-H25-WEB-05	Carga y filtrado exclusivo de profesionales ASISTENTE_SOCIAL en estado disponible en SelectorAsistenteSocialDisponible (CA-2)	Funcional / Regla de Negocio	Componente / Integración	Crítica	Modal ModalDerivarAsistenciaSocial abierto; nómina con profesionales disponible y en_terreno.	Query GET /api/personal?rolCodigo=ASISTENTE_SOCIAL&estadoOperativo=disponible	El selector lista exclusivamente a Camila Soto Méndez (disponible) y excluye a Luis Paredes (en_terreno); botón confirmar deshabilitado sin selección.	Verificado en Re-Test (ModalDerivarAsistenciaSocial.test.tsx, 4/4 passing) y endpoint HTTP 200 OK en vivo.	APROBADO	02/12/2026 00:12	02/12/2026 18:48	feat(mando): habilitar derivacion a Asistencia Social en incidentes resueltos (HU-25)
TC-H25-WEB-06	Aviso preventivo de actualización (upsert PENDIENTE -> ASIGNADO) y envío válido desde ModalDerivarAsistenciaSocial (CA-3)	Funcional / UI	Componente	Alta	Incidente RESUELTO con evento previo PENDIENTE en memoria y profesional disponible seleccionado.	Selección radio asoc-1 + observaciones: 'Priorizar grupo familiar con niños'	Modal exhibe aviso amarillo de evento PENDIENTE y ejecuta derivarIncidenteAAsistenciaSocial con incidenteId, asistenteSocialId y observaciones.	Aviso visible, payload saneado enviado y actualización reactiva en Drawer y Kanban tras onDerivado.	APROBADO	02/12/2026 00:12	02/12/2026 18:48	feat(mando): habilitar derivacion a Asistencia Social en incidentes resueltos (HU-25)
TC-H25-WEB-07	Captura de conflicto HTTP 409 Conflict, despliegue de alerta accesible y recarga automática de nómina de disponibles	Concurrencia / Resiliencia	Componente / Servicio	Alta	Asistente social seleccionado pasa a no disponible concurrentemente antes de confirmar.	Respuesta HTTP 409 con { message: 'El profesional ya no se encuentra disponible' }	Modal captura AsistenciaSocialServiceError(409), muestra alerta role="alert" y recarga el selector de disponibles.	Alerta roja renderizada con mensaje exacto y recargar() ejecutado automáticamente en Re-Test.	APROBADO	02/12/2026 00:12	02/12/2026 18:48	feat(mando): habilitar derivacion a Asistencia Social en incidentes resueltos (HU-25)
TC-H25-WEB-08	Cumplimiento estricto de Regla de Negocio §3.5: ausencia de módulos o referencias a "Albergues" o "DIDECO" (CA-4)	Regla de Negocio / Cumplimiento	Componente / E2E / Doc	Crítica	Renderizado de ModalDerivarAsistenciaSocial, flujo E2E e inspección de componentes/documentos HU-25.	Inspección de DOM renderizado y búsqueda en ModalDerivarAsistenciaSocial, IncidenteCard, IncidenteDetalleDrawer y docs H25	Cero menciones operativas a módulos de albergues ni integración DIDECO; orientación exclusiva a Ficha FIBE y DGRD.	Verificado en Re-Test: pruebas unitarias, E2E y documentación orientadas exclusivamente a FIBE / DGRD.	APROBADO	02/12/2026 00:12	02/12/2026 18:48	feat(mando): habilitar derivacion a Asistencia Social en incidentes resueltos (HU-25)
TC-H25-WEB-09	Suscripción WebSocket multi-sala, normalización de payload y deduplicación para asistencia_social:creada y asistencia_social:actualizada (CA-5)	Tiempo Real / WebSocket	Hook / Unitario	Crítica	Montaje de useEncargadoKanbanSocket con enabled: true.	Emisión duplicada de asistencia_social:creada en <4000 ms y payload snake_case en asistencia_social:actualizada	Se suscribe a encargado, sala:encargados y mapa; normaliza snake_case/camelCase y descarta duplicados dentro de 4000 ms.	Verificado en Re-Test (useEncargadoKanbanSocket.test.ts, 23/23 passing) junto con preservación de eventoAsistenciaSocial.	APROBADO	02/12/2026 00:12	02/12/2026 18:48	feat(socket): suscribir eventos asistencia_social:creada y actualizada en tiempo real (HU-25)
TC-H25-WEB-10	Sincronización reactiva de bandeja social en useEventosAsistenciaSocial ante asistencia_social:creada con filtro por defecto Todos los estados	Tiempo Real / UX	Hook / Componente	Alta	AsistenciaSocialClient y useEventosAsistenciaSocial montados con filtro inicial sin estado (undefined).	Carga inicial de AsistenciaSocialClient y recepción de payload en useEventosAsistenciaSocial	Filtro por defecto inicia en "Todos los estados" (estado: undefined) y agrega/actualiza eventos recibidos vía Socket.io.	Verificado en Re-Test (useEventosAsistenciaSocial.test.ts 9/9 y AsistenciaSocialClient.test.tsx 7/7 passing).	APROBADO	02/12/2026 00:12	02/12/2026 18:48	feat(asistencia-social): establecer Todos los estados como filtro por defecto en bandeja social
TC-H25-WEB-11	Notificación Toast institucional deduplicada (asistencia_social, HeartHandshake) tras derivación exitosa y evento socket	Feedback / UI	Componente / Toast	Alta	Confirmación de derivación en KanbanBoard o IncidenteDetalleDrawer acompañada de evento socket asistencia_social:creada.	Toast con icon: 'asistencia_social' y dedupKey: 'asoc-creada:<id>'	Renderiza ícono HeartHandshake en ToastItem y evita toasts duplicados entre respuesta POST y Socket.io.	Toast renderizado con título Derivación a Asistencia Social y deduplicación asoc-creada:<id> aprobada en E2E.	APROBADO	02/12/2026 00:12	02/12/2026 18:48	feat(mando): habilitar derivacion a Asistencia Social en incidentes resueltos (HU-25)
TC-H25-WEB-12	Formateo amigable de hito DERIVACION_ASISTENCIA_SOCIAL y estados sociales sin exposición de enums crudos (CA-6)	Calidad UI / Formateadores	Unitario	Media	Invocación de formatearHitoBitacora y formatearEstado sobre valores de HU-25.	Inputs: 'DERIVACION_ASISTENCIA_SOCIAL', 'ASISTENCIA_SOCIAL_ASIGNADA', 'PENDIENTE', 'EN_EVALUACION_FIBE'	Traducción legible a vocabulario institucional municipal sin cadenas SNAKE_CASE en la interfaz.	Verificado en Re-Test (estadoUtils.test.ts, 26/26 passing) y reutilizado por IncidenteBitacoraSection.	APROBADO	02/12/2026 00:12	02/12/2026 18:48	feat(asistencia-social): agregar contrato y elegibilidad para derivacion post-incidente (HU-25)
TC-H25-WEB-13	Control de acceso RBAC por permiso asistencia_social:crear en cliente (usePuedeDerivarAsistenciaSocial) y endpoint API (401 / 403 / 404) (CA-7)	Seguridad / RBAC	Hook / API HTTP	Crítica	Usuario sin permiso asistencia_social:crear (ej. Call Center) y solicitudes sin token / UUID inexistente hacia http://localhost:3001.	POST /api/incidentes/{id}/asistencia-social sin token, con JWT callcenter@valdivia.cl y con UUID inexistente 99999999-...	Cliente oculta botón sin permiso; API responde 401 sin JWT, 403 sin asistencia_social:crear y 404 si el incidente no existe.	Verificado en vivo durante Re-Test: API retorna 401, 403 ("No cuenta con el permiso requerido: asistencia_social:crear") y 404.	APROBADO	02/12/2026 00:12	02/12/2026 18:48	feat(mando): habilitar derivacion a Asistencia Social en incidentes resueltos (HU-25)
TC-H25-WEB-14	Cumplimiento de estándares visuales (GEMINI.md), compilación TypeScript (0 errores), ESLint en módulos HU-25 (0 warnings) y flujo E2E	Calidad / E2E / UI	Estático / E2E	Media	Ejecución de npx tsc --noEmit, npx eslint en módulos HU-25 y FlujoDerivacionSocialPostIncidente.test.tsx.	npx tsc --noEmit, npx eslint <23 módulos> y flujo Tarjeta RESUELTO -> Modal -> POST -> Toast -> actualización	0 errores TS/ESLint en módulos HU-25; esquinas rectas (border-radius: 0px), iconografía lucide-react y flujo E2E aprobado.	En Re-Test: tsc exits 0 (0 errores), ESLint módulos HU-25 0 errores/0 warnings y E2E FlujoDerivacionSocialPostIncidente passing.	APROBADO	02/12/2026 00:12	02/12/2026 18:48	test(mando): agregar pruebas unitarias, de componentes y flujo E2E para HU-25
````

---

## 5. Guía de Ejecución Paso a Paso y Evidencias Técnicas Replicables (Re-Test)

### 5.1. Ejecución de Suites Automatizadas con Vitest

#### Comando 1: Ejecución filtrada por `HU-25` (Verificación de `BUG-H25-WEB-05`)
```bash
npm test -- src/hooks/__tests__/useEventosAsistenciaSocial.test.ts -t "HU-25"
```

**Resultado obtenido en consola (Re-Test):**
```text
 ✓ src/hooks/__tests__/useEventosAsistenciaSocial.test.ts (9 tests | 8 skipped) 65ms
   ✓ useEventosAsistenciaSocial > HU-25: soporta payload envuelto { evento } en asistencia_social:creada y actualiza/remueve evento PENDIENTE al pasar a ASIGNADO 64ms

 Test Files  1 passed (1)
      Tests  1 passed | 8 skipped (9)
   Duration  988ms
```

Ejecución global filtrada por `"HU-25"`:
```bash
npm test -- -t "HU-25"
```
**Resultado obtenido (Re-Test):**
```text
 ✓ src/components/mando/__tests__/IncidenteDetalleDrawer.test.tsx (2/37)
 ✓ src/hooks/__tests__/useEventosAsistenciaSocial.test.ts (1/9)
 ✓ src/components/mando/__tests__/ModalDerivarAsistenciaSocial.test.tsx (4/4)
 ✓ src/components/mando/__tests__/IncidenteCard.test.tsx (1/20)
 ✓ src/components/mando/__tests__/FlujoDerivacionSocialPostIncidente.test.tsx (1/1)
 ✓ src/hooks/__tests__/useEncargadoKanbanSocket.test.ts (1/23)
 ✓ src/lib/utils/__tests__/estadoUtils.test.ts (1/26)
 ✓ src/services/__tests__/asistenciaSocialService.test.ts (1/13)
 ✓ src/lib/utils/__tests__/asistenciaSocialIncidenteUtils.test.ts (1/9)

 Test Files  9 passed | 162 skipped (171)
      Tests  13 passed | 1285 skipped (1298)
   Duration  21.96s
```

#### Comando 2: Ejecución consolidada de las 14 suites asociadas y dependientes de HU-25
```bash
npx vitest run \
  src/lib/utils/__tests__/asistenciaSocialIncidenteUtils.test.ts \
  src/lib/utils/__tests__/estadoUtils.test.ts \
  src/services/__tests__/asistenciaSocialService.test.ts \
  src/services/__tests__/incidentesService.test.ts \
  src/services/__tests__/misionesService.test.ts \
  src/hooks/__tests__/useEncargadoKanbanSocket.test.ts \
  src/hooks/__tests__/useEventosAsistenciaSocial.test.ts \
  src/hooks/__tests__/useIncidentesKanban.test.ts \
  src/components/asistencia-social/__tests__/AsistenciaSocialClient.test.tsx \
  src/components/mando/__tests__/IncidenteCard.test.tsx \
  src/components/mando/__tests__/IncidenteDetalleDrawer.test.tsx \
  src/components/mando/__tests__/ModalDerivarAsistenciaSocial.test.tsx \
  src/components/mando/__tests__/FlujoDerivacionSocialPostIncidente.test.tsx \
  src/components/mando/mision/__tests__/MisionDetalleModal.test.tsx
```

**Resultado obtenido en consola (Re-Test):**
```text
 ✓ src/services/__tests__/incidentesService.test.ts (10 tests) 7ms
 ✓ src/lib/utils/__tests__/estadoUtils.test.ts (26 tests) 27ms
 ✓ src/services/__tests__/asistenciaSocialService.test.ts (13 tests) 20ms
 ✓ src/services/__tests__/misionesService.test.ts (13 tests) 33ms
 ✓ src/hooks/__tests__/useEncargadoKanbanSocket.test.ts (23 tests) 62ms
 ✓ src/lib/utils/__tests__/asistenciaSocialIncidenteUtils.test.ts (9 tests) 16ms
 ✓ src/components/mando/__tests__/IncidenteCard.test.tsx (20 tests) 330ms
 ✓ src/hooks/__tests__/useEventosAsistenciaSocial.test.ts (9 tests) 574ms
 ✓ src/components/mando/__tests__/FlujoDerivacionSocialPostIncidente.test.tsx (1 test) 291ms
 ✓ src/components/mando/__tests__/ModalDerivarAsistenciaSocial.test.tsx (4 tests) 450ms
 ✓ src/components/asistencia-social/__tests__/AsistenciaSocialClient.test.tsx (7 tests) 575ms
 ✓ src/components/mando/mision/__tests__/MisionDetalleModal.test.tsx (31 tests) 1103ms
 ✓ src/hooks/__tests__/useIncidentesKanban.test.ts (25 tests) 1365ms
 ✓ src/components/mando/__tests__/IncidenteDetalleDrawer.test.tsx (37 tests) 1614ms

 Test Files  14 passed (14)
      Tests  228 passed (228)
   Duration  4.17s
```

#### Comando 3: Ejecución completa del repositorio
```bash
npm test
```

**Resultado obtenido en consola (Re-Test):**
```text
 Test Files  171 passed (171)
      Tests  1298 passed (1298)
   Duration  33.16s
```

---

### 5.2. Verificación Estática (ESLint y TypeScript)

#### Comando 4: Análisis estático ESLint sobre módulos HU-25 y repositorio completo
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
  src/components/mando/drawer/IncidenteBitacoraSection.tsx \
  src/components/mando/mision/MisionDetalleModal.tsx \
  src/components/ui/Toast.tsx \
  src/components/ui/ToastItem.tsx
```
**Resultado obtenido:** `Exit code: 0` (`0` errores, `0` warnings).

```bash
npm run lint
```
**Resultado obtenido:** `Exit code: 0` (`0` errores, `5` warnings preexistentes no bloqueantes originados en `develop` dentro de `src/components/mando/drawer/IncidenteMisionesSection.tsx` líneas `17:3` y `106:9` y `src/hooks/__tests__/useIncidentesKanban.test.ts` líneas `9:8`, `10:8` y `11:8`).

#### Comando 5: Chequeo estricto de tipos TypeScript (`npx tsc --noEmit`)
```bash
npx tsc --noEmit
```
**Resultado obtenido (Re-Test):** `Exit code: 0` (`0` errores).

---

### 5.3. Pruebas de Contrato e Integración HTTP (cURL contra `sgrai-api` en vivo)

#### Obtención de tokens JWT de prueba (`Encargado` y `Call Center`)
```bash
TOKEN=$(curl -sS -X POST "http://localhost:3001/api/seguridad/login" \
  -H "Content-Type: application/json" \
  -d '{"identificador":"encargado@valdivia.cl","password":"Valdivia2026!"}' | node -e "const r=JSON.parse(require('fs').readFileSync(0,'utf8'));console.log(r.data.token)")
```

#### Escenario A: Verificación del campo real `eventoAsistenciaSocial` y `bitacoraHitos` en `GET /api/incidentes` y `GET /api/incidentes/{id}` (`BUG-H25-WEB-01`, `BUG-H25-WEB-04`)
```bash
curl -sS "http://localhost:3001/api/incidentes?estado=RESUELTO&limit=1" \
  -H "Authorization: Bearer $TOKEN"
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
En `GET /api/incidentes/a1000000-0000-4000-8000-000000000006` se verificó igualmente la presencia de `eventoAsistenciaSocial` y `bitacoraHitos` (y ausencia de `asistenciaSocial`), en concordancia directa con `normalizarSocialIncidente` e `IncidenteBitacoraSection`.

#### Escenario B: Consulta de nómina de asistentes sociales disponibles (`TC-H25-WEB-05`)
```bash
curl -sS "http://localhost:3001/api/personal?rolCodigo=ASISTENTE_SOCIAL&estadoOperativo=disponible" \
  -H "Authorization: Bearer $TOKEN"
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
curl -sS -w "\nHTTP:%{http_code}\n" -X POST "http://localhost:3001/api/incidentes/a1000000-0000-4000-8000-000000000006/asistencia-social" \
  -H "Content-Type: application/json" \
  -d '{"asistenteSocialId":"00000000-0000-4000-8000-000000000019"}'
```
**Respuesta HTTP/JSON real (`401 Unauthorized`):**
```json
{
  "message": "Se requiere cabecera de autenticación Authorization: Bearer <token>."
}
```

```bash
curl -sS -w "\nHTTP:%{http_code}\n" -X POST "http://localhost:3001/api/incidentes/a1000000-0000-4000-8000-000000000006/asistencia-social" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN_CC" \
  -d '{"asistenteSocialId":"00000000-0000-4000-8000-000000000019"}'
```
**Respuesta HTTP/JSON real (`403 Forbidden`):**
```json
{
  "message": "No cuenta con el permiso requerido: asistencia_social:crear"
}
```

#### Escenario D: Reglas de elegibilidad y código HTTP real `409 Conflict` (`BUG-H25-WEB-02`, `BUG-H25-WEB-06`)
```bash
curl -sS -w "\nHTTP:%{http_code}\n" -X POST "http://localhost:3001/api/incidentes/a1000000-0000-4000-8000-000000000006/asistencia-social" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"asistenteSocialId":"00000000-0000-4000-8000-000000000019"}'
```
**Respuesta HTTP/JSON real (`409 Conflict`):**
```json
{
  "message": "El incidente resuelto no registra personas afectadas ni marca de requerimiento de asistencia social (FIBE)."
}
```

```bash
curl -sS -w "\nHTTP:%{http_code}\n" -X POST "http://localhost:3001/api/incidentes/a1000000-0000-4000-8000-000000000001/asistencia-social" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"asistenteSocialId":"00000000-0000-4000-8000-000000000019"}'
```
**Respuesta HTTP/JSON real (`409 Conflict`):**
```json
{
  "message": "Solo es posible derivar incidentes en estado RESUELTO (estado actual: 'REPORTADO')."
}
```

#### Escenario E: Recurso inexistente (`404 Not Found`) y verificación de rutas documentadas
```bash
curl -sS -w "\nHTTP:%{http_code}\n" -X POST "http://localhost:3001/api/incidentes/99999999-9999-4999-8999-999999999999/asistencia-social" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"asistenteSocialId":"00000000-0000-4000-8000-000000000019"}'
```
**Respuesta HTTP/JSON real (`404 Not Found`):**
```json
{
  "message": "No se encontró ningún incidente con el identificador proporcionado."
}
```

```bash
curl -sS -o /dev/null -w "GET /api/eventos-atp/asistencia-social -> HTTP:%{http_code}\n" \
  "http://localhost:3001/api/eventos-atp/asistencia-social?pagina=1&limite=2" \
  -H "Authorization: Bearer $TOKEN"
```
**Respuesta obtenida:** `GET /api/eventos-atp/asistencia-social -> HTTP:200` (consistente con `docs/api/asistencia-social.md` §4).

---

## 6. Matriz de Trazabilidad de Criterios de Aceptación (HU-25)

| Criterio de Aceptación (CA) | Casos de Prueba Vinculados | Estado QA | Evidencia Verificada en Re-Test |
| :--- | :--- | :---: | :--- |
| **CA-1:** En incidentes `RESUELTO` con `personas_afectadas > 0` o `requiere_asistencia_social = true`, habilitar botón 'Derivar a Asistencia Social'. | `TC-H25-WEB-01`, `TC-H25-WEB-02`, `TC-H25-WEB-03`, `TC-H25-WEB-04`, `BUG-H25-WEB-01` | **Cumple** | `normalizarSocialIncidente` y `evaluarElegibilidadDerivacionSocial` leen `eventoAsistenciaSocial`, preservando el chip `Derivado FIBE` y ocultando el botón tras recargar tablero o drawer. |
| **CA-2:** Al presionar el botón, abrir modal con selector de profesionales con rol `ASISTENTE_SOCIAL` en estado `disponible`. | `TC-H25-WEB-05`, `TC-H25-WEB-07`, `BUG-H25-WEB-06` | **Cumple** | `ModalDerivarAsistenciaSocial` (con `key` por incidente) y `SelectorAsistenteSocialDisponible` consultan `GET /api/personal?rolCodigo=ASISTENTE_SOCIAL&estadoOperativo=disponible` y manejan `409` con recarga automática. |
| **CA-3:** Al confirmar asignación, la API crea/actualiza `evento_asistencia_social` en estado `ASIGNADO` copiando contacto y dirección del incidente. | `TC-H25-WEB-06`, `BUG-H25-WEB-02`, `BUG-H25-WEB-03` | **Cumple** | `api-generated.d.ts` regenerado; `derivarIncidenteAAsistenciaSocial` consume `/api/incidentes/{id}/asistencia-social` y extrae `{ message, accion, data, hito }`; límite `1000` unificado en UI y Zod. |
| **CA-4:** Sin referencia a módulos de 'Albergues' (Regla §3.5: derivación exclusiva a FIBE / DGRD). | `TC-H25-WEB-08` | **Cumple** | Cero menciones operativas a Albergues o DIDECO en componentes, pruebas y documentación de HU-25. |
| **CA-5:** Emisión en tiempo real de evento WebSocket `asistencia_social:creada` a salas `asistente_social` y `encargado`. | `TC-H25-WEB-09`, `TC-H25-WEB-10`, `TC-H25-WEB-11`, `BUG-H25-WEB-05` | **Cumple** | `useEncargadoKanbanSocket` y `useEventosAsistenciaSocial` procesan y deduplican eventos sociales sincronizando Kanban y bandeja social; test aislado `HU-25` pasa al 100%. |
| **CA-6:** El incidente debe reflejar en su bitácora (`mision_hito`) el evento de derivación social y el profesional asignado. | `TC-H25-WEB-12`, `BUG-H25-WEB-02`, `BUG-H25-WEB-04` | **Cumple** | `IncidenteBitacoraSection` renderiza `bitacoraHitos` en `IncidenteDetalleDrawer`, `derivarIncidenteAAsistenciaSocial` retorna `hito` real y `MisionDetalleModal` filtra eventos por `incidenteIdRef`. |
| **CA-7:** El endpoint debe requerir el permiso RBAC `asistencia_social:crear`. | `TC-H25-WEB-13` | **Cumple** | Validado en cliente (`usePuedeDerivarAsistenciaSocial`) y en `sgrai-api` (`401` sin JWT, `403` ante rol `Call Center` sin `asistencia_social:crear`). |
