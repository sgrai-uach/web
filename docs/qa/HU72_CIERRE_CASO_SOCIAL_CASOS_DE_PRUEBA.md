# Informe de Auditoría Técnica y Casos de Prueba QA — HU-72: Cierre Oficial de Caso de Asistencia Social (Frontend / Web)

**Proyecto:** SGRAI — Sistema de Gestión de Recursos para Atención de Incidentes (Dirección de Gestión de Riesgos de Desastres, Municipalidad de Valdivia)  
**Repositorio:** `sgrai-web`  
**Rama Evaluada:** `feature/H72-cierre-caso-social`  
**Desarrollador Asignado:** Jonagu1  
**Historia de Usuario:** HU-72 — *Como Asistente social Quiero decretar el cierre oficial de un caso de asistencia social una vez completada la evaluación de terreno Para dar por finalizada la intervención social de emergencia y consolidar el expediente en el archivo comunal de la DGRD.*  
**Estado de Certificación QA:** `CHANGES REQUESTED (AUDITORÍA INICIAL — 7 DEFECTOS ABIERTOS: 2 CRÍTICOS, 3 ALTOS, 2 MEDIOS)`  
**Fecha de Auditoría Inicial:** `13/12/2026 21:15`  
**Fecha de Re-Test:** `(Pendiente)`

---

## 1. Resumen Ejecutivo de Auditoría Técnica

La presente auditoría técnica de aseguramiento de calidad evalúa la implementación de la historia de usuario **HU-72** en la aplicación web institucional (`sgrai-web`), abarcando la vista de bandeja social (`/gestion/asistente-social`), las acciones de cierre en `AsistenciaSocialTabla` y `EventoAsistenciaSocialDetalleModal`, el modal de confirmación con dictamen final opcional (`ModalFinalizarCasoSocial`), el método `finalizarCasoSocial` en `asistenciaSocialService.ts`, la sincronización en tiempo real mediante Socket.io (`asistencia_social:actualizada`) en `useEventosAsistenciaSocial.ts` y Centro de Mando, el control RBAC (`asistencia_social:fibe:gestionar`), la compatibilidad con `origin/develop` y la documentación operativa.

Durante la ejecución inicial (`13/12/2026 21:15`), se evaluaron **23 ítems** en matriz (`16` casos funcionales/integración/estáticos aprobados y **`7` defectos reales abiertos**: `2` críticos, `3` altos y `2` medios), emitiéndose dictamen **`CHANGES REQUESTED`** previo a la integración en `develop`:

1. **`BUG-H72-WEB-01` (Crítica — Seguridad / RBAC):** `AsistenciaSocialClient.tsx` autoriza `puedeGestionarFibe`, `puedeCrear` y `tienePermisoLectura` mediante roles codificados en duro (`Encargado`, `Administrador`, `Asistente Social`), permitiendo el acceso a acciones de cierre aunque el permiso `asistencia_social:fibe:gestionar` haya sido revocado en `AuthContext`. Asimismo, incumple la política Fail-Closed durante la hidratación (`auth.cargando`) o sesión no autenticada al recaer en `SimulatedSessionContext` (cuyo perfil inicial es `Administrador`), pasa `usuarioActivo.id` en lugar de `auth?.usuario?.id ?? usuarioActivo.id`, y `SimulatedSessionContext.tsx` omite `asistencia_social:fibe:gestionar` en `obtenerPermisosFallback`.
2. **`BUG-H72-WEB-02` (Crítica — Integración Git / Contrato):** La rama `feature/H72-cierre-caso-social` presenta desfase respecto a `origin/develop` y genera **4 conflictos de fusión** al ejecutar `git merge-tree --write-tree origin/develop HEAD` (`AsistenciaSocialClient.tsx`, `AsistenciaSocialTabla.tsx`, `useEventosAsistenciaSocial.test.ts` y `api-generated.d.ts`). En coordinación backend (`sgrai-api`), existen además 5 conflictos con `origin/develop` y la migración `077_cierre_caso_social.ts` posee numeración inferior a migraciones ya integradas (`082`–`099`).
3. **`BUG-H72-WEB-03` (Alta — Regresión Post-Merge / Filtros y Tiempo Real):** El merge `6c8e97f0` sobrescribió el manejo de filtro de estado en `useEventosAsistenciaSocial.ts` y `AsistenciaSocialClient.tsx`. Actualmente `actualizarEventoLocalmente` ignora `filtros.estado`: al finalizar un caso con el filtro `En evaluación FIBE` (`EN_EVALUACION_FIBE`) activo, el registro permanece visible en la tabla con estado `FINALIZADO`; inversamente, bajo filtro `FINALIZADO`, un evento `asistencia_social:actualizada` externo es descartado sin recargar. Además, `eventoSeleccionado` en `AsistenciaSocialTabla.tsx` conserva una copia estática desactualizada si el detalle está abierto al llegar un evento Socket.io.
4. **`BUG-H72-WEB-04` (Alta — Archivo de Lectura CA-4):** `EventoAsistenciaSocialDetalleModal.tsx` mantiene montado e interactivo `<VinculoEventoAtpPanel />` en casos con estado `FINALIZADO` o `DESCARTADO`, permitiendo vincular, reasignar o desvincular Eventos ATP sobre expedientes que deben quedar archivados como solo lectura.
5. **`BUG-H72-WEB-05` (Alta — Regla de Negocio §3.5):** `ModalFinalizarCasoSocial.tsx` incluye una referencia explícita a **DIDECO** en el `placeholder` del campo de dictamen final (`"Ej. Se entrega kit de emergencia y se deriva a DIDECO para seguimiento habitacional."`), replicada en `EventoAsistenciaSocialDetalleModal.test.tsx`, `api-generated.d.ts` y `sgrai-api` (`asistencia-social.schema.ts` y `scripts/seed/h72.ts`), contraviniendo la regla de exclusión de DIDECO y Albergues.
6. **`BUG-H72-WEB-06` (Media — Contrato OpenAPI y DAL):** `finalizarCasoSocial` en `asistenciaSocialService.ts` utiliza múltiples casteos `as unknown as` sobre `apiClient.PATCH` en lugar de consumir los tipos generados de `api-generated.d.ts`, omite `normalizarEventoSocial(...)` sobre la respuesta y descarta `errorBody.message` en respuestas `403` y `404`; adicionalmente, `ModalFinalizarCasoSocial` carece de `key` dependiente del caso en `AsistenciaSocialTabla.tsx`.
7. **`BUG-H72-WEB-07` (Media — Estándares UI, Manual y Cobertura):** `AsistenciaSocialTabla.tsx` y `EventoAsistenciaSocialDetalleModal.tsx` renderizan badges de estado y prioridad mediante `<span>` inline en `ALL CAPS` en lugar del componente estándar `<Chip />` y utilidades de `chipVariants.ts`. El manual `H72-finalizar-caso-social.md` referencia el botón inexistente `"Ver Ficha"` (en UI es `"Ver Detalle"`), documenta la omisión RBAC por rol y carece de capturas en `docs/manuals/assets/H72-finalizar-caso-social/`. Asimismo, `npm test -- --run -t "HU-72"` omite casos HU-72 de `EventoAsistenciaSocialDetalleModal.test.tsx`, `useEventosAsistenciaSocial.test.ts` y `asistenciaSocialService.test.ts` por falta de etiqueta en su descripción.

| Métrica de Calidad | Auditoría Inicial (`13/12/2026 21:15`) | Estado |
| :--- | :--- | :--- |
| **Total de Ítems Evaluados en Matriz** | **23** (`7` Defectos Abiertos + `16` Casos Base Aprobados) | **Evaluado** |
| **Casos Base Aprobados (`APROBADO`)** | **16 / 23 (`69.6%`)** | **Parcial** |
| **Defectos Abiertos (`ABIERTO`)** | **7** (`2` Críticos, `3` Altos, `2` Medios) | **Bloqueante** |
| **Suites HU-72 / Asistencia Social (Vitest)** | `6/6` archivos, `52/52` pruebas pasando | **Cumple** |
| **Pruebas Filtradas Vitest (`-t "HU-72"`)** | `2` archivos pasando (`10` pruebas), `174` archivos omitidos (`1348` pruebas) | **Observado (`BUG-H72-WEB-07`)** |
| **Suite Global `sgrai-web` (Vitest)** | `176/176` archivos, `1358/1358` pruebas pasando (`31.35s`) | **Sin Regresiones** |
| **Suites Backend HU-72 (`sgrai-api`)** | `5/5` archivos, `34/34` pruebas pasando (`697ms`) | **Cumple** |
| **Compilación TypeScript (`npx tsc --noEmit`)** | `0` errores (`Exit code: 0`) | **Cumple** |
| **Análisis Estático (`npm run lint`)** | `0` errores, `5` warnings previos en módulos externos a HU-72 | **Cumple** |
| **Build de Producción (`npm run build`)** | Exitoso (`51/51` páginas estáticas + rutas dinámicas, sin `next/font/google`) | **Cumple** |
| **Integridad de Merge vs `origin/develop`** | **Fallido (`4` conflictos en `sgrai-web`, `5` en `sgrai-api`)** | **Bloqueante (`BUG-H72-WEB-02`)** |
| **Verificación HTTP/cURL y Socket.io (`localhost:3099`)** | `200`, `400`, `401`, `403`, `404`, `409` y `asistencia_social:actualizada` en vivo | **Verificado** |

---

## 2. Registro Técnico de Defectos Detectados

