# Informe de Auditoría Técnica y Casos de Prueba QA — HU-72: Cierre Oficial de Caso de Asistencia Social (Frontend / Web)

**Proyecto:** SGRAI — Sistema de Gestión de Recursos para Atención de Incidentes (Dirección de Gestión de Riesgos de Desastres, Municipalidad de Valdivia)  
**Repositorio:** `sgrai-web`  
**Rama Evaluada:** `feature/H72-cierre-caso-social`  
**Desarrollador Asignado:** Jonagu1  
**Historia de Usuario:** HU-72 — *Como Asistente social Quiero decretar el cierre oficial de un caso de asistencia social una vez completada la evaluación de terreno Para dar por finalizada la intervención social de emergencia y consolidar el expediente en el archivo comunal de la DGRD.*  
**Estado de Certificación QA:** `APROBADO (RE-TEST COMPLETADO — 7/7 DEFECTOS CERRADOS; 23/23 ÍTEMS EN ESTADO APROBADO)`  
**Fecha de Auditoría Inicial:** `13/12/2026 21:15`  
**Fecha de Re-Test:** `15/12/2026 23:11`

---

## 1. Resumen Ejecutivo de Auditoría Técnica

La presente auditoría técnica de aseguramiento de calidad evalúa la implementación completa de la historia de usuario **HU-72** en la aplicación web institucional (`sgrai-web`) y su contrato coordinado con `sgrai-api`, abarcando la vista de bandeja social (`/gestion/asistente-social`), los controles de permiso RBAC (`usePermisosAsistenciaSocial.ts` y `AsistenciaSocialClient.tsx`), las acciones de cierre en `AsistenciaSocialTabla` y `EventoAsistenciaSocialDetalleModal`, el modal de confirmación con dictamen final opcional (`ModalFinalizarCasoSocial`), el archivo de solo lectura (`VinculoEventoAtpPanel` con prop `readOnly`), el servicio tipado `finalizarCasoSocial`, la sincronización en tiempo real vía Socket.io (`asistencia_social:actualizada`) bajo filtros por estado, la integración sin conflictos contra `origin/develop` (coexistiendo con HU-71) y la documentación operativa.

En la auditoría inicial (`13/12/2026 21:15`), se identificaron **7 defectos reales** (`2` críticos, `3` altos y `2` medios) junto a `16` casos base aprobados. Tras la integración de `origin/develop` y la aplicación de las correcciones en ambos repositorios (`chore(merge): integrar develop en feature/H72-cierre-caso-social`, `fix(web): corregir cierre de caso social HU-72 y documentación QA` y `fix(api): corregir cierre de caso social y contrato HU-72`), el **Re-Test (`15/12/2026 23:11`)** confirma la resolución satisfactoria de **los 7 defectos (`7/7` verificados y cerrados)** sin regresiones en las suites de frontend ni de backend:

1. **`BUG-H72-WEB-01` (`CORREGIDO` — Crítica):** Se extrajo el control de permisos a `src/hooks/usePermisosAsistenciaSocial.ts` aplicando política estricta Fail-Closed (`sesionLista = false` durante `auth.cargando` o `!auth.estaAutenticado`, ignorando `SimulatedSessionContext` cuando existe `AuthContext`, eliminando atajos por rol y evaluando exclusivamente `asistencia_social:crear`, `asistencia_social:leer` y `asistencia_social:fibe:gestionar`), resolviendo `usuarioId` desde `auth.usuario?.id ?? null` e incorporando `'asistencia_social:fibe:gestionar'` en `obtenerPermisosFallback` de `SimulatedSessionContext.tsx`.
2. **`BUG-H72-WEB-02` (`CORREGIDO` — Crítica):** Se integró `origin/develop` (incluida HU-71) en `sgrai-web` y `sgrai-api`, se regeneró `src/types/api-generated.d.ts` y se renumeró la migración backend a `100_cierre_caso_social.ts`. La verificación `git merge-tree --write-tree origin/develop HEAD` finaliza con código de salida `0` y cero conflictos en ambos repositorios.
3. **`BUG-H72-WEB-03` (`CORREGIDO` — Alta):** `actualizarEventoLocalmente` en `useEventosAsistenciaSocial.ts` ahora retira filas cuyo estado deja de coincidir con `filtros.estado`, ajusta `meta.total` y programa recarga silenciosa cuando ingresa o transiciona un registro hacia el filtro activo, respaldado por `eventosConocidos` y guardia temporal `esVersionMasReciente`. En `AsistenciaSocialTabla.tsx`, el modal de detalle se vincula dinámicamente por `eventoSeleccionadoId`, reflejando en vivo el cierre recibido por Socket.io aun bajo filtro activo.
4. **`BUG-H72-WEB-04` (`CORREGIDO` — Alta):** `VinculoEventoAtpPanel.tsx` incorpora `readOnly?: boolean` ocultando selector y botones de mutación en casos archivados (`"Expediente archivado en modo solo lectura."`), invocándose desde `EventoAsistenciaSocialDetalleModal.tsx` cuando `estado` es `FINALIZADO` o `DESCARTADO`, con respaldo backend `409 Conflict` (`CASO_SOCIAL_ARCHIVADO`) en `vinculacion.service.ts` / `vinculacion.repository.ts`.
5. **`BUG-H72-WEB-05` (`CORREGIDO` — Alta):** Se eliminaron todas las referencias a DIDECO y Albergues en `ModalFinalizarCasoSocial.tsx`, pruebas de modal, contrato OpenAPI (`api-generated.d.ts`), esquemas backend y fixture `seed/h72.ts`, agregándose aserciones negativas explícitas contra `/dideco|albergue/i`.
6. **`BUG-H72-WEB-06` (`CORREGIDO` — Media):** `finalizarCasoSocial` en `asistenciaSocialService.ts` consume directamente `apiClient.PATCH` tipado sin casteos `as unknown as`, aplica `normalizarEventoSocial(...)` (mapeando `fecha_cierre` y `observaciones_cierre`), preserva `errorBody.message` en respuestas `403`/`404` y `ModalFinalizarCasoSocial` se monta con `key={casoAFinalizar?.id}`.
7. **`BUG-H72-WEB-07` (`CORREGIDO` — Media):** `AsistenciaSocialTabla.tsx` y `EventoAsistenciaSocialDetalleModal.tsx` utilizan `<Chip />` en Sentence Case con `obtenerVarianteChipEstadoAsistenciaSocial` (`src/lib/utils/chipVariants.ts`); el manual `H72-finalizar-caso-social.md` (`v1.1.0`) refiere `"Ver Detalle"`, Fail-Closed RBAC, regla de propiedad e incluye 4 capturas PNG en `docs/manuals/assets/H72-finalizar-caso-social/`; y la corrida filtrada `npm test -- --run -t "HU-72"` cubre las `8` suites (`53` pruebas).

| Métrica de Calidad | Auditoría Inicial (`13/12/2026 21:15`) | Re-Test Final (`15/12/2026 23:11`) | Estado |
| :--- | :--- | :--- | :--- |
| **Total de Ítems Evaluados en Matriz** | **23** (`7` Defectos Abiertos + `16` Casos Base Aprobados) | **23 / 23 Aprobados (`100%`)** (`7` Corregidos + `16` Base) | **Certificado** |
| **Defectos Abiertos (`ABIERTO`)** | **7** (`2` Críticos, `3` Altos, `2` Medios) | **0** (`7/7` cerrados en Re-Test) | **Cumple** |
| **Suites Dedicadas Dominio Social / RBAC (Vitest)** | `6/6` archivos, `52/52` pruebas | **`8/8` archivos, `82/82` pruebas (`10.77s`)** | **Cumple** |
| **Pruebas Filtradas Vitest (`-t "HU-72"`)** | `2` archivos (`10` pruebas) | **`8` archivos pasando (`53` pruebas, `192` archivos omitidos, `36.09s`)** | **Cumple** |
| **Suite Global `sgrai-web` (Vitest)** | `176/176` archivos (`1358/1358`) | **`200/200` archivos, `1599/1599` pruebas (`--maxWorkers=2`, `111.87s`)** | **Sin Regresiones** |
| **Suites Backend HU-72 + Vinculación + OpenAPI** | `5/5` archivos (`34/34`) | **`7/7` archivos, `56/56` pruebas (`2.21s`)** | **Cumple** |
| **Suite Global `sgrai-api` (Vitest)** | No ejecutada en alcance completo | **`194/194` archivos, `1762/1762` pruebas (`15.29s`)** | **Sin Regresiones** |
| **Compilación TypeScript (`typecheck` web y api)** | `0` errores | **`0` errores (`Exit code: 0` en ambos repositorios)** | **Cumple** |
| **Análisis Estático (`npm run lint`) y Fuentes** | `0` errores (`5` warnings previos) | **`0` errores ESLint; `0` imports `next/font/google`** | **Cumple** |
| **Build de Producción (`npm run build`)** | Exitoso (`51/51` páginas estáticas) | **Exitoso (`54/54` páginas estáticas + dinámicas, `44s`)** | **Cumple** |
| **Integridad de Merge vs `origin/develop`** | Fallido (`4` conflictos web, `5` api) | **Limpio (`git merge-tree` exit `0`, `0` conflictos en `web` y `api`)** | **Cumple** |
| **Verificación HTTP/cURL y Socket.io (`localhost:3099`)** | `200`, `400`, `401`, `403`, `404`, `409` + WS en vivo | Evidencia HTTP/WS registrada (`13/12/2026`); contrato revalidado vía `route.test.ts` + `openapi.json` (`15/12/2026`) | **Verificado** |

---

## 2. Registro Técnico de Defectos Detectados y Verificación de Cierre

### 2.1. `BUG-H72-WEB-01` (Severidad: Crítica — Corregido) — Bypass de permiso `asistencia_social:fibe:gestionar` por rol y ruptura de política Fail-Closed
- **Estado:** `CORREGIDO` (Verificado en Re-Test `15/12/2026 23:11`)
- **Archivos actualizados:**
  - `src/hooks/usePermisosAsistenciaSocial.ts` (líneas 1–62)
  - `src/components/asistencia-social/AsistenciaSocialClient.tsx` (líneas 38–50, 76, 178–190)
  - `src/context/SimulatedSessionContext.tsx` (líneas 110, 139, 150)
- **Hallazgo original (`13/12/2026`):** Cortocircuito por nombre/código de rol (`Asistente Social`, `Encargado`, `Administrador`) que ignoraba revocaciones de `asistencia_social:fibe:gestionar`, falta de bloqueo Fail-Closed durante `auth.cargando` o `!auth.estaAutenticado`, paso de `usuarioActivo.id` en lugar de `auth.usuario?.id`, y omisión del permiso en `obtenerPermisosFallback`.
- **Verificación de corrección en Re-Test:**
  1. `usePermisosAsistenciaSocial.ts` aplica Fail-Closed (`sesionLista = !auth.cargando && auth.estaAutenticado` cuando `AuthContext` está presente, ignorando por completo la sesión simulada) y evalúa exclusivamente `tienePermiso('asistencia_social:fibe:gestionar')`, `tienePermiso('asistencia_social:crear')` y `tienePermiso('asistencia_social:leer')`.
  2. `usuarioId` resuelve `auth.usuario?.id ?? null` en sesiones autenticadas.
  3. `obtenerPermisosFallback` en `SimulatedSessionContext.tsx` incluye `'asistencia_social:fibe:gestionar'` para Administrador, Encargado y Asistente Social.
  4. Validado por `AsistenciaSocialClient.test.tsx` (`15/15`, incluyendo revocación sobre `ASISTENTE_SOCIAL`, estado `auth.cargando` y usuario no autenticado) y `SimulatedSessionContext.test.tsx` (`6/6`).

