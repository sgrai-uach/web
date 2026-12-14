# Informe y Matriz de Casos de Prueba (QA): HU-71 — Registro de Ficha Básica de Emergencia (FIBE) en Consola de Asistencia Social (Frontend Web)

**Proyecto:** SGRAI — Sistema de Gestión de Recursos para Atención de Incidentes (Dirección de Gestión de Riesgos de Desastres, Municipalidad de Valdivia)  
**Repositorio Auditado:** `sgrai-web`  
**Rama Evaluada:** `feature/H71-registro-ficha-fibe`  
**Desarrollador Asignado:** Mayra Carrillo (`MayraCarillo`)  
**Historia de Usuario:** HU-71 — *Como Asistente social Quiero ingresar la información oficial recopilada en terreno de la Ficha Básica de Emergencia (FIBE) para un caso social asignado Para formalizar la evaluación de vulnerabilidad de las familias damnificadas y registrar el número de folio oficial en el expediente de la DGRD.*  
**Estado de Certificación QA:** `APROBADO (RE-TEST SUPERADO 100% — 25/25 CASOS APROBADOS O CORREGIDOS)`  
**Fecha de Ejecución Inicial:** `09/12/2026 20:42`  
**Fecha de Re-Test:** `13/12/2026 22:15`

---

## 1. Resumen Ejecutivo de Auditoría Técnica y Ciclo de Re-Test

La presente auditoría técnica certifica la implementación integral de la historia de usuario **HU-71** en el cliente web institucional (`sgrai-web`), cubriendo el esquema de validación y catálogo oficial FIBE (`src/types/asistenciaSocial.ts`, `src/types/api-generated.d.ts`), servicio HTTP tipado (`src/services/asistenciaSocialService.ts`), bandeja y control de acceso RBAC/pertenencia (`AsistenciaSocialClient.tsx`, `AsistenciaSocialTabla.tsx`, `SimulatedSessionContext.tsx`), modal de registro/edición (`RegistrarFichaFibeModal.tsx`), ficha técnica del expediente (`EventoAsistenciaSocialDetalleModal.tsx`) y manual de usuario con evidencia gráfica (`docs/manuals/H71-registro-ficha-fibe.md`).

Durante la auditoría inicial (`09/12/2026 20:42`) se levantaron `5` defectos (`BUG-H71-WEB-01` a `BUG-H71-WEB-05`), corregidos en el primer ciclo (`fix(asistencia-social): resolver observaciones de QA para HU-71 (BUG-H71-WEB-01 a 05)` y `docs(manuals): agregar capturas de usuario para HU-71 registro de ficha FIBE`). En el primer Re-Test (`13/12/2026 19:48`) se identificaron `3` hallazgos adicionales de resiliencia de red, contrato OpenAPI y pertenencia (`BUG-H71-WEB-06` a `BUG-H71-WEB-08`), los cuales quedaron resueltos en el commit `fix(asistencia-social): resolver hallazgos QA Re-Test HU-71 (BUG-H71-WEB-06 a 08)` junto con la sincronización frente a `origin/develop`.

En el Re-Test final (`13/12/2026 22:15`) se verificó el cumplimiento completo:
- **100% de los defectos detectados corregidos y verificados (`8/8` `CORREGIDO`)**, sin defectos abiertos ni bloqueantes.
- **100% de los casos de prueba consolidados aprobados o corregidos (`25/25`: `8` `CORREGIDO` + `17` `APROBADO`)**.
- **6 suites completas del módulo Asistencia Social aprobadas (`6/6` archivos, `53/53` pruebas en `3.01s`)**, **filtro `-t "HU-71"` aprobado (`10/10` pruebas en `3` suites activas)** y **3 suites HU-71 del backend (`../api`) aprobadas (`21/21` pruebas)**.
- **Suite global de regresión aprobada sin fallos (`195/195` archivos, `1553/1553` pruebas en `32.46s`)**.
- **ESLint sin errores ni advertencias**, **`0` usos de `next/font/google`**, **`tsc --noEmit` con `0` errores**, **compilación de producción Webpack exitosa (`53/53` rutas estáticas)** y **`0` conflictos de merge frente a `origin/develop`**.

| Métrica de Calidad | Auditoría Inicial (`09/12/2026 20:42`) | Re-Test 1 (`13/12/2026 19:48`) | Re-Test Final (`13/12/2026 22:15`) | Estado Final |
| :--- | :--- | :--- | :--- | :--- |
| **Total de Casos Consolidados** | 21 (`5` Defectos + `16` Casos) | 25 (`8` Defectos + `17` Casos) | 25 (`8` Defectos + `17` Casos) | **25 Evaluados** |
| **Casos Aprobados / Corregidos** | 16 / 21 (`76.2%`) | 22 / 25 (`88.0%`) | 25 / 25 (`100.0%`: `8` `CORREGIDO` + `17` `APROBADO`) | **100% Certificado** |
| **Defectos Abiertos (`ABIERTO`)** | 5 (`3` Altos, `1` Medio, `1` Bajo) | 3 (`2` Altos, `1` Medio) | 0 | **0 Defectos Abiertos** |
| **Pruebas Vitest (Módulo Asistencia Social)** | 39 / 39 passing (`6` suites) | 50 / 50 passing (`6` suites) | 53 / 53 passing (`6` suites; `3.01s`) | **Cumple** |
| **Pruebas Vitest (Filtro `-t "HU-71"`)** | 6 / 6 passing (`3` suites) | 8 / 8 passing (`3` suites) | 10 / 10 passing (`3` suites activas) | **Cumple** |
| **Pruebas Vitest Backend (`../api` HU-71)** | 19 / 19 passing (`3` suites) | 21 / 21 passing (`3` suites) | 21 / 21 passing (`3` suites; `1.31s`) | **Cumple** |
| **Suite Global de Regresión (`npm test`)** | 138 / 138 (`1010/1010`) | 195 / 195 (`1545/1545`) | 195 / 195 archivos (`1553/1553` tests en `32.46s`) | **Cumple** |
| **Análisis Estático ESLint (`npm run lint`)** | 0 errores, 0 advertencias | 0 errores, 0 advertencias | 0 errores, 0 advertencias (`0` `next/font/google`) | **Cumple** |
| **Verificación de Tipos (`npx tsc --noEmit`)** | 0 errores tras `next typegen` | 0 errores (spec desfasado) | 0 errores (tipado estricto OpenAPI sin `as unknown as`) | **Cumple** |
| **Compilación Productiva (`npm run build`)** | 47 / 47 rutas compiladas | 53 / 53 rutas compiladas | 53 / 53 rutas compiladas (`13.0s`) | **Cumple** |
| **Compatibilidad Git vs `origin/develop`** | No evaluada | 0 conflictos | 0 conflictos (`git merge-tree --write-tree`) | **Alineada** |

---

## 2. Registro Técnico de Defectos Detectados y Verificados en Re-Test

### 2.1. `BUG-H71-WEB-06` (Severidad: Alta — `CORREGIDO`) — Rechazo explícito ante error de red en `registrarFichaFibe` sin simulación ficticia
- **Estado:** `CORREGIDO`
- **Commit de solución:** `fix(asistencia-social): resolver hallazgos QA Re-Test HU-71 (BUG-H71-WEB-06 a 08)`
- **Archivos verificados:** `src/services/asistenciaSocialService.ts` (líneas 941–946) y `src/services/__tests__/asistenciaSocialService.test.ts` (líneas 670–682).
- **Resolución verificada:** Se suprimió por completo el bloque de respaldo en memoria (`eventosSocialesMemoria`) dentro del `catch` de red de `registrarFichaFibe()`. Ante un fallo `TypeError` de conectividad, el servicio lanza `AsistenciaSocialServiceError` con `statusCode: 0` y mensaje explícito (*"No fue posible conectar con el servidor para registrar la Ficha FIBE. Verifique su conexión e intente nuevamente."*), manteniendo el modal abierto para reintentar. Validado mediante prueba unitaria dedicada en `asistenciaSocialService.test.ts`.

---

### 2.2. `BUG-H71-WEB-07` (Severidad: Alta — `CORREGIDO`) — Sincronización de contrato OpenAPI, eliminación de `x-user-id` / `as unknown as` y validación cliente (`1..5000` y folio alfanumérico)
- **Estado:** `CORREGIDO`
- **Commit de solución:** `fix(asistencia-social): resolver hallazgos QA Re-Test HU-71 (BUG-H71-WEB-06 a 08)`
- **Archivos verificados:** `src/types/api-generated.d.ts` (líneas 7700–7715, 25332 y 25346), `src/services/asistenciaSocialService.ts` (líneas 835 y 860–875), `src/types/asistenciaSocial.ts` (líneas 406–435), `src/components/asistencia-social/RegistrarFichaFibeModal.tsx` (líneas 42–46 y 227–228) y `src/components/asistencia-social/__tests__/RegistrarFichaFibeModal.test.tsx` (líneas 207–274).
- **Resolución verificada:**
  1. En `src/types/api-generated.d.ts` se retiró `"x-user-id"` de `PATCH /api/eventos-atp/asistencia-social/{id}/fibe`, se eliminaron `"SIN_DANO"` y `"GRAVE_INHABITABLE"` de `RegistrarFichaFibeResponse.data.nivelDanoVivienda` y se tipó `RegistrarFichaFibeInput.personasAfectadas` como `number` opcional sin `null`. En `asistenciaSocialService.ts` se retiraron `params.header['x-user-id']`, `headers['x-user-id']` (`void userId;`) y todas las conversiones forzadas `as unknown as`, consumiendo directamente `data.data` tipado por `openapi-fetch`.
  2. En `src/types/asistenciaSocial.ts`, `FOLIO_FIBE_REGEX` exige al menos un carácter alfanumérico (`/^(?=.*[A-Za-z0-9])[A-Za-z0-9-]+$/`) y `personasAfectadas` valida enteros en rango `1..5000`. En `RegistrarFichaFibeModal.tsx`, los casos con `personasAfectadas` igual a `0` o nulo inicializan en `''` con atributos `min={1}` y `max={5000}`, omitiendo el campo cuando queda vacío. Validado con prueba unitaria dedicada en `RegistrarFichaFibeModal.test.tsx`.

