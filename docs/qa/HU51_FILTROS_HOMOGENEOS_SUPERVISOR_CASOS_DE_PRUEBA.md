# Informe y Matriz de Casos de Prueba (QA): HU-51 — Filtros Homogéneos en Vistas del Supervisor

> **Documento Oficial de Aseguramiento de Calidad (QA) — Frontend Web**  
> **Proyecto:** Sistema de Gestión de Recursos para Atención de Incidentes (SGRAI) — Dirección de Gestión de Riesgos de Desastres, Municipalidad de Valdivia.  
> **Módulo:** Supervisión Estratégica (`sgrai-web` — `/gestion/supervisor/misiones` y `/gestion/supervisor/mapa`; vistas transversales proyectadas: `/gestion/dashboard` y `/gestion/supervisor/incidentes`).  
> **Historia de Usuario:** HU-51 — *"Como Supervisor Quiero aplicar filtros homogéneos de delegación, estado, rango de fechas y eventos ATP en todas las vistas y tablas del módulo de supervisión Para focalizar rápidamente los análisis en sectores geográficos específicos, estados operativos o alertas comunales críticas con una experiencia de usuario consistente."*  
> **Desarrollador Asignado:** zetastormy  
> **Servicio Web Auditado:** `sgrai-web` (Next.js 16.3.4 App Router + React 19 + TypeScript + Vitest v3.2.7 + Testing Library + CSS Modules).  
> **Rama Git Evaluada:** `feature/h51-filtros-homogeneos-supervisor` (actualizada con `origin/feature/h51-filtros-homogeneos-supervisor`).  
> **Commits Evaluados (Conventional Commits):**  
> * `feat(supervisor): implementar vista de listado de misiones solo lectura y drawer de inspección (H48)`  
> * `docs(manuals): agregar manual de usuario de supervisión de misiones (H48)`  
> * `feat(supervisor): implementar hook useFiltrosSupervisor y BarraFiltrosSupervisor con URLSearchParams (H51)`  
> * `docs(supervisor): documentar estándar de filtros homogéneos H51 y manual de usuario`  
> * `chore(git): integrar origin/feature/h48-listado-misiones-supervisor y sincronizar tipos OpenAPI`  
> * `fix(supervisor,incidentes): resolver observaciones QA H51 en debounce, paginacion URL, incidentesService y barra de filtros`  
> * `test(h51): eliminar warning act y agregar pruebas de regresion para BUG-H51-WEB-02 a BUG-H51-WEB-06`  
> * `chore(git): integrar origin/develop (H49) y sincronizar tipos OpenAPI`  
> * `feat(supervisor,mapa): integrar BarraFiltrosSupervisor y useFiltrosSupervisor en /gestion/supervisor/mapa (BUG-H51-WEB-01)`  
> * `test(h51): agregar pruebas de regresion para integracion H51 en mapa y navegacion Misiones-Mapa`  
>  
> **Contraparte Backend Evaluada (`sgrai-api` — `feature/h51-filtros-homogeneos-supervisor`):**  
> * `feat(supervision): estandarizar filtros homogéneos H51 en incidentes, misiones e índices 094`  
> * `docs(api): documentar estándar de filtros homogéneos de supervisión (H51)`  
> * `chore(git): integrar origin/feature/h48-listado-misiones-supervisor y resolver conflictos`  
> * `fix(incidentes,misiones,seguridad): resolver observaciones QA H51 en RBAC, zona horaria, query params, busqueda e indices`  
> * `test(h51): agregar pruebas de regresion para BUG-H51-API-01 a BUG-H51-API-06`  
> * `chore(git): integrar origin/develop (H49) en rama H51`  
> * `feat(geolocalizacion,incidentes): habilitar filtros homogeneos H51 y normalizacion de query params en GET /api/incidentes/mapa`  
>  
> **Fecha de Auditoría Inicial QA:** 07 de Diciembre de 2026 23:45.  
> **Fecha de Re-Test Ronda 1:** 08 de Diciembre de 2026 23:59.  
> **Fecha de Re-Test Ronda 2:** 09 de Diciembre de 2026 20:20.  
> **Estado de Certificación:** 🔴 **RECHAZADO EN RE-TEST QA (RONDA 2) — 5 DEFECTOS CORREGIDOS (`BUG-H51-WEB-02` a `BUG-H51-WEB-06`), 3 DEFECTOS ABIERTOS (`BUG-H51-WEB-01` Crítico, `BUG-H51-WEB-07` Alto, `BUG-H51-WEB-08` Medio)**.

---

## 1. Resumen Ejecutivo de Auditoría Técnica y Re-Test (Ronda 2)

La presente auditoría técnica de aseguramiento de calidad evalúa la tercera iteración de la historia de usuario **HU-51** en la rama `feature/h51-filtros-homogeneos-supervisor` de `sgrai-web` y su contraparte homóloga en `sgrai-api`.

El alcance verificado en esta ronda incorpora sobre lo ya auditado:
- Integración de `origin/develop` (`H49` + `H62`) en `sgrai-web` y de `H49` en `sgrai-api`.
- Conexión de `useFiltrosSupervisor` y `BarraFiltrosSupervisor` en `/gestion/supervisor/mapa` (`src/app/(gestion)/gestion/supervisor/mapa/page.tsx` con `<Suspense>`, `MapaIntegralSupervisorClient.tsx`, `useMapaIntegralSupervisor.ts`, `mapaIntegralService.ts`, `OPCIONES_ESTADO_MAPA_SUPERVISOR` en `src/types/supervisorFiltros.ts`).
- Habilitación de filtros homogéneos H51 (`fechaDesde`, `fechaHasta`, `eventoAtpId`, `busqueda`) y `normalizarQueryParams` en `GET /api/incidentes/mapa` (`incidente-mapa.schema.ts`, `incidente-mapa.repository.ts`, `mapa.route-helper.ts`).
- Pruebas de regresión agregadas en `MapaIntegralSupervisorClient.test.tsx`, `useMapaIntegralSupervisor.test.ts`, `mapaIntegralService.test.ts`, `AppSidebar.test.tsx`, `incidente-mapa.test.ts` y `app/api/incidentes/mapa/__tests__/route.test.ts`.

### Hallazgos del Re-Test Ronda 2 (`09/12/2026 20:20`)
1. **Avances verificados en verde:**
   - **Los 5 defectos previamente resueltos (`BUG-H51-WEB-02` a `BUG-H51-WEB-06`) se mantienen en estado `CORREGIDO` sin regresiones**, con `191/191` suites (`1480/1480` tests) en `sgrai-web`, `0` errores en `tsc` y `eslint`, `0` warnings `act(...)` en `BarraFiltrosSupervisor.test.tsx` y build de producción limpio (`53/53` rutas).
   - **Integración funcional de `/gestion/supervisor/mapa` (`CP-H51-WEB-13`):** La vista cartográfica renderiza `BarraFiltrosSupervisor`, lee los 6 filtros desde `URLSearchParams`, bloquea consultas cuando `errorRangoFechas` está activo, sanea parámetros vacíos en `mapaIntegralService`, navega desde y hacia `/gestion/supervisor/misiones` mediante `AppSidebar` preservando filtros transversales sin `estado`, y `GET /api/incidentes/mapa` responde `HTTP 200` en vivo con los filtros H51 y `HTTP 400` ante rangos inválidos.
2. **Defectos abiertos que impiden la aprobación:**
   - **`BUG-H51-WEB-01` (`ABIERTO` — Crítica, CA-1):** Pese al avance logrado integrando `/gestion/supervisor/mapa`, dentro de esta rama siguen existiendo únicamente **2 de las 4 vistas** del módulo (`Misiones` y `Mapa Integral`). **`Dashboard`** (`/gestion/dashboard`, en rama remota `feature/h45-dashboard-estadistico-supervisor`) e **`Incidentes`** (`/gestion/supervisor/incidentes`, en rama remota `feature/H47-listado-incidentes-supervisor`) no se encuentran presentes ni integradas en la rama evaluada; `navItems.ts` y `GestionModulosGrid.tsx` mantienen `Dashboard` como `disabled: true` (`Próx.` / `Próximamente`), y en `sgrai-api` `GET /api/dashboard/estadisticas` continúa respondiendo `HTTP 404`.
   - **`BUG-H51-WEB-07` (`ABIERTO` — Alta, Contrato OpenAPI y Convergencia Git en `sgrai-api`):** Al integrar `origin/develop` (`H62`) en `sgrai-web`, `src/types/api-generated.d.ts` incorporó cambios de contrato (`GET /api/eventos-atp` con `estado: "TODOS"`, `tipoAmenaza`, `fechaDesde`, `fechaHasta` y `GET /api/eventos-atp/{id}/resumen`). En `sgrai-api`, `feature/h51-filtros-homogeneos-supervisor` no integró `origin/develop` tras `PR #66` (H44) y `PR #71` (H62), generando **`275` líneas de divergencia** respecto al `GET /openapi.json` en vivo y **`4` conflictos reales de fusión** en `git merge-tree --write-tree origin/develop HEAD` (`docs/api/incidentes.md`, `docs/database/README.md`, `incidente-kanban.repository.test.ts` e `incidente-kanban.service.test.ts`).
   - **`BUG-H51-WEB-08` (`ABIERTO` — Media, Reactividad y Consistencia de Capas en Mapa):** (a) En `useMapaIntegralSupervisor.ts` (líneas `590-594` y `608-626`), actualizar `ultimoFiltroSoloIncidentesRef.current` dentro de `queueMicrotask` provoca que, ante un cambio simultáneo de `delegacionId` y criterios exclusivos de incidentes (ej. clic en **Limpiar Filtros**), el segundo `useEffect` dispare una petición duplicada a `GET /api/incidentes/mapa` en paralelo a `cargarTodasLasCapas`; (b) en `MapaIntegralSupervisorClient.tsx` (líneas `155-170`), condicionar `<EmptyState />` a `totalElementos === 0` omite retroalimentación vacía cuando filtros exclusivos de incidentes arrojan `0` registros mientras persisten puntos críticos, recursos o unidades en terreno; (c) en `sgrai-api`, `GET /api/geolocalizacion/posiciones/route.ts` (línea `28`) no usa `normalizarQueryParams` y retorna `HTTP 400` ante `?delegacionId=`.