---

### 2.2. `BUG-H72-WEB-02` (Severidad: Crítica — Corregido) — Conflictos de fusión contra `origin/develop` y desfase de rama
- **Estado:** `CORREGIDO` (Verificado en Re-Test `15/12/2026 23:11`)
- **Archivos e historial verificados:**
  - Merge `chore(merge): integrar develop en feature/H72-cierre-caso-social` en `sgrai-web` y `sgrai-api`
  - `src/types/api-generated.d.ts`, `src/components/asistencia-social/AsistenciaSocialClient.tsx`, `AsistenciaSocialTabla.tsx`, `useEventosAsistenciaSocial.test.ts`
  - `../api/src/lib/db/migrations/100_cierre_caso_social.ts` y `__tests__/100_cierre_caso_social.test.ts`
- **Hallazgo original (`13/12/2026`):** `4` conflictos en `sgrai-web`, `5` conflictos en `sgrai-api` frente a `origin/develop`, contrato OpenAPI desactualizado y migración numerada como `077_cierre_caso_social.ts`.
- **Verificación de corrección en Re-Test:**
  1. `git merge-tree --write-tree origin/develop HEAD` devuelve salida `0` (`0` conflictos) tanto en `sgrai-web` como en `sgrai-api` tras integrar `origin/develop` (incluida HU-71).
  2. Coexistencia verificada entre acciones HU-71 (`Registrar Ficha FIBE` / `Editar Ficha FIBE`) y HU-72 (`Finalizar` / `Finalizar Caso Social`) en `AsistenciaSocialTabla.test.tsx` (`7/7`) y `AsistenciaSocialClient.test.tsx` (`15/15`).
  3. Migración backend renumerada a `100_cierre_caso_social.ts` (`4/4` pruebas en `100_cierre_caso_social.test.ts`) y especificación OpenAPI verificada en `openapi.json/__tests__/route.test.ts`.

---

### 2.3. `BUG-H72-WEB-03` (Severidad: Alta — Corregido) — Regresión de reactividad bajo filtro de estado en `useEventosAsistenciaSocial.ts` y `AsistenciaSocialTabla.tsx`
- **Estado:** `CORREGIDO` (Verificado en Re-Test `15/12/2026 23:11`)
- **Archivos actualizados:**
  - `src/hooks/useEventosAsistenciaSocial.ts` (líneas 1–424)
  - `src/components/asistencia-social/AsistenciaSocialTabla.tsx` (líneas 94, 104–108, 577)
- **Hallazgo original (`13/12/2026`):** Al operar con filtro `EN_EVALUACION_FIBE` o `FINALIZADO`, `actualizarEventoLocalmente` dejaba filas inconsistentes o descartaba eventos WebSocket no presentes en página, mientras el modal de detalle retenía una instantánea estática sin actualizarse en vivo.
- **Verificación de corrección en Re-Test:**
  1. `actualizarEventoLocalmente` evalúa `filtrosRef.current.estado`, expulsa casos cuya transición los saca del filtro activo, actualiza `meta.total` y ejecuta recarga silenciosa debounced (`programarRecarga`) ante entradas nuevas o páginas incompletas, manteniendo un diccionario `eventosConocidos` protegido contra paquetes tardíos mediante `esVersionMasReciente`.
  2. `AsistenciaSocialTabla.tsx` resuelve el detalle abierto por `eventoSeleccionadoId` desde `eventosConocidos` y `eventos`, reflejando el estado `FINALIZADO` en tiempo real dentro del modal abierto aun cuando el registro haya salido de la tabla filtrada (`AsistenciaSocialClient.test.tsx` y `useEventosAsistenciaSocial.test.ts`, `13/13` passing).

---

### 2.4. `BUG-H72-WEB-04` (Severidad: Alta — Corregido) — Archivo de lectura incompleto en `EventoAsistenciaSocialDetalleModal.tsx` (`VinculoEventoAtpPanel` editable)
- **Estado:** `CORREGIDO` (Verificado en Re-Test `15/12/2026 23:11`)
- **Archivos actualizados:**
  - `src/components/eventos-atp/VinculoEventoAtpPanel.tsx` (líneas 26, 154–173)
  - `src/components/asistencia-social/EventoAsistenciaSocialDetalleModal.tsx` (línea 384)
  - `../api/src/modules/eventos-atp/vinculacion.repository.ts` y `vinculacion.service.ts`
- **Hallazgo original (`13/12/2026`):** En casos `FINALIZADO` o `DESCARTADO`, el panel de vínculo ATP permanecía habilitado para editar o desvincular.
- **Verificación de corrección en Re-Test:**
  1. `EventoAsistenciaSocialDetalleModal.tsx` pasa `readOnly={datos.estado === 'FINALIZADO' || datos.estado === 'DESCARTADO'}` a `<VinculoEventoAtpPanel />`.
  2. Cuando `readOnly` es `true`, `VinculoEventoAtpPanel` omite selector y botones mutantes y muestra `"Expediente archivado en modo solo lectura."` (`EventoAsistenciaSocialDetalleModal.test.tsx`, `11/11`).
  3. En `sgrai-api`, `vinculacion.service.ts` / `vinculacion.repository.ts` refuerzan la restricción con `409 Conflict` (`CASO_SOCIAL_ARCHIVADO`), verificado en `vinculacion.service.test.ts` (`15/15`).

---

### 2.5. `BUG-H72-WEB-05` (Severidad: Alta — Corregido) — Referencia a derivación externa no permitida en `ModalFinalizarCasoSocial.tsx`, pruebas y OpenAPI (Regla §3.5)
- **Estado:** `CORREGIDO` (Verificado en Re-Test `15/12/2026 23:11`)
- **Archivos actualizados:**
  - `src/components/asistencia-social/ModalFinalizarCasoSocial.tsx` (línea 176)
  - `src/components/asistencia-social/__tests__/ModalFinalizarCasoSocial.test.tsx` (líneas 166–181) y `EventoAsistenciaSocialDetalleModal.test.tsx`
  - `src/types/api-generated.d.ts`, `../api/src/modules/eventos-atp/asistencia-social.schema.ts` y `../api/scripts/seed/h72.ts`
- **Hallazgo original (`13/12/2026`):** El placeholder de dictamen, pruebas y ejemplos OpenAPI hacían referencia a DIDECO en lugar de mantenerse acotados al levantamiento FIBE y archivo comunal DGRD.
- **Verificación de corrección en Re-Test:** `ModalFinalizarCasoSocial.tsx` exhibe `placeholder="Ej. Se completa la evaluación FIBE en terreno y se consolida el expediente en el archivo DGRD."`; el barrido recursivo en código fuente, OpenAPI, manuales H72, esquemas backend y fixture `seed/h72.ts` arroja `0` coincidencias de DIDECO o albergues fuera de aserciones negativas explícitas (`not.toMatch(/dideco|albergue/i)`).

---

### 2.6. `BUG-H72-WEB-06` (Severidad: Media — Corregido) — Casteos inseguros `as unknown as`, omisión de normalización y pérdida de mensajes de error en `finalizarCasoSocial`
- **Estado:** `CORREGIDO` (Verificado en Re-Test `15/12/2026 23:11`)
- **Archivos actualizados:**
  - `src/services/asistenciaSocialService.ts` (líneas 430–490)
  - `src/components/asistencia-social/AsistenciaSocialTabla.tsx` (línea 583)
- **Hallazgo original (`13/12/2026`):** `finalizarCasoSocial` realizaba múltiples casteos `as unknown as`, omitía `normalizarEventoSocial(...)`, descartaba `errorBody.message` en `403`/`404` y montaba `ModalFinalizarCasoSocial` sin `key`.
- **Verificación de corrección en Re-Test:** `finalizarCasoSocial` invoca directamente `apiClient.PATCH('/api/eventos-atp/asistencia-social/{id}', ...)` sin `as unknown as`, normaliza la respuesta mediante `normalizarEventoSocial(data.data)` (incluyendo `fecha_cierre` y `observaciones_cierre`), preserva `errorBody.message` en `403`, `404` y `409` (`asistenciaSocialService.test.ts`, `19/19`), y `AsistenciaSocialTabla.tsx` monta `<ModalFinalizarCasoSocial key={casoAFinalizar?.id} ... />`.

---

### 2.7. `BUG-H72-WEB-07` (Severidad: Media — Corregido) — Uso de `<span>` inline en lugar de `<Chip />`, inconsistencias en manual y filtrado `-t "HU-72"`
- **Estado:** `CORREGIDO` (Verificado en Re-Test `15/12/2026 23:11`)
- **Archivos actualizados:**
  - `src/lib/utils/chipVariants.ts` (líneas 25–43) y `src/lib/utils/__tests__/chipVariants.test.ts` (`5/5`)
  - `src/components/asistencia-social/AsistenciaSocialTabla.tsx` (líneas 230–236, 351–356) y `EventoAsistenciaSocialDetalleModal.tsx` (líneas 355–368)
  - `docs/manuals/H72-finalizar-caso-social.md`, `docs/manuals/H28-crear-evento-asistencia-social.md` y `docs/manuals/assets/H72-finalizar-caso-social/*.png`
  - Suites Vitest HU-72 etiquetadas uniformemente
- **Hallazgo original (`13/12/2026`):** Badges con `<span>` inline en `ALL CAPS`, manual citando `"Ver Ficha"` sin capturas en `assets/` y cobertura parcial del filtro `-t "HU-72"`.
- **Verificación de corrección en Re-Test:**
  1. Tabla y modal renderizan badges institucionales planos con `<Chip />` en Sentence Case vía `obtenerVarianteChipPrioridad` y `obtenerVarianteChipEstadoAsistenciaSocial`.
  2. `docs/manuals/H72-finalizar-caso-social.md` (`v1.1.0`) describe el flujo real con `"Ver Detalle"`, RBAC Fail-Closed, alcance por propiedad de asignación y referencia a `100_cierre_caso_social.ts`, respaldado por 4 capturas PNG en `docs/manuals/assets/H72-finalizar-caso-social/`.
  3. `npm test -- --run -t "HU-72"` ejecuta las `8` suites vinculadas (`53` pruebas aprobadas de `ModalFinalizarCasoSocial`, `AsistenciaSocialTabla`, `EventoAsistenciaSocialDetalleModal`, `AsistenciaSocialClient`, `useEventosAsistenciaSocial`, `asistenciaSocialService`, `SimulatedSessionContext` y `chipVariants`).

---

## 3. Matriz Consolidada de Casos de Prueba (13 Columnas)