---

### 2.3. `BUG-H71-WEB-08` (Severidad: Media — `CORREGIDO`) — Restricción de acciones FIBE en `AsistenciaSocialTabla` al profesional asignado o Administrador
- **Estado:** `CORREGIDO`
- **Commit de solución:** `fix(asistencia-social): resolver hallazgos QA Re-Test HU-71 (BUG-H71-WEB-06 a 08)`
- **Archivos verificados:** `src/components/asistencia-social/AsistenciaSocialClient.tsx` (líneas 47–53 y 183), `src/components/asistencia-social/AsistenciaSocialTabla.tsx` (líneas 30, 114 y 450), `src/components/asistencia-social/__tests__/AsistenciaSocialClient.test.tsx` (líneas 340–396) y `src/components/asistencia-social/__tests__/AsistenciaSocialTabla.test.tsx` (líneas 82–112).
- **Resolución verificada:** `AsistenciaSocialClient.tsx` deriva `esAdmin` tanto desde `AuthContext` (`rolCodigo === 'ADMIN' | 'ADMINISTRADOR'` / `rolNombre === 'Administrador'`) como desde `SimulatedSessionContext` y lo propaga hacia `AsistenciaSocialTabla.tsx`. La tabla habilita **Registrar Ficha FIBE** / **Editar Ficha FIBE** solo cuando `puedeGestionarFibe && (esAdmin || !usuarioId || evento.asistenteSocialId === usuarioId)`, ocultando las acciones sobre expedientes asignados a terceros para perfiles no administradores. Verificado en ambas suites de pruebas unitarias.

---

### 2.4. `BUG-H71-WEB-01` (Severidad: Alta — `CORREGIDO`) — Catálogo oficial "Nivel de daño en vivienda" alineado con CA-2 y mapeo preliminar
- **Estado:** `CORREGIDO`
- **Commit de solución:** `fix(asistencia-social): resolver observaciones de QA para HU-71 (BUG-H71-WEB-01 a 05)`
- **Archivos verificados:** `src/types/asistenciaSocial.ts` (líneas 38–71 y 432–436), `src/components/asistencia-social/RegistrarFichaFibeModal.tsx` (líneas 37–39 y 266–270), `src/components/asistencia-social/EventoAsistenciaSocialDetalleModal.tsx` (líneas 1116–1119), `src/services/asistenciaSocialService.ts` (línea 840), `src/types/api-generated.d.ts` (línea 25347), `docs/manuals/H71-registro-ficha-fibe.md` (líneas 41–46) y `src/components/asistencia-social/__tests__/RegistrarFichaFibeModal.test.tsx` (líneas 40–98).
- **Resolución verificada:** `NIVELES_DANO_VIVIENDA_FIBE` y `registrarFichaFibeSchema` implementan las cuatro categorías oficiales (`LEVE`, `MODERADO`, `MAYOR_NO_HABITABLE`, `DESTRUCCION_TOTAL`), con traducción automática de evaluaciones preliminares (`GRAVE_INHABITABLE` -> `MAYOR_NO_HABITABLE`) mediante `mapearNivelDanoPreliminarAFibe()`.

---

### 2.5. `BUG-H71-WEB-02` (Severidad: Alta — `CORREGIDO`) — Control RBAC estricto por permiso `asistencia_social:fibe:gestionar` y fallback de sesión
- **Estado:** `CORREGIDO`
- **Commit de solución:** `fix(asistencia-social): resolver observaciones de QA para HU-71 (BUG-H71-WEB-01 a 05)`
- **Archivos verificados:** `src/components/asistencia-social/AsistenciaSocialClient.tsx` (líneas 56–67), `src/context/SimulatedSessionContext.tsx` (líneas 110 y 149) y `src/components/asistencia-social/__tests__/AsistenciaSocialClient.test.tsx` (líneas 340–396).
- **Resolución verificada:** `puedeGestionarFibe` depende exclusivamente de `tienePermisoFibe` sin bypass por nombre o código de rol; `obtenerPermisosFallback()` declara `'asistencia_social:fibe:gestionar'` en `Administrador` y `Asistente Social`, y `AsistenciaSocialClient.test.tsx` valida la ocultación ante ausencia del permiso.

---

### 2.6. `BUG-H71-WEB-03` (Severidad: Alta — `CORREGIDO`) — Visualización del conteo oficial `personasAfectadas` FIBE en `EventoAsistenciaSocialDetalleModal`
- **Estado:** `CORREGIDO`
- **Commit de solución:** `fix(asistencia-social): resolver observaciones de QA para HU-71 (BUG-H71-WEB-01 a 05)`
- **Archivos verificados:** `src/components/asistencia-social/EventoAsistenciaSocialDetalleModal.tsx` (líneas 228–243 y 1100–1109) y `src/components/asistencia-social/__tests__/EventoAsistenciaSocialDetalleModal.test.tsx` (líneas 175–208).
- **Resolución verificada:** Cuando `tieneFichaFibe` es verdadero, `totalPersonasMostrado` prioriza `datos.personasAfectadas` sobre el desglose familiar preliminar y la sección `data-testid="ficha-fibe-oficial-detalle"` muestra **"Integrantes Evaluados (FIBE)"**.

---

### 2.7. `BUG-H71-WEB-04` (Severidad: Media — `CORREGIDO`) — Adopción de `<Chip />`, botones institucionales y tokens en componentes FIBE
- **Estado:** `CORREGIDO`
- **Commit de solución:** `fix(asistencia-social): resolver observaciones de QA para HU-71 (BUG-H71-WEB-01 a 05)`
- **Archivos verificados:** `src/lib/utils/chipVariants.ts` (líneas 109–128), `src/components/asistencia-social/RegistrarFichaFibeModal.tsx` (líneas 148–170), `src/components/asistencia-social/RegistrarFichaFibeModal.module.css`, `src/components/asistencia-social/AsistenciaSocialTabla.tsx` (líneas 451–466) y `src/components/asistencia-social/EventoAsistenciaSocialDetalleModal.tsx` (líneas 1051–1135).
- **Resolución verificada:** `RegistrarFichaFibeModal.tsx` usa `<Chip variant={obtenerVarianteChipEstadoSocial(evento.estado)} size="sm">` en Sentence Case, los botones FIBE utilizan `<Button variant="primary">` sin estilos inline `#4FAE9B`/`#FFFFFF` y la tarjeta `ficha-fibe-oficial-detalle` emplea tokens institucionales de `src/styles/tokens.css`.

---

### 2.8. `BUG-H71-WEB-05` (Severidad: Baja — `CORREGIDO`) — Limpieza simétrica de errores, mensaje de edición, cobertura de pruebas y capturas en manual
- **Estado:** `CORREGIDO`
- **Commits de solución:** `fix(asistencia-social): resolver observaciones de QA para HU-71 (BUG-H71-WEB-01 a 05)` y `docs(manuals): agregar capturas de usuario para HU-71 registro de ficha FIBE`
- **Archivos verificados:** `src/components/asistencia-social/RegistrarFichaFibeModal.tsx` (líneas 200, 233, 260 y 293), `src/components/asistencia-social/AsistenciaSocialTabla.tsx` (líneas 133–141), `src/components/asistencia-social/__tests__/RegistrarFichaFibeModal.test.tsx` (líneas 168–269), `docs/manuals/H71-registro-ficha-fibe.md` y `docs/manuals/assets/H71-registro-ficha-fibe/` (5 archivos PNG).
- **Resolución verificada:** Todos los campos limpian su error en `onChange`, el mensaje de confirmación distingue creación inicial y actualización, el modo edición cuenta con pruebas unitarias (`6/6`) y las 5 capturas PNG están alojadas en `docs/manuals/assets/H71-registro-ficha-fibe/`.

---

## 3. Matriz Consolidada de Casos de Prueba (13 Columnas)