| Métrica de Calidad | Inicial (`07/12 23:45`) | Re-Test R1 (`08/12 23:59`) | Re-Test R2 (`09/12 20:20`) | Observaciones Verificadas en Re-Test R2 |
|---|---:|---:|---:|---|
| **Total de Ítems en Matriz** | **18** | **18** | **21** | 8 Defectos (`BUG-H51-WEB-01` a `08`) + 13 Casos (`CP-H51-WEB-01` a `13`) |
| **Ítems Aprobados / Corregidos** | **12 / 18** | **17 / 18** | **17 / 21** | `5 CORREGIDO` (`02`–`06`) + `12 APROBADO` (`CP-01`–`10`, `CP-12`, `CP-13`) |
| **Ítems Abiertos / Fallidos** | **6** | **1** | **4** (`3 ABIERTO` + `1 FALLIDO`) | `BUG-01` (Crítica), `BUG-07` (Alta), `BUG-08` (Media) + `CP-11` (`FALLIDO` por OpenAPI) |
| **Tasa de Aprobación (% Matriz)** | **66.7%** | **94.4%** | **81.0%** | 17 ítems conformes / 21 totales evaluados |
| **Suites Focalizadas (`sgrai-web`)** | **7/7 (45 tests)** | **8/8 (65 tests)** | **11/11 (80/80 tests)** | Incluye Mapa Integral y `AppSidebar` en `4.23s`, `0` warnings `act(...)` |
| **Filtro Vitest `-t "H51"`** | **6/181 (15 tests)** | **7/181 (26 tests)** | **10/191 archivos (31 tests)** | `31 passed \| 1449 skipped (1480)` en `34.57s` |
| **Filtro Vitest `-t "BUG-H51-WEB"`** | **-** | **6/181 (8 tests)** | **9/191 archivos (13 tests)** | `13 passed \| 1467 skipped (1480)` en `29.04s` |
| **Regresión Global `sgrai-web`** | **181/181 (1405)** | **181/181 (1423)** | **191/191 (1480/1480 tests)** | 100% aprobado en `38.56s` |
| **Suites H51 `sgrai-api` (Vitest)** | **4/4 (41 tests)** | **9/9 (73 tests)** | **11/11 (85/85 tests)** | Incluye `incidente-mapa.test.ts` (5) y `incidentes/mapa/route.test.ts` (7) en `1.19s` |
| **Chequeo de Tipos (`tsc --noEmit`)** | **0 errores** | **0 errores** | **0 errores (`web` y `api`)** | Exit code `0` en ambos repositorios |
| **ESLint (`sgrai-web`)** | **0 errores** | **0 errores** | **0 errores** | `0` errores y `0` warnings en 22 archivos H51/Mapa; `5` warnings preexistentes |
| **Build Producción (`next build`)** | **Exit 0 (`52/52`)** | **Exit 0 (`52/52`)** | **Exit 0 (`53/53`)** | Compilación `13.6s`, TS `10.5s`, `53/53` páginas estáticas en `1304ms` (incluye `/gestion/supervisor/mapa`) |
| **Paridad OpenAPI (`api-generated.d.ts`)** | **0 diffs** | **0 diffs** | 🔴 **275 líneas de diff** | Divergencia en `/api/eventos-atp` y `/api/eventos-atp/{id}/resumen` (`BUG-H51-WEB-07`) |
| **Simulación Merge (`origin/develop`)** | **0 conflictos** | **0 conflictos** | 🟡 **Web: 0 \| API: 4 conflictos** | `web` fusiona limpio; `api` falla con conflictos en `incidentes.md`, `README.md` y 2 suites Kanban |

---

## 2. Registro Técnico de Defectos Detectados

| ID Defecto | Título y Descripción Técnica del Defecto | Severidad | Archivo(s) Afectado(s) | Fecha Hallazgo | Estado | Fecha Re-Test | Solución / Commit |
|---|---|:---:|---|:---:|:---:|:---:|---|
| `BUG-H51-WEB-01` | **Cobertura parcial de vistas del módulo Supervisión (CA-1): solo `/gestion/supervisor/misiones` y `/gestion/supervisor/mapa` existen en la rama; `Dashboard` e `Incidentes` siguen ausentes.** En Re-Test R2 se integró `origin/develop` (`H49`) y se conectó `BarraFiltrosSupervisor` y `useFiltrosSupervisor` en `/gestion/supervisor/mapa` junto con `GET /api/incidentes/mapa` (`200 OK`). Sin embargo, en `feature/h51-filtros-homogeneos-supervisor` de `sgrai-web` solo están operativas **2 de las 4 vistas** del CA-1: `src/app/(gestion)/gestion/supervisor/` carece de `dashboard` e `incidentes`; `navItems.ts` (líneas 102–109) y `GestionModulosGrid.tsx` (líneas 196–205) mantienen `Dashboard` con `disabled: true` (`Próx.` / `Próximamente`); y en `sgrai-api`, `GET /api/dashboard/estadisticas` continúa respondiendo `HTTP 404` mientras `H45` y `H47` permanecen en ramas remotas sin converger. | Crítica | `src/app/(gestion)/gestion/supervisor/`, `src/components/layout/navItems.ts`, `src/components/gestion/GestionModulosGrid.tsx`, `docs/architecture/architecture.md` | 07/12/2026 23:45 | `ABIERTO` | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H51-WEB-07` | **Desincronización de contrato OpenAPI (`275` líneas de diff) entre `sgrai-web` y `sgrai-api`, y `4` conflictos reales de merge en `sgrai-api` frente a `origin/develop`.** `sgrai-web` integró `origin/develop` (incluyendo `H62`), actualizando `src/types/api-generated.d.ts` con `estado: "TODOS"`, `tipoAmenaza`, `fechaDesde`, `fechaHasta` en `GET /api/eventos-atp` y el endpoint `GET /api/eventos-atp/{id}/resumen`. La rama homóloga `feature/h51-filtros-homogeneos-supervisor` de `sgrai-api` no integró `origin/develop` tras `PR #66` (H44) y `PR #71` (H62), generando `275` líneas de diferencia frente a `http://localhost:3001/openapi.json` y `4` conflictos en `git merge-tree --write-tree origin/develop HEAD` (`docs/api/incidentes.md`, `docs/database/README.md`, `incidente-kanban.repository.test.ts` e `incidente-kanban.service.test.ts`). | Alta | `src/types/api-generated.d.ts`, `../api/src/lib/openapi/index.ts`, `../api/src/modules/incidentes/` | 09/12/2026 20:20 | `ABIERTO` | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H51-WEB-08` | **Doble consulta concurrente a `/api/incidentes/mapa` al variar `delegacionId` junto a filtros exclusivos, omisión de aviso vacío con otras capas activas y falta de `normalizarQueryParams` en `/api/geolocalizacion/posiciones`.** (1) En `useMapaIntegralSupervisor.ts` (líneas `590-594` y `608-626`), la actualización de `ultimoFiltroSoloIncidentesRef.current` dentro de `queueMicrotask` provoca que, al cambiar simultáneamente `delegacionId` y otro filtro tras la carga inicial (ej. clic en `Limpiar Filtros`), el segundo `useEffect` se ejecute antes de la microtarea y dispare `cargarCapaIndividual('incidentes')` en paralelo a `cargarTodasLasCapas`; (2) en `MapaIntegralSupervisorClient.tsx` (líneas `155-170`), `<EmptyState />` depende de `totalElementos === 0`, omitiendo retroalimentación vacía cuando un filtro exclusivo de incidentes retorna `0` incidentes mientras existen puntos críticos (`7`), recursos (`1`) o unidades activas; (3) en `../api/src/app/api/geolocalizacion/posiciones/route.ts` (línea `28`), `Object.fromEntries(...)` sin `normalizarQueryParams` retorna `400 Bad Request` ante `?delegacionId=`. | Media | `src/hooks/useMapaIntegralSupervisor.ts`, `src/components/supervisor/MapaIntegralSupervisorClient.tsx`, `../api/src/app/api/geolocalizacion/posiciones/route.ts` | 09/12/2026 20:20 | `ABIERTO` | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H51-WEB-02` | **Anulación efectiva del *debounce* de búsqueda en `SupervisorMisionesPage` y `useMisiones` al invocar `cambiarPagina(1)` en cada pulsación de tecla.** **Verificación Re-Test:** `manejarCambioFiltro` solo delega a `actualizarFiltro`, `useMisiones.cambiarPagina` cortocircuita cuando `prev.page === nuevaPagina`, y `SupervisorMisionesPage.test.tsx` (`vi.useFakeTimers()`) confirma `0` llamadas tras ráfagas de teclado antes de `300 ms` y `1` única consulta al vencer el timer. | Alta | `src/app/(gestion)/gestion/supervisor/misiones/page.tsx`, `src/hooks/useMisiones.ts`, `src/components/supervisor/BarraFiltrosSupervisor.tsx` | 07/12/2026 23:45 | `CORREGIDO` | 09/12/2026 20:20 | fix(supervisor,incidentes): resolver observaciones QA H51 en debounce, paginacion URL, incidentesService y barra de filtros |
| `BUG-H51-WEB-03` | **Desincronización de paginación (`page`/`limit`) respecto a `URLSearchParams` y falso `EmptyState` tras cambios de historial o enlaces.** **Verificación Re-Test:** `SupervisorMisionesPage` sincroniza `page` y `limit` (`[10, 20, 50]`) con `URLSearchParams` y `useMisiones` reinicia `page` a `1` ante cambios de `claveFiltrosExternosSinPagina` sin parámetro explícito de página. | Alta | `src/app/(gestion)/gestion/supervisor/misiones/page.tsx`, `src/hooks/useMisiones.ts` | 07/12/2026 23:45 | `CORREGIDO` | 09/12/2026 20:20 | fix(supervisor,incidentes): resolver observaciones QA H51 en debounce, paginacion URL, incidentesService y barra de filtros |
| `BUG-H51-WEB-04` | **`incidentesService.listar()` enviaba cadenas vacías (`""`) en parámetros H51, conservaba `as unknown as`, descartaba detalles `400` y restringía el texto `403` al Encargado.** **Verificación Re-Test:** `incidentesService.ts` elimina `as unknown as`, omite vacíos/espacios, propaga detalle `400`, usa texto neutro en `403` y `GET /api/incidentes?delegacionId=&fechaDesde=&busqueda=` responde `HTTP 200` en vivo. | Alta | `src/services/incidentesService.ts` | 07/12/2026 23:45 | `CORREGIDO` | 09/12/2026 20:20 | fix(supervisor,incidentes): resolver observaciones QA H51 en debounce, paginacion URL, incidentesService y barra de filtros |
| `BUG-H51-WEB-05` | **Inconsistencias de contador con `mostrarEstado={false}`, UUID crudo de Evento ATP, falta de `maxLength={120}`, resurrección de borrador de búsqueda y pérdida de `estado` al pulsar ruta activa en `AppSidebar`.** **Verificación Re-Test:** `contarFiltrosSupervisorActivos` respeta `incluirEstado`, `BarraFiltrosSupervisor` aplica fallback legible para Evento ATP y `maxLength={120}`, `useFiltrosSupervisor` usa `estadoBusqueda` de render y `AppSidebar` conserva la ruta activa intacta. | Media | `src/components/supervisor/BarraFiltrosSupervisor.tsx`, `src/components/common/filters/FilterSearchInput.tsx`, `src/hooks/useFiltrosSupervisor.ts`, `src/components/layout/AppSidebar.tsx`, `src/types/supervisorFiltros.ts` | 07/12/2026 23:45 | `CORREGIDO` | 09/12/2026 20:20 | fix(supervisor,incidentes): resolver observaciones QA H51 en debounce, paginacion URL, incidentesService y barra de filtros |
| `BUG-H51-WEB-06` | **Advertencia `act(...)` en `BarraFiltrosSupervisor.test.tsx` y brechas de cobertura para selectores, chips individuales, debounce y bloqueo por rango de fechas inválido.** **Verificación Re-Test:** `BarraFiltrosSupervisor.test.tsx` (`3/3`) ejecuta con `0` warnings `act(...)` y `SupervisorMisionesPage.test.tsx` (`11/11`) cubre todos los escenarios agregados. | Baja | `src/components/supervisor/__tests__/BarraFiltrosSupervisor.test.tsx`, `src/components/supervisor/misiones/__tests__/SupervisorMisionesPage.test.tsx` | 07/12/2026 23:45 | `CORREGIDO` | 09/12/2026 20:20 | test(h51): eliminar warning act y agregar pruebas de regresion para BUG-H51-WEB-02 a BUG-H51-WEB-06 |

---