### 2.1. `BUG-H72-WEB-01` (Severidad: Crítica — Abierto) — Bypass de permiso `asistencia_social:fibe:gestionar` por rol y ruptura de política Fail-Closed
- **Estado:** `ABIERTO`
- **Archivos afectados:**
  - `src/components/asistencia-social/AsistenciaSocialClient.tsx` (líneas 38–70, 89–92, 184–188)
  - `src/context/SimulatedSessionContext.tsx` (líneas 81–142)
  - `src/components/layout/navItems.ts` (líneas 67–78, referencia de permisos)
- **Descripción del hallazgo:**
  1. En `AsistenciaSocialClient.tsx` (líneas 61–70), `puedeGestionarFibe` se evalúa como `esEncargado || esAdmin || usuarioActivo.rol === 'Asistente Social' || auth?.usuario?.rolNombre === 'Asistente Social' || auth?.usuario?.rolCodigo === 'ASISTENTE_SOCIAL' || hasPermission('asistencia_social:fibe:gestionar') || ...`. Si un administrador revoca el permiso `asistencia_social:fibe:gestionar` a un perfil `ASISTENTE_SOCIAL` o `ENCARGADO` en el panel de roles, la UI sigue habilitando los botones **Finalizar** y **Finalizar Caso Social**, provocando un `403 Forbidden` al confirmar. La misma omisión afecta a `puedeCrear` y `tienePermisoLectura` (que además excluye `asistencia_social:fibe:gestionar`, a diferencia de `navItems.ts`).
  2. El componente no verifica `auth.cargando` ni `auth.estaAutenticado` cuando existe `AuthContext`: durante la carga de sesión o con sesión no autenticada, las comprobaciones de `SimulatedSessionContext` usan por defecto `USUARIOS_SIMULADOS_SISTEMA[0]` (`Administrador General`, `esAdmin: true`), vulnerando la política Fail-Closed.
  3. Las líneas 91 y 186 envían `usuarioActivo.id` en lugar de `auth?.usuario?.id ?? usuarioActivo.id`.
  4. En `SimulatedSessionContext.tsx` (líneas 81–142), `obtenerPermisosFallback` no incluye `'asistencia_social:fibe:gestionar'` en ninguno de los perfiles (`Administrador`, `Encargado`, `Asistente Social`).
- **Corrección requerida:** Evaluar permisos estrictamente en modo Fail-Closed (siguiendo el patrón de `usePuedeAsignarMision.ts` y `origin/develop`): si `auth` existe, retornar `false` mientras `auth.cargando || !auth.estaAutenticado`, y validar `auth.tienePermiso('asistencia_social:fibe:gestionar')` sin cortocircuitos por nombre o código de rol; resolver `userIdActivo = auth?.usuario?.id ?? usuarioActivo.id`; e incorporar `'asistencia_social:fibe:gestionar'` en `obtenerPermisosFallback` para los roles autorizados.

---

### 2.2. `BUG-H72-WEB-02` (Severidad: Crítica — Abierto) — Conflictos de fusión contra `origin/develop` y desfase de rama
- **Estado:** `ABIERTO`
- **Archivos en conflicto (`git merge-tree --write-tree origin/develop HEAD`):**
  - `src/components/asistencia-social/AsistenciaSocialClient.tsx`
  - `src/components/asistencia-social/AsistenciaSocialTabla.tsx`
  - `src/hooks/__tests__/useEventosAsistenciaSocial.test.ts`
  - `src/types/api-generated.d.ts`
- **Descripción del hallazgo:** La rama `feature/H72-cierre-caso-social` está basada en `659d5789` y no incorpora PRs posteriores integrados en `origin/develop` (como `a11b2878`, HU-49, HU-62, HU-42, HU-44, HU-77, HU-23, HU-47 y `777863e4`). La simulación de merge contra `origin/develop` falla con 4 conflictos de contenido. En paralelo, `sgrai-api` presenta 5 conflictos contra su `origin/develop` y la migración `077_cierre_caso_social.ts` antecede numéricamente a migraciones ya consolidadas (`082`–`099`), lo que impide la ejecución ordenada de Kysely tras el merge.
- **Corrección requerida:** Integrar `origin/develop` en `feature/H72-cierre-caso-social` resolviendo los 4 conflictos sin perder la lógica Fail-Closed de `develop` ni las capacidades de HU-72, regenerar `src/types/api-generated.d.ts` desde el contrato OpenAPI unificado, y coordinar la renumeración de la migración backend por sobre la última migración de `develop`.

---

### 2.3. `BUG-H72-WEB-03` (Severidad: Alta — Abierto) — Regresión de reactividad bajo filtro de estado en `useEventosAsistenciaSocial.ts` y `AsistenciaSocialTabla.tsx`
- **Estado:** `ABIERTO`
- **Archivos afectados:**
  - `src/hooks/useEventosAsistenciaSocial.ts` (líneas 187–217, 255–262)
  - `src/components/asistencia-social/AsistenciaSocialClient.tsx` (línea 187)
  - `src/components/asistencia-social/AsistenciaSocialTabla.tsx` (líneas 116, 491–544)
- **Descripción del hallazgo:** Tras el merge `6c8e97f0`, `AsistenciaSocialClient.tsx` pasó a invocar `actualizarEventoLocalmente`, pero este método en `useEventosAsistenciaSocial.ts` (líneas 187–217) no considera `filtros.estado` ni ejecuta recarga cuando el registro no está en la página visible:
  1. Al operar con el filtro `En evaluación FIBE` (`EN_EVALUACION_FIBE`), finalizar un caso (localmente o por WebSocket `asistencia_social:actualizada`) muta la fila a `FINALIZADO` dentro de la misma tabla filtrada sin retirarla ni ajustar `meta.total`.
  2. Al operar con el filtro `Finalizados` (`FINALIZADO`), la recepción por WebSocket de `asistencia_social:actualizada` para un caso recién cerrado por otro usuario se descarta en `if (!existe) return prev;`.
  3. En `AsistenciaSocialTabla.tsx`, `eventoSeleccionado` guarda una instantánea del objeto al abrir **Ver Detalle**: si llega `asistencia_social:actualizada` mientras la ficha está abierta, el modal continúa mostrando `EN EVALUACION FIBE` y el botón **Finalizar Caso Social** activo.
- **Corrección requerida:** Actualizar `actualizarEventoLocalmente` para retirar elementos que dejan de cumplir `filtros.estado` (decrementando `total` o ejecutando `fetchData()`) e insertar/recargar cuando `!existe` y el nuevo estado coincide con `filtros.estado`. En `AsistenciaSocialTabla.tsx`, derivar el detalle seleccionado desde `eventos` por `id` (o sincronizar `eventoSeleccionado` cuando cambie `eventos`).

---

### 2.4. `BUG-H72-WEB-04` (Severidad: Alta — Abierto) — Archivo de lectura incompleto en `EventoAsistenciaSocialDetalleModal.tsx` (`VinculoEventoAtpPanel` editable)
- **Estado:** `ABIERTO`
- **Archivos afectados:**
  - `src/components/asistencia-social/EventoAsistenciaSocialDetalleModal.tsx` (líneas 406–424)
  - `src/components/eventos-atp/VinculoEventoAtpPanel.tsx` (líneas 21–27, 42–212)
- **Descripción del hallazgo:** En casos con estado `FINALIZADO` o `DESCARTADO`, `EventoAsistenciaSocialDetalleModal.tsx` renderiza `<VinculoEventoAtpPanel />` sin restricción de solo lectura. Si el usuario posee `eventos_atp:vincular`, la ficha exhibe el selector y los botones `"Vincular Evento ATP"` / `"Reasignar Evento ATP"` / `"Desvincular"`, permitiendo mutar expedientes archivados en contravención al Criterio de Aceptación CA-4 (*"quedar archivado como lectura"*).
- **Corrección requerida:** Añadir `readOnly?: boolean` a `VinculoEventoAtpPanel` para mostrar únicamente la información de vínculo sin selector ni acciones mutantes cuando sea `true`, y pasar `readOnly={datos.estado === 'FINALIZADO' || datos.estado === 'DESCARTADO'}` desde `EventoAsistenciaSocialDetalleModal.tsx`.

---

### 2.5. `BUG-H72-WEB-05` (Severidad: Alta — Abierto) — Referencia explícita a DIDECO en `ModalFinalizarCasoSocial.tsx`, pruebas y contrato OpenAPI
- **Estado:** `ABIERTO`
- **Archivos afectados:**
  - `src/components/asistencia-social/ModalFinalizarCasoSocial.tsx` (línea 182)
  - `src/components/asistencia-social/__tests__/EventoAsistenciaSocialDetalleModal.test.tsx` (líneas 299, 306)
  - `src/types/api-generated.d.ts` (líneas 6434, 6751, 6943, 6999, 7134, 17624, 17757, 17959, 19884, 19931; originado en `sgrai-api/src/modules/eventos-atp/asistencia-social.schema.ts` L366, L437 y `scripts/seed/h72.ts` L192)
- **Descripción del hallazgo:** El campo de dictamen en `ModalFinalizarCasoSocial.tsx` (línea 182) muestra `placeholder="Ej. Se entrega kit de emergencia y se deriva a DIDECO para seguimiento habitacional."`, y los ejemplos OpenAPI/pruebas reiteran dicha mención. De acuerdo con los lineamientos del sistema SGRAI, DIDECO está fuera de alcance y la gestión social corresponde exclusivamente al levantamiento de Ficha FIBE por la DGRD.
- **Corrección requerida:** Reemplazar el `placeholder` y los textos de prueba por ejemplos alineados con FIBE/DGRD (agregando aserción negativa `not.toMatch(/albergue|dideco/i)`), y retirar las menciones a DIDECO y albergues en `sgrai-api` antes de regenerar `api-generated.d.ts`.

