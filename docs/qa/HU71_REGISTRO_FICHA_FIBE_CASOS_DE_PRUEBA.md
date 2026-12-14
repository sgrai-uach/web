# Informe y Matriz de Casos de Prueba (QA): HU-71 — Registro de Ficha Básica de Emergencia (FIBE) en Consola de Asistencia Social (Frontend Web)

**Proyecto:** SGRAI — Sistema de Gestión de Recursos para Atención de Incidentes (Dirección de Gestión de Riesgos de Desastres, Municipalidad de Valdivia)  
**Repositorio Auditado:** `sgrai-web`  
**Rama Evaluada:** `feature/H71-registro-ficha-fibe`  
**Desarrollador Asignado:** Mayra Carrillo (`MayraCarillo`)  
**Historia de Usuario:** HU-71 — *Como Asistente social Quiero ingresar la información oficial recopilada en terreno de la Ficha Básica de Emergencia (FIBE) para un caso social asignado Para formalizar la evaluación de vulnerabilidad de las familias damnificadas y registrar el número de folio oficial en el expediente de la DGRD.*  
**Estado de Certificación QA:** `RECHAZADO EN RE-TEST (5 DEFECTOS INICIALES CORREGIDOS — 3 NUEVOS DEFECTOS ABIERTOS)`  
**Fecha de Ejecución Inicial:** `09/12/2026 20:42`  
**Fecha de Re-Test:** `13/12/2026 19:48`

---

## 1. Resumen Ejecutivo de Auditoría Técnica y Ciclo de Re-Test

Se ejecutó el ciclo de **Re-Test** y auditoría de integración sobre la rama `feature/H71-registro-ficha-fibe` de `sgrai-web`, tras la incorporación de los commits correctivos del desarrollador (`fix(asistencia-social): resolver observaciones de QA para HU-71 (BUG-H71-WEB-01 a 05)` y `docs(manuals): agregar capturas de usuario para HU-71 registro de ficha FIBE`), la integración de `origin/develop` (`merge: integrar origin/develop en feature/H71-registro-ficha-fibe y resolver conflictos`) y los cambios homólogos aplicados en el repositorio backend `sgrai-api` (`fix(eventos-atp): resolver observaciones QA BUG-H71-API-01 a BUG-H71-API-05 (HU-71)`).

Los **5 defectos identificados en la auditoría inicial** (`BUG-H71-WEB-01` a `BUG-H71-WEB-05`) fueron corregidos satisfactoriamente en catálogo de daño FIBE, autorización estricta por permiso en `AsistenciaSocialClient.tsx`, visualización prioritaria del conteo oficial `personasAfectadas` en `EventoAsistenciaSocialDetalleModal.tsx`, adopción de `<Chip />` / tokens institucionales y limpieza de errores de formulario junto con las capturas del manual en `docs/manuals/assets/H71-registro-ficha-fibe/`.

No obstante, durante la verificación forense de resiliencia de red, contrato OpenAPI e integración con la última revisión de `sgrai-api`, se detectaron **3 nuevos defectos reales (`ABIERTO`)** (**2 de severidad Alta** y **1 de severidad Media**) que impiden aprobar el cierre de la historia de usuario en esta iteración:
1. **`BUG-H71-WEB-06` (Alta):** `registrarFichaFibe()` simula éxito local en memoria (`eventosSocialesMemoria`) ante errores de conectividad (`TypeError: Failed to fetch`) en lugar de rechazar la operación, provocando pérdida silenciosa de fichas FIBE oficiales no persistidas en servidor.
2. **`BUG-H71-WEB-07` (Alta):** `src/types/api-generated.d.ts` no fue regenerado tras el ajuste de OpenAPI en `sgrai-api`, `asistenciaSocialService.ts` conserva envío de cabecera `x-user-id` más cast `as unknown as` (lo que romperá `tsc` al regenerar tipos), y `RegistrarFichaFibeModal.tsx` / `registrarFichaFibeSchema` permiten `personasAfectadas = 0` (incluso precargándolo como valor por defecto `'0'`) y `folioFibe = "---"`, causando rechazos `400 Bad Request` en el backend (`1..5000` y validación alfanumérica estricta).
3. **`BUG-H71-WEB-08` (Media):** `AsistenciaSocialTabla.tsx` expone los botones **Registrar Ficha FIBE** / **Editar Ficha FIBE** a cualquier Asistente Social con permiso `asistencia_social:fibe:gestionar` incluso en expedientes asignados a otro profesional, pese a que `sgrai-api` bloquea dicha operación con `403 Forbidden` (`NO_ASIGNADO_AL_USUARIO`) salvo para perfil Administrador.

| Métrica de Calidad | Auditoría Inicial (`09/12/2026 20:42`) | Re-Test (`13/12/2026 19:48`) | Estado Actual |
| :--- | :--- | :--- | :--- |
| **Total de Casos Consolidados** | 21 (`5` Defectos + `16` Casos) | 25 (`8` Defectos + `17` Casos) | **25 Evaluados** |
| **Casos Aprobados / Corregidos** | 16 / 21 (`76.2%`) | 22 / 25 (`88.0%`: `5` `CORREGIDO` + `17` `APROBADO`) | **Parcial** |
| **Defectos Abiertos (`ABIERTO`)** | 5 (`3` Altos, `1` Medio, `1` Bajo) | 3 (`2` Altos, `1` Medio) | **Requiere Corrección** |
| **Pruebas Vitest (Módulo Asistencia Social)** | 39 / 39 passing (`6` suites) | 50 / 50 passing (`6` suites) | **Cumple** |
| **Pruebas Vitest (Filtro `-t "HU-71"`)** | 6 / 6 passing (`3` suites activas) | 8 / 8 passing (`3` suites activas; `192` skipped) | **Cumple** |
| **Pruebas Vitest Backend (`../api` HU-71)** | 19 / 19 passing (`3` suites) | 21 / 21 passing (`3` suites) | **Cumple** |
| **Suite Global de Regresión (`npm test`)** | 138 / 138 archivos, 1010 / 1010 tests | 195 / 195 archivos, 1545 / 1545 tests (`44.92s`)* | **Cumple** |
| **Análisis Estático ESLint (`npm run lint`)** | 0 errores, 0 advertencias | 0 errores, 0 advertencias (`0` usos `next/font/google`) | **Cumple** |
| **Verificación de Tipos (`npx tsc --noEmit`)** | 0 errores tras `next typegen` | 0 errores sobre `api-generated.d.ts` actual (desfasado vs API) | **Observado** |
| **Compilación Productiva (`npm run build`)** | 47 / 47 rutas compiladas (Webpack) | 53 / 53 rutas compiladas (Webpack) | **Cumple** |
| **Compatibilidad Git vs `origin/develop`** | No evaluada | 0 conflictos (`git merge-tree --write-tree`) | **Alineada** |

*\*Nota sobre suite global `npm test`: en una primera ejecución bajo concurrencia de workers expiró el timeout de `5000ms` en una prueba de HU-44 dentro de `IncidenteDetalleDrawer.test.tsx` (`1 failed | 1544 passed`); la ejecución aislada de ese archivo aprobó `45/45` y la re-ejecución inmediata de `npm test` aprobó `195/195` archivos (`1545/1545` pruebas).*

---

## 2. Registro Técnico de Defectos Detectados y Verificados en Re-Test

### 2.1. `BUG-H71-WEB-06` (Severidad: Alta — `ABIERTO`) — Simulación ficticia de éxito ante error de red en `registrarFichaFibe`
- **Criterio de Aceptación afectado:** CA-3 (*persistencia real en `evento_asistencia_social` y transición confiable a `EN_EVALUACION_FIBE`*).
- **Archivo afectado:**
  - `src/services/asistenciaSocialService.ts` (líneas 943–1036 en `registrarFichaFibe`)
- **Descripción técnica:** En el bloque `catch` de `registrarFichaFibe()`, cuando `apiClient.PATCH` arroja un error de red (`TypeError` con `'Failed to fetch'` o `'NetworkError'`), el servicio intercepta la excepción y fabrica una respuesta exitosa ficticia actualizando el arreglo en memoria `eventosSocialesMemoria` (con `estado: 'EN_EVALUACION_FIBE'` y `folioFibe`), exactamente el patrón ya corregido previamente en `asignarAsistenteSocial` (líneas 568–579 del mismo archivo).
- **Impacto:** Ante una caída momentánea de conectividad o indisponibilidad de `sgrai-api`, la interfaz cierra `RegistrarFichaFibeModal` y muestra al usuario un banner verde confirmando *"Ficha FIBE guardada... Estado actualizado a En Evaluación FIBE"*, generando falsa certeza de registro oficial mientras ningún dato fue persistido en PostgreSQL.
- **Acción requerida:** Eliminar el respaldo simulado en el `catch` de red de `registrarFichaFibe()` (líneas 949–1036), propagar `AsistenciaSocialServiceError` con `statusCode: 0` y mensaje explícito de error de conexión (homólogo a `asignarAsistenteSocial`), y cubrir este comportamiento mediante prueba unitaria en `src/services/__tests__/asistenciaSocialService.test.ts`.

---

### 2.2. `BUG-H71-WEB-07` (Severidad: Alta — `ABIERTO`) — Desincronización de contrato OpenAPI, envío residual de `x-user-id` y brecha de validación cliente (`personasAfectadas: 0`, `>5000` y `folioFibe: "---"`)
- **Criterios de Aceptación afectados:** CA-2, CA-4 y estándar de contrato API (`GEMINI.md` §4).
- **Archivos afectados:**
  - `src/types/api-generated.d.ts` (líneas 7703–7706, 25333 y 25347)
  - `src/services/asistenciaSocialService.ts` (líneas 864–871)
  - `src/types/asistenciaSocial.ts` (líneas 413 y 426–431)
  - `src/components/asistencia-social/RegistrarFichaFibeModal.tsx` (líneas 42–46 y 227)