## 3. Matriz Consolidada de Casos de Prueba (13 Columnas)

| ID Caso | Título del Caso de Prueba | Tipo de Prueba | Nivel | Prioridad | Precondición | Datos de Prueba (Payload / Headers / Query) | Resultado Esperado | Resultado Obtenido | Estado | Fecha / Hora Ejecución | Fecha / Hora Re-Test | Solución / Commit |
|---|---|---|---|---|---|---|---|---|:---:|:---:|:---:|---|
| `BUG-H51-WEB-01` | Integración de `useFiltrosSupervisor` y `BarraFiltrosSupervisor` en las 4 vistas del módulo Supervisión (`Dashboard`, `Incidentes`, `Misiones`, `Mapa`) y disponibilidad de sus rutas/endpoints (CA-1) | Integración / Cobertura | Sistema / Rutas | Crítica | Rama `feature/h51-filtros-homogeneos-supervisor` en `sgrai-web` y `sgrai-api` | Rutas `/gestion/dashboard`, `/gestion/supervisor/incidentes`, `/gestion/supervisor/misiones`, `/gestion/supervisor/mapa`; `GET /api/dashboard/estadisticas`, `GET /api/incidentes` y `GET /api/incidentes/mapa` | Las 4 vistas existen en `src/app/`, habilitan enlaces activos en `AppSidebar` (`navItems.ts`) e integran `BarraFiltrosSupervisor` + `useFiltrosSupervisor`, con endpoints `200 OK` | `/gestion/supervisor/misiones`, `/gestion/supervisor/mapa` y `GET /api/incidentes/mapa` ya integran H51 (`200 OK`); sin embargo, `Dashboard` (`/gestion/dashboard` sigue `disabled: true` y `/api/dashboard/estadisticas` retorna `404`) e `Incidentes` (`/gestion/supervisor/incidentes`) siguen ausentes en esta rama | **ABIERTO** | 07/12/2026 23:45 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H51-WEB-07` | Paridad OpenAPI completa entre `src/types/api-generated.d.ts` y `sgrai-api` vivo más convergencia limpia de `sgrai-api` con `origin/develop` | Contrato / Git | Repositorio / OpenAPI | Alta | Ramas `feature/h51-filtros-homogeneos-supervisor` en `sgrai-web` y `sgrai-api` tras integrar `origin/develop` (`H62`) en `web` | `npx openapi-typescript http://localhost:3001/openapi.json` vs `src/types/api-generated.d.ts` y `git -C ../api merge-tree --write-tree origin/develop HEAD` | `0` diferencias OpenAPI y `0` conflictos de fusión frente a `origin/develop` en ambos repositorios | `diff -u` arroja `275` líneas de diferencia (contrato H62 de `/api/eventos-atp` y `/api/eventos-atp/{id}/resumen` ausente en `api`) y `merge-tree` en `api` detecta `4` conflictos (`incidentes.md`, `README.md` y 2 suites Kanban) | **ABIERTO** | 09/12/2026 20:20 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H51-WEB-08` | Refresco sin duplicidad al cambiar `delegacionId` con filtros exclusivos, feedback vacío por capa incidentes en Mapa y normalización en `/api/geolocalizacion/posiciones` | Concurrencia / UX / API | Hook / UI / Route | Media | Vista `/gestion/supervisor/mapa` cargada con `7` puntos críticos y `1` recurso activos; consulta a `/api/geolocalizacion/posiciones?delegacionId=` | Clic en `Limpiar Filtros` tras aplicar `delegacionId` + `busqueda`; búsqueda con 0 incidentes y >0 puntos críticos; `GET /api/geolocalizacion/posiciones?incluirUltimaPersistida=true&delegacionId=` | Solo 1 consulta a `/api/incidentes/mapa` al limpiar filtros; feedback explícito cuando incidentes es `0` con otras capas no vacías; `HTTP 200` en `/api/geolocalizacion/posiciones?delegacionId=` | `ultimoFiltroSoloIncidentesRef` en `queueMicrotask` provoca segunda llamada en `cargarCapaIndividual`; `totalElementos > 0` omite `<EmptyState />` cuando solo incidentes arroja `0`; `/api/geolocalizacion/posiciones` retorna `HTTP 400` sin `normalizarQueryParams` | **ABIERTO** | 09/12/2026 20:20 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H51-WEB-02` | Debounce de 300 ms en búsqueda libre sin disparos inmediatos hacia `GET /api/misiones` en `SupervisorMisionesPage` (CA-5) | Rendimiento / Reactividad | UI / Hook | Alta | Vista `/gestion/supervisor/misiones` renderizada con `useFiltrosSupervisor` y `useMisiones` | Pulsaciones sucesivas `P`, `i`, `c`, `a`, `r`, `t`, `e` en `Búsqueda libre` antes de 300 ms | `misionesService.listar` no se invoca por cada carácter; se ejecuta una sola consulta tras 300 ms con `busqueda='Picarte'` y `page=1` | Re-Test R2 conforme: `useMisiones.test.ts` (`5/5`) y `SupervisorMisionesPage.test.tsx` (`11/11`) verifican debounce `300 ms` sin disparos por tecla | **CORREGIDO** | 07/12/2026 23:45 | 09/12/2026 20:20 | fix(supervisor,incidentes): resolver observaciones QA H51 en debounce, paginacion URL, incidentesService y barra de filtros |
| `BUG-H51-WEB-03` | Sincronización de paginación (`page`/`limit`) y reinicio de página ante cambios externos de `URLSearchParams` en `SupervisorMisionesPage` (CA-3) | Funcional / Navegación | UI / Hook | Alta | Usuario avanza a página 2 (`page=2` en URL) y cambia filtros mediante historial o enlace externo sin `?page=` | Cambio de `?page=2` a `?estado=EN_CURSO` en `useSearchParams()` | `page` se reinicia a `1` al variar `claveFiltrosExternosSinPagina` y `page`/`limit` persisten en URL evitando falsos `EmptyState` | Re-Test R2 conforme: paginación sincronizada en URL y transición desde página `2` sin falso `EmptyState` | **CORREGIDO** | 07/12/2026 23:45 | 09/12/2026 20:20 | fix(supervisor,incidentes): resolver observaciones QA H51 en debounce, paginacion URL, incidentesService y barra de filtros |
| `BUG-H51-WEB-04` | Sanitización de query parameters vacíos (`""`), tipado OpenAPI sin cast forzado y manejo `400`/`403` en `incidentesService.listar()` | Contrato API / Integración | Service / DAL | Alta | Invocación de `incidentesService.listar()` con campos vacíos o en blanco y prueba viva con `?delegacionId=&fechaDesde=&busqueda=` | `{ delegacionId: '', fechaDesde: '   ', busqueda: '' }` y respuesta `400` / `403` | Omite parámetros vacíos o en blanco de la consulta, prescinde de `as unknown as`, expone detalle `400` y emite mensaje RBAC neutro en `403` | Re-Test R2 conforme: `incidentesService.test.ts` (`12/12`) aprobado sin regresiones | **CORREGIDO** | 07/12/2026 23:45 | 09/12/2026 20:20 | fix(supervisor,incidentes): resolver observaciones QA H51 en debounce, paginacion URL, incidentesService y barra de filtros |
| `BUG-H51-WEB-05` | Consistencia de contador con `mostrarEstado={false}`, etiquetas legibles de Evento ATP, límite `120` chars en input, limpieza de borrador y clic en ruta activa de `AppSidebar` | Usabilidad / Estado / UI | Componente / Hook | Media | `BarraFiltrosSupervisor` con `mostrarEstado={false}` y `?estado=EN_CURSO`; ATP en carga/no hallado; input 120 chars; ruta activa en `AppSidebar` | `mostrarEstado={false}` + `estado='EN_CURSO'`; `eventoAtpId` sin catálogo; `maxLength`; cambio y retorno de URL en `busqueda`; clic en ruta activa | Ignora `estado` oculto en contador, muestra fallback legible en lugar de UUID crudo, aplica `maxLength={120}`, limpia borrador descartado y conserva `estado` en clic sobre ruta activa | Re-Test R2 conforme: `BarraFiltrosSupervisor.test.tsx` (`3/3`), `useFiltrosSupervisor.test.ts` (`6/6`) y `AppSidebar.test.tsx` (`10/10`) aprobados | **CORREGIDO** | 07/12/2026 23:45 | 09/12/2026 20:20 | fix(supervisor,incidentes): resolver observaciones QA H51 en debounce, paginacion URL, incidentesService y barra de filtros |
| `BUG-H51-WEB-06` | Eliminación de warning `act(...)` en `BarraFiltrosSupervisor.test.tsx` y cobertura de selectores, chips individuales, debounce y error de rango en página | Calidad de Pruebas | Suite Vitest | Baja | Ejecución de suites Vitest en `src/components/supervisor/` y `misiones/` | `npx vitest run src/components/supervisor/__tests__/BarraFiltrosSupervisor.test.tsx` y `SupervisorMisionesPage.test.tsx` | `0` warnings `act(...)` en `stderr` y pruebas explícitas para selectores, remoción individual de chip, debounce y bloqueo por rango inválido | Re-Test R2 conforme: `11/11` suites (`80/80` tests) ejecutadas con `0` warnings `act(...)` en `BarraFiltrosSupervisor.test.tsx` | **CORREGIDO** | 07/12/2026 23:45 | 09/12/2026 20:20 | test(h51): eliminar warning act y agregar pruebas de regresion para BUG-H51-WEB-02 a BUG-H51-WEB-06 |
| `CP-H51-WEB-01` | Parseo y saneamiento defensivo de parámetros válidos y corruptos desde `URLSearchParams` en `parsearFiltrosSupervisorDesdeSearchParams` (CA-2, CA-3) | Pruebas Unitarias | Utilidad / Tipos | Crítica | Suite `useFiltrosSupervisor.test.ts` | `delegacionId=3000...0001&estado=en_curso&fechaDesde=2026-10-01&fechaHasta=2026-10-31&eventoAtpId=5000...0001&busqueda=%20Picarte%20`; luego valores corruptos (`no-uuid`, `2026-02-30`, `INVALIDO`) | Normaliza `estado` a mayúsculas, recorta `busqueda` y reemplaza valores corruptos o fechas inexistentes por cadena vacía sin lanzar excepciones | Verificado en `useFiltrosSupervisor.test.ts` (`6/6` tests aprobados en Re-Test R2) | **APROBADO** | 07/12/2026 23:45 | 09/12/2026 20:20 | feat(supervisor): implementar hook useFiltrosSupervisor y BarraFiltrosSupervisor con URLSearchParams (H51) |
| `CP-H51-WEB-02` | Serialización en `serializarFiltrosSupervisorASearchParams` preservando parámetros propios de vista y reiniciando `page` (CA-3) | Pruebas Unitarias | Utilidad / Tipos | Alta | Suite `useFiltrosSupervisor.test.ts` | Base `'tipoMision=PREVENCION&page=4&limit=20'` con `{ reiniciarPagina: true }` y filtros H51 parciales | Mantiene `tipoMision` y `limit`, elimina `page`, escribe criterios no vacíos y elimina claves vacías | Verificado en `useFiltrosSupervisor.test.ts` (`6/6` tests aprobados en Re-Test R2) | **APROBADO** | 07/12/2026 23:45 | 09/12/2026 20:20 | feat(supervisor): implementar hook useFiltrosSupervisor y BarraFiltrosSupervisor con URLSearchParams (H51) |
| `CP-H51-WEB-03` | Validación en cliente de rango de fechas (`fechaDesde <= fechaHasta` y máximo `366` días) y alerta accesible `role="alert"` en `BarraFiltrosSupervisor` (CA-2, CA-7) | Pruebas Unitarias / A11y | Utilidad / UI | Alta | Render de `BarraFiltrosSupervisor` con `fechaDesde > fechaHasta` o rango > 366 días | `('2026-10-01','2026-10-31')`, `('2026-11-10','2026-11-01')`, `('2025-01-01','2026-01-03')` | Retorna mensaje descriptivo ante rango invertido o > 366 días, muestra `role="alert"` y aplica `aria-invalid="true"` + `aria-describedby` en ambos inputs de fecha | Verificado en `useFiltrosSupervisor.test.ts`, `BarraFiltrosSupervisor.test.tsx`, `SupervisorMisionesPage.test.tsx` y `MapaIntegralSupervisorClient.test.tsx` | **APROBADO** | 07/12/2026 23:45 | 09/12/2026 20:20 | feat(supervisor): implementar hook useFiltrosSupervisor y BarraFiltrosSupervisor con URLSearchParams (H51) |
| `CP-H51-WEB-04` | Inicialización bidireccional desde enlace compartido en `/gestion/supervisor/misiones` y consulta a `misionesService.listar` (CA-2, CA-3) | Integración / UI | Página / Vista | Crítica | Usuario con permiso `misiones:leer` accede a URL con filtros precargados | `?delegacionId=3000...0003&estado=CANCELADA&fechaDesde=2026-10-01&fechaHasta=2026-10-31&eventoAtpId=5000...0001&busqueda=Collico&tipoMision=RECUPERACION` | Pobla los controles de cabecera con los valores de la URL e invoca `misionesService.listar` con todos los filtros activos combinados | Verificado en `SupervisorMisionesPage.test.tsx` (`11/11` tests en `1646ms`) en Re-Test R2 | **APROBADO** | 07/12/2026 23:45 | 09/12/2026 20:20 | fix(supervisor,incidentes): resolver observaciones QA H51 en debounce, paginacion URL, incidentesService y barra de filtros |
| `CP-H51-WEB-05` | Botón visible `"Limpiar Filtros"` restableciendo filtros estándar y adicionales (`tipoMision`) y limpiando la URL en un clic (CA-4) | Funcional / UX | Hook / Página | Crítica | Filtros estándar activos en `/gestion/supervisor/misiones` y `/gestion/supervisor/mapa` | Clic sobre botón `Limpiar Filtros` | Restablece todos los filtros a valores por defecto y ejecuta `router.replace(..., { scroll: false })` | Verificado en `useFiltrosSupervisor.test.ts`, `BarraFiltrosSupervisor.test.tsx`, `SupervisorMisionesPage.test.tsx` y `MapaIntegralSupervisorClient.test.tsx` | **APROBADO** | 07/12/2026 23:45 | 09/12/2026 20:20 | feat(supervisor,mapa): integrar BarraFiltrosSupervisor y useFiltrosSupervisor en /gestion/supervisor/mapa (BUG-H51-WEB-01) |
| `CP-H51-WEB-06` | Despliegue consistente de `<EmptyState />` institucional en `SupervisorMisionesTabla` ante 0 resultados y ocultamiento de `<Pagination />` (CA-6) | Funcional / UI | Componente / Tabla | Alta | Consulta de misiones devuelve `data: []` y `total: 0` (con y sin filtros activos) | `meta: { total: 0, page: 1, limit: 20, totalPages: 0 }` | Renderiza `<EmptyState />` institucional (con botón `"Limpiar filtros"` si `hayFiltrosActivos = true`) y oculta el paginador | Verificado en `SupervisorMisionesPage.test.tsx` (`11/11` tests) sin regresiones en Re-Test R2 | **APROBADO** | 07/12/2026 23:45 | 09/12/2026 20:20 | fix(supervisor): resolver observaciones de QA H48 en listado, drawer, socket y pruebas |
| `CP-H51-WEB-07` | Conformidad visual municipal (`GEMINI.md`) y accesibilidad de `BarraFiltrosSupervisor`: CSS Modules, `border-radius: 0px`, `lucide-react`, 0 emojis y sin `next/font/google` (CA-7) | Estándar UI / A11y | Estático / UI | Media | Inspección de `BarraFiltrosSupervisor.tsx`, `BarraFiltrosSupervisor.module.css` y escaneo global del código fuente | `grep -rn "next/font/google" src` y validación en `BarraFiltrosSupervisor.test.tsx` | Cero emojis, cero `next/font/google`, esquinas rectas `0px`, tokens institucionales (`--color-primary-teal`, `--color-danger`) e íconos `lucide-react` | Verificado en Re-Test R2: `grep` retorna `OK: sin Google Fonts`, `BarraFiltrosSupervisor.test.tsx` (`3/3`) sin warnings `act(...)` | **APROBADO** | 07/12/2026 23:45 | 09/12/2026 20:20 | feat(supervisor): implementar hook useFiltrosSupervisor y BarraFiltrosSupervisor con URLSearchParams (H51) |
| `CP-H51-WEB-08` | Construcción de enlaces entre vistas del módulo en `construirUrlSupervisorConFiltros` y `AppSidebar` preservando filtros transversales y omitiendo `estado` | Pruebas Unitarias / Navegación | Utilidad / Sidebar | Alta | Usuario simulado entre `/gestion/supervisor/misiones` y `/gestion/supervisor/mapa` con filtros + `estado` en URL | Query `?delegacionId=3000...0001&estado=EN_CURSO&fechaDesde=2026-10-01&eventoAtpId=5000...0001&busqueda=Picarte`; clic en `Mapa Integral` y en enlace activo | Propaga filtros transversales y omite `estado` al cambiar de ruta; admite query strings en rutas y conserva URL en clic activo | Verificado en `useFiltrosSupervisor.test.ts` (`6/6`) y `AppSidebar.test.tsx` (`10/10` en `546ms`, incluye navegación real `Misiones` ↔ `Mapa`) | **APROBADO** | 07/12/2026 23:45 | 09/12/2026 20:20 | test(h51): agregar pruebas de regresion para integracion H51 en mapa y navegacion Misiones-Mapa |
| `CP-H51-WEB-09` | Propagación y saneamiento de filtros H51 en `misionesService.listar()`, `incidentesService.listar()` y `mapaIntegralService.listarIncidentesMapa()` sin cadenas vacías | Pruebas Unitarias | Service / DAL | Alta | Suites `misionesService.test.ts` (`15`), `incidentesService.test.ts` (`12`) y `mapaIntegralService.test.ts` (`3`) con `apiClient.GET` mockeado | `delegacionId`, `estado`, `fechaDesde`, `fechaHasta`, `eventoAtpId`, `busqueda`, más campos `""` y `'   '` | Los tres servicios remiten parámetros válidos a `apiClient.GET`, omiten vacíos/espacios y prescinden de aserciones `as unknown as` | Verificado en `misionesService.test.ts` (`15/15`), `incidentesService.test.ts` (`12/12`) y `mapaIntegralService.test.ts` (`3/3`) en Re-Test R2 | **APROBADO** | 07/12/2026 23:45 | 09/12/2026 20:20 | feat(supervisor,mapa): integrar BarraFiltrosSupervisor y useFiltrosSupervisor en /gestion/supervisor/mapa (BUG-H51-WEB-01) |
| `CP-H51-WEB-10` | Validación en vivo de endpoints `GET /api/incidentes/mapa`, `GET /api/misiones`, `GET /api/incidentes`, `GET /api/puntos-criticos/mapa`, `GET /api/recursos/mapa`, `GET /api/delegaciones/limites` y `GET /api/eventos-atp`: filtros H51 (`200`), params vacíos (`200`), errores Zod (`400`), escape `ILIKE` y RBAC (`401`/`403`) | Contrato / Seguridad | API en Vivo (HTTP) | Crítica | Servicio `sgrai-api` activo en `http://localhost:3001` y PostgreSQL en puerto `5001` | Tokens JWT `supervisor@valdivia.cl` y `callcenter@valdivia.cl`; queries H51 en `/api/incidentes/mapa` (válidas, vacías, `%`, rango invertido, >366d, `2026-02-30`), `/api/misiones`, `/api/incidentes` y `/api/eventos-atp` | Todos los endpoints listados retornan `200 OK` al Supervisor; queries vacías normalizan a `200`; `400` en fechas inválidas, `401` sin JWT y `403` para Call Center | Verificado en vivo en Re-Test R2: `/api/incidentes/mapa` (`34` sin filtro, `34` con vacíos, `4` filtrados, `0` con `%`), `400` en 3 casos de fecha, `401`, `403` (`Call Center`), `/api/misiones` (`38`), `/api/incidentes` (`41`), `/api/puntos-criticos/mapa` (`7`), `/api/recursos/mapa` (`1`), `/api/delegaciones/limites` (`4`) y `/api/eventos-atp` (`5`) todos `200 OK` | **APROBADO** | 07/12/2026 23:45 | 09/12/2026 20:20 | feat(geolocalizacion,incidentes): habilitar filtros homogeneos H51 y normalizacion de query params en GET /api/incidentes/mapa |
| `CP-H51-WEB-11` | Paridad exacta de `src/types/api-generated.d.ts` frente al `GET /openapi.json` vivo de `sgrai-api` e integración limpia de `sgrai-api` con `origin/develop` | Contrato / Esquema | Tipos / Repositorio | Alta | `sgrai-api` exponiendo `GET /openapi.json` en `http://localhost:3001` y verificación de merge en `../api` | `npx openapi-typescript http://localhost:3001/openapi.json -o /tmp/h51-openapi-retest2.d.ts`, `diff -u` y `git -C ../api merge-tree` | `0` diferencias entre `src/types/api-generated.d.ts` y el OpenAPI vivo, y `0` conflictos con `origin/develop` | Fallido en Re-Test R2 (`BUG-H51-WEB-07`): `diff -u` arroja `275` líneas de diferencia en `/api/eventos-atp` y `/api/eventos-atp/{id}/resumen` y `merge-tree` en `../api` reporta `4` conflictos con `origin/develop` | **FALLIDO** | 07/12/2026 23:45 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `CP-H51-WEB-12` | Regresión completa `sgrai-web` (`191` suites / `1480` tests), pruebas H51/Mapa `sgrai-api` (`11` suites / `85` tests), `tsc`, `eslint`, `next build` (`53/53`) y convergencia `sgrai-web` con `origin/develop` | Regresión / Build / Git | Repositorio | Crítica | Ejecución integral de scripts de calidad en `feature/h51-filtros-homogeneos-supervisor` | `npm test -- --run`, `npx tsc --noEmit`, `npm run lint`, `npx next build --webpack`, `git merge-tree --write-tree origin/develop HEAD` | 100% de pruebas web (`191`) y API focalizadas (`11`), compilación TypeScript (`web`/`api`), ESLint (`0` errores), build webpack (`53/53`) y merge limpio en `web` | Verificado en Re-Test R2: `191/191` suites web (`1480/1480` en `38.56s`), `11/11` suites API (`85/85` en `1.19s`), `tsc` = `0` errores en web y api, `eslint` = `0` errores, `next build` = `53/53` rutas (`exit 0`), `merge-tree` web = `0` conflictos | **APROBADO** | 07/12/2026 23:45 | 09/12/2026 20:20 | test(h51): agregar pruebas de regresion para integracion H51 en mapa y navegacion Misiones-Mapa |
| `CP-H51-WEB-13` | Integración de `BarraFiltrosSupervisor` y `useFiltrosSupervisor` en `/gestion/supervisor/mapa` (`MapaIntegralSupervisorClient`, `useMapaIntegralSupervisor` y `<Suspense>` en `page.tsx`) | Integración / UI | Página / Hook | Crítica | Usuario con permiso `geolocalizacion:mapa:leer` accede a `/gestion/supervisor/mapa` con filtros URL y luego limpia filtros o ingresa rango inválido | URL `?delegacionId=3000...0001&estado=EN_ATENCION&fechaDesde=2026-10-01&fechaHasta=2026-10-31&eventoAtpId=5000...0001&busqueda=Picarte`; rango `2026-11-10 > 2026-11-01` | Pobla `BarraFiltrosSupervisor`, pasa los 6 filtros a `useMapaIntegralSupervisor`, recarga solo `incidentes` ante cambios exclusivos de incidentes, bloquea consultas (`enabled: false`) con rango inválido y limpia URL con `Limpiar Filtros` | Verificado en `MapaIntegralSupervisorClient.test.tsx` (`5/5` en `410ms`), `useMapaIntegralSupervisor.test.ts` (`5/5` en `85ms`) y ruta estática compilada en `next build` (`53/53`) | **APROBADO** | 09/12/2026 20:20 | 09/12/2026 20:20 | feat(supervisor,mapa): integrar BarraFiltrosSupervisor y useFiltrosSupervisor en /gestion/supervisor/mapa (BUG-H51-WEB-01) |