---

### 2.6. `BUG-H72-WEB-06` (Severidad: Media — Abierto) — Casteos inseguros `as unknown as`, omisión de normalización y pérdida de mensajes de error en `finalizarCasoSocial`
- **Estado:** `ABIERTO`
- **Archivos afectados:**
  - `src/services/asistenciaSocialService.ts` (líneas 33–79, 393–481)
  - `src/components/asistencia-social/AsistenciaSocialTabla.tsx` (línea 546)
- **Descripción del hallazgo:**
  1. `finalizarCasoSocial` (líneas 404–420) emplea casteos `as unknown as Parameters<typeof apiClient.PATCH>[...]` y `as unknown as { data?: EventoAsistenciaSocialItem }` a pesar de que `api-generated.d.ts` tipa la operación `PATCH /api/eventos-atp/asistencia-social/{id}`.
  2. La función retorna la respuesta cruda sin aplicar `normalizarEventoSocial(...)`, y `normalizarEventoSocial` tampoco mapea `fecha_cierre` ni `observaciones_cierre` en snake_case.
  3. Ante respuestas `403` y `404` (líneas 434–446), ignora `errorBody.message` entregado por la API.
  4. En `AsistenciaSocialTabla.tsx` (línea 546), `<ModalFinalizarCasoSocial>` se monta sin `key={casoAFinalizar?.id}`.
- **Corrección requerida:** Eliminar los casteos `as unknown as` en `finalizarCasoSocial` usando el contrato tipado de `apiClient.PATCH`, normalizar `fecha_cierre`/`observaciones_cierre` en `normalizarEventoSocial` y aplicarlo al cierre, preservar `errorBody.message || ...` en `403`/`404`, y añadir `key={casoAFinalizar?.id}` al montar el modal.

---

### 2.7. `BUG-H72-WEB-07` (Severidad: Media — Abierto) — Uso de `<span>` inline en lugar de `<Chip />`, inconsistencias en manual y filtrado `-t "HU-72"`
- **Estado:** `ABIERTO`
- **Archivos afectados:**
  - `src/components/asistencia-social/AsistenciaSocialTabla.tsx` (líneas 234–246, 361–372)
  - `src/components/asistencia-social/EventoAsistenciaSocialDetalleModal.tsx` (líneas 372–402)
  - `src/lib/utils/chipVariants.ts` (sin función `obtenerVarianteChipEstadoAsistenciaSocial`)
  - `docs/manuals/H72-finalizar-caso-social.md` (líneas 24, 42) y ausencia de `docs/manuals/assets/H72-finalizar-caso-social/`
  - `src/components/asistencia-social/__tests__/EventoAsistenciaSocialDetalleModal.test.tsx`, `src/hooks/__tests__/useEventosAsistenciaSocial.test.ts`, `src/services/__tests__/asistenciaSocialService.test.ts`
- **Descripción del hallazgo:**
  1. Los badges de prioridad y estado en tabla y modal de detalle utilizan `<span style={{ ... textTransform: 'uppercase' }}>` inline en lugar del componente estándar `<Chip />` en Sentence Case y el helper semántico en `chipVariants.ts`.
  2. `docs/manuals/H72-finalizar-caso-social.md` (línea 42) indica pulsar **"Ver Ficha"**, cuando la UI renderiza **"Ver Detalle"** (`AsistenciaSocialTabla.tsx` L454); la línea 24 documenta la omisión RBAC por rol; y no existen capturas de pantalla en `docs/manuals/assets/H72-finalizar-caso-social/`.
  3. La corrida `npm test -- --run -t "HU-72"` solo ejecuta `10` pruebas (`2` archivos) porque los casos de `EventoAsistenciaSocialDetalleModal.test.tsx`, `useEventosAsistenciaSocial.test.ts` y `asistenciaSocialService.test.ts` omiten la etiqueta `"HU-72"`.
- **Corrección requerida:** Migrar badges a `<Chip />` con helper `obtenerVarianteChipEstadoAsistenciaSocial` en `chipVariants.ts`, alinear el manual con `"Ver Detalle"`, RBAC estricto y capturas en `assets/H72-finalizar-caso-social/`, e incluir `"HU-72"` en la descripción de todas las pruebas de la historia.

---

## 3. Matriz Consolidada de Casos de Prueba (13 Columnas)