- **Descripción técnica:**
  1. Tras los ajustes aplicados en `sgrai-api` (`fix(eventos-atp): resolver observaciones QA BUG-H71-API-01 a BUG-H71-API-05 (HU-71)`), el spec OpenAPI del endpoint `PATCH /api/eventos-atp/asistencia-social/{id}/fibe` retiró las cabeceras `authorization` y `x-user-id` de `request.headers` y restringió `EventoAsistenciaSocialResponse.nivelDanoVivienda` al catálogo oficial FIBE. Sin embargo, `src/types/api-generated.d.ts` conserva el esquema anterior y `asistenciaSocialService.ts` mantiene `params.header: { 'x-user-id': userId }`, `headers: { 'x-user-id': userId }` y el cast `body as unknown as components['schemas']['RegistrarFichaFibeInput']`. Al regenerar tipos con `npm run generate-api-types`, `npx tsc --noEmit` fallará en la línea 864.
  2. El backend actualizado exige en `RegistrarFichaFibeInputSchema` que `personasAfectadas` sea un entero entre `1` y `5000` (rechazando `0`, `null` y `> 5000`) y que `folioFibe` contenga al menos un carácter alfanumérico (`/^(?=.*[A-Za-z0-9])[A-Za-z0-9-]+$/`). En el cliente, `RegistrarFichaFibeModal.tsx` inicializa el campo `personasAfectadas` en `'0'` cuando es `null`/`undefined` (línea 45) con `min={0}` (línea 227), y `registrarFichaFibeSchema` admite `.min(0)` (sin `.max(5000)`) y `FOLIO_FIBE_REGEX = /^[A-Za-z0-9-]+$/`.
- **Impacto:** Todo expediente sin conteo preliminar (`0` o `null`) precarga `'0'` en el formulario y, al intentar guardarlo sin editar ese número (o al ingresar `0`, `> 5000` o `"---"`), supera la validación cliente y recibe un rechazo HTTP `400 Bad Request` desde `sgrai-api`. Adicionalmente, el cliente incumple la regla de tipado OpenAPI sin regeneración ni aserciones forzadas.
- **Acción requerida:** Regenerar `src/types/api-generated.d.ts` contra `sgrai-api` (`npm run generate-api-types`), retirar `params.header`, `headers['x-user-id']` y `as unknown as` en `registrarFichaFibe` (`void userId;`), alinear `FOLIO_FIBE_REGEX` a `/^(?=.*[A-Za-z0-9])[A-Za-z0-9-]+$/`, ajustar `personasAfectadas` en `registrarFichaFibeSchema` a entero `1..5000` (`min={1}`, `max={5000}` y estado inicial `''` cuando venga nulo/cero), y validar los límites en `RegistrarFichaFibeModal.test.tsx`.

---

### 2.3. `BUG-H71-WEB-08` (Severidad: Media — `ABIERTO`) — Acciones FIBE visibles para Asistente Social no asignado al caso ante restricción `NO_ASIGNADO_AL_USUARIO` en backend
- **Criterios de Aceptación afectados:** CA-1 (*casos asignados al asistente social*) y CA-5.
- **Archivos afectados:**
  - `src/components/asistencia-social/AsistenciaSocialClient.tsx` (líneas 169–184)
  - `src/components/asistencia-social/AsistenciaSocialTabla.tsx` (líneas 447–466)
- **Descripción técnica:** `sgrai-api` (`registrarFichaFibeService` / `registrarFichaFibeRepo`) exige que, cuando el usuario autenticado no posee rol `Administrador`, coincida exactamente `evento.asistente_social_id === usuarioId`, retornando `403 Forbidden` (*"No está autorizado para registrar la Ficha FIBE de un caso asignado a otro profesional."*) en caso contrario. Sin embargo, `AsistenciaSocialTabla.tsx` habilita **Registrar Ficha FIBE** / **Editar Ficha FIBE** evaluando únicamente `puedeGestionarFibe && (evento.estado === 'ASIGNADO' || evento.estado === 'EN_EVALUACION_FIBE')` sin distinguir si el usuario autenticado es `Administrador` o el `asistenteSocialId` asignado al expediente.
- **Impacto:** Al listar todos los expedientes en `/gestion/asistente-social`, un Asistente Social visualiza botones activos de registro/edición sobre casos asignados a colegas, completa el modal FIBE y recibe un rechazo `403 Forbidden` al intentar guardar.
- **Acción requerida:** Pasar `esAdmin` desde `AsistenciaSocialClient.tsx` a `AsistenciaSocialTabla.tsx` y restringir las acciones FIBE a `puedeGestionarFibe && (esAdmin || !usuarioId || evento.asistenteSocialId === usuarioId)` (preservando la compatibilidad de pruebas aisladas donde no se pasa `usuarioId`), actualizando `AsistenciaSocialClient.test.tsx` y `AsistenciaSocialTabla.test.tsx` para cubrir el caso asignado a otro profesional.

---

### 2.4. `BUG-H71-WEB-01` (Severidad: Alta — `CORREGIDO`) — Catálogo oficial "Nivel de daño en vivienda" alineado con CA-2 y mapeo preliminar
- **Estado:** `CORREGIDO`
- **Commit de solución:** `fix(asistencia-social): resolver observaciones de QA para HU-71 (BUG-H71-WEB-01 a 05)`
- **Archivos verificados:** `src/types/asistenciaSocial.ts` (líneas 38–71 y 432–436), `src/components/asistencia-social/RegistrarFichaFibeModal.tsx` (líneas 37–39 y 266–270), `src/components/asistencia-social/EventoAsistenciaSocialDetalleModal.tsx` (líneas 1116–1119), `src/services/asistenciaSocialService.ts` (línea 839), `src/types/api-generated.d.ts` (línea 25348), `docs/manuals/H71-registro-ficha-fibe.md` (líneas 41–46) y `src/components/asistencia-social/__tests__/RegistrarFichaFibeModal.test.tsx` (líneas 40–98).
- **Resolución verificada:** `NIVELES_DANO_VIVIENDA_FIBE` y `registrarFichaFibeSchema` implementan las cuatro categorías oficiales (`LEVE`, `MODERADO`, `MAYOR_NO_HABITABLE`, `DESTRUCCION_TOTAL`). Se incorporó `mapearNivelDanoPreliminarAFibe()` para traducir valores históricos/preliminares (`GRAVE_INHABITABLE` -> `MAYOR_NO_HABITABLE`), verificado por prueba unitaria seleccionando `DESTRUCCION_TOTAL`. *(Nota: la sincronización restante de respuesta en `api-generated.d.ts` tras el ajuste posterior de `sgrai-api` se gestiona en `BUG-H71-WEB-07`).*

---

### 2.5. `BUG-H71-WEB-02` (Severidad: Alta — `CORREGIDO`) — Control RBAC estricto por permiso `asistencia_social:fibe:gestionar` y fallback de sesión
- **Estado:** `CORREGIDO`
- **Commit de solución:** `fix(asistencia-social): resolver observaciones de QA para HU-71 (BUG-H71-WEB-01 a 05)`
- **Archivos verificados:** `src/components/asistencia-social/AsistenciaSocialClient.tsx` (líneas 56–60), `src/context/SimulatedSessionContext.tsx` (líneas 110 y 149) y `src/components/asistencia-social/__tests__/AsistenciaSocialClient.test.tsx` (líneas 340–388).
- **Resolución verificada:** `puedeGestionarFibe` quedó condicionado exclusivamente a `tienePermisoFibe` (`hasPermission('asistencia_social:fibe:gestionar') || Boolean(auth?.tienePermiso && auth.tienePermiso('asistencia_social:fibe:gestionar'))`), eliminando los bypass por nombre/código de rol. En `SimulatedSessionContext.tsx`, `obtenerPermisosFallback()` incluye `'asistencia_social:fibe:gestionar'` para `Administrador` y `Asistente Social`, y `AsistenciaSocialClient.test.tsx` valida explícitamente la ocultación cuando un perfil `Asistente Social` carece del permiso.

---

### 2.6. `BUG-H71-WEB-03` (Severidad: Alta — `CORREGIDO`) — Visualización del conteo oficial `personasAfectadas` FIBE en `EventoAsistenciaSocialDetalleModal`
- **Estado:** `CORREGIDO`
- **Commit de solución:** `fix(asistencia-social): resolver observaciones de QA para HU-71 (BUG-H71-WEB-01 a 05)`
- **Archivos verificados:** `src/components/asistencia-social/EventoAsistenciaSocialDetalleModal.tsx` (líneas 228–243 y 1100–1109) y `src/components/asistencia-social/__tests__/EventoAsistenciaSocialDetalleModal.test.tsx` (líneas 175–208).
- **Resolución verificada:** Cuando `tieneFichaFibe` es verdadero (`folioFibe`, `nivelDanoVivienda`, `observacionesFibe`, `EN_EVALUACION_FIBE` o `FINALIZADO`), `totalPersonasMostrado` prioriza el dato oficial `datos.personasAfectadas` sobre `detallesNorm.nucleoFamiliarTotal` y la tarjeta `data-testid="ficha-fibe-oficial-detalle"` despliega explícitamente **"Integrantes Evaluados (FIBE)"**. Verificado mediante prueba unitaria dedicada (`BUG-H71-WEB-03`).

---

### 2.7. `BUG-H71-WEB-04` (Severidad: Media — `CORREGIDO`) — Adopción de `<Chip />`, botones institucionales y tokens en componentes FIBE
- **Estado:** `CORREGIDO`
- **Commit de solución:** `fix(asistencia-social): resolver observaciones de QA para HU-71 (BUG-H71-WEB-01 a 05)`
- **Archivos verificados:** `src/lib/utils/chipVariants.ts` (líneas 109–128), `src/components/asistencia-social/RegistrarFichaFibeModal.tsx` (líneas 148–170), `src/components/asistencia-social/RegistrarFichaFibeModal.module.css`, `src/components/asistencia-social/AsistenciaSocialTabla.tsx` (líneas 450–465) y `src/components/asistencia-social/EventoAsistenciaSocialDetalleModal.tsx` (líneas 1051–1135).
- **Resolución verificada:** `RegistrarFichaFibeModal.tsx` reemplazó el `<span>` en mayúsculas por `<Chip variant={obtenerVarianteChipEstadoSocial(evento.estado)} size="sm">{formatearEstado(evento.estado)}</Chip>`, se eliminaron los estilos inline `#4FAE9B`/`#FFFFFF` en los botones de `RegistrarFichaFibeModal.tsx` y `AsistenciaSocialTabla.tsx` utilizando `<Button variant="primary">`, y la tarjeta `ficha-fibe-oficial-detalle` utiliza tokens `--color-info-bg`, `--color-primary-teal`, `--color-primary-teal-dark` y `--color-text-dark`.