---

## 4. Bloque TSV

```tsv
ID Caso	Título del Caso de Prueba	Tipo de Prueba	Nivel	Prioridad	Precondición	Datos de Prueba (Payload / Headers / Query)	Resultado Esperado	Resultado Obtenido	Estado	Fecha / Hora Ejecución	Fecha / Hora Re-Test	Solución / Commit
BUG-H51-WEB-01	Integración de useFiltrosSupervisor y BarraFiltrosSupervisor en las 4 vistas del módulo Supervisión (Dashboard, Incidentes, Misiones, Mapa) y disponibilidad de sus rutas/endpoints (CA-1)	Integración / Cobertura	Sistema / Rutas	Crítica	Rama feature/h51-filtros-homogeneos-supervisor en sgrai-web y sgrai-api	Rutas /gestion/dashboard, /gestion/supervisor/incidentes, /gestion/supervisor/misiones, /gestion/supervisor/mapa; GET /api/dashboard/estadisticas, GET /api/incidentes y GET /api/incidentes/mapa	Las 4 vistas existen en src/app/, habilitan enlaces activos en AppSidebar (navItems.ts) e integran BarraFiltrosSupervisor + useFiltrosSupervisor, con endpoints 200 OK	/gestion/supervisor/misiones, /gestion/supervisor/mapa y GET /api/incidentes/mapa ya integran H51 (200 OK); sin embargo, Dashboard (/gestion/dashboard sigue disabled: true y /api/dashboard/estadisticas retorna 404) e Incidentes (/gestion/supervisor/incidentes) siguen ausentes en esta rama	ABIERTO	07/12/2026 23:45	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H51-WEB-07	Paridad OpenAPI completa entre src/types/api-generated.d.ts y sgrai-api vivo más convergencia limpia de sgrai-api con origin/develop	Contrato / Git	Repositorio / OpenAPI	Alta	Ramas feature/h51-filtros-homogeneos-supervisor en sgrai-web y sgrai-api tras integrar origin/develop (H62) en web	npx openapi-typescript http://localhost:3001/openapi.json vs src/types/api-generated.d.ts y git -C ../api merge-tree --write-tree origin/develop HEAD	0 diferencias OpenAPI y 0 conflictos de fusión frente a origin/develop en ambos repositorios	diff -u arroja 275 líneas de diferencia (contrato H62 de /api/eventos-atp y /api/eventos-atp/{id}/resumen ausente en api) y merge-tree en api detecta 4 conflictos (incidentes.md, README.md y 2 suites Kanban)	ABIERTO	09/12/2026 20:20	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H51-WEB-08	Refresco sin duplicidad al cambiar delegacionId con filtros exclusivos, feedback vacío por capa incidentes en Mapa y normalización en /api/geolocalizacion/posiciones	Concurrencia / UX / API	Hook / UI / Route	Media	Vista /gestion/supervisor/mapa cargada con 7 puntos críticos y 1 recurso activos; consulta a /api/geolocalizacion/posiciones?delegacionId=	Clic en Limpiar Filtros tras aplicar delegacionId + busqueda; búsqueda con 0 incidentes y >0 puntos críticos; GET /api/geolocalizacion/posiciones?incluirUltimaPersistida=true&delegacionId=	Solo 1 consulta a /api/incidentes/mapa al limpiar filtros; feedback explícito cuando incidentes es 0 con otras capas no vacías; HTTP 200 en /api/geolocalizacion/posiciones?delegacionId=	ultimoFiltroSoloIncidentesRef en queueMicrotask provoca segunda llamada en cargarCapaIndividual; totalElementos > 0 omite EmptyState cuando solo incidentes arroja 0; /api/geolocalizacion/posiciones retorna HTTP 400 sin normalizarQueryParams	ABIERTO	09/12/2026 20:20	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H51-WEB-02	Debounce de 300 ms en búsqueda libre sin disparos inmediatos hacia GET /api/misiones en SupervisorMisionesPage (CA-5)	Rendimiento / Reactividad	UI / Hook	Alta	Vista /gestion/supervisor/misiones renderizada con useFiltrosSupervisor y useMisiones	Pulsaciones sucesivas P, i, c, a, r, t, e en Búsqueda libre antes de 300 ms	misionesService.listar no se invoca por cada carácter; se ejecuta una sola consulta tras 300 ms con busqueda='Picarte' y page=1	Re-Test R2 conforme: useMisiones.test.ts (5/5) y SupervisorMisionesPage.test.tsx (11/11) verifican debounce 300 ms sin disparos por tecla	CORREGIDO	07/12/2026 23:45	09/12/2026 20:20	fix(supervisor,incidentes): resolver observaciones QA H51 en debounce, paginacion URL, incidentesService y barra de filtros
BUG-H51-WEB-03	Sincronización de paginación (page/limit) y reinicio de página ante cambios externos de URLSearchParams en SupervisorMisionesPage (CA-3)	Funcional / Navegación	UI / Hook	Alta	Usuario avanza a página 2 (page=2 en URL) y cambia filtros mediante historial o enlace externo sin ?page=	Cambio de ?page=2 a ?estado=EN_CURSO en useSearchParams()	page se reinicia a 1 al variar claveFiltrosExternosSinPagina y page/limit persisten en URL evitando falsos EmptyState	Re-Test R2 conforme: paginación sincronizada en URL y transición desde página 2 sin falso EmptyState	CORREGIDO	07/12/2026 23:45	09/12/2026 20:20	fix(supervisor,incidentes): resolver observaciones QA H51 en debounce, paginacion URL, incidentesService y barra de filtros
BUG-H51-WEB-04	Sanitización de query parameters vacíos (""), tipado OpenAPI sin cast forzado y manejo 400/403 en incidentesService.listar()	Contrato API / Integración	Service / DAL	Alta	Invocación de incidentesService.listar() con campos vacíos o en blanco y prueba viva con ?delegacionId=&fechaDesde=&busqueda=	{ delegacionId: '', fechaDesde: '   ', busqueda: '' } y respuesta 400 / 403	Omite parámetros vacíos o en blanco de la consulta, prescinde de as unknown as, expone detalle 400 y emite mensaje RBAC neutro en 403	Re-Test R2 conforme: incidentesService.test.ts (12/12) aprobado sin regresiones	CORREGIDO	07/12/2026 23:45	09/12/2026 20:20	fix(supervisor,incidentes): resolver observaciones QA H51 en debounce, paginacion URL, incidentesService y barra de filtros
BUG-H51-WEB-05	Consistencia de contador con mostrarEstado=false, etiquetas legibles de Evento ATP, límite 120 chars en input, limpieza de borrador y clic en ruta activa de AppSidebar	Usabilidad / Estado / UI	Componente / Hook	Media	BarraFiltrosSupervisor con mostrarEstado=false y ?estado=EN_CURSO; ATP en carga/no hallado; input 120 chars; ruta activa en AppSidebar	mostrarEstado=false + estado='EN_CURSO'; eventoAtpId sin catálogo; maxLength; cambio y retorno de URL en busqueda; clic en ruta activa	Ignora estado oculto en contador, muestra fallback legible en lugar de UUID crudo, aplica maxLength=120, limpia borrador descartado y conserva estado en clic sobre ruta activa	Re-Test R2 conforme: BarraFiltrosSupervisor.test.tsx (3/3), useFiltrosSupervisor.test.ts (6/6) y AppSidebar.test.tsx (10/10) aprobados	CORREGIDO	07/12/2026 23:45	09/12/2026 20:20	fix(supervisor,incidentes): resolver observaciones QA H51 en debounce, paginacion URL, incidentesService y barra de filtros
BUG-H51-WEB-06	Eliminación de warning act(...) en BarraFiltrosSupervisor.test.tsx y cobertura de selectores, chips individuales, debounce y error de rango en página	Calidad de Pruebas	Suite Vitest	Baja	Ejecución de suites Vitest en src/components/supervisor/ y misiones/	npx vitest run src/components/supervisor/__tests__/BarraFiltrosSupervisor.test.tsx y SupervisorMisionesPage.test.tsx	0 warnings act(...) en stderr y pruebas explícitas para selectores, remoción individual de chip, debounce y bloqueo por rango inválido	Re-Test R2 conforme: 11/11 suites (80/80 tests) ejecutadas con 0 warnings act(...) en BarraFiltrosSupervisor.test.tsx	CORREGIDO	07/12/2026 23:45	09/12/2026 20:20	test(h51): eliminar warning act y agregar pruebas de regresion para BUG-H51-WEB-02 a BUG-H51-WEB-06
CP-H51-WEB-01	Parseo y saneamiento defensivo de parámetros válidos y corruptos desde URLSearchParams en parsearFiltrosSupervisorDesdeSearchParams (CA-2, CA-3)	Pruebas Unitarias	Utilidad / Tipos	Crítica	Suite useFiltrosSupervisor.test.ts	delegacionId=3000...0001&estado=en_curso&fechaDesde=2026-10-01&fechaHasta=2026-10-31&eventoAtpId=5000...0001&busqueda=%20Picarte%20; luego valores corruptos (no-uuid, 2026-02-30, INVALIDO)	Normaliza estado a mayúsculas, recorta busqueda y reemplaza valores corruptos o fechas inexistentes por cadena vacía sin lanzar excepciones	Verificado en useFiltrosSupervisor.test.ts (6/6 tests aprobados en Re-Test R2)	APROBADO	07/12/2026 23:45	09/12/2026 20:20	feat(supervisor): implementar hook useFiltrosSupervisor y BarraFiltrosSupervisor con URLSearchParams (H51)
CP-H51-WEB-02	Serialización en serializarFiltrosSupervisorASearchParams preservando parámetros propios de vista y reiniciando page (CA-3)	Pruebas Unitarias	Utilidad / Tipos	Alta	Suite useFiltrosSupervisor.test.ts	Base 'tipoMision=PREVENCION&page=4&limit=20' con { reiniciarPagina: true } y filtros H51 parciales	Mantiene tipoMision y limit, elimina page, escribe criterios no vacíos y elimina claves vacías	Verificado en useFiltrosSupervisor.test.ts (6/6 tests aprobados en Re-Test R2)	APROBADO	07/12/2026 23:45	09/12/2026 20:20	feat(supervisor): implementar hook useFiltrosSupervisor y BarraFiltrosSupervisor con URLSearchParams (H51)
CP-H51-WEB-03	Validación en cliente de rango de fechas (fechaDesde <= fechaHasta y máximo 366 días) y alerta accesible role="alert" en BarraFiltrosSupervisor (CA-2, CA-7)	Pruebas Unitarias / A11y	Utilidad / UI	Alta	Render de BarraFiltrosSupervisor con fechaDesde > fechaHasta o rango > 366 días	('2026-10-01','2026-10-31'), ('2026-11-10','2026-11-01'), ('2025-01-01','2026-01-03')	Retorna mensaje descriptivo ante rango invertido o > 366 días, muestra role="alert" y aplica aria-invalid="true" + aria-describedby en ambos inputs de fecha	Verificado en useFiltrosSupervisor.test.ts, BarraFiltrosSupervisor.test.tsx, SupervisorMisionesPage.test.tsx y MapaIntegralSupervisorClient.test.tsx	APROBADO	07/12/2026 23:45	09/12/2026 20:20	feat(supervisor): implementar hook useFiltrosSupervisor y BarraFiltrosSupervisor con URLSearchParams (H51)
CP-H51-WEB-04	Inicialización bidireccional desde enlace compartido en /gestion/supervisor/misiones y consulta a misionesService.listar (CA-2, CA-3)	Integración / UI	Página / Vista	Crítica	Usuario con permiso misiones:leer accede a URL con filtros precargados	?delegacionId=3000...0003&estado=CANCELADA&fechaDesde=2026-10-01&fechaHasta=2026-10-31&eventoAtpId=5000...0001&busqueda=Collico&tipoMision=RECUPERACION	Pobla los controles de cabecera con los valores de la URL e invoca misionesService.listar con todos los filtros activos combinados	Verificado en SupervisorMisionesPage.test.tsx (11/11 tests en 1646ms) en Re-Test R2	APROBADO	07/12/2026 23:45	09/12/2026 20:20	fix(supervisor,incidentes): resolver observaciones QA H51 en debounce, paginacion URL, incidentesService y barra de filtros
CP-H51-WEB-05	Botón visible "Limpiar Filtros" restableciendo filtros estándar y adicionales (tipoMision) y limpiando la URL en un clic (CA-4)	Funcional / UX	Hook / Página	Crítica	Filtros estándar activos en /gestion/supervisor/misiones y /gestion/supervisor/mapa	Clic sobre botón Limpiar Filtros	Restablece todos los filtros a valores por defecto y ejecuta router.replace(..., { scroll: false })	Verificado en useFiltrosSupervisor.test.ts, BarraFiltrosSupervisor.test.tsx, SupervisorMisionesPage.test.tsx y MapaIntegralSupervisorClient.test.tsx	APROBADO	07/12/2026 23:45	09/12/2026 20:20	feat(supervisor,mapa): integrar BarraFiltrosSupervisor y useFiltrosSupervisor en /gestion/supervisor/mapa (BUG-H51-WEB-01)
CP-H51-WEB-06	Despliegue consistente de EmptyState institucional en SupervisorMisionesTabla ante 0 resultados y ocultamiento de Pagination (CA-6)	Funcional / UI	Componente / Tabla	Alta	Consulta de misiones devuelve data: [] y total: 0 (con y sin filtros activos)	meta: { total: 0, page: 1, limit: 20, totalPages: 0 }	Renderiza EmptyState institucional (con botón "Limpiar filtros" si hayFiltrosActivos = true) y oculta el paginador	Verificado en SupervisorMisionesPage.test.tsx (11/11 tests) sin regresiones en Re-Test R2	APROBADO	07/12/2026 23:45	09/12/2026 20:20	fix(supervisor): resolver observaciones de QA H48 en listado, drawer, socket y pruebas
CP-H51-WEB-07	Conformidad visual municipal (GEMINI.md) y accesibilidad de BarraFiltrosSupervisor: CSS Modules, border-radius: 0px, lucide-react, 0 emojis y sin next/font/google (CA-7)	Estándar UI / A11y	Estático / UI	Media	Inspección de BarraFiltrosSupervisor.tsx, BarraFiltrosSupervisor.module.css y escaneo global del código fuente	grep -rn "next/font/google" src y validación en BarraFiltrosSupervisor.test.tsx	Cero emojis, cero next/font/google, esquinas rectas 0px, tokens institucionales (--color-primary-teal, --color-danger) e íconos lucide-react	Verificado en Re-Test R2: grep retorna OK: sin Google Fonts, BarraFiltrosSupervisor.test.tsx (3/3) sin warnings act(...)	APROBADO	07/12/2026 23:45	09/12/2026 20:20	feat(supervisor): implementar hook useFiltrosSupervisor y BarraFiltrosSupervisor con URLSearchParams (H51)
CP-H51-WEB-08	Construcción de enlaces entre vistas del módulo en construirUrlSupervisorConFiltros y AppSidebar preservando filtros transversales y omitiendo estado	Pruebas Unitarias / Navegación	Utilidad / Sidebar	Alta	Usuario simulado entre /gestion/supervisor/misiones y /gestion/supervisor/mapa con filtros + estado en URL	Query ?delegacionId=3000...0001&estado=EN_CURSO&fechaDesde=2026-10-01&eventoAtpId=5000...0001&busqueda=Picarte; clic en Mapa Integral y en enlace activo	Propaga filtros transversales y omite estado al cambiar de ruta; admite query strings en rutas y conserva URL en clic activo	Verificado en useFiltrosSupervisor.test.ts (6/6) y AppSidebar.test.tsx (10/10 en 546ms, incluye navegación real Misiones-Mapa)	APROBADO	07/12/2026 23:45	09/12/2026 20:20	test(h51): agregar pruebas de regresion para integracion H51 en mapa y navegacion Misiones-Mapa
CP-H51-WEB-09	Propagación y saneamiento de filtros H51 en misionesService.listar(), incidentesService.listar() y mapaIntegralService.listarIncidentesMapa() sin cadenas vacías	Pruebas Unitarias	Service / DAL	Alta	Suites misionesService.test.ts (15), incidentesService.test.ts (12) y mapaIntegralService.test.ts (3) con apiClient.GET mockeado	delegacionId, estado, fechaDesde, fechaHasta, eventoAtpId, busqueda, más campos "" y '   '	Los tres servicios remiten parámetros válidos a apiClient.GET, omiten vacíos/espacios y prescinden de aserciones as unknown as	Verificado en misionesService.test.ts (15/15), incidentesService.test.ts (12/12) y mapaIntegralService.test.ts (3/3) en Re-Test R2	APROBADO	07/12/2026 23:45	09/12/2026 20:20	feat(supervisor,mapa): integrar BarraFiltrosSupervisor y useFiltrosSupervisor en /gestion/supervisor/mapa (BUG-H51-WEB-01)
CP-H51-WEB-10	Validación en vivo de endpoints GET /api/incidentes/mapa, GET /api/misiones, GET /api/incidentes, GET /api/puntos-criticos/mapa, GET /api/recursos/mapa, GET /api/delegaciones/limites y GET /api/eventos-atp: filtros H51 (200), params vacíos (200), errores Zod (400), escape ILIKE y RBAC (401/403)	Contrato / Seguridad	API en Vivo (HTTP)	Crítica	Servicio sgrai-api activo en http://localhost:3001 y PostgreSQL en puerto 5001	Tokens JWT supervisor@valdivia.cl y callcenter@valdivia.cl; queries H51 en /api/incidentes/mapa (válidas, vacías, %, rango invertido, >366d, 2026-02-30), /api/misiones, /api/incidentes y /api/eventos-atp	Todos los endpoints listados retornan 200 OK al Supervisor; queries vacías normalizan a 200; 400 en fechas inválidas, 401 sin JWT y 403 para Call Center	Verificado en vivo en Re-Test R2: /api/incidentes/mapa (34 sin filtro, 34 con vacíos, 4 filtrados, 0 con %), 400 en 3 casos de fecha, 401, 403 (Call Center), /api/misiones (38), /api/incidentes (41), /api/puntos-criticos/mapa (7), /api/recursos/mapa (1), /api/delegaciones/limites (4) y /api/eventos-atp (5) todos 200 OK	APROBADO	07/12/2026 23:45	09/12/2026 20:20	feat(geolocalizacion,incidentes): habilitar filtros homogeneos H51 y normalizacion de query params en GET /api/incidentes/mapa
CP-H51-WEB-11	Paridad exacta de src/types/api-generated.d.ts frente al GET /openapi.json vivo de sgrai-api e integración limpia de sgrai-api con origin/develop	Contrato / Esquema	Tipos / Repositorio	Alta	sgrai-api exponiendo GET /openapi.json en http://localhost:3001 y verificación de merge en ../api	npx openapi-typescript http://localhost:3001/openapi.json -o /tmp/h51-openapi-retest2.d.ts, diff -u y git -C ../api merge-tree	0 diferencias entre src/types/api-generated.d.ts y el OpenAPI vivo, y 0 conflictos con origin/develop	Fallido en Re-Test R2 (BUG-H51-WEB-07): diff -u arroja 275 líneas de diferencia en /api/eventos-atp y /api/eventos-atp/{id}/resumen y merge-tree en ../api reporta 4 conflictos con origin/develop	FALLIDO	07/12/2026 23:45	(Pendiente)	Pendiente (Rechazado en Code Review)
CP-H51-WEB-12	Regresión completa sgrai-web (191 suites / 1480 tests), pruebas H51/Mapa sgrai-api (11 suites / 85 tests), tsc, eslint, next build (53/53) y convergencia sgrai-web con origin/develop	Regresión / Build / Git	Repositorio	Crítica	Ejecución integral de scripts de calidad en feature/h51-filtros-homogeneos-supervisor	npm test -- --run, npx tsc --noEmit, npm run lint, npx next build --webpack, git merge-tree --write-tree origin/develop HEAD	100% de pruebas web (191) y API focalizadas (11), compilación TypeScript (web/api), ESLint (0 errores), build webpack (53/53) y merge limpio en web	Verificado en Re-Test R2: 191/191 suites web (1480/1480 en 38.56s), 11/11 suites API (85/85 en 1.19s), tsc = 0 errores en web y api, eslint = 0 errores, next build = 53/53 rutas (exit 0), merge-tree web = 0 conflictos	APROBADO	07/12/2026 23:45	09/12/2026 20:20	test(h51): agregar pruebas de regresion para integracion H51 en mapa y navegacion Misiones-Mapa
CP-H51-WEB-13	Integración de BarraFiltrosSupervisor y useFiltrosSupervisor en /gestion/supervisor/mapa (MapaIntegralSupervisorClient, useMapaIntegralSupervisor y Suspense en page.tsx)	Integración / UI	Página / Hook	Crítica	Usuario con permiso geolocalizacion:mapa:leer accede a /gestion/supervisor/mapa con filtros URL y luego limpia filtros o ingresa rango inválido	URL ?delegacionId=3000...0001&estado=EN_ATENCION&fechaDesde=2026-10-01&fechaHasta=2026-10-31&eventoAtpId=5000...0001&busqueda=Picarte; rango 2026-11-10 > 2026-11-01	Pobla BarraFiltrosSupervisor, pasa los 6 filtros a useMapaIntegralSupervisor, recarga solo incidentes ante cambios exclusivos de incidentes, bloquea consultas (enabled: false) con rango inválido y limpia URL con Limpiar Filtros	Verificado en MapaIntegralSupervisorClient.test.tsx (5/5 en 410ms), useMapaIntegralSupervisor.test.ts (5/5 en 85ms) y ruta estática compilada en next build (53/53)	APROBADO	09/12/2026 20:20	09/12/2026 20:20	feat(supervisor,mapa): integrar BarraFiltrosSupervisor y useFiltrosSupervisor en /gestion/supervisor/mapa (BUG-H51-WEB-01)
```