| ID Caso | Título del Caso de Prueba | Tipo de Prueba | Nivel | Prioridad | Precondición | Datos de Prueba (Payload / Headers / Query) | Resultado Esperado | Resultado Obtenido | Estado | Fecha / Hora Ejecución | Fecha / Hora Re-Test | Solución / Commit |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **BUG-H71-WEB-06** | Rechazo explícito ante error de red en `registrarFichaFibe` sin simular persistencia ficticia en memoria | Integridad Operacional / Resiliencia | Unitario / Servicio | Alta | Caso en estado `ASIGNADO` y caída o error de conectividad hacia `sgrai-api` durante `PATCH`. | `apiClient.PATCH` rechaza con `new TypeError('Failed to fetch')` | El servicio debe rechazar con `AsistenciaSocialServiceError` (`statusCode: 0`) manteniendo el modal abierto y alertando fallo de conexión. | Eliminado el fallback de `eventosSocialesMemoria`; `registrarFichaFibe` lanza `AsistenciaSocialServiceError` (`statusCode: 0`), validado en `asistenciaSocialService.test.ts` (`16/16`). | CORREGIDO | 13/12/2026 19:48 | 13/12/2026 22:15 | fix(asistencia-social): resolver hallazgos QA Re-Test HU-71 (BUG-H71-WEB-06 a 08) |
| **BUG-H71-WEB-07** | Sincronización de contrato OpenAPI, retiro de `x-user-id` / `as unknown as` y validación cliente (`1..5000` y folio alfanumérico) | Contrato API / Validación | Servicio / Esquema / Modal | Alta | Revisión de `api-generated.d.ts`, `asistenciaSocialService.ts`, `registrarFichaFibeSchema` y `RegistrarFichaFibeModal.tsx`. | `personasAfectadas: 0`, `5001`, `folioFibe: "---"`, `evento.personasAfectadas = 0` | Sin `x-user-id` ni `as unknown as`, catálogo alineado en respuesta, input vacío cuando viene `0` y rechazo de `0`, `5001` y `"---"`. | Contrato OpenAPI actualizado, `apiClient.PATCH` sin `x-user-id` ni cast forzado, rango `1..5000` y `FOLIO_FIBE_REGEX` estrictos validados en `RegistrarFichaFibeModal.test.tsx` (`6/6`). | CORREGIDO | 13/12/2026 19:48 | 13/12/2026 22:15 | fix(asistencia-social): resolver hallazgos QA Re-Test HU-71 (BUG-H71-WEB-06 a 08) |
| **BUG-H71-WEB-08** | Restricción de acciones FIBE en `AsistenciaSocialTabla` al profesional asignado o perfil `Administrador` | Seguridad / RBAC / UX | Componente | Media | Sesión `Asistente Social` (`esAdmin: false`) con permiso `asistencia_social:fibe:gestionar` ante caso asignado a otro profesional. | `evento.asistenteSocialId: 'otro-asoc'`, `usuarioId: 'asoc-1'`, `esAdmin: false` vs `esAdmin: true` | La tabla debe ocultar `'Registrar Ficha FIBE'` y `'Editar Ficha FIBE'` en casos ajenos y habilitarlas solo al asignado o a `Administrador`. | `AsistenciaSocialClient` propaga `esAdmin` y `AsistenciaSocialTabla` restringe botones al propietario o administrador (`AsistenciaSocialTabla.test.tsx` `3/3` y `AsistenciaSocialClient.test.tsx` `10/10`). | CORREGIDO | 13/12/2026 19:48 | 13/12/2026 22:15 | fix(asistencia-social): resolver hallazgos QA Re-Test HU-71 (BUG-H71-WEB-06 a 08) |
| **BUG-H71-WEB-01** | Desfase de catálogo en "Nivel de daño en vivienda" respecto a CA-2 (soporte de `Mayor no habitable` y `Destrucción total`) | Funcional / Contrato | Formulario / Esquema | Alta | Inspección de `NIVELES_DANO_VIVIENDA_FIBE`, `registrarFichaFibeSchema` y mapeo preliminar. | Valores: `LEVE`, `MODERADO`, `MAYOR_NO_HABITABLE`, `DESTRUCCION_TOTAL`; preliminar `GRAVE_INHABITABLE` | Selector y esquema deben ofrecer las 4 categorías FIBE de CA-2 y mapear valores preliminares previos al abrir el modal. | Catálogo, esquema Zod, modal, detalle y manual implementan los 4 valores oficiales y `mapearNivelDanoPreliminarAFibe()` (`6/6` tests en `RegistrarFichaFibeModal.test.tsx`). | CORREGIDO | 09/12/2026 20:42 | 13/12/2026 22:15 | fix(asistencia-social): resolver observaciones de QA para HU-71 (BUG-H71-WEB-01 a 05) |
| **BUG-H71-WEB-02** | Control estricto RBAC por permiso `asistencia_social:fibe:gestionar` en `AsistenciaSocialClient` y declaración en fallback de sesión | Seguridad / RBAC | Componente / Contexto | Alta | Usuario `Asistente Social` o `Administrador` sin permiso `asistencia_social:fibe:gestionar` en `AsistenciaSocialClient.tsx`. | `mockRol = 'Asistente Social'`, `hasPermission` sin `'asistencia_social:fibe:gestionar'` vs con permiso | La consola debe ocultar acciones FIBE cuando falte `asistencia_social:fibe:gestionar` y declararlo en `obtenerPermisosFallback`. | Eliminado bypass por rol en `puedeGestionarFibe`, agregado permiso al fallback de `Administrador` y `Asistente Social`, y validado en `AsistenciaSocialClient.test.tsx` (`10/10`). | CORREGIDO | 09/12/2026 20:42 | 13/12/2026 22:15 | fix(asistencia-social): resolver observaciones de QA para HU-71 (BUG-H71-WEB-01 a 05) |
| **BUG-H71-WEB-03** | Visualización prioritaria de `personasAfectadas` oficial FIBE en `EventoAsistenciaSocialDetalleModal` sobre desglose preliminar | Funcional / Integridad | Componente / Modal | Alta | Caso con `detallesEvaluacion.familias` (`nucleoFamiliarTotal: 4`) actualizado vía FIBE a `personasAfectadas: 6`. | Props `datos={{ estado: 'EN_EVALUACION_FIBE', folioFibe: 'FIBE-2026-0001', personasAfectadas: 6, detallesEvaluacion: { nucleoFamiliarTotal: 4 } }}` | El modal de detalle debe mostrar `6` tanto en el indicador principal como en la sección FIBE. | `tieneFichaFibe` prioriza `datos.personasAfectadas` (`6`) y `ficha-fibe-oficial-detalle` muestra `'Integrantes Evaluados (FIBE)'` (`8/8` tests). | CORREGIDO | 09/12/2026 20:42 | 13/12/2026 22:15 | fix(asistencia-social): resolver observaciones de QA para HU-71 (BUG-H71-WEB-01 a 05) |
| **BUG-H71-WEB-04** | Cumplimiento de guía visual (`GEMINI.md` §3) con `<Chip />`, botones institucionales y tokens CSS en componentes FIBE | Estándar UI / Accesibilidad | Componente / CSS | Media | Revisión de `RegistrarFichaFibeModal.tsx`, `AsistenciaSocialTabla.tsx`, `EventoAsistenciaSocialDetalleModal.tsx` y `chipVariants.ts`. | `<Chip variant={obtenerVarianteChipEstadoSocial(evento.estado)} size="sm">`, `<Button variant="primary">`, bloque `ficha-fibe-oficial-detalle` | Uso de `<Chip />` en Sentence Case, botones sin override `#4FAE9B`/`#FFFFFF` y tarjeta FIBE con tokens `--color-info-bg` y `--color-primary-teal*`. | `<Chip />` integrado con `formatearEstado()`, botones usan `variant="primary"` limpio y tarjeta FIBE migrada a tokens institucionales. | CORREGIDO | 09/12/2026 20:42 | 13/12/2026 22:15 | fix(asistencia-social): resolver observaciones de QA para HU-71 (BUG-H71-WEB-01 a 05) |
| **BUG-H71-WEB-05** | Limpieza simétrica de errores de campo, mensaje diferenciado en edición, tests de edición y capturas en manual | Usabilidad / Calidad / Docs | Componente / Test / Docs | Baja | Error `400` en campos tras submit, edición en `EN_EVALUACION_FIBE` y directorio de capturas del manual. | `fieldErrors` tras `400`; edición con `observacionesSociales: null`; `docs/manuals/assets/H71-registro-ficha-fibe/` | Limpiar cada error al modificar su control, distinguir mensaje de actualización, cubrir edición en Vitest y agregar 5 PNGs. | `limpiarErrorCampo` conectado a los 4 campos, banner distingue creación vs edición, pruebas de edición aprobadas y 5 PNGs verificados en disco. | CORREGIDO | 09/12/2026 20:42 | 13/12/2026 22:15 | docs(manuals): agregar capturas de usuario para HU-71 registro de ficha FIBE |
| **CP-H71-WEB-01** | Filtro inicial en "Todos los estados" en bandeja `/gestion/asistente-social` permitiendo visualizar casos `ASIGNADO` y `EN_EVALUACION_FIBE` | Funcional / UX | Componente | Alta | Acceso a `/gestion/asistente-social` sin parámetro `?estado=` en URL. | Query inicial `estado: undefined` en `AsistenciaSocialClient.tsx` | El selector "Estado del Caso" inicia en `"Todos los estados"` (`''`) y consulta la API sin restringir a `PENDIENTE`. | Selector inicializado en `""` y `obtenerEventosAsistenciaSocial` invocado con `estado: undefined` (`10/10` tests). | APROBADO | 09/12/2026 20:42 | 13/12/2026 22:15 | feat(asistencia-social): establecer Todos los estados como filtro por defecto en bandeja social |
| **CP-H71-WEB-02** | Despliegue de acción `'Registrar Ficha FIBE'` en estado `ASIGNADO` y `'Editar Ficha FIBE'` en `EN_EVALUACION_FIBE` (CA-1) | Funcional / UI | Componente | Crítica | Consola `/gestion/asistente-social` con casos en estados `ASIGNADO` y `EN_EVALUACION_FIBE` y `puedeGestionarFibe={true}`. | Lista de 5 eventos en todos los estados (`PENDIENTE`, `ASIGNADO`, `EN_EVALUACION_FIBE`, `FINALIZADO`, `DESCARTADO`) | Botón `'Registrar Ficha FIBE'` visible en `ASIGNADO` y `'Editar Ficha FIBE'` visible en `EN_EVALUACION_FIBE`. | Se renderizan exactamente 1 botón `'Registrar Ficha FIBE'` y 1 botón `'Editar Ficha FIBE'` en las filas correspondientes. | APROBADO | 09/12/2026 20:42 | 13/12/2026 22:15 | feat(asistencia-social): implementar registro y edicion de ficha FIBE (HU-71) |
| **CP-H71-WEB-03** | Ocultamiento de acciones FIBE en casos en estado `PENDIENTE`, `FINALIZADO` o `DESCARTADO` | Regla de Negocio | Componente | Alta | Tabla renderizada con casos en estados `PENDIENTE`, `FINALIZADO` y `DESCARTADO`. | `eventos` con estados `PENDIENTE`, `FINALIZADO`, `DESCARTADO` y `puedeGestionarFibe={true}` | Ninguna fila en `PENDIENTE`, `FINALIZADO` o `DESCARTADO` debe renderizar botones FIBE. | Las acciones FIBE permanecen ocultas en estados no elegibles; solo aparece `'Ver Detalle'` (y `'Asignar Asistente'` en `PENDIENTE`). | APROBADO | 09/12/2026 20:42 | 13/12/2026 22:15 | feat(asistencia-social): implementar registro y edicion de ficha FIBE (HU-71) |
| **CP-H71-WEB-04** | Ocultamiento de acciones FIBE en `AsistenciaSocialTabla` cuando `puedeGestionarFibe` es `false` | Seguridad / RBAC | Componente | Crítica | Tabla con eventos `ASIGNADO` y `EN_EVALUACION_FIBE` con usuario sin facultad de gestión FIBE. | Prop `puedeGestionarFibe={false}` en `AsistenciaSocialTabla` | No deben existir botones `'Registrar Ficha FIBE'` ni `'Editar Ficha FIBE'` en el DOM. | `queryByRole` retorna `null` para ambas acciones FIBE manteniendo visibilidad exclusiva de consulta. | APROBADO | 09/12/2026 20:42 | 13/12/2026 22:15 | feat(asistencia-social): implementar registro y edicion de ficha FIBE (HU-71) |
| **CP-H71-WEB-05** | Precarga automática de `personasAfectadas` y nivel de daño preliminar en `RegistrarFichaFibeModal` | Funcional / UX | Componente | Alta | Caso `ASIGNADO` con `personasAfectadas: 4` y `detallesEvaluacion.nivelCompromisoVivienda: 'GRAVE_INHABITABLE'`. | Apertura de `RegistrarFichaFibeModal` con `mockEventoAsignado` | Input de integrantes precargado en `'4'` y selector mapeado al catálogo oficial FIBE `'MAYOR_NO_HABITABLE'`. | Campos precargados fielmente con `'4'` y `'MAYOR_NO_HABITABLE'` sin sobreescribir el folio vacío. | APROBADO | 09/12/2026 20:42 | 13/12/2026 22:15 | fix(asistencia-social): resolver observaciones de QA para HU-71 (BUG-H71-WEB-01 a 05) |
| **CP-H71-WEB-06** | Validación obligatoria de `folioFibe`, formato alfanumérico sin espacios y normalización a mayúsculas (CA-2) | Validación / Negocio | Esquema / Modal | Crítica | Modal `RegistrarFichaFibeModal` abierto en caso `ASIGNADO`. | `folioFibe: ''`, `'---'`, `'FIBE 2026/01'` y `'fibe-2026-0001'` | Rechaza vacío, solo guiones y espacios/símbolos bloqueando envío; normaliza `'fibe-2026-0001'` a `'FIBE-2026-0001'`. | Muestra mensajes de error inline bajo el campo folio, evita llamada al servicio y transforma minúsculas a `'FIBE-2026-0001'`. | APROBADO | 09/12/2026 20:42 | 13/12/2026 22:15 | fix(asistencia-social): resolver hallazgos QA Re-Test HU-71 (BUG-H71-WEB-06 a 08) |
| **CP-H71-WEB-07** | Validación de límites en `registrarFichaFibeSchema` (`personasAfectadas` `1..5000`, `folioFibe` `<= 50` y `observacionesSociales` `<= 2000`) | Validación / Límites | Esquema Zod | Media | Evaluación de `registrarFichaFibeSchema` en `src/types/asistenciaSocial.ts` (líneas 415–443). | `personasAfectadas: 0`, `-1`, `2.5`, `5001`, `observacionesSociales` > 2000 chars, `folioFibe` > 50 chars | Zod debe rechazar `0`, negativos, decimales, `> 5000`, observaciones > 2000 y folio > 50 caracteres. | Esquema Zod aplica `.int().min(1).max(5000)`, `.max(50)` y `.max(2000)` alineado al backend. | APROBADO | 09/12/2026 20:42 | 13/12/2026 22:15 | fix(asistencia-social): resolver hallazgos QA Re-Test HU-71 (BUG-H71-WEB-06 a 08) |
| **CP-H71-WEB-08** | Consumo tipado de `PATCH /api/eventos-atp/asistencia-social/{id}/fibe` sin headers residuales y transición a `EN_EVALUACION_FIBE` (CA-3) | Integración / DAL | Servicio HTTP | Crítica | Caso en estado `ASIGNADO` con payload válido de Ficha FIBE. | `registrarFichaFibe('70000000-0000-4000-8000-000000000050', { folioFibe: ' fibe-2026-0001 ', personasAfectadas: 4, nivelDanoVivienda: 'MODERADO', observacionesSociales: 'Requiere reposición de enseres.' }, 'asoc-1')` | Envía `PATCH` con `folioFibe: 'FIBE-2026-0001'` sin `x-user-id` ni `as unknown as` y retorna evento `EN_EVALUACION_FIBE`. | `apiClient.PATCH` invocado limpiamente con tipado OpenAPI; retorna evento actualizado en estado `EN_EVALUACION_FIBE` (`16/16` tests). | APROBADO | 09/12/2026 20:42 | 13/12/2026 22:15 | fix(asistencia-social): resolver hallazgos QA Re-Test HU-71 (BUG-H71-WEB-06 a 08) |
| **CP-H71-WEB-09** | Visualización de folio oficial `FIBE: ...` en tabla y actualización reactiva inmediata tras guardar (CA-3) | Reactividad / UI | Componente | Alta | Caso con `folioFibe: 'FIBE-2026-0003'` en estado `EN_EVALUACION_FIBE`. | Evento `estado: 'EN_EVALUACION_FIBE'`, `folioFibe: 'FIBE-2026-0003'` | La columna Estado despliega `'FIBE: FIBE-2026-0003'` y `onRegistrada` propaga actualización local sin recargar. | Etiqueta `'FIBE: FIBE-2026-0003'` visible en celda de estado con `--color-primary-teal-dark` y callbacks ejecutados. | APROBADO | 09/12/2026 20:42 | 13/12/2026 22:15 | fix(asistencia-social): resolver observaciones de QA para HU-71 (BUG-H71-WEB-01 a 05) |
| **CP-H71-WEB-10** | Manejo de conflicto `409 Conflict` por `folio_fibe` duplicado con despliegue de error junto al campo (CA-4) | Negocio / Concurrencia | Servicio / Modal | Crítica | Folio `FIBE-2026-0001` ya existente en otro expediente activo. | Respuesta HTTP `409` `{ message: 'El folio FIBE-2026-0001 ya está registrado en otro expediente.' }` | Servicio lanza `AsistenciaSocialServiceError` con `statusCode: 409` y `fieldErrors.folioFibe`; modal marca `aria-invalid="true"`. | Error capturado con `fieldErrors.folioFibe` y renderizado inline junto al input con `aria-invalid="true"`. | APROBADO | 09/12/2026 20:42 | 13/12/2026 22:15 | feat(asistencia-social): implementar registro y edicion de ficha FIBE (HU-71) |
| **CP-H71-WEB-11** | Manejo de errores `403 Forbidden` (sin permiso o caso ajeno) y `404 Not Found` (caso inexistente) en `registrarFichaFibe` (CA-5) | Seguridad / Robustez | Servicio HTTP | Alta | Invocación a `registrarFichaFibe` cuando backend retorna `403` o `404`. | Respuestas HTTP `403` y `404` sobre `PATCH /api/eventos-atp/asistencia-social/{id}/fibe` | Servicio propaga `AsistenciaSocialServiceError` tipado con `statusCode: 403` o `404` y mensaje descriptivo sin mutar memoria. | Rechaza con `AsistenciaSocialServiceError` conservando `statusCode` exacto (`403` / `404`). | APROBADO | 09/12/2026 20:42 | 13/12/2026 22:15 | feat(asistencia-social): implementar registro y edicion de ficha FIBE (HU-71) |
| **CP-H71-WEB-12** | Sincronización reactiva en tiempo real vía WebSocket `asistencia_social:actualizada` preservando `detallesEvaluacion` | Tiempo Real / WebSocket | Hook | Alta | Bandeja abierta suscrita a salas `asistente_social`, `encargado`, `sala:encargados` y `centro_mando`. | Emisión socket `asistencia_social:actualizada` con estado `EN_EVALUACION_FIBE` y campos FIBE | `useEventosAsistenciaSocial` actualiza el evento en memoria manteniendo `detallesEvaluacion` previos si el payload los omite. | Hook actualiza estado y campos FIBE preservando `detallesEvaluacion` existentes (`10/10` tests en `useEventosAsistenciaSocial.test.ts`). | APROBADO | 09/12/2026 20:42 | 13/12/2026 22:15 | feat(asistencia-social): implementar registro y edicion de ficha FIBE (HU-71) |
| **CP-H71-WEB-13** | Alineación de contrato OpenAPI en `src/types/api-generated.d.ts` para endpoint FIBE | Contrato / API | Estático | Alta | Inspección de `src/types/api-generated.d.ts` frente al contrato vigente de `sgrai-api`. | Líneas `7687–7757` y `25284–25350` en `src/types/api-generated.d.ts` | Operación `patch` sin `x-user-id`, respuestas `200/400/401/403/404/409`, input `personasAfectadas?: number` y enum FIBE en request y response. | Contrato tipado completamente alineado en `api-generated.d.ts` sin headers heredados ni aserciones `as unknown as` en el servicio. | APROBADO | 09/12/2026 20:42 | 13/12/2026 22:15 | fix(asistencia-social): resolver hallazgos QA Re-Test HU-71 (BUG-H71-WEB-06 a 08) |
| **CP-H71-WEB-14** | Verificación de análisis estático ESLint en todo el repositorio (`npm run lint`) y prohibición de `next/font/google` | Calidad de Código / CI | Estático | Alta | Ejecución de ESLint 9 sobre el árbol actualizado de `sgrai-web`. | `npm run lint` y `grep -rn "next/font/google" src` | 0 errores, 0 advertencias de ESLint y ausencia total de `next/font/google`. | Exit code `0` en `npm run lint` (0 errores, 0 warnings) y respuesta `OK: sin Google Fonts`. | APROBADO | 09/12/2026 20:42 | 13/12/2026 22:15 | fix(asistencia-social): resolver hallazgos QA Re-Test HU-71 (BUG-H71-WEB-06 a 08) |
| **CP-H71-WEB-15** | Compilación estricta de tipos TypeScript (`npx tsc --noEmit`) y build de producción (`npm run build`) | Integridad / Build | Estático / Build | Crítica | Regeneración de tipos Next.js (`npx next typegen`) sobre rama integrada con `develop`. | `rm -rf .next && npx next typegen && npx tsc --noEmit && npm run build` | `tsc` termina con 0 errores y `next build --webpack` compila todas las rutas del App Router. | `tsc --noEmit` retorna exit code `0` y `npm run build` compila exitosamente las `53` rutas estáticas (`53/53`). | APROBADO | 09/12/2026 20:42 | 13/12/2026 22:15 | fix(asistencia-social): resolver hallazgos QA Re-Test HU-71 (BUG-H71-WEB-06 a 08) |
| **CP-H71-WEB-16** | Ejecución completa de batería de pruebas automatizadas de regresión (`npm test`) | Regresión / Suite Global | Unitario / Integración | Crítica | Entorno Vitest v3.2.7 tras correcciones de HU-71 y merge final con `origin/develop`. | `npm test` (`195` archivos de prueba) | 100% de archivos y casos de prueba del repositorio aprobados sin regresiones ni timeouts. | `195 passed (195)` archivos y `1553 passed (1553)` pruebas aprobadas en `32.46s`. | APROBADO | 09/12/2026 20:42 | 13/12/2026 22:15 | fix(asistencia-social): resolver hallazgos QA Re-Test HU-71 (BUG-H71-WEB-06 a 08) |
| **CP-H71-WEB-17** | Integración limpia sin conflictos con `origin/develop` y batería completa Asistencia Social (`6` suites, `53/53`) + Backend (`21/21`) | Integración / Regresión | Git / Módulo | Alta | Rama `feature/H71-registro-ficha-fibe` integrada con `origin/develop` y ejecución paralela de `../api`. | `git merge-tree --write-tree HEAD origin/develop` y suites completas Asistencia Social + `../api` | 0 conflictos de merge con `origin/develop`, `53/53` pruebas aprobadas en `sgrai-web` y `21/21` en `../api`. | `git merge-tree` retorna árbol limpio (`0` conflictos), `53/53` tests aprobados en `3.01s` y `21/21` en `../api` (`1.31s`). | APROBADO | 13/12/2026 19:48 | 13/12/2026 22:15 | fix(asistencia-social): resolver hallazgos QA Re-Test HU-71 (BUG-H71-WEB-06 a 08) |