| ID Caso | Título del Caso de Prueba | Tipo de Prueba | Nivel | Prioridad | Precondición | Datos de Prueba (Payload / Headers / Query) | Resultado Esperado | Resultado Obtenido | Estado | Fecha / Hora Ejecución | Fecha / Hora Re-Test | Solución / Commit |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **BUG-H72-WEB-01** | Cumplimiento estricto RBAC (`asistencia_social:fibe:gestionar`) sin bypass por rol y política Fail-Closed en `AsistenciaSocialClient` y `SimulatedSessionContext` | Seguridad / RBAC | Componente / Contexto | Crítica | Usuario autenticado con rol `Asistente Social` o `Encargado` cuyo permiso `asistencia_social:fibe:gestionar` fue revocado, o estado `auth.cargando = true`. | `AuthContext`: `{ cargando: false, estaAutenticado: true, usuario: { rolCodigo: 'ASISTENTE_SOCIAL' }, tienePermiso: () => false }`; fallback en `SimulatedSessionContext`. | El cliente oculta **Finalizar** y **Finalizar Caso Social** cuando falta `asistencia_social:fibe:gestionar`, retorna `false` en carga/no autenticado y fallback incluye el permiso. | `AsistenciaSocialClient` habilita `puedeGestionarFibe = true` por rol `ASISTENTE_SOCIAL`/`Encargado`/`Admin`, ignora `auth.cargando` cayendo al admin simulado y `obtenerPermisosFallback` omite el permiso. | ABIERTO | 13/12/2026 21:15 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **BUG-H72-WEB-02** | Integración limpia sin conflictos de fusión contra `origin/develop` en `sgrai-web` y consistencia con `sgrai-api` | Integración / Git | Repositorio / CI | Crítica | Rama `feature/H72-cierre-caso-social` frente a `origin/develop` (`777863e4`). | `git merge-tree --write-tree origin/develop HEAD` en `web` y `api`; revisión de `077_cierre_caso_social.ts` frente a `082`–`099`. | Código de salida `0` (`0` conflictos) preservando HU-31, HU-49, HU-62, HU-42/44/77/23/47, OpenAPI regenerado y secuencia válida de migraciones. | `git merge-tree` falla con `4` conflictos en `web` (`AsistenciaSocialClient`, `AsistenciaSocialTabla`, `useEventosAsistenciaSocial.test.ts`, `api-generated.d.ts`) y `5` en `api` (más migración `077` desfasada). | ABIERTO | 13/12/2026 21:15 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **BUG-H72-WEB-03** | Sincronización reactiva de bandeja y modal de detalle abierto bajo filtros por estado tras cierre local o evento `asistencia_social:actualizada` | Tiempo Real / Filtros | Hook / Componente | Alta | Tabla filtrada por `estado = 'EN_EVALUACION_FIBE'` o `estado = 'FINALIZADO'`; detalle abierto durante actualización WebSocket. | Filtro `EN_EVALUACION_FIBE` al ejecutar `onEventoActualizado(finalizado)`; filtro `FINALIZADO` al recibir `asistencia_social:actualizada`. | Bajo filtro `EN_EVALUACION_FIBE` el caso cerrado se retira de la lista; bajo `FINALIZADO` recarga/agrega el caso; el modal abierto refleja el cambio de estado. | `actualizarEventoLocalmente` ignora `filtros.estado` dejando filas `FINALIZADO` bajo `EN_EVALUACION_FIBE`, omite eventos `!existe` bajo `FINALIZADO` y `eventoSeleccionado` queda congelado. | ABIERTO | 13/12/2026 21:15 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **BUG-H72-WEB-04** | Bloqueo integral de edición en archivo de lectura para casos `FINALIZADO` y `DESCARTADO` incluyendo vinculación ATP (`VinculoEventoAtpPanel`) (CA-4) | Regla de Negocio / UI | Componente / Modal | Alta | Caso en estado `FINALIZADO` abierto en `EventoAsistenciaSocialDetalleModal` por usuario con permiso `eventos_atp:vincular`. | `datos={{ ...evento, estado: 'FINALIZADO', eventoAtpId: null }}`, `usePuedeVincularEventoAtp = true`. | La ficha muestra únicamente información de lectura sin selectores ni botones de vinculación o desvinculación ATP. | `EventoAsistenciaSocialDetalleModal` renderiza `<VinculoEventoAtpPanel />` en modo editable con botones `Vincular Evento ATP` / `Desvincular`. | ABIERTO | 13/12/2026 21:15 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **BUG-H72-WEB-05** | Ausencia de referencias operativas a DIDECO y Albergues en UI, pruebas y contratos OpenAPI de cierre social (Regla §3.5) | Cumplimiento / Regla de Negocio | Componente / Contrato | Alta | Inspección de `ModalFinalizarCasoSocial`, `EventoAsistenciaSocialDetalleModal.test.tsx`, `api-generated.d.ts` y esquema/seed API. | Búsqueda `/albergue|dideco/i` en `ModalFinalizarCasoSocial.tsx`, pruebas HU-72 y OpenAPI. | Cero menciones a DIDECO o albergues en placeholders, ejemplos OpenAPI y fixtures; enfoque exclusivo en FIBE y DGRD. | `ModalFinalizarCasoSocial.tsx` L182 contiene `placeholder="Ej. Se entrega kit de emergencia y se deriva a DIDECO..."`, replicado en tests, OpenAPI y `seed/h72.ts`. | ABIERTO | 13/12/2026 21:15 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **BUG-H72-WEB-06** | Tipado OpenAPI sin casteos `as unknown as`, normalización en `finalizarCasoSocial`, preservación de mensajes `403`/`404` y `key` en modal | Calidad de Código / DAL | Servicio / UI | Media | Inspección de `finalizarCasoSocial` y `normalizarEventoSocial` en `asistenciaSocialService.ts` y montaje en `AsistenciaSocialTabla.tsx`. | Llamada `apiClient.PATCH('/api/eventos-atp/asistencia-social/{id}', ...)` y error `403`/`404` con `{ message }` personalizado. | Uso directo de tipos generados sin `as unknown as`, normalización aplicada (incluyendo `fecha_cierre`/`observaciones_cierre`), `errorBody.message` preservado y `key` en modal. | `finalizarCasoSocial` fuerza tipos con `as unknown as`, omite `normalizarEventoSocial`, descarta `errorBody.message` en `403`/`404` y el modal se monta sin `key`. | ABIERTO | 13/12/2026 21:15 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **BUG-H72-WEB-07** | Estandarización de badges con `<Chip />`, coherencia documental en manual H72 con capturas y etiquetado completo de suite `-t "HU-72"` | Estándares UI / Doc / CI | UI / Docs / Tests | Media | Revisión de `AsistenciaSocialTabla`, `EventoAsistenciaSocialDetalleModal`, `chipVariants.ts`, `H72-finalizar-caso-social.md` y corrida `-t "HU-72"`. | `npm test -- --run -t "HU-72"` e inspección de `docs/manuals/H72-finalizar-caso-social.md` y `docs/manuals/assets/`. | Estados y prioridades renderizados con `<Chip />`, manual refiere `"Ver Detalle"` y contiene capturas, y `-t "HU-72"` cubre todos los tests de la HU. | Tabla y modal usan `<span>` inline `ALL CAPS`; manual cita `"Ver Ficha"` sin capturas en `assets/`; `-t "HU-72"` ejecuta `10` tests (`2` archivos) omitiendo los `3` restantes. | ABIERTO | 13/12/2026 21:15 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **CP-H72-WEB-01** | Visibilidad de acción rápida `Finalizar` en tabla exclusivamente para casos en estado `EN_EVALUACION_FIBE` con permiso habilitado (CA-1) | Funcional / UI | Componente | Crítica | Tabla con casos en `EN_EVALUACION_FIBE`, `PENDIENTE`, `ASIGNADO`, `FINALIZADO` y `DESCARTADO` bajo `puedeGestionarFibe = true`. | `AsistenciaSocialTabla` con `crearEvento({ estado: 'EN_EVALUACION_FIBE' })` y estados de control. | Botón `Finalizar` visible únicamente en filas `EN_EVALUACION_FIBE`; ausente en `PENDIENTE`, `ASIGNADO`, `FINALIZADO` y `DESCARTADO`. | Botón `Finalizar` renderizado exclusivamente en filas `EN_EVALUACION_FIBE` (`AsistenciaSocialTabla.test.tsx`, `5/5` passing). | APROBADO | 13/12/2026 21:15 | N/A | feat(asistencia-social): habilitar cierre formal de casos sociales (HU-72) |
| **CP-H72-WEB-02** | Ocultamiento de acción `Finalizar` en tabla y `Finalizar Caso Social` en ficha cuando `puedeGestionarFibe = false` (CA-1) | Seguridad / UI | Componente | Alta | Caso en estado `EN_EVALUACION_FIBE` renderizado con `puedeGestionarFibe = false` y `puedeFinalizar = false`. | `AsistenciaSocialTabla` (`puedeGestionarFibe={false}`) y `EventoAsistenciaSocialDetalleModal` (`puedeFinalizar={false}`). | Ningún botón de cierre se renderiza en la fila de la tabla ni en el pie del modal de detalle. | Botones `Finalizar` y `Finalizar Caso Social` ausentes del DOM cuando las props son `false`. | APROBADO | 13/12/2026 21:15 | N/A | feat(asistencia-social): habilitar cierre formal de casos sociales (HU-72) |
| **CP-H72-WEB-03** | Acción `Finalizar Caso Social` en pie del modal de detalle para casos `EN_EVALUACION_FIBE` y transición al modal de confirmación (CA-1, CA-2) | Funcional / UI | Componente / Modal | Alta | Usuario con `puedeGestionarFibe = true` abre detalle de caso `EN_EVALUACION_FIBE` en `AsistenciaSocialTabla`. | Clic en `Ver Detalle` → clic en `Finalizar Caso Social` dentro de `EventoAsistenciaSocialDetalleModal`. | Se muestra `Finalizar Caso Social` en pie del modal; al pulsarlo cierra la ficha y abre `ModalFinalizarCasoSocial` con el caso seleccionado. | Botón visible, dispara `onSolicitarFinalizar`, cierra el detalle y despliega `ModalFinalizarCasoSocial`. | APROBADO | 13/12/2026 21:15 | N/A | feat(asistencia-social): habilitar cierre formal de casos sociales (HU-72) |
| **CP-H72-WEB-04** | Contenido del modal de confirmación: código, dirección, afectados, aviso irreversible, dictamen opcional y límite `2000` caracteres (CA-2) | Funcional / Validación | Componente | Crítica | `ModalFinalizarCasoSocial` abierto sobre `AS-2026-0001`. | Apertura de modal con `personasAfectadas: 4`, `familiasAfectadas: 1` e inspección de `textarea` y contador. | Muestra código `AS-2026-0001`, dirección, afectados, aviso `Confirmación irreversible`, campo opcional con `maxLength={2000}` y contador `0/2000`. | Todos los elementos de contexto, advertencia irreversible y restricción `maxLength={2000}` verificados en `ModalFinalizarCasoSocial.test.tsx` (`5/5` passing). | APROBADO | 13/12/2026 21:15 | N/A | feat(asistencia-social): habilitar cierre formal de casos sociales (HU-72) |
| **CP-H72-WEB-05** | Confirmación de cierre con dictamen con espacios laterales (trimming) y envío de `observacionesCierre: null` cuando se omite o queda vacío (CA-2, CA-3) | Funcional / DAL | Componente / Servicio | Crítica | `ModalFinalizarCasoSocial` abierto y servicio `finalizarCasoSocial`. | Caso A: `'  Se entrega kit de emergencia.  '`; Caso B: `''` o `undefined`. | Caso A envía `'Se entrega kit de emergencia.'`; Caso B envía `{ estado: 'FINALIZADO', observacionesCierre: null }` mediante `PATCH`. | Trimming y envío `null` verificados en `asistenciaSocialService.test.ts` y en vivo contra API (`200 OK` en `AS-QA-H72-02` con `observacionesCierre: null`). | APROBADO | 13/12/2026 21:15 | N/A | feat(asistencia-social): habilitar cierre formal de casos sociales (HU-72) |
| **CP-H72-WEB-06** | Cierre exitoso desde `ModalFinalizarCasoSocial`: toast institucional, callback `onSuccess` y cierre del modal (CA-2, CA-3, CA-4) | Funcional / Feedback | Componente | Crítica | API responde HTTP `200 OK` con el caso en estado `FINALIZADO`. | Respuesta `{ message: 'Caso finalizado', data: { estado: 'FINALIZADO', fechaCierre: '...' } }`. | Muestra toast `Caso social finalizado`, invoca `onSuccess(actualizado)` y cierra el modal sin errores. | Toast disparado, `onSuccess` llamado con objeto finalizado y `onClose` ejecutado correctamente. | APROBADO | 13/12/2026 21:15 | N/A | feat(asistencia-social): habilitar cierre formal de casos sociales (HU-72) |
| **CP-H72-WEB-07** | Transición real `EN_EVALUACION_FIBE -> FINALIZADO` en endpoint `PATCH /api/eventos-atp/asistencia-social/{id}` con persistencia de `fechaCierre` y dictamen (CA-3) | Integración / API HTTP | Backend / Contrato | Crítica | Servidor `sgrai-api` activo en `http://localhost:3099` sobre `sgrai_qa_h72`; caso `AS-QA-H72-01` en `EN_EVALUACION_FIBE`. | `PATCH /api/eventos-atp/asistencia-social/a7200000-0000-4000-8000-000000000011` + JWT `asistente.social.h72@valdivia.cl` + dictamen. | HTTP `200 OK`, `data.estado === "FINALIZADO"`, `data.fechaCierre` ISO 8601 no nulo y persistencia verificable en `GET ?estado=FINALIZADO`. | HTTP `200 OK` obtenido en vivo con `fechaCierre: "2026-12-14T00:14:26.985Z"` y registro listado en `GET ?estado=FINALIZADO`. | APROBADO | 13/12/2026 21:15 | N/A | feat(asistencia-social): habilitar cierre formal de casos sociales (HU-72) |
| **CP-H72-WEB-08** | Manejo en DAL y UI de conflicto `409 Conflict` (`ESTADO_NO_FINALIZABLE`) manteniendo modal abierto ante cierre concurrente o estado inválido | Concurrencia / Resiliencia | Servicio / Modal / API | Crítica | Caso en estado distinto a `EN_EVALUACION_FIBE` (`PENDIENTE`, `ASIGNADO`, `FINALIZADO`) o cerrado concurrentemente. | `PATCH` sobre `AS-QA-H72-03` (`PENDIENTE`), `AS-QA-H72-04` (`ASIGNADO`), `AS-QA-H72-05` (`FINALIZADO`) y reintento en `AS-QA-H72-01`. | API retorna HTTP `409` con `codigo: "ESTADO_NO_FINALIZABLE"`; `ModalFinalizarCasoSocial` muestra el error en `InlineNotice` y no cierra el modal. | API respondió `409` en los 4 escenarios en vivo; `ModalFinalizarCasoSocial` exhibe el mensaje exacto del servidor y conserva el diálogo abierto. | APROBADO | 13/12/2026 21:15 | N/A | feat(asistencia-social): habilitar cierre formal de casos sociales (HU-72) |
| **CP-H72-WEB-09** | Validación RBAC y errores `401 Unauthorized`, `403 Forbidden`, `404 Not Found` y `400 Bad Request` en API y servicio web | Seguridad / Robustez | Servicio / API HTTP | Crítica | Solicitudes sin token, con rol `Call Center`, con UUID inválido, con dictamen `> 2000` caracteres y con UUID inexistente. | `PATCH` sin JWT (`401`), JWT `callcenter@valdivia.cl` (`403`), UUID `'no-es-uuid'` (`400`), `2001` caracteres (`400`) y `99999999-...` (`404`). | API retorna `401`, `403` (`asistencia_social:fibe:gestionar`), `400` (`errors[]`) y `404`; `finalizarCasoSocial` lanza `AsistenciaSocialServiceError` tipado. | Los códigos `401`, `403`, `400` y `404` fueron verificados en vivo en `localhost:3099` y el manejo de errores en `asistenciaSocialService.test.ts` (`16/16` passing). | APROBADO | 13/12/2026 21:15 | N/A | feat(asistencia-social): habilitar cierre formal de casos sociales (HU-72) |
| **CP-H72-WEB-10** | Visualización de indicador `FINALIZADO` en tabla y sección `4. Cierre del Caso Social` con fecha y dictamen en ficha (CA-4) | Funcional / UI | Componente | Alta | Caso en estado `FINALIZADO` con `fechaCierre` y `observacionesCierre` en `AsistenciaSocialTabla` y `EventoAsistenciaSocialDetalleModal`. | `estado: 'FINALIZADO'`, `fechaCierre: '2026-11-20T15:30:00.000Z'`, `observacionesCierre: '...'`. | Fila exhibe estado `FINALIZADO` en verde (`--color-success`) sin botón `Finalizar`; ficha despliega sección `4. Cierre del Caso Social` y oculta botón de cierre. | Indicador en verde en tabla, sección `4. Cierre del Caso Social` renderizada con fecha/dictamen y botones de cierre ausentes (`9/9` passing). | APROBADO | 13/12/2026 21:15 | N/A | feat(asistencia-social): habilitar cierre formal de casos sociales (HU-72) |
| **CP-H72-WEB-11** | Emisión en tiempo real de `asistencia_social:actualizada` hacia salas `centro_mando`, `sala:encargados`, `encargado` y `asistente_social` (CA-5) | Tiempo Real / WebSocket | API / Socket.io | Crítica | Cliente Socket.io autenticado unido a `centro_mando`, `sala:encargados` y `asistente_social`. | Cierre de `AS-QA-H72-02` vía `PATCH` contra `http://localhost:3099` con listener en `asistencia_social:actualizada`. | El servidor emite evento `asistencia_social:actualizada` con objeto normalizado incluyendo `estado: "FINALIZADO"` y `fechaCierre`. | Evento `asistencia_social:actualizada` recibido en vivo en `<300ms` con payload completo y `estado: "FINALIZADO"`. | APROBADO | 13/12/2026 21:15 | N/A | feat(asistencia-social): habilitar cierre formal de casos sociales (HU-72) |
| **CP-H72-WEB-12** | Recepción reactiva de `asistencia_social:actualizada` en `useEventosAsistenciaSocial` sin filtro activo y preservación de `detallesEvaluacion` (CA-5) | Tiempo Real / Reactividad | Hook / Unitario | Alta | Hook `useEventosAsistenciaSocial({ pagina: 1, limite: 10 })` sin filtro de estado. | Emisión de `asistencia_social:actualizada` con `estado: 'FINALIZADO'`, `fechaCierre` y `observacionesCierre`. | El estado de la fila transiciona a `FINALIZADO`, incorpora `fechaCierre`/`observacionesCierre` y preserva `detallesEvaluacion` previos si no vienen en el payload. | Comportamiento verificado en `useEventosAsistenciaSocial.test.ts` (`10/10` pruebas aprobadas). | APROBADO | 13/12/2026 21:15 | N/A | feat(asistencia-social): habilitar cierre formal de casos sociales (HU-72) |
| **CP-H72-WEB-13** | Recepción de `asistencia_social:actualizada` en Centro de Mando (`useEncargadoKanbanSocket`, `useIncidentesKanban`, `IncidenteDetalleDrawer`) (CA-5) | Tiempo Real / Integración | Hooks / Mando | Alta | Tablero Kanban y `IncidenteDetalleDrawer` suscritos a salas `encargado` y `sala:encargados`. | Payload `asistencia_social:actualizada` con `estado: 'FINALIZADO'` e `incidenteId` vinculado. | `useEncargadoKanbanSocket` normaliza y deduplica el evento; `useIncidentesKanban` actualiza `eventoAsistenciaSocial.estado` y `IncidenteDetalleDrawer` recarga el detalle. | Suscripciones, deduplicación, actualización de tarjeta y recarga en Drawer verificadas en código y pruebas de mando. | APROBADO | 13/12/2026 21:15 | N/A | feat(asistencia-social): habilitar cierre formal de casos sociales (HU-72) |
| **CP-H72-WEB-14** | Independencia operativa de incidentes vinculados: cierre de caso social no altera el estado del incidente (`Notas Adicionales`) | Regla de Negocio / Regresión | API / Integración | Crítica | Caso `AS-QA-H72-01` (`EN_EVALUACION_FIBE`) vinculado al incidente `INC-EST-0004` en estado `EN_ATENCION`. | Consulta `GET /api/incidentes/a1e10000-0000-4000-8000-000000000004` antes y después de finalizar `AS-QA-H72-01`. | El incidente vinculado mantiene su estado `EN_ATENCION` y sus misiones intactas tras finalizar el caso social. | Verificado en vivo: `INC-EST-0004` permanece en estado `EN_ATENCION` antes y después de `PATCH` (`200 OK`). | APROBADO | 13/12/2026 21:15 | N/A | feat(asistencia-social): habilitar cierre formal de casos sociales (HU-72) |
| **CP-H72-WEB-15** | Ejecución integral de suites Vitest dedicadas (`6/6`), suite global (`176/176`) y backend HU-72 (`5/5`) sin regresiones | Regresión / Calidad | Unitario / Integración | Crítica | Entorno Node/Vitest en `sgrai-web` y `sgrai-api`. | `npm test -- --run` (global y 6 suites de asistencia social) y `npm --prefix ../api test -- --run <5 suites H72>`. | `100%` de pruebas pasando en ambos repositorios sin regresiones introducidas por HU-72. | `sgrai-web`: `176/176` archivos (`1358/1358` tests, `52/52` en dominio social); `sgrai-api`: `5/5` archivos (`34/34` tests) aprobados. | APROBADO | 13/12/2026 21:15 | N/A | feat(asistencia-social): habilitar cierre formal de casos sociales (HU-72) |
| **CP-H72-WEB-16** | Verificación estática (`tsc --noEmit`, `npm run lint`), ausencia de `next/font/google` y build productivo (`npm run build`) | Calidad / Build / CI | Estático / Build | Crítica | Código en `HEAD` de `feature/H72-cierre-caso-social`. | `npx tsc --noEmit`, `npm run lint`, `grep -rn "next/font/google" src` y `npm run build`. | `0` errores TypeScript, `0` errores ESLint, sin imports de Google Fonts y build Next.js exitoso. | `tsc` exit `0`, ESLint `0` errores (`5` warnings previos en otros módulos), sin Google Fonts y `next build --webpack` compiló `51/51` páginas estáticas. | APROBADO | 13/12/2026 21:15 | N/A | feat(asistencia-social): habilitar cierre formal de casos sociales (HU-72) |

