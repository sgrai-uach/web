# Informe y Matriz de Casos de Prueba (QA): HU-71 — Registro de Ficha Básica de Emergencia (FIBE) en Consola de Asistencia Social (Frontend Web)

**Proyecto:** SGRAI — Sistema de Gestión de Recursos para Atención de Incidentes (Dirección de Gestión de Riesgos de Desastres, Municipalidad de Valdivia)  
**Repositorio Auditado:** `sgrai-web`  
**Rama Evaluada:** `feature/H71-registro-ficha-fibe`  
**Desarrollador Asignado:** Mayra Carrillo (`MayraCarillo`)  
**Historia de Usuario:** HU-71 — *Como Asistente social Quiero ingresar la información oficial recopilada en terreno de la Ficha Básica de Emergencia (FIBE) para un caso social asignado Para formalizar la evaluación de vulnerabilidad de las familias damnificadas y registrar el número de folio oficial en el expediente de la DGRD.*  
**Estado de Certificación QA:** `RECHAZADO EN AUDITORÍA INICIAL (5 DEFECTOS ABIERTOS — PENDIENTE DE RE-TEST)`  
**Fecha de Ejecución Inicial:** `09/12/2026 20:42`  
**Fecha de Re-Test:** `(Pendiente)`

---

## 1. Resumen Ejecutivo de Auditoría Técnica

Se ejecutó la auditoría técnica de aseguramiento de calidad sobre la implementación de la historia de usuario **HU-71** en el cliente web institucional (`sgrai-web`), abarcando los módulos de tipos y esquemas Zod (`src/types/asistenciaSocial.ts`, `src/types/api-generated.d.ts`), servicio HTTP tipado (`src/services/asistenciaSocialService.ts`), vista y tabla de Asistencia Social (`AsistenciaSocialClient.tsx`, `AsistenciaSocialTabla.tsx`), modal de registro y edición FIBE (`RegistrarFichaFibeModal.tsx`), modal de ficha técnica (`EventoAsistenciaSocialDetalleModal.tsx`), contexto de permisos (`SimulatedSessionContext.tsx`) y manual de usuario (`docs/manuals/H71-registro-ficha-fibe.md`).

Durante la revisión estática, funcional, de seguridad RBAC, cumplimiento de contrato OpenAPI y estándares visuales institucionales (`GEMINI.md`), se evaluaron **21 casos consolidados** (**16 casos de prueba aprobados** y **5 defectos reales abiertos**: **3 de severidad Alta**, **1 de severidad Media** y **1 de severidad Baja**). Los hallazgos de severidad Alta impactan directamente el cumplimiento funcional del catálogo oficial de daño en vivienda exigido por CA-2, el control de acceso RBAC por permiso granular `asistencia_social:fibe:gestionar` (CA-5) y la consistencia del conteo de integrantes evaluados en la vista de detalle del expediente.

| Métrica de Calidad | Auditoría Inicial (`09/12/2026 20:42`) | Estado |
| :--- | :--- | :--- |
| **Total de Casos Consolidados** | 21 (`5` Defectos + `16` Casos Aprobados) | **21 Evaluados** |
| **Casos Aprobados (`APROBADO`)** | 16 / 21 (`76.2%`) | **Cumplen** |
| **Defectos Abiertos (`ABIERTO`)** | 5 (`3` Altos, `1` Medio, `1` Bajo) | **Requiere Corrección** |
| **Pruebas Automatizadas Vitest (Módulo Asistencia Social)** | 39 / 39 tests passing (`6` suites) | **Cumple** |
| **Pruebas Automatizadas Vitest (Filtro `HU-71`)** | 6 / 6 tests passing (`3` suites activas) | **Cumple** |
| **Suite Global de Regresión (`npm test`)** | 138 / 138 archivos, 1010 / 1010 tests passing | **Cumple** |
| **Análisis Estático ESLint (`npm run lint`)** | 0 errores, 0 advertencias | **Cumple** |
| **Verificación de Tipos (`npx tsc --noEmit`)** | 0 errores tras `npx next typegen` | **Cumple** |
| **Compilación Productiva (`npm run build`)** | 47 / 47 rutas compiladas (Webpack) | **Cumple** |

---

## 2. Registro Técnico de Defectos Detectados

### 2.1. `BUG-H71-WEB-01` (Severidad: Alta — `ABIERTO`) — Desfase de catálogo en "Nivel de daño en vivienda" respecto al Criterio de Aceptación CA-2
- **Criterio de Aceptación afectado:** CA-2 (*Nivel de daño en vivienda: Leve, Moderado, Mayor no habitable, Destrucción total*).
- **Archivos afectados:**
  - `src/types/asistenciaSocial.ts` (líneas 38–43 y 395–399)
  - `src/components/asistencia-social/RegistrarFichaFibeModal.tsx` (líneas 250–274)
  - `src/components/asistencia-social/EventoAsistenciaSocialDetalleModal.tsx` (líneas 1050–1058)
  - `src/types/api-generated.d.ts` (línea 17918 — acoplado a esquema OpenAPI de `sgrai-api`)
  - `docs/manuals/H71-registro-ficha-fibe.md` (líneas 39–43)
- **Descripción técnica:** `NIVELES_DANO_VIVIENDA_FIBE` y `registrarFichaFibeSchema` restringen el selector de daño en vivienda a los valores preliminares de patrullas (`SIN_DANO`, `LEVE`, `MODERADO`, `GRAVE_INHABITABLE` con etiquetas `"Sin daño"`, `"Leve"`, `"Moderado"`, `"Grave / No habitable"`), omitiendo las categorías **`Mayor no habitable`** y **`Destrucción total`** requeridas en CA-2. Nótese que `src/lib/utils/estadoUtils.ts` (línea 182) ya contempla `DESTRUCCION_TOTAL: 'Destrucción total'`.
- **Impacto:** El Asistente Social no puede clasificar viviendas con daño `Mayor no habitable` o `Destrucción total` al formalizar la Ficha FIBE en terreno.
- **Acción requerida:** Coordinar con `sgrai-api` la actualización del contrato OpenAPI de `RegistrarFichaFibeInput.nivelDanoVivienda`, regenerar `src/types/api-generated.d.ts` mediante `npm run generate-api-types` y alinear `NIVELES_DANO_VIVIENDA_FIBE`, `registrarFichaFibeSchema`, `RegistrarFichaFibeModal.tsx`, `EventoAsistenciaSocialDetalleModal.tsx` y el manual de usuario, manteniendo mapeo de retrocompatibilidad cuando existan evaluaciones preliminares previas (H38/H39).

---

### 2.2. `BUG-H71-WEB-02` (Severidad: Alta — `ABIERTO`) — Bypass RBAC por rol en `puedeGestionarFibe` y omisión del permiso en fallback de sesión
- **Criterio de Aceptación afectado:** CA-5 (*permiso `asistencia_social:fibe:gestionar`*).
- **Archivos afectados:**
  - `src/components/asistencia-social/AsistenciaSocialClient.tsx` (líneas 61–70 y 178)
  - `src/context/SimulatedSessionContext.tsx` (líneas 81–106 y 128–130)
  - `src/components/asistencia-social/__tests__/AsistenciaSocialClient.test.tsx` (cobertura RBAC faltante)