| ID Caso | Título del Caso de Prueba | Tipo de Prueba | Nivel | Prioridad | Precondición | Datos de Prueba (Payload / Headers / Query) | Resultado Esperado | Resultado Obtenido | Estado | Fecha / Hora Ejecución | Fecha / Hora Re-Test | Solución / Commit |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **BUG-H72-WEB-01** | Cumplimiento estricto RBAC (`asistencia_social:fibe:gestionar`) sin bypass por rol y política Fail-Closed en `usePermisosAsistenciaSocial`, `AsistenciaSocialClient` y `SimulatedSessionContext` | Seguridad / RBAC | Hook / Componente | Crítica | Usuario autenticado con rol `Asistente Social` o `Encargado` cuyo permiso `asistencia_social:fibe:gestionar` fue revocado, o estado `auth.cargando = true`. | `AuthContext`: `{ cargando: false, estaAutenticado: true, usuario: { rolCodigo: 'ASISTENTE_SOCIAL' }, tienePermiso: () => false }`; fallback en `SimulatedSessionContext`. | El cliente oculta **Finalizar** y **Finalizar Caso Social** cuando falta `asistencia_social:fibe:gestionar`, retorna `false` en carga/no autenticado y fallback incluye el permiso. | Verificado en Re-Test: `usePermisosAsistenciaSocial.ts` aplica Fail-Closed estricto sin bypass por rol, resuelve `auth.usuario?.id`, `SimulatedSessionContext` incluye el permiso y `AsistenciaSocialClient.test.tsx` (`15/15`) + `SimulatedSessionContext.test.tsx` (`6/6`) aprueban. | APROBADO | 13/12/2026 21:15 | 15/12/2026 23:11 | fix(web): corregir cierre de caso social HU-72 y documentación QA |
| **BUG-H72-WEB-02** | Integración limpia sin conflictos de fusión contra `origin/develop` en `sgrai-web` y consistencia con `sgrai-api` | Integración / Git | Repositorio / CI | Crítica | Rama `feature/H72-cierre-caso-social` con `origin/develop` (incluida HU-71) integrado. | `git merge-tree --write-tree origin/develop HEAD` en `web` y `api`; revisión de `100_cierre_caso_social.ts` y contrato OpenAPI. | Código de salida `0` (`0` conflictos) preservando HU-31, HU-49, HU-62, HU-42/44/77/23/47, HU-71, OpenAPI regenerado y secuencia válida de migraciones. | Verificado en Re-Test: `git merge-tree` exit `0` en `sgrai-web` y `sgrai-api` (`0` conflictos); migración `100_cierre_caso_social.ts` (`4/4`) y `openapi.json/__tests__/route.test.ts` (`1/1`) aprobados. | APROBADO | 13/12/2026 21:15 | 15/12/2026 23:11 | chore(merge): integrar develop en feature/H72-cierre-caso-social |
| **BUG-H72-WEB-03** | Sincronización reactiva de bandeja y modal de detalle abierto bajo filtros por estado tras cierre local o evento `asistencia_social:actualizada` | Tiempo Real / Filtros | Hook / Componente | Alta | Tabla filtrada por `estado = 'EN_EVALUACION_FIBE'` o `estado = 'FINALIZADO'`; detalle abierto durante actualización WebSocket. | Filtro `EN_EVALUACION_FIBE` al ejecutar `onEventoActualizado(finalizado)`; filtro `FINALIZADO` al recibir `asistencia_social:actualizada`. | Bajo filtro `EN_EVALUACION_FIBE` el caso cerrado se retira de la lista; bajo `FINALIZADO` recarga/agrega el caso; el modal abierto refleja el cambio de estado. | Verificado en Re-Test: `actualizarEventoLocalmente` expulsa/recarga según `filtros.estado` con `esVersionMasReciente` y `AsistenciaSocialTabla` sincroniza detalle vía `eventoSeleccionadoId` (`13/13` en `useEventosAsistenciaSocial.test.ts`, `15/15` en `AsistenciaSocialClient.test.tsx`). | APROBADO | 13/12/2026 21:15 | 15/12/2026 23:11 | fix(web): corregir cierre de caso social HU-72 y documentación QA |
| **BUG-H72-WEB-04** | Bloqueo integral de edición en archivo de lectura para casos `FINALIZADO` y `DESCARTADO` incluyendo vinculación ATP (`VinculoEventoAtpPanel`) (CA-4) | Regla de Negocio / UI | Componente / Modal / API | Alta | Caso en estado `FINALIZADO` abierto en `EventoAsistenciaSocialDetalleModal` por usuario con permiso `eventos_atp:vincular`. | `datos={{ ...evento, estado: 'FINALIZADO', eventoAtpId: null }}`, `usePuedeVincularEventoAtp = true`, prop `readOnly`. | La ficha muestra únicamente información de lectura sin selectores ni botones de vinculación o desvinculación ATP; backend rechaza mutaciones archivadas (`409`). | Verificado en Re-Test: `EventoAsistenciaSocialDetalleModal` pasa `readOnly` en estados `FINALIZADO` o `DESCARTADO`, `VinculoEventoAtpPanel` oculta acciones (`11/11`) y `vinculacion.service.test.ts` (`15/15`) valida `CASO_SOCIAL_ARCHIVADO`. | APROBADO | 13/12/2026 21:15 | 15/12/2026 23:11 | fix(web): corregir cierre de caso social HU-72 y documentación QA |
| **BUG-H72-WEB-05** | Ausencia de referencias operativas a DIDECO y Albergues en UI, pruebas y contratos OpenAPI de cierre social (Regla §3.5) | Cumplimiento / Regla de Negocio | Componente / Contrato | Alta | Inspección de `ModalFinalizarCasoSocial`, pruebas HU-72, `api-generated.d.ts` y esquema/seed API. | Búsqueda de menciones a DIDECO o albergues en componentes, pruebas HU-72, OpenAPI, manuales H72 y backend. | Cero menciones operativas a DIDECO o albergues en placeholders, ejemplos OpenAPI y fixtures; enfoque exclusivo en FIBE y DGRD. | Verificado en Re-Test: placeholder actualizado a dictamen FIBE/DGRD, cero referencias operativas en UI/OpenAPI/backend y aserción negativa en `ModalFinalizarCasoSocial.test.tsx` (`6/6`) aprobada. | APROBADO | 13/12/2026 21:15 | 15/12/2026 23:11 | fix(web): corregir cierre de caso social HU-72 y documentación QA |
| **BUG-H72-WEB-06** | Tipado OpenAPI sin casteos `as unknown as`, normalización en `finalizarCasoSocial`, preservación de mensajes `403`/`404` y `key` en modal | Calidad de Código / DAL | Servicio / UI | Media | Inspección de `finalizarCasoSocial` y `normalizarEventoSocial` en `asistenciaSocialService.ts` y montaje en `AsistenciaSocialTabla.tsx`. | Llamada `apiClient.PATCH('/api/eventos-atp/asistencia-social/{id}', ...)` y error `403`/`404` con `{ message }` personalizado. | Uso directo de tipos generados sin `as unknown as`, normalización aplicada (incluyendo `fecha_cierre`/`observaciones_cierre`), `errorBody.message` preservado y `key` en modal. | Verificado en Re-Test: servicio sin `as unknown as`, `normalizarEventoSocial` mapea snake_case y preserva `message` en `403`/`404` (`asistenciaSocialService.test.ts`, `19/19`) y `<ModalFinalizarCasoSocial key={casoAFinalizar?.id} />`. | APROBADO | 13/12/2026 21:15 | 15/12/2026 23:11 | fix(web): corregir cierre de caso social HU-72 y documentación QA |
| **BUG-H72-WEB-07** | Estandarización de badges con `<Chip />`, coherencia documental en manual H72 con capturas y etiquetado completo de suite `-t "HU-72"` | Estándares UI / Doc / CI | UI / Docs / Tests | Media | Revisión de `AsistenciaSocialTabla`, `EventoAsistenciaSocialDetalleModal`, `chipVariants.ts`, `H72-finalizar-caso-social.md` y corrida `-t "HU-72"`. | `npm test -- --run -t "HU-72"`, `chipVariants.test.ts`, `H72-finalizar-caso-social.md` y `assets/H72-finalizar-caso-social/`. | Estados y prioridades renderizados con `<Chip />` en Sentence Case, manual refiere `"Ver Detalle"` con capturas y `-t "HU-72"` cubre todas las suites de la historia. | Verificado en Re-Test: `<Chip />` con `obtenerVarianteChipEstadoAsistenciaSocial` (`5/5`), manual actualizado con 4 capturas PNG en `assets/H72-finalizar-caso-social/` y `-t "HU-72"` ejecuta `8` archivos (`53` pruebas aprobadas). | APROBADO | 13/12/2026 21:15 | 15/12/2026 23:11 | fix(web): corregir cierre de caso social HU-72 y documentación QA |
| **CP-H72-WEB-01** | Visibilidad de acción rápida `Finalizar` en tabla exclusivamente para casos en estado `EN_EVALUACION_FIBE` con permiso habilitado (CA-1) | Funcional / UI | Componente | Crítica | Tabla con casos en `EN_EVALUACION_FIBE`, `PENDIENTE`, `ASIGNADO`, `FINALIZADO` y `DESCARTADO` bajo `puedeGestionarFibe = true`. | `AsistenciaSocialTabla` con `crearEvento({ estado: 'EN_EVALUACION_FIBE' })` y estados de control. | Botón `Finalizar` visible únicamente en filas `EN_EVALUACION_FIBE`; ausente en `PENDIENTE`, `ASIGNADO`, `FINALIZADO` y `DESCARTADO`. | Botón `Finalizar` renderizado exclusivamente en filas `EN_EVALUACION_FIBE`; revalidado en Re-Test (`AsistenciaSocialTabla.test.tsx`, `7/7`). | APROBADO | 13/12/2026 21:15 | 15/12/2026 23:11 | feat(asistencia-social): habilitar cierre formal de casos sociales (HU-72) |
| **CP-H72-WEB-02** | Ocultamiento de acción `Finalizar` en tabla y `Finalizar Caso Social` en ficha cuando `puedeGestionarFibe = false` (CA-1) | Seguridad / UI | Componente | Alta | Caso en estado `EN_EVALUACION_FIBE` renderizado con `puedeGestionarFibe = false` y `puedeFinalizar = false`. | `AsistenciaSocialTabla` (`puedeGestionarFibe={false}`) y `EventoAsistenciaSocialDetalleModal` (`puedeFinalizar={false}`). | Ningún botón de cierre se renderiza en la fila de la tabla ni en el pie del modal de detalle. | Botones `Finalizar` y `Finalizar Caso Social` ausentes del DOM cuando las props son `false`; revalidado tras integración HU-71 (`AsistenciaSocialTabla.test.tsx`, `7/7`; `EventoAsistenciaSocialDetalleModal.test.tsx`, `11/11`). | APROBADO | 13/12/2026 21:15 | 15/12/2026 23:11 | feat(asistencia-social): habilitar cierre formal de casos sociales (HU-72) |
| **CP-H72-WEB-03** | Acción `Finalizar Caso Social` en pie del modal de detalle para casos `EN_EVALUACION_FIBE` y transición al modal de confirmación (CA-1, CA-2) | Funcional / UI | Componente / Modal | Alta | Usuario con `puedeGestionarFibe = true` abre detalle de caso `EN_EVALUACION_FIBE` en `AsistenciaSocialTabla`. | Clic en `Ver Detalle` → clic en `Finalizar Caso Social` dentro de `EventoAsistenciaSocialDetalleModal`. | Se muestra `Finalizar Caso Social` en pie del modal; al pulsarlo cierra la ficha y abre `ModalFinalizarCasoSocial` con el caso seleccionado. | Botón visible, dispara `onSolicitarFinalizar`, cierra el detalle y despliega `ModalFinalizarCasoSocial`; revalidado en Re-Test (`7/7` y `11/11`). | APROBADO | 13/12/2026 21:15 | 15/12/2026 23:11 | feat(asistencia-social): habilitar cierre formal de casos sociales (HU-72) |
| **CP-H72-WEB-04** | Contenido del modal de confirmación: código, dirección, afectados, aviso irreversible, dictamen opcional y límite `2000` caracteres (CA-2) | Funcional / Validación | Componente | Crítica | `ModalFinalizarCasoSocial` abierto sobre `AS-2026-0001`. | Apertura de modal con `personasAfectadas: 4`, `familiasAfectadas: 1` e inspección de `textarea` y contador. | Muestra código `AS-2026-0001`, dirección, afectados, aviso `Confirmación irreversible`, campo opcional con `maxLength={2000}` y contador `0/2000`. | Todos los elementos de contexto, advertencia irreversible y restricción `maxLength={2000}` verificados en `ModalFinalizarCasoSocial.test.tsx` (`6/6` passing en Re-Test). | APROBADO | 13/12/2026 21:15 | 15/12/2026 23:11 | fix(web): corregir cierre de caso social HU-72 y documentación QA |
| **CP-H72-WEB-05** | Confirmación de cierre con dictamen con espacios laterales (trimming) y envío de `observacionesCierre: null` cuando se omite o queda vacío (CA-2, CA-3) | Funcional / DAL | Componente / Servicio | Crítica | `ModalFinalizarCasoSocial` abierto y servicio `finalizarCasoSocial`. | Caso A: `'  Se entrega kit de emergencia.  '`; Caso B: `'   '` o `undefined`. | Caso A envía `'Se entrega kit de emergencia.'`; Caso B envía `{ estado: 'FINALIZADO', observacionesCierre: null }` mediante `PATCH`. | Trimming y envío `null` revalidados en Re-Test (`asistenciaSocialService.test.ts` `19/19`, `ModalFinalizarCasoSocial.test.tsx` `6/6`) y contrastados en vivo el `13/12/2026`. | APROBADO | 13/12/2026 21:15 | 15/12/2026 23:11 | fix(web): corregir cierre de caso social HU-72 y documentación QA |
| **CP-H72-WEB-06** | Cierre exitoso desde `ModalFinalizarCasoSocial`: toast institucional, callback `onSuccess` y cierre del modal (CA-2, CA-3, CA-4) | Funcional / Feedback | Componente | Crítica | API responde HTTP `200 OK` con el caso en estado `FINALIZADO`. | Respuesta `{ message: 'Caso finalizado', data: { estado: 'FINALIZADO', fechaCierre: '...' } }`. | Muestra toast `Caso social finalizado`, invoca `onSuccess(actualizado)` y cierra el modal sin errores. | Toast disparado, `onSuccess` llamado con objeto finalizado y `onClose` ejecutado correctamente (`ModalFinalizarCasoSocial.test.tsx`, `6/6` en Re-Test). | APROBADO | 13/12/2026 21:15 | 15/12/2026 23:11 | feat(asistencia-social): habilitar cierre formal de casos sociales (HU-72) |
| **CP-H72-WEB-07** | Transición real `EN_EVALUACION_FIBE -> FINALIZADO` en endpoint `PATCH /api/eventos-atp/asistencia-social/{id}` con persistencia de `fechaCierre` y dictamen (CA-3) | Integración / API HTTP | Backend / Contrato | Crítica | Endpoint `PATCH /api/eventos-atp/asistencia-social/{id}` y caso en estado `EN_EVALUACION_FIBE`. | `PATCH /api/eventos-atp/asistencia-social/a7200000-0000-4000-8000-000000000011` + JWT `asistente.social.h72@valdivia.cl` + dictamen. | HTTP `200 OK`, `data.estado === "FINALIZADO"`, `data.fechaCierre` ISO 8601 no nulo y persistencia verificable en `GET ?estado=FINALIZADO`. | HTTP `200 OK` verificado en vivo contra `localhost:3099` (`13/12/2026`, `fechaCierre: "2026-12-14T00:14:26.985Z"`); contrato y esquema revalidados en Re-Test (`route.test.ts` `18/18`, `service` `6/6`, `repository` `7/7`). | APROBADO | 13/12/2026 21:15 | 15/12/2026 23:11 | fix(api): corregir cierre de caso social y contrato HU-72 |
| **CP-H72-WEB-08** | Manejo en DAL y UI de conflicto `409 Conflict` (`ESTADO_NO_FINALIZABLE`) manteniendo modal abierto ante cierre concurrente o estado inválido | Concurrencia / Resiliencia | Servicio / Modal / API | Crítica | Caso en estado distinto a `EN_EVALUACION_FIBE` (`PENDIENTE`, `ASIGNADO`, `FINALIZADO`) o cerrado concurrentemente. | `PATCH` sobre `AS-QA-H72-03` (`PENDIENTE`), `AS-QA-H72-04` (`ASIGNADO`), `AS-QA-H72-05` (`FINALIZADO`) y reintento en `AS-QA-H72-01`. | API retorna HTTP `409` con `codigo: "ESTADO_NO_FINALIZABLE"`; `ModalFinalizarCasoSocial` muestra el error en `InlineNotice` y no cierra el modal. | API validada en vivo (`13/12/2026`) y revalidada en Re-Test vía `route.test.ts` (`18/18`), `asistenciaSocialService.test.ts` (`19/19`) y `ModalFinalizarCasoSocial.test.tsx` (`6/6`). | APROBADO | 13/12/2026 21:15 | 15/12/2026 23:11 | fix(web): corregir cierre de caso social HU-72 y documentación QA |
| **CP-H72-WEB-09** | Validación RBAC y errores `401 Unauthorized`, `403 Forbidden`, `404 Not Found` y `400 Bad Request` en API y servicio web | Seguridad / Robustez | Servicio / API HTTP | Crítica | Solicitudes sin token, con rol `Call Center`, con UUID inválido, con dictamen `> 2000` caracteres y con UUID inexistente. | `PATCH` sin JWT (`401`), JWT `callcenter@valdivia.cl` (`403`), UUID `'no-es-uuid'` (`400`), `2001` caracteres (`400`) y `99999999-...` (`404`). | API retorna `401`, `403` (`asistencia_social:fibe:gestionar`), `400` (`errors[]`) y `404`; `finalizarCasoSocial` lanza `AsistenciaSocialServiceError` preservando el mensaje del servidor. | Verificado en vivo en `localhost:3099` (`13/12/2026`) y revalidado en Re-Test sobre mensajes `403`/`404` en `asistenciaSocialService.test.ts` (`19/19`) y `route.test.ts` (`18/18`). | APROBADO | 13/12/2026 21:15 | 15/12/2026 23:11 | fix(web): corregir cierre de caso social HU-72 y documentación QA |
| **CP-H72-WEB-10** | Visualización de indicador `FINALIZADO` en tabla y sección `4. Cierre del Caso Social` con fecha y dictamen en ficha (CA-4) | Funcional / UI | Componente | Alta | Caso en estado `FINALIZADO` con `fechaCierre` y `observacionesCierre` en `AsistenciaSocialTabla` y `EventoAsistenciaSocialDetalleModal`. | `estado: 'FINALIZADO'`, `fechaCierre: '2026-11-20T15:30:00.000Z'`, `observacionesCierre: '...'`. | Fila exhibe `<Chip variant="success">` con texto `Finalizado` sin botón `Finalizar`; ficha despliega sección `4. Cierre del Caso Social` y bloquea edición completa. | Revalidado en Re-Test: `<Chip>` en verde Sentence Case, sección `4. Cierre del Caso Social` con dictamen/fecha y modo lectura ATP (`AsistenciaSocialTabla.test.tsx` `7/7`, `EventoAsistenciaSocialDetalleModal.test.tsx` `11/11`). | APROBADO | 13/12/2026 21:15 | 15/12/2026 23:11 | fix(web): corregir cierre de caso social HU-72 y documentación QA |
| **CP-H72-WEB-11** | Emisión en tiempo real de `asistencia_social:actualizada` hacia salas `centro_mando`, `sala:encargados`, `encargado` y `asistente_social` (CA-5) | Tiempo Real / WebSocket | API / Socket.io | Crítica | Cliente Socket.io autenticado unido a `centro_mando`, `sala:encargados` y `asistente_social`. | Cierre de `AS-QA-H72-02` vía `PATCH` contra `http://localhost:3099` con listener en `asistencia_social:actualizada`. | El servidor emite evento `asistencia_social:actualizada` con objeto normalizado incluyendo `estado: "FINALIZADO"` y `fechaCierre`. | Evento `asistencia_social:actualizada` recibido en vivo (`13/12/2026`); emisión y contrato de payload revalidados en Re-Test (`asistencia-social.finalizar.service.test.ts` `6/6` y `route.test.ts` `18/18`). | APROBADO | 13/12/2026 21:15 | 15/12/2026 23:11 | fix(api): corregir cierre de caso social y contrato HU-72 |
| **CP-H72-WEB-12** | Recepción reactiva de `asistencia_social:actualizada` en `useEventosAsistenciaSocial` sin filtro activo y preservación de `detallesEvaluacion` (CA-5) | Tiempo Real / Reactividad | Hook / Unitario | Alta | Hook `useEventosAsistenciaSocial({ pagina: 1, limite: 10 })` sin filtro de estado. | Emisión de `asistencia_social:actualizada` con `estado: 'FINALIZADO'`, `fechaCierre` y `observacionesCierre`. | El estado de la fila transiciona a `FINALIZADO`, incorpora `fechaCierre`/`observacionesCierre` y preserva `detallesEvaluacion` previos si no vienen en el payload. | Comportamiento revalidado en Re-Test en `useEventosAsistenciaSocial.test.ts` (`13/13` pruebas aprobadas). | APROBADO | 13/12/2026 21:15 | 15/12/2026 23:11 | fix(web): corregir cierre de caso social HU-72 y documentación QA |
| **CP-H72-WEB-13** | Recepción de `asistencia_social:actualizada` en Centro de Mando (`useEncargadoKanbanSocket`, `useIncidentesKanban`, `IncidenteDetalleDrawer`) (CA-5) | Tiempo Real / Integración | Hooks / Mando | Alta | Tablero Kanban y `IncidenteDetalleDrawer` suscritos a salas `encargado` y `sala:encargados`. | Payload `asistencia_social:actualizada` con `estado: 'FINALIZADO'` e `incidenteId` vinculado. | `useEncargadoKanbanSocket` normaliza y deduplica el evento; `useIncidentesKanban` actualiza `eventoAsistenciaSocial.estado` y `IncidenteDetalleDrawer` recarga el detalle. | Suscripciones, deduplicación, actualización de tarjeta y recarga en Drawer revalidadas en Re-Test (`IncidenteDetalleDrawer.test.tsx` `45/45` y suite global `200/200`). | APROBADO | 13/12/2026 21:15 | 15/12/2026 23:11 | feat(asistencia-social): habilitar cierre formal de casos sociales (HU-72) |
| **CP-H72-WEB-14** | Independencia operativa de incidentes vinculados: cierre de caso social no altera el estado del incidente (`Notas Adicionales`) | Regla de Negocio / Regresión | API / Integración | Crítica | Caso `AS-QA-H72-01` (`EN_EVALUACION_FIBE`) vinculado al incidente `INC-EST-0004` en estado `EN_ATENCION`. | Consulta `GET /api/incidentes/a1e10000-0000-4000-8000-000000000004` antes y después de finalizar `AS-QA-H72-01`. | El incidente vinculado mantiene su estado `EN_ATENCION` y sus misiones intactas tras finalizar el caso social. | Verificado en vivo el `13/12/2026` (`INC-EST-0004` conservó `EN_ATENCION`); transacción aislada sobre `evento_asistencia_social` revalidada en `asistencia-social.finalizar.repository.test.ts` (`7/7`, `15/12/2026`). | APROBADO | 13/12/2026 21:15 | 15/12/2026 23:11 | feat(asistencia-social): implementar cierre formal de casos sociales (HU-72) |
| **CP-H72-WEB-15** | Ejecución integral de suites Vitest dedicadas (`8/8`), suite global web (`200/200`), backend HU-72 (`7/7`) y global backend (`194/194`) | Regresión / Calidad | Unitario / Integración | Crítica | Entorno Node/Vitest en `sgrai-web` y `sgrai-api` tras fixes finales. | `npm test -- --run -t "HU-72"`, `8` suites dedicadas web, `npm test -- --run --maxWorkers=2`, `7` suites HU-72/OpenAPI api y `npm --prefix ../api test -- --run`. | `100%` de pruebas pasando en ambos repositorios sin regresiones introducidas por HU-72. | `sgrai-web`: `8/8` suites sociales (`82/82`), `-t "HU-72"` (`53/53`), global `200/200` (`1599/1599`); `sgrai-api`: `7/7` (`56/56`) y global `194/194` (`1762/1762`) aprobados. | APROBADO | 13/12/2026 21:15 | 15/12/2026 23:11 | fix(web): corregir cierre de caso social HU-72 y documentación QA |
| **CP-H72-WEB-16** | Verificación estática (`typecheck` en `web` y `api`, `npm run lint`), ausencia de `next/font/google` y build productivo (`npm run build`) | Calidad / Build / CI | Estático / Build | Crítica | Código en `HEAD` de `feature/H72-cierre-caso-social` tras `chore(merge)` y fixes. | `npm run typecheck`, `npm run lint`, `grep -rn "next/font/google" src`, `npm run build` y `npm --prefix ../api run typecheck`. | `0` errores TypeScript en web y api, `0` errores ESLint, sin imports de Google Fonts y build Next.js exitoso. | `typecheck` exit `0` en `web` y `api`, `eslint` exit `0` (`0` errores), sin Google Fonts y `next build --webpack` compiló `54/54` rutas estáticas + dinámicas (`44s`). | APROBADO | 13/12/2026 21:15 | 15/12/2026 23:11 | fix(web): corregir cierre de caso social HU-72 y documentación QA |