---

## 4. Bloque TSV

````tsv
ID Caso	Título del Caso de Prueba	Tipo de Prueba	Nivel	Prioridad	Precondición	Datos de Prueba (Payload / Headers / Query)	Resultado Esperado	Resultado Obtenido	Estado	Fecha / Hora Ejecución	Fecha / Hora Re-Test	Solución / Commit
BUG-H72-WEB-01	Cumplimiento estricto RBAC (asistencia_social:fibe:gestionar) sin bypass por rol y política Fail-Closed en AsistenciaSocialClient y SimulatedSessionContext	Seguridad / RBAC	Componente / Contexto	Crítica	Usuario autenticado con rol Asistente Social o Encargado cuyo permiso asistencia_social:fibe:gestionar fue revocado, o estado auth.cargando = true.	AuthContext: { cargando: false, estaAutenticado: true, usuario: { rolCodigo: 'ASISTENTE_SOCIAL' }, tienePermiso: () => false }; fallback en SimulatedSessionContext.	El cliente oculta Finalizar y Finalizar Caso Social cuando falta asistencia_social:fibe:gestionar, retorna false en carga/no autenticado y fallback incluye el permiso.	AsistenciaSocialClient habilita puedeGestionarFibe = true por rol ASISTENTE_SOCIAL/Encargado/Admin, ignora auth.cargando cayendo al admin simulado y obtenerPermisosFallback omite el permiso.	ABIERTO	13/12/2026 21:15	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H72-WEB-02	Integración limpia sin conflictos de fusión contra origin/develop en sgrai-web y consistencia con sgrai-api	Integración / Git	Repositorio / CI	Crítica	Rama feature/H72-cierre-caso-social frente a origin/develop (777863e4).	git merge-tree --write-tree origin/develop HEAD en web y api; revisión de 077_cierre_caso_social.ts frente a 082–099.	Código de salida 0 (0 conflictos) preservando HU-31, HU-49, HU-62, HU-42/44/77/23/47, OpenAPI regenerado y secuencia válida de migraciones.	git merge-tree falla con 4 conflictos en web (AsistenciaSocialClient, AsistenciaSocialTabla, useEventosAsistenciaSocial.test.ts, api-generated.d.ts) y 5 en api (más migración 077 desfasada).	ABIERTO	13/12/2026 21:15	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H72-WEB-03	Sincronización reactiva de bandeja y modal de detalle abierto bajo filtros por estado tras cierre local o evento asistencia_social:actualizada	Tiempo Real / Filtros	Hook / Componente	Alta	Tabla filtrada por estado = 'EN_EVALUACION_FIBE' o estado = 'FINALIZADO'; detalle abierto durante actualización WebSocket.	Filtro EN_EVALUACION_FIBE al ejecutar onEventoActualizado(finalizado); filtro FINALIZADO al recibir asistencia_social:actualizada.	Bajo filtro EN_EVALUACION_FIBE el caso cerrado se retira de la lista; bajo FINALIZADO recarga/agrega el caso; el modal abierto refleja el cambio de estado.	actualizarEventoLocalmente ignora filtros.estado dejando filas FINALIZADO bajo EN_EVALUACION_FIBE, omite eventos !existe bajo FINALIZADO y eventoSeleccionado queda congelado.	ABIERTO	13/12/2026 21:15	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H72-WEB-04	Bloqueo integral de edición en archivo de lectura para casos FINALIZADO y DESCARTADO incluyendo vinculación ATP (VinculoEventoAtpPanel) (CA-4)	Regla de Negocio / UI	Componente / Modal	Alta	Caso en estado FINALIZADO abierto en EventoAsistenciaSocialDetalleModal por usuario con permiso eventos_atp:vincular.	datos={{ ...evento, estado: 'FINALIZADO', eventoAtpId: null }}, usePuedeVincularEventoAtp = true.	La ficha muestra únicamente información de lectura sin selectores ni botones de vinculación o desvinculación ATP.	EventoAsistenciaSocialDetalleModal renderiza VinculoEventoAtpPanel en modo editable con botones Vincular Evento ATP / Desvincular.	ABIERTO	13/12/2026 21:15	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H72-WEB-05	Ausencia de referencias operativas a DIDECO y Albergues en UI, pruebas y contratos OpenAPI de cierre social (Regla §3.5)	Cumplimiento / Regla de Negocio	Componente / Contrato	Alta	Inspección de ModalFinalizarCasoSocial, EventoAsistenciaSocialDetalleModal.test.tsx, api-generated.d.ts y esquema/seed API.	Búsqueda /albergue|dideco/i en ModalFinalizarCasoSocial.tsx, pruebas HU-72 y OpenAPI.	Cero menciones a DIDECO o albergues en placeholders, ejemplos OpenAPI y fixtures; enfoque exclusivo en FIBE y DGRD.	ModalFinalizarCasoSocial.tsx L182 contiene placeholder="Ej. Se entrega kit de emergencia y se deriva a DIDECO...", replicado en tests, OpenAPI y seed/h72.ts.	ABIERTO	13/12/2026 21:15	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H72-WEB-06	Tipado OpenAPI sin casteos as unknown as, normalización en finalizarCasoSocial, preservación de mensajes 403/404 y key en modal	Calidad de Código / DAL	Servicio / UI	Media	Inspección de finalizarCasoSocial y normalizarEventoSocial en asistenciaSocialService.ts y montaje en AsistenciaSocialTabla.tsx.	Llamada apiClient.PATCH('/api/eventos-atp/asistencia-social/{id}', ...) y error 403/404 con { message } personalizado.	Uso directo de tipos generados sin as unknown as, normalización aplicada (incluyendo fecha_cierre/observaciones_cierre), errorBody.message preservado y key en modal.	finalizarCasoSocial fuerza tipos con as unknown as, omite normalizarEventoSocial, descarta errorBody.message en 403/404 y el modal se monta sin key.	ABIERTO	13/12/2026 21:15	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H72-WEB-07	Estandarización de badges con Chip, coherencia documental en manual H72 con capturas y etiquetado completo de suite -t "HU-72"	Estándares UI / Doc / CI	UI / Docs / Tests	Media	Revisión de AsistenciaSocialTabla, EventoAsistenciaSocialDetalleModal, chipVariants.ts, H72-finalizar-caso-social.md y corrida -t "HU-72".	npm test -- --run -t "HU-72" e inspección de docs/manuals/H72-finalizar-caso-social.md y docs/manuals/assets/.	Estados y prioridades renderizados con Chip, manual refiere "Ver Detalle" y contiene capturas, y -t "HU-72" cubre todos los tests de la HU.	Tabla y modal usan span inline ALL CAPS; manual cita "Ver Ficha" sin capturas en assets/; -t "HU-72" ejecuta 10 tests (2 archivos) omitiendo los 3 restantes.	ABIERTO	13/12/2026 21:15	(Pendiente)	Pendiente (Rechazado en Code Review)
CP-H72-WEB-01	Visibilidad de acción rápida Finalizar en tabla exclusivamente para casos en estado EN_EVALUACION_FIBE con permiso habilitado (CA-1)	Funcional / UI	Componente	Crítica	Tabla con casos en EN_EVALUACION_FIBE, PENDIENTE, ASIGNADO, FINALIZADO y DESCARTADO bajo puedeGestionarFibe = true.	AsistenciaSocialTabla con crearEvento({ estado: 'EN_EVALUACION_FIBE' }) y estados de control.	Botón Finalizar visible únicamente en filas EN_EVALUACION_FIBE; ausente en PENDIENTE, ASIGNADO, FINALIZADO y DESCARTADO.	Botón Finalizar renderizado exclusivamente en filas EN_EVALUACION_FIBE (AsistenciaSocialTabla.test.tsx, 5/5 passing).	APROBADO	13/12/2026 21:15	N/A	feat(asistencia-social): habilitar cierre formal de casos sociales (HU-72)
CP-H72-WEB-02	Ocultamiento de acción Finalizar en tabla y Finalizar Caso Social en ficha cuando puedeGestionarFibe = false (CA-1)	Seguridad / UI	Componente	Alta	Caso en estado EN_EVALUACION_FIBE renderizado con puedeGestionarFibe = false y puedeFinalizar = false.	AsistenciaSocialTabla (puedeGestionarFibe={false}) y EventoAsistenciaSocialDetalleModal (puedeFinalizar={false}).	Ningún botón de cierre se renderiza en la fila de la tabla ni en el pie del modal de detalle.	Botones Finalizar y Finalizar Caso Social ausentes del DOM cuando las props son false.	APROBADO	13/12/2026 21:15	N/A	feat(asistencia-social): habilitar cierre formal de casos sociales (HU-72)
CP-H72-WEB-03	Acción Finalizar Caso Social en pie del modal de detalle para casos EN_EVALUACION_FIBE y transición al modal de confirmación (CA-1, CA-2)	Funcional / UI	Componente / Modal	Alta	Usuario con puedeGestionarFibe = true abre detalle de caso EN_EVALUACION_FIBE en AsistenciaSocialTabla.	Clic en Ver Detalle -> clic en Finalizar Caso Social dentro de EventoAsistenciaSocialDetalleModal.	Se muestra Finalizar Caso Social en pie del modal; al pulsarlo cierra la ficha y abre ModalFinalizarCasoSocial con el caso seleccionado.	Botón visible, dispara onSolicitarFinalizar, cierra el detalle y despliega ModalFinalizarCasoSocial.	APROBADO	13/12/2026 21:15	N/A	feat(asistencia-social): habilitar cierre formal de casos sociales (HU-72)
CP-H72-WEB-04	Contenido del modal de confirmación: código, dirección, afectados, aviso irreversible, dictamen opcional y límite 2000 caracteres (CA-2)	Funcional / Validación	Componente	Crítica	ModalFinalizarCasoSocial abierto sobre AS-2026-0001.	Apertura de modal con personasAfectadas: 4, familiasAfectadas: 1 e inspección de textarea y contador.	Muestra código AS-2026-0001, dirección, afectados, aviso Confirmación irreversible, campo opcional con maxLength={2000} y contador 0/2000.	Todos los elementos de contexto, advertencia irreversible y restricción maxLength={2000} verificados en ModalFinalizarCasoSocial.test.tsx (5/5 passing).	APROBADO	13/12/2026 21:15	N/A	feat(asistencia-social): habilitar cierre formal de casos sociales (HU-72)
CP-H72-WEB-05	Confirmación de cierre con dictamen con espacios laterales (trimming) y envío de observacionesCierre: null cuando se omite o queda vacío (CA-2, CA-3)	Funcional / DAL	Componente / Servicio	Crítica	ModalFinalizarCasoSocial abierto y servicio finalizarCasoSocial.	Caso A: '  Se entrega kit de emergencia.  '; Caso B: '' o undefined.	Caso A envía 'Se entrega kit de emergencia.'; Caso B envía { estado: 'FINALIZADO', observacionesCierre: null } mediante PATCH.	Trimming y envío null verificados en asistenciaSocialService.test.ts y en vivo contra API (200 OK en AS-QA-H72-02 con observacionesCierre: null).	APROBADO	13/12/2026 21:15	N/A	feat(asistencia-social): habilitar cierre formal de casos sociales (HU-72)
CP-H72-WEB-06	Cierre exitoso desde ModalFinalizarCasoSocial: toast institucional, callback onSuccess y cierre del modal (CA-2, CA-3, CA-4)	Funcional / Feedback	Componente	Crítica	API responde HTTP 200 OK con el caso en estado FINALIZADO.	Respuesta { message: 'Caso finalizado', data: { estado: 'FINALIZADO', fechaCierre: '...' } }.	Muestra toast Caso social finalizado, invoca onSuccess(actualizado) y cierra el modal sin errores.	Toast disparado, onSuccess llamado con objeto finalizado y onClose ejecutado correctamente.	APROBADO	13/12/2026 21:15	N/A	feat(asistencia-social): habilitar cierre formal de casos sociales (HU-72)
CP-H72-WEB-07	Transición real EN_EVALUACION_FIBE -> FINALIZADO en endpoint PATCH /api/eventos-atp/asistencia-social/{id} con persistencia de fechaCierre y dictamen (CA-3)	Integración / API HTTP	Backend / Contrato	Crítica	Servidor sgrai-api activo en http://localhost:3099 sobre sgrai_qa_h72; caso AS-QA-H72-01 en EN_EVALUACION_FIBE.	PATCH /api/eventos-atp/asistencia-social/a7200000-0000-4000-8000-000000000011 + JWT asistente.social.h72@valdivia.cl + dictamen.	HTTP 200 OK, data.estado === "FINALIZADO", data.fechaCierre ISO 8601 no nulo y persistencia verificable en GET ?estado=FINALIZADO.	HTTP 200 OK obtenido en vivo con fechaCierre: "2026-12-14T00:14:26.985Z" y registro listado en GET ?estado=FINALIZADO.	APROBADO	13/12/2026 21:15	N/A	feat(asistencia-social): habilitar cierre formal de casos sociales (HU-72)
CP-H72-WEB-08	Manejo en DAL y UI de conflicto 409 Conflict (ESTADO_NO_FINALIZABLE) manteniendo modal abierto ante cierre concurrente o estado inválido	Concurrencia / Resiliencia	Servicio / Modal / API	Crítica	Caso en estado distinto a EN_EVALUACION_FIBE (PENDIENTE, ASIGNADO, FINALIZADO) o cerrado concurrentemente.	PATCH sobre AS-QA-H72-03 (PENDIENTE), AS-QA-H72-04 (ASIGNADO), AS-QA-H72-05 (FINALIZADO) y reintento en AS-QA-H72-01.	API retorna HTTP 409 con codigo: "ESTADO_NO_FINALIZABLE"; ModalFinalizarCasoSocial muestra el error en InlineNotice y no cierra el modal.	API respondió 409 en los 4 escenarios en vivo; ModalFinalizarCasoSocial exhibe el mensaje exacto del servidor y conserva el diálogo abierto.	APROBADO	13/12/2026 21:15	N/A	feat(asistencia-social): habilitar cierre formal de casos sociales (HU-72)
CP-H72-WEB-09	Validación RBAC y errores 401 Unauthorized, 403 Forbidden, 404 Not Found y 400 Bad Request en API y servicio web	Seguridad / Robustez	Servicio / API HTTP	Crítica	Solicitudes sin token, con rol Call Center, con UUID inválido, con dictamen > 2000 caracteres y con UUID inexistente.	PATCH sin JWT (401), JWT callcenter@valdivia.cl (403), UUID 'no-es-uuid' (400), 2001 caracteres (400) y 99999999-... (404).	API retorna 401, 403 (asistencia_social:fibe:gestionar), 400 (errors[]) y 404; finalizarCasoSocial lanza AsistenciaSocialServiceError tipado.	Los códigos 401, 403, 400 y 404 fueron verificados en vivo en localhost:3099 y el manejo de errores en asistenciaSocialService.test.ts (16/16 passing).	APROBADO	13/12/2026 21:15	N/A	feat(asistencia-social): habilitar cierre formal de casos sociales (HU-72)
CP-H72-WEB-10	Visualización de indicador FINALIZADO en tabla y sección 4. Cierre del Caso Social con fecha y dictamen en ficha (CA-4)	Funcional / UI	Componente	Alta	Caso en estado FINALIZADO con fechaCierre y observacionesCierre en AsistenciaSocialTabla y EventoAsistenciaSocialDetalleModal.	estado: 'FINALIZADO', fechaCierre: '2026-11-20T15:30:00.000Z', observacionesCierre: '...'.	Fila exhibe estado FINALIZADO en verde (--color-success) sin botón Finalizar; ficha despliega sección 4. Cierre del Caso Social y oculta botón de cierre.	Indicador en verde en tabla, sección 4. Cierre del Caso Social renderizada con fecha/dictamen y botones de cierre ausentes (9/9 passing).	APROBADO	13/12/2026 21:15	N/A	feat(asistencia-social): habilitar cierre formal de casos sociales (HU-72)
CP-H72-WEB-11	Emisión en tiempo real de asistencia_social:actualizada hacia salas centro_mando, sala:encargados, encargado y asistente_social (CA-5)	Tiempo Real / WebSocket	API / Socket.io	Crítica	Cliente Socket.io autenticado unido a centro_mando, sala:encargados y asistente_social.	Cierre de AS-QA-H72-02 vía PATCH contra http://localhost:3099 con listener en asistencia_social:actualizada.	El servidor emite evento asistencia_social:actualizada con objeto normalizado incluyendo estado: "FINALIZADO" y fechaCierre.	Evento asistencia_social:actualizada recibido en vivo en <300ms con payload completo y estado: "FINALIZADO".	APROBADO	13/12/2026 21:15	N/A	feat(asistencia-social): habilitar cierre formal de casos sociales (HU-72)
CP-H72-WEB-12	Recepción reactiva de asistencia_social:actualizada en useEventosAsistenciaSocial sin filtro activo y preservación de detallesEvaluacion (CA-5)	Tiempo Real / Reactividad	Hook / Unitario	Alta	Hook useEventosAsistenciaSocial({ pagina: 1, limite: 10 }) sin filtro de estado.	Emisión de asistencia_social:actualizada con estado: 'FINALIZADO', fechaCierre y observacionesCierre.	El estado de la fila transiciona a FINALIZADO, incorpora fechaCierre/observacionesCierre y preserva detallesEvaluacion previos si no vienen en el payload.	Comportamiento verificado en useEventosAsistenciaSocial.test.ts (10/10 pruebas aprobadas).	APROBADO	13/12/2026 21:15	N/A	feat(asistencia-social): habilitar cierre formal de casos sociales (HU-72)
CP-H72-WEB-13	Recepción de asistencia_social:actualizada en Centro de Mando (useEncargadoKanbanSocket, useIncidentesKanban, IncidenteDetalleDrawer) (CA-5)	Tiempo Real / Integración	Hooks / Mando	Alta	Tablero Kanban y IncidenteDetalleDrawer suscritos a salas encargado y sala:encargados.	Payload asistencia_social:actualizada con estado: 'FINALIZADO' e incidenteId vinculado.	useEncargadoKanbanSocket normaliza y deduplica el evento; useIncidentesKanban actualiza eventoAsistenciaSocial.estado y IncidenteDetalleDrawer recarga el detalle.	Suscripciones, deduplicación, actualización de tarjeta y recarga en Drawer verificadas en código y pruebas de mando.	APROBADO	13/12/2026 21:15	N/A	feat(asistencia-social): habilitar cierre formal de casos sociales (HU-72)
CP-H72-WEB-14	Independencia operativa de incidentes vinculados: cierre de caso social no altera el estado del incidente (Notas Adicionales)	Regla de Negocio / Regresión	API / Integración	Crítica	Caso AS-QA-H72-01 (EN_EVALUACION_FIBE) vinculado al incidente INC-EST-0004 en estado EN_ATENCION.	Consulta GET /api/incidentes/a1e10000-0000-4000-8000-000000000004 antes y después de finalizar AS-QA-H72-01.	El incidente vinculado mantiene su estado EN_ATENCION y sus misiones intactas tras finalizar el caso social.	Verificado en vivo: INC-EST-0004 permanece en estado EN_ATENCION antes y después de PATCH (200 OK).	APROBADO	13/12/2026 21:15	N/A	feat(asistencia-social): habilitar cierre formal de casos sociales (HU-72)
CP-H72-WEB-15	Ejecución integral de suites Vitest dedicadas (6/6), suite global (176/176) y backend HU-72 (5/5) sin regresiones	Regresión / Calidad	Unitario / Integración	Crítica	Entorno Node/Vitest en sgrai-web y sgrai-api.	npm test -- --run (global y 6 suites de asistencia social) y npm --prefix ../api test -- --run <5 suites H72>.	100% de pruebas pasando en ambos repositorios sin regresiones introducidas por HU-72.	sgrai-web: 176/176 archivos (1358/1358 tests, 52/52 en dominio social); sgrai-api: 5/5 archivos (34/34 tests) aprobados.	APROBADO	13/12/2026 21:15	N/A	feat(asistencia-social): habilitar cierre formal de casos sociales (HU-72)
CP-H72-WEB-16	Verificación estática (tsc --noEmit, npm run lint), ausencia de next/font/google y build productivo (npm run build)	Calidad / Build / CI	Estático / Build	Crítica	Código en HEAD de feature/H72-cierre-caso-social.	npx tsc --noEmit, npm run lint, grep -rn "next/font/google" src y npm run build.	0 errores TypeScript, 0 errores ESLint, sin imports de Google Fonts y build Next.js exitoso.	tsc exit 0, ESLint 0 errores (5 warnings previos en otros módulos), sin Google Fonts y next build --webpack compiló 51/51 páginas estáticas.	APROBADO	13/12/2026 21:15	N/A	feat(asistencia-social): habilitar cierre formal de casos sociales (HU-72)
````