- **Descripción técnica:** En `AsistenciaSocialClient.tsx` (líneas 65–70), `puedeGestionarFibe` evalúa `esAdmin || usuarioActivo.rol === 'Asistente Social' || auth?.usuario?.rolNombre === 'Asistente Social' || auth?.usuario?.rolCodigo === 'ASISTENTE_SOCIAL' || tienePermisoFibe`. A diferencia de `puedeAsignar={tienePermisoCrear}` en la línea 177, la acción FIBE ignora la ausencia del permiso granular `asistencia_social:fibe:gestionar` siempre que el usuario posea el rol `Asistente Social` o `Administrador`. Paralelamente, `obtenerPermisosFallback` en `SimulatedSessionContext.tsx` omite `'asistencia_social:fibe:gestionar'` en los conjuntos de `Administrador` y `Asistente Social`.
- **Impacto:** Si el Administrador revoca `asistencia_social:fibe:gestionar` a un perfil desde Roles y Permisos (HU-5), la consola continúa exhibiendo los botones **"Registrar Ficha FIBE"** y **"Editar Ficha FIBE"**, permitiendo completar el formulario para luego fallar en el backend con `403 Forbidden`. Adicionalmente, no existen pruebas unitarias en `AsistenciaSocialClient.test.tsx` que verifiquen el control de acceso de HU-71.
- **Acción requerida:** Incorporar `'asistencia_social:fibe:gestionar'` en `obtenerPermisosFallback` para `Administrador` y `Asistente Social` en `SimulatedSessionContext.tsx`, condicionar `puedeGestionarFibe` exclusivamente al permiso `tienePermisoFibe` en `AsistenciaSocialClient.tsx`, y añadir pruebas RBAC e integrales de HU-71 en `AsistenciaSocialClient.test.tsx`.

---

### 2.3. `BUG-H71-WEB-03` (Severidad: Alta — `ABIERTO`) — `EventoAsistenciaSocialDetalleModal` oculta `personasAfectadas` oficial FIBE cuando existe desglose familiar preliminar
- **Criterio de Aceptación afectado:** CA-2 y CA-3 (*persistencia y visualización de `personas_afectadas` oficial FIBE en el expediente*).
- **Archivos afectados:**
  - `src/components/asistencia-social/EventoAsistenciaSocialDetalleModal.tsx` (líneas 212–217 y 1000–1072)
  - `src/components/asistencia-social/__tests__/EventoAsistenciaSocialDetalleModal.test.tsx` (sin cobertura de bloque FIBE)
- **Descripción técnica:** En `EventoAsistenciaSocialDetalleModal.tsx` (líneas 212–217), cuando el caso social registra `detallesEvaluacion.familias` (escenario estándar en derivaciones de patrullas H38/H39/HU-25 y en el fixture `AS-H71-0001`), `totalPersonasMostrado` toma siempre `detallesNorm.nucleoFamiliarTotal` ignorando `datos.personasAfectadas`. Por otro lado, la sección `data-testid="ficha-fibe-oficial-detalle"` (líneas 1000–1072) solo muestra `folioFibe`, `nivelDanoVivienda` y `observacionesFibe`, omitiendo `personasAfectadas`.
- **Impacto:** Si el Asistente Social corrige en la Ficha FIBE la cantidad de integrantes familiares evaluados (por ejemplo, de `4` preliminares a `6` oficiales), la tabla principal muestra `6 pers.`, pero al abrir **Ver Detalle** el expediente sigue exhibiendo `4` en `PERSONAS AFECTADAS` sin mostrar el conteo oficial FIBE en ningún apartado.
- **Acción requerida:** Incorporar la métrica **"Integrantes Familiares Evaluados (FIBE)"** (`datos.personasAfectadas`) dentro de `ficha-fibe-oficial-detalle` y priorizar el dato oficial cuando el caso se encuentre en estado `EN_EVALUACION_FIBE` o `FINALIZADO` con `folioFibe`, agregando pruebas unitarias en `EventoAsistenciaSocialDetalleModal.test.tsx`.

---

### 2.4. `BUG-H71-WEB-04` (Severidad: Media — `ABIERTO`) — Incumplimiento de guía visual institucional (`GEMINI.md` §3) y contraste WCAG AA
- **Archivos afectados:**
  - `src/components/asistencia-social/RegistrarFichaFibeModal.tsx` (líneas 144–150 y 167)
  - `src/components/asistencia-social/RegistrarFichaFibeModal.module.css` (líneas 26–34)
  - `src/components/asistencia-social/AsistenciaSocialTabla.tsx` (líneas 448–455)
  - `src/components/asistencia-social/EventoAsistenciaSocialDetalleModal.tsx` (líneas 1005–1058)
- **Descripción técnica:**
  1. `RegistrarFichaFibeModal.tsx` (línea 167) renderiza el estado mediante `<span className={styles.estadoTag}>{evento.estado.replace(/_/g, ' ')}</span>` en `ALL CAPS` y CSS manual, contraviniendo la prohibición de `GEMINI.md` §3 que exige usar `<Chip variant="..." size="..." />` en formato Sentence Case (`formatearEstado(evento.estado)` en `src/lib/utils/estadoUtils.ts`).
  2. `RegistrarFichaFibeModal.tsx` (líneas 144–150) y `AsistenciaSocialTabla.tsx` (líneas 448–455) aplican estilos inline `backgroundColor: '#4FAE9B'` con `color: '#FFFFFF'` sobre `<Button variant="primary">`, produciendo una relación de contraste de `2.67:1` (por debajo del mínimo WCAG 2.1 AA de `4.5:1`; `Button.module.css` define `--color-charcoal-dark` con contraste `5.61:1` para `.primary` y `--color-white` sobre `--color-primary-teal` con contraste `5.81:1` para `.teal`).
  3. El bloque `ficha-fibe-oficial-detalle` de `EventoAsistenciaSocialDetalleModal.tsx` (líneas 1005–1058) utiliza colores índigo hardcoded (`#E8EAF6`, `#9FA8DA`, `#283593`, `#3949AB`, `#1A237E`) fuera de los tokens institucionales de `src/styles/tokens.css`.
- **Acción requerida:** Reemplazar `estadoTag` por `<Chip />` y `formatearEstado()`, retirar los `style` inline de color en los botones usando `variant="primary"` o `variant="teal"`, y migrar la tarjeta FIBE de `EventoAsistenciaSocialDetalleModal.tsx` a los tokens `--color-info-bg`, `--color-primary-teal` y `--color-primary-teal-dark`.

---

### 2.5. `BUG-H71-WEB-05` (Severidad: Baja — `ABIERTO`) — Limpieza asimétrica de errores de campo, mensaje de confirmación fijo en edición y falta de capturas/tests de edición
- **Archivos afectados:**
  - `src/components/asistencia-social/RegistrarFichaFibeModal.tsx` (líneas 233, 257 y 287)
  - `src/components/asistencia-social/AsistenciaSocialTabla.tsx` (líneas 128–133)
  - `src/components/asistencia-social/__tests__/RegistrarFichaFibeModal.test.tsx`
  - `docs/manuals/H71-registro-ficha-fibe.md` (línea 54)
- **Descripción técnica:**
  1. Cuando el backend retorna `400 Bad Request` con `fieldErrors` en `personasAfectadas`, `nivelDanoVivienda` u `observacionesSociales`, los eventos `onChange` de esos tres controles no limpian la entrada correspondiente en `erroresCampo` (solo `folioFibe` lo hace en líneas 197–203).
  2. `AsistenciaSocialTabla.tsx` (línea 130) muestra siempre `"Estado actualizado a En Evaluación FIBE."` incluso al editar un caso que ya poseía dicho estado.
  3. `RegistrarFichaFibeModal.test.tsx` no incluye pruebas unitarias para el modo edición (`EN_EVALUACION_FIBE` -> título *"Editar Ficha FIBE"*, botón *"Actualizar Ficha FIBE"* y limpieza de observaciones a `null`), y `docs/manuals/H71-registro-ficha-fibe.md` referencia `docs/manuals/assets/registro-ficha-fibe/` sin haber generado el directorio ni capturas de pantalla (`GEMINI.md` §7).
- **Acción requerida:** Limpiar `erroresCampo[campo]` en `onChange` de todos los campos del formulario, distinguir el texto de confirmación entre registro inicial y actualización, cubrir el modo edición en `RegistrarFichaFibeModal.test.tsx` y adjuntar las capturas de pantalla en `docs/manuals/assets/registro-ficha-fibe/`.

---

## 3. Matriz Consolidada de Casos de Prueba (13 Columnas)