---

## 4. Exportación Tabular (TSV)

````tsv
ID Caso	Título del Caso de Prueba	Tipo de Prueba	Nivel	Prioridad	Precondición	Datos de Prueba (Payload / Headers / Query)	Resultado Esperado	Resultado Obtenido	Estado	Fecha / Hora Ejecución	Fecha / Hora Re-Test	Solución / Commit
BUG-H72-WEB-01	Cumplimiento estricto RBAC (asistencia_social:fibe:gestionar) sin bypass por rol y política Fail-Closed en usePermisosAsistenciaSocial, AsistenciaSocialClient y SimulatedSessionContext	Seguridad / RBAC	Hook / Componente	Crítica	Usuario autenticado con rol Asistente Social o Encargado cuyo permiso asistencia_social:fibe:gestionar fue revocado, o estado auth.cargando = true.	AuthContext: { cargando: false, estaAutenticado: true, usuario: { rolCodigo: 'ASISTENTE_SOCIAL' }, tienePermiso: () => false }; fallback en SimulatedSessionContext.	El cliente oculta Finalizar y Finalizar Caso Social cuando falta asistencia_social:fibe:gestionar, retorna false en carga/no autenticado y fallback incluye el permiso.	Verificado en Re-Test: usePermisosAsistenciaSocial.ts aplica Fail-Closed estricto sin bypass por rol, resuelve auth.usuario?.id, SimulatedSessionContext incluye el permiso y AsistenciaSocialClient.test.tsx (15/15) + SimulatedSessionContext.test.tsx (6/6) aprueban.	APROBADO	13/12/2026 21:15	15/12/2026 23:11	fix(web): corregir cierre de caso social HU-72 y documentación QA
BUG-H72-WEB-02	Integración limpia sin conflictos de fusión contra origin/develop en sgrai-web y consistencia con sgrai-api	Integración / Git	Repositorio / CI	Crítica	Rama feature/H72-cierre-caso-social con origin/develop (incluida HU-71) integrado.	git merge-tree --write-tree origin/develop HEAD en web y api; revisión de 100_cierre_caso_social.ts y contrato OpenAPI.	Código de salida 0 (0 conflictos) preservando HU-31, HU-49, HU-62, HU-42/44/77/23/47, HU-71, OpenAPI regenerado y secuencia válida de migraciones.	Verificado en Re-Test: git merge-tree exit 0 en sgrai-web y sgrai-api (0 conflictos); migración 100_cierre_caso_social.ts (4/4) y openapi.json/__tests__/route.test.ts (1/1) aprobados.	APROBADO	13/12/2026 21:15	15/12/2026 23:11	chore(merge): integrar develop en feature/H72-cierre-caso-social
BUG-H72-WEB-03	Sincronización reactiva de bandeja y modal de detalle abierto bajo filtros por estado tras cierre local o evento asistencia_social:actualizada	Tiempo Real / Filtros	Hook / Componente	Alta	Tabla filtrada por estado = 'EN_EVALUACION_FIBE' o estado = 'FINALIZADO'; detalle abierto durante actualización WebSocket.	Filtro EN_EVALUACION_FIBE al ejecutar onEventoActualizado(finalizado); filtro FINALIZADO al recibir asistencia_social:actualizada.	Bajo filtro EN_EVALUACION_FIBE el caso cerrado se retira de la lista; bajo FINALIZADO recarga/agrega el caso; el modal abierto refleja el cambio de estado.	Verificado en Re-Test: actualizarEventoLocalmente expulsa/recarga según filtros.estado con esVersionMasReciente y AsistenciaSocialTabla sincroniza detalle vía eventoSeleccionadoId (13/13 en useEventosAsistenciaSocial.test.ts, 15/15 en AsistenciaSocialClient.test.tsx).	APROBADO	13/12/2026 21:15	15/12/2026 23:11	fix(web): corregir cierre de caso social HU-72 y documentación QA
BUG-H72-WEB-04	Bloqueo integral de edición en archivo de lectura para casos FINALIZADO y DESCARTADO incluyendo vinculación ATP (VinculoEventoAtpPanel) (CA-4)	Regla de Negocio / UI	Componente / Modal / API	Alta	Caso en estado FINALIZADO abierto en EventoAsistenciaSocialDetalleModal por usuario con permiso eventos_atp:vincular.	datos={{ ...evento, estado: 'FINALIZADO', eventoAtpId: null }}, usePuedeVincularEventoAtp = true, prop readOnly.	La ficha muestra únicamente información de lectura sin selectores ni botones de vinculación o desvinculación ATP; backend rechaza mutaciones archivadas (409).	Verificado en Re-Test: EventoAsistenciaSocialDetalleModal pasa readOnly={FINALIZADO|DESCARTADO}, VinculoEventoAtpPanel oculta acciones (11/11) y vinculacion.service.test.ts (15/15) valida CASO_SOCIAL_ARCHIVADO.	APROBADO	13/12/2026 21:15	15/12/2026 23:11	fix(web): corregir cierre de caso social HU-72 y documentación QA
BUG-H72-WEB-05	Ausencia de referencias operativas a DIDECO y Albergues en UI, pruebas y contratos OpenAPI de cierre social (Regla §3.5)	Cumplimiento / Regla de Negocio	Componente / Contrato	Alta	Inspección de ModalFinalizarCasoSocial, pruebas HU-72, api-generated.d.ts y esquema/seed API.	Búsqueda /albergue|dideco/i en componentes, pruebas HU-72, OpenAPI, manuales H72 y backend.	Cero menciones operativas a DIDECO o albergues en placeholders, ejemplos OpenAPI y fixtures; enfoque exclusivo en FIBE y DGRD.	Verificado en Re-Test: placeholder actualizado a dictamen FIBE/DGRD, cero referencias operativas en UI/OpenAPI/backend y aserción negativa not.toMatch(/dideco|albergue/i) aprobada (ModalFinalizarCasoSocial.test.tsx, 6/6).	APROBADO	13/12/2026 21:15	15/12/2026 23:11	fix(web): corregir cierre de caso social HU-72 y documentación QA
BUG-H72-WEB-06	Tipado OpenAPI sin casteos as unknown as, normalización en finalizarCasoSocial, preservación de mensajes 403/404 y key en modal	Calidad de Código / DAL	Servicio / UI	Media	Inspección de finalizarCasoSocial y normalizarEventoSocial en asistenciaSocialService.ts y montaje en AsistenciaSocialTabla.tsx.	Llamada apiClient.PATCH('/api/eventos-atp/asistencia-social/{id}', ...) y error 403/404 con { message } personalizado.	Uso directo de tipos generados sin as unknown as, normalización aplicada (incluyendo fecha_cierre/observaciones_cierre), errorBody.message preservado y key en modal.	Verificado en Re-Test: servicio sin as unknown as, normalizarEventoSocial mapea snake_case y preserva message en 403/404 (asistenciaSocialService.test.ts, 19/19) y ModalFinalizarCasoSocial usa key={casoAFinalizar?.id}.	APROBADO	13/12/2026 21:15	15/12/2026 23:11	fix(web): corregir cierre de caso social HU-72 y documentación QA
BUG-H72-WEB-07	Estandarización de badges con Chip, coherencia documental en manual H72 con capturas y etiquetado completo de suite -t "HU-72"	Estándares UI / Doc / CI	UI / Docs / Tests	Media	Revisión de AsistenciaSocialTabla, EventoAsistenciaSocialDetalleModal, chipVariants.ts, H72-finalizar-caso-social.md y corrida -t "HU-72".	npm test -- --run -t "HU-72", chipVariants.test.ts, H72-finalizar-caso-social.md y assets/H72-finalizar-caso-social/.	Estados y prioridades renderizados con Chip en Sentence Case, manual refiere "Ver Detalle" con capturas y -t "HU-72" cubre todas las suites de la historia.	Verificado en Re-Test: Chip con obtenerVarianteChipEstadoAsistenciaSocial (5/5), manual actualizado con 4 capturas PNG en assets/H72-finalizar-caso-social/ y -t "HU-72" ejecuta 8 archivos (53 pruebas aprobadas).	APROBADO	13/12/2026 21:15	15/12/2026 23:11	fix(web): corregir cierre de caso social HU-72 y documentación QA
CP-H72-WEB-01	Visibilidad de acción rápida Finalizar en tabla exclusivamente para casos en estado EN_EVALUACION_FIBE con permiso habilitado (CA-1)	Funcional / UI	Componente	Crítica	Tabla con casos en EN_EVALUACION_FIBE, PENDIENTE, ASIGNADO, FINALIZADO y DESCARTADO bajo puedeGestionarFibe = true.	AsistenciaSocialTabla con crearEvento({ estado: 'EN_EVALUACION_FIBE' }) y estados de control.	Botón Finalizar visible únicamente en filas EN_EVALUACION_FIBE; ausente en PENDIENTE, ASIGNADO, FINALIZADO y DESCARTADO.	Botón Finalizar renderizado exclusivamente en filas EN_EVALUACION_FIBE; revalidado en Re-Test (AsistenciaSocialTabla.test.tsx, 7/7).	APROBADO	13/12/2026 21:15	15/12/2026 23:11	feat(asistencia-social): habilitar cierre formal de casos sociales (HU-72)
CP-H72-WEB-02	Ocultamiento de acción Finalizar en tabla y Finalizar Caso Social en ficha cuando puedeGestionarFibe = false (CA-1)	Seguridad / UI	Componente	Alta	Caso en estado EN_EVALUACION_FIBE renderizado con puedeGestionarFibe = false y puedeFinalizar = false.	AsistenciaSocialTabla (puedeGestionarFibe={false}) y EventoAsistenciaSocialDetalleModal (puedeFinalizar={false}).	Ningún botón de cierre se renderiza en la fila de la tabla ni en el pie del modal de detalle.	Botones Finalizar y Finalizar Caso Social ausentes del DOM cuando las props son false; revalidado tras integración HU-71 (AsistenciaSocialTabla.test.tsx, 7/7; EventoAsistenciaSocialDetalleModal.test.tsx, 11/11).	APROBADO	13/12/2026 21:15	15/12/2026 23:11	feat(asistencia-social): habilitar cierre formal de casos sociales (HU-72)
CP-H72-WEB-03	Acción Finalizar Caso Social en pie del modal de detalle para casos EN_EVALUACION_FIBE y transición al modal de confirmación (CA-1, CA-2)	Funcional / UI	Componente / Modal	Alta	Usuario con puedeGestionarFibe = true abre detalle de caso EN_EVALUACION_FIBE en AsistenciaSocialTabla.	Clic en Ver Detalle -> clic en Finalizar Caso Social dentro de EventoAsistenciaSocialDetalleModal.	Se muestra Finalizar Caso Social en pie del modal; al pulsarlo cierra la ficha y abre ModalFinalizarCasoSocial con el caso seleccionado.	Botón visible, dispara onSolicitarFinalizar, cierra el detalle y despliega ModalFinalizarCasoSocial; revalidado en Re-Test (7/7 y 11/11).	APROBADO	13/12/2026 21:15	15/12/2026 23:11	feat(asistencia-social): habilitar cierre formal de casos sociales (HU-72)
CP-H72-WEB-04	Contenido del modal de confirmación: código, dirección, afectados, aviso irreversible, dictamen opcional y límite 2000 caracteres (CA-2)	Funcional / Validación	Componente	Crítica	ModalFinalizarCasoSocial abierto sobre AS-2026-0001.	Apertura de modal con personasAfectadas: 4, familiasAfectadas: 1 e inspección de textarea y contador.	Muestra código AS-2026-0001, dirección, afectados, aviso Confirmación irreversible, campo opcional con maxLength={2000} y contador 0/2000.	Todos los elementos de contexto, advertencia irreversible y restricción maxLength={2000} verificados en ModalFinalizarCasoSocial.test.tsx (6/6 passing en Re-Test).	APROBADO	13/12/2026 21:15	15/12/2026 23:11	fix(web): corregir cierre de caso social HU-72 y documentación QA
CP-H72-WEB-05	Confirmación de cierre con dictamen con espacios laterales (trimming) y envío de observacionesCierre: null cuando se omite o queda vacío (CA-2, CA-3)	Funcional / DAL	Componente / Servicio	Crítica	ModalFinalizarCasoSocial abierto y servicio finalizarCasoSocial.	Caso A: '  Se entrega kit de emergencia.  '; Caso B: '   ' o undefined.	Caso A envía 'Se entrega kit de emergencia.'; Caso B envía { estado: 'FINALIZADO', observacionesCierre: null } mediante PATCH.	Trimming y envío null revalidados en Re-Test (asistenciaSocialService.test.ts 19/19, ModalFinalizarCasoSocial.test.tsx 6/6) y contrastados en vivo el 13/12/2026.	APROBADO	13/12/2026 21:15	15/12/2026 23:11	fix(web): corregir cierre de caso social HU-72 y documentación QA
CP-H72-WEB-06	Cierre exitoso desde ModalFinalizarCasoSocial: toast institucional, callback onSuccess y cierre del modal (CA-2, CA-3, CA-4)	Funcional / Feedback	Componente	Crítica	API responde HTTP 200 OK con el caso en estado FINALIZADO.	Respuesta { message: 'Caso finalizado', data: { estado: 'FINALIZADO', fechaCierre: '...' } }.	Muestra toast Caso social finalizado, invoca onSuccess(actualizado) y cierra el modal sin errores.	Toast disparado, onSuccess llamado con objeto finalizado y onClose ejecutado correctamente (ModalFinalizarCasoSocial.test.tsx, 6/6 en Re-Test).	APROBADO	13/12/2026 21:15	15/12/2026 23:11	feat(asistencia-social): habilitar cierre formal de casos sociales (HU-72)
CP-H72-WEB-07	Transición real EN_EVALUACION_FIBE -> FINALIZADO en endpoint PATCH /api/eventos-atp/asistencia-social/{id} con persistencia de fechaCierre y dictamen (CA-3)	Integración / API HTTP	Backend / Contrato	Crítica	Endpoint PATCH /api/eventos-atp/asistencia-social/{id} y caso en estado EN_EVALUACION_FIBE.	PATCH /api/eventos-atp/asistencia-social/a7200000-0000-4000-8000-000000000011 + JWT asistente.social.h72@valdivia.cl + dictamen.	HTTP 200 OK, data.estado === "FINALIZADO", data.fechaCierre ISO 8601 no nulo y persistencia verificable en GET ?estado=FINALIZADO.	HTTP 200 OK verificado en vivo contra localhost:3099 (13/12/2026, fechaCierre: "2026-12-14T00:14:26.985Z"); contrato y esquema revalidados en Re-Test (route.test.ts 18/18, service 6/6, repository 7/7).	APROBADO	13/12/2026 21:15	15/12/2026 23:11	fix(api): corregir cierre de caso social y contrato HU-72
CP-H72-WEB-08	Manejo en DAL y UI de conflicto 409 Conflict (ESTADO_NO_FINALIZABLE) manteniendo modal abierto ante cierre concurrente o estado inválido	Concurrencia / Resiliencia	Servicio / Modal / API	Crítica	Caso en estado distinto a EN_EVALUACION_FIBE (PENDIENTE, ASIGNADO, FINALIZADO) o cerrado concurrentemente.	PATCH sobre AS-QA-H72-03 (PENDIENTE), AS-QA-H72-04 (ASIGNADO), AS-QA-H72-05 (FINALIZADO) y reintento en AS-QA-H72-01.	API retorna HTTP 409 con codigo: "ESTADO_NO_FINALIZABLE"; ModalFinalizarCasoSocial muestra el error en InlineNotice y no cierra el modal.	API validada en vivo (13/12/2026) y revalidada en Re-Test vía route.test.ts (18/18), asistenciaSocialService.test.ts (19/19) y ModalFinalizarCasoSocial.test.tsx (6/6).	APROBADO	13/12/2026 21:15	15/12/2026 23:11	fix(web): corregir cierre de caso social HU-72 y documentación QA
CP-H72-WEB-09	Validación RBAC y errores 401 Unauthorized, 403 Forbidden, 404 Not Found y 400 Bad Request en API y servicio web	Seguridad / Robustez	Servicio / API HTTP	Crítica	Solicitudes sin token, con rol Call Center, con UUID inválido, con dictamen > 2000 caracteres y con UUID inexistente.	PATCH sin JWT (401), JWT callcenter@valdivia.cl (403), UUID 'no-es-uuid' (400), 2001 caracteres (400) y 99999999-... (404).	API retorna 401, 403 (asistencia_social:fibe:gestionar), 400 (errors[]) y 404; finalizarCasoSocial lanza AsistenciaSocialServiceError preservando el mensaje del servidor.	Verificado en vivo en localhost:3099 (13/12/2026) y revalidado en Re-Test sobre mensajes 403/404 en asistenciaSocialService.test.ts (19/19) y route.test.ts (18/18).	APROBADO	13/12/2026 21:15	15/12/2026 23:11	fix(web): corregir cierre de caso social HU-72 y documentación QA
CP-H72-WEB-10	Visualización de indicador FINALIZADO en tabla y sección 4. Cierre del Caso Social con fecha y dictamen en ficha (CA-4)	Funcional / UI	Componente	Alta	Caso en estado FINALIZADO con fechaCierre y observacionesCierre en AsistenciaSocialTabla y EventoAsistenciaSocialDetalleModal.	estado: 'FINALIZADO', fechaCierre: '2026-11-20T15:30:00.000Z', observacionesCierre: '...'.	Fila exhibe Chip variant="success" con texto Finalizado sin botón Finalizar; ficha despliega sección 4. Cierre del Caso Social y bloquea edición completa.	Revalidado en Re-Test: Chip en verde Sentence Case, sección 4. Cierre del Caso Social con dictamen/fecha y modo lectura ATP (AsistenciaSocialTabla.test.tsx 7/7, EventoAsistenciaSocialDetalleModal.test.tsx 11/11).	APROBADO	13/12/2026 21:15	15/12/2026 23:11	fix(web): corregir cierre de caso social HU-72 y documentación QA
CP-H72-WEB-11	Emisión en tiempo real de asistencia_social:actualizada hacia salas centro_mando, sala:encargados, encargado y asistente_social (CA-5)	Tiempo Real / WebSocket	API / Socket.io	Crítica	Cliente Socket.io autenticado unido a centro_mando, sala:encargados y asistente_social.	Cierre de AS-QA-H72-02 vía PATCH contra http://localhost:3099 con listener en asistencia_social:actualizada.	El servidor emite evento asistencia_social:actualizada con objeto normalizado incluyendo estado: "FINALIZADO" y fechaCierre.	Evento asistencia_social:actualizada recibido en vivo (13/12/2026); emisión y contrato de payload revalidados en Re-Test (asistencia-social.finalizar.service.test.ts 6/6 y route.test.ts 18/18).	APROBADO	13/12/2026 21:15	15/12/2026 23:11	fix(api): corregir cierre de caso social y contrato HU-72
CP-H72-WEB-12	Recepción reactiva de asistencia_social:actualizada en useEventosAsistenciaSocial sin filtro activo y preservación de detallesEvaluacion (CA-5)	Tiempo Real / Reactividad	Hook / Unitario	Alta	Hook useEventosAsistenciaSocial({ pagina: 1, limite: 10 }) sin filtro de estado.	Emisión de asistencia_social:actualizada con estado: 'FINALIZADO', fechaCierre y observacionesCierre.	El estado de la fila transiciona a FINALIZADO, incorpora fechaCierre/observacionesCierre y preserva detallesEvaluacion previos si no vienen en el payload.	Comportamiento revalidado en Re-Test en useEventosAsistenciaSocial.test.ts (13/13 pruebas aprobadas).	APROBADO	13/12/2026 21:15	15/12/2026 23:11	fix(web): corregir cierre de caso social HU-72 y documentación QA
CP-H72-WEB-13	Recepción de asistencia_social:actualizada en Centro de Mando (useEncargadoKanbanSocket, useIncidentesKanban, IncidenteDetalleDrawer) (CA-5)	Tiempo Real / Integración	Hooks / Mando	Alta	Tablero Kanban y IncidenteDetalleDrawer suscritos a salas encargado y sala:encargados.	Payload asistencia_social:actualizada con estado: 'FINALIZADO' e incidenteId vinculado.	useEncargadoKanbanSocket normaliza y deduplica el evento; useIncidentesKanban actualiza eventoAsistenciaSocial.estado y IncidenteDetalleDrawer recarga el detalle.	Suscripciones, deduplicación, actualización de tarjeta y recarga en Drawer revalidadas en Re-Test (IncidenteDetalleDrawer.test.tsx 45/45 y suite global 200/200).	APROBADO	13/12/2026 21:15	15/12/2026 23:11	feat(asistencia-social): habilitar cierre formal de casos sociales (HU-72)
CP-H72-WEB-14	Independencia operativa de incidentes vinculados: cierre de caso social no altera el estado del incidente (Notas Adicionales)	Regla de Negocio / Regresión	API / Integración	Crítica	Caso AS-QA-H72-01 (EN_EVALUACION_FIBE) vinculado al incidente INC-EST-0004 en estado EN_ATENCION.	Consulta GET /api/incidentes/a1e10000-0000-4000-8000-000000000004 antes y después de finalizar AS-QA-H72-01.	El incidente vinculado mantiene su estado EN_ATENCION y sus misiones intactas tras finalizar el caso social.	Verificado en vivo el 13/12/2026 (INC-EST-0004 conservó EN_ATENCION); transacción aislada sobre evento_asistencia_social revalidada en asistencia-social.finalizar.repository.test.ts (7/7, 15/12/2026).	APROBADO	13/12/2026 21:15	15/12/2026 23:11	feat(asistencia-social): implementar cierre formal de casos sociales (HU-72)
CP-H72-WEB-15	Ejecución integral de suites Vitest dedicadas (8/8), suite global web (200/200), backend HU-72 (7/7) y global backend (194/194)	Regresión / Calidad	Unitario / Integración	Crítica	Entorno Node/Vitest en sgrai-web y sgrai-api tras fixes finales.	npm test -- --run -t "HU-72", 8 suites dedicadas web, npm test -- --run --maxWorkers=2, 7 suites HU-72/OpenAPI api y npm --prefix ../api test -- --run.	100% de pruebas pasando en ambos repositorios sin regresiones introducidas por HU-72.	sgrai-web: 8/8 suites sociales (82/82), -t "HU-72" (53/53), global 200/200 (1599/1599); sgrai-api: 7/7 (56/56) y global 194/194 (1762/1762) aprobados.	APROBADO	13/12/2026 21:15	15/12/2026 23:11	fix(web): corregir cierre de caso social HU-72 y documentación QA
CP-H72-WEB-16	Verificación estática (typecheck en web y api, npm run lint), ausencia de next/font/google y build productivo (npm run build)	Calidad / Build / CI	Estático / Build	Crítica	Código en HEAD de feature/H72-cierre-caso-social tras chore(merge) y fixes.	npm run typecheck, npm run lint, grep -rn "next/font/google" src, npm run build y npm --prefix ../api run typecheck.	0 errores TypeScript en web y api, 0 errores ESLint, sin imports de Google Fonts y build Next.js exitoso.	typecheck exit 0 en web y api, eslint exit 0 (0 errores), sin Google Fonts y next build --webpack compiló 54/54 rutas estáticas + dinámicas (44s).	APROBADO	13/12/2026 21:15	15/12/2026 23:11	fix(web): corregir cierre de caso social HU-72 y documentación QA
````