---

### 2.8. `BUG-H71-WEB-05` (Severidad: Baja — `CORREGIDO`) — Limpieza simétrica de errores, mensaje de edición, cobertura de pruebas y capturas en manual
- **Estado:** `CORREGIDO`
- **Commits de solución:** `fix(asistencia-social): resolver observaciones de QA para HU-71 (BUG-H71-WEB-01 a 05)` y `docs(manuals): agregar capturas de usuario para HU-71 registro de ficha FIBE`
- **Archivos verificados:** `src/components/asistencia-social/RegistrarFichaFibeModal.tsx` (líneas 200, 232, 259 y 292), `src/components/asistencia-social/AsistenciaSocialTabla.tsx` (líneas 132–140), `src/components/asistencia-social/__tests__/RegistrarFichaFibeModal.test.tsx` (líneas 168–269), `docs/manuals/H71-registro-ficha-fibe.md` y `docs/manuals/assets/H71-registro-ficha-fibe/` (5 archivos PNG).
- **Resolución verificada:** Todos los controles llaman a `limpiarErrorCampo(...)` en `onChange`; `handleFibeRegistrada` distingue confirmación de creación respecto a actualización en `EN_EVALUACION_FIBE`; `RegistrarFichaFibeModal.test.tsx` valida el modo edición (incluyendo envío de `observacionesSociales: null`) y la limpieza de errores tras `400`; y el directorio `docs/manuals/assets/H71-registro-ficha-fibe/` contiene las 5 capturas referenciadas en el manual de usuario.

---

## 3. Matriz Consolidada de Casos de Prueba (13 Columnas)