---

## 5. Guía de Ejecución Replicable Paso a Paso

### 5.1. Pruebas Automatizadas (Vitest), Compilación y Calidad Estática (`sgrai-web` y `sgrai-api`)

```bash
# 1. Suites dedicadas del dominio Asistencia Social / HU-72 (6 archivos, 52 pruebas)
npm test -- --run \
  src/components/asistencia-social/__tests__/ModalFinalizarCasoSocial.test.tsx \
  src/components/asistencia-social/__tests__/AsistenciaSocialTabla.test.tsx \
  src/components/asistencia-social/__tests__/EventoAsistenciaSocialDetalleModal.test.tsx \
  src/components/asistencia-social/__tests__/AsistenciaSocialClient.test.tsx \
  src/hooks/__tests__/useEventosAsistenciaSocial.test.ts \
  src/services/__tests__/asistenciaSocialService.test.ts
```
**Resultado observado:**
```text
 Test Files  6 passed (6)
      Tests  52 passed (52)
   Duration  1.87s
```

```bash
# 2. Ejecución filtrada por etiqueta HU-72 (evidencia BUG-H72-WEB-07)
npm test -- --run -t "HU-72"
```
**Resultado observado:**
```text
 Test Files  2 passed | 174 skipped (176)
      Tests  10 passed | 1348 skipped (1358)
   Duration  25.09s
```