| ID Caso | Título del Caso de Prueba | Tipo de Prueba | Nivel | Prioridad | Precondición | Datos de Prueba (Payload / Headers / Query) | Resultado Esperado | Resultado Obtenido | Estado | Fecha / Hora Ejecución | Fecha / Hora Re-Test | Solución / Commit |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **BUG-H71-WEB-01** | Desfase de catálogo en "Nivel de daño en vivienda" respecto a CA-2 (ausencia de Mayor no habitable y Destrucción total) | Funcional / Contrato | Formulario / Esquema | Alta | Inspección de `NIVELES_DANO_VIVIENDA_FIBE`, `registrarFichaFibeSchema` y `api-generated.d.ts`. | Opciones actuales: `SIN_DANO`, `LEVE`, `MODERADO`, `GRAVE_INHABITABLE` | Selector y esquema deben permitir seleccionar Leve, Moderado, Mayor no habitable y Destrucción total conforme a CA-2. | El formulario y contrato OpenAPI solo ofrecen Sin daño, Leve, Moderado y Grave / No habitable; faltan Mayor no habitable y Destrucción total. | ABIERTO | 09/12/2026 20:42 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **BUG-H71-WEB-02** | Bypass RBAC por rol en `puedeGestionarFibe` y omisión del permiso `asistencia_social:fibe:gestionar` en fallback | Seguridad / RBAC | Componente / Contexto | Alta | Usuario con rol `ASISTENTE_SOCIAL` o `ADMIN` al que se revocó el permiso `asistencia_social:fibe:gestionar`. | `AsistenciaSocialClient.tsx` líneas 65–70 y `SimulatedSessionContext.tsx` líneas 81–130 | La consola debe ocultar acciones FIBE cuando falte el permiso `asistencia_social:fibe:gestionar`, y el fallback debe declararlo en roles base. | `puedeGestionarFibe` evalúa `true` por nombre/código de rol omitiendo la revocación del permiso; el fallback tampoco incluye el permiso. | ABIERTO | 09/12/2026 20:42 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **BUG-H71-WEB-03** | Ocultamiento de `personasAfectadas` oficial FIBE en `EventoAsistenciaSocialDetalleModal` cuando existe desglose familiar preliminar | Funcional / Integridad | Componente / Modal | Alta | Caso con `detallesEvaluacion.familias` (`nucleoFamiliarTotal: 4`) actualizado vía FIBE a `personasAfectadas: 6`. | Props `datos={{ estado: 'EN_EVALUACION_FIBE', folioFibe: 'FIBE-2026-0001', personasAfectadas: 6, detallesEvaluacion: { familias: [{ nucleoFamiliarTotal: 4 }] } }}` | El modal de detalle debe mostrar la cantidad oficial de integrantes evaluados (`6`) registrada en la Ficha FIBE. | `totalPersonasMostrado` prioriza el preliminar (`4`) y la tarjeta FIBE omite `personasAfectadas`, ocultando el valor oficial (`6`). | ABIERTO | 09/12/2026 20:42 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **BUG-H71-WEB-04** | Incumplimiento de guía visual (`GEMINI.md` §3) y contraste WCAG AA en componentes FIBE | Estándar UI / Accesibilidad | Componente / CSS | Media | Revisión de `RegistrarFichaFibeModal.tsx`, `AsistenciaSocialTabla.tsx` y `EventoAsistenciaSocialDetalleModal.tsx`. | Tag `estadoTag`, botones `#4FAE9B` con texto `#FFFFFF`, tarjeta `#E8EAF6` | Uso obligatorio de `<Chip />` en Sentence Case, botones con contraste >= 4.5:1 y tokens institucionales de `tokens.css`. | Se usa `<span>` ALL CAPS en modal, botones inline con contraste `2.67:1` y colores índigo fuera de paleta en detalle FIBE. | ABIERTO | 09/12/2026 20:42 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **BUG-H71-WEB-05** | Limpieza asimétrica de `erroresCampo`, mensaje de confirmación fijo en edición y falta de tests/capturas de edición | Usabilidad / Calidad / Docs | Componente / Test / Docs | Baja | Error `400` en `personasAfectadas`/`nivelDanoVivienda`/`observacionesSociales`, edición de FIBE y revisión de manual. | Edición en campos tras `400`; `estado: 'EN_EVALUACION_FIBE'`; `docs/manuals/assets/` | Limpiar error inline al modificar cualquier campo, distinguir mensaje de actualización, cubrir modo edición en Vitest y agregar capturas. | Solo `folioFibe` limpia su error al editar; confirmación repite transición de estado; sin tests de edición ni capturas en `assets/`. | ABIERTO | 09/12/2026 20:42 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| **CP-H71-WEB-01** | Filtro inicial en "Todos los estados" en bandeja `/gestion/asistente-social` permitiendo visualizar casos `ASIGNADO` y `EN_EVALUACION_FIBE` | Funcional / UX | Componente | Alta | Acceso a `/gestion/asistente-social` sin parámetro `?estado=` en URL. | Query inicial `estado: undefined` en `AsistenciaSocialClient.tsx` | El selector "Estado del Caso" inicia en `"Todos los estados"` (`''`) y consulta la API sin restringir a `PENDIENTE`. | Selector inicializado en `""` y `obtenerEventosAsistenciaSocial` invocado con `estado: undefined`. | APROBADO | 09/12/2026 20:42 | - | feat(asistencia-social): establecer Todos los estados como filtro por defecto en bandeja social |
| **CP-H71-WEB-02** | Despliegue de acción `'Registrar Ficha FIBE'` en estado `ASIGNADO` y `'Editar Ficha FIBE'` en `EN_EVALUACION_FIBE` (CA-1) | Funcional / UI | Componente | Crítica | Consola `/gestion/asistente-social` con casos en estados `ASIGNADO` y `EN_EVALUACION_FIBE` y `puedeGestionarFibe={true}`. | Lista de 5 eventos en todos los estados (`PENDIENTE`, `ASIGNADO`, `EN_EVALUACION_FIBE`, `FINALIZADO`, `DESCARTADO`) | Botón `'Registrar Ficha FIBE'` visible en `ASIGNADO` y `'Editar Ficha FIBE'` visible en `EN_EVALUACION_FIBE`. | Se renderizan exactamente 1 botón `'Registrar Ficha FIBE'` y 1 botón `'Editar Ficha FIBE'` en las filas correspondientes. | APROBADO | 09/12/2026 20:42 | - | feat(asistencia-social): implementar registro y edicion de ficha FIBE (HU-71) |
| **CP-H71-WEB-03** | Ocultamiento de acciones FIBE en casos en estado `PENDIENTE`, `FINALIZADO` o `DESCARTADO` | Regla de Negocio | Componente | Alta | Tabla renderizada con casos en estados `PENDIENTE`, `FINALIZADO` y `DESCARTADO`. | `eventos` con estados `PENDIENTE`, `FINALIZADO`, `DESCARTADO` y `puedeGestionarFibe={true}` | Ninguna fila en `PENDIENTE`, `FINALIZADO` o `DESCARTADO` debe renderizar botones FIBE. | Las acciones FIBE permanecen ocultas en los estados no elegibles; solo aparece `'Ver Detalle'` (y `'Asignar Asistente'` en `PENDIENTE`). | APROBADO | 09/12/2026 20:42 | - | feat(asistencia-social): implementar registro y edicion de ficha FIBE (HU-71) |
| **CP-H71-WEB-04** | Ocultamiento de acciones FIBE en `AsistenciaSocialTabla` cuando `puedeGestionarFibe` es `false` | Seguridad / RBAC | Componente | Crítica | Tabla con eventos `ASIGNADO` y `EN_EVALUACION_FIBE` con usuario sin facultad de gestión FIBE. | Prop `puedeGestionarFibe={false}` en `AsistenciaSocialTabla` | No deben existir botones `'Registrar Ficha FIBE'` ni `'Editar Ficha FIBE'` en el DOM. | `queryByRole` retorna `null` para ambas acciones FIBE manteniendo visibilidad exclusiva de consulta. | APROBADO | 09/12/2026 20:42 | - | feat(asistencia-social): implementar registro y edicion de ficha FIBE (HU-71) |
| **CP-H71-WEB-05** | Precarga automática de `personasAfectadas` y nivel de daño preliminar en `RegistrarFichaFibeModal` | Funcional / UX | Componente | Alta | Caso `ASIGNADO` con `personasAfectadas: 4` y `detallesEvaluacion.nivelCompromisoVivienda: 'MODERADO'`. | Apertura de `RegistrarFichaFibeModal` con `mockEventoAsignado` | Input de integrantes precargado en `'4'` y selector de nivel de daño precargado en `'MODERADO'`. | Campos precargados fielmente con `'4'` y `'MODERADO'` sin sobreescribir el folio vacío. | APROBADO | 09/12/2026 20:42 | - | feat(asistencia-social): implementar registro y edicion de ficha FIBE (HU-71) |
| **CP-H71-WEB-06** | Validación obligatoria de `folioFibe`, formato alfanumérico sin espacios y normalización a mayúsculas (CA-2) | Validación / Negocio | Esquema / Modal | Crítica | Modal `RegistrarFichaFibeModal` abierto en caso `ASIGNADO`. | `folioFibe: ''`, `'FIBE 2026/01'` y `'fibe-2026-0001'` | Rechaza vacío y caracteres inválidos bloqueando envío; normaliza `'fibe-2026-0001'` a `'FIBE-2026-0001'`. | Muestra mensajes de error inline bajo el campo folio, evita llamada al servicio y transforma minúsculas a `'FIBE-2026-0001'`. | APROBADO | 09/12/2026 20:42 | - | feat(asistencia-social): implementar registro y edicion de ficha FIBE (HU-71) |
| **CP-H71-WEB-07** | Validación de límites en `registrarFichaFibeSchema` para `personasAfectadas` y `observacionesSociales` (CA-2) | Validación / Límites | Esquema Zod | Media | Evaluación directa de `registrarFichaFibeSchema` en `src/types/asistenciaSocial.ts`. | `personasAfectadas: -1`, `personasAfectadas: 2.5`, `observacionesSociales` > 2000 chars, `folioFibe` > 50 chars | Zod debe rechazar enteros negativos, decimales, observaciones > 2000 caracteres y folio > 50 caracteres. | Esquema Zod define `.int().min(0)` para `personasAfectadas`, `.max(50)` para `folioFibe` y `.max(2000)` para `observacionesSociales`. | APROBADO | 09/12/2026 20:42 | - | feat(asistencia-social): implementar registro y edicion de ficha FIBE (HU-71) |
| **CP-H71-WEB-08** | Consumo tipado `PATCH /api/eventos-atp/asistencia-social/{id}/fibe` y transición a estado `EN_EVALUACION_FIBE` (CA-3) | Integración / DAL | Servicio HTTP | Crítica | Caso en estado `ASIGNADO` con payload válido de Ficha FIBE. | `registrarFichaFibe('70000000-0000-4000-8000-000000000050', { folioFibe: ' fibe-2026-0001 ', personasAfectadas: 4, nivelDanoVivienda: 'MODERADO', observacionesSociales: 'Requiere reposición de enseres.' }, 'asoc-1')` | Envía `PATCH` con `folioFibe: 'FIBE-2026-0001'` al path canónico y retorna evento con `estado: 'EN_EVALUACION_FIBE'`. | `apiClient.PATCH` invocado con path, `id` y body normalizado; retorna evento actualizado en estado `EN_EVALUACION_FIBE`. | APROBADO | 09/12/2026 20:42 | - | feat(asistencia-social): implementar registro y edicion de ficha FIBE (HU-71) |
| **CP-H71-WEB-09** | Visualización de folio oficial `FIBE: ...` en tabla y actualización reactiva inmediata tras guardar (CA-3) | Reactividad / UI | Componente | Alta | Caso con `folioFibe: 'FIBE-2026-0003'` en estado `EN_EVALUACION_FIBE`. | Evento `estado: 'EN_EVALUACION_FIBE'`, `folioFibe: 'FIBE-2026-0003'` | La columna Estado despliega `'FIBE: FIBE-2026-0003'` y `onRegistrada` propaga actualización local sin recargar. | Etiqueta `'FIBE: FIBE-2026-0003'` visible en celda de estado y callbacks `onRegistrada`/`onEventoActualizado` ejecutados. | APROBADO | 09/12/2026 20:42 | - | feat(asistencia-social): implementar registro y edicion de ficha FIBE (HU-71) |
| **CP-H71-WEB-10** | Manejo de conflicto `409 Conflict` por `folio_fibe` duplicado con despliegue de error junto al campo (CA-4) | Negocio / Concurrencia | Servicio / Modal | Crítica | Folio `FIBE-2026-0001` ya existente en otro expediente activo. | Respuesta HTTP `409` `{ message: 'El folio FIBE-2026-0001 ya está registrado en otro expediente.' }` | Servicio lanza `AsistenciaSocialServiceError` con `statusCode: 409` y `fieldErrors.folioFibe`; modal marca `aria-invalid="true"`. | Error capturado en servicio con `fieldErrors.folioFibe` y renderizado inline junto al input con `aria-invalid="true"`. | APROBADO | 09/12/2026 20:42 | - | feat(asistencia-social): implementar registro y edicion de ficha FIBE (HU-71) |
| **CP-H71-WEB-11** | Manejo de errores `403 Forbidden` (sin permiso) y `404 Not Found` (caso inexistente) en `registrarFichaFibe` (CA-5) | Seguridad / Robustez | Servicio HTTP | Alta | Invocación a `registrarFichaFibe` cuando backend retorna `403` o `404`. | Respuestas HTTP `403` y `404` sobre `PATCH /api/eventos-atp/asistencia-social/{id}/fibe` | Servicio propaga `AsistenciaSocialServiceError` tipado con `statusCode: 403` o `404` y mensaje descriptivo sin mutar memoria. | Rechaza con `AsistenciaSocialServiceError` conservando `statusCode` exacto (`403` / `404`). | APROBADO | 09/12/2026 20:42 | - | feat(asistencia-social): implementar registro y edicion de ficha FIBE (HU-71) |
| **CP-H71-WEB-12** | Sincronización reactiva en tiempo real vía WebSocket `asistencia_social:actualizada` preservando `detallesEvaluacion` | Tiempo Real / WebSocket | Hook | Alta | Bandeja abierta suscrita a salas `asistente_social`, `encargado`, `sala:encargados` y `centro_mando`. | Emisión socket `asistencia_social:actualizada` con estado `EN_EVALUACION_FIBE` y campos FIBE | `useEventosAsistenciaSocial` actualiza el evento en memoria manteniendo `detallesEvaluacion` previos si el payload los omite. | Hook actualiza estado y campos del evento preservando `detallesEvaluacion` existentes (7/7 tests passing). | APROBADO | 09/12/2026 20:42 | - | feat(asistencia-social): implementar registro y edicion de ficha FIBE (HU-71) |
| **CP-H71-WEB-13** | Sincronización de contrato OpenAPI en `src/types/api-generated.d.ts` para endpoint FIBE | Contrato / API | Estático | Alta | Inspección de `src/types/api-generated.d.ts` frente al spec de `sgrai-api`. | Path `"/api/eventos-atp/asistencia-social/{id}/fibe"` y esquemas `RegistrarFichaFibeInput` / `RegistrarFichaFibeResponse` | Tipos generados incluyen operación `patch`, headers `authorization`/`x-user-id`, respuestas `200/400/401/403/404/409/500` y campos FIBE. | Definición presente en líneas 6319–6412 y 17754–17924; `registrarFichaFibe` consume el endpoint sin aserciones `as any`. | APROBADO | 09/12/2026 20:42 | - | feat(asistencia-social): implementar registro y edicion de ficha FIBE (HU-71) |
| **CP-H71-WEB-14** | Verificación de análisis estático ESLint en todo el repositorio (`npm run lint`) y prohibición de `next/font/google` | Calidad de Código / CI | Estático | Alta | Ejecución de linter institucional ESLint 9 en `sgrai-web`. | `npm run lint` y `rg -n "next/font/google" src/` | 0 errores, 0 advertencias de ESLint y ausencia total de `next/font/google`. | Exit code `0` en `npm run lint` (0 errores, 0 warnings) y 0 coincidencias de `next/font/google`. | APROBADO | 09/12/2026 20:42 | - | feat(asistencia-social): implementar registro y edicion de ficha FIBE (HU-71) |
| **CP-H71-WEB-15** | Compilación estricta de tipos TypeScript (`npx tsc --noEmit`) y build de producción (`npm run build`) | Integridad / Build | Estático / Build | Crítica | Regeneración de tipos Next.js (`npx next typegen`) tras cambio de rama. | `npx next typegen && npx tsc --noEmit && npm run build` | `tsc` termina con 0 errores y `next build --webpack` compila todas las rutas del App Router. | `tsc` retorna exit code `0` y `npm run build` compila exitosamente las 47 rutas (`47/47`). | APROBADO | 09/12/2026 20:42 | - | feat(asistencia-social): implementar registro y edicion de ficha FIBE (HU-71) |
| **CP-H71-WEB-16** | Ejecución completa de batería de pruebas automatizadas de regresión (`npm test`) | Regresión / Suite Global | Unitario / Integración | Crítica | Entorno Vitest v3.2.7 sobre rama `feature/H71-registro-ficha-fibe`. | `npm test` (138 archivos de prueba) | 100% de archivos y casos de prueba del repositorio aprobados sin regresiones. | `138 passed (138)` archivos y `1010 passed (1010)` pruebas aprobadas en 27.92s. | APROBADO | 09/12/2026 20:42 | - | feat(asistencia-social): implementar registro y edicion de ficha FIBE (HU-71) |