| ID Caso | Título del Caso de Prueba | Tipo de Prueba | Nivel | Prioridad | Precondición | Datos de Prueba (Payload / Headers / Query) | Resultado Esperado | Resultado Obtenido | Estado | Fecha / Hora Ejecución | Fecha / Hora Re-Test | Solución / Commit |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **BUG-H71-WEB-06** | Simulación ficticia de éxito ante error de red en `registrarFichaFibe` sin persistencia real en servidor | Integridad Operacional / Resiliencia | Unitario / Servicio | Alta | Caso en estado `ASIGNADO` y caída o error de conectividad hacia `sgrai-api` durante `PATCH`. | `apiClient.PATCH` rechaza con `new TypeError('Failed to fetch')` en `asistenciaSocialService.ts` líneas 943–1036 | El servicio debe rechazar con `AsistenciaSocialServiceError` (`statusCode: 0`) manteniendo el modal abierto y alertando fallo de conexión. | El `catch` intercepta el `TypeError`, muta `eventosSocialesMemoria` y retorna un objeto simulado `EN_EVALUACION_FIBE` ocultando el fallo real. | ABIERTO | 13/12/2026 19:48 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **BUG-H71-WEB-07** | Desincronización de contrato OpenAPI en `api-generated.d.ts`, envío residual de `x-user-id` / `as unknown as` y brecha Zod/UI en `personasAfectadas = 0` y `folioFibe = "---"` | Contrato API / Validación | Servicio / Esquema / Modal | Alta | Revisión de `sgrai-api` (`RegistrarFichaFibeInputSchema` `1..5000` y OpenAPI sin `x-user-id`) frente a `sgrai-web`. | `personasAfectadas: 0` (por defecto `'0'` si es `null`), `5001`, `folioFibe: "---"` y `params.header['x-user-id']` en línea 864 | `api-generated.d.ts` sincronizado, sin `x-user-id` ni `as unknown as`, y cliente alineado con `1..5000` y alfanumérico estricto. | `api-generated.d.ts` conserva el spec antiguo, el servicio envía `x-user-id` con cast `as unknown as` y el modal precarga `'0'` permitiendo envíos que generan `400` en API. | ABIERTO | 13/12/2026 19:48 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **BUG-H71-WEB-08** | Visibilidad de acciones FIBE en `AsistenciaSocialTabla` para Asistente Social no asignado al expediente frente a restricción `NO_ASIGNADO_AL_USUARIO` | Seguridad / RBAC / UX | Componente | Media | Sesión con rol `Asistente Social` (`esAdmin: false`) con permiso `asistencia_social:fibe:gestionar` ante caso asignado a otro profesional. | `evento.estado: 'ASIGNADO'`, `evento.asistenteSocialId: 'asoc-2'`, `usuarioId: 'asoc-1'`, `esAdmin: false` | La tabla debe ocultar `'Registrar Ficha FIBE'` y `'Editar Ficha FIBE'` en casos de otros profesionales salvo perfil `Administrador`. | `AsistenciaSocialTabla.tsx` (líneas 447–466) solo verifica `puedeGestionarFibe` y estado, exponiendo acciones que luego fallan con `403`. | ABIERTO | 13/12/2026 19:48 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **BUG-H71-WEB-01** | Desfase de catálogo en "Nivel de daño en vivienda" respecto a CA-2 (soporte de `Mayor no habitable` y `Destrucción total`) | Funcional / Contrato | Formulario / Esquema | Alta | Inspección de `NIVELES_DANO_VIVIENDA_FIBE`, `registrarFichaFibeSchema` y mapeo preliminar. | Valores: `LEVE`, `MODERADO`, `MAYOR_NO_HABITABLE`, `DESTRUCCION_TOTAL`; preliminar `GRAVE_INHABITABLE` | Selector y esquema deben ofrecer las 4 categorías FIBE de CA-2 y mapear valores preliminares previos al abrir el modal. | Catálogo, esquema Zod, modal, detalle y manual implementan los 4 valores oficiales y `mapearNivelDanoPreliminarAFibe()` (`5/5` tests en `RegistrarFichaFibeModal.test.tsx`). | CORREGIDO | 09/12/2026 20:42 | 13/12/2026 19:48 | fix(asistencia-social): resolver observaciones de QA para HU-71 (BUG-H71-WEB-01 a 05) |
| **BUG-H71-WEB-02** | Control estricto RBAC por permiso `asistencia_social:fibe:gestionar` en `AsistenciaSocialClient` y declaración en fallback de sesión | Seguridad / RBAC | Componente / Contexto | Alta | Usuario `Asistente Social` o `Administrador` sin permiso `asistencia_social:fibe:gestionar` en `AsistenciaSocialClient.tsx`. | `mockRol = 'Asistente Social'`, `hasPermission` sin `'asistencia_social:fibe:gestionar'` vs con permiso | La consola debe ocultar acciones FIBE cuando falte `asistencia_social:fibe:gestionar` y declararlo en `obtenerPermisosFallback`. | Eliminado bypass por rol en `puedeGestionarFibe`, agregado permiso al fallback de `Administrador` y `Asistente Social`, y validado en `AsistenciaSocialClient.test.tsx` (`10/10`). | CORREGIDO | 09/12/2026 20:42 | 13/12/2026 19:48 | fix(asistencia-social): resolver observaciones de QA para HU-71 (BUG-H71-WEB-01 a 05) |
| **BUG-H71-WEB-03** | Visualización prioritaria de `personasAfectadas` oficial FIBE en `EventoAsistenciaSocialDetalleModal` sobre desglose preliminar | Funcional / Integridad | Componente / Modal | Alta | Caso con `detallesEvaluacion.familias` (`nucleoFamiliarTotal: 4`) actualizado vía FIBE a `personasAfectadas: 6`. | Props `datos={{ estado: 'EN_EVALUACION_FIBE', folioFibe: 'FIBE-2026-0001', personasAfectadas: 6, detallesEvaluacion: { nucleoFamiliarTotal: 4 } }}` | El modal de detalle debe mostrar `6` tanto en el indicador principal como en la sección FIBE. | `tieneFichaFibe` prioriza `datos.personasAfectadas` (`6`) y `ficha-fibe-oficial-detalle` muestra `'Integrantes Evaluados (FIBE)'` (`8/8` tests). | CORREGIDO | 09/12/2026 20:42 | 13/12/2026 19:48 | fix(asistencia-social): resolver observaciones de QA para HU-71 (BUG-H71-WEB-01 a 05) |
| **BUG-H71-WEB-04** | Cumplimiento de guía visual (`GEMINI.md` §3) con `<Chip />`, botones institucionales y tokens CSS en componentes FIBE | Estándar UI / Accesibilidad | Componente / CSS | Media | Revisión de `RegistrarFichaFibeModal.tsx`, `AsistenciaSocialTabla.tsx`, `EventoAsistenciaSocialDetalleModal.tsx` y `chipVariants.ts`. | `<Chip variant={obtenerVarianteChipEstadoSocial(evento.estado)} size="sm">`, `<Button variant="primary">`, bloque `ficha-fibe-oficial-detalle` | Uso de `<Chip />` en Sentence Case, botones sin override `#4FAE9B`/`#FFFFFF` y tarjeta FIBE con tokens `--color-info-bg` y `--color-primary-teal*`. | `<Chip />` integrado con `formatearEstado()`, botones usan `variant="primary"` limpio y tarjeta FIBE migrada a tokens institucionales. | CORREGIDO | 09/12/2026 20:42 | 13/12/2026 19:48 | fix(asistencia-social): resolver observaciones de QA para HU-71 (BUG-H71-WEB-01 a 05) |
| **BUG-H71-WEB-05** | Limpieza simétrica de errores de campo, mensaje diferenciado en edición, tests de edición y capturas en manual | Usabilidad / Calidad / Docs | Componente / Test / Docs | Baja | Error `400` en campos tras submit, edición en `EN_EVALUACION_FIBE` y directorio de capturas del manual. | `fieldErrors` tras `400`; edición con `observacionesSociales: null`; `docs/manuals/assets/H71-registro-ficha-fibe/` | Limpiar cada error al modificar su control, distinguir mensaje de actualización, cubrir edición en Vitest y agregar 5 PNGs. | `limpiarErrorCampo` conectado a los 4 campos, banner distingue creación vs edición, 2 tests nuevos aprobados (`5/5`) y 5 PNGs verificados en disco. | CORREGIDO | 09/12/2026 20:42 | 13/12/2026 19:48 | docs(manuals): agregar capturas de usuario para HU-71 registro de ficha FIBE |
| **CP-H71-WEB-01** | Filtro inicial en "Todos los estados" en bandeja `/gestion/asistente-social` permitiendo visualizar casos `ASIGNADO` y `EN_EVALUACION_FIBE` | Funcional / UX | Componente | Alta | Acceso a `/gestion/asistente-social` sin parámetro `?estado=` en URL. | Query inicial `estado: undefined` en `AsistenciaSocialClient.tsx` | El selector "Estado del Caso" inicia en `"Todos los estados"` (`''`) y consulta la API sin restringir a `PENDIENTE`. | Selector inicializado en `""` y `obtenerEventosAsistenciaSocial` invocado con `estado: undefined` (`10/10` tests). | APROBADO | 09/12/2026 20:42 | 13/12/2026 19:48 | feat(asistencia-social): establecer Todos los estados como filtro por defecto en bandeja social |
| **CP-H71-WEB-02** | Despliegue de acción `'Registrar Ficha FIBE'` en estado `ASIGNADO` y `'Editar Ficha FIBE'` en `EN_EVALUACION_FIBE` (CA-1) | Funcional / UI | Componente | Crítica | Consola `/gestion/asistente-social` con casos en estados `ASIGNADO` y `EN_EVALUACION_FIBE` y `puedeGestionarFibe={true}`. | Lista de 5 eventos en todos los estados (`PENDIENTE`, `ASIGNADO`, `EN_EVALUACION_FIBE`, `FINALIZADO`, `DESCARTADO`) | Botón `'Registrar Ficha FIBE'` visible en `ASIGNADO` y `'Editar Ficha FIBE'` visible en `EN_EVALUACION_FIBE`. | Se renderizan exactamente 1 botón `'Registrar Ficha FIBE'` y 1 botón `'Editar Ficha FIBE'` en las filas correspondientes. | APROBADO | 09/12/2026 20:42 | 13/12/2026 19:48 | feat(asistencia-social): implementar registro y edicion de ficha FIBE (HU-71) |
| **CP-H71-WEB-03** | Ocultamiento de acciones FIBE en casos en estado `PENDIENTE`, `FINALIZADO` o `DESCARTADO` | Regla de Negocio | Componente | Alta | Tabla renderizada con casos en estados `PENDIENTE`, `FINALIZADO` y `DESCARTADO`. | `eventos` con estados `PENDIENTE`, `FINALIZADO`, `DESCARTADO` y `puedeGestionarFibe={true}` | Ninguna fila en `PENDIENTE`, `FINALIZADO` o `DESCARTADO` debe renderizar botones FIBE. | Las acciones FIBE permanecen ocultas en estados no elegibles; solo aparece `'Ver Detalle'` (y `'Asignar Asistente'` en `PENDIENTE`). | APROBADO | 09/12/2026 20:42 | 13/12/2026 19:48 | feat(asistencia-social): implementar registro y edicion de ficha FIBE (HU-71) |
| **CP-H71-WEB-04** | Ocultamiento de acciones FIBE en `AsistenciaSocialTabla` cuando `puedeGestionarFibe` es `false` | Seguridad / RBAC | Componente | Crítica | Tabla con eventos `ASIGNADO` y `EN_EVALUACION_FIBE` con usuario sin facultad de gestión FIBE. | Prop `puedeGestionarFibe={false}` en `AsistenciaSocialTabla` | No deben existir botones `'Registrar Ficha FIBE'` ni `'Editar Ficha FIBE'` en el DOM. | `queryByRole` retorna `null` para ambas acciones FIBE manteniendo visibilidad exclusiva de consulta. | APROBADO | 09/12/2026 20:42 | 13/12/2026 19:48 | feat(asistencia-social): implementar registro y edicion de ficha FIBE (HU-71) |
| **CP-H71-WEB-05** | Precarga automática de `personasAfectadas` y nivel de daño preliminar en `RegistrarFichaFibeModal` | Funcional / UX | Componente | Alta | Caso `ASIGNADO` con `personasAfectadas: 4` y `detallesEvaluacion.nivelCompromisoVivienda: 'GRAVE_INHABITABLE'`. | Apertura de `RegistrarFichaFibeModal` con `mockEventoAsignado` | Input de integrantes precargado en `'4'` y selector mapeado al catálogo oficial FIBE `'MAYOR_NO_HABITABLE'`. | Campos precargados fielmente con `'4'` y `'MAYOR_NO_HABITABLE'` sin sobreescribir el folio vacío. | APROBADO | 09/12/2026 20:42 | 13/12/2026 19:48 | fix(asistencia-social): resolver observaciones de QA para HU-71 (BUG-H71-WEB-01 a 05) |
| **CP-H71-WEB-06** | Validación obligatoria de `folioFibe`, formato alfanumérico sin espacios y normalización a mayúsculas (CA-2) | Validación / Negocio | Esquema / Modal | Crítica | Modal `RegistrarFichaFibeModal` abierto en caso `ASIGNADO`. | `folioFibe: ''`, `'FIBE 2026/01'` y `'fibe-2026-0001'` | Rechaza vacío y espacios/símbolos bloqueando envío; normaliza `'fibe-2026-0001'` a `'FIBE-2026-0001'`. | Muestra mensajes de error inline bajo el campo folio, evita llamada al servicio y transforma minúsculas a `'FIBE-2026-0001'`. | APROBADO | 09/12/2026 20:42 | 13/12/2026 19:48 | feat(asistencia-social): implementar registro y edicion de ficha FIBE (HU-71) |
| **CP-H71-WEB-07** | Validación de negativos, decimales y longitud máxima en `registrarFichaFibeSchema` (`personasAfectadas`, `folioFibe`, `observacionesSociales`) | Validación / Límites | Esquema Zod | Media | Evaluación de `registrarFichaFibeSchema` en `src/types/asistenciaSocial.ts` (líneas 415–443). | `personasAfectadas: -1`, `personasAfectadas: 2.5`, `observacionesSociales` > 2000 chars, `folioFibe` > 50 chars | Zod debe rechazar enteros negativos, decimales, observaciones > 2000 caracteres y folio > 50 caracteres. | Esquema Zod aplica `.int()`, `.max(50)` y `.max(2000)` correctamente (el ajuste del mínimo `1..5000` y rechazo de `"---"` queda en `BUG-H71-WEB-07`). | APROBADO | 09/12/2026 20:42 | 13/12/2026 19:48 | feat(asistencia-social): implementar registro y edicion de ficha FIBE (HU-71) |
| **CP-H71-WEB-08** | Consumo de `PATCH /api/eventos-atp/asistencia-social/{id}/fibe` con normalización de body y transición a `EN_EVALUACION_FIBE` (CA-3) | Integración / DAL | Servicio HTTP | Crítica | Caso en estado `ASIGNADO` con payload válido de Ficha FIBE. | `registrarFichaFibe('70000000-0000-4000-8000-000000000050', { folioFibe: ' fibe-2026-0001 ', personasAfectadas: 4, nivelDanoVivienda: 'MODERADO', observacionesSociales: 'Requiere reposición de enseres.' }, 'asoc-1')` | Envía `PATCH` con `folioFibe: 'FIBE-2026-0001'` al path canónico y retorna evento con `estado: 'EN_EVALUACION_FIBE'`. | `apiClient.PATCH` invocado con path, `id` y body normalizado; retorna evento en estado `EN_EVALUACION_FIBE` (`asistenciaSocialService.test.ts` `15/15`). | APROBADO | 09/12/2026 20:42 | 13/12/2026 19:48 | feat(asistencia-social): implementar registro y edicion de ficha FIBE (HU-71) |
| **CP-H71-WEB-09** | Visualización de folio oficial `FIBE: ...` en tabla y actualización reactiva inmediata tras guardar (CA-3) | Reactividad / UI | Componente | Alta | Caso con `folioFibe: 'FIBE-2026-0003'` en estado `EN_EVALUACION_FIBE`. | Evento `estado: 'EN_EVALUACION_FIBE'`, `folioFibe: 'FIBE-2026-0003'` | La columna Estado despliega `'FIBE: FIBE-2026-0003'` y `onRegistrada` propaga actualización local sin recargar. | Etiqueta `'FIBE: FIBE-2026-0003'` visible en celda de estado con `--color-primary-teal-dark` y callbacks ejecutados. | APROBADO | 09/12/2026 20:42 | 13/12/2026 19:48 | fix(asistencia-social): resolver observaciones de QA para HU-71 (BUG-H71-WEB-01 a 05) |
| **CP-H71-WEB-10** | Manejo de conflicto `409 Conflict` por `folio_fibe` duplicado con despliegue de error junto al campo (CA-4) | Negocio / Concurrencia | Servicio / Modal | Crítica | Folio `FIBE-2026-0001` ya existente en otro expediente activo. | Respuesta HTTP `409` `{ message: 'El folio FIBE-2026-0001 ya está registrado en otro expediente.' }` | Servicio lanza `AsistenciaSocialServiceError` con `statusCode: 409` y `fieldErrors.folioFibe`; modal marca `aria-invalid="true"`. | Error capturado con `fieldErrors.folioFibe` y renderizado inline junto al input con `aria-invalid="true"`. | APROBADO | 09/12/2026 20:42 | 13/12/2026 19:48 | feat(asistencia-social): implementar registro y edicion de ficha FIBE (HU-71) |
| **CP-H71-WEB-11** | Manejo de errores `403 Forbidden` (sin permiso) y `404 Not Found` (caso inexistente) en `registrarFichaFibe` (CA-5) | Seguridad / Robustez | Servicio HTTP | Alta | Invocación a `registrarFichaFibe` cuando backend retorna `403` o `404`. | Respuestas HTTP `403` y `404` sobre `PATCH /api/eventos-atp/asistencia-social/{id}/fibe` | Servicio propaga `AsistenciaSocialServiceError` tipado con `statusCode: 403` o `404` y mensaje descriptivo sin mutar memoria. | Rechaza con `AsistenciaSocialServiceError` conservando `statusCode` exacto (`403` / `404`). | APROBADO | 09/12/2026 20:42 | 13/12/2026 19:48 | feat(asistencia-social): implementar registro y edicion de ficha FIBE (HU-71) |
| **CP-H71-WEB-12** | Sincronización reactiva en tiempo real vía WebSocket `asistencia_social:actualizada` preservando `detallesEvaluacion` | Tiempo Real / WebSocket | Hook | Alta | Bandeja abierta suscrita a salas `asistente_social`, `encargado`, `sala:encargados` y `centro_mando`. | Emisión socket `asistencia_social:actualizada` con estado `EN_EVALUACION_FIBE` y campos FIBE | `useEventosAsistenciaSocial` actualiza el evento en memoria manteniendo `detallesEvaluacion` previos si el payload los omite. | Hook actualiza estado y campos FIBE preservando `detallesEvaluacion` existentes (`10/10` tests en `useEventosAsistenciaSocial.test.ts`). | APROBADO | 09/12/2026 20:42 | 13/12/2026 19:48 | feat(asistencia-social): implementar registro y edicion de ficha FIBE (HU-71) |
| **CP-H71-WEB-13** | Presencia de ruta `PATCH /api/eventos-atp/asistencia-social/{id}/fibe` y catálogo FIBE en `src/types/api-generated.d.ts` | Contrato / API | Estático | Alta | Inspección de `src/types/api-generated.d.ts` tras la actualización del catálogo FIBE. | Líneas `7687–7757` y `25284–25350` en `src/types/api-generated.d.ts` | Declaración de operación `patch`, respuestas `200/400/401/403/404/409` y enum oficial FIBE en `RegistrarFichaFibeInput`. | Ruta, respuestas y enum `LEVE/MODERADO/MAYOR_NO_HABITABLE/DESTRUCCION_TOTAL` presentes; resincronización posterior de headers/response abierta en `BUG-H71-WEB-07`. | APROBADO | 09/12/2026 20:42 | 13/12/2026 19:48 | feat(asistencia-social): implementar registro y edicion de ficha FIBE (HU-71) |
| **CP-H71-WEB-14** | Verificación de análisis estático ESLint en todo el repositorio (`npm run lint`) y prohibición de `next/font/google` | Calidad de Código / CI | Estático | Alta | Ejecución de ESLint 9 sobre el árbol actualizado de `sgrai-web`. | `npm run lint` y `grep -rn "next/font/google" src` | 0 errores, 0 advertencias de ESLint y ausencia total de `next/font/google`. | Exit code `0` en `npm run lint` (0 errores, 0 warnings) y respuesta `OK: sin Google Fonts`. | APROBADO | 09/12/2026 20:42 | 13/12/2026 19:48 | fix(asistencia-social): resolver observaciones de QA para HU-71 (BUG-H71-WEB-01 a 05) |
| **CP-H71-WEB-15** | Compilación estricta de tipos TypeScript (`npx tsc --noEmit`) y build de producción (`npm run build`) | Integridad / Build | Estático / Build | Crítica | Regeneración de tipos Next.js (`npx next typegen`) sobre rama integrada con `develop`. | `rm -rf .next && npx next typegen && npx tsc --noEmit && npm run build` | `tsc` termina con 0 errores sobre el contrato actual y `next build --webpack` compila todas las rutas del App Router. | `tsc --noEmit` retorna exit code `0` y `npm run build` compila exitosamente las `53` rutas estáticas (`53/53`). | APROBADO | 09/12/2026 20:42 | 13/12/2026 19:48 | merge: integrar origin/develop en feature/H71-registro-ficha-fibe y resolver conflictos |
| **CP-H71-WEB-16** | Ejecución completa de batería de pruebas automatizadas de regresión (`npm test`) | Regresión / Suite Global | Unitario / Integración | Crítica | Entorno Vitest v3.2.7 tras correcciones de HU-71 y merge con `origin/develop`. | `npm test` (`195` archivos de prueba) | 100% de archivos y casos de prueba del repositorio aprobados tras la ejecución limpia final. | `195 passed (195)` archivos y `1545 passed (1545)` pruebas aprobadas en `44.92s` (en re-ejecución tras timeout puntual en HU-44). | APROBADO | 09/12/2026 20:42 | 13/12/2026 19:48 | fix(asistencia-social): resolver observaciones de QA para HU-71 (BUG-H71-WEB-01 a 05) |
| **CP-H71-WEB-17** | Integración limpia sin conflictos con `origin/develop` y batería completa Asistencia Social (`6` suites, `50/50`) | Integración / Regresión | Git / Módulo | Alta | Rama `feature/H71-registro-ficha-fibe` tras merge con `origin/develop` y ejecución paralela de `../api`. | `git merge-tree --write-tree HEAD origin/develop` y `6` suites de Asistencia Social + `3` suites HU-71 en `../api` | 0 conflictos de merge con `origin/develop`, `50/50` pruebas aprobadas en `sgrai-web` y `21/21` en `../api`. | `git merge-tree` retorna árbol limpio (`0` conflictos), `50/50` tests aprobados en `3.21s` y `21/21` en `../api` (`1.58s`). | APROBADO | 13/12/2026 19:48 | - | merge: integrar origin/develop en feature/H71-registro-ficha-fibe y resolver conflictos |