---

## 4. Bloque TSV

````tsv
ID Caso	Título del Caso de Prueba	Tipo de Prueba	Nivel	Prioridad	Precondición	Datos de Prueba (Payload / Headers / Query)	Resultado Esperado	Resultado Obtenido	Estado	Fecha / Hora Ejecución	Fecha / Hora Re-Test	Solución / Commit
BUG-H71-WEB-06	Rechazo explícito ante error de red en registrarFichaFibe sin simular persistencia ficticia en memoria	Integridad Operacional / Resiliencia	Unitario / Servicio	Alta	Caso en estado ASIGNADO y caída o error de conectividad hacia sgrai-api durante PATCH.	apiClient.PATCH rechaza con new TypeError('Failed to fetch')	El servicio debe rechazar con AsistenciaSocialServiceError (statusCode: 0) manteniendo el modal abierto y alertando fallo de conexión.	Eliminado el fallback de eventosSocialesMemoria; registrarFichaFibe lanza AsistenciaSocialServiceError (statusCode: 0), validado en asistenciaSocialService.test.ts (16/16).	CORREGIDO	13/12/2026 19:48	13/12/2026 22:15	fix(asistencia-social): resolver hallazgos QA Re-Test HU-71 (BUG-H71-WEB-06 a 08)
BUG-H71-WEB-07	Sincronización de contrato OpenAPI, retiro de x-user-id / as unknown as y validación cliente (1..5000 y folio alfanumérico)	Contrato API / Validación	Servicio / Esquema / Modal	Alta	Revisión de api-generated.d.ts, asistenciaSocialService.ts, registrarFichaFibeSchema y RegistrarFichaFibeModal.tsx.	personasAfectadas: 0, 5001, folioFibe: "---", evento.personasAfectadas = 0	Sin x-user-id ni as unknown as, catálogo alineado en respuesta, input vacío cuando viene 0 y rechazo de 0, 5001 y "---".	Contrato OpenAPI actualizado, apiClient.PATCH sin x-user-id ni cast forzado, rango 1..5000 y FOLIO_FIBE_REGEX estrictos validados en RegistrarFichaFibeModal.test.tsx (6/6).	CORREGIDO	13/12/2026 19:48	13/12/2026 22:15	fix(asistencia-social): resolver hallazgos QA Re-Test HU-71 (BUG-H71-WEB-06 a 08)
BUG-H71-WEB-08	Restricción de acciones FIBE en AsistenciaSocialTabla al profesional asignado o perfil Administrador	Seguridad / RBAC / UX	Componente	Media	Sesión Asistente Social (esAdmin: false) con permiso asistencia_social:fibe:gestionar ante caso asignado a otro profesional.	evento.asistenteSocialId: 'otro-asoc', usuarioId: 'asoc-1', esAdmin: false vs esAdmin: true	La tabla debe ocultar 'Registrar Ficha FIBE' y 'Editar Ficha FIBE' en casos ajenos y habilitarlas solo al asignado o a Administrador.	AsistenciaSocialClient propaga esAdmin y AsistenciaSocialTabla restringe botones al propietario o administrador (AsistenciaSocialTabla.test.tsx 3/3 y AsistenciaSocialClient.test.tsx 10/10).	CORREGIDO	13/12/2026 19:48	13/12/2026 22:15	fix(asistencia-social): resolver hallazgos QA Re-Test HU-71 (BUG-H71-WEB-06 a 08)
BUG-H71-WEB-01	Desfase de catálogo en "Nivel de daño en vivienda" respecto a CA-2 (soporte de Mayor no habitable y Destrucción total)	Funcional / Contrato	Formulario / Esquema	Alta	Inspección de NIVELES_DANO_VIVIENDA_FIBE, registrarFichaFibeSchema y mapeo preliminar.	Valores: LEVE, MODERADO, MAYOR_NO_HABITABLE, DESTRUCCION_TOTAL; preliminar GRAVE_INHABITABLE	Selector y esquema deben ofrecer las 4 categorías FIBE de CA-2 y mapear valores preliminares previos al abrir el modal.	Catálogo, esquema Zod, modal, detalle y manual implementan los 4 valores oficiales y mapearNivelDanoPreliminarAFibe() (6/6 tests en RegistrarFichaFibeModal.test.tsx).	CORREGIDO	09/12/2026 20:42	13/12/2026 22:15	fix(asistencia-social): resolver observaciones de QA para HU-71 (BUG-H71-WEB-01 a 05)
BUG-H71-WEB-02	Control estricto RBAC por permiso asistencia_social:fibe:gestionar en AsistenciaSocialClient y declaración en fallback de sesión	Seguridad / RBAC	Componente / Contexto	Alta	Usuario Asistente Social o Administrador sin permiso asistencia_social:fibe:gestionar en AsistenciaSocialClient.tsx.	mockRol = 'Asistente Social', hasPermission sin 'asistencia_social:fibe:gestionar' vs con permiso	La consola debe ocultar acciones FIBE cuando falte asistencia_social:fibe:gestionar y declararlo en obtenerPermisosFallback.	Eliminado bypass por rol en puedeGestionarFibe, agregado permiso al fallback de Administrador y Asistente Social, y validado en AsistenciaSocialClient.test.tsx (10/10).	CORREGIDO	09/12/2026 20:42	13/12/2026 22:15	fix(asistencia-social): resolver observaciones de QA para HU-71 (BUG-H71-WEB-01 a 05)
BUG-H71-WEB-03	Visualización prioritaria de personasAfectadas oficial FIBE en EventoAsistenciaSocialDetalleModal sobre desglose preliminar	Funcional / Integridad	Componente / Modal	Alta	Caso con detallesEvaluacion.familias (nucleoFamiliarTotal: 4) actualizado vía FIBE a personasAfectadas: 6.	Props datos={{ estado: 'EN_EVALUACION_FIBE', folioFibe: 'FIBE-2026-0001', personasAfectadas: 6, detallesEvaluacion: { nucleoFamiliarTotal: 4 } }}	El modal de detalle debe mostrar 6 tanto en el indicador principal como en la sección FIBE.	tieneFichaFibe prioriza datos.personasAfectadas (6) y ficha-fibe-oficial-detalle muestra 'Integrantes Evaluados (FIBE)' (8/8 tests).	CORREGIDO	09/12/2026 20:42	13/12/2026 22:15	fix(asistencia-social): resolver observaciones de QA para HU-71 (BUG-H71-WEB-01 a 05)
BUG-H71-WEB-04	Cumplimiento de guía visual (GEMINI.md §3) con <Chip />, botones institucionales y tokens CSS en componentes FIBE	Estándar UI / Accesibilidad	Componente / CSS	Media	Revisión de RegistrarFichaFibeModal.tsx, AsistenciaSocialTabla.tsx, EventoAsistenciaSocialDetalleModal.tsx y chipVariants.ts.	<Chip variant={obtenerVarianteChipEstadoSocial(evento.estado)} size="sm">, <Button variant="primary">, bloque ficha-fibe-oficial-detalle	Uso de <Chip /> en Sentence Case, botones sin override #4FAE9B/#FFFFFF y tarjeta FIBE con tokens --color-info-bg y --color-primary-teal*.	<Chip /> integrado con formatearEstado(), botones usan variant="primary" limpio y tarjeta FIBE migrada a tokens institucionales.	CORREGIDO	09/12/2026 20:42	13/12/2026 22:15	fix(asistencia-social): resolver observaciones de QA para HU-71 (BUG-H71-WEB-01 a 05)
BUG-H71-WEB-05	Limpieza simétrica de errores de campo, mensaje diferenciado en edición, tests de edición y capturas en manual	Usabilidad / Calidad / Docs	Componente / Test / Docs	Baja	Error 400 en campos tras submit, edición en EN_EVALUACION_FIBE y directorio de capturas del manual.	fieldErrors tras 400; edición con observacionesSociales: null; docs/manuals/assets/H71-registro-ficha-fibe/	Limpiar cada error al modificar su control, distinguir mensaje de actualización, cubrir edición en Vitest y agregar 5 PNGs.	limpiarErrorCampo conectado a los 4 campos, banner distingue creación vs edición, pruebas de edición aprobadas y 5 PNGs verificados en disco.	CORREGIDO	09/12/2026 20:42	13/12/2026 22:15	docs(manuals): agregar capturas de usuario para HU-71 registro de ficha FIBE
CP-H71-WEB-01	Filtro inicial en "Todos los estados" en bandeja /gestion/asistente-social permitiendo visualizar casos ASIGNADO y EN_EVALUACION_FIBE	Funcional / UX	Componente	Alta	Acceso a /gestion/asistente-social sin parámetro ?estado= en URL.	Query inicial estado: undefined en AsistenciaSocialClient.tsx	El selector "Estado del Caso" inicia en "Todos los estados" ('') y consulta la API sin restringir a PENDIENTE.	Selector inicializado en "" y obtenerEventosAsistenciaSocial invocado con estado: undefined (10/10 tests).	APROBADO	09/12/2026 20:42	13/12/2026 22:15	feat(asistencia-social): establecer Todos los estados como filtro por defecto en bandeja social
CP-H71-WEB-02	Despliegue de acción 'Registrar Ficha FIBE' en estado ASIGNADO y 'Editar Ficha FIBE' en EN_EVALUACION_FIBE (CA-1)	Funcional / UI	Componente	Crítica	Consola /gestion/asistente-social con casos en estados ASIGNADO y EN_EVALUACION_FIBE y puedeGestionarFibe={true}.	Lista de 5 eventos en todos los estados (PENDIENTE, ASIGNADO, EN_EVALUACION_FIBE, FINALIZADO, DESCARTADO)	Botón 'Registrar Ficha FIBE' visible en ASIGNADO y 'Editar Ficha FIBE' visible en EN_EVALUACION_FIBE.	Se renderizan exactamente 1 botón 'Registrar Ficha FIBE' y 1 botón 'Editar Ficha FIBE' en las filas correspondientes.	APROBADO	09/12/2026 20:42	13/12/2026 22:15	feat(asistencia-social): implementar registro y edicion de ficha FIBE (HU-71)
CP-H71-WEB-03	Ocultamiento de acciones FIBE en casos en estado PENDIENTE, FINALIZADO o DESCARTADO	Regla de Negocio	Componente	Alta	Tabla renderizada con casos en estados PENDIENTE, FINALIZADO y DESCARTADO.	eventos con estados PENDIENTE, FINALIZADO, DESCARTADO y puedeGestionarFibe={true}	Ninguna fila en PENDIENTE, FINALIZADO o DESCARTADO debe renderizar botones FIBE.	Las acciones FIBE permanecen ocultas en estados no elegibles; solo aparece 'Ver Detalle' (y 'Asignar Asistente' en PENDIENTE).	APROBADO	09/12/2026 20:42	13/12/2026 22:15	feat(asistencia-social): implementar registro y edicion de ficha FIBE (HU-71)
CP-H71-WEB-04	Ocultamiento de acciones FIBE en AsistenciaSocialTabla cuando puedeGestionarFibe es false	Seguridad / RBAC	Componente	Crítica	Tabla con eventos ASIGNADO y EN_EVALUACION_FIBE con usuario sin facultad de gestión FIBE.	Prop puedeGestionarFibe={false} en AsistenciaSocialTabla	No deben existir botones 'Registrar Ficha FIBE' ni 'Editar Ficha FIBE' en el DOM.	queryByRole retorna null para ambas acciones FIBE manteniendo visibilidad exclusiva de consulta.	APROBADO	09/12/2026 20:42	13/12/2026 22:15	feat(asistencia-social): implementar registro y edicion de ficha FIBE (HU-71)
CP-H71-WEB-05	Precarga automática de personasAfectadas y nivel de daño preliminar en RegistrarFichaFibeModal	Funcional / UX	Componente	Alta	Caso ASIGNADO con personasAfectadas: 4 y detallesEvaluacion.nivelCompromisoVivienda: 'GRAVE_INHABITABLE'.	Apertura de RegistrarFichaFibeModal con mockEventoAsignado	Input de integrantes precargado en '4' y selector mapeado al catálogo oficial FIBE 'MAYOR_NO_HABITABLE'.	Campos precargados fielmente con '4' y 'MAYOR_NO_HABITABLE' sin sobreescribir el folio vacío.	APROBADO	09/12/2026 20:42	13/12/2026 22:15	fix(asistencia-social): resolver observaciones de QA para HU-71 (BUG-H71-WEB-01 a 05)
CP-H71-WEB-06	Validación obligatoria de folioFibe, formato alfanumérico sin espacios y normalización a mayúsculas (CA-2)	Validación / Negocio	Esquema / Modal	Crítica	Modal RegistrarFichaFibeModal abierto en caso ASIGNADO.	folioFibe: '', '---', 'FIBE 2026/01' y 'fibe-2026-0001'	Rechaza vacío, solo guiones y espacios/símbolos bloqueando envío; normaliza 'fibe-2026-0001' a 'FIBE-2026-0001'.	Muestra mensajes de error inline bajo el campo folio, evita llamada al servicio y transforma minúsculas a 'FIBE-2026-0001'.	APROBADO	09/12/2026 20:42	13/12/2026 22:15	fix(asistencia-social): resolver hallazgos QA Re-Test HU-71 (BUG-H71-WEB-06 a 08)
CP-H71-WEB-07	Validación de límites en registrarFichaFibeSchema (personasAfectadas 1..5000, folioFibe <= 50 y observacionesSociales <= 2000)	Validación / Límites	Esquema Zod	Media	Evaluación de registrarFichaFibeSchema en src/types/asistenciaSocial.ts (líneas 415-443).	personasAfectadas: 0, -1, 2.5, 5001, observacionesSociales > 2000 chars, folioFibe > 50 chars	Zod debe rechazar 0, negativos, decimales, > 5000, observaciones > 2000 y folio > 50 caracteres.	Esquema Zod aplica .int().min(1).max(5000), .max(50) y .max(2000) alineado al backend.	APROBADO	09/12/2026 20:42	13/12/2026 22:15	fix(asistencia-social): resolver hallazgos QA Re-Test HU-71 (BUG-H71-WEB-06 a 08)
CP-H71-WEB-08	Consumo tipado de PATCH /api/eventos-atp/asistencia-social/{id}/fibe sin headers residuales y transición a EN_EVALUACION_FIBE (CA-3)	Integración / DAL	Servicio HTTP	Crítica	Caso en estado ASIGNADO con payload válido de Ficha FIBE.	registrarFichaFibe('70000000-0000-4000-8000-000000000050', { folioFibe: ' fibe-2026-0001 ', personasAfectadas: 4, nivelDanoVivienda: 'MODERADO', observacionesSociales: 'Requiere reposición de enseres.' }, 'asoc-1')	Envía PATCH con folioFibe: 'FIBE-2026-0001' sin x-user-id ni as unknown as y retorna evento EN_EVALUACION_FIBE.	apiClient.PATCH invocado limpiamente con tipado OpenAPI; retorna evento actualizado en estado EN_EVALUACION_FIBE (16/16 tests).	APROBADO	09/12/2026 20:42	13/12/2026 22:15	fix(asistencia-social): resolver hallazgos QA Re-Test HU-71 (BUG-H71-WEB-06 a 08)
CP-H71-WEB-09	Visualización de folio oficial FIBE: ... en tabla y actualización reactiva inmediata tras guardar (CA-3)	Reactividad / UI	Componente	Alta	Caso con folioFibe: 'FIBE-2026-0003' en estado EN_EVALUACION_FIBE.	Evento estado: 'EN_EVALUACION_FIBE', folioFibe: 'FIBE-2026-0003'	La columna Estado despliega 'FIBE: FIBE-2026-0003' y onRegistrada propaga actualización local sin recargar.	Etiqueta 'FIBE: FIBE-2026-0003' visible en celda de estado con --color-primary-teal-dark y callbacks ejecutados.	APROBADO	09/12/2026 20:42	13/12/2026 22:15	fix(asistencia-social): resolver observaciones de QA para HU-71 (BUG-H71-WEB-01 a 05)
CP-H71-WEB-10	Manejo de conflicto 409 Conflict por folio_fibe duplicado con despliegue de error junto al campo (CA-4)	Negocio / Concurrencia	Servicio / Modal	Crítica	Folio FIBE-2026-0001 ya existente en otro expediente activo.	Respuesta HTTP 409 { message: 'El folio FIBE-2026-0001 ya está registrado en otro expediente.' }	Servicio lanza AsistenciaSocialServiceError con statusCode: 409 y fieldErrors.folioFibe; modal marca aria-invalid="true".	Error capturado con fieldErrors.folioFibe y renderizado inline junto al input con aria-invalid="true".	APROBADO	09/12/2026 20:42	13/12/2026 22:15	feat(asistencia-social): implementar registro y edicion de ficha FIBE (HU-71)
CP-H71-WEB-11	Manejo de errores 403 Forbidden (sin permiso o caso ajeno) y 404 Not Found (caso inexistente) en registrarFichaFibe (CA-5)	Seguridad / Robustez	Servicio HTTP	Alta	Invocación a registrarFichaFibe cuando backend retorna 403 o 404.	Respuestas HTTP 403 y 404 sobre PATCH /api/eventos-atp/asistencia-social/{id}/fibe	Servicio propaga AsistenciaSocialServiceError tipado con statusCode: 403 o 404 y mensaje descriptivo sin mutar memoria.	Rechaza con AsistenciaSocialServiceError conservando statusCode exacto (403 / 404).	APROBADO	09/12/2026 20:42	13/12/2026 22:15	feat(asistencia-social): implementar registro y edicion de ficha FIBE (HU-71)
CP-H71-WEB-12	Sincronización reactiva en tiempo real vía WebSocket asistencia_social:actualizada preservando detallesEvaluacion	Tiempo Real / WebSocket	Hook	Alta	Bandeja abierta suscrita a salas asistente_social, encargado, sala:encargados y centro_mando.	Emisión socket asistencia_social:actualizada con estado EN_EVALUACION_FIBE y campos FIBE	useEventosAsistenciaSocial actualiza el evento en memoria manteniendo detallesEvaluacion previos si el payload los omite.	Hook actualiza estado y campos FIBE preservando detallesEvaluacion existentes (10/10 tests en useEventosAsistenciaSocial.test.ts).	APROBADO	09/12/2026 20:42	13/12/2026 22:15	feat(asistencia-social): implementar registro y edicion de ficha FIBE (HU-71)
CP-H71-WEB-13	Alineación de contrato OpenAPI en src/types/api-generated.d.ts para endpoint FIBE	Contrato / API	Estático	Alta	Inspección de src/types/api-generated.d.ts frente al contrato vigente de sgrai-api.	Líneas 7687-7757 y 25284-25350 en src/types/api-generated.d.ts	Operación patch sin x-user-id, respuestas 200/400/401/403/404/409, input personasAfectadas?: number y enum FIBE en request y response.	Contrato tipado completamente alineado en api-generated.d.ts sin headers heredados ni aserciones as unknown as en el servicio.	APROBADO	09/12/2026 20:42	13/12/2026 22:15	fix(asistencia-social): resolver hallazgos QA Re-Test HU-71 (BUG-H71-WEB-06 a 08)
CP-H71-WEB-14	Verificación de análisis estático ESLint en todo el repositorio (npm run lint) y prohibición de next/font/google	Calidad de Código / CI	Estático	Alta	Ejecución de ESLint 9 sobre el árbol actualizado de sgrai-web.	npm run lint y grep -rn "next/font/google" src	0 errores, 0 advertencias de ESLint y ausencia total de next/font/google.	Exit code 0 en npm run lint (0 errores, 0 warnings) y respuesta OK: sin Google Fonts.	APROBADO	09/12/2026 20:42	13/12/2026 22:15	fix(asistencia-social): resolver hallazgos QA Re-Test HU-71 (BUG-H71-WEB-06 a 08)
CP-H71-WEB-15	Compilación estricta de tipos TypeScript (npx tsc --noEmit) y build de producción (npm run build)	Integridad / Build	Estático / Build	Crítica	Regeneración de tipos Next.js (npx next typegen) sobre rama integrada con develop.	rm -rf .next && npx next typegen && npx tsc --noEmit && npm run build	tsc termina con 0 errores y next build --webpack compila todas las rutas del App Router.	tsc --noEmit retorna exit code 0 y npm run build compila exitosamente las 53 rutas estáticas (53/53).	APROBADO	09/12/2026 20:42	13/12/2026 22:15	fix(asistencia-social): resolver hallazgos QA Re-Test HU-71 (BUG-H71-WEB-06 a 08)
CP-H71-WEB-16	Ejecución completa de batería de pruebas automatizadas de regresión (npm test)	Regresión / Suite Global	Unitario / Integración	Crítica	Entorno Vitest v3.2.7 tras correcciones de HU-71 y merge final con origin/develop.	npm test (195 archivos de prueba)	100% de archivos y casos de prueba del repositorio aprobados sin regresiones ni timeouts.	195 passed (195) archivos y 1553 passed (1553) pruebas aprobadas en 32.46s.	APROBADO	09/12/2026 20:42	13/12/2026 22:15	fix(asistencia-social): resolver hallazgos QA Re-Test HU-71 (BUG-H71-WEB-06 a 08)
CP-H71-WEB-17	Integración limpia sin conflictos con origin/develop y batería completa Asistencia Social (6 suites, 53/53) + Backend (21/21)	Integración / Regresión	Git / Módulo	Alta	Rama feature/H71-registro-ficha-fibe integrada con origin/develop y ejecución paralela de ../api.	git merge-tree --write-tree HEAD origin/develop y suites completas Asistencia Social + ../api	0 conflictos de merge con origin/develop, 53/53 pruebas aprobadas en sgrai-web y 21/21 en ../api.	git merge-tree retorna árbol limpio (0 conflictos), 53/53 tests aprobados en 3.01s y 21/21 en ../api (1.31s).	APROBADO	13/12/2026 19:48	13/12/2026 22:15	fix(asistencia-social): resolver hallazgos QA Re-Test HU-71 (BUG-H71-WEB-06 a 08)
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
 ✓ src/components/asistencia-social/__tests__/RegistrarFichaFibeModal.test.tsx (6 tests) 1497ms
   ✓ RegistrarFichaFibeModal (HU-71) > precarga integrantes y mapea daño preliminar GRAVE_INHABITABLE a MAYOR_NO_HABITABLE al guardar Ficha FIBE  494ms
   ✓ RegistrarFichaFibeModal (HU-71) > inicializa personasAfectadas en vacío cuando es 0 y valida rango 1..5000 y folio con al menos un alfanumérico (BUG-H71-WEB-07)  341ms
 ✓ src/components/asistencia-social/__tests__/AsistenciaSocialTabla.test.tsx (3 tests) 1287ms
   ✓ AsistenciaSocialTabla — Acciones FIBE (HU-71) > muestra "Registrar Ficha FIBE" en ASIGNADO y "Editar Ficha FIBE" en EN_EVALUACION_FIBE cuando puedeGestionarFibe es true  890ms
 ✓ src/services/__tests__/asistenciaSocialService.test.ts (16 tests | 15 skipped) 24ms

 Test Files  3 passed | 192 skipped (195)
      Tests  10 passed | 1543 skipped (1553)
   Duration  28.05s (transform 15.40s, setup 36.26s, collect 86.48s, tests 2.81s, environment 203.94s, prepare 23.52s)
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

 ✓ src/services/__tests__/asistenciaSocialService.test.ts (16 tests) 27ms
 ✓ src/hooks/__tests__/useEventosAsistenciaSocial.test.ts (10 tests) 621ms
 ✓ src/components/asistencia-social/__tests__/RegistrarFichaFibeModal.test.tsx (6 tests) 496ms
 ✓ src/components/asistencia-social/__tests__/AsistenciaSocialTabla.test.tsx (3 tests) 445ms
 ✓ src/components/asistencia-social/__tests__/EventoAsistenciaSocialDetalleModal.test.tsx (8 tests) 617ms
 ✓ src/components/asistencia-social/__tests__/AsistenciaSocialClient.test.tsx (10 tests) 958ms

 Test Files  6 passed (6)
      Tests  53 passed (53)
   Duration  3.01s (transform 1.06s, setup 789ms, collect 3.05s, tests 3.16s, environment 4.22s, prepare 652ms)