---

## 4. Bloque TSV para Google Sheets

````tsv
ID Caso	Título del Caso de Prueba	Tipo de Prueba	Nivel	Prioridad	Precondición	Datos de Prueba (Payload / Headers / Query)	Resultado Esperado	Resultado Obtenido	Estado	Fecha / Hora Ejecución	Fecha / Hora Re-Test	Solución / Commit
BUG-H71-WEB-01	Desfase de catálogo en "Nivel de daño en vivienda" respecto a CA-2 (ausencia de Mayor no habitable y Destrucción total)	Funcional / Contrato	Formulario / Esquema	Alta	Inspección de NIVELES_DANO_VIVIENDA_FIBE, registrarFichaFibeSchema y api-generated.d.ts.	Opciones actuales: SIN_DANO, LEVE, MODERADO, GRAVE_INHABITABLE	Selector y esquema deben permitir seleccionar Leve, Moderado, Mayor no habitable y Destrucción total conforme a CA-2.	El formulario y contrato OpenAPI solo ofrecen Sin daño, Leve, Moderado y Grave / No habitable; faltan Mayor no habitable y Destrucción total.	ABIERTO	09/12/2026 20:42	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H71-WEB-02	Bypass RBAC por rol en puedeGestionarFibe y omisión del permiso asistencia_social:fibe:gestionar en fallback	Seguridad / RBAC	Componente / Contexto	Alta	Usuario con rol ASISTENTE_SOCIAL o ADMIN al que se revocó el permiso asistencia_social:fibe:gestionar.	AsistenciaSocialClient.tsx líneas 65-70 y SimulatedSessionContext.tsx líneas 81-130	La consola debe ocultar acciones FIBE cuando falte el permiso asistencia_social:fibe:gestionar, y el fallback debe declararlo en roles base.	puedeGestionarFibe evalúa true por nombre/código de rol omitiendo la revocación del permiso; el fallback tampoco incluye el permiso.	ABIERTO	09/12/2026 20:42	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H71-WEB-03	Ocultamiento de personasAfectadas oficial FIBE en EventoAsistenciaSocialDetalleModal cuando existe desglose familiar preliminar	Funcional / Integridad	Componente / Modal	Alta	Caso con detallesEvaluacion.familias (nucleoFamiliarTotal: 4) actualizado vía FIBE a personasAfectadas: 6.	Props datos={{ estado: 'EN_EVALUACION_FIBE', folioFibe: 'FIBE-2026-0001', personasAfectadas: 6, detallesEvaluacion: { familias: [{ nucleoFamiliarTotal: 4 }] } }}	El modal de detalle debe mostrar la cantidad oficial de integrantes evaluados (6) registrada en la Ficha FIBE.	totalPersonasMostrado prioriza el preliminar (4) y la tarjeta FIBE omite personasAfectadas, ocultando el valor oficial (6).	ABIERTO	09/12/2026 20:42	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H71-WEB-04	Incumplimiento de guía visual (GEMINI.md §3) y contraste WCAG AA en componentes FIBE	Estándar UI / Accesibilidad	Componente / CSS	Media	Revisión de RegistrarFichaFibeModal.tsx, AsistenciaSocialTabla.tsx y EventoAsistenciaSocialDetalleModal.tsx.	Tag estadoTag, botones #4FAE9B con texto #FFFFFF, tarjeta #E8EAF6	Uso obligatorio de <Chip /> en Sentence Case, botones con contraste >= 4.5:1 y tokens institucionales de tokens.css.	Se usa <span> ALL CAPS en modal, botones inline con contraste 2.67:1 y colores índigo fuera de paleta en detalle FIBE.	ABIERTO	09/12/2026 20:42	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H71-WEB-05	Limpieza asimétrica de erroresCampo, mensaje de confirmación fijo en edición y falta de tests/capturas de edición	Usabilidad / Calidad / Docs	Componente / Test / Docs	Baja	Error 400 en personasAfectadas/nivelDanoVivienda/observacionesSociales, edición de FIBE y revisión de manual.	Edición en campos tras 400; estado: 'EN_EVALUACION_FIBE'; docs/manuals/assets/	Limpiar error inline al modificar cualquier campo, distinguir mensaje de actualización, cubrir modo edición en Vitest y agregar capturas.	Solo folioFibe limpia su error al editar; confirmación repite transición de estado; sin tests de edición ni capturas en assets/.	ABIERTO	09/12/2026 20:42	(Pendiente)	Pendiente (Rechazado en Code Review)
CP-H71-WEB-01	Filtro inicial en "Todos los estados" en bandeja /gestion/asistente-social permitiendo visualizar casos ASIGNADO y EN_EVALUACION_FIBE	Funcional / UX	Componente	Alta	Acceso a /gestion/asistente-social sin parámetro ?estado= en URL.	Query inicial estado: undefined en AsistenciaSocialClient.tsx	El selector "Estado del Caso" inicia en "Todos los estados" ('') y consulta la API sin restringir a PENDIENTE.	Selector inicializado en "" y obtenerEventosAsistenciaSocial invocado con estado: undefined.	APROBADO	09/12/2026 20:42	-	feat(asistencia-social): establecer Todos los estados como filtro por defecto en bandeja social
CP-H71-WEB-02	Despliegue de acción 'Registrar Ficha FIBE' en estado ASIGNADO y 'Editar Ficha FIBE' en EN_EVALUACION_FIBE (CA-1)	Funcional / UI	Componente	Crítica	Consola /gestion/asistente-social con casos en estados ASIGNADO y EN_EVALUACION_FIBE y puedeGestionarFibe={true}.	Lista de 5 eventos en todos los estados (PENDIENTE, ASIGNADO, EN_EVALUACION_FIBE, FINALIZADO, DESCARTADO)	Botón 'Registrar Ficha FIBE' visible en ASIGNADO y 'Editar Ficha FIBE' visible en EN_EVALUACION_FIBE.	Se renderizan exactamente 1 botón 'Registrar Ficha FIBE' y 1 botón 'Editar Ficha FIBE' en las filas correspondientes.	APROBADO	09/12/2026 20:42	-	feat(asistencia-social): implementar registro y edicion de ficha FIBE (HU-71)
CP-H71-WEB-03	Ocultamiento de acciones FIBE en casos en estado PENDIENTE, FINALIZADO o DESCARTADO	Regla de Negocio	Componente	Alta	Tabla renderizada con casos en estados PENDIENTE, FINALIZADO y DESCARTADO.	eventos con estados PENDIENTE, FINALIZADO, DESCARTADO y puedeGestionarFibe={true}	Ninguna fila en PENDIENTE, FINALIZADO o DESCARTADO debe renderizar botones FIBE.	Las acciones FIBE permanecen ocultas en los estados no elegibles; solo aparece 'Ver Detalle' (y 'Asignar Asistente' en PENDIENTE).	APROBADO	09/12/2026 20:42	-	feat(asistencia-social): implementar registro y edicion de ficha FIBE (HU-71)
CP-H71-WEB-04	Ocultamiento de acciones FIBE en AsistenciaSocialTabla cuando puedeGestionarFibe es false	Seguridad / RBAC	Componente	Crítica	Tabla con eventos ASIGNADO y EN_EVALUACION_FIBE con usuario sin facultad de gestión FIBE.	Prop puedeGestionarFibe={false} en AsistenciaSocialTabla	No deben existir botones 'Registrar Ficha FIBE' ni 'Editar Ficha FIBE' en el DOM.	queryByRole retorna null para ambas acciones FIBE manteniendo visibilidad exclusiva de consulta.	APROBADO	09/12/2026 20:42	-	feat(asistencia-social): implementar registro y edicion de ficha FIBE (HU-71)
CP-H71-WEB-05	Precarga automática de personasAfectadas y nivel de daño preliminar en RegistrarFichaFibeModal	Funcional / UX	Componente	Alta	Caso ASIGNADO con personasAfectadas: 4 y detallesEvaluacion.nivelCompromisoVivienda: 'MODERADO'.	Apertura de RegistrarFichaFibeModal con mockEventoAsignado	Input de integrantes precargado en '4' y selector de nivel de daño precargado en 'MODERADO'.	Campos precargados fielmente con '4' y 'MODERADO' sin sobreescribir el folio vacío.	APROBADO	09/12/2026 20:42	-	feat(asistencia-social): implementar registro y edicion de ficha FIBE (HU-71)
CP-H71-WEB-06	Validación obligatoria de folioFibe, formato alfanumérico sin espacios y normalización a mayúsculas (CA-2)	Validación / Negocio	Esquema / Modal	Crítica	Modal RegistrarFichaFibeModal abierto en caso ASIGNADO.	folioFibe: '', 'FIBE 2026/01' y 'fibe-2026-0001'	Rechaza vacío y caracteres inválidos bloqueando envío; normaliza 'fibe-2026-0001' a 'FIBE-2026-0001'.	Muestra mensajes de error inline bajo el campo folio, evita llamada al servicio y transforma minúsculas a 'FIBE-2026-0001'.	APROBADO	09/12/2026 20:42	-	feat(asistencia-social): implementar registro y edicion de ficha FIBE (HU-71)
CP-H71-WEB-07	Validación de límites en registrarFichaFibeSchema para personasAfectadas y observacionesSociales (CA-2)	Validación / Límites	Esquema Zod	Media	Evaluación directa de registrarFichaFibeSchema en src/types/asistenciaSocial.ts.	personasAfectadas: -1, personasAfectadas: 2.5, observacionesSociales > 2000 chars, folioFibe > 50 chars	Zod debe rechazar enteros negativos, decimales, observaciones > 2000 caracteres y folio > 50 caracteres.	Esquema Zod define .int().min(0) para personasAfectadas, .max(50) para folioFibe y .max(2000) para observacionesSociales.	APROBADO	09/12/2026 20:42	-	feat(asistencia-social): implementar registro y edicion de ficha FIBE (HU-71)
CP-H71-WEB-08	Consumo tipado PATCH /api/eventos-atp/asistencia-social/{id}/fibe y transición a estado EN_EVALUACION_FIBE (CA-3)	Integración / DAL	Servicio HTTP	Crítica	Caso en estado ASIGNADO con payload válido de Ficha FIBE.	registrarFichaFibe('70000000-0000-4000-8000-000000000050', { folioFibe: ' fibe-2026-0001 ', personasAfectadas: 4, nivelDanoVivienda: 'MODERADO', observacionesSociales: 'Requiere reposición de enseres.' }, 'asoc-1')	Envía PATCH con folioFibe: 'FIBE-2026-0001' al path canónico y retorna evento con estado: 'EN_EVALUACION_FIBE'.	apiClient.PATCH invocado con path, id y body normalizado; retorna evento actualizado en estado EN_EVALUACION_FIBE.	APROBADO	09/12/2026 20:42	-	feat(asistencia-social): implementar registro y edicion de ficha FIBE (HU-71)
CP-H71-WEB-09	Visualización de folio oficial FIBE: ... en tabla y actualización reactiva inmediata tras guardar (CA-3)	Reactividad / UI	Componente	Alta	Caso con folioFibe: 'FIBE-2026-0003' en estado EN_EVALUACION_FIBE.	Evento estado: 'EN_EVALUACION_FIBE', folioFibe: 'FIBE-2026-0003'	La columna Estado despliega 'FIBE: FIBE-2026-0003' y onRegistrada propaga actualización local sin recargar.	Etiqueta 'FIBE: FIBE-2026-0003' visible en celda de estado y callbacks onRegistrada/onEventoActualizado ejecutados.	APROBADO	09/12/2026 20:42	-	feat(asistencia-social): implementar registro y edicion de ficha FIBE (HU-71)
CP-H71-WEB-10	Manejo de conflicto 409 Conflict por folio_fibe duplicado con despliegue de error junto al campo (CA-4)	Negocio / Concurrencia	Servicio / Modal	Crítica	Folio FIBE-2026-0001 ya existente en otro expediente activo.	Respuesta HTTP 409 { message: 'El folio FIBE-2026-0001 ya está registrado en otro expediente.' }	Servicio lanza AsistenciaSocialServiceError con statusCode: 409 y fieldErrors.folioFibe; modal marca aria-invalid="true".	Error capturado en servicio con fieldErrors.folioFibe y renderizado inline junto al input con aria-invalid="true".	APROBADO	09/12/2026 20:42	-	feat(asistencia-social): implementar registro y edicion de ficha FIBE (HU-71)
CP-H71-WEB-11	Manejo de errores 403 Forbidden (sin permiso) y 404 Not Found (caso inexistente) en registrarFichaFibe (CA-5)	Seguridad / Robustez	Servicio HTTP	Alta	Invocación a registrarFichaFibe cuando backend retorna 403 o 404.	Respuestas HTTP 403 y 404 sobre PATCH /api/eventos-atp/asistencia-social/{id}/fibe	Servicio propaga AsistenciaSocialServiceError tipado con statusCode: 403 o 404 y mensaje descriptivo sin mutar memoria.	Rechaza con AsistenciaSocialServiceError conservando statusCode exacto (403 / 404).	APROBADO	09/12/2026 20:42	-	feat(asistencia-social): implementar registro y edicion de ficha FIBE (HU-71)
CP-H71-WEB-12	Sincronización reactiva en tiempo real vía WebSocket asistencia_social:actualizada preservando detallesEvaluacion	Tiempo Real / WebSocket	Hook	Alta	Bandeja abierta suscrita a salas asistente_social, encargado, sala:encargados y centro_mando.	Emisión socket asistencia_social:actualizada con estado EN_EVALUACION_FIBE y campos FIBE	useEventosAsistenciaSocial actualiza el evento en memoria manteniendo detallesEvaluacion previos si el payload los omite.	Hook actualiza estado y campos del evento preservando detallesEvaluacion existentes (7/7 tests passing).	APROBADO	09/12/2026 20:42	-	feat(asistencia-social): implementar registro y edicion de ficha FIBE (HU-71)
CP-H71-WEB-13	Sincronización de contrato OpenAPI en src/types/api-generated.d.ts para endpoint FIBE	Contrato / API	Estático	Alta	Inspección de src/types/api-generated.d.ts frente al spec de sgrai-api.	Path "/api/eventos-atp/asistencia-social/{id}/fibe" y esquemas RegistrarFichaFibeInput / RegistrarFichaFibeResponse	Tipos generados incluyen operación patch, headers authorization/x-user-id, respuestas 200/400/401/403/404/409/500 y campos FIBE.	Definición presente en líneas 6319-6412 y 17754-17924; registrarFichaFibe consume el endpoint sin aserciones as any.	APROBADO	09/12/2026 20:42	-	feat(asistencia-social): implementar registro y edicion de ficha FIBE (HU-71)
CP-H71-WEB-14	Verificación de análisis estático ESLint en todo el repositorio (npm run lint) y prohibición de next/font/google	Calidad de Código / CI	Estático	Alta	Ejecución de linter institucional ESLint 9 en sgrai-web.	npm run lint y rg -n "next/font/google" src/	0 errores, 0 advertencias de ESLint y ausencia total de next/font/google.	Exit code 0 en npm run lint (0 errores, 0 warnings) y 0 coincidencias de next/font/google.	APROBADO	09/12/2026 20:42	-	feat(asistencia-social): implementar registro y edicion de ficha FIBE (HU-71)
CP-H71-WEB-15	Compilación estricta de tipos TypeScript (npx tsc --noEmit) y build de producción (npm run build)	Integridad / Build	Estático / Build	Crítica	Regeneración de tipos Next.js (npx next typegen) tras cambio de rama.	npx next typegen && npx tsc --noEmit && npm run build	tsc termina con 0 errores y next build --webpack compila todas las rutas del App Router.	tsc retorna exit code 0 y npm run build compila exitosamente las 47 rutas (47/47).	APROBADO	09/12/2026 20:42	-	feat(asistencia-social): implementar registro y edicion de ficha FIBE (HU-71)
CP-H71-WEB-16	Ejecución completa de batería de pruebas automatizadas de regresión (npm test)	Regresión / Suite Global	Unitario / Integración	Crítica	Entorno Vitest v3.2.7 sobre rama feature/H71-registro-ficha-fibe.	npm test (138 archivos de prueba)	100% de archivos y casos de prueba del repositorio aprobados sin regresiones.	138 passed (138) archivos y 1010 passed (1010) pruebas aprobadas en 27.92s.	APROBADO	09/12/2026 20:42	-	feat(asistencia-social): implementar registro y edicion de ficha FIBE (HU-71)
````