---

## 4. Bloque TSV

````tsv
ID Caso	Título del Caso de Prueba	Tipo de Prueba	Nivel	Prioridad	Precondición	Datos de Prueba (Payload / Headers / Query)	Resultado Esperado	Resultado Obtenido	Estado	Fecha / Hora Ejecución	Fecha / Hora Re-Test	Solución / Commit
BUG-H71-WEB-06	Simulación ficticia de éxito ante error de red en registrarFichaFibe sin persistencia real en servidor	Integridad Operacional / Resiliencia	Unitario / Servicio	Alta	Caso en estado ASIGNADO y caída o error de conectividad hacia sgrai-api durante PATCH.	apiClient.PATCH rechaza con new TypeError('Failed to fetch') en asistenciaSocialService.ts líneas 943-1036	El servicio debe rechazar con AsistenciaSocialServiceError (statusCode: 0) manteniendo el modal abierto y alertando fallo de conexión.	El catch intercepta el TypeError, muta eventosSocialesMemoria y retorna un objeto simulado EN_EVALUACION_FIBE ocultando el fallo real.	ABIERTO	13/12/2026 19:48	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H71-WEB-07	Desincronización de contrato OpenAPI en api-generated.d.ts, envío residual de x-user-id / as unknown as y brecha Zod/UI en personasAfectadas = 0 y folioFibe = "---"	Contrato API / Validación	Servicio / Esquema / Modal	Alta	Revisión de sgrai-api (RegistrarFichaFibeInputSchema 1..5000 y OpenAPI sin x-user-id) frente a sgrai-web.	personasAfectadas: 0 (por defecto '0' si es null), 5001, folioFibe: "---" y params.header['x-user-id'] en línea 864	api-generated.d.ts sincronizado, sin x-user-id ni as unknown as, y cliente alineado con 1..5000 y alfanumérico estricto.	api-generated.d.ts conserva el spec antiguo, el servicio envía x-user-id con cast as unknown as y el modal precarga '0' permitiendo envíos que generan 400 en API.	ABIERTO	13/12/2026 19:48	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H71-WEB-08	Visibilidad de acciones FIBE en AsistenciaSocialTabla para Asistente Social no asignado al expediente frente a restricción NO_ASIGNADO_AL_USUARIO	Seguridad / RBAC / UX	Componente	Media	Sesión con rol Asistente Social (esAdmin: false) con permiso asistencia_social:fibe:gestionar ante caso asignado a otro profesional.	evento.estado: 'ASIGNADO', evento.asistenteSocialId: 'asoc-2', usuarioId: 'asoc-1', esAdmin: false	La tabla debe ocultar 'Registrar Ficha FIBE' y 'Editar Ficha FIBE' en casos de otros profesionales salvo perfil Administrador.	AsistenciaSocialTabla.tsx (líneas 447-466) solo verifica puedeGestionarFibe y estado, exponiendo acciones que luego fallan con 403.	ABIERTO	13/12/2026 19:48	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H71-WEB-01	Desfase de catálogo en "Nivel de daño en vivienda" respecto a CA-2 (soporte de Mayor no habitable y Destrucción total)	Funcional / Contrato	Formulario / Esquema	Alta	Inspección de NIVELES_DANO_VIVIENDA_FIBE, registrarFichaFibeSchema y mapeo preliminar.	Valores: LEVE, MODERADO, MAYOR_NO_HABITABLE, DESTRUCCION_TOTAL; preliminar GRAVE_INHABITABLE	Selector y esquema deben ofrecer las 4 categorías FIBE de CA-2 y mapear valores preliminares previos al abrir el modal.	Catálogo, esquema Zod, modal, detalle y manual implementan los 4 valores oficiales y mapearNivelDanoPreliminarAFibe() (5/5 tests en RegistrarFichaFibeModal.test.tsx).	CORREGIDO	09/12/2026 20:42	13/12/2026 19:48	fix(asistencia-social): resolver observaciones de QA para HU-71 (BUG-H71-WEB-01 a 05)
BUG-H71-WEB-02	Control estricto RBAC por permiso asistencia_social:fibe:gestionar en AsistenciaSocialClient y declaración en fallback de sesión	Seguridad / RBAC	Componente / Contexto	Alta	Usuario Asistente Social o Administrador sin permiso asistencia_social:fibe:gestionar en AsistenciaSocialClient.tsx.	mockRol = 'Asistente Social', hasPermission sin 'asistencia_social:fibe:gestionar' vs con permiso	La consola debe ocultar acciones FIBE cuando falte asistencia_social:fibe:gestionar y declararlo en obtenerPermisosFallback.	Eliminado bypass por rol en puedeGestionarFibe, agregado permiso al fallback de Administrador y Asistente Social, y validado en AsistenciaSocialClient.test.tsx (10/10).	CORREGIDO	09/12/2026 20:42	13/12/2026 19:48	fix(asistencia-social): resolver observaciones de QA para HU-71 (BUG-H71-WEB-01 a 05)
BUG-H71-WEB-03	Visualización prioritaria de personasAfectadas oficial FIBE en EventoAsistenciaSocialDetalleModal sobre desglose preliminar	Funcional / Integridad	Componente / Modal	Alta	Caso con detallesEvaluacion.familias (nucleoFamiliarTotal: 4) actualizado vía FIBE a personasAfectadas: 6.	Props datos={{ estado: 'EN_EVALUACION_FIBE', folioFibe: 'FIBE-2026-0001', personasAfectadas: 6, detallesEvaluacion: { nucleoFamiliarTotal: 4 } }}	El modal de detalle debe mostrar 6 tanto en el indicador principal como en la sección FIBE.	tieneFichaFibe prioriza datos.personasAfectadas (6) y ficha-fibe-oficial-detalle muestra 'Integrantes Evaluados (FIBE)' (8/8 tests).	CORREGIDO	09/12/2026 20:42	13/12/2026 19:48	fix(asistencia-social): resolver observaciones de QA para HU-71 (BUG-H71-WEB-01 a 05)
BUG-H71-WEB-04	Cumplimiento de guía visual (GEMINI.md §3) con <Chip />, botones institucionales y tokens CSS en componentes FIBE	Estándar UI / Accesibilidad	Componente / CSS	Media	Revisión de RegistrarFichaFibeModal.tsx, AsistenciaSocialTabla.tsx, EventoAsistenciaSocialDetalleModal.tsx y chipVariants.ts.	<Chip variant={obtenerVarianteChipEstadoSocial(evento.estado)} size="sm">, <Button variant="primary">, bloque ficha-fibe-oficial-detalle	Uso de <Chip /> en Sentence Case, botones sin override #4FAE9B/#FFFFFF y tarjeta FIBE con tokens --color-info-bg y --color-primary-teal*.	<Chip /> integrado con formatearEstado(), botones usan variant="primary" limpio y tarjeta FIBE migrada a tokens institucionales.	CORREGIDO	09/12/2026 20:42	13/12/2026 19:48	fix(asistencia-social): resolver observaciones de QA para HU-71 (BUG-H71-WEB-01 a 05)
BUG-H71-WEB-05	Limpieza simétrica de errores de campo, mensaje diferenciado en edición, tests de edición y capturas en manual	Usabilidad / Calidad / Docs	Componente / Test / Docs	Baja	Error 400 en campos tras submit, edición en EN_EVALUACION_FIBE y directorio de capturas del manual.	fieldErrors tras 400; edición con observacionesSociales: null; docs/manuals/assets/H71-registro-ficha-fibe/	Limpiar cada error al modificar su control, distinguir mensaje de actualización, cubrir edición en Vitest y agregar 5 PNGs.	limpiarErrorCampo conectado a los 4 campos, banner distingue creación vs edición, 2 tests nuevos aprobados (5/5) y 5 PNGs verificados en disco.	CORREGIDO	09/12/2026 20:42	13/12/2026 19:48	docs(manuals): agregar capturas de usuario para HU-71 registro de ficha FIBE
CP-H71-WEB-01	Filtro inicial en "Todos los estados" en bandeja /gestion/asistente-social permitiendo visualizar casos ASIGNADO y EN_EVALUACION_FIBE	Funcional / UX	Componente	Alta	Acceso a /gestion/asistente-social sin parámetro ?estado= en URL.	Query inicial estado: undefined en AsistenciaSocialClient.tsx	El selector "Estado del Caso" inicia en "Todos los estados" ('') y consulta la API sin restringir a PENDIENTE.	Selector inicializado en "" y obtenerEventosAsistenciaSocial invocado con estado: undefined (10/10 tests).	APROBADO	09/12/2026 20:42	13/12/2026 19:48	feat(asistencia-social): establecer Todos los estados como filtro por defecto en bandeja social
CP-H71-WEB-02	Despliegue de acción 'Registrar Ficha FIBE' en estado ASIGNADO y 'Editar Ficha FIBE' en EN_EVALUACION_FIBE (CA-1)	Funcional / UI	Componente	Crítica	Consola /gestion/asistente-social con casos en estados ASIGNADO y EN_EVALUACION_FIBE y puedeGestionarFibe={true}.	Lista de 5 eventos en todos los estados (PENDIENTE, ASIGNADO, EN_EVALUACION_FIBE, FINALIZADO, DESCARTADO)	Botón 'Registrar Ficha FIBE' visible en ASIGNADO y 'Editar Ficha FIBE' visible en EN_EVALUACION_FIBE.	Se renderizan exactamente 1 botón 'Registrar Ficha FIBE' y 1 botón 'Editar Ficha FIBE' en las filas correspondientes.	APROBADO	09/12/2026 20:42	13/12/2026 19:48	feat(asistencia-social): implementar registro y edicion de ficha FIBE (HU-71)
CP-H71-WEB-03	Ocultamiento de acciones FIBE en casos en estado PENDIENTE, FINALIZADO o DESCARTADO	Regla de Negocio	Componente	Alta	Tabla renderizada con casos en estados PENDIENTE, FINALIZADO y DESCARTADO.	eventos con estados PENDIENTE, FINALIZADO, DESCARTADO y puedeGestionarFibe={true}	Ninguna fila en PENDIENTE, FINALIZADO o DESCARTADO debe renderizar botones FIBE.	Las acciones FIBE permanecen ocultas en estados no elegibles; solo aparece 'Ver Detalle' (y 'Asignar Asistente' en PENDIENTE).	APROBADO	09/12/2026 20:42	13/12/2026 19:48	feat(asistencia-social): implementar registro y edicion de ficha FIBE (HU-71)
CP-H71-WEB-04	Ocultamiento de acciones FIBE en AsistenciaSocialTabla cuando puedeGestionarFibe es false	Seguridad / RBAC	Componente	Crítica	Tabla con eventos ASIGNADO y EN_EVALUACION_FIBE con usuario sin facultad de gestión FIBE.	Prop puedeGestionarFibe={false} en AsistenciaSocialTabla	No deben existir botones 'Registrar Ficha FIBE' ni 'Editar Ficha FIBE' en el DOM.	queryByRole retorna null para ambas acciones FIBE manteniendo visibilidad exclusiva de consulta.	APROBADO	09/12/2026 20:42	13/12/2026 19:48	feat(asistencia-social): implementar registro y edicion de ficha FIBE (HU-71)
CP-H71-WEB-05	Precarga automática de personasAfectadas y nivel de daño preliminar en RegistrarFichaFibeModal	Funcional / UX	Componente	Alta	Caso ASIGNADO con personasAfectadas: 4 y detallesEvaluacion.nivelCompromisoVivienda: 'GRAVE_INHABITABLE'.	Apertura de RegistrarFichaFibeModal con mockEventoAsignado	Input de integrantes precargado en '4' y selector mapeado al catálogo oficial FIBE 'MAYOR_NO_HABITABLE'.	Campos precargados fielmente con '4' y 'MAYOR_NO_HABITABLE' sin sobreescribir el folio vacío.	APROBADO	09/12/2026 20:42	13/12/2026 19:48	fix(asistencia-social): resolver observaciones de QA para HU-71 (BUG-H71-WEB-01 a 05)
CP-H71-WEB-06	Validación obligatoria de folioFibe, formato alfanumérico sin espacios y normalización a mayúsculas (CA-2)	Validación / Negocio	Esquema / Modal	Crítica	Modal RegistrarFichaFibeModal abierto en caso ASIGNADO.	folioFibe: '', 'FIBE 2026/01' y 'fibe-2026-0001'	Rechaza vacío y espacios/símbolos bloqueando envío; normaliza 'fibe-2026-0001' a 'FIBE-2026-0001'.	Muestra mensajes de error inline bajo el campo folio, evita llamada al servicio y transforma minúsculas a 'FIBE-2026-0001'.	APROBADO	09/12/2026 20:42	13/12/2026 19:48	feat(asistencia-social): implementar registro y edicion de ficha FIBE (HU-71)
CP-H71-WEB-07	Validación de negativos, decimales y longitud máxima en registrarFichaFibeSchema (personasAfectadas, folioFibe, observacionesSociales)	Validación / Límites	Esquema Zod	Media	Evaluación de registrarFichaFibeSchema en src/types/asistenciaSocial.ts (líneas 415-443).	personasAfectadas: -1, personasAfectadas: 2.5, observacionesSociales > 2000 chars, folioFibe > 50 chars	Zod debe rechazar enteros negativos, decimales, observaciones > 2000 caracteres y folio > 50 caracteres.	Esquema Zod aplica .int(), .max(50) y .max(2000) correctamente (el ajuste del mínimo 1..5000 y rechazo de "---" queda en BUG-H71-WEB-07).	APROBADO	09/12/2026 20:42	13/12/2026 19:48	feat(asistencia-social): implementar registro y edicion de ficha FIBE (HU-71)
CP-H71-WEB-08	Consumo de PATCH /api/eventos-atp/asistencia-social/{id}/fibe con normalización de body y transición a EN_EVALUACION_FIBE (CA-3)	Integración / DAL	Servicio HTTP	Crítica	Caso en estado ASIGNADO con payload válido de Ficha FIBE.	registrarFichaFibe('70000000-0000-4000-8000-000000000050', { folioFibe: ' fibe-2026-0001 ', personasAfectadas: 4, nivelDanoVivienda: 'MODERADO', observacionesSociales: 'Requiere reposición de enseres.' }, 'asoc-1')	Envía PATCH con folioFibe: 'FIBE-2026-0001' al path canónico y retorna evento con estado: 'EN_EVALUACION_FIBE'.	apiClient.PATCH invocado con path, id y body normalizado; retorna evento en estado EN_EVALUACION_FIBE (asistenciaSocialService.test.ts 15/15).	APROBADO	09/12/2026 20:42	13/12/2026 19:48	feat(asistencia-social): implementar registro y edicion de ficha FIBE (HU-71)
CP-H71-WEB-09	Visualización de folio oficial FIBE: ... en tabla y actualización reactiva inmediata tras guardar (CA-3)	Reactividad / UI	Componente	Alta	Caso con folioFibe: 'FIBE-2026-0003' en estado EN_EVALUACION_FIBE.	Evento estado: 'EN_EVALUACION_FIBE', folioFibe: 'FIBE-2026-0003'	La columna Estado despliega 'FIBE: FIBE-2026-0003' y onRegistrada propaga actualización local sin recargar.	Etiqueta 'FIBE: FIBE-2026-0003' visible en celda de estado con --color-primary-teal-dark y callbacks ejecutados.	APROBADO	09/12/2026 20:42	13/12/2026 19:48	fix(asistencia-social): resolver observaciones de QA para HU-71 (BUG-H71-WEB-01 a 05)
CP-H71-WEB-10	Manejo de conflicto 409 Conflict por folio_fibe duplicado con despliegue de error junto al campo (CA-4)	Negocio / Concurrencia	Servicio / Modal	Crítica	Folio FIBE-2026-0001 ya existente en otro expediente activo.	Respuesta HTTP 409 { message: 'El folio FIBE-2026-0001 ya está registrado en otro expediente.' }	Servicio lanza AsistenciaSocialServiceError con statusCode: 409 y fieldErrors.folioFibe; modal marca aria-invalid="true".	Error capturado con fieldErrors.folioFibe y renderizado inline junto al input con aria-invalid="true".	APROBADO	09/12/2026 20:42	13/12/2026 19:48	feat(asistencia-social): implementar registro y edicion de ficha FIBE (HU-71)
CP-H71-WEB-11	Manejo de errores 403 Forbidden (sin permiso) y 404 Not Found (caso inexistente) en registrarFichaFibe (CA-5)	Seguridad / Robustez	Servicio HTTP	Alta	Invocación a registrarFichaFibe cuando backend retorna 403 o 404.	Respuestas HTTP 403 y 404 sobre PATCH /api/eventos-atp/asistencia-social/{id}/fibe	Servicio propaga AsistenciaSocialServiceError tipado con statusCode: 403 o 404 y mensaje descriptivo sin mutar memoria.	Rechaza con AsistenciaSocialServiceError conservando statusCode exacto (403 / 404).	APROBADO	09/12/2026 20:42	13/12/2026 19:48	feat(asistencia-social): implementar registro y edicion de ficha FIBE (HU-71)
CP-H71-WEB-12	Sincronización reactiva en tiempo real vía WebSocket asistencia_social:actualizada preservando detallesEvaluacion	Tiempo Real / WebSocket	Hook	Alta	Bandeja abierta suscrita a salas asistente_social, encargado, sala:encargados y centro_mando.	Emisión socket asistencia_social:actualizada con estado EN_EVALUACION_FIBE y campos FIBE	useEventosAsistenciaSocial actualiza el evento en memoria manteniendo detallesEvaluacion previos si el payload los omite.	Hook actualiza estado y campos FIBE preservando detallesEvaluacion existentes (10/10 tests en useEventosAsistenciaSocial.test.ts).	APROBADO	09/12/2026 20:42	13/12/2026 19:48	feat(asistencia-social): implementar registro y edicion de ficha FIBE (HU-71)
CP-H71-WEB-13	Presencia de ruta PATCH /api/eventos-atp/asistencia-social/{id}/fibe y catálogo FIBE en src/types/api-generated.d.ts	Contrato / API	Estático	Alta	Inspección de src/types/api-generated.d.ts tras la actualización del catálogo FIBE.	Líneas 7687-7757 y 25284-25350 en src/types/api-generated.d.ts	Declaración de operación patch, respuestas 200/400/401/403/404/409 y enum oficial FIBE en RegistrarFichaFibeInput.	Ruta, respuestas y enum LEVE/MODERADO/MAYOR_NO_HABITABLE/DESTRUCCION_TOTAL presentes; resincronización posterior de headers/response abierta en BUG-H71-WEB-07.	APROBADO	09/12/2026 20:42	13/12/2026 19:48	feat(asistencia-social): implementar registro y edicion de ficha FIBE (HU-71)
CP-H71-WEB-14	Verificación de análisis estático ESLint en todo el repositorio (npm run lint) y prohibición de next/font/google	Calidad de Código / CI	Estático	Alta	Ejecución de ESLint 9 sobre el árbol actualizado de sgrai-web.	npm run lint y grep -rn "next/font/google" src	0 errores, 0 advertencias de ESLint y ausencia total de next/font/google.	Exit code 0 en npm run lint (0 errores, 0 warnings) y respuesta OK: sin Google Fonts.	APROBADO	09/12/2026 20:42	13/12/2026 19:48	fix(asistencia-social): resolver observaciones de QA para HU-71 (BUG-H71-WEB-01 a 05)
CP-H71-WEB-15	Compilación estricta de tipos TypeScript (npx tsc --noEmit) y build de producción (npm run build)	Integridad / Build	Estático / Build	Crítica	Regeneración de tipos Next.js (npx next typegen) sobre rama integrada con develop.	rm -rf .next && npx next typegen && npx tsc --noEmit && npm run build	tsc termina con 0 errores sobre el contrato actual y next build --webpack compila todas las rutas del App Router.	tsc --noEmit retorna exit code 0 y npm run build compila exitosamente las 53 rutas estáticas (53/53).	APROBADO	09/12/2026 20:42	13/12/2026 19:48	merge: integrar origin/develop en feature/H71-registro-ficha-fibe y resolver conflictos
CP-H71-WEB-16	Ejecución completa de batería de pruebas automatizadas de regresión (npm test)	Regresión / Suite Global	Unitario / Integración	Crítica	Entorno Vitest v3.2.7 tras correcciones de HU-71 y merge con origin/develop.	npm test (195 archivos de prueba)	100% de archivos y casos de prueba del repositorio aprobados tras la ejecución limpia final.	195 passed (195) archivos y 1545 passed (1545) pruebas aprobadas en 44.92s (en re-ejecución tras timeout puntual en HU-44).	APROBADO	09/12/2026 20:42	13/12/2026 19:48	fix(asistencia-social): resolver observaciones de QA para HU-71 (BUG-H71-WEB-01 a 05)
CP-H71-WEB-17	Integración limpia sin conflictos con origin/develop y batería completa Asistencia Social (6 suites, 50/50)	Integración / Regresión	Git / Módulo	Alta	Rama feature/H71-registro-ficha-fibe tras merge con origin/develop y ejecución paralela de ../api.	git merge-tree --write-tree HEAD origin/develop y 6 suites de Asistencia Social + 3 suites HU-71 en ../api	0 conflictos de merge con origin/develop, 50/50 pruebas aprobadas en sgrai-web y 21/21 en ../api.	git merge-tree retorna árbol limpio (0 conflictos), 50/50 tests aprobados en 3.21s y 21/21 en ../api (1.58s).	APROBADO	13/12/2026 19:48	-	merge: integrar origin/develop en feature/H71-registro-ficha-fibe y resolver conflictos
````