```

#### Comando 3: Ejecución focalizada de componentes y servicio HU-71
```bash
npx vitest run src/components/asistencia-social/__tests__/RegistrarFichaFibeModal.test.tsx src/components/asistencia-social/__tests__/AsistenciaSocialTabla.test.tsx
npx vitest run src/services/__tests__/asistenciaSocialService.test.ts -t "HU-71"
```

**Resultado obtenido en consola:**
```text
 ✓ src/components/asistencia-social/__tests__/RegistrarFichaFibeModal.test.tsx (6 tests) 327ms
 ✓ src/components/asistencia-social/__tests__/AsistenciaSocialTabla.test.tsx (3 tests) 280ms

 Test Files  2 passed (2)
      Tests  9 passed (9)
   Duration  1.45s

 ✓ src/services/__tests__/asistenciaSocialService.test.ts (16 tests | 15 skipped) 6ms
   ✓ asistenciaSocialService > debe registrar la Ficha FIBE (HU-71) con PATCH y manejar errores 403, 404 y 409 5ms
```

#### Comando 4: Suite global de regresión (`npm test`) y verificación de suite HU-71 en backend (`../api`)
```bash
npm test
cd ../api && npx vitest run src/modules/eventos-atp/__tests__/asistencia-social-fibe.test.ts src/app/api/eventos-atp/asistencia-social/\[id\]/fibe/__tests__/route.test.ts src/lib/db/migrations/__tests__/047_evento_asistencia_social_fibe.test.ts
```

**Resultados obtenidos en consola:**
```text
> npm test
 Test Files  195 passed (195)
      Tests  1553 passed (1553)
   Duration  32.46s (transform 14.17s, setup 30.89s, collect 73.68s, tests 121.76s, environment 177.66s, prepare 19.94s)