---

## 5. Guía de Ejecución Paso a Paso y Evidencias Replicables (Re-Test Ronda 2: `09/12/2026 20:20`)

### 5.1. Pruebas Automatizadas en `sgrai-web` y `sgrai-api` (Vitest)

#### Comando 1: Suites focalizadas de H51, H48 y Mapa Integral en `sgrai-web`
```bash
npx vitest run \
  src/hooks/__tests__/useFiltrosSupervisor.test.ts \
  src/hooks/__tests__/useMisiones.test.ts \
  src/hooks/__tests__/useMapaIntegralSupervisor.test.ts \
  src/components/supervisor/__tests__/BarraFiltrosSupervisor.test.tsx \
  src/components/supervisor/__tests__/MapaIntegralSupervisorClient.test.tsx \
  src/components/supervisor/misiones/__tests__/SupervisorMisionesPage.test.tsx \
  src/components/supervisor/misiones/__tests__/SupervisorMisionDetalleDrawer.test.tsx \
  src/components/layout/__tests__/AppSidebar.test.tsx \
  src/services/__tests__/incidentesService.test.ts \
  src/services/__tests__/misionesService.test.ts \
  src/services/__tests__/mapaIntegralService.test.ts
```

**Salida real observada en Re-Test R2:**
```text
 ✓ src/services/__tests__/incidentesService.test.ts (12 tests) 10ms
 ✓ src/services/__tests__/misionesService.test.ts (15 tests) 34ms
 ✓ src/services/__tests__/mapaIntegralService.test.ts (3 tests) 14ms
 ✓ src/hooks/__tests__/useFiltrosSupervisor.test.ts (6 tests) 45ms
 ✓ src/hooks/__tests__/useMapaIntegralSupervisor.test.ts (5 tests) 85ms
 ✓ src/hooks/__tests__/useMisiones.test.ts (5 tests) 672ms
 ✓ src/components/supervisor/__tests__/BarraFiltrosSupervisor.test.tsx (3 tests) 411ms   # 0 warnings act(...)
 ✓ src/components/supervisor/__tests__/MapaIntegralSupervisorClient.test.tsx (5 tests) 410ms
 ✓ src/components/layout/__tests__/AppSidebar.test.tsx (10 tests) 546ms
 ✓ src/components/supervisor/misiones/__tests__/SupervisorMisionDetalleDrawer.test.tsx (5 tests) 448ms
 ✓ src/components/supervisor/misiones/__tests__/SupervisorMisionesPage.test.tsx (11 tests) 1646ms

 Test Files  11 passed (11)
      Tests  80 passed (80)
   Duration  4.23s
```