---

## 5. Guía de Ejecución Paso a Paso y Evidencias Técnicas Replicables

### 5.1. Pruebas Automatizadas con Vitest (`sgrai-web` y `sgrai-api`)

#### Comando 1: Ejecución específica de pruebas de HU-71 con filtro `-t "HU-71"`
```bash
npm test -- -t "HU-71"
```

**Resultado obtenido en consola:**
```text
 ✓ src/components/asistencia-social/__tests__/RegistrarFichaFibeModal.test.tsx (5 tests) 1134ms
 ✓ src/components/asistencia-social/__tests__/AsistenciaSocialTabla.test.tsx (2 tests) 1061ms
 ✓ src/services/__tests__/asistenciaSocialService.test.ts (15 tests | 14 skipped) 19ms

 Test Files  3 passed | 192 skipped (195)
      Tests  8 passed | 1537 skipped (1545)
   Duration  44.33s (transform 47.91s, setup 55.54s, collect 188.18s, tests 2.21s, environment 277.66s, prepare 34.94s)
```

#### Comando 2: Ejecución consolidada de las 6 suites del módulo Asistencia Social
```bash
npx vitest run \
  src/services/__tests__/asistenciaSocialService.test.ts \
  src/components/asistencia-social/__tests__/AsistenciaSocialTabla.test.tsx \
  src/components/asistencia-social/__tests__/RegistrarFichaFibeModal.test.tsx \
  src/components/asistencia-social/__tests__/AsistenciaSocialClient.test.tsx \
  src/components/asistencia-social/__tests__/EventoAsistenciaSocialDetalleModal.test.tsx \
  src/hooks/__tests__/useEventosAsistenciaSocial.test.ts
```