---

## 5. Guía de Ejecución Replicable Paso a Paso

### 5.1. Pruebas Automatizadas (Vitest), Compilación y Calidad Estática (`sgrai-web` y `sgrai-api` — Re-Test `15/12/2026 23:11`)

```bash
# 1. Suites dedicadas del dominio Asistencia Social / RBAC / Chip (8 archivos, 82 pruebas)
npm test -- --run \
  src/components/asistencia-social/__tests__/ModalFinalizarCasoSocial.test.tsx \
  src/components/asistencia-social/__tests__/AsistenciaSocialTabla.test.tsx \
  src/components/asistencia-social/__tests__/EventoAsistenciaSocialDetalleModal.test.tsx \
  src/components/asistencia-social/__tests__/AsistenciaSocialClient.test.tsx \
  src/hooks/__tests__/useEventosAsistenciaSocial.test.ts \
  src/services/__tests__/asistenciaSocialService.test.ts \
  src/context/__tests__/SimulatedSessionContext.test.tsx \
  src/lib/utils/__tests__/chipVariants.test.ts
```
**Resultado observado (`15/12/2026`):**
```text
 Test Files  8 passed (8)
      Tests  82 passed (82)
   Duration  10.77s
```

```bash
# 2. Ejecución filtrada por etiqueta HU-72 (verificación BUG-H72-WEB-07)
npm test -- --run -t "HU-72"
```
**Resultado observado (`15/12/2026`):**
```text
 ✓ src/components/asistencia-social/__tests__/EventoAsistenciaSocialDetalleModal.test.tsx (11 tests | 8 skipped) 967ms
 ✓ src/components/asistencia-social/__tests__/AsistenciaSocialClient.test.tsx (15 tests | 10 skipped) 1846ms
 ✓ src/components/asistencia-social/__tests__/AsistenciaSocialTabla.test.tsx (7 tests | 3 skipped) 1171ms
 ✓ src/hooks/__tests__/useEventosAsistenciaSocial.test.ts (13 tests) 1112ms
 ✓ src/components/asistencia-social/__tests__/ModalFinalizarCasoSocial.test.tsx (6 tests) 1220ms
 ✓ src/context/__tests__/SimulatedSessionContext.test.tsx (6 tests | 4 skipped) 197ms
 ✓ src/services/__tests__/asistenciaSocialService.test.ts (19 tests) 44ms
 ✓ src/lib/utils/__tests__/chipVariants.test.ts (5 tests | 4 skipped) 3ms

 Test Files  8 passed | 192 skipped (200)
      Tests  53 passed | 1546 skipped (1599)
   Duration  36.09s
```