---

## 5. Guía de Ejecución Paso a Paso y Evidencias Técnicas Replicables

### 5.1. Pruebas Automatizadas con Vitest (`sgrai-web`)

#### Comando 1: Ejecución específica de pruebas de HU-71 con filtro `-t "HU-71"`
```bash
npm test -- -t "HU-71"
```

**Resultado obtenido en consola:**
```text
 ✓ src/services/__tests__/asistenciaSocialService.test.ts (14 tests | 13 skipped) 15ms
 ✓ src/components/asistencia-social/__tests__/RegistrarFichaFibeModal.test.tsx (3 tests)
 ✓ src/components/asistencia-social/__tests__/AsistenciaSocialTabla.test.tsx (2 tests)

 Test Files  3 passed | 135 skipped (138)
      Tests  6 passed | 1004 skipped (1010)
   Duration  21.68s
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

 ✓ src/services/__tests__/asistenciaSocialService.test.ts (14 tests) 26ms
 ✓ src/hooks/__tests__/useEventosAsistenciaSocial.test.ts (7 tests) 413ms
 ✓ src/components/asistencia-social/__tests__/RegistrarFichaFibeModal.test.tsx (3 tests) 348ms
 ✓ src/components/asistencia-social/__tests__/AsistenciaSocialTabla.test.tsx (2 tests) 412ms
 ✓ src/components/asistencia-social/__tests__/EventoAsistenciaSocialDetalleModal.test.tsx (6 tests) 486ms
 ✓ src/components/asistencia-social/__tests__/AsistenciaSocialClient.test.tsx (7 tests) 572ms

 Test Files  6 passed (6)
      Tests  39 passed (39)
   Duration  2.76s
```