**Resultado obtenido en consola:**
```text
 RUN  v3.2.7 /home/ds2fery/Documentos/Proyecto/sgrai-uach/web

 ✓ src/services/__tests__/asistenciaSocialService.test.ts (15 tests) 24ms
 ✓ src/hooks/__tests__/useEventosAsistenciaSocial.test.ts (10 tests) 648ms
 ✓ src/components/asistencia-social/__tests__/RegistrarFichaFibeModal.test.tsx (5 tests) 609ms
 ✓ src/components/asistencia-social/__tests__/AsistenciaSocialTabla.test.tsx (2 tests) 586ms
 ✓ src/components/asistencia-social/__tests__/EventoAsistenciaSocialDetalleModal.test.tsx (8 tests) 830ms
 ✓ src/components/asistencia-social/__tests__/AsistenciaSocialClient.test.tsx (10 tests) 1181ms

 Test Files  6 passed (6)
      Tests  50 passed (50)
   Duration  3.21s (transform 1.11s, setup 873ms, collect 3.18s, tests 3.88s, environment 4.04s, prepare 640ms)
```

#### Comando 3: Ejecución focalizada de componentes y servicio HU-71
```bash
npx vitest run src/components/asistencia-social/__tests__/RegistrarFichaFibeModal.test.tsx src/components/asistencia-social/__tests__/AsistenciaSocialTabla.test.tsx
npx vitest run src/services/__tests__/asistenciaSocialService.test.ts -t "HU-71"
```

**Resultado obtenido en consola:**
```text
 ✓ src/components/asistencia-social/__tests__/RegistrarFichaFibeModal.test.tsx (5 tests) 552ms
 ✓ src/components/asistencia-social/__tests__/AsistenciaSocialTabla.test.tsx (2 tests) 503ms

 Test Files  2 passed (2)
      Tests  7 passed (7)
   Duration  2.79s

 ✓ src/services/__tests__/asistenciaSocialService.test.ts (15 tests | 14 skipped) 14ms
   ✓ asistenciaSocialService > debe registrar la Ficha FIBE (HU-71) con PATCH y manejar errores 403, 404 y 409 12ms
```

#### Comando 4: Suite global de regresión (`npm test`) y verificación de suite HU-71 en backend (`../api`)
```bash
npm test
cd ../api && npx vitest run src/modules/eventos-atp/__tests__/asistencia-social-fibe.test.ts src/app/api/eventos-atp/asistencia-social/\[id\]/fibe/__tests__/route.test.ts src/lib/db/migrations/__tests__/047_evento_asistencia_social_fibe.test.ts
```