```bash
# 3. Suites globales (web y api), typecheck, ESLint, verificación de fuentes y build de producción
npm test -- --run --maxWorkers=2
npm run typecheck
npm run lint
grep -rn "next/font/google" src || echo "OK: sin Google Fonts"
npm run build
```
**Resultados observados (`15/12/2026`):**
- `npm test -- --run --maxWorkers=2`: `Test Files 200 passed (200)`, `Tests 1599 passed (1599)` (`Duration 111.87s`). *(Nota técnica: en corridas con saturación paralela de workers como `--run` sin límite o `--maxWorkers=4`, la suite preexistente `MisionDetalleModal.test.tsx` —sin modificaciones respecto a `origin/develop`— presentó sensibilidad de timeout de 5s en `1/1599` caso; ejecutada de manera aislada aprueba `40/40` en `2.66s` y con `--maxWorkers=2` aprueba la totalidad de `200/200` archivos).*
- `npm run typecheck` (`next typegen --webpack && tsc --noEmit`): `Exit code: 0` (`0` errores tras regenerar `.next`).
- `npm run lint`: `Exit code: 0` (`0` errores).
- `grep -rn "next/font/google" src`: `OK: sin Google Fonts`.
- `npm run build` (`next build --webpack`): `Exit code: 0` (`54/54` rutas estáticas + dinámicas, `44s`).