#### Comando 3: Ejecución focalizada de pruebas unitarias de HU-71
```bash
npx vitest run src/components/asistencia-social/__tests__/RegistrarFichaFibeModal.test.tsx src/components/asistencia-social/__tests__/AsistenciaSocialTabla.test.tsx
npx vitest run src/services/__tests__/asistenciaSocialService.test.ts -t "HU-71"
```

**Resultado obtenido en consola:**
```text
 ✓ src/components/asistencia-social/__tests__/RegistrarFichaFibeModal.test.tsx (3 tests) 458ms
   ✓ RegistrarFichaFibeModal (HU-71) > precarga integrantes y nivel de daño preliminar y guarda Ficha FIBE exitosamente 306ms
 ✓ src/components/asistencia-social/__tests__/AsistenciaSocialTabla.test.tsx (2 tests) 540ms
   ✓ AsistenciaSocialTabla — Acciones FIBE (HU-71) > muestra "Registrar Ficha FIBE" en ASIGNADO y "Editar Ficha FIBE" en EN_EVALUACION_FIBE cuando puedeGestionarFibe es true 428ms

 Test Files  2 passed (2)
      Tests  5 passed (5)

 ✓ src/services/__tests__/asistenciaSocialService.test.ts (14 tests | 13 skipped) 14ms
   ✓ asistenciaSocialService > debe registrar la Ficha FIBE (HU-71) con PATCH y manejar errores 403, 404 y 409 12ms
```