#### Comando 2: Filtros `-t "H51"`, `-t "BUG-H51-WEB"` y regresión completa de `sgrai-web`
```bash
npm test -- --run -t "H51"
npm test -- --run -t "BUG-H51-WEB"
npm test -- --run
```

**Salidas reales observadas en Re-Test R2:**
```text
# npm test -- --run -t "H51"
 Test Files  10 passed | 181 skipped (191)
      Tests  31 passed | 1449 skipped (1480)
   Duration  34.57s

# npm test -- --run -t "BUG-H51-WEB"
 Test Files  9 passed | 182 skipped (191)
      Tests  13 passed | 1467 skipped (1480)
   Duration  29.04s

# npm test -- --run
 Test Files  191 passed (191)
      Tests  1480 passed (1480)
   Duration  38.56s
```

#### Comando 3: Suites de contrato, RBAC, mapa H51 y repositorio en `sgrai-api`
```bash
npx vitest run \
  src/lib/shared/__tests__/supervisor-filters.schema.test.ts \
  src/modules/incidentes/__tests__/incidente-kanban.service.test.ts \
  src/modules/incidentes/__tests__/incidente-kanban.repository.test.ts \
  src/modules/incidentes/__tests__/incidente-mapa.test.ts \
  src/lib/db/migrations/__tests__/063_permiso_incidentes_leer.test.ts \
  src/modules/misiones/__tests__/mision-listado.test.ts \
  src/modules/misiones/__tests__/mision-listado.repository.test.ts \
  src/app/api/misiones/__tests__/route.test.ts \
  "src/app/api/incidentes/[id]/__tests__/route.test.ts" \
  src/app/api/incidentes/__tests__/route.test.ts \
  src/app/api/incidentes/mapa/__tests__/route.test.ts
```