```bash
# 4. Verificación backend HU-72, vinculación, OpenAPI y suite global en sgrai-api
npm --prefix ../api test -- --run \
  src/app/api/eventos-atp/asistencia-social/[id]/__tests__/route.test.ts \
  src/modules/eventos-atp/__tests__/asistencia-social.finalizar.schema.test.ts \
  src/modules/eventos-atp/__tests__/asistencia-social.finalizar.service.test.ts \
  src/modules/eventos-atp/__tests__/asistencia-social.finalizar.repository.test.ts \
  src/lib/db/migrations/__tests__/100_cierre_caso_social.test.ts \
  src/modules/eventos-atp/__tests__/vinculacion.service.test.ts \
  src/app/openapi.json/__tests__/route.test.ts

npm --prefix ../api run typecheck
npm --prefix ../api test -- --run
```
**Resultados observados (`15/12/2026`):**
- `7` suites específicas HU-72/OpenAPI/vinculación: `Test Files 7 passed (7)`, `Tests 56 passed (56)` (`Duration 2.21s`).
- `npm --prefix ../api run typecheck`: `Exit code: 0` (`0` errores).
- Suite global `sgrai-api`: `Test Files 194 passed (194)`, `Tests 1762 passed (1762)` (`Duration 15.29s`).

### 5.2. Verificación de Integración Git (`BUG-H72-WEB-02`) y Regla §3.5 (`BUG-H72-WEB-05`)

```bash
git merge-tree --write-tree origin/develop HEAD
git --git-dir=../api/.git --work-tree=../api merge-tree --write-tree origin/develop HEAD
```
**Resultados observados (`15/12/2026`):**
- `sgrai-web`: árbol `7dd44f2ce6ddcd7c2b446d5d305409088d7bfe01`, `Exit code: 0` (`0` conflictos).
- `sgrai-api`: árbol `f167e4ca9389a2a4556b5a76e791a4b4d854f0ed`, `Exit code: 0` (`0` conflictos).

```bash
grep -rn "DIDECO\|dideco\|albergue" \
  src/components/asistencia-social/ \
  src/types/api-generated.d.ts \
  docs/manuals/H72* \
  ../api/src/modules/eventos-atp/ \
  ../api/scripts/seed/h72.ts
```
**Resultado observado (`15/12/2026`):** únicamente coinciden las aserciones negativas de verificación en `src/components/asistencia-social/__tests__/ModalFinalizarCasoSocial.test.tsx` (líneas `166`, `180`, `181`: `expect(...).not.toMatch(/dideco|albergue/i)`); cero referencias operativas en UI, esquema backend, OpenAPI, manuales ni fixtures.

### 5.3. Pruebas HTTP / cURL y WebSocket en Vivo (`http://localhost:3099` sobre `sgrai_qa_h72`)

*(Evidencia ejecutada en vivo el `13/12/2026 21:15` sobre `sgrai-api` y base aislada `sgrai_qa_h72`; contrato HTTP, permisos RBAC, transición terminal y emisión WebSocket revalidados en Re-Test `15/12/2026` mediante `route.test.ts`, `asistencia-social.finalizar.service.test.ts` y `openapi.json/__tests__/route.test.ts`).*

#### Preparación de fixture idempotente y autenticación JWT
```bash
DATABASE_URL="postgresql://sgrai:sgrai_dev@localhost:5001/sgrai_qa_h72" npm --prefix ../api run seed:h72

API="http://localhost:3099"
TOKEN_AS=$(curl -sS -X POST "$API/api/seguridad/login" \
  -H "Content-Type: application/json" \
  -d '{"identificador":"asistente.social.h72@valdivia.cl","password":"Valdivia2026!"}' \
  | node -e "console.log(JSON.parse(require('fs').readFileSync(0,'utf8')).data.token)")

TOKEN_CC=$(curl -sS -X POST "$API/api/seguridad/login" \
  -H "Content-Type: application/json" \
  -d '{"identificador":"callcenter@valdivia.cl","password":"Valdivia2026!"}' \
  | node -e "console.log(JSON.parse(require('fs').readFileSync(0,'utf8')).data.token)")

TOKEN_ENC=$(curl -sS -X POST "$API/api/seguridad/login" \
  -H "Content-Type: application/json" \
  -d '{"identificador":"encargado@valdivia.cl","password":"Valdivia2026!"}' \
  | node -e "console.log(JSON.parse(require('fs').readFileSync(0,'utf8')).data.token)")
```