#### Comando 4: Suite global de regresión (`npm test`)
```bash
npm test
```

**Resultado obtenido en consola:**
```text
 Test Files  138 passed (138)
      Tests  1010 passed (1010)
   Duration  27.92s
```

---

### 5.2. Análisis Estático, Tipado TypeScript y Build de Producción

#### Comando 5: Verificación de ESLint, TypeScript y Build Webpack
```bash
npm run lint
rm -rf .next && npx next typegen && npx tsc --noEmit
npm run build
```

**Resultados obtenidos en consola:**
```text
> npm run lint
Exit code: 0 (0 errores, 0 warnings)

> npx next typegen && npx tsc --noEmit
Generating route types...
✓ Types generated successfully
Exit code: 0

> npm run build
▲ Next.js 16.3.4 (webpack)
✓ Compiled successfully in 11.8s
✓ Finished TypeScript in 6.9s
✓ Generating static pages using 15 workers (47/47) in 886ms
Exit code: 0
```

*Observación técnica de entorno:* Previo a ejecutar `npx next typegen`, una ejecución directa de `npx tsc --noEmit` falló con 32 errores `TS2307` originados por caché residual en `.next/dev/types/validator.ts` de una rama previa; tras regenerar los tipos de ruta de Next.js en `.next`, la validación concluyó con 0 errores.

---

### 5.3. Verificación del Contrato Backend y Comandos cURL de Integración

Durante la presente auditoría se verificó la suite unitaria del backend asociado (`../api`) para la rama `feature/H71-registro-ficha-fibe` (`3 passed (3)` archivos, `19 passed (19)` pruebas aprobadas en `047_evento_asistencia_social_fibe.test.ts`, `asistencia-social-fibe.test.ts` y `route.test.ts`).