> vitest run (../api HU-71)
 ✓ src/lib/db/migrations/__tests__/047_evento_asistencia_social_fibe.test.ts (2 tests) 6ms
 ✓ src/modules/eventos-atp/__tests__/asistencia-social-fibe.test.ts (11 tests) 21ms
 ✓ src/app/api/eventos-atp/asistencia-social/[id]/fibe/__tests__/route.test.ts (8 tests) 208ms

 Test Files  3 passed (3)
      Tests  21 passed (21)
   Duration  1.31s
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
✓ Compiled successfully in 13.0s
✓ Finished TypeScript in 8.3s
✓ Collecting page data using 15 workers in 676ms
✓ Generating static pages using 15 workers (53/53) in 957ms
✓ Collecting build traces in 8.9s
✓ Finalizing page optimization in 9.1s
Exit code: 0

> git merge-tree --write-tree HEAD origin/develop
c4ac76bc2643b0a7760369875e18ab4c41f697e2
MERGE_CLEAN=0
```

---

### 5.3. Verificación del Contrato Backend y Comandos cURL de Integración

Durante el Re-Test final se verificó que la instancia local de `sgrai-api` no se encontraba escuchando en `http://localhost:3001` (`api_health=000`) y que los contenedores activos correspondían únicamente a `grupo1_redis` (`6001->6379`) y `grupo1_postgres` (`5001->5432`, esquema de `develop`). La compatibilidad completa del contrato HTTP queda respaldada por las `3` suites del route handler y servicio backend en `../api` (`21/21` passing) junto con `src/types/api-generated.d.ts` y `asistenciaSocialService.test.ts` (`16/16` passing).