#### Escenario A: Seguridad RBAC y validación de entrada (`401`, `403`, `400`, `404`)
```bash
# Sin token -> 401 Unauthorized
curl -sS -w "\nHTTP:%{http_code}\n" -X PATCH "$API/api/eventos-atp/asistencia-social/a7200000-0000-4000-8000-000000000011" \
  -H "Content-Type: application/json" \
  -d '{"estado":"FINALIZADO"}'
```
**Respuesta real (`401`):**
```json
{"message":"Se requiere cabecera de autenticación Authorization: Bearer <token> o X-User-Id."}
```

```bash
# Usuario Call Center sin permiso asistencia_social:fibe:gestionar -> 403 Forbidden
curl -sS -w "\nHTTP:%{http_code}\n" -X PATCH "$API/api/eventos-atp/asistencia-social/a7200000-0000-4000-8000-000000000011" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN_CC" \
  -d '{"estado":"FINALIZADO"}'
```
**Respuesta real (`403`):**
```json
{"message":"No cuenta con el permiso requerido: asistencia_social:fibe:gestionar"}
```

```bash
# UUID inválido y dictamen > 2000 caracteres -> 400 Bad Request
curl -sS -w "\nHTTP:%{http_code}\n" -X PATCH "$API/api/eventos-atp/asistencia-social/no-es-uuid" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN_AS" \
  -d '{"estado":"FINALIZADO"}'

LONG_TEXT=$(node -e "console.log('A'.repeat(2001))")
curl -sS -w "\nHTTP:%{http_code}\n" -X PATCH "$API/api/eventos-atp/asistencia-social/a7200000-0000-4000-8000-000000000011" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN_AS" \
  -d "{\"estado\":\"FINALIZADO\",\"observacionesCierre\":\"$LONG_TEXT\"}"
```
**Respuestas reales (`400`):**
```json
{"message":"Identificador de evento de asistencia social inválido.","errors":[{"campo":"id","mensaje":"El identificador del evento de asistencia social debe ser un UUID válido"}]}
{"message":"Datos de cierre del caso social inválidos.","errors":[{"campo":"observacionesCierre","mensaje":"El resumen de dictamen final no puede superar los 2000 caracteres"}]}
```

```bash
# Caso inexistente -> 404 Not Found
curl -sS -w "\nHTTP:%{http_code}\n" -X PATCH "$API/api/eventos-atp/asistencia-social/99999999-9999-4999-8999-999999999999" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN_AS" \
  -d '{"estado":"FINALIZADO"}'
```
**Respuesta real (`404`):**
```json
{"message":"Caso de asistencia social con ID '99999999-9999-4999-8999-999999999999' no encontrado."}
```

#### Escenario B: Conflicto de transición de estado (`409 Conflict` — `PENDIENTE`, `ASIGNADO`, `FINALIZADO`)
```bash
curl -sS -w "\nHTTP:%{http_code}\n" -X PATCH "$API/api/eventos-atp/asistencia-social/a7200000-0000-4000-8000-000000000013" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN_AS" \
  -d '{"estado":"FINALIZADO"}'
```
**Respuesta real (`409`):**
```json
{"statusCode":409,"error":"Conflict","codigo":"ESTADO_NO_FINALIZABLE","message":"El caso social 'AS-QA-H72-03' se encuentra en estado 'PENDIENTE' y no puede finalizarse. Solo se permite el cierre desde 'EN_EVALUACION_FIBE'.","detalles":{"estadoActual":"PENDIENTE"}}
```

#### Escenario C: Cierre exitoso con dictamen, independencia de incidente vinculado y bloqueo de concurrencia (`200 OK` + `409`)
```bash
# 1. Verificar incidente vinculado antes del cierre
curl -sS "$API/api/incidentes/a1e10000-0000-4000-8000-000000000004" \
  -H "Authorization: Bearer $TOKEN_ENC" \
  | node -e "const d=JSON.parse(require('fs').readFileSync(0,'utf8')).data;console.log({id:d.id,codigo:d.codigo,estado:d.estado});"

# 2. Finalizar caso AS-QA-H72-01 con dictamen
curl -sS -w "\nHTTP:%{http_code}\n" -X PATCH "$API/api/eventos-atp/asistencia-social/a7200000-0000-4000-8000-000000000011" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN_AS" \
  -d '{"estado":"FINALIZADO","observacionesCierre":"Evaluación FIBE completada en domicilio; expediente archivado en DGRD."}'

# 3. Verificar que el incidente vinculado conserva su estado
curl -sS "$API/api/incidentes/a1e10000-0000-4000-8000-000000000004" \
  -H "Authorization: Bearer $TOKEN_ENC" \
  | node -e "const d=JSON.parse(require('fs').readFileSync(0,'utf8')).data;console.log({id:d.id,codigo:d.codigo,estado:d.estado});"

# 4. Reintento concurrente sobre AS-QA-H72-01 -> 409 Conflict
curl -sS -w "\nHTTP:%{http_code}\n" -X PATCH "$API/api/eventos-atp/asistencia-social/a7200000-0000-4000-8000-000000000011" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN_AS" \
  -d '{"estado":"FINALIZADO"}'
```
**Respuestas reales observadas:**
- Incidente antes y después: `{ id: 'a1e10000-0000-4000-8000-000000000004', codigo: 'INC-EST-0004', estado: 'EN_ATENCION' }`.
- `PATCH` (`200 OK`):
```json
{"message":"Caso de asistencia social finalizado exitosamente.","data":{"id":"a7200000-0000-4000-8000-000000000011","codigo":"AS-QA-H72-01","estado":"FINALIZADO","fechaCierre":"2026-12-14T00:14:26.985Z","observacionesCierre":"Evaluación FIBE completada en domicilio; expediente archivado en DGRD.","incidenteId":"a1e10000-0000-4000-8000-000000000004","incidenteCodigo":"INC-EST-0004"}}
```
- Reintento concurrente (`409`):
```json
{"statusCode":409,"error":"Conflict","codigo":"ESTADO_NO_FINALIZABLE","message":"El caso social 'AS-QA-H72-01' se encuentra en estado 'FINALIZADO' y no puede finalizarse. Solo se permite el cierre desde 'EN_EVALUACION_FIBE'.","detalles":{"estadoActual":"FINALIZADO"}}
```

#### Escenario D: Cierre sin dictamen (`observacionesCierre: null`) y verificación de evento WebSocket `asistencia_social:actualizada`
```bash
node -e '
const { io } = require("./node_modules/socket.io-client");
(async () => {
  const API = "http://localhost:3099";
  const loginRes = await fetch(`${API}/api/seguridad/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ identificador: "asistente.social.h72@valdivia.cl", password: "Valdivia2026!" }),
  });
  const { data: { token } } = await loginRes.json();
  const socket = io(API, { path: "/socket.io/", auth: { token }, transports: ["websocket"] });
  const received = new Promise((resolve) => socket.on("asistencia_social:actualizada", resolve));
  await new Promise((res) => socket.on("connect", res));
  socket.emit("join", "centro_mando");
  socket.emit("unirse", "sala:encargados");
  socket.emit("join", "asistente_social");
  await new Promise((r) => setTimeout(r, 300));
  const patchRes = await fetch(`${API}/api/eventos-atp/asistencia-social/a7200000-0000-4000-8000-000000000012`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ estado: "FINALIZADO", observacionesCierre: null }),
  });
  console.log("PATCH_STATUS:", patchRes.status);
  console.log("PATCH_BODY:", JSON.stringify(await patchRes.json()));
  console.log("WS_PAYLOAD:", JSON.stringify(await received));
  socket.disconnect();
})();
'
```
**Respuesta real observada:**
```text
PATCH_STATUS: 200
PATCH_BODY: {"message":"Caso de asistencia social finalizado exitosamente.","data":{"id":"a7200000-0000-4000-8000-000000000012","codigo":"AS-QA-H72-02","estado":"FINALIZADO","fechaCierre":"2026-12-14T00:14:55.826Z","observacionesCierre":null,...}}
WS_PAYLOAD: {"id":"a7200000-0000-4000-8000-000000000012","codigo":"AS-QA-H72-02","estado":"FINALIZADO","fechaCierre":"2026-12-14T00:14:55.826Z","observacionesCierre":null,...}
```

---

## 6. Matriz de Trazabilidad de Criterios de Aceptación (HU-72)

| Criterio de Aceptación (CA) | Casos / Defectos Vinculados | Estado QA | Dictamen de Re-Test (`15/12/2026 23:11`) |
| :--- | :--- | :---: | :--- |
| **CA-1:** En los casos sociales que se encuentren en estado `EN_EVALUACION_FIBE`, el sistema debe proveer la acción `'Finalizar Caso Social'`. | `CP-H72-WEB-01`, `CP-H72-WEB-02`, `CP-H72-WEB-03`, `BUG-H72-WEB-01` | **Cumple** | Cerrado `BUG-H72-WEB-01` mediante `usePermisosAsistenciaSocial.ts` en modo Fail-Closed estricto y validación por permiso `asistencia_social:fibe:gestionar` sin cortocircuitos por rol. |
| **CA-2:** Al presionar finalizar, se debe solicitar confirmación mediante un modal con un campo opcional de resumen de dictamen final. | `CP-H72-WEB-04`, `CP-H72-WEB-05`, `CP-H72-WEB-06`, `BUG-H72-WEB-05`, `BUG-H72-WEB-06` | **Cumple** | Modal con límite `2000` caracteres, aviso irreversible, `key` por caso y textos alineados exclusivamente a FIBE y archivo comunal DGRD (`BUG-H72-WEB-05` y `BUG-H72-WEB-06` cerrados). |
| **CA-3:** La API debe transicionar el estado de `evento_asistencia_social` a `FINALIZADO` y registrar la fecha de cierre. | `CP-H72-WEB-05`, `CP-H72-WEB-07`, `CP-H72-WEB-08`, `CP-H72-WEB-09`, `BUG-H72-WEB-06`, `BUG-H72-WEB-02` | **Cumple** | DAL tipado sobre `api-generated.d.ts` sin `as unknown as`, normalización completa, `0` conflictos con `origin/develop`, migración `100_cierre_caso_social.ts` y contrato HTTP `200`/`400`/`401`/`403`/`404`/`409` validado. |
| **CA-4:** El caso social debe actualizar su indicador visual a `FINALIZADO` en la tabla y quedar archivado como lectura. | `CP-H72-WEB-10`, `BUG-H72-WEB-03`, `BUG-H72-WEB-04`, `BUG-H72-WEB-07` | **Cumple** | Indicador estandarizado con `<Chip />` en Sentence Case (`BUG-H72-WEB-07`), archivo de lectura integral incluyendo `VinculoEventoAtpPanel` en modo `readOnly` + `409 CASO_SOCIAL_ARCHIVADO` (`BUG-H72-WEB-04`) y sincronización bajo filtros (`BUG-H72-WEB-03`). |
| **CA-5:** El endpoint debe emitir el evento WebSocket `asistencia_social:actualizada` hacia el Centro de Mando. | `CP-H72-WEB-11`, `CP-H72-WEB-12`, `CP-H72-WEB-13`, `BUG-H72-WEB-03` | **Cumple** | Emisión verificada hacia salas de mando y asistencia social; sincronización reactiva en bandeja filtrada, modal de detalle abierto (`eventoSeleccionadoId`) y tablero/drawer de Centro de Mando. |
| **Nota Adicional:** La finalización del caso social no altera el estado de los incidentes operativos vinculados. | `CP-H72-WEB-14` | **Cumple** | Confirmado en vivo con `AS-QA-H72-01` / `INC-EST-0004` y en pruebas de repositorio backend: la transacción actualiza únicamente `evento_asistencia_social`. |