**Resultados obtenidos en consola:**
```text
> npm test (re-ejecución tras timeout puntual en IncidenteDetalleDrawer.test.tsx HU-44; archivo aislado 45/45)
 Test Files  195 passed (195)
      Tests  1545 passed (1545)
   Duration  44.92s

> vitest run (../api HU-71)
 ✓ src/lib/db/migrations/__tests__/047_evento_asistencia_social_fibe.test.ts (2 tests) 5ms
 ✓ src/modules/eventos-atp/__tests__/asistencia-social-fibe.test.ts (11 tests) 18ms
 ✓ src/app/api/eventos-atp/asistencia-social/[id]/fibe/__tests__/route.test.ts (8 tests) 241ms

 Test Files  3 passed (3)
      Tests  21 passed (21)
   Duration  1.58s
```

---

### 5.2. Análisis Estático, Tipado TypeScript, Compatibilidad Git y Build de Producción

#### Comando 5: Verificación de ESLint, TypeScript, Fuentes Locales, Merge Tree y Build Webpack
```bash
npm run lint && rm -rf .next && npx next typegen && npx tsc --noEmit && grep -rn "next/font/google" src || echo "OK: sin Google Fonts"
npm run build
git merge-tree --write-tree HEAD origin/develop && echo "MERGE_CLEAN=0"
```

**Resultados obtenidos en consola:**
```text
> npm run lint
Exit code: 0

> npx next typegen && npx tsc --noEmit
Generating route types...
✓ Types generated successfully
Exit code: 0
OK: sin Google Fonts

> npm run build
▲ Next.js 16.3.4 (webpack)
✓ Compiled successfully in 19.4s
✓ Finished TypeScript in 13.0s
✓ Collecting page data using 15 workers in 844ms
✓ Generating static pages using 15 workers (53/53) in 1376ms
✓ Collecting build traces in 11.9s
✓ Finalizing page optimization in 12.0s
Exit code: 0

> git merge-tree --write-tree HEAD origin/develop
7ec2740a6d253fe6f9699d08c463cd534798acc8
MERGE_CLEAN=0
```

---

### 5.3. Verificación del Contrato Backend y Comandos cURL de Integración

Durante el Re-Test se comprobó el estado real del entorno local:
- La instancia PostgreSQL en `localhost:5001` mantiene aplicado el esquema de `develop` hasta la migración `099_cuadrilla_ultima_ubicacion`, sin la columna `folio_fibe` en `evento_asistencia_social` (`ERROR: column "folio_fibe" does not exist`).
- La consulta en vivo a `http://localhost:3001/openapi.json` durante la segunda inspección devolvió `Internal Server Error` (`500`) y `http://localhost:3000/` no se encontraba en ejecución (`curl: (7) Failed to connect`).
- Por lo anterior, las pruebas automatizadas del route handler y servicio backend (`21/21` passing en `../api`) respaldan el contrato actualizado (`fix(eventos-atp): resolver observaciones QA BUG-H71-API-01 a BUG-H71-API-05 (HU-71)`), quedando los comandos cURL documentados conforme al handler vigente en `sgrai-api` (`Authorization: Bearer <token>`, sin cabecera `X-User-Id`):

#### Escenario A: Registro oficial de Ficha FIBE sobre caso `ASIGNADO` asignado al profesional (`200 OK`)
```bash
curl -i -X PATCH "http://localhost:3001/api/eventos-atp/asistencia-social/77100000-0000-4000-8000-000000000001/fibe" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN_ASISTENTE_SOCIAL>" \
  -d '{
    "folioFibe": "fibe-2026-0099",
    "personasAfectadas": 4,
    "nivelDanoVivienda": "DESTRUCCION_TOTAL",
    "observacionesSociales": "Vivienda con pérdida total tras incendio; se formaliza FIBE."
  }'
```

**Estructura de respuesta según handler `route.ts` (`200 OK`):**
```json
{
  "message": "Ficha FIBE registrada exitosamente en el expediente de asistencia social.",
  "data": {
    "id": "77100000-0000-4000-8000-000000000001",
    "codigo": "AS-H71-0001",
    "estado": "EN_EVALUACION_FIBE",
    "personasAfectadas": 4,
    "folioFibe": "FIBE-2026-0099",
    "nivelDanoVivienda": "DESTRUCCION_TOTAL",
    "observacionesFibe": "Vivienda con pérdida total tras incendio; se formaliza FIBE.",
    "fibeRegistradaEn": "2026-12-13T19:48:00.000Z",
    "fibeRegistradaPorId": "00000000-0000-4000-8000-000000000019"
  }
}
```

#### Escenario B: Conflicto por folio FIBE duplicado (`409 Conflict`)
```bash
curl -i -X PATCH "http://localhost:3001/api/eventos-atp/asistencia-social/77100000-0000-4000-8000-000000000002/fibe" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN_ASISTENTE_SOCIAL>" \
  -d '{
    "folioFibe": "FIBE-2026-0001",
    "personasAfectadas": 2,
    "nivelDanoVivienda": "LEVE"
  }'
```

**Estructura de respuesta según handler `route.ts` (`409 Conflict`):**
```json
{
  "message": "El folio FIBE FIBE-2026-0001 ya se encuentra registrado en otro expediente (AS-H71-0003)."
}
```

#### Escenario C: Denegación RBAC o expediente asignado a otro Asistente Social (`403 Forbidden`)
```bash
curl -i -X PATCH "http://localhost:3001/api/eventos-atp/asistencia-social/77100000-0000-4000-8000-000000000001/fibe" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN_OTRO_ASISTENTE_O_ENCARGADO>" \
  -d '{
    "folioFibe": "FIBE-2026-0100"
  }'
```

**Estructura de respuesta según handler `route.ts` / servicio (`403 Forbidden`):**
```json
{
  "message": "No está autorizado para registrar la Ficha FIBE de un caso asignado a otro profesional."
}
```

#### Escenario D: Validación de entrada inválida en Zod backend (`400 Bad Request`)
```bash
curl -i -X PATCH "http://localhost:3001/api/eventos-atp/asistencia-social/77100000-0000-4000-8000-000000000001/fibe" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN_ASISTENTE_SOCIAL>" \
  -d '{
    "folioFibe": "---",
    "personasAfectadas": 0
  }'
```

**Estructura de respuesta según handler `route.ts` (`400 Bad Request`):**
```json
{
  "message": "Datos de Ficha FIBE inválidos.",
  "errors": [
    {
      "campo": "folioFibe",
      "mensaje": "El folio oficial de Ficha FIBE debe ser alfanumérico (contener letras o números; se permiten guiones)"
    },
    {
      "campo": "personasAfectadas",
      "mensaje": "La cantidad de integrantes familiares evaluados debe ser al menos 1"
    }
  ]
}
```

---

## 6. Matriz de Trazabilidad de Criterios de Aceptación (HU-71)

| Criterio de Aceptación (CA) | Casos de Prueba Asociados | Estado en Re-Test | Observación Técnica de QA |
| :--- | :--- | :---: | :--- |
| **CA-1:** En la consola de Asistencia Social (`/gestion/asistente-social`), los casos asignados deben presentar la acción `'Registrar Ficha FIBE'`. | `CP-H71-WEB-01`, `CP-H71-WEB-02`, `CP-H71-WEB-03`, `BUG-H71-WEB-02`, `BUG-H71-WEB-08` | **Observado** | El permiso granular `asistencia_social:fibe:gestionar` ya rige la consola (`BUG-H71-WEB-02` corregido), pero un Asistente Social aún ve acciones FIBE sobre casos asignados a otros colegas (`BUG-H71-WEB-08`). |
| **CA-2:** El formulario debe capturar: `folio_fibe` (obligatorio, alfanumérico), `personas_afectadas`, Nivel de daño en vivienda (`Leve`, `Moderado`, `Mayor no habitable`, `Destrucción total`) y Observaciones sociales de la emergencia. | `CP-H71-WEB-05`, `CP-H71-WEB-06`, `CP-H71-WEB-07`, `BUG-H71-WEB-01`, `BUG-H71-WEB-04`, `BUG-H71-WEB-05`, `BUG-H71-WEB-07` | **Observado** | Catálogo oficial de daño (`LEVE`, `MODERADO`, `MAYOR_NO_HABITABLE`, `DESTRUCCION_TOTAL`), estándares UI y limpieza de errores están corregidos; resta alinear el rango cliente de `personasAfectadas` (`1..5000`, sin `'0'` por defecto) y rechazo de `"---"` con el esquema Zod del backend (`BUG-H71-WEB-07`). |
| **CA-3:** Al guardar, el registro en `evento_asistencia_social` debe actualizarse y transicionar a estado `EN_EVALUACION_FIBE`. | `CP-H71-WEB-08`, `CP-H71-WEB-09`, `CP-H71-WEB-12`, `CP-H71-WEB-13`, `BUG-H71-WEB-03`, `BUG-H71-WEB-06`, `BUG-H71-WEB-07` | **Incumplido** | El modal de detalle ya refleja el conteo oficial FIBE (`BUG-H71-WEB-03` corregido), pero ante error de red `registrarFichaFibe` simula éxito en memoria (`BUG-H71-WEB-06`) y `api-generated.d.ts` / `asistenciaSocialService.ts` siguen desfasados respecto a `sgrai-api` (`BUG-H71-WEB-07`). |
| **CA-4:** Se debe validar que el `folio_fibe` sea único en el sistema para evitar duplicidad de registros. | `CP-H71-WEB-10`, `CP-H71-WEB-13`, `BUG-H71-WEB-07` | **Cumple** | El manejo de conflicto `409 Conflict` y asignación de `fieldErrors.folioFibe` operan según diseño, sujeto a verificación E2E cuando se alinee el entorno con migración `047`. |
| **CA-5:** El endpoint `PATCH /api/eventos-atp/asistencia-social/{id}/fibe` debe exigir permiso `asistencia_social:fibe:gestionar`. | `CP-H71-WEB-04`, `CP-H71-WEB-11`, `BUG-H71-WEB-02`, `BUG-H71-WEB-08` | **Cumple** | Tanto `AsistenciaSocialClient` como `AsistenciaSocialTabla` y `asistenciaSocialService` exigen el permiso `asistencia_social:fibe:gestionar` sin bypass por rol y manejan adecuadamente `403 Forbidden`. |