A continuación se documentan los comandos cURL replicables conforme al contrato OpenAPI vigente (`Authorization: Bearer <token>`, sin cabecera `X-User-Id`):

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
    "fibeRegistradaEn": "2026-12-13T22:15:00.000Z",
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

#### Escenario D: Validación de entrada inválida en Zod (`400 Bad Request`)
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

| Criterio de Aceptación (CA) | Casos de Prueba Asociados | Estado Final | Observación Técnica de QA |
| :--- | :--- | :---: | :--- |
| **CA-1:** En la consola de Asistencia Social (`/gestion/asistente-social`), los casos asignados deben presentar la acción `'Registrar Ficha FIBE'`. | `CP-H71-WEB-01`, `CP-H71-WEB-02`, `CP-H71-WEB-03`, `BUG-H71-WEB-02`, `BUG-H71-WEB-08` | **Cumple** | `AsistenciaSocialClient` y `AsistenciaSocialTabla` exigen permiso `asistencia_social:fibe:gestionar` y restringen las acciones FIBE al Asistente Social asignado o perfil `Administrador`. |
| **CA-2:** El formulario debe capturar: `folio_fibe` (obligatorio, alfanumérico), `personas_afectadas`, Nivel de daño en vivienda (`Leve`, `Moderado`, `Mayor no habitable`, `Destrucción total`) y Observaciones sociales de la emergencia. | `CP-H71-WEB-05`, `CP-H71-WEB-06`, `CP-H71-WEB-07`, `BUG-H71-WEB-01`, `BUG-H71-WEB-04`, `BUG-H71-WEB-05`, `BUG-H71-WEB-07` | **Cumple** | Catálogo oficial FIBE, mapeo desde evaluaciones preliminares, rango `1..5000`, validación estricta alfanumérica en `folioFibe`, estándares visuales (`<Chip />`, `<Button />`, tokens) y limpieza de errores verificados al `100%`. |
| **CA-3:** Al guardar, el registro en `evento_asistencia_social` debe actualizarse y transicionar a estado `EN_EVALUACION_FIBE`. | `CP-H71-WEB-08`, `CP-H71-WEB-09`, `CP-H71-WEB-12`, `CP-H71-WEB-13`, `BUG-H71-WEB-03`, `BUG-H71-WEB-06`, `BUG-H71-WEB-07` | **Cumple** | Servicio `registrarFichaFibe` consume `PATCH` con tipado OpenAPI sin `as unknown as` ni `x-user-id`, rechaza fallos de red (`statusCode: 0`) sin simular éxito, sincroniza vía Socket.io y refleja el conteo oficial FIBE en el detalle. |
| **CA-4:** Se debe validar que el `folio_fibe` sea único en el sistema para evitar duplicidad de registros. | `CP-H71-WEB-10`, `CP-H71-WEB-13`, `BUG-H71-WEB-07` | **Cumple** | El cliente captura `409 Conflict`, asigna `fieldErrors.folioFibe` junto al campo con `aria-invalid="true"` y respalda unicidad junto con las suites `21/21` del backend. |
| **CA-5:** El endpoint `PATCH /api/eventos-atp/asistencia-social/{id}/fibe` debe exigir permiso `asistencia_social:fibe:gestionar`. | `CP-H71-WEB-04`, `CP-H71-WEB-11`, `BUG-H71-WEB-02`, `BUG-H71-WEB-08` | **Cumple** | Autorización RBAC verificada en contexto de sesión, consola UI, propiedad del caso (`NO_ASIGNADO_AL_USUARIO`), servicio tipado y endpoint backend. |