```bash
# 3. Suite global de sgrai-web, chequeo TypeScript, ESLint, fuentes y build de producción
npm test -- --run
npx tsc --noEmit
npm run lint
grep -rn "next/font/google" src || echo "OK: sin Google Fonts"
npm run build
```
**Resultados observados:**
- `npm test -- --run`: `Test Files 176 passed (176)`, `Tests 1358 passed (1358)` (`Duration 31.35s`).
- `npx tsc --noEmit`: `Exit code: 0` (`0` errores).
- `npm run lint`: `Exit code: 0` (`0` errores, `5` warnings previos en `IncidenteMisionesSection.tsx` y `useIncidentesKanban.test.ts`).
- `grep -rn "next/font/google" src`: `OK: sin Google Fonts`.
- `npm run build`: `Exit code: 0` (`51/51` páginas estáticas + rutas dinámicas).

```bash
# 4. Verificación de pruebas unitarias backend HU-72 en sgrai-api
npm --prefix ../api test -- --run \
  src/app/api/eventos-atp/asistencia-social/[id]/__tests__/route.test.ts \
  src/modules/eventos-atp/__tests__/asistencia-social.finalizar.schema.test.ts \
  src/modules/eventos-atp/__tests__/asistencia-social.finalizar.service.test.ts \
  src/modules/eventos-atp/__tests__/asistencia-social.finalizar.repository.test.ts \
  src/lib/db/migrations/__tests__/077_cierre_caso_social.test.ts
```
**Resultado observado:**
```text
 Test Files  5 passed (5)
      Tests  34 passed (34)
   Duration  697ms
```