**Salida real observada en Re-Test R2 (ejecutado desde `../api`):**
```text
 ✓ src/lib/db/migrations/__tests__/063_permiso_incidentes_leer.test.ts (2 tests) 4ms
 ✓ src/lib/shared/__tests__/supervisor-filters.schema.test.ts (7 tests) 10ms
 ✓ src/modules/incidentes/__tests__/incidente-kanban.service.test.ts (12 tests) 15ms
 ✓ src/modules/misiones/__tests__/mision-listado.repository.test.ts (3 tests) 11ms
 ✓ src/modules/misiones/__tests__/mision-listado.test.ts (10 tests) 15ms
 ✓ src/modules/incidentes/__tests__/incidente-kanban.repository.test.ts (3 tests) 18ms
 ✓ src/app/api/misiones/__tests__/route.test.ts (20 tests) 57ms
 ✓ src/app/api/incidentes/[id]/__tests__/route.test.ts (6 tests) 14ms
 ✓ src/modules/incidentes/__tests__/incidente-mapa.test.ts (5 tests) 18ms
 ✓ src/app/api/incidentes/mapa/__tests__/route.test.ts (7 tests) 20ms
 ✓ src/app/api/incidentes/__tests__/route.test.ts (10 tests) 25ms

 Test Files  11 passed (11)
      Tests  85 passed (85)
   Duration  1.19s
```

---

### 5.2. Verificación Estática, Build de Producción, OpenAPI y Convergencia Git

```bash
npx tsc --noEmit
(cd ../api && npx tsc --noEmit)
npm run lint
npx eslint src/types/supervisorFiltros.ts src/hooks/useFiltrosSupervisor.ts src/hooks/useMisiones.ts \
  src/hooks/useMapaIntegralSupervisor.ts src/components/supervisor/BarraFiltrosSupervisor.tsx \
  src/components/supervisor/MapaIntegralSupervisorClient.tsx src/components/common/filters/FilterSearchInput.tsx \
  src/components/layout/AppSidebar.tsx "src/app/(gestion)/gestion/supervisor/misiones/page.tsx" \
  "src/app/(gestion)/gestion/supervisor/mapa/page.tsx" src/services/incidentesService.ts \
  src/services/mapaIntegralService.ts src/hooks/__tests__/useFiltrosSupervisor.test.ts \
  src/hooks/__tests__/useMisiones.test.ts src/hooks/__tests__/useMapaIntegralSupervisor.test.ts \
  src/components/supervisor/__tests__/BarraFiltrosSupervisor.test.tsx \
  src/components/supervisor/__tests__/MapaIntegralSupervisorClient.test.tsx \
  src/components/supervisor/misiones/__tests__/SupervisorMisionesPage.test.tsx \
  src/components/layout/__tests__/AppSidebar.test.tsx src/services/__tests__/incidentesService.test.ts \
  src/services/__tests__/misionesService.test.ts src/services/__tests__/mapaIntegralService.test.ts
npx next build --webpack
grep -rn "next/font/google" src || echo "OK: sin Google Fonts"
git merge-tree --write-tree origin/develop HEAD
git -C ../api merge-tree --write-tree origin/develop HEAD
npx openapi-typescript http://localhost:3001/openapi.json -o /tmp/h51-openapi-retest2.d.ts && diff -u src/types/api-generated.d.ts /tmp/h51-openapi-retest2.d.ts | wc -l
```

**Salidas reales observadas en Re-Test R2:**
```text
npx tsc --noEmit (web y api)                         -> Exit code 0 (0 errores)
npm run lint                                         -> Exit code 0 (0 errores; 5 warnings preexistentes en IncidenteMisionesSection.tsx y useIncidentesKanban.test.ts)
npx eslint <22 archivos H51/Mapa>                    -> Exit code 0 (0 errores, 0 warnings)
npx next build --webpack                             -> Compiled successfully in 13.6s | Finished TypeScript in 10.5s | 53/53 páginas estáticas en 1304ms (exit code 0)
grep -rn "next/font/google" src                      -> OK: sin Google Fonts
git merge-tree --write-tree origin/develop HEAD (web)-> Exit code 0 (0 conflictos)
git -C ../api merge-tree --write-tree origin/develop -> Exit code 1 (CONFLICTO en docs/api/incidentes.md, docs/database/README.md, incidente-kanban.repository.test.ts, incidente-kanban.service.test.ts)
diff -u api-generated.d.ts vs openapi.json vivo      -> 275 líneas de diferencia (/api/eventos-atp y /api/eventos-atp/{id}/resumen)
```

---

### 5.3. Validación en Vivo contra `sgrai-api` (`cURL`)

#### Paso 1: Autenticación JWT de perfiles de prueba (`200 OK`)
```bash
SUP_TOKEN=$(curl -sS -X POST "http://localhost:3001/api/seguridad/login" \
  -H "Content-Type: application/json" \
  -d '{"identificador":"supervisor@valdivia.cl","password":"Valdivia2026!"}' \
  | node -e "const d=JSON.parse(require('fs').readFileSync(0,'utf8')); console.log(d.data.token)")

CC_TOKEN=$(curl -sS -X POST "http://localhost:3001/api/seguridad/login" \
  -H "Content-Type: application/json" \
  -d '{"identificador":"callcenter@valdivia.cl","password":"Valdivia2026!"}' \
  | node -e "const d=JSON.parse(require('fs').readFileSync(0,'utf8')); console.log(d.data.token)")
```

