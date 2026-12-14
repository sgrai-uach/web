# Informe de Auditoría Técnica y Casos de Prueba (QA): HU-46 — Exportar Reporte Consolidado SENAPRED (Informe Alfa 37G)

> **Documento Oficial de Aseguramiento de Calidad (QA) — Frontend Web**  
> **Proyecto:** Sistema de Gestión de Recursos para Atención de Incidentes (SGRAI) — Dirección de Gestión de Riesgos de Desastres, Municipalidad de Valdivia.  
> **Módulo:** Supervisión Estratégica / Reportería Oficial SENAPRED (`sgrai-web` — `/gestion/reportes` y acceso integrado desde `/gestion/dashboard`).  
> **Historia de Usuario:** HU-46 (Issue #62) — *"Como Supervisor Quiero generar y exportar un reporte consolidado de gestión en el formato estandarizado Informe Alfa 37G exigido por SENAPRED Para cumplir oportunamente con las obligaciones de reportería oficial ante el organismo nacional de emergencias sobre incidentes, damnificados y recursos comunales movilizados."*  
> **Desarrollador Asignado:** Cristóbal Veas (`zetastormy`)  
> **Servicio Web Auditado:** `sgrai-web` (Next.js 16.3.4 App Router + React 19.2.8 + TypeScript 5 + Vitest v3.2.7 + Testing Library + `openapi-fetch` + CSS Modules).  
> **Rama Git Evaluada:** `feature/h46-exportar-reporte-senapred`  
> **Commits Evaluados (Conventional Commits):**  
> * `feat(supervisor): implementar modulo /gestion/reportes para exportar Informe Alfa 37G SENAPRED con openapi-fetch (H46)`  
> * `docs(manuals): agregar manual de usuario de exportacion SENAPRED Informe Alfa 37G y actualizar arquitectura (H46)`  
> * `docs(manuals): actualizar descripcion de seccion VI y fecha de emision destacada en manual H46`  
>  
> **Fecha de Auditoría Inicial QA:** 14 de Diciembre de 2026 11:10 (`America/Santiago`).  
> **Estado de Certificación:** **RECHAZADO EN AUDITORÍA INICIAL (`CHANGES REQUESTED`) — 5 DEFECTOS ABIERTOS (1 CRÍTICO, 2 ALTOS, 2 MEDIOS)**.

---

## 1. Resumen Ejecutivo de Auditoría Técnica

La presente auditoría evalúa la implementación de la historia de usuario **HU-46** en el cliente web institucional (`sgrai-web`), abarcando la ruta protegida `/gestion/reportes`, el formulario `FormularioInformeAlfa`, la capa de acceso tipada `reportesService` (`GET /api/reportes/senapred/alfa37g` vía `openapi-fetch` con `parseAs: 'blob'`), la integración con filtros transversales H51 (`URLSearchParams`), los controles RBAC (`reportes:senapred:exportar`), la navegación en `AppSidebar` / `GestionModulosGrid` / `/gestion/dashboard`, la alineación con el contrato OpenAPI `0.13.0` en vivo (`http://localhost:3001/openapi.json`) y el cumplimiento de estándares `AGENTS.md` y `GEMINI.md`.

| Métrica de Calidad | Resultado Auditoría Inicial (`14/12/2026 11:10`) | Observaciones Técnicas |
|---|:---:|---|
| **Total de Ítems Evaluados en Matriz** | **19** | **5** Defectos Reales Abiertos (`BUG-H46-WEB-01` a `BUG-H46-WEB-05`) + **14** Casos Funcionales, Contractuales, RBAC, UI e Integración |
| **Casos Aprobados (`APROBADO`)** | **14 / 19 (`73.7%`)** | Flujos principales de exportación PDF/CSV, descarga Blob, folio de auditoría, validación 366 días y contrato OpenAPI conformes |
| **Defectos Abiertos (`ABIERTO`)** | **5 / 19 (`26.3%`)** | **1 Crítico** (conflictos Gitflow con `origin/develop`), **2 Altos** (bloqueo RBAC a `ADMIN` y fallbacks de sesión/permisos; precarga URL parcial `fechaHasta` y sincronización de formulario/catálogo ATP), **2 Medios** (`erroresCampo`/header legacy `x-user-id`/`try-finally` y estándar `<h3>`/warnings `act`/documentación H46) |
| **Casos Bloqueados (`BLOQUEADO`)** | **0** | Entorno local de pruebas, build y servidor `sgrai-api` (`http://localhost:3001`) operativos |
| **Pruebas Filtradas HU-46 (`npm test -- --run -t "H46"`)** | **7/7 tests pass (`2` archivos)** | `reportesService.test.ts` (`3/3`) y `ReportesSenapredPage.test.tsx` (`4/4`, con **2 warnings `act(...)`** en stderr) |
| **Suites Relacionadas H46 (`4` archivos)** | **23/23 tests pass** | `reportesService.test.ts` (`3`), `ReportesSenapredPage.test.tsx` (`4`), `GestionComponents.test.tsx` (`8`), `AppSidebar.test.tsx` (`8`) |
| **Suite Global Vitest (`npm test`)** | **187/187 archivos (`1430/1430`) con `--maxWorkers=2`** | En corrida con concurrencia por defecto (`187` archivos), `MisionDetalleModal.test.tsx > BUG-H25-WEB-04` registró 1 timeout puntual de `5000 ms`, aprobando posteriormente en aislamiento (`267 ms`) y con `--maxWorkers=2` (`102.25 s`) |
| **Análisis Estático ESLint (`npx eslint` H46 / `npm run lint`)** | **0 errores / 0 warnings H46** | `npm run lint` global finaliza con `0` errores (`5` warnings preexistentes en `IncidenteMisionesSection.tsx` y `useIncidentesKanban.test.ts`) |
| **Chequeo de Tipos y Build (`tsc --noEmit` + `npm run build`)** | **0 errores tras limpiar `.next`** | Sin limpiar caché `.next` previa arrojó `4` errores `TS2307` sobre rutas de `develop` (`supervisor/incidentes`, `supervisor/mapa`); tras `rm -rf .next && npx next typegen`, `tsc --noEmit` y `next build --webpack` compilan `54/54` rutas con `0` errores |
| **Fuentes Locales (`AGENTS.md § 1`)** | **Cumple (`0` ocurrencias)** | `grep -rn "next/font/google" src` retorna `OK: sin Google Fonts` |
| **Contrato OpenAPI en Vivo (`http://localhost:3001/openapi.json`)** | **Alineado (`0` diffs contra rama API H46)** | `openapi-typescript` contra `:3001` produce `0` diferencias frente a `src/types/api-generated.d.ts` (se requiere consolidación con `develop` al resolver `BUG-H46-WEB-01`) |
| **Sincronización Gitflow (`origin/develop`)** | **Bloqueado (`110` commits atrás / `8` conflictos)** | Rama creada sobre `feature/h45-dashboard-estadistico-supervisor`; `git merge-tree --write-tree origin/develop HEAD` falla con `EXIT:1` y **8 conflictos de contenido** |

---

## 2. Registro Técnico de Defectos Detectados

| ID Defecto | Descripción Técnica del Defecto | Severidad | Archivo(s) Afectado(s) | Fecha Detección | Estado | Solución / Commit | Fecha Re-Test |
|---|---|:---:|---|:---:|:---:|---|:---:|
| `BUG-H46-WEB-01` | **Desfase Gitflow respecto a `origin/develop` (`110` commits atrás, `10` adelante) con `8` conflictos reales de fusión y omisión de correcciones de `develop`:** La rama `feature/h46-exportar-reporte-senapred` parte de `feature/h45-dashboard-estadistico-supervisor` y no de `develop`, dejando fuera vistas H47 (`/gestion/supervisor/incidentes`), H49 (`/gestion/supervisor/mapa`) y la validación JWT en `src/proxy.ts`. `git merge-tree` falla con conflictos en 8 archivos compartidos. | Crítica | `docs/design/components.md`, `src/components/common/AccesoDenegadoState.tsx`, `src/components/gestion/GestionModulosGrid.tsx`, `src/components/layout/__tests__/AppSidebar.test.tsx`, `src/components/layout/navItems.ts`, `src/services/__tests__/misionesService.test.ts`, `src/services/incidentesService.ts`, `src/types/api-generated.d.ts` | 14/12/2026 11:10 | `ABIERTO` | Pendiente (Rechazado en Code Review) | (Pendiente) |
| `BUG-H46-WEB-02` | **Bloqueo RBAC indebido al perfil `Administrador` (`ADMIN`) y omisión en catálogos/fallbacks de permisos:** `reportes/page.tsx` (líneas 23–24, 80, 118), `GestionModulosGrid.tsx` (líneas 224–226, 276–278) y `dashboard/page.tsx` (línea 173) verifican solo `tienePermiso('reportes:senapred:exportar')` sin validar `usuario?.rolCodigo === 'ADMIN'`. En `AuthContext.tsx` (líneas 112 y 151), `sincronizarPermisosRol` consulta `GET /api/seguridad/roles/{id}` y sobrescribe los permisos del login; en vivo contra `:3001`, el detalle del rol `ADMIN` (`20000000-0000-4000-8000-000000000001`) devuelve `38` permisos sin `reportes:senapred:exportar`, por lo que `AppSidebar` muestra el enlace al `ADMIN` pero `/gestion/reportes` lo bloquea con `AccesoDenegadoState` (enmascarado en tests por mocks con bypass `ADMIN`). Adicionalmente, `SimulatedSessionContext.tsx` (`obtenerPermisosFallback`), `src/types/seguridad.ts` (`PERMISOS_SISTEMA`) y `src/services/seguridadService.ts` (`PERMISOS_DEFAULT_SISTEMA`) omiten `reportes:senapred:exportar`. | Alta | `src/app/(gestion)/gestion/reportes/page.tsx`, `src/app/(gestion)/gestion/dashboard/page.tsx`, `src/components/gestion/GestionModulosGrid.tsx`, `src/context/SimulatedSessionContext.tsx`, `src/types/seguridad.ts`, `src/services/seguridadService.ts`, `src/components/supervisor/reportes/__tests__/ReportesSenapredPage.test.tsx` | 14/12/2026 11:10 | `ABIERTO` | Pendiente (Rechazado en Code Review) | (Pendiente) |
| `BUG-H46-WEB-03` | **Precarga inválida con `fechaHasta` aislado en URL, falta de resincronización ante cambios de `searchParams` y desincronización de `eventoAtpId` en selector:** (1) Cuando el usuario navega desde vistas con `BarraFiltrosSupervisor` aplicando únicamente `fechaHasta` de un período anterior (ej. `?fechaHasta=2026-11-15`), `reportes/page.tsx` (líneas 94–97) rellena `fechaDesdeInicial` con el primer día del mes actual (`2026-12-01`), generando `fechaDesde > fechaHasta` y abriendo el formulario bloqueado con alerta de error. (2) `FormularioInformeAlfa` inicializa `useState(...)` sin `key` ni sincronización ante mutaciones posteriores de `searchParams`. (3) `reportes/page.tsx` (línea 47) limita la carga a `listarEventosAtp({ limit: 100 })` sin aviso de error si falla (`setEventosAtp([])` silencioso); si `eventoAtpId` inicial no existe en las opciones cargadas, el `<select>` muestra `"Consolidado general (sin filtro ATP)"` mientras el estado React mantiene y envía el UUID oculto. | Alta | `src/app/(gestion)/gestion/reportes/page.tsx`, `src/components/supervisor/reportes/FormularioInformeAlfa.tsx` | 14/12/2026 11:10 | `ABIERTO` | Pendiente (Rechazado en Code Review) | (Pendiente) |
| `BUG-H46-WEB-04` | **Descarte de `erroresCampo` en UI ante `400`, ausencia de `try/finally` en envío, cabecera obsoleta `x-user-id` y silencio ante falla del catálogo ATP:** `FormularioInformeAlfa.tsx` (líneas 297–302) ignora `resultado.erroresCampo` que `reportesService.ts` extrae del backend en HTTP `400`, mostrando solo el mensaje genérico; en `manejarExportar` (líneas 111–126) `setExportando(false)` carece de bloque `finally`; y `reportesService.ts` (línea 142) continúa enviando la cabecera legacy `x-user-id` no declarada en el contrato OpenAPI de `/api/reportes/senapred/alfa37g`. | Media | `src/components/supervisor/reportes/FormularioInformeAlfa.tsx`, `src/services/reportesService.ts`, `src/app/(gestion)/gestion/reportes/page.tsx` | 14/12/2026 11:10 | `ABIERTO` | Pendiente (Rechazado en Code Review) | (Pendiente) |
| `BUG-H46-WEB-05` | **Incumplimiento de estándar `<Heading>` (`GEMINI.md § 3`), 2 warnings `act(...)` en Vitest, brecha de cobertura unitaria y carencia de capturas/enlace roto en manual H46:** (1) `FormularioInformeAlfa.tsx` (líneas 378, 391, 404, 417) usa cuatro etiquetas nativas `<h3>` en lugar de `<Heading>`. (2) `ReportesSenapredPage.test.tsx` emite 2 warnings `An update to ReportesSenapredContenido inside a test was not wrapped in act(...)` al no esperar la resolución de `listarEventosAtp`; además faltan pruebas para `src/types/reportesSenapred.ts` y el botón `Exportar Alfa 37G` en `DashboardPage.test.tsx`. (3) `docs/manuals/H46-exportar-reporte-senapred.md` omite capturas en `docs/manuals/assets/H46-exportar-reporte-senapred/` (`GEMINI.md § 7`) y enlaza a `../../../api/docs/api/reporteria-y-analitica.md`, ruta rota fuera del repositorio `sgrai-web`. | Media | `src/components/supervisor/reportes/FormularioInformeAlfa.tsx`, `src/components/supervisor/reportes/__tests__/ReportesSenapredPage.test.tsx`, `src/components/supervisor/dashboard/__tests__/DashboardPage.test.tsx`, `docs/manuals/H46-exportar-reporte-senapred.md` | 14/12/2026 11:10 | `ABIERTO` | Pendiente (Rechazado en Code Review) | (Pendiente) |

---

## 3. Matriz Consolidada de Casos de Prueba (13 Columnas)

| ID Caso | Título del Caso de Prueba | Tipo de Prueba | Nivel | Prioridad | Precondición | Datos de Prueba (Payload / Headers / Query) | Resultado Esperado | Resultado Obtenido | Estado | Fecha / Hora Ejecución | Fecha / Hora Re-Test | Solución / Commit |
|---|---|---|---|---|---|---|---|---|:---:|:---:|:---:|---|
| `BUG-H46-WEB-01` | Sincronización Gitflow de `feature/h46-exportar-reporte-senapred` contra `origin/develop` sin conflictos de fusión | Integración / Gitflow | Repositorio / CI | Crítica | Rama `feature/h46-exportar-reporte-senapred` comparada frente a `origin/develop` | `git rev-list --left-right --count origin/develop...HEAD` y `git merge-tree --write-tree origin/develop HEAD` | Fusión limpia (`exit 0`, 0 conflictos) integrando H47, H49, `src/proxy.ts` y contratos recientes de `develop` junto a `/gestion/reportes` | Rama `110` commits atrás de `origin/develop`; `merge-tree` falla con `EXIT:1` y `8` conflictos en `components.md`, `AccesoDenegadoState.tsx`, `GestionModulosGrid.tsx`, `AppSidebar.test.tsx`, `navItems.ts`, `misionesService.test.ts`, `incidentesService.ts` y `api-generated.d.ts` | **ABIERTO** | 14/12/2026 11:10 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H46-WEB-02` | Autorización consistente de perfil `Administrador` (`ADMIN`) y disponibilidad de `reportes:senapred:exportar` en sesión simulada y catálogo de seguridad | Seguridad / RBAC | Página / Contexto | Alta | Usuario `ADMIN` autenticado vía `AuthContext` (con `GET /api/seguridad/roles/{id}` retornando 38 permisos sin `reportes:senapred:exportar`) y entorno con `SimulatedSessionContext` | Sesión `admin@valdivia.cl` (`rolCodigo: 'ADMIN'`) accediendo a `/gestion`, `/gestion/dashboard` y `/gestion/reportes`; inspección de `obtenerPermisosFallback`, `PERMISOS_SISTEMA` y `PERMISOS_DEFAULT_SISTEMA` | El `ADMIN` ve la tarjeta en `GestionModulosGrid`, el botón en Dashboard y accede sin bloqueo a `/gestion/reportes`; los fallbacks y constantes del sistema declaran `reportes:senapred:exportar` | En vivo, `GET /api/seguridad/roles/20000000-0000-4000-8000-000000000001` omite `reportes:senapred:exportar`; `AuthContext` sobrescribe permisos de login y `reportes/page.tsx` bloquea al `ADMIN` con `AccesoDenegadoState`; `SimulatedSessionContext`, `seguridad.ts` y `seguridadService.ts` omiten el permiso | **ABIERTO** | 14/12/2026 11:10 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H46-WEB-03` | Precarga coherente de fechas desde URL con `fechaHasta` aislado, resincronización por `searchParams` y manejo de `eventoAtpId` fuera de catálogo/fallo | Funcional / Estado | Página / Formulario | Alta | Navegación a `/gestion/reportes` con `?fechaHasta=2026-11-15` (sin `fechaDesde`), cambio dinámico de `searchParams` o `listarEventosAtp` fallido/paginado con `eventoAtpId` en URL | Query `?fechaHasta=2026-11-15`; navegación entre URLs con distinto `delegacionId`; fallo en `listarEventosAtp({ limit: 100 })` con `eventoAtpId` activo | Derivar un `fechaDesde` válido relativo a `fechaHasta` si falta inicio, actualizar estado del formulario ante cambios de URL y notificar o preservar visualmente si el ATP no figura en los 100 primeros o falla su carga | Con `?fechaHasta=2026-11-15`, `fechaDesdeInicial` cae a `2026-12-01` produciendo rango invertido bloqueado; `useState` no sincroniza cambios de URL; `listarEventosAtp` silencia errores y `<select>` muestra `"Consolidado general"` mientras envía el UUID oculto | **ABIERTO** | 14/12/2026 11:10 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H46-WEB-04` | Despliegue de `erroresCampo` ante HTTP `400`, protección `try/finally` al exportar, eliminación de cabecera legacy `x-user-id` y aviso ante falla de catálogo ATP | Resiliencia / DAL | Servicio / Componente | Media | Error HTTP `400` con arreglo `errors` desde `sgrai-api`, excepción en servicio o falla de `listarEventosAtp` | Respuesta `400 { message: '...', errors: [{ campo: 'fechaHasta', mensaje: '...' }] }`; inspección de headers en `reportesService.ts` | Renderizar detalle `erroresCampo` bajo el banner de alerta, restaurar `exportando` en `finally`, omitir cabecera obsoleta `x-user-id` y notificar falla en carga de Eventos ATP | `FormularioInformeAlfa` descarta `resultado.erroresCampo` y carece de `try/finally`; `reportesService.ts` envía `'x-user-id': userId`; `page.tsx` oculta errores de `listarEventosAtp` | **ABIERTO** | 14/12/2026 11:10 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H46-WEB-05` | Cumplimiento de `<Heading>` (`GEMINI.md § 3`), eliminación de warnings `act(...)` en Vitest, cobertura unitaria H46 y capturas/enlace válido en manual | Estándares / Pruebas / Docs | UI / Tests / Docs | Media | Revisión estática de `FormularioInformeAlfa.tsx`, ejecución Vitest de `ReportesSenapredPage.test.tsx`, `DashboardPage.test.tsx` y auditoría de `docs/manuals/H46-exportar-reporte-senapred.md` | `npm test -- --run src/components/supervisor/reportes/__tests__/ReportesSenapredPage.test.tsx`; inspección de `<h3>`, `docs/manuals/assets/` y enlaces | Uso exclusivo de `<Heading>`, `0` warnings `act(...)`, tests para `reportesSenapred.ts` y botón H46 en Dashboard, capturas en `docs/manuals/assets/H46-exportar-reporte-senapred/` y enlaces válidos | Existen 4 `<h3>` nativos en `FormularioInformeAlfa.tsx`; `ReportesSenapredPage.test.tsx` arroja 2 warnings `act(...)`; faltan tests para `reportesSenapred.ts` y botón Dashboard; sin carpeta de capturas y con enlace roto `../../../api/...` | **ABIERTO** | 14/12/2026 11:10 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `CP-H46-WEB-01` | Renderizado del módulo `/gestion/reportes` para `SUPERVISOR` con permiso `reportes:senapred:exportar`, formulario Alfa 37G y estructura oficial (CA-1) | Funcional / UI | Página / Componente | Crítica | Sesión activa de `Supervisor Estratégico` con `reportes:senapred:exportar` | Navegar a `/gestion/reportes` | Muestra breadcrumb `Gestión > Supervisión > Reportes SENAPRED`, título con chip `Informe Alfa 37G`, formulario de exportación y panel lateral de estructura oficial (Secciones II–V + aviso de auditoría) | Renderiza correctamente la página completa, formulario y bloque de estructura oficial sin errores (`ReportesSenapredPage.test.tsx`) | **APROBADO** | 14/12/2026 11:10 | - | feat(supervisor): implementar modulo /gestion/reportes para exportar Informe Alfa 37G SENAPRED con openapi-fetch (H46) |
| `CP-H46-WEB-02` | Bloqueo perimetral en cliente mediante `AccesoDenegadoState` cuando el usuario carece de `reportes:senapred:exportar` (CA-1, CA-6) | Seguridad / RBAC | Página | Crítica | Usuario `SUPERVISOR` u otro rol sin `reportes:senapred:exportar` (ej. solo `dashboard:estadisticas:leer`) | Render de `SupervisorReportesPage` con `permisos: ['dashboard:estadisticas:leer']` | Despliega `AccesoDenegadoState` indicando permiso requerido (`Exportación de Reportes Oficiales SENAPRED (Informe Alfa 37G)`), omite el botón `Exportar SENAPRED` y evita consultar `listarEventosAtp` | Pantalla `Acceso Restringido` visible, botón ausente en DOM y cero llamadas a `listarEventosAtp` (`ReportesSenapredPage.test.tsx` test 1/4) | **APROBADO** | 14/12/2026 11:10 | - | feat(supervisor): implementar modulo /gestion/reportes para exportar Informe Alfa 37G SENAPRED con openapi-fetch (H46) |
| `CP-H46-WEB-03` | Visibilidad condicional de accesos H46 en `AppSidebar`, `GestionModulosGrid` y botón `Exportar Alfa 37G` en `/gestion/dashboard` (CA-1, CA-6) | Navegación / RBAC | Layout / Portal | Alta | Usuario `SUPERVISOR` con `reportes:senapred:exportar` y usuario sin el permiso | Inspección de `navItems.ts`, `GestionModulosGrid.tsx`, `dashboard/page.tsx`, `AppSidebar.test.tsx` y `GestionComponents.test.tsx` | `AppSidebar` muestra `Reportes SENAPRED` en grupo `Estratégico` (preservando filtros H51); `GestionModulosGrid` despliega tarjeta `Reportes SENAPRED (Alfa 37G)` y acción secundaria en Dashboard; `/gestion/dashboard` muestra botón `Exportar Alfa 37G` | Enlaces y permisos verificados en `AppSidebar.test.tsx` (`8/8` pass) y `GestionComponents.test.tsx` (`8/8` pass) y en código de `dashboard/page.tsx` | **APROBADO** | 14/12/2026 11:10 | - | feat(supervisor): implementar modulo /gestion/reportes para exportar Informe Alfa 37G SENAPRED con openapi-fetch (H46) |
| `CP-H46-WEB-04` | Selección de período obligatorio con atajos rápidos (`Hoy`, `Últimos 7 días`, `Mes actual`, `Trimestre`, `Personalizado`) y filtros opcionales Delegación/ATP (CA-2) | Funcional / Formularios | Componente | Crítica | Usuario autorizado en `/gestion/reportes` con catálogos cargados | Selección de atajos temporales, `Delegación Norte` (`30000000-0000-4000-8000-000000000001`), `ATP-2026-01` y radio `PDF`/`CSV` | Atajos calculan rango calendario en zona Chile; Delegación y Evento ATP permiten selección opcional o valor vacío (`Todas las delegaciones comunales` / `Consolidado general`) | Comportamiento de inputs, selectores opcionales, `SegmentedButtonGroup` y `radiogroup` de formato verificados en `FormularioInformeAlfa.tsx` y `reportesSenapred.ts` | **APROBADO** | 14/12/2026 11:10 | - | feat(supervisor): implementar modulo /gestion/reportes para exportar Informe Alfa 37G SENAPRED con openapi-fetch (H46) |
| `CP-H46-WEB-05` | Precarga automática de rango completo, delegación y Evento ATP desde `URLSearchParams` (integración H51) (CA-2) | Integración / Navegación | Página / Filtros | Alta | Navegación hacia `/gestion/reportes` con query string transversal completa desde Misiones o Dashboard | `?fechaDesde=2026-10-01&fechaHasta=2026-10-31&delegacionId=30000000-0000-4000-8000-000000000001&eventoAtpId=50000000-0000-4000-8000-000000000001` | Los campos `Fecha desde`, `Fecha hasta`, `Delegación municipal` y `Evento ATP` se precargan con los valores válidos de la URL y los envían al exportar | Precarga y envío exacto de parámetros hacia `exportarInformeAlfa37g` verificados en `ReportesSenapredPage.test.tsx` (test 2/4) | **APROBADO** | 14/12/2026 11:10 | - | feat(supervisor): implementar modulo /gestion/reportes para exportar Informe Alfa 37G SENAPRED con openapi-fetch (H46) |
| `CP-H46-WEB-06` | Validación en cliente de período obligatorio, fechas calendario reales, inversión `Desde > Hasta` y límite máximo de `366` días (CA-2) | Validación / Negocio | Componente / Utilidad | Crítica | Formulario montado en `/gestion/reportes` | `fechaDesde=2025-01-01&fechaHasta=2026-06-01` (> 366 días); además validación de fechas vacías o `Desde > Hasta` | Muestra alerta accesible `role="alert"` (`El rango de fechas no puede superar los 366 días.`) y deshabilita botón `Exportar SENAPRED` impidiendo llamadas a la API | Alerta renderizada, botón `disabled` y cero llamadas a `exportarInformeAlfa37g` verificados en `ReportesSenapredPage.test.tsx` (test 3/4) | **APROBADO** | 14/12/2026 11:10 | - | feat(supervisor): implementar modulo /gestion/reportes para exportar Informe Alfa 37G SENAPRED con openapi-fetch (H46) |
| `CP-H46-WEB-07` | Restablecimiento de filtros y formato mediante el botón `Restablecer filtros` (CA-2) | Usabilidad / Flujo | Componente | Media | Formulario con filtros modificados, formato `csv` o tarjeta de resultado previo visible | Clic en botón `Restablecer filtros` | Restaura fechas a `mes_actual`, limpia `delegacionId` y `eventoAtpId`, selecciona formato `pdf` y oculta la tarjeta de resultado previo | Lógica `manejarRestablecer` verificada en `FormularioInformeAlfa.tsx` (líneas 95–103) | **APROBADO** | 14/12/2026 11:10 | - | feat(supervisor): implementar modulo /gestion/reportes para exportar Informe Alfa 37G SENAPRED con openapi-fetch (H46) |
| `CP-H46-WEB-08` | Exportación en formato `PDF Formal` (`GET /api/reportes/senapred/alfa37g`), descarga de Blob en navegador y exhibición de Folio de Auditoría (CA-3, CA-5) | Funcional / Integración | DAL / UI | Crítica | Sesión autenticada con JWT válido y rango válido | `{ fechaDesde: '2026-10-01', fechaHasta: '2026-10-31', formato: 'pdf' }` con `Content-Disposition` y `X-Reporte-Auditoria-Id: aud-uuid-123` | `apiClient.GET` invoca `/api/reportes/senapred/alfa37g` con `parseAs: 'blob'`, dispara clic en enlace temporal `<a download>` con nombre oficial y retorna `auditoriaId` | Descarga disparada (`clickSpy` 1 vez), `nombreArchivo` exacto y `auditoriaId: 'aud-uuid-123'` verificados en `reportesService.test.ts` (test 2/3) | **APROBADO** | 14/12/2026 11:10 | - | feat(supervisor): implementar modulo /gestion/reportes para exportar Informe Alfa 37G SENAPRED con openapi-fetch (H46) |
| `CP-H46-WEB-09` | Exportación en formato `CSV / Excel UTF-8` (`formato=csv`), parseo de cabeceras `filename*` / `filename` y despliegue de confirmación (CA-3, CA-5) | Funcional / Integración | DAL / UI | Crítica | Formulario en `/gestion/reportes` con formato `CSV / Excel UTF-8` seleccionado | `attachment; filename*=UTF-8''informe%20alfa.csv` y `formato: 'csv'` | Parseo RFC 5987 (`UTF-8''...`), descarga `.csv` y despliegue en `successCard` del nombre de archivo, folio `aud-9999-8888`, período y formato `CSV` | Parseo y flujo completo verificados en `reportesService.test.ts` (test 1/3) y `ReportesSenapredPage.test.tsx` (test 2/4) | **APROBADO** | 14/12/2026 11:10 | - | feat(supervisor): implementar modulo /gestion/reportes para exportar Informe Alfa 37G SENAPRED con openapi-fetch (H46) |
| `CP-H46-WEB-10` | Captura y despliegue de errores HTTP (`400`, `401`, `403`, `404`) y fallos de red en `reportesService` y `FormularioInformeAlfa` (CA-3) | Resiliencia / Errores | DAL / Componente | Alta | Respuesta de error HTTP o caída de red al invocar `exportarInformeAlfa37g` | Mocks `403`, `400 { message: 'Rango inválido' }` y `Network down` en `reportesService.test.ts`; rechazo `403` en `ReportesSenapredPage.test.tsx` | Retorna `{ exito: false, codigoError, mensaje }` legible en español y despliega banner `role="alert"` sin romper la interfaz | Manejo de `403`, `400` y error de red aprobado en `reportesService.test.ts` (test 3/3) y `ReportesSenapredPage.test.tsx` (test 4/4) | **APROBADO** | 14/12/2026 11:10 | - | feat(supervisor): implementar modulo /gestion/reportes para exportar Informe Alfa 37G SENAPRED con openapi-fetch (H46) |
| `CP-H46-WEB-11` | Alineación tipada entre `src/types/api-generated.d.ts` y el contrato OpenAPI `0.13.0` en vivo (`http://localhost:3001/openapi.json`) (CA-3) | Contrato OpenAPI | Tipos / DAL | Crítica | Servidor `sgrai-api` activo en `http://localhost:3001/openapi.json` | `npx openapi-typescript http://localhost:3001/openapi.json -o /tmp/openapi-live.d.ts && diff -u src/types/api-generated.d.ts /tmp/openapi-live.d.ts` | Cero diferencias entre el contrato publicado y los tipos locales para `/api/reportes/senapred/alfa37g`, `FormatoSenapred` y `ExportarSenapredAlfa37gQuery` | `diff -u` finaliza con `Exit code: 0` y `0` líneas divergentes frente al spec OpenAPI `0.13.0` en `:3001` | **APROBADO** | 14/12/2026 11:10 | - | feat(supervisor): implementar modulo /gestion/reportes para exportar Informe Alfa 37G SENAPRED con openapi-fetch (H46) |
| `CP-H46-WEB-12` | Validación en vivo de generación PDF/CSV con las 6 secciones oficiales Alfa 37G, filtros territoriales/ATP y auditoría persistente (`X-Reporte-Auditoria-Id`) (CA-3, CA-4, CA-5) | Integración E2E / API | API HTTP | Crítica | `sgrai-api` y PostgreSQL en ejecución con migración `096` aplicada y usuario `supervisor@valdivia.cl` | `GET /api/reportes/senapred/alfa37g` en `:3001` para `formato=pdf`, `formato=csv`, `delegacionId=3000...0001` y `eventoAtpId=52d1ce84-...` | HTTP `200 OK`, headers `Content-Disposition`, `X-Reporte-Auditoria-Id` (UUID), `Access-Control-Expose-Headers` y documento con Secciones I–VI (Resumen Eventos, Catastro Personas/Familias, Viviendas Daño Menor/Mayor, Recursos/Cuadrillas y Datos Emisión/Auditoría) | Verificado en vivo vía `curl`: PDF (`17083` bytes) y CSV UTF-8 BOM (`2781` bytes) con folios UUID `5a07efd6-...` y `11ce932c-...`, filtros `del-norte` (`3782` bytes) y `atp-2026-mayo` (`2677` bytes) | **APROBADO** | 14/12/2026 11:10 | - | feat(supervisor): implementar modulo /gestion/reportes para exportar Informe Alfa 37G SENAPRED con openapi-fetch (H46) |
| `CP-H46-WEB-13` | Verificación en vivo de control RBAC (`401` / `403`) y validaciones de entrada (`400` / `404`) en `GET /api/reportes/senapred/alfa37g` (CA-6) | Seguridad / API | API HTTP | Crítica | `sgrai-api` activo en `:3001` con usuarios `callcenter@valdivia.cl` y `admin@valdivia.cl` | Peticiones `curl` sin token (`401`), con JWT `Call Center` (`403`), fechas ausentes/invertidas/>366 días/`formato=xlsx` (`400`) y UUIDs inexistentes (`404`) | API responde `401`, `403` (`reportes:senapred:exportar`), `400` con arreglo `errors` y `404` según contrato | Todas las respuestas (`401`, `403`, `400` y `404`) verificadas en vivo contra `:3001` con mensajes y códigos exactos | **APROBADO** | 14/12/2026 11:10 | - | feat(supervisor): implementar modulo /gestion/reportes para exportar Informe Alfa 37G SENAPRED con openapi-fetch (H46) |
| `CP-H46-WEB-14` | Verificación estática integral (`eslint`, `tsc --noEmit`, `next/font/google`), build de producción (`54/54` rutas) y regresión Vitest (`187/187` archivos) | Calidad / Build / Regresión | Repositorio | Crítica | Repositorio `sgrai-web` en rama `feature/h46-exportar-reporte-senapred` | `grep -rn "next/font/google" src`, `npm run lint`, `rm -rf .next && npx next typegen && npx tsc --noEmit && npm run build`, `npm test -- --run --maxWorkers=2` | `0` imports Google Fonts, `0` errores ESLint, `0` errores TS tras regenerar `.next`, `54/54` rutas compiladas y `100%` suite Vitest aprobada | Confirmado: `OK: sin Google Fonts`, `0` errores ESLint, `tsc` limpio tras `rm -rf .next`, `next build` exitoso (`54/54` rutas) y `187/187` archivos (`1430/1430` tests) pass con `--maxWorkers=2` | **APROBADO** | 14/12/2026 11:10 | - | feat(supervisor): implementar modulo /gestion/reportes para exportar Informe Alfa 37G SENAPRED con openapi-fetch (H46) |

---

## 4. Bloque TSV

````tsv
ID Caso	Título del Caso de Prueba	Tipo de Prueba	Nivel	Prioridad	Precondición	Datos de Prueba (Payload / Headers / Query)	Resultado Esperado	Resultado Obtenido	Estado	Fecha / Hora Ejecución	Fecha / Hora Re-Test	Solución / Commit
BUG-H46-WEB-01	Sincronización Gitflow de feature/h46-exportar-reporte-senapred contra origin/develop sin conflictos de fusión	Integración / Gitflow	Repositorio / CI	Crítica	Rama feature/h46-exportar-reporte-senapred comparada frente a origin/develop	git rev-list --left-right --count origin/develop...HEAD y git merge-tree --write-tree origin/develop HEAD	Fusión limpia (exit 0, 0 conflictos) integrando H47, H49, src/proxy.ts y contratos recientes de develop junto a /gestion/reportes	Rama 110 commits atrás de origin/develop; merge-tree falla con EXIT:1 y 8 conflictos en components.md, AccesoDenegadoState.tsx, GestionModulosGrid.tsx, AppSidebar.test.tsx, navItems.ts, misionesService.test.ts, incidentesService.ts y api-generated.d.ts	ABIERTO	14/12/2026 11:10	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H46-WEB-02	Autorización consistente de perfil Administrador (ADMIN) y disponibilidad de reportes:senapred:exportar en sesión simulada y catálogo de seguridad	Seguridad / RBAC	Página / Contexto	Alta	Usuario ADMIN autenticado vía AuthContext (con GET /api/seguridad/roles/{id} retornando 38 permisos sin reportes:senapred:exportar) y entorno con SimulatedSessionContext	Sesión admin@valdivia.cl (rolCodigo: 'ADMIN') accediendo a /gestion, /gestion/dashboard y /gestion/reportes; inspección de obtenerPermisosFallback, PERMISOS_SISTEMA y PERMISOS_DEFAULT_SISTEMA	El ADMIN ve la tarjeta en GestionModulosGrid, el botón en Dashboard y accede sin bloqueo a /gestion/reportes; los fallbacks y constantes del sistema declaran reportes:senapred:exportar	En vivo, GET /api/seguridad/roles/20000000-0000-4000-8000-000000000001 omite reportes:senapred:exportar; AuthContext sobrescribe permisos de login y reportes/page.tsx bloquea al ADMIN con AccesoDenegadoState; SimulatedSessionContext, seguridad.ts y seguridadService.ts omiten el permiso	ABIERTO	14/12/2026 11:10	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H46-WEB-03	Precarga coherente de fechas desde URL con fechaHasta aislado, resincronización por searchParams y manejo de eventoAtpId fuera de catálogo/fallo	Funcional / Estado	Página / Formulario	Alta	Navegación a /gestion/reportes con ?fechaHasta=2026-11-15 (sin fechaDesde), cambio dinámico de searchParams o listarEventosAtp fallido/paginado con eventoAtpId en URL	Query ?fechaHasta=2026-11-15; navegación entre URLs con distinto delegacionId; fallo en listarEventosAtp({ limit: 100 }) con eventoAtpId activo	Derivar un fechaDesde válido relativo a fechaHasta si falta inicio, actualizar estado del formulario ante cambios de URL y notificar o preservar visualmente si el ATP no figura en los 100 primeros o falla su carga	Con ?fechaHasta=2026-11-15, fechaDesdeInicial cae a 2026-12-01 produciendo rango invertido bloqueado; useState no sincroniza cambios de URL; listarEventosAtp silencia errores y <select> muestra "Consolidado general" mientras envía el UUID oculto	ABIERTO	14/12/2026 11:10	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H46-WEB-04	Despliegue de erroresCampo ante HTTP 400, protección try/finally al exportar, eliminación de cabecera legacy x-user-id y aviso ante falla de catálogo ATP	Resiliencia / DAL	Servicio / Componente	Media	Error HTTP 400 con arreglo errors desde sgrai-api, excepción en servicio o falla de listarEventosAtp	Respuesta 400 { message: '...', errors: [{ campo: 'fechaHasta', mensaje: '...' }] }; inspección de headers en reportesService.ts	Renderizar detalle erroresCampo bajo el banner de alerta, restaurar exportando en finally, omitir cabecera obsoleta x-user-id y notificar falla en carga de Eventos ATP	FormularioInformeAlfa descarta resultado.erroresCampo y carece de try/finally; reportesService.ts envía 'x-user-id': userId; page.tsx oculta errores de listarEventosAtp	ABIERTO	14/12/2026 11:10	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H46-WEB-05	Cumplimiento de <Heading> (GEMINI.md § 3), eliminación de warnings act(...) en Vitest, cobertura unitaria H46 y capturas/enlace válido en manual	Estándares / Pruebas / Docs	UI / Tests / Docs	Media	Revisión estática de FormularioInformeAlfa.tsx, ejecución Vitest de ReportesSenapredPage.test.tsx, DashboardPage.test.tsx y auditoría de docs/manuals/H46-exportar-reporte-senapred.md	npm test -- --run src/components/supervisor/reportes/__tests__/ReportesSenapredPage.test.tsx; inspección de <h3>, docs/manuals/assets/ y enlaces	Uso exclusivo de <Heading>, 0 warnings act(...), tests para reportesSenapred.ts y botón H46 en Dashboard, capturas en docs/manuals/assets/H46-exportar-reporte-senapred/ y enlaces válidos	Existen 4 <h3> nativos en FormularioInformeAlfa.tsx; ReportesSenapredPage.test.tsx arroja 2 warnings act(...); faltan tests para reportesSenapred.ts y botón Dashboard; sin carpeta de capturas y con enlace roto ../../../api/...	ABIERTO	14/12/2026 11:10	(Pendiente)	Pendiente (Rechazado en Code Review)
CP-H46-WEB-01	Renderizado del módulo /gestion/reportes para SUPERVISOR con permiso reportes:senapred:exportar, formulario Alfa 37G y estructura oficial (CA-1)	Funcional / UI	Página / Componente	Crítica	Sesión activa de Supervisor Estratégico con reportes:senapred:exportar	Navegar a /gestion/reportes	Muestra breadcrumb Gestión > Supervisión > Reportes SENAPRED, título con chip Informe Alfa 37G, formulario de exportación y panel lateral de estructura oficial (Secciones II-V + aviso de auditoría)	Renderiza correctamente la página completa, formulario y bloque de estructura oficial sin errores (ReportesSenapredPage.test.tsx)	APROBADO	14/12/2026 11:10	-	feat(supervisor): implementar modulo /gestion/reportes para exportar Informe Alfa 37G SENAPRED con openapi-fetch (H46)
CP-H46-WEB-02	Bloqueo perimetral en cliente mediante AccesoDenegadoState cuando el usuario carece de reportes:senapred:exportar (CA-1, CA-6)	Seguridad / RBAC	Página	Crítica	Usuario SUPERVISOR u otro rol sin reportes:senapred:exportar (ej. solo dashboard:estadisticas:leer)	Render de SupervisorReportesPage con permisos: ['dashboard:estadisticas:leer']	Despliega AccesoDenegadoState indicando permiso requerido (Exportación de Reportes Oficiales SENAPRED (Informe Alfa 37G)), omite el botón Exportar SENAPRED y evita consultar listarEventosAtp	Pantalla Acceso Restringido visible, botón ausente en DOM y cero llamadas a listarEventosAtp (ReportesSenapredPage.test.tsx test 1/4)	APROBADO	14/12/2026 11:10	-	feat(supervisor): implementar modulo /gestion/reportes para exportar Informe Alfa 37G SENAPRED con openapi-fetch (H46)
CP-H46-WEB-03	Visibilidad condicional de accesos H46 en AppSidebar, GestionModulosGrid y botón Exportar Alfa 37G en /gestion/dashboard (CA-1, CA-6)	Navegación / RBAC	Layout / Portal	Alta	Usuario SUPERVISOR con reportes:senapred:exportar y usuario sin el permiso	Inspección de navItems.ts, GestionModulosGrid.tsx, dashboard/page.tsx, AppSidebar.test.tsx y GestionComponents.test.tsx	AppSidebar muestra Reportes SENAPRED en grupo Estratégico (preservando filtros H51); GestionModulosGrid despliega tarjeta Reportes SENAPRED (Alfa 37G) y acción secundaria en Dashboard; /gestion/dashboard muestra botón Exportar Alfa 37G	Enlaces y permisos verificados en AppSidebar.test.tsx (8/8 pass) y GestionComponents.test.tsx (8/8 pass) y en código de dashboard/page.tsx	APROBADO	14/12/2026 11:10	-	feat(supervisor): implementar modulo /gestion/reportes para exportar Informe Alfa 37G SENAPRED con openapi-fetch (H46)
CP-H46-WEB-04	Selección de período obligatorio con atajos rápidos (Hoy, Últimos 7 días, Mes actual, Trimestre, Personalizado) y filtros opcionales Delegación/ATP (CA-2)	Funcional / Formularios	Componente	Crítica	Usuario autorizado en /gestion/reportes con catálogos cargados	Selección de atajos temporales, Delegación Norte (30000000-0000-4000-8000-000000000001), ATP-2026-01 y radio PDF/CSV	Atajos calculan rango calendario en zona Chile; Delegación y Evento ATP permiten selección opcional o valor vacío (Todas las delegaciones comunales / Consolidado general)	Comportamiento de inputs, selectores opcionales, SegmentedButtonGroup y radiogroup de formato verificados en FormularioInformeAlfa.tsx y reportesSenapred.ts	APROBADO	14/12/2026 11:10	-	feat(supervisor): implementar modulo /gestion/reportes para exportar Informe Alfa 37G SENAPRED con openapi-fetch (H46)
CP-H46-WEB-05	Precarga automática de rango completo, delegación y Evento ATP desde URLSearchParams (integración H51) (CA-2)	Integración / Navegación	Página / Filtros	Alta	Navegación hacia /gestion/reportes con query string transversal completa desde Misiones o Dashboard	?fechaDesde=2026-10-01&fechaHasta=2026-10-31&delegacionId=30000000-0000-4000-8000-000000000001&eventoAtpId=50000000-0000-4000-8000-000000000001	Los campos Fecha desde, Fecha hasta, Delegación municipal y Evento ATP se precargan con los valores válidos de la URL y los envían al exportar	Precarga y envío exacto de parámetros hacia exportarInformeAlfa37g verificados en ReportesSenapredPage.test.tsx (test 2/4)	APROBADO	14/12/2026 11:10	-	feat(supervisor): implementar modulo /gestion/reportes para exportar Informe Alfa 37G SENAPRED con openapi-fetch (H46)
CP-H46-WEB-06	Validación en cliente de período obligatorio, fechas calendario reales, inversión Desde > Hasta y límite máximo de 366 días (CA-2)	Validación / Negocio	Componente / Utilidad	Crítica	Formulario montado en /gestion/reportes	fechaDesde=2025-01-01&fechaHasta=2026-06-01 (> 366 días); además validación de fechas vacías o Desde > Hasta	Muestra alerta accesible role="alert" (El rango de fechas no puede superar los 366 días.) y deshabilita botón Exportar SENAPRED impidiendo llamadas a la API	Alerta renderizada, botón disabled y cero llamadas a exportarInformeAlfa37g verificados en ReportesSenapredPage.test.tsx (test 3/4)	APROBADO	14/12/2026 11:10	-	feat(supervisor): implementar modulo /gestion/reportes para exportar Informe Alfa 37G SENAPRED con openapi-fetch (H46)
CP-H46-WEB-07	Restablecimiento de filtros y formato mediante el botón Restablecer filtros (CA-2)	Usabilidad / Flujo	Componente	Media	Formulario con filtros modificados, formato csv o tarjeta de resultado previo visible	Clic en botón Restablecer filtros	Restaura fechas a mes_actual, limpia delegacionId y eventoAtpId, selecciona formato pdf y oculta la tarjeta de resultado previo	Lógica manejarRestablecer verificada en FormularioInformeAlfa.tsx (líneas 95-103)	APROBADO	14/12/2026 11:10	-	feat(supervisor): implementar modulo /gestion/reportes para exportar Informe Alfa 37G SENAPRED con openapi-fetch (H46)
CP-H46-WEB-08	Exportación en formato PDF Formal (GET /api/reportes/senapred/alfa37g), descarga de Blob en navegador y exhibición de Folio de Auditoría (CA-3, CA-5)	Funcional / Integración	DAL / UI	Crítica	Sesión autenticada con JWT válido y rango válido	{ fechaDesde: '2026-10-01', fechaHasta: '2026-10-31', formato: 'pdf' } con Content-Disposition y X-Reporte-Auditoria-Id: aud-uuid-123	apiClient.GET invoca /api/reportes/senapred/alfa37g con parseAs: 'blob', dispara clic en enlace temporal <a download> con nombre oficial y retorna auditoriaId	Descarga disparada (clickSpy 1 vez), nombreArchivo exacto y auditoriaId: 'aud-uuid-123' verificados en reportesService.test.ts (test 2/3)	APROBADO	14/12/2026 11:10	-	feat(supervisor): implementar modulo /gestion/reportes para exportar Informe Alfa 37G SENAPRED con openapi-fetch (H46)
CP-H46-WEB-09	Exportación en formato CSV / Excel UTF-8 (formato=csv), parseo de cabeceras filename* / filename y despliegue de confirmación (CA-3, CA-5)	Funcional / Integración	DAL / UI	Crítica	Formulario en /gestion/reportes con formato CSV / Excel UTF-8 seleccionado	attachment; filename*=UTF-8''informe%20alfa.csv y formato: 'csv'	Parseo RFC 5987 (UTF-8''...), descarga .csv y despliegue en successCard del nombre de archivo, folio aud-9999-8888, período y formato CSV	Parseo y flujo completo verificados en reportesService.test.ts (test 1/3) y ReportesSenapredPage.test.tsx (test 2/4)	APROBADO	14/12/2026 11:10	-	feat(supervisor): implementar modulo /gestion/reportes para exportar Informe Alfa 37G SENAPRED con openapi-fetch (H46)
CP-H46-WEB-10	Captura y despliegue de errores HTTP (400, 401, 403, 404) y fallos de red en reportesService y FormularioInformeAlfa (CA-3)	Resiliencia / Errores	DAL / Componente	Alta	Respuesta de error HTTP o caída de red al invocar exportarInformeAlfa37g	Mocks 403, 400 { message: 'Rango inválido' } y Network down en reportesService.test.ts; rechazo 403 en ReportesSenapredPage.test.tsx	Retorna { exito: false, codigoError, mensaje } legible en español y despliega banner role="alert" sin romper la interfaz	Manejo de 403, 400 y error de red aprobado en reportesService.test.ts (test 3/3) y ReportesSenapredPage.test.tsx (test 4/4)	APROBADO	14/12/2026 11:10	-	feat(supervisor): implementar modulo /gestion/reportes para exportar Informe Alfa 37G SENAPRED con openapi-fetch (H46)
CP-H46-WEB-11	Alineación tipada entre src/types/api-generated.d.ts y el contrato OpenAPI 0.13.0 en vivo (http://localhost:3001/openapi.json) (CA-3)	Contrato OpenAPI	Tipos / DAL	Crítica	Servidor sgrai-api activo en http://localhost:3001/openapi.json	npx openapi-typescript http://localhost:3001/openapi.json -o /tmp/openapi-live.d.ts && diff -u src/types/api-generated.d.ts /tmp/openapi-live.d.ts	Cero diferencias entre el contrato publicado y los tipos locales para /api/reportes/senapred/alfa37g, FormatoSenapred y ExportarSenapredAlfa37gQuery	diff -u finaliza con Exit code: 0 y 0 líneas divergentes frente al spec OpenAPI 0.13.0 en :3001	APROBADO	14/12/2026 11:10	-	feat(supervisor): implementar modulo /gestion/reportes para exportar Informe Alfa 37G SENAPRED con openapi-fetch (H46)
CP-H46-WEB-12	Validación en vivo de generación PDF/CSV con las 6 secciones oficiales Alfa 37G, filtros territoriales/ATP y auditoría persistente (X-Reporte-Auditoria-Id) (CA-3, CA-4, CA-5)	Integración E2E / API	API HTTP	Crítica	sgrai-api y PostgreSQL en ejecución con migración 096 aplicada y usuario supervisor@valdivia.cl	GET /api/reportes/senapred/alfa37g en :3001 para formato=pdf, formato=csv, delegacionId=3000...0001 y eventoAtpId=52d1ce84-...	HTTP 200 OK, headers Content-Disposition, X-Reporte-Auditoria-Id (UUID), Access-Control-Expose-Headers y documento con Secciones I-VI	Verificado en vivo vía curl: PDF (17083 bytes) y CSV UTF-8 BOM (2781 bytes) con folios UUID 5a07efd6-... y 11ce932c-..., filtros del-norte (3782 bytes) y atp-2026-mayo (2677 bytes)	APROBADO	14/12/2026 11:10	-	feat(supervisor): implementar modulo /gestion/reportes para exportar Informe Alfa 37G SENAPRED con openapi-fetch (H46)
CP-H46-WEB-13	Verificación en vivo de control RBAC (401 / 403) y validaciones de entrada (400 / 404) en GET /api/reportes/senapred/alfa37g (CA-6)	Seguridad / API	API HTTP	Crítica	sgrai-api activo en :3001 con usuarios callcenter@valdivia.cl y admin@valdivia.cl	Peticiones curl sin token (401), con JWT Call Center (403), fechas ausentes/invertidas/>366 días/formato=xlsx (400) y UUIDs inexistentes (404)	API responde 401, 403 (reportes:senapred:exportar), 400 con arreglo errors y 404 según contrato	Todas las respuestas (401, 403, 400 y 404) verificadas en vivo contra :3001 con mensajes y códigos exactos	APROBADO	14/12/2026 11:10	-	feat(supervisor): implementar modulo /gestion/reportes para exportar Informe Alfa 37G SENAPRED con openapi-fetch (H46)
CP-H46-WEB-14	Verificación estática integral (eslint, tsc --noEmit, next/font/google), build de producción (54/54 rutas) y regresión Vitest (187/187 archivos)	Calidad / Build / Regresión	Repositorio	Crítica	Repositorio sgrai-web en rama feature/h46-exportar-reporte-senapred	grep -rn "next/font/google" src, npm run lint, rm -rf .next && npx next typegen && npx tsc --noEmit && npm run build, npm test -- --run --maxWorkers=2	0 imports Google Fonts, 0 errores ESLint, 0 errores TS tras regenerar .next, 54/54 rutas compiladas y 100% suite Vitest aprobada	Confirmado: OK: sin Google Fonts, 0 errores ESLint, tsc limpio tras rm -rf .next, next build exitoso (54/54 rutas) y 187/187 archivos (1430/1430 tests) pass con --maxWorkers=2	APROBADO	14/12/2026 11:10	-	feat(supervisor): implementar modulo /gestion/reportes para exportar Informe Alfa 37G SENAPRED con openapi-fetch (H46)
````

---

## 5. Guía de Ejecución Paso a Paso (Casos 100% Replicables)

### 5.1. Auditoría Gitflow contra `origin/develop` (`BUG-H46-WEB-01`)

```bash
git rev-list --left-right --count origin/develop...HEAD
git merge-tree --write-tree origin/develop HEAD
```

**Salida real obtenida:**
```text
110	10
```
```text
CONFLICTO (contenido): Conflicto de fusión en docs/design/components.md
CONFLICTO (contenido): Conflicto de fusión en src/components/common/AccesoDenegadoState.tsx
CONFLICTO (contenido): Conflicto de fusión en src/components/gestion/GestionModulosGrid.tsx
CONFLICTO (contenido): Conflicto de fusión en src/components/layout/__tests__/AppSidebar.test.tsx
CONFLICTO (contenido): Conflicto de fusión en src/components/layout/navItems.ts
CONFLICTO (contenido): Conflicto de fusión en src/services/__tests__/misionesService.test.ts
CONFLICTO (contenido): Conflicto de fusión en src/services/incidentesService.ts
CONFLICTO (contenido): Conflicto de fusión en src/types/api-generated.d.ts
EXIT:1
```

---

### 5.2. Pruebas Automatizadas en Vitest (`HU-46` y Suite Global)

#### Comando 1: Ejecución focalizada con filtro `-t "H46"` y suites asociadas
```bash
npm test -- --run -t "H46"
npm test -- --run \
  src/services/__tests__/reportesService.test.ts \
  src/components/supervisor/reportes/__tests__/ReportesSenapredPage.test.tsx \
  src/components/gestion/__tests__/GestionComponents.test.tsx \
  src/components/layout/__tests__/AppSidebar.test.tsx
```

**Evidencia real obtenida:**
```text
 Test Files  2 passed | 185 skipped (187)
      Tests  7 passed | 1423 skipped (1430)
   Duration  27.75s
```
```text
 ✓ src/services/__tests__/reportesService.test.ts (3 tests) 26ms
 ✓ src/components/layout/__tests__/AppSidebar.test.tsx (8 tests) 631ms
 ✓ src/components/gestion/__tests__/GestionComponents.test.tsx (8 tests) 478ms
 ✓ src/components/supervisor/reportes/__tests__/ReportesSenapredPage.test.tsx (4 tests) 597ms

stderr | src/components/supervisor/reportes/__tests__/ReportesSenapredPage.test.tsx > /gestion/reportes — Exportación Informe Alfa 37G SENAPRED (H46) > muestra error de validación si rango supera 366 días y deshabilita envío
An update to ReportesSenapredContenido inside a test was not wrapped in act(...).
An update to ReportesSenapredContenido inside a test was not wrapped in act(...).

 Test Files  4 passed (4)
      Tests  23 passed (23)
   Duration  2.99s
```

#### Comando 2: Ejecución completa de regresión (`npm test`)
```bash
npm test -- --run
npm test -- --run --maxWorkers=2
```

**Evidencia real obtenida:**
- En ejecución paralela por defecto (`npm test -- --run`): `186 passed | 1 failed (187)` (`1429 passed | 1 failed (1430)`), con timeout puntual de `5000 ms` en `src/components/mando/mision/__tests__/MisionDetalleModal.test.tsx > BUG-H25-WEB-04`, el cual aprueba al ejecutarse de forma individual (`npm test -- --run src/components/mando/mision/__tests__/MisionDetalleModal.test.tsx -t "BUG-H25-WEB-04"`, `267 ms`) y al limitar concurrencia:
```text
 Test Files  187 passed (187)
      Tests  1430 passed (1430)
   Duration  102.25s
```

---

### 5.3. Análisis Estático, Validación de Fuentes, Build de Producción y Contrato OpenAPI

```bash
grep -rn "next/font/google" src || echo "OK: sin Google Fonts"

npx eslint \
  src/app/\(gestion\)/gestion/reportes/page.tsx \
  src/app/\(gestion\)/gestion/dashboard/page.tsx \
  src/components/supervisor/reportes/ \
  src/services/reportesService.ts \
  src/services/__tests__/reportesService.test.ts \
  src/types/reportesSenapred.ts \
  src/types/supervisorFiltros.ts \
  src/components/common/AccesoDenegadoState.tsx \
  src/components/gestion/GestionModulosGrid.tsx \
  src/components/layout/navItems.ts

npm run lint
rm -rf .next && npx next typegen && npx tsc --noEmit && npm run build

npx openapi-typescript http://localhost:3001/openapi.json -o /tmp/openapi-live.d.ts && \
  diff -u src/types/api-generated.d.ts /tmp/openapi-live.d.ts && \
  rm -f /tmp/openapi-live.d.ts
```

**Resultados reales observados:**
- `grep -rn "next/font/google" src`: `OK: sin Google Fonts`.
- `npx eslint <módulos H46>`: `Exit code: 0` (`0` errores, `0` warnings).
- `npm run lint`: `Exit code: 0` (`0` errores; `5` warnings preexistentes en `src/components/mando/drawer/IncidenteMisionesSection.tsx` y `src/hooks/__tests__/useIncidentesKanban.test.ts`).
- `tsc --noEmit` sin limpiar caché `.next` previa: `4` errores `TS2307` en `.next/types/app/(gestion)/gestion/supervisor/incidentes/page.ts` y `mapa/page.ts`. Tras `rm -rf .next && npx next typegen`, `npx tsc --noEmit` termina con `0` errores y `npm run build` compila `54/54` rutas (`✓ Compiled successfully in 12.6s`).
- `openapi-typescript` + `diff -u`: `Exit code: 0` (`0` diferencias frente a `http://localhost:3001/openapi.json`, OpenAPI `0.13.0`).

---

### 5.4. Validación Contractual en Vivo con cURL (`http://localhost:3001`)

#### Obtención de tokens JWT (`SUPERVISOR`, `ADMIN` y `CALL_CENTER`) y verificación de permisos del rol `ADMIN` (`BUG-H46-WEB-02`)
```bash
TOKEN_SUP=$(curl -sS -X POST "http://localhost:3001/api/seguridad/login" \
  -H "Content-Type: application/json" \
  -d '{"identificador":"supervisor@valdivia.cl","password":"Valdivia2026!"}' \
  | node -e "const d=JSON.parse(require('fs').readFileSync(0,'utf8'));console.log(d.data.token)")

TOKEN_ADM=$(curl -sS -X POST "http://localhost:3001/api/seguridad/login" \
  -H "Content-Type: application/json" \
  -d '{"identificador":"admin@valdivia.cl","password":"Valdivia2026!"}' \
  | node -e "const d=JSON.parse(require('fs').readFileSync(0,'utf8'));console.log(d.data.token)")

TOKEN_CC=$(curl -sS -X POST "http://localhost:3001/api/seguridad/login" \
  -H "Content-Type: application/json" \
  -d '{"identificador":"callcenter@valdivia.cl","password":"Valdivia2026!"}' \
  | node -e "const d=JSON.parse(require('fs').readFileSync(0,'utf8'));console.log(d.data.token)")

curl -sS "http://localhost:3001/api/seguridad/roles/20000000-0000-4000-8000-000000000001" \
  -H "Authorization: Bearer $TOKEN_ADM" \
  | node -e "const d=JSON.parse(require('fs').readFileSync(0,'utf8'));const c=(d.data?.permisos||[]).map(p=>p.codigo);console.log({total:c.length,senapred:c.includes('reportes:senapred:exportar'),dashboard:c.includes('dashboard:estadisticas:leer')})"
```
**Respuesta real observada (`BUG-H46-WEB-02`):**
```text
{ total: 38, senapred: false, dashboard: false }
```

#### Escenario A: Exportación oficial en PDF y CSV (`200 OK`) + filtros por Delegación y Evento ATP
```bash
curl -sS -D - -o /dev/null \
  "http://localhost:3001/api/reportes/senapred/alfa37g?fechaDesde=2026-10-01&fechaHasta=2026-10-31&formato=pdf" \
  -H "Authorization: Bearer $TOKEN_SUP"

curl -sS -D - \
  "http://localhost:3001/api/reportes/senapred/alfa37g?fechaDesde=2026-10-01&fechaHasta=2026-10-31&formato=csv" \
  -H "Authorization: Bearer $TOKEN_SUP" | head -n 35

curl -sS -D - -o /dev/null \
  "http://localhost:3001/api/reportes/senapred/alfa37g?fechaDesde=2026-10-01&fechaHasta=2026-12-14&delegacionId=30000000-0000-4000-8000-000000000001&formato=csv" \
  -H "Authorization: Bearer $TOKEN_SUP"

curl -sS -D - -o /dev/null \
  "http://localhost:3001/api/reportes/senapred/alfa37g?fechaDesde=2026-05-01&fechaHasta=2026-12-14&eventoAtpId=52d1ce84-1122-4f11-981d-2be3d0288493&formato=csv" \
  -H "Authorization: Bearer $TOKEN_SUP"
```
**Cabeceras y fragmento real obtenidos (`200 OK`):**
```http
HTTP/1.1 200 OK
access-control-expose-headers: Content-Disposition, X-Reporte-Auditoria-Id
cache-control: no-store, max-age=0
content-disposition: attachment; filename="informe-alfa-37g-comuna-valdivia-2026-10-01_a_2026-10-31.pdf"
content-length: 17083
content-type: application/pdf
x-content-type-options: nosniff
x-reporte-auditoria-id: 5a07efd6-6481-4ebd-a47c-5b3f6aa91141
```
```http
HTTP/1.1 200 OK
access-control-expose-headers: Content-Disposition, X-Reporte-Auditoria-Id
cache-control: no-store, max-age=0
content-disposition: attachment; filename="informe-alfa-37g-comuna-valdivia-2026-10-01_a_2026-10-31.csv"
content-length: 2781
content-type: text/csv; charset=utf-8
x-content-type-options: nosniff
x-reporte-auditoria-id: 11ce932c-9a37-4637-a133-4c6f01b416d3

INFORME ALFA 37G - SENAPRED (DGRD ILUSTRE MUNICIPALIDAD DE VALDIVIA)
SECCION I - IDENTIFICACION Y ALCANCE
Fecha y Hora de Emision (Chile);14-12-2026, 11:08
...
Folio Auditoria;11ce932c-9a37-4637-a133-4c6f01b416d3
```
*(Con `delegacionId=30000000-0000-4000-8000-000000000001`: `filename="informe-alfa-37g-del-norte-2026-10-01_a_2026-12-14.csv"`, `X-Reporte-Auditoria-Id: e1fddb91-2b9e-4522-88d2-7b8636212000`. Con `eventoAtpId=52d1ce84-1122-4f11-981d-2be3d0288493`: `filename="informe-alfa-37g-atp-2026-mayo-2026-05-01_a_2026-12-14.csv"`, `X-Reporte-Auditoria-Id: a2550009-d3d8-4b9a-bcbb-8f05859f48e5`.)*

#### Escenario B: Seguridad RBAC (`401` / `403`), Validaciones (`400`) y Recursos Inexistentes (`404`)
```bash
# 401 sin token
curl -sS -w "\nHTTP:%{http_code}\n" \
  "http://localhost:3001/api/reportes/senapred/alfa37g?fechaDesde=2026-10-01&fechaHasta=2026-10-31"

# 403 usuario Call Center sin permiso reportes:senapred:exportar
curl -sS -w "\nHTTP:%{http_code}\n" \
  "http://localhost:3001/api/reportes/senapred/alfa37g?fechaDesde=2026-10-01&fechaHasta=2026-10-31" \
  -H "Authorization: Bearer $TOKEN_CC"

# 400 rango > 366 días
curl -sS -w "\nHTTP:%{http_code}\n" \
  "http://localhost:3001/api/reportes/senapred/alfa37g?fechaDesde=2025-01-01&fechaHasta=2026-06-01" \
  -H "Authorization: Bearer $TOKEN_SUP"

# 400 fechaDesde > fechaHasta
curl -sS -w "\nHTTP:%{http_code}\n" \
  "http://localhost:3001/api/reportes/senapred/alfa37g?fechaDesde=2026-11-01&fechaHasta=2026-10-01" \
  -H "Authorization: Bearer $TOKEN_SUP"

# 400 formato no soportado
curl -sS -w "\nHTTP:%{http_code}\n" \
  "http://localhost:3001/api/reportes/senapred/alfa37g?fechaDesde=2026-10-01&fechaHasta=2026-10-31&formato=xlsx" \
  -H "Authorization: Bearer $TOKEN_SUP"

# 404 delegación / Evento ATP inexistente
curl -sS -w "\nHTTP:%{http_code}\n" \
  "http://localhost:3001/api/reportes/senapred/alfa37g?fechaDesde=2026-10-01&fechaHasta=2026-10-31&delegacionId=30000000-0000-4000-8000-000000000099" \
  -H "Authorization: Bearer $TOKEN_SUP"
curl -sS -w "\nHTTP:%{http_code}\n" \
  "http://localhost:3001/api/reportes/senapred/alfa37g?fechaDesde=2026-10-01&fechaHasta=2026-10-31&eventoAtpId=99999999-9999-4999-8999-999999999999" \
  -H "Authorization: Bearer $TOKEN_SUP"
```

**Respuestas HTTP/JSON reales obtenidas:**
```json
// 401 Unauthorized
{"message":"Se requiere cabecera de autenticación Authorization: Bearer <token>."}

// 403 Forbidden
{"message":"No cuenta con el permiso requerido: reportes:senapred:exportar"}

// 400 Bad Request (rango > 366 días)
{"message":"Parámetros de exportación inválidos.","errors":[{"campo":"fechaHasta","mensaje":"El rango entre fechaDesde y fechaHasta no puede superar los 366 días."}]}

// 400 Bad Request (fechaDesde > fechaHasta)
{"message":"Parámetros de exportación inválidos.","errors":[{"campo":"fechaDesde","mensaje":"fechaDesde no puede ser posterior a fechaHasta."}]}

// 400 Bad Request (formato inválido)
{"message":"Parámetros de exportación inválidos.","errors":[{"campo":"formato","mensaje":"El formato de exportación debe ser 'pdf' o 'csv'."}]}

// 404 Not Found (delegación / ATP inexistente)
{"message":"La delegación municipal '30000000-0000-4000-8000-000000000099' no existe en el sistema."}
{"message":"El Evento ATP '99999999-9999-4999-8999-999999999999' no existe en el sistema."}
```

---

## 6. Matriz de Trazabilidad de Criterios de Aceptación (CA)

| Criterio de Aceptación (CA) | Casos Asociados | Estado QA | Observaciones Técnicas |
|---|---|:---:|---|
| **CA-1:** En el módulo de reportes del Supervisor (`/gestion/reportes`), debe existir un formulario para generar el 'Informe Alfa (SENAPRED)'. | `CP-H46-WEB-01`, `CP-H46-WEB-02`, `CP-H46-WEB-03`, `BUG-H46-WEB-01`, `BUG-H46-WEB-05` | **Observado** | La ruta `/gestion/reportes` y `FormularioInformeAlfa` funcionan para `SUPERVISOR`, pero `BUG-H46-WEB-01` impide fusionar con `develop` y `BUG-H46-WEB-05` detecta 4 `<h3>` nativos contrarios a `GEMINI.md § 3`. |
| **CA-2:** El formulario debe permitir seleccionar: Período (rango de fechas desde / hasta obligatorio), Delegación municipal (opcional) y Evento ATP asociado (opcional). | `CP-H46-WEB-04`, `CP-H46-WEB-05`, `CP-H46-WEB-06`, `CP-H46-WEB-07`, `BUG-H46-WEB-03` | **Observado** | Los selectores y validaciones funcionan, pero `BUG-H46-WEB-03` rompe la precarga cuando llega solo `fechaHasta` en URL y oculta filtros ATP cuando falla la carga o supera `100` ítems. |
| **CA-3:** Al presionar 'Exportar SENAPRED', el sistema debe llamar a `GET /api/reportes/senapred/alfa37g` y descargar un archivo formateado según el estándar Alfa 37G (PDF o CSV/Excel). | `CP-H46-WEB-08`, `CP-H46-WEB-09`, `CP-H46-WEB-10`, `CP-H46-WEB-11`, `CP-H46-WEB-12`, `BUG-H46-WEB-04` | **Observado** | La descarga PDF/CSV tipada con `openapi-fetch` funciona correctamente; queda observado por descarte visual de `erroresCampo` en HTTP `400`, falta de `try/finally` y cabecera legacy `x-user-id` (`BUG-H46-WEB-04`). |
| **CA-4:** El documento generado debe consolidar: Resumen comunal de eventos, Catastro de personas y familias afectadas, Detalle de viviendas con daño mayor/menor, Despliegue de recursos tácticos y cuadrillas movilizadas. | `CP-H46-WEB-01`, `CP-H46-WEB-12` | **Cumple** | Validado en vivo contra `:3001` en salidas PDF y CSV (Secciones II–V) y descrito en el panel informativo de `/gestion/reportes`. |
| **CA-5:** Debe registrar auditoría de cada exportación generada (usuario solicitante, fecha y hora, y filtros aplicados). | `CP-H46-WEB-08`, `CP-H46-WEB-09`, `CP-H46-WEB-12` | **Cumple** | La API persiste el registro y retorna `X-Reporte-Auditoria-Id` (UUID), mostrado en la tarjeta de confirmación de `FormularioInformeAlfa` y en la Sección VI del reporte. |
| **CA-6:** El endpoint debe requerir el permiso RBAC `reportes:senapred:exportar` (asignado formalmente al rol `SUPERVISOR`). | `CP-H46-WEB-02`, `CP-H46-WEB-03`, `CP-H46-WEB-13`, `BUG-H46-WEB-02` | **Observado** | Validado en API (`401`/`403` y `SUPERVISOR` `200 OK`) y en `/gestion/reportes` para `SUPERVISOR`; observado en frontend por bloqueo indebido al perfil `ADMIN` y ausencia del permiso en fallbacks/constantes (`BUG-H46-WEB-02`). |