### 5.2. Auditoría de Integración Git (`BUG-H72-WEB-02`) y Regla §3.5 (`BUG-H72-WEB-05`)

```bash
git merge-tree --write-tree origin/develop HEAD
```
**Salida real (exit 1):**
```text
Auto-fusionando src/components/asistencia-social/AsistenciaSocialClient.tsx
CONFLICTO (contenido): Conflicto de fusión en src/components/asistencia-social/AsistenciaSocialClient.tsx
Auto-fusionando src/components/asistencia-social/AsistenciaSocialTabla.tsx
CONFLICTO (contenido): Conflicto de fusión en src/components/asistencia-social/AsistenciaSocialTabla.tsx
Auto-fusionando src/components/asistencia-social/EventoAsistenciaSocialDetalleModal.tsx
Auto-fusionando src/hooks/__tests__/useEventosAsistenciaSocial.test.ts
CONFLICTO (contenido): Conflicto de fusión en src/hooks/__tests__/useEventosAsistenciaSocial.test.ts
Auto-fusionando src/services/__tests__/asistenciaSocialService.test.ts
Auto-fusionando src/services/asistenciaSocialService.ts
Auto-fusionando src/types/api-generated.d.ts
CONFLICTO (contenido): Conflicto de fusión en src/types/api-generated.d.ts
Auto-fusionando src/types/asistenciaSocial.ts
```

```bash
grep -rn "DIDECO\|dideco" src/ docs/manuals/H72* docs/qa/HU72*
```
**Hallazgos observados en `ModalFinalizarCasoSocial.tsx`, pruebas y `api-generated.d.ts`:**
```text
src/components/asistencia-social/ModalFinalizarCasoSocial.tsx:182:            placeholder="Ej. Se entrega kit de emergencia y se deriva a DIDECO para seguimiento habitacional."
src/components/asistencia-social/__tests__/EventoAsistenciaSocialDetalleModal.test.tsx:299:          observacionesCierre: 'Se entrega kit de emergencia y se deriva a DIDECO.',
src/types/api-generated.d.ts:6943:                         * @example Se entrega kit de emergencia y se deriva a DIDECO para seguimiento habitacional.
```

### 5.3. Pruebas HTTP / cURL y WebSocket en Vivo (`http://localhost:3099` sobre `sgrai_qa_h72`)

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

| Criterio de Aceptación (CA) | Casos / Defectos Vinculados | Estado QA | Dictamen de Auditoría Inicial |
| :--- | :--- | :---: | :--- |
| **CA-1:** En los casos sociales que se encuentren en estado `EN_EVALUACION_FIBE`, el sistema debe proveer la acción `'Finalizar Caso Social'`. | `CP-H72-WEB-01`, `CP-H72-WEB-02`, `CP-H72-WEB-03`, `BUG-H72-WEB-01` | **Parcial (Observado)** | La visibilidad por estado funciona correctamente, pero `BUG-H72-WEB-01` vulnera el control por permiso `asistencia_social:fibe:gestionar` al realizar bypass por rol codificado en duro y romper Fail-Closed. |
| **CA-2:** Al presionar finalizar, se debe solicitar confirmación mediante un modal con un campo opcional de resumen de dictamen final. | `CP-H72-WEB-04`, `CP-H72-WEB-05`, `CP-H72-WEB-06`, `BUG-H72-WEB-05` | **Parcial (Observado)** | El modal, validación opcional y límite de `2000` caracteres operan correctamente, pero `BUG-H72-WEB-05` expone una referencia prohibida a DIDECO en el `placeholder`. |
| **CA-3:** La API debe transicionar el estado de `evento_asistencia_social` a `FINALIZADO` y registrar la fecha de cierre. | `CP-H72-WEB-05`, `CP-H72-WEB-07`, `CP-H72-WEB-08`, `CP-H72-WEB-09`, `BUG-H72-WEB-06`, `BUG-H72-WEB-02` | **Parcial (Observado)** | Verificado en vivo contra `localhost:3099` (`200`, `400`, `401`, `403`, `404`, `409`); pendiente eliminar casteos inseguros en `asistenciaSocialService.ts` (`BUG-H72-WEB-06`) y resolver conflictos de fusión y numeración de migración (`BUG-H72-WEB-02`). |
| **CA-4:** El caso social debe actualizar su indicador visual a `FINALIZADO` en la tabla y quedar archivado como lectura. | `CP-H72-WEB-10`, `BUG-H72-WEB-03`, `BUG-H72-WEB-04`, `BUG-H72-WEB-07` | **No Cumple (Observado)** | Fallan la sincronización bajo filtros activos (`BUG-H72-WEB-03`), la inmutabilidad del vínculo ATP en casos `FINALIZADO` (`BUG-H72-WEB-04`) y el uso de `<Chip />` institucional (`BUG-H72-WEB-07`). |
| **CA-5:** El endpoint debe emitir el evento WebSocket `asistencia_social:actualizada` hacia el Centro de Mando. | `CP-H72-WEB-11`, `CP-H72-WEB-12`, `CP-H72-WEB-13`, `BUG-H72-WEB-03` | **Parcial (Observado)** | El servidor emite el evento y Centro de Mando lo procesa correctamente; sin embargo, `useEventosAsistenciaSocial` (`BUG-H72-WEB-03`) ignora filtros de estado y el detalle abierto en tabla no se sincroniza en vivo. |
| **Nota Adicional:** La finalización del caso social no altera el estado de los incidentes operativos vinculados. | `CP-H72-WEB-14` | **Cumple** | Confirmado en vivo con `AS-QA-H72-01`: el incidente vinculado `INC-EST-0004` conserva el estado `EN_ATENCION` sin modificaciones. |