#### Paso 2: Validación en vivo de `GET /api/incidentes/mapa` (H51) y capas cartográficas
```bash
# Capa incidentes mapa sin filtros -> 200 OK
curl -sS -w "\nHTTP:%{http_code}\n" -H "Authorization: Bearer $SUP_TOKEN" \
  "http://localhost:3001/api/incidentes/mapa"

# Query parameters vacíos / espacios (normalizarQueryParams) -> 200 OK
curl -sS -w "\nHTTP:%{http_code}\n" -H "Authorization: Bearer $SUP_TOKEN" \
  "http://localhost:3001/api/incidentes/mapa?delegacionId=&estado=&fechaDesde=&fechaHasta=&eventoAtpId=&busqueda=%20%20"

# Filtros combinados H51 -> 200 OK
curl -sS -w "\nHTTP:%{http_code}\n" -H "Authorization: Bearer $SUP_TOKEN" \
  "http://localhost:3001/api/incidentes/mapa?delegacionId=30000000-0000-4000-8000-000000000001&estado=EN_ATENCION&fechaDesde=2026-01-01&fechaHasta=2026-12-31&busqueda=INC"

# Escape comodín ILIKE (%) -> 200 OK (0 falsos positivos)
curl -sS -w "\nHTTP:%{http_code}\n" -H "Authorization: Bearer $SUP_TOKEN" \
  "http://localhost:3001/api/incidentes/mapa?busqueda=%25"

# Rango invertido / > 366 días / fecha calendario inexistente -> 400 Bad Request
curl -sS -w "\nHTTP:%{http_code}\n" -H "Authorization: Bearer $SUP_TOKEN" \
  "http://localhost:3001/api/incidentes/mapa?fechaDesde=2026-11-10&fechaHasta=2026-11-01"
curl -sS -w "\nHTTP:%{http_code}\n" -H "Authorization: Bearer $SUP_TOKEN" \
  "http://localhost:3001/api/incidentes/mapa?fechaDesde=2025-01-01&fechaHasta=2026-01-03"
curl -sS -w "\nHTTP:%{http_code}\n" -H "Authorization: Bearer $SUP_TOKEN" \
  "http://localhost:3001/api/incidentes/mapa?fechaDesde=2026-02-30"

# RBAC Mapa (sin token -> 401; Call Center -> 403)
curl -sS -w "\nHTTP:%{http_code}\n" "http://localhost:3001/api/incidentes/mapa"
curl -sS -w "\nHTTP:%{http_code}\n" -H "Authorization: Bearer $CC_TOKEN" "http://localhost:3001/api/incidentes/mapa"

# Otras capas mapa y discrepancia en posiciones (BUG-H51-WEB-08)
curl -sS -w "\nHTTP:%{http_code}\n" -H "Authorization: Bearer $SUP_TOKEN" "http://localhost:3001/api/puntos-criticos/mapa?delegacionId="
curl -sS -w "\nHTTP:%{http_code}\n" -H "Authorization: Bearer $SUP_TOKEN" "http://localhost:3001/api/recursos/mapa?delegacionId="
curl -sS -w "\nHTTP:%{http_code}\n" -H "Authorization: Bearer $SUP_TOKEN" "http://localhost:3001/api/delegaciones/limites?delegacionId="
curl -sS -w "\nHTTP:%{http_code}\n" -H "Authorization: Bearer $SUP_TOKEN" "http://localhost:3001/api/geolocalizacion/posiciones?incluirUltimaPersistida=true&delegacionId="

# Endpoints transversales y dashboard pendiente (BUG-H51-WEB-01)
curl -sS -w "\nHTTP:%{http_code}\n" -H "Authorization: Bearer $SUP_TOKEN" "http://localhost:3001/api/misiones?page=1&limit=2"
curl -sS -w "\nHTTP:%{http_code}\n" -H "Authorization: Bearer $SUP_TOKEN" "http://localhost:3001/api/incidentes?page=1&limit=2"
curl -sS -w "\nHTTP:%{http_code}\n" -H "Authorization: Bearer $SUP_TOKEN" "http://localhost:3001/api/eventos-atp?limit=5"
curl -sS -w "\nHTTP:%{http_code}\n" -H "Authorization: Bearer $SUP_TOKEN" "http://localhost:3001/api/dashboard/estadisticas"
```

**Respuestas reales observadas en Re-Test R2:**
```http
# GET /api/incidentes/mapa (sin filtros y con vacíos) -> HTTP:200
{"message":"Capa de incidentes activos obtenida exitosamente.","data":[{"id":"a3800000-0000-4000-8000-000000000002","codigo":"INC-H38-QA-002","estado":"VERIFICANDO",...}],"meta":{"total":34,"devueltos":34,"limite":2000,"truncado":false}}

# GET /api/incidentes/mapa con filtros H51 -> HTTP:200
{"message":"Capa de incidentes activos obtenida exitosamente.","data":[{"id":"f4130000-0000-4000-8000-000000000001","codigo":"INC-H41-QA-001","estado":"EN_ATENCION",...}],"meta":{"total":4,"devueltos":4,"limite":2000,"truncado":false}}

# GET /api/incidentes/mapa?busqueda=%25 -> HTTP:200
{"message":"Capa de incidentes activos obtenida exitosamente.","data":[],"meta":{"total":0,"devueltos":0,"limite":2000,"truncado":false}}

# GET /api/incidentes/mapa?fechaDesde=2026-11-10&fechaHasta=2026-11-01 -> HTTP:400
{"message":"Parámetros de consulta inválidos.","errors":[{"campo":"fechaDesde","mensaje":"fechaDesde no puede ser posterior a fechaHasta."}]}

# GET /api/incidentes/mapa?fechaDesde=2025-01-01&fechaHasta=2026-01-03 -> HTTP:400
{"message":"Parámetros de consulta inválidos.","errors":[{"campo":"fechaHasta","mensaje":"El rango entre fechaDesde y fechaHasta no puede superar los 366 días."}]}

# GET /api/incidentes/mapa?fechaDesde=2026-02-30 -> HTTP:400
{"message":"Parámetros de consulta inválidos.","errors":[{"campo":"fechaDesde","mensaje":"fechaDesde no corresponde a una fecha de calendario válida."}]}

# GET /api/incidentes/mapa (sin token / Call Center) -> HTTP:401 / HTTP:403
{"message":"Se requiere cabecera de autenticación Authorization: Bearer <token>."}
{"message":"No cuenta con ninguno de los permisos requeridos: geolocalizacion:mapa:leer, incidentes:kanban"}

# Otras capas cartográficas con ?delegacionId= -> HTTP:200 (excepto posiciones -> HTTP:400)
# /api/puntos-criticos/mapa -> HTTP:200 {"meta":{"total":7,"devueltos":7,"limite":2000,"truncado":false}}
# /api/recursos/mapa        -> HTTP:200 {"meta":{"total":1,"devueltos":1,"limite":2000,"truncado":false}}
# /api/delegaciones/limites -> HTTP:200 {"meta":{"total":4,"devueltos":4,"limite":2000,"truncado":false}}
# /api/geolocalizacion/posiciones?incluirUltimaPersistida=true&delegacionId= -> HTTP:400
[{"campo":"delegacionId","mensaje":"El parámetro delegacionId debe ser un UUID válido."}]

# Endpoints transversales (Supervisor) -> HTTP:200 (excepto dashboard -> HTTP:404)
# /api/misiones?page=1&limit=2   -> HTTP:200 {"meta":{"total":38,"page":1,"limit":2,"totalPages":19,"hasNext":true,"hasPrev":false}}
# /api/incidentes?page=1&limit=2 -> HTTP:200 {"meta":{"total":41,"page":1,"limit":2,"totalPages":21,"hasNext":true,"hasPrev":false}}
# /api/eventos-atp?limit=5       -> HTTP:200 {"meta":{"total":5,"page":1,"limit":5,"totalPages":1,"hasNext":false,"hasPrev":false}}
# /api/dashboard/estadisticas    -> HTTP:404
```

---

## 6. Matriz de Trazabilidad de Criterios de Aceptación (CA)

| Criterio de Aceptación (CA) | Casos Asociados | Estado QA (Re-Test R2) | Observaciones Técnicas |
|---|---|:---:|---|
| **CA-1:** Todas las vistas del módulo de supervisión (Dashboard, Incidentes, Misiones y Mapa) deben incorporar una barra de filtros unificada en su cabecera. | `BUG-H51-WEB-01`, `CP-H51-WEB-04`, `CP-H51-WEB-13` | 🔴 **INCUMPLIMIENTO PARCIAL** | En esta rama ya operan **2 de 4 vistas** (`/gestion/supervisor/misiones` y `/gestion/supervisor/mapa`). Siguen ausentes `Dashboard` (`/gestion/dashboard` `disabled: true` y `/api/dashboard/estadisticas` en `404`) e `Incidentes` (`/gestion/supervisor/incidentes`). |
| **CA-2:** La barra de filtros debe soportar `delegacionId`, `estado`, rango de fechas (desde/hasta), `eventoAtpId` y búsqueda libre (`busqueda`). | `CP-H51-WEB-01`, `CP-H51-WEB-03`, `CP-H51-WEB-04`, `CP-H51-WEB-09`, `CP-H51-WEB-10`, `CP-H51-WEB-13`, `BUG-H51-WEB-04`, `BUG-H51-WEB-05`, `BUG-H51-WEB-07` | 🟡 **OBSERVADO** | Los 6 criterios funcionan en Misiones, Mapa y endpoints `/api/misiones`, `/api/incidentes` y `/api/incidentes/mapa`; persisten divergencias OpenAPI (`275` líneas) en `/api/eventos-atp` respecto a `sgrai-api` y falta `normalizarQueryParams` en `/api/geolocalizacion/posiciones`. |
| **CA-3:** Sincronización bidireccional con `URLSearchParams` permitiendo compartir enlaces filtrados o recargar preservando el contexto. | `CP-H51-WEB-01`, `CP-H51-WEB-02`, `CP-H51-WEB-04`, `CP-H51-WEB-08`, `CP-H51-WEB-13`, `BUG-H51-WEB-03`, `BUG-H51-WEB-05` | 🟢 **CUMPLIDO** | Operativa en Misiones (con `page`/`limit`) y Mapa, incluyendo preservación transversal entre ambas vistas desde `AppSidebar` omitiendo `estado`. |
| **CA-4:** Botón visible `'Limpiar Filtros'` que restablezca todos los parámetros a sus valores por defecto con un clic. | `CP-H51-WEB-05`, `BUG-H51-WEB-05`, `BUG-H51-WEB-08` | 🟢 **CUMPLIDO** *(con observación de concurrencia en Mapa)* | En Misiones y Mapa restablece todos los filtros y limpia la URL en un clic; en `useMapaIntegralSupervisor.ts` debe sincronizarse `ultimoFiltroSoloIncidentesRef` antes de `queueMicrotask` para evitar doble petición al limpiar `delegacionId` + otros filtros. |
| **CA-5:** Interacción inmediata con tabla y gráficos, aplicando *debounce* en el campo de búsqueda de texto. | `BUG-H51-WEB-02`, `BUG-H51-WEB-06`, `CP-H51-WEB-13` | 🟢 **CUMPLIDO** *(en Misiones y Mapa)* | *Debounce* de `300 ms` verificado en Misiones y heredado mediante `filtrosAplicados` en `useMapaIntegralSupervisor` (pendiente `Dashboard` por `BUG-H51-WEB-01`). |
| **CA-6:** Despliegue consistente de `EmptyState` cuando la combinación de filtros no arroja resultados. | `CP-H51-WEB-06`, `BUG-H51-WEB-03`, `BUG-H51-WEB-08` | 🟡 **OBSERVADO** | Cumplido íntegramente en Misiones (`SupervisorMisionesTabla`); en `MapaIntegralSupervisorClient.tsx` solo se despliega `<EmptyState />` cuando todas las capas suman `0`, omitiendo aviso contextual si únicamente `incidentes` retorna `0` sobre puntos críticos/recursos vigentes. |
| **CA-7:** Construcción con CSS Modules y tokens institucionales asegurando plena accesibilidad. | `CP-H51-WEB-03`, `CP-H51-WEB-07`, `BUG-H51-WEB-06` | 🟢 **CUMPLIDO** | `BarraFiltrosSupervisor.module.css` usa tokens institucionales (`--radius-none: 0px`), `lucide-react`, `0` emojis, atributos ARIA completos, `0` warnings `act(...)` y sin `next/font/google`. |