En el entorno de ejecución local al momento de la auditoría, el servidor `sgrai-api` no se encontraba activo en `http://localhost:3001` (`curl: (7) Failed to connect to localhost:3001`) y la instancia local de PostgreSQL en `localhost:5001` mantenía aplicado el esquema de `develop` (hasta `094_indices_filtros_homogeneos_supervisor`, sin las columnas de la migración `047_evento_asistencia_social_fibe`), por lo que la ejecución en vivo contra base de datos queda sujeta al despliegue con migración `047` y fixture `npm run seed:h71`.

A continuación se documentan los comandos cURL replicables conforme al contrato OpenAPI (`src/types/api-generated.d.ts`) y al route handler `PATCH /api/eventos-atp/asistencia-social/[id]/fibe`:

#### Escenario A: Registro oficial de Ficha FIBE sobre caso `ASIGNADO` (`200 OK`)
```bash
curl -i -X PATCH "http://localhost:3001/api/eventos-atp/asistencia-social/77100000-0000-4000-8000-000000000001/fibe" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN_ASISTENTE_SOCIAL>" \
  -H "X-User-Id: 00000000-0000-4000-8000-000000000019" \
  -d '{
    "folioFibe": "fibe-2026-0099",
    "personasAfectadas": 4,
    "nivelDanoVivienda": "MODERADO",
    "observacionesSociales": "Vivienda con filtración severa en techumbre; se coordina entrega de kit básico."
  }'
```

**Estructura esperada según contrato OpenAPI (`RegistrarFichaFibeResponse` — `200 OK`):**
```json
{
  "message": "Ficha FIBE registrada exitosamente en el expediente de asistencia social.",
  "data": {
    "id": "77100000-0000-4000-8000-000000000001",
    "codigo": "AS-H71-0001",
    "estado": "EN_EVALUACION_FIBE",
    "personasAfectadas": 4,
    "folioFibe": "FIBE-2026-0099",
    "nivelDanoVivienda": "MODERADO",
    "observacionesFibe": "Vivienda con filtración severa en techumbre; se coordina entrega de kit básico.",
    "fibeRegistradaEn": "2026-12-09T20:40:00.000Z",
    "fibeRegistradaPorId": "00000000-0000-4000-8000-000000000019"
  }
}
```

#### Escenario B: Conflicto por folio FIBE duplicado (`409 Conflict`)
```bash
curl -i -X PATCH "http://localhost:3001/api/eventos-atp/asistencia-social/77100000-0000-4000-8000-000000000002/fibe" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN_ASISTENTE_SOCIAL>" \
  -H "X-User-Id: 00000000-0000-4000-8000-000000000019" \
  -d '{
    "folioFibe": "FIBE-2026-0001",
    "personasAfectadas": 2,
    "nivelDanoVivienda": "LEVE"
  }'
```

**Estructura esperada según handler `PATCH /api/eventos-atp/asistencia-social/[id]/fibe` (`409 Conflict`):**
```json
{
  "message": "El folio FIBE FIBE-2026-0001 ya se encuentra registrado en otro expediente (AS-H71-0003)."
}
```

#### Escenario C: Denegación de acceso sin permiso `asistencia_social:fibe:gestionar` (`403 Forbidden`)
```bash
curl -i -X PATCH "http://localhost:3001/api/eventos-atp/asistencia-social/77100000-0000-4000-8000-000000000001/fibe" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN_ENCARGADO>" \
  -H "X-User-Id: 00000000-0000-4000-8000-000000000003" \
  -d '{
    "folioFibe": "FIBE-2026-0100"
  }'
```

**Estructura esperada según handler (`403 Forbidden`):**
```json
{
  "message": "Acceso denegado. Se requiere el permiso 'asistencia_social:fibe:gestionar'."
}
```

#### Escenario D: Validación de entrada inválida en Zod (`400 Bad Request`)
```bash
curl -i -X PATCH "http://localhost:3001/api/eventos-atp/asistencia-social/77100000-0000-4000-8000-000000000001/fibe" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN_ASISTENTE_SOCIAL>" \
  -H "X-User-Id: 00000000-0000-4000-8000-000000000019" \
  -d '{
    "folioFibe": "FIBE 2026/01",
    "personasAfectadas": -1
  }'
```

**Estructura esperada según handler (`400 Bad Request`):**
```json
{
  "message": "Datos de Ficha FIBE inválidos.",
  "errors": [
    {
      "campo": "folioFibe",
      "mensaje": "El folio oficial de Ficha FIBE debe ser alfanumérico (solo letras, números y guiones)"
    },
    {
      "campo": "personasAfectadas",
      "mensaje": "La cantidad de integrantes familiares evaluados no puede ser negativa"
    }
  ]
}
```

---

## 6. Matriz de Trazabilidad de Criterios de Aceptación (HU-71)

| Criterio de Aceptación (CA) | Casos de Prueba Asociados | Estado Inicial | Observación Técnica de QA |
| :--- | :--- | :---: | :--- |
| **CA-1:** En la consola de Asistencia Social (`/gestion/asistente-social`), los casos asignados deben presentar la acción `'Registrar Ficha FIBE'`. | `CP-H71-WEB-01`, `CP-H71-WEB-02`, `CP-H71-WEB-03`, `BUG-H71-WEB-02` | **Observado** | `AsistenciaSocialTabla` muestra `'Registrar Ficha FIBE'` en `ASIGNADO` y `'Editar Ficha FIBE'` en `EN_EVALUACION_FIBE`, pero `AsistenciaSocialClient` omite la validación estricta por permiso cuando el rol es `Asistente Social` o `Administrador`. |
| **CA-2:** El formulario debe capturar: `folio_fibe` (obligatorio, alfanumérico), `personas_afectadas`, Nivel de daño en vivienda (`Leve`, `Moderado`, `Mayor no habitable`, `Destrucción total`) y Observaciones sociales de la emergencia. | `CP-H71-WEB-05`, `CP-H71-WEB-06`, `CP-H71-WEB-07`, `BUG-H71-WEB-01`, `BUG-H71-WEB-04`, `BUG-H71-WEB-05` | **Incumplido** | Falta el soporte de los niveles `Mayor no habitable` y `Destrucción total` en el catálogo y esquema (`BUG-H71-WEB-01`). `folioFibe`, `personasAfectadas` y `observacionesSociales` operan correctamente; faltan mejoras de estándar UI (`BUG-H71-WEB-04`) y limpieza de errores (`BUG-H71-WEB-05`). |
| **CA-3:** Al guardar, el registro en `evento_asistencia_social` debe actualizarse y transicionar a estado `EN_EVALUACION_FIBE`. | `CP-H71-WEB-08`, `CP-H71-WEB-09`, `CP-H71-WEB-12`, `CP-H71-WEB-13`, `BUG-H71-WEB-03` | **Observado** | La transición de estado a `EN_EVALUACION_FIBE` y actualización reactiva en tabla y Socket.io funcionan correctamente; sin embargo, `EventoAsistenciaSocialDetalleModal` oculta el nuevo `personasAfectadas` cuando existe desglose familiar preliminar (`BUG-H71-WEB-03`). |
| **CA-4:** Se debe validar que el `folio_fibe` sea único en el sistema para evitar duplicidad de registros. | `CP-H71-WEB-10`, `CP-H71-WEB-13` | **Cumple** | El servicio captura el `409 Conflict` y asigna `fieldErrors.folioFibe`; el modal marca el input con `aria-invalid="true"` y despliega el error junto al campo. Validado unitariamente en backend y frontend (pendiente prueba E2E con BD migrada). |
| **CA-5:** El endpoint `PATCH /api/eventos-atp/asistencia-social/{id}/fibe` debe exigir permiso `asistencia_social:fibe:gestionar`. | `CP-H71-WEB-04`, `CP-H71-WEB-11`, `BUG-H71-WEB-02` | **Observado** | El endpoint OpenAPI y el servicio manejan `403 Forbidden`, pero la capa UI en `AsistenciaSocialClient.tsx` permite bypass por rol sin exigir efectivamente el permiso `asistencia_social:fibe:gestionar` (`BUG-H71-WEB-02`). |

