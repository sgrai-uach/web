# Informe Técnico de Auditoría QA y Casos de Prueba — HU-45: Dashboard Estadístico de Gestión para Supervisor

**Proyecto:** SGRAI — Sistema de Gestión de Recursos para Atención de Incidentes (Dirección de Gestión de Riesgos de Desastres, Municipalidad de Valdivia)  
**Repositorio:** `sgrai-web`  
**Rama Evaluada:** `feature/h45-dashboard-estadistico-supervisor` (base `develop`, Issue #61)  
**Desarrollador Asignado:** Cristóbal Veas (`zetastormy`)  
**Historia de Usuario:** HU-45 — *Como Supervisor Quiero visualizar un dashboard analítico y estadístico de gestión para monitorear el uso de recursos y el comportamiento de incidentes comunales Para analizar el desempeño global de la respuesta a emergencias, identificar tendencias mensuales y evaluar el consumo de inventario municipal.*  
**Commits Evaluados en `sgrai-web`:**
* `feat(supervisor): implementar dashboard estadístico gerencial en /gestion/dashboard con gráficos SVG y filtros H51 (H45)`
* `docs(manuals): agregar manual de usuario del dashboard estadístico del supervisor (H45)`
* `refactor(supervisor): mejorar UX adaptativa, tooltips, cross-filtering y eliminar enums visibles en dashboard (H45)`
* `chore(git): integrar origin/develop y fixes QA de H48/H51 en H45`
* `docs(qa): documentar casos de prueba`
* `fix(supervisor): resolver observaciones de QA del dashboard estadistico H45 (tipologias, estado, filtros, rbac, a11y y tests)`

**Contraparte Backend Evaluada (`sgrai-api` — `feature/h45-dashboard-estadistico-supervisor`):**
* `feat(reporteria): implementar endpoint GET /api/dashboard/estadisticas, migración 095 RBAC y OpenAPI (H45)`
* `docs(api): documentar módulo de reportería, consultas agregadas y permiso dashboard:estadisticas:leer (H45)`
* `fix(geolocalizacion,reporteria): normalizar query params en posiciones y endurecer paridad H51 en dashboard/estadisticas (BUG-H51-WEB-08)`
* `chore(git): integrar origin/develop y fixes QA de H48/H51 en H45`
* `docs(qa): documentar casos de prueba`
* `Merge remote-tracking branch 'origin/develop' into feature/h45-dashboard-estadistico-supervisor`
* `fix(reporteria): consolidar tipologias, validar fechaDesde sin fechaHasta, alinear filtros de misiones y excluir rechazadas (H45 QA)`

**Fecha de Auditoría Inicial QA:** `14/12/2026 12:51`  
**Fecha de Re-Test QA:** `14/12/2026 17:17`  
**Estado de Certificación QA:** `APROBADO EN RE-TEST (APPROVED) — 6/6 DEFECTOS CORREGIDOS | 14/14 CASOS APROBADOS (20/20 TOTAL — 100%)`

---

## 1. Resumen Ejecutivo de Auditoría Técnica

La presente auditoría técnica de aseguramiento de calidad evalúa integralmente la historia de usuario **HU-45** sobre la rama `feature/h45-dashboard-estadistico-supervisor` de `sgrai-web` (Next.js 16.3.4, React 19, TypeScript, Vitest v3.2.7, Testing Library y CSS Modules) y su respaldo contractual en `sgrai-api` (`GET /api/dashboard/estadisticas`, migración `095_supervisor_permisos_estadisticas.ts` y contrato OpenAPI).

El alcance verificado comprende:
- Ruta protegida `/gestion/dashboard` ([`src/app/(gestion)/gestion/dashboard/page.tsx`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/app/(gestion)/gestion/dashboard/page.tsx)), integración en barra lateral ([`src/components/layout/navItems.ts`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/components/layout/navItems.ts)), grilla de módulos ([`src/components/gestion/GestionModulosGrid.tsx`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/components/gestion/GestionModulosGrid.tsx)), cabecera ([`src/components/layout/AppHeader.tsx`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/components/layout/AppHeader.tsx)), barra de filtros adaptativa ([`src/components/common/filters/FilterBar.tsx`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/components/common/filters/FilterBar.tsx) y [`BarraFiltrosSupervisor.tsx`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/components/supervisor/BarraFiltrosSupervisor.tsx)) y sesión simulada ([`src/context/SimulatedSessionContext.tsx`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/context/SimulatedSessionContext.tsx)).
- Componentes analíticos del tablero: [`DashboardKpiGrid.tsx`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/components/supervisor/dashboard/DashboardKpiGrid.tsx), [`IncidentesMensualesChart.tsx`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/components/supervisor/dashboard/IncidentesMensualesChart.tsx), [`IncidentesTipologiaChart.tsx`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/components/supervisor/dashboard/IncidentesTipologiaChart.tsx), [`TiemposDelegacionChart.tsx`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/components/supervisor/dashboard/TiemposDelegacionChart.tsx), [`InventarioConsumoPanel.tsx`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/components/supervisor/dashboard/InventarioConsumoPanel.tsx), [`DashboardSkeleton.tsx`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/components/supervisor/dashboard/DashboardSkeleton.tsx) y hoja [`DashboardEstadistico.module.css`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/components/supervisor/dashboard/DashboardEstadistico.module.css).
- Hooks, capa de acceso a datos, tipos y constantes: [`useDashboardEstadisticas.ts`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/hooks/useDashboardEstadisticas.ts), [`useContainerSize.ts`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/hooks/useContainerSize.ts), [`useFiltrosSupervisor.ts`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/hooks/useFiltrosSupervisor.ts), [`dashboardService.ts`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/services/dashboardService.ts), [`dashboard.ts`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/types/dashboard.ts), [`dashboardEnums.ts`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/lib/constants/dashboardEnums.ts) y contrato [`api-generated.d.ts`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/types/api-generated.d.ts).
- Documentación operativa y técnica: [`docs/manuals/H45-dashboard-estadistico-supervisor.md`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/docs/manuals/H45-dashboard-estadistico-supervisor.md), [`../api/docs/api/reporteria-y-analitica.md`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/api/docs/api/reporteria-y-analitica.md) y [`../api/docs/database/README.md`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/api/docs/database/README.md).

Tras los commits correctivos `fix(supervisor): resolver observaciones de QA del dashboard estadistico H45 (tipologias, estado, filtros, rbac, a11y y tests)` en `sgrai-web` y `fix(reporteria): consolidar tipologias, validar fechaDesde sin fechaHasta, alinear filtros de misiones y excluir rechazadas (H45 QA)` en `sgrai-api`, el **Re-Test formal verifica el cierre efectivo de los `6` defectos (`BUG-H45-WEB-01` a `BUG-H45-WEB-06`)**: tipologías consolidadas sin duplicados en backend ni frontend junto a series `"Otras"` en ambos gráficos, limpieza de métricas obsoletas con hidratación `haConsultado` y `Skeleton` inmediato, validación de `fechaDesde` parcial y expansión de `FilterBar` para `"Personalizado"`, título y permisos RBAC unificados, eliminación de los `5` estilos estáticos inline y soporte completo de teclado/ARIA/`ticks` en gráficos SVG, así como eliminación total de advertencias `act(...)` en `DashboardPage.test.tsx` (`0` warnings) y ampliación completa de pruebas de integración.

> **Observaciones no bloqueantes:**
> 1. **Manual de usuario:** [`docs/manuals/H45-dashboard-estadistico-supervisor.md`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/docs/manuals/H45-dashboard-estadistico-supervisor.md) (`52` líneas, `0` emojis) documenta rol, objetivo, guía de interpretación de los 5 indicadores y gráficos, pasos numerados, errores esperables y relación multi-repositorio; las capturas de pantalla en `docs/manuals/assets/H45-dashboard-estadistico-supervisor/` quedan como complemento opcional post-despliegue en staging.
> 2. **Muestras de leyenda SVG:** En [`TiemposDelegacionChart.tsx`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/components/supervisor/dashboard/TiemposDelegacionChart.tsx#L110-L118) permanecen `2` atributos `style={{ backgroundColor: '#1B6F7D' }}` y `style={{ backgroundColor: '#4FAE9B' }}` sobre los cuadrados indicadores de leyenda (los otros `10` estilos inline en el módulo corresponden a valores dinámicos calculados en tiempo de ejecución como `width`, `backgroundColor`, `borderLeftColor` y `opacity`, con `0` restantes en `DashboardSkeleton.tsx` e `InventarioConsumoPanel.tsx`). Se registra únicamente como oportunidad menor de encapsulación CSS.

| Métrica de Calidad | Auditoría Inicial (`14/12/2026 12:51`) | Re-Test (`14/12/2026 17:17`) | Estado Actual |
|---|---:|---:|---|
| **Total de Ítems en Matriz** | **20** | **20** | `6` Defectos (`BUG-H45-WEB-01`–`06`) + `14` Casos (`CP-H45-WEB-01`–`14`) |
| **Ítems Aprobados / Corregidos** | **14 / 20 (`70.0%`)** | **20 / 20 (`100%`)** | `6` Corregidos + `14` Aprobados (`0` Abiertos, `0` Bloqueados) |
| **Defectos Abiertos (`ABIERTO`)** | **6** (`3` Altos, `3` Medios) | **0** | **Approved** |
| **Suites Focalizadas HU-45 (`sgrai-web`)** | **8/8 (46/46 tests)** (`2.10s`, `7` `act(...)`) | **10/10 (62/62 tests)** (`4.41s`, `0` `act(...)` en `DashboardPage`) | **100% Passing** |
| **Filtros Vitest `BUG-H45-WEB` y `H45` (`sgrai-web`)** | `-t "H45"`: **6/201 (17 tests)** (`30.21s`) | `BUG-H45-WEB`: **6/202 (12 tests, `28.21s`)** \| `H45`: **7/202 (29 tests, `26.96s`)** | **100% Passing** |
| **Regresión Global `sgrai-web` (`npm test -- --run`)** | **201/201 (1602/1602 tests)** (`38.71s`) | **202/202 (1614/1614 tests)** (`45.08s`) | **100% Passing** |
| **Suites HU-45 `sgrai-api`** | **6/6 (24/24)** \| `-t "H45"`: **4/194 (22)** | **6/6 (26/26, `1.73s`)** \| `-t "H45"`: **4/194 (24, `12.20s`)** | **100% Passing** |
| **Chequeo de Tipos (`tsc --noEmit`)** | **0 errores (`web` y `api`)** | **0 errores (`web` y `api`)** (`exit 0`) | **Cumple** |
| **ESLint (`npm run lint`)** | **0 errores, 0 warnings** | **0 errores, 0 warnings** (`exit 0`) | **Cumple** |
| **Build Producción (`next build --webpack`)** | **55/55 rutas (`exit 0`)** | **55/55 rutas (`exit 0`)** (`7.5s` compilación, `42s` TS, `2.7s` páginas) | **Cumple** |
| **Paridad OpenAPI (`api-generated.d.ts`)** | **0 líneas de diferencia** | **0 líneas de diferencia** (`generarOpenAPISpec()` + `openapi-typescript`) | **Cumple** |
| **Verificación Servicio/BD en Vivo (`:5001`)** | HTTP `:3001` **`17–47 ms`** | Servicio `anio` en PostgreSQL `:5001`: **`77.8 ms`** (`< 500 ms`) | **Cumple** |
| **Convergencia Git (`origin/develop`)** | **`web`: 0 \| `api`: 0 conflictos** | **`web`: 0 \| `api`: 0 conflictos** (`merge-tree --write-tree`) | **Cumple** |
| **Guía Visual y Fuentes (`GEMINI.md` / `AGENTS.md`)** | `OK: sin Google Fonts` \| `0` emojis \| `5` inline estáticos | **`OK: sin Google Fonts` \| `0` emojis (`19` archivos) \| `0` inline estáticos** | **Cumple** |

---

## 2. Registro Técnico de Defectos Detectados

| ID Defecto | Título y Descripción Técnica del Defecto | Severidad | Archivo(s) Afectado(s) | Fecha Hallazgo | Estado | Fecha Re-Test | Solución / Commit |
|---|---|:---:|---|:---:|:---:|:---:|---|
| `BUG-H45-WEB-01` | **Desfase y omisión de incidentes en modo `"Por tipología"` y barras duplicadas en `IncidentesTipologiaChart`:** En auditoría inicial `sgrai-api` desdoblaba incidentes con `tipo_incidente_id = null` respecto de catalogados (`2026-09` con `"Anegamiento"` `5`/`1` e `"Inundación"` `3`/`3`; ranking global de `10` entradas duplicadas), `IncidentesMensualesChart` perdía `4` incidentes vía `.find()`, generaba `key` React duplicadas y omitía la 6ª tipología sin serie `"Otras"`, y `IncidentesTipologiaChart` renderizaba barras repetidas subcalculando `36.4%`. **Verificación Re-Test (`14/12/2026 17:17`):** `dashboard-estadisticas.repository.ts` y `dashboard-estadisticas.service.ts` (`normalizarClaveTipologia`) consolidan `2026-09` (`Anegamiento: 6`, `Inundación: 6`, `Caída de árbol: 1`, `total: 13`) y ranking global (`7` entradas, `Inundación: 19`, `43.2%`); `IncidentesMensualesChart.tsx` consolida conteos por clave normalizada, agrega la 6ª serie `"Otras"` (`CLAVE_OTRAS_TIPOLOGIAS`) cuando hay `> 5` tipologías (`nov2026`: `6`) y corrige claves React; `IncidentesTipologiaChart.tsx` consolida duplicados y agrega fila `"Otras"` sobre `> 8` tipologías. Validado por `BUG-H45-WEB-01` en `DashboardCharts.test.tsx`, `BUG-H45-API-02` en `service.test.ts` y ejecución en vivo sobre PostgreSQL `:5001`. | Alta | `src/components/supervisor/dashboard/IncidentesMensualesChart.tsx`, `src/components/supervisor/dashboard/IncidentesTipologiaChart.tsx`, `../api/src/modules/reporteria-y-analitica/dashboard-estadisticas.repository.ts`, `../api/src/modules/reporteria-y-analitica/dashboard-estadisticas.service.ts` | 14/12/2026 12:51 | `CORREGIDO` | 14/12/2026 17:17 | fix(supervisor): resolver observaciones de QA del dashboard estadistico H45 (tipologias, estado, filtros, rbac, a11y y tests) + fix(reporteria): consolidar tipologias, validar fechaDesde sin fechaHasta, alinear filtros de misiones y excluir rechazadas (H45 QA) |
| `BUG-H45-WEB-02` | **Retención de métricas obsoletas ante error HTTP o rango inválido y ausencia transitoria de `DashboardSkeleton` al hidratar sesión:** En auditoría inicial `useDashboardEstadisticas.ts` conservaba `estadisticas` anteriores al fallar HTTP o deshabilitarse por `errorRangoFechas`, y partía con `cargando = false` durante `cargandoAuth: true -> false`. **Verificación Re-Test (`14/12/2026 17:17`):** `useDashboardEstadisticas.ts` ejecuta `setEstadisticas(null)` ante errores y cuando `!habilitado`, incorpora estado `haConsultado` y expone `cargando: habilitado && (cargando || (!haConsultado && !error))`, mostrando `DashboardSkeleton` inmediato al hidratarse la sesión y evitando mezclar métricas previas con alertas de error o rango inválido. Validado por las `3` pruebas `BUG-H45-WEB-02` y `BUG-H45-WEB-02/06` en `DashboardPage.test.tsx`. | Alta | `src/hooks/useDashboardEstadisticas.ts`, `src/app/(gestion)/gestion/dashboard/page.tsx`, `src/components/supervisor/dashboard/__tests__/DashboardPage.test.tsx` | 14/12/2026 12:51 | `CORREGIDO` | 14/12/2026 17:17 | fix(supervisor): resolver observaciones de QA del dashboard estadistico H45 (tipologias, estado, filtros, rbac, a11y y tests) |
| `BUG-H45-WEB-03` | **Evasión de validación de rango invertido y límite de 366 días con `fechaDesde` parcial (sin `fechaHasta`) y fallo de `"Personalizado"` con barra colapsada:** En auditoría inicial enviar solo `fechaDesde=2027-01-01` o `2020-01-01` evadía la validación en cliente y API, y el botón `"Personalizado"` en `page.tsx` era inoperante con `FilterBar` colapsada. **Verificación Re-Test (`14/12/2026 17:17`):** `validarRangoFechasDashboard` (`src/types/dashboard.ts`) y `validarRangoEfectivoDashboard` (`../api/.../dashboard-estadisticas.schema.ts`) evalúan `[fechaDesde, hoy]` en `America/Santiago` rechazando `2027-01-01` (`"fechaDesde no puede ser posterior a la fecha actual cuando no se especifica fechaHasta."`) y `2020-01-01` (`"El rango entre fechaDesde y la fecha actual no puede superar los 366 días."`); además `formatearEtiquetaMes` (`utils.ts`) evita etiquetas crudas y `page.tsx` + `BarraFiltrosSupervisor.tsx` + `FilterBar.tsx` (`pinnedContent`, `expandirSenal`) expanden la barra colapsada al seleccionar `"Personalizado"`. Validado en `DashboardPage.test.tsx` (`BUG-H45-WEB-03`), `dashboard.test.ts`, `route.test.ts` (`BUG-H45-API-03`) y Zod en vivo. | Alta | `src/app/(gestion)/gestion/dashboard/page.tsx`, `src/types/dashboard.ts`, `src/components/supervisor/BarraFiltrosSupervisor.tsx`, `src/components/common/filters/FilterBar.tsx`, `../api/src/modules/reporteria-y-analitica/dashboard-estadisticas.schema.ts`, `../api/src/modules/reporteria-y-analitica/dashboard-estadisticas.utils.ts` | 14/12/2026 12:51 | `CORREGIDO` | 14/12/2026 17:17 | fix(supervisor): resolver observaciones de QA del dashboard estadistico H45 (tipologias, estado, filtros, rbac, a11y y tests) + fix(reporteria): consolidar tipologias, validar fechaDesde sin fechaHasta, alinear filtros de misiones y excluir rechazadas (H45 QA) |
| `BUG-H45-WEB-04` | **Título incorrecto en `AppHeader`, omisión de permiso en fallback de `SimulatedSessionContext` y discrepancia entre menú/grilla y guarda de página:** En auditoría inicial `AppHeader.tsx` mostraba `"Portal de Gestión"` para `/gestion/dashboard`, `SimulatedSessionContext.tsx` omitía `'dashboard:estadisticas:leer'` en fallback para `Administrador`/`Supervisor Estratégico`, y `navItems.ts`/`GestionModulosGrid.tsx` admitían `reportes:senapred:exportar` mientras `page.tsx` exigía `dashboard:estadisticas:leer`. **Verificación Re-Test (`14/12/2026 17:17`):** `AppHeader.tsx` evalúa `pathname.includes('/gestion/dashboard') || pathname.startsWith('/dashboard')` mostrando `"Dashboard y Reportes"`; `SimulatedSessionContext.tsx` incluye `'dashboard:estadisticas:leer'` en ambos perfiles; y `navItems.ts` + `GestionModulosGrid.tsx` exigen únicamente `['dashboard:estadisticas:leer']`. Validado en `AppHeader.test.tsx` (`2/2`), `AppSidebar.test.tsx` (`14/14`), `GestionComponents.test.tsx` (`10/10`) y `SimulatedSessionContext.test.tsx` (`4/4`). | Media | `src/components/layout/AppHeader.tsx`, `src/context/SimulatedSessionContext.tsx`, `src/components/layout/navItems.ts`, `src/components/gestion/GestionModulosGrid.tsx` | 14/12/2026 12:51 | `CORREGIDO` | 14/12/2026 17:17 | fix(supervisor): resolver observaciones de QA del dashboard estadistico H45 (tipologias, estado, filtros, rbac, a11y y tests) |
| `BUG-H45-WEB-05` | **Estilos inline estáticos, cursor/`aria-label` incorrectos en modo tipología, marcas Y duplicadas y accesibilidad por teclado incompleta en gráficos:** En auditoría inicial existían `5` estilos estáticos `style={{...}}` en `DashboardSkeleton.tsx` e `InventarioConsumoPanel.tsx`, `IncidentesMensualesChart.tsx` mantenía `aria-label` de estado y `cursor: pointer` en modo `TIPOLOGIA`, generaba marcas Y `[0, 1, 1]` cuando `maxTotal === 1` y faltaba navegación `onKeyDown` en `IncidentesMensualesChart.tsx` y `TiemposDelegacionChart.tsx`. **Verificación Re-Test (`14/12/2026 17:17`):** Se eliminaron los `5` `style={{...}}` estáticos hacia `DashboardEstadistico.module.css`; `IncidentesMensualesChart.tsx` alterna `ariaLabelGrafico`, aplica `svgControlEstatico` sin `role="button"` en `TIPOLOGIA`, usa `yRatios = maxTotal < 2 ? [0, 1] : [0, 0.5, 1]` evitando ticks duplicados y agrega `onKeyDown` (`Enter`/`Space`); `TiemposDelegacionChart.tsx` añade `onKeyDown`, `role="button"`, `aria-pressed` y `aria-label`. Validado en `DashboardCharts.test.tsx` (`BUG-H45-WEB-05`) y `grep`. | Media | `src/components/supervisor/dashboard/DashboardSkeleton.tsx`, `src/components/supervisor/dashboard/InventarioConsumoPanel.tsx`, `src/components/supervisor/dashboard/IncidentesMensualesChart.tsx`, `src/components/supervisor/dashboard/TiemposDelegacionChart.tsx`, `src/components/supervisor/dashboard/DashboardEstadistico.module.css` | 14/12/2026 12:51 | `CORREGIDO` | 14/12/2026 17:17 | fix(supervisor): resolver observaciones de QA del dashboard estadistico H45 (tipologias, estado, filtros, rbac, a11y y tests) |
| `BUG-H45-WEB-06` | **Advertencias `act(...)` en `DashboardPage.test.tsx` y brechas de cobertura de integración:** En auditoría inicial `DashboardPage.test.tsx` emitía `7` advertencias `not wrapped in act(...)` y carecía de pruebas de página para fallo `500` con `"Reintentar"`, respuesta `403`, rango de fechas inválido, hidratación `cargandoAuth` y *cross-filtering* integrado. **Verificación Re-Test (`14/12/2026 17:17`):** `DashboardPage.test.tsx` pasa `9/9` pruebas en `1799 ms` con **`0` advertencias `not wrapped in act(...)`**, incorporando pruebas explícitas para `500`+`"Reintentar"`, `403`, `cargandoAuth: true -> false`, rango parcial inválido/expansión `"Personalizado"` y *cross-filtering* integrado de estado y delegación. | Media | `src/components/supervisor/dashboard/__tests__/DashboardPage.test.tsx`, `src/hooks/useDashboardEstadisticas.ts` | 14/12/2026 12:51 | `CORREGIDO` | 14/12/2026 17:17 | fix(supervisor): resolver observaciones de QA del dashboard estadistico H45 (tipologias, estado, filtros, rbac, a11y y tests) |

---

## 3. Matriz Consolidada de Casos de Prueba (13 Columnas)

| ID Caso | Título del Caso de Prueba | Tipo de Prueba | Nivel | Prioridad | Precondición | Datos de Prueba (Payload / Headers / Query) | Resultado Esperado | Resultado Obtenido | Estado | Fecha / Hora Ejecución | Fecha / Hora Re-Test | Solución / Commit |
|---|---|---|---|---|---|---|---|---|:---:|:---:|:---:|---|
| `BUG-H45-WEB-01` | Consolidación de tipologías duplicadas (`tipo_incidente_id` nulo) y serie `"Otras"` (> 5 tipologías) en `IncidentesMensualesChart` e `IncidentesTipologiaChart` (CA-2) | Funcional / Integridad | Componente / API | Alta | Datos reales en BD con incidentes con y sin `tipo_incidente_id` y meses con >= 6 tipologías | `periodo=anio` sobre PostgreSQL `:5001` (`2026-09` total `13`, `2026-11` con `6` tipologías) y mock consolidado | Sumar conteos por tipología sin duplicados ni claves React repetidas, incluir serie `"Otras"` cuando existan > 5 tipologías y consolidar el ranking global | `2026-09` entrega `Anegamiento: 6`, `Inundación: 6`, `Caída de árbol: 1` (`total: 13`); ranking global consolida `Inundación: 19` (`43.2%`); gráficos consolidan y muestran serie/barra `"Otras"` (`BUG-H45-WEB-01` / `BUG-H45-API-02` pass) | **CORREGIDO** | 14/12/2026 12:51 | 14/12/2026 17:17 | fix(supervisor): resolver observaciones de QA del dashboard estadistico H45 (tipologias, estado, filtros, rbac, a11y y tests) + fix(reporteria): consolidar tipologias, validar fechaDesde sin fechaHasta, alinear filtros de misiones y excluir rechazadas (H45 QA) |
| `BUG-H45-WEB-02` | Limpieza de datos obsoletos ante error HTTP/rango inválido e indicador `DashboardSkeleton` en transición de hidratación `cargandoAuth` (CA-5) | Resiliencia / UX | Hook / Página | Alta | Dashboard cargado inicialmente con datos válidos que luego recibe fallo `500` o rango inválido, o monta con `cargandoAuth: true -> false` | Cambio de `Mes actual` a `Trimestre` con respuesta `500` + `"Reintentar"`; rango inválido; transición `cargandoAuth: true -> false` | Limpiar métricas previas al fallar o invalidarse el rango para no mezclar datos con el error, y mostrar `DashboardSkeleton` hasta completar la primera consulta | `useDashboardEstadisticas` limpia `estadisticas=null` en error y `!habilitado`, y usa `haConsultado` para mostrar `DashboardSkeleton` inmediato; `DashboardPage.test.tsx` aprueba los escenarios `500`+`"Reintentar"`, `403` e hidratación | **CORREGIDO** | 14/12/2026 12:51 | 14/12/2026 17:17 | fix(supervisor): resolver observaciones de QA del dashboard estadistico H45 (tipologias, estado, filtros, rbac, a11y y tests) |
| `BUG-H45-WEB-03` | Validación de rango cuando solo se informa `fechaDesde` (sin `fechaHasta`) y manejo de preset `"Personalizado"` con `FilterBar` colapsada (CA-3) | Validación / UX | Página / Esquema | Alta | Usuario en `/gestion/dashboard` o consulta HTTP con `fechaDesde` única | `fechaDesde=2027-01-01`; `fechaDesde=2020-01-01`; clic en `"Personalizado"` con `FilterBar` colapsada | Rechazar rangos parciales invertidos o > 366 días respecto a hoy en cliente y API, y expandir controles al elegir `"Personalizado"` | `validarRangoFechasDashboard` y `DashboardEstadisticasQuerySchema` rechazan `2027-01-01` y `2020-01-01` (`zodFutureOk: false`, `zodLongOk: false`), y `"Personalizado"` expande `FilterBar` (`BUG-H45-WEB-03` y `BUG-H45-API-03` pass) | **CORREGIDO** | 14/12/2026 12:51 | 14/12/2026 17:17 | fix(supervisor): resolver observaciones de QA del dashboard estadistico H45 (tipologias, estado, filtros, rbac, a11y y tests) + fix(reporteria): consolidar tipologias, validar fechaDesde sin fechaHasta, alinear filtros de misiones y excluir rechazadas (H45 QA) |
| `BUG-H45-WEB-04` | Título `"Dashboard y Reportes"` en `AppHeader`, permiso fallback en `SimulatedSessionContext` y coherencia RBAC de acceso (CA-1, CA-6) | Navegación / RBAC | Layout / Contexto | Media | Navegación hacia `/gestion/dashboard`, sesión fallback sin API y usuario con `reportes:senapred:exportar` sin `dashboard:estadisticas:leer` | `pathname = '/gestion/dashboard'`, `obtenerPermisosFallback('Supervisor Estratégico', false)`, `navItems.ts` vs `GestionModulosGrid.tsx` vs `page.tsx` | Mostrar `"Dashboard y Reportes"` en `AppHeader`, incluir `dashboard:estadisticas:leer` en fallback y alinear permisos de menú/grilla con guarda de página | `AppHeader.tsx` muestra `"Dashboard y Reportes"` (`AppHeader.test.tsx` `2/2`), `SimulatedSessionContext.tsx` agrega el permiso fallback (`4/4`) y menú/grilla ocultan el acceso si falta `dashboard:estadisticas:leer` (`14/14` y `10/10`) | **CORREGIDO** | 14/12/2026 12:51 | 14/12/2026 17:17 | fix(supervisor): resolver observaciones de QA del dashboard estadistico H45 (tipologias, estado, filtros, rbac, a11y y tests) |
| `BUG-H45-WEB-05` | Eliminación de estilos `style={{...}}` estáticos, `aria-label`/cursor acorde al modo, ticks Y sin duplicados y teclado en gráficos SVG/tabla (CA-2, CA-4) | Estándar UI / A11y | Componente / CSS | Media | Inspección de `DashboardSkeleton`, `InventarioConsumoPanel`, `IncidentesMensualesChart` y `TiemposDelegacionChart` | `grep -rn "style={{"`, modo `TIPOLOGIA`, `maxTotal = 1`, navegación por `Tab` + `Enter`/`Space` | Cero estilos estáticos en Skeleton/Inventario, `aria-label` y cursor diferenciados en `TIPOLOGIA`, eje Y sin `0/1/1`, y *cross-filtering* por teclado | `0` `style={{...}}` en `DashboardSkeleton.tsx` e `InventarioConsumoPanel.tsx`; `svgControlEstatico` sin `role="button"` en `TIPOLOGIA`; `yRatios = [0, 1]` cuando `maxTotal < 2`; y `onKeyDown` operativo en gráficos/tabla (`DashboardCharts.test.tsx` `7/7`) | **CORREGIDO** | 14/12/2026 12:51 | 14/12/2026 17:17 | fix(supervisor): resolver observaciones de QA del dashboard estadistico H45 (tipologias, estado, filtros, rbac, a11y y tests) |
| `BUG-H45-WEB-06` | Eliminación de advertencias `act(...)` en `DashboardPage.test.tsx` y cobertura de errores `500`/`403`, rango inválido, hidratación y *cross-filtering* | Calidad de Pruebas | Suite Vitest | Media | Ejecución de `npx vitest run src/components/supervisor/dashboard/__tests__/DashboardPage.test.tsx` | Conteo `not wrapped in act` en `DashboardPage.test.tsx` y cobertura de flujos integrados | `0` warnings `act(...)` en `DashboardPage.test.tsx` y pruebas automatizadas para reintento `500`, `403`, rango inválido, hidratación y *cross-filtering* | `DashboardPage.test.tsx` ejecuta `9/9` tests (`1799 ms`) con `0` advertencias `not wrapped in act(...)` cubriendo `500`+reintento, `403`, `cargandoAuth`, rango inválido y *cross-filtering* | **CORREGIDO** | 14/12/2026 12:51 | 14/12/2026 17:17 | fix(supervisor): resolver observaciones de QA del dashboard estadistico H45 (tipologias, estado, filtros, rbac, a11y y tests) |
| `CP-H45-WEB-01` | Provisión de ruta `/gestion/dashboard` envuelta en `<Suspense>`, modo solo lectura estricto y enlace `"Ver misiones del período"` con filtros transversales (CA-1) | Funcional / Seguridad | Página / Vista | Crítica | Sesión `SUPERVISOR` con permiso `dashboard:estadisticas:leer` | Ruta `/gestion/dashboard`, inspección de mutaciones, enlace `construirHrefConFiltros('/gestion/supervisor/misiones')` | Renderiza `Breadcrumbs`, `PageTitleCard` con `<Chip variant="solid-teal" size="md">Solo lectura</Chip>`, cero acciones de mutación y preserva filtros hacia Misiones | Verificado en `page.tsx`, `DashboardPage.test.tsx` (`9/9`) y `next build --webpack` (`55/55` rutas incluyendo `/gestion/dashboard`) | **APROBADO** | 14/12/2026 12:51 | 14/12/2026 17:17 | feat(supervisor): implementar dashboard estadístico gerencial en /gestion/dashboard con gráficos SVG y filtros H51 (H45) |
| `CP-H45-WEB-02` | Visualización de las 5 tarjetas KPI superiores con formateo legible y sin exposición de enums técnicos (`BAJO_STOCK`, `America/Santiago`) (CA-2) | Funcional / UI | Componente | Crítica | Datos `DATOS_MOCK` y `DATOS_BASE` recibidos por `DashboardKpiGrid` | `totalIncidentes: 25`, `tasaResolucionPorcentaje: 88`, `consumoInventarioPorcentaje: 55`, `recursosBajoStockTotal: 1`, `tiempoPromedioRespuestaMin: 22`, `185` | Despliega las 5 tarjetas (`Total Incidentes`, `Consumo Inventario`, `Alertas Bajo Stock`, `Tiempo Respuesta Prom.`, `Tiempo Resolución Prom.`) con barra de progreso y duraciones humanas (`3 h 05 min`) | Verificado en `DashboardCharts.test.tsx` (`7/7`), `DashboardPage.test.tsx` (`9/9`) y `types/__tests__/dashboard.test.ts` (`5/5`): `0` enums crudos visibles | **APROBADO** | 14/12/2026 12:51 | 14/12/2026 17:17 | refactor(supervisor): mejorar UX adaptativa, tooltips, cross-filtering y eliminar enums visibles en dashboard (H45) |
| `CP-H45-WEB-03` | Panel de consumo de inventario, barra proporcional por estado, desglose por delegación y alertas de bajo stock (`BAJO_STOCK`) (CA-2) | Funcional / UI | Componente | Crítica | Inventario con recursos activos, consumos por delegación y alertas `BAJO_STOCK` ordenadas | `Sacos de Arena` (`8 / 10`, `84%`), pestañas `Alertas (1)` y `Por delegación` (`70% (70/100 u.)`) | Muestra totales inventario/uso/disponible, chip semántico de alerta, tabla de bajo stock sin exponer `BAJO_STOCK` crudo y cambio a vista territorial | Verificado en `DashboardCharts.test.tsx` (`7/7`): despliega `Bajo Stock`, `8 / 10`, `Norte` y tab `Por delegación` con `70% (70/100 u.)` | **APROBADO** | 14/12/2026 12:51 | 14/12/2026 17:17 | refactor(supervisor): mejorar UX adaptativa, tooltips, cross-filtering y eliminar enums visibles en dashboard (H45) |
| `CP-H45-WEB-04` | Gráfico `IncidentesMensualesChart` en modo `"Por estado"` (multi-mes y vista adaptativa de 1 mes) con *cross-filtering* en leyenda (CA-2) | Funcional / UX | Componente | Alta | `meses` con `1` mes (`Mes actual`) y múltiples meses (`Trimestre`/`Año`) | `meses = [Oct 2026]`, clic en botón leyenda `Resuelto` y clic en CTA `Ver últimos 3 meses` | Renderiza desglose lateral en 1 mes, invoca `onCambiarATrimestre`, dispara `onSeleccionarEstado('RESUELTO')` y alterna pestaña `Por tipología` | Verificado en `DashboardCharts.test.tsx` (`7/7`) y `DashboardPage.test.tsx` (`BUG-H45-WEB-06` *cross-filtering* integrado) | **APROBADO** | 14/12/2026 12:51 | 14/12/2026 17:17 | refactor(supervisor): mejorar UX adaptativa, tooltips, cross-filtering y eliminar enums visibles en dashboard (H45) |
| `CP-H45-WEB-05` | Gráfico `TiemposDelegacionChart` comparativo de respuesta vs resolución por delegación y *cross-filtering* al seleccionar territorio (CA-2) | Funcional / UX | Componente | Alta | Arreglo `tiemposPorDelegacion` con delegaciones y métricas de tiempo excluyendo misiones rechazadas | `Delegación Municipal Norte`, `totalIncidentes: 15`, `respuesta: 18 min`, `resolución: 150 min`, clic/teclado en `Norte` | Abrevia nombre a `Norte`, renderiza barras SVG respuesta (`#1B6F7D`) y resolución (`#4FAE9B`), tabla resumen e invoca `onSeleccionarDelegacion('del-1')` | Verificado en `DashboardCharts.test.tsx` (`7/7`), `dashboard.test.ts` (`5/5`) y repositorio `../api` excluyendo misiones `RECHAZADA`/`CANCELADA` | **APROBADO** | 14/12/2026 12:51 | 14/12/2026 17:17 | refactor(supervisor): mejorar UX adaptativa, tooltips, cross-filtering y eliminar enums visibles en dashboard (H45) |
| `CP-H45-WEB-06` | Barra superior `BarraFiltrosSupervisor`, selector rápido de período (`Mes actual`, `Trimestre`, `Año`, `Personalizado`) y sincronización `URLSearchParams` (CA-3) | Funcional / Integración | Página / Hook | Crítica | Usuario en `/gestion/dashboard` con `useFiltrosSupervisor({ vista: 'dashboard' })` | Clic en `Trimestre`, parámetro URL `fechaDesde`/`fechaHasta`, clic en `Limpiar Filtros`, `calcularRangoPresetDashboard` y `detectarPresetDesdeFechas` | Actualiza `URLSearchParams` con fechas en zona `America/Santiago`, detecta preset desde URL y limpia filtros volviendo a `/gestion/dashboard` | Verificado en `DashboardPage.test.tsx` (`9/9`), `dashboard.test.ts` (`5/5`), `BarraFiltrosSupervisor.test.tsx` (`3/3`) y `useFiltrosSupervisor.test.ts` (`6/6`) | **APROBADO** | 14/12/2026 12:51 | 14/12/2026 17:17 | feat(supervisor): implementar dashboard estadístico gerencial en /gestion/dashboard con gráficos SVG y filtros H51 (H45) |
| `CP-H45-WEB-07` | Validación de rango de fechas completo (`fechaDesde > fechaHasta` y `> 366 días`) en cliente y backend (`400 Bad Request`) (CA-3) | Validación / Límite | Utilidad / API | Alta | Pares `fechaDesde` y `fechaHasta` completos ingresados en UI o vía query string | `fechaDesde=2026-12-10&fechaHasta=2026-12-01`; `2025-01-01` a `2026-12-01`; `2026-02-30` | Cliente retorna error descriptivo y bloquea consulta; API retorna `HTTP 400` con detalle de campo; parámetros vacíos se normalizan a `HTTP 200` | Verificado en `useFiltrosSupervisor.test.ts` (`6/6`), `api/.../route.test.ts` (`8/8`) y prueba inicial en vivo (`HTTP 400` en `19.4 ms`) | **APROBADO** | 14/12/2026 12:51 | 14/12/2026 17:17 | fix(geolocalizacion,reporteria): normalizar query params en posiciones y endurecer paridad H51 en dashboard/estadisticas (BUG-H51-WEB-08) |
| `CP-H45-WEB-08` | Responsividad, paleta institucional Valdivia (`#1B6F7D`, `#4FAE9B`, `#2E7D32`), `lucide-react`, `0` emojis y ausencia de `next/font/google` (CA-4) | Estándar UI / Estático | CSS / Código | Media | Escaneo de archivos `HU-45` y hojas CSS Modules tras fixes | `DashboardEstadistico.module.css` (`@media` 1200/960/640px), `grep -rn "next/font/google" src`, script `\p{Extended_Pictographic}` | Media queries adaptativas a 5/3/2/1 KPIs y 2/1 gráficos, `border-radius: 0`, `0` emojis y `0` imports de `next/font/google` | Verificado en Re-Test: `FILES_CHECKED: 19 TOTAL_EMOJIS: 0`, `GOOGLE_FONTS:OK` y `eslint` con `0` errores y `0` warnings | **APROBADO** | 14/12/2026 12:51 | 14/12/2026 17:17 | feat(supervisor): implementar dashboard estadístico gerencial en /gestion/dashboard con gráficos SVG y filtros H51 (H45) |
| `CP-H45-WEB-09` | Estados de carga (`DashboardSkeleton`) y estado vacío institucional (`EmptyState`) global y por gráfico cuando no existen datos (CA-5) | Funcional / UX | Página / Componente | Alta | Promesa pendiente en carga inicial sin datos previos; respuesta `200 OK` sin incidentes ni recursos | `DashboardPage.test.tsx` (promesa pendiente + `totalIncidentes: 0, totalRecursos: 0`), `DashboardCharts.test.tsx` (`[]`) | Despliega `data-testid="dashboard-skeleton"` mientras carga, y `EmptyState` global o por panel con botón `Limpiar Filtros` ante `0` resultados | Verificado en `DashboardPage.test.tsx` (`9/9`), `DashboardCharts.test.tsx` (`7/7`) y auditoría inicial en vivo (`HTTP 200` con `totalIncidentes: 0`) | **APROBADO** | 14/12/2026 12:51 | 14/12/2026 17:17 | feat(supervisor): implementar dashboard estadístico gerencial en /gestion/dashboard con gráficos SVG y filtros H51 (H45) |
| `CP-H45-WEB-10` | Control RBAC fail-closed por `dashboard:estadisticas:leer` en `/gestion/dashboard`, `AccesoDenegadoState`, `AppSidebar` y `GestionModulosGrid` (CA-1, CA-6) | Seguridad / RBAC | Vista / Layout | Crítica | Sesiones `SUPERVISOR` con y sin `dashboard:estadisticas:leer`, `ENCARGADO` y `CALL_CENTER` | `renderDashboard(['misiones:leer'])`, `AppSidebar.test.tsx` (`14/14`), `GestionComponents.test.tsx` (`10/10`) | Bloquea petición HTTP sin permiso, renderiza `AccesoDenegadoState` legible y expone módulo en `AppSidebar`/`GestionModulosGrid` solo a roles autorizados | Verificado en `DashboardPage.test.tsx` (`9/9`), `AppSidebar.test.tsx` (`14/14`), `GestionComponents.test.tsx` (`10/10`) y `SimulatedSessionContext.test.tsx` (`4/4`) | **APROBADO** | 14/12/2026 12:51 | 14/12/2026 17:17 | feat(supervisor): implementar dashboard estadístico gerencial en /gestion/dashboard con gráficos SVG y filtros H51 (H45) |
| `CP-H45-WEB-11` | Verificación de RBAC (`401`/`403`/`200`), migración `095` y rendimiento `< 500 ms` en `GET /api/dashboard/estadisticas` sobre PostgreSQL (CA-6) | Seguridad / Rendimiento | API / BD | Crítica | Migración `095` aplicada, PostgreSQL `:5001` activo y suite `route.test.ts` | Auditoría inicial `:3001` (`401`/`403`/`200`), `route.test.ts` (`8/8`) y servicio `periodo=anio` sobre `:5001` en Re-Test | `401` sin Bearer, `403` sin `dashboard:estadisticas:leer`, `200 OK` para Supervisor en `< 500 ms` y migración `095` idempotente | Verificado en auditoría inicial (`401` `12.3 ms`, `403` `16.1 ms`, `200` `27–32 ms`), Re-Test servicio en `:5001` (`anioMs: 77.8 ms`), `route.test.ts` (`8/8`) y migración `095` (`3/3`) | **APROBADO** | 14/12/2026 12:51 | 14/12/2026 17:17 | feat(reporteria): implementar endpoint GET /api/dashboard/estadisticas, migración 095 RBAC y OpenAPI (H45) |
| `CP-H45-WEB-12` | Paridad exacta de `src/types/api-generated.d.ts` frente a OpenAPI generado en `sgrai-api` y consumo tipado en `dashboardService` sin casts inseguros (CA-2, CA-6) | Contrato / Tipos | DAL / OpenAPI | Crítica | `generarOpenAPISpec()` de `sgrai-api` y cliente `openapi-fetch` | `generarOpenAPISpec()` -> `openapi-typescript`, `diff -u`, `dashboardService.test.ts` (`2/2`) | `0` líneas de diferencia entre OpenAPI de `sgrai-api` y `api-generated.d.ts`, limpieza de espacios en query y mapeo `401`/`403`/`400` | Verificado en Re-Test: `OPENAPI_DIFF_LINES:0`, `dashboardService.test.ts` (`2/2`) y `api/openapi.json/__tests__/route.test.ts` (`1/1`) | **APROBADO** | 14/12/2026 12:51 | 14/12/2026 17:17 | feat(supervisor): implementar dashboard estadístico gerencial en /gestion/dashboard con gráficos SVG y filtros H51 (H45) |
| `CP-H45-WEB-13` | Validación documental de Manual de Usuario (`H45`), especificación de reportería en `sgrai-api` e índices analíticos en `docs/database/README.md` | Documentación | Repositorio | Media | Revisión de archivos documentales en `web` y `../api` | `docs/manuals/H45-dashboard-estadistico-supervisor.md`, `../api/docs/api/reporteria-y-analitica.md`, `../api/docs/database/README.md` | Manual explica indicadores, pasos, errores y relación multi-repo con `0` emojis; docs API/BD registran endpoint, reglas actualizadas e índices de migración `095` | Verificado en Re-Test: manual H45 (`52` líneas, `0` emojis), `reporteria-y-analitica.md` (`46` líneas con reglas `2.1` y `2.4` actualizadas) y sección 8 de `docs/database/README.md` conformes | **APROBADO** | 14/12/2026 12:51 | 14/12/2026 17:17 | docs(manuals): agregar manual de usuario del dashboard estadístico del supervisor (H45) |
| `CP-H45-WEB-14` | Regresión global `sgrai-web`, suites backend `sgrai-api`, compilación `tsc`, `eslint`, `next build --webpack` y convergencia Git con `origin/develop` | Regresión / CI | Sistema | Crítica | Ejecución integral sobre `feature/h45-dashboard-estadistico-supervisor` tras fixes QA | `npm test -- --run`, `npx tsc --noEmit`, `npm run lint`, `npx next build --webpack`, `git merge-tree --write-tree origin/develop HEAD` | `100%` de suites existentes en verde, `0` errores TS/ESLint, build de producción completo y `0` conflictos con `origin/develop` en `web` y `api` | Verificado en Re-Test: `202/202` (`1614/1614` tests), `6/6` API (`26/26`), `tsc` `0` errores (`web`/`api`), `eslint` `0/0`, `next build` `55/55` y `merge-tree` `0` conflictos | **APROBADO** | 14/12/2026 12:51 | 14/12/2026 17:17 | fix(supervisor): resolver observaciones de QA del dashboard estadistico H45 (tipologias, estado, filtros, rbac, a11y y tests) |

---

## 4. Bloque TSV

```tsv
ID Caso	Título del Caso de Prueba	Tipo de Prueba	Nivel	Prioridad	Precondición	Datos de Prueba (Payload / Headers / Query)	Resultado Esperado	Resultado Obtenido	Estado	Fecha / Hora Ejecución	Fecha / Hora Re-Test	Solución / Commit
BUG-H45-WEB-01	Consolidación de tipologías duplicadas (tipo_incidente_id nulo) y serie "Otras" (> 5 tipologías) en IncidentesMensualesChart e IncidentesTipologiaChart (CA-2)	Funcional / Integridad	Componente / API	Alta	Datos reales en BD con incidentes con y sin tipo_incidente_id y meses con >= 6 tipologías	periodo=anio sobre PostgreSQL :5001 (2026-09 total 13, 2026-11 con 6 tipologías) y mock consolidado	Sumar conteos por tipología sin duplicados ni claves React repetidas, incluir serie "Otras" cuando existan > 5 tipologías y consolidar el ranking global	2026-09 entrega Anegamiento: 6, Inundación: 6, Caída de árbol: 1 (total: 13); ranking global consolida Inundación: 19 (43.2%); gráficos consolidan y muestran serie/barra "Otras" (BUG-H45-WEB-01 / BUG-H45-API-02 pass)	CORREGIDO	14/12/2026 12:51	14/12/2026 17:17	fix(supervisor): resolver observaciones de QA del dashboard estadistico H45 (tipologias, estado, filtros, rbac, a11y y tests) + fix(reporteria): consolidar tipologias, validar fechaDesde sin fechaHasta, alinear filtros de misiones y excluir rechazadas (H45 QA)
BUG-H45-WEB-02	Limpieza de datos obsoletos ante error HTTP/rango inválido e indicador DashboardSkeleton en transición de hidratación cargandoAuth (CA-5)	Resiliencia / UX	Hook / Página	Alta	Dashboard cargado inicialmente con datos válidos que luego recibe fallo 500 o rango inválido, o monta con cargandoAuth: true -> false	Cambio de Mes actual a Trimestre con respuesta 500 + "Reintentar"; rango inválido; transición cargandoAuth: true -> false	Limpiar métricas previas al fallar o invalidarse el rango para no mezclar datos con el error, y mostrar DashboardSkeleton hasta completar la primera consulta	useDashboardEstadisticas limpia estadisticas=null en error y !habilitado, y usa haConsultado para mostrar DashboardSkeleton inmediato; DashboardPage.test.tsx aprueba los escenarios 500+Reintentar, 403 e hidratación	CORREGIDO	14/12/2026 12:51	14/12/2026 17:17	fix(supervisor): resolver observaciones de QA del dashboard estadistico H45 (tipologias, estado, filtros, rbac, a11y y tests)
BUG-H45-WEB-03	Validación de rango cuando solo se informa fechaDesde (sin fechaHasta) y manejo de preset "Personalizado" con FilterBar colapsada (CA-3)	Validación / UX	Página / Esquema	Alta	Usuario en /gestion/dashboard o consulta HTTP con fechaDesde única	fechaDesde=2027-01-01; fechaDesde=2020-01-01; clic en "Personalizado" con FilterBar colapsada	Rechazar rangos parciales invertidos o > 366 días respecto a hoy en cliente y API, y expandir controles al elegir "Personalizado"	validarRangoFechasDashboard y DashboardEstadisticasQuerySchema rechazan 2027-01-01 y 2020-01-01 (zodFutureOk: false, zodLongOk: false), y "Personalizado" expande FilterBar (BUG-H45-WEB-03 y BUG-H45-API-03 pass)	CORREGIDO	14/12/2026 12:51	14/12/2026 17:17	fix(supervisor): resolver observaciones de QA del dashboard estadistico H45 (tipologias, estado, filtros, rbac, a11y y tests) + fix(reporteria): consolidar tipologias, validar fechaDesde sin fechaHasta, alinear filtros de misiones y excluir rechazadas (H45 QA)
BUG-H45-WEB-04	Título "Dashboard y Reportes" en AppHeader, permiso fallback en SimulatedSessionContext y coherencia RBAC de acceso (CA-1, CA-6)	Navegación / RBAC	Layout / Contexto	Media	Navegación hacia /gestion/dashboard, sesión fallback sin API y usuario con reportes:senapred:exportar sin dashboard:estadisticas:leer	pathname = '/gestion/dashboard', obtenerPermisosFallback('Supervisor Estratégico', false), navItems.ts vs GestionModulosGrid.tsx vs page.tsx	Mostrar "Dashboard y Reportes" en AppHeader, incluir dashboard:estadisticas:leer en fallback y alinear permisos de menú/grilla con guarda de página	AppHeader.tsx muestra "Dashboard y Reportes" (AppHeader.test.tsx 2/2), SimulatedSessionContext.tsx agrega el permiso fallback (4/4) y menú/grilla ocultan el acceso si falta dashboard:estadisticas:leer (14/14 y 10/10)	CORREGIDO	14/12/2026 12:51	14/12/2026 17:17	fix(supervisor): resolver observaciones de QA del dashboard estadistico H45 (tipologias, estado, filtros, rbac, a11y y tests)
BUG-H45-WEB-05	Eliminación de estilos style={{...}} estáticos, aria-label/cursor acorde al modo, ticks Y sin duplicados y teclado en gráficos SVG/tabla (CA-2, CA-4)	Estándar UI / A11y	Componente / CSS	Media	Inspección de DashboardSkeleton, InventarioConsumoPanel, IncidentesMensualesChart y TiemposDelegacionChart	grep -rn "style={{", modo TIPOLOGIA, maxTotal = 1, navegación por Tab + Enter/Space	Cero estilos estáticos en Skeleton/Inventario, aria-label y cursor diferenciados en TIPOLOGIA, eje Y sin 0/1/1, y cross-filtering por teclado	0 style={{...}} en DashboardSkeleton.tsx e InventarioConsumoPanel.tsx; svgControlEstatico sin role="button" en TIPOLOGIA; yRatios = [0, 1] cuando maxTotal < 2; y onKeyDown operativo en gráficos/tabla (DashboardCharts.test.tsx 7/7)	CORREGIDO	14/12/2026 12:51	14/12/2026 17:17	fix(supervisor): resolver observaciones de QA del dashboard estadistico H45 (tipologias, estado, filtros, rbac, a11y y tests)
BUG-H45-WEB-06	Eliminación de advertencias act(...) en DashboardPage.test.tsx y cobertura de errores 500/403, rango inválido, hidratación y cross-filtering	Calidad de Pruebas	Suite Vitest	Media	Ejecución de npx vitest run src/components/supervisor/dashboard/__tests__/DashboardPage.test.tsx	Conteo not wrapped in act en DashboardPage.test.tsx y cobertura de flujos integrados	0 warnings act(...) en DashboardPage.test.tsx y pruebas automatizadas para reintento 500, 403, rango inválido, hidratación y cross-filtering	DashboardPage.test.tsx ejecuta 9/9 tests (1799 ms) con 0 advertencias not wrapped in act(...) cubriendo 500+reintento, 403, cargandoAuth, rango inválido y cross-filtering	CORREGIDO	14/12/2026 12:51	14/12/2026 17:17	fix(supervisor): resolver observaciones de QA del dashboard estadistico H45 (tipologias, estado, filtros, rbac, a11y y tests)
CP-H45-WEB-01	Provisión de ruta /gestion/dashboard envuelta en Suspense, modo solo lectura estricto y enlace "Ver misiones del período" con filtros transversales (CA-1)	Funcional / Seguridad	Página / Vista	Crítica	Sesión SUPERVISOR con permiso dashboard:estadisticas:leer	Ruta /gestion/dashboard, inspección de mutaciones, enlace construirHrefConFiltros('/gestion/supervisor/misiones')	Renderiza Breadcrumbs, PageTitleCard con Chip variant="solid-teal" size="md" Solo lectura, cero acciones de mutación y preserva filtros hacia Misiones	Verificado en page.tsx, DashboardPage.test.tsx (9/9) y next build --webpack (55/55 rutas incluyendo /gestion/dashboard)	APROBADO	14/12/2026 12:51	14/12/2026 17:17	feat(supervisor): implementar dashboard estadístico gerencial en /gestion/dashboard con gráficos SVG y filtros H51 (H45)
CP-H45-WEB-02	Visualización de las 5 tarjetas KPI superiores con formateo legible y sin exposición de enums técnicos (BAJO_STOCK, America/Santiago) (CA-2)	Funcional / UI	Componente	Crítica	Datos DATOS_MOCK y DATOS_BASE recibidos por DashboardKpiGrid	totalIncidentes: 25, tasaResolucionPorcentaje: 88, consumoInventarioPorcentaje: 55, recursosBajoStockTotal: 1, tiempoPromedioRespuestaMin: 22, 185	Despliega las 5 tarjetas (Total Incidentes, Consumo Inventario, Alertas Bajo Stock, Tiempo Respuesta Prom., Tiempo Resolución Prom.) con barra de progreso y duraciones humanas (3 h 05 min)	Verificado en DashboardCharts.test.tsx (7/7), DashboardPage.test.tsx (9/9) y types/__tests__/dashboard.test.ts (5/5): 0 enums crudos visibles	APROBADO	14/12/2026 12:51	14/12/2026 17:17	refactor(supervisor): mejorar UX adaptativa, tooltips, cross-filtering y eliminar enums visibles en dashboard (H45)
CP-H45-WEB-03	Panel de consumo de inventario, barra proporcional por estado, desglose por delegación y alertas de bajo stock (BAJO_STOCK) (CA-2)	Funcional / UI	Componente	Crítica	Inventario con recursos activos, consumos por delegación y alertas BAJO_STOCK ordenadas	Sacos de Arena (8 / 10, 84%), pestañas Alertas (1) y Por delegación (70% (70/100 u.))	Muestra totales inventario/uso/disponible, chip semántico de alerta, tabla de bajo stock sin exponer BAJO_STOCK crudo y cambio a vista territorial	Verificado en DashboardCharts.test.tsx (7/7): despliega Bajo Stock, 8 / 10, Norte y tab Por delegación con 70% (70/100 u.)	APROBADO	14/12/2026 12:51	14/12/2026 17:17	refactor(supervisor): mejorar UX adaptativa, tooltips, cross-filtering y eliminar enums visibles en dashboard (H45)
CP-H45-WEB-04	Gráfico IncidentesMensualesChart en modo "Por estado" (multi-mes y vista adaptativa de 1 mes) con cross-filtering en leyenda (CA-2)	Funcional / UX	Componente	Alta	meses con 1 mes (Mes actual) y múltiples meses (Trimestre/Año)	meses = [Oct 2026], clic en botón leyenda Resuelto y clic en CTA Ver últimos 3 meses	Renderiza desglose lateral en 1 mes, invoca onCambiarATrimestre, dispara onSeleccionarEstado('RESUELTO') y alterna pestaña Por tipología	Verificado en DashboardCharts.test.tsx (7/7) y DashboardPage.test.tsx (BUG-H45-WEB-06 cross-filtering integrado)	APROBADO	14/12/2026 12:51	14/12/2026 17:17	refactor(supervisor): mejorar UX adaptativa, tooltips, cross-filtering y eliminar enums visibles en dashboard (H45)
CP-H45-WEB-05	Gráfico TiemposDelegacionChart comparativo de respuesta vs resolución por delegación y cross-filtering al seleccionar territorio (CA-2)	Funcional / UX	Componente	Alta	Arreglo tiemposPorDelegacion con delegaciones y métricas de tiempo excluyendo misiones rechazadas	Delegación Municipal Norte, totalIncidentes: 15, respuesta: 18 min, resolución: 150 min, clic/teclado en Norte	Abrevia nombre a Norte, renderiza barras SVG respuesta (#1B6F7D) y resolución (#4FAE9B), tabla resumen e invoca onSeleccionarDelegacion('del-1')	Verificado en DashboardCharts.test.tsx (7/7), dashboard.test.ts (5/5) y repositorio ../api excluyendo misiones RECHAZADA/CANCELADA	APROBADO	14/12/2026 12:51	14/12/2026 17:17	refactor(supervisor): mejorar UX adaptativa, tooltips, cross-filtering y eliminar enums visibles en dashboard (H45)
CP-H45-WEB-06	Barra superior BarraFiltrosSupervisor, selector rápido de período (Mes actual, Trimestre, Año, Personalizado) y sincronización URLSearchParams (CA-3)	Funcional / Integración	Página / Hook	Crítica	Usuario en /gestion/dashboard con useFiltrosSupervisor({ vista: 'dashboard' })	Clic en Trimestre, parámetro URL fechaDesde/fechaHasta, clic en Limpiar Filtros, calcularRangoPresetDashboard y detectarPresetDesdeFechas	Actualiza URLSearchParams con fechas en zona America/Santiago, detecta preset desde URL y limpia filtros volviendo a /gestion/dashboard	Verificado en DashboardPage.test.tsx (9/9), dashboard.test.ts (5/5), BarraFiltrosSupervisor.test.tsx (3/3) y useFiltrosSupervisor.test.ts (6/6)	APROBADO	14/12/2026 12:51	14/12/2026 17:17	feat(supervisor): implementar dashboard estadístico gerencial en /gestion/dashboard con gráficos SVG y filtros H51 (H45)
CP-H45-WEB-07	Validación de rango de fechas completo (fechaDesde > fechaHasta y > 366 días) en cliente y backend (400 Bad Request) (CA-3)	Validación / Límite	Utilidad / API	Alta	Pares fechaDesde y fechaHasta completos ingresados en UI o vía query string	fechaDesde=2026-12-10&fechaHasta=2026-12-01; 2025-01-01 a 2026-12-01; 2026-02-30	Cliente retorna error descriptivo y bloquea consulta; API retorna HTTP 400 con detalle de campo; parámetros vacíos se normalizan a HTTP 200	Verificado en useFiltrosSupervisor.test.ts (6/6), api/.../route.test.ts (8/8) y prueba inicial en vivo (HTTP 400 en 19.4 ms)	APROBADO	14/12/2026 12:51	14/12/2026 17:17	fix(geolocalizacion,reporteria): normalizar query params en posiciones y endurecer paridad H51 en dashboard/estadisticas (BUG-H51-WEB-08)
CP-H45-WEB-08	Responsividad, paleta institucional Valdivia (#1B6F7D, #4FAE9B, #2E7D32), lucide-react, 0 emojis y ausencia de next/font/google (CA-4)	Estándar UI / Estático	CSS / Código	Media	Escaneo de archivos HU-45 y hojas CSS Modules tras fixes	DashboardEstadistico.module.css (@media 1200/960/640px), grep -rn "next/font/google" src, script Extended_Pictographic	Media queries adaptativas a 5/3/2/1 KPIs y 2/1 gráficos, border-radius: 0, 0 emojis y 0 imports de next/font/google	Verificado en Re-Test: FILES_CHECKED: 19 TOTAL_EMOJIS: 0, GOOGLE_FONTS:OK y eslint con 0 errores y 0 warnings	APROBADO	14/12/2026 12:51	14/12/2026 17:17	feat(supervisor): implementar dashboard estadístico gerencial en /gestion/dashboard con gráficos SVG y filtros H51 (H45)
CP-H45-WEB-09	Estados de carga (DashboardSkeleton) y estado vacío institucional (EmptyState) global y por gráfico cuando no existen datos (CA-5)	Funcional / UX	Página / Componente	Alta	Promesa pendiente en carga inicial sin datos previos; respuesta 200 OK sin incidentes ni recursos	DashboardPage.test.tsx (promesa pendiente + totalIncidentes: 0, totalRecursos: 0), DashboardCharts.test.tsx ([])	Despliega data-testid="dashboard-skeleton" mientras carga, y EmptyState global o por panel con botón Limpiar Filtros ante 0 resultados	Verificado en DashboardPage.test.tsx (9/9), DashboardCharts.test.tsx (7/7) y auditoría inicial en vivo (HTTP 200 con totalIncidentes: 0)	APROBADO	14/12/2026 12:51	14/12/2026 17:17	feat(supervisor): implementar dashboard estadístico gerencial en /gestion/dashboard con gráficos SVG y filtros H51 (H45)
CP-H45-WEB-10	Control RBAC fail-closed por dashboard:estadisticas:leer en /gestion/dashboard, AccesoDenegadoState, AppSidebar y GestionModulosGrid (CA-1, CA-6)	Seguridad / RBAC	Vista / Layout	Crítica	Sesiones SUPERVISOR con y sin dashboard:estadisticas:leer, ENCARGADO y CALL_CENTER	renderDashboard(['misiones:leer']), AppSidebar.test.tsx (14/14), GestionComponents.test.tsx (10/10)	Bloquea petición HTTP sin permiso, renderiza AccesoDenegadoState legible y expone módulo en AppSidebar/GestionModulosGrid solo a roles autorizados	Verificado en DashboardPage.test.tsx (9/9), AppSidebar.test.tsx (14/14), GestionComponents.test.tsx (10/10) y SimulatedSessionContext.test.tsx (4/4)	APROBADO	14/12/2026 12:51	14/12/2026 17:17	feat(supervisor): implementar dashboard estadístico gerencial en /gestion/dashboard con gráficos SVG y filtros H51 (H45)
CP-H45-WEB-11	Verificación de RBAC (401/403/200), migración 095 y rendimiento < 500 ms en GET /api/dashboard/estadisticas sobre PostgreSQL (CA-6)	Seguridad / Rendimiento	API / BD	Crítica	Migración 095 aplicada, PostgreSQL :5001 activo y suite route.test.ts	Auditoría inicial :3001 (401/403/200), route.test.ts (8/8) y servicio periodo=anio sobre :5001 en Re-Test	401 sin Bearer, 403 sin dashboard:estadisticas:leer, 200 OK para Supervisor en < 500 ms y migración 095 idempotente	Verificado en auditoría inicial (401 12.3 ms, 403 16.1 ms, 200 27–32 ms), Re-Test servicio en :5001 (anioMs: 77.8 ms), route.test.ts (8/8) y migración 095 (3/3)	APROBADO	14/12/2026 12:51	14/12/2026 17:17	feat(reporteria): implementar endpoint GET /api/dashboard/estadisticas, migración 095 RBAC y OpenAPI (H45)
CP-H45-WEB-12	Paridad exacta de src/types/api-generated.d.ts frente a OpenAPI generado en sgrai-api y consumo tipado en dashboardService sin casts inseguros (CA-2, CA-6)	Contrato / Tipos	DAL / OpenAPI	Crítica	generarOpenAPISpec() de sgrai-api y cliente openapi-fetch	generarOpenAPISpec() -> openapi-typescript, diff -u, dashboardService.test.ts (2/2)	0 líneas de diferencia entre OpenAPI de sgrai-api y api-generated.d.ts, limpieza de espacios en query y mapeo 401/403/400	Verificado en Re-Test: OPENAPI_DIFF_LINES:0, dashboardService.test.ts (2/2) y api/openapi.json/__tests__/route.test.ts (1/1)	APROBADO	14/12/2026 12:51	14/12/2026 17:17	feat(supervisor): implementar dashboard estadístico gerencial en /gestion/dashboard con gráficos SVG y filtros H51 (H45)
CP-H45-WEB-13	Validación documental de Manual de Usuario (H45), especificación de reportería en sgrai-api e índices analíticos en docs/database/README.md	Documentación	Repositorio	Media	Revisión de archivos documentales en web y ../api	docs/manuals/H45-dashboard-estadistico-supervisor.md, ../api/docs/api/reporteria-y-analitica.md, ../api/docs/database/README.md	Manual explica indicadores, pasos, errores y relación multi-repo con 0 emojis; docs API/BD registran endpoint, reglas actualizadas e índices de migración 095	Verificado en Re-Test: manual H45 (52 líneas, 0 emojis), reporteria-y-analitica.md (46 líneas con reglas 2.1 y 2.4 actualizadas) y sección 8 de docs/database/README.md conformes	APROBADO	14/12/2026 12:51	14/12/2026 17:17	docs(manuals): agregar manual de usuario del dashboard estadístico del supervisor (H45)
CP-H45-WEB-14	Regresión global sgrai-web, suites backend sgrai-api, compilación tsc, eslint, next build --webpack y convergencia Git con origin/develop	Regresión / CI	Sistema	Crítica	Ejecución integral sobre feature/h45-dashboard-estadistico-supervisor tras fixes QA	npm test -- --run, npx tsc --noEmit, npm run lint, npx next build --webpack, git merge-tree --write-tree origin/develop HEAD	100% de suites existentes en verde, 0 errores TS/ESLint, build de producción completo y 0 conflictos con origin/develop en web y api	Verificado en Re-Test: 202/202 (1614/1614 tests), 6/6 API (26/26), tsc 0 errores (web/api), eslint 0/0, next build 55/55 y merge-tree 0 conflictos	APROBADO	14/12/2026 12:51	14/12/2026 17:17	fix(supervisor): resolver observaciones de QA del dashboard estadistico H45 (tipologias, estado, filtros, rbac, a11y y tests)
```

---

## 5. Guía de Ejecución Paso a Paso (Comandos y Evidencias Replicables)

### 5.1. Ejecución de Suites Automatizadas en Re-Test (`sgrai-web` y `sgrai-api`)

#### Comando 1: Suites focalizadas del módulo Dashboard, filtros H51, cabecera, barra lateral, grilla y sesión
```bash
npx vitest run \
  src/components/supervisor/dashboard/__tests__/DashboardPage.test.tsx \
  src/components/supervisor/dashboard/__tests__/DashboardCharts.test.tsx \
  src/services/__tests__/dashboardService.test.ts \
  src/types/__tests__/dashboard.test.ts \
  src/components/gestion/__tests__/GestionComponents.test.tsx \
  src/components/layout/__tests__/AppSidebar.test.tsx \
  src/components/layout/__tests__/AppHeader.test.tsx \
  src/components/supervisor/__tests__/BarraFiltrosSupervisor.test.tsx \
  src/hooks/__tests__/useFiltrosSupervisor.test.ts \
  src/context/__tests__/SimulatedSessionContext.test.tsx

npx vitest run src/components/supervisor/dashboard/__tests__/DashboardPage.test.tsx 2>&1 | grep -c "not wrapped in act" || true
```

**Salida real observada en Re-Test (`14/12/2026 17:16`):**
```text
 ✓ src/services/__tests__/dashboardService.test.ts (2 tests) 14ms
 ✓ src/types/__tests__/dashboard.test.ts (5 tests) 10ms
 ✓ src/hooks/__tests__/useFiltrosSupervisor.test.ts (6 tests) 61ms
 ✓ src/components/layout/__tests__/AppHeader.test.tsx (2 tests) 74ms
 ✓ src/context/__tests__/SimulatedSessionContext.test.tsx (4 tests) 173ms
 ✓ src/components/supervisor/__tests__/BarraFiltrosSupervisor.test.tsx (3 tests) 545ms
 ✓ src/components/gestion/__tests__/GestionComponents.test.tsx (10 tests) 551ms
 ✓ src/components/supervisor/dashboard/__tests__/DashboardCharts.test.tsx (7 tests) 687ms
 ✓ src/components/layout/__tests__/AppSidebar.test.tsx (14 tests) 926ms
 ✓ src/components/supervisor/dashboard/__tests__/DashboardPage.test.tsx (9 tests) 1799ms

 Test Files  10 passed (10)
      Tests  62 passed (62)
   Duration  4.41s

# Advertencias "not wrapped in act" en DashboardPage.test.tsx:
0
```

#### Comando 2: Filtros Vitest (`BUG-H45-WEB` y `H45`) y regresión global (`sgrai-web` y `sgrai-api`)
```bash
npx vitest run -t "BUG-H45-WEB"
npx vitest run -t "H45"
npm test -- --run

npm --prefix ../api test -- \
  src/app/api/dashboard/estadisticas/__tests__/route.test.ts \
  src/modules/reporteria-y-analitica/__tests__/dashboard-estadisticas.repository.test.ts \
  src/modules/reporteria-y-analitica/__tests__/dashboard-estadisticas.service.test.ts \
  src/modules/reporteria-y-analitica/__tests__/dashboard-estadisticas.utils.test.ts \
  src/lib/db/migrations/__tests__/095_supervisor_permisos_estadisticas.test.ts \
  src/app/openapi.json/__tests__/route.test.ts

npm --prefix ../api test -- -t "H45"
```

**Salidas reales observadas en Re-Test (`14/12/2026 17:14` – `17:16`):**
```text
# Web: npx vitest run -t "BUG-H45-WEB"
 Test Files  6 passed | 196 skipped (202)
      Tests  12 passed | 1602 skipped (1614)
   Duration  28.21s

# Web: npx vitest run -t "H45"
 Test Files  7 passed | 195 skipped (202)
      Tests  29 passed | 1585 skipped (1614)
   Duration  26.96s

# Web: npm test -- --run
 Test Files  202 passed (202)
      Tests  1614 passed (1614)
   Duration  45.08s

# API: suites focalizadas HU-45
 ✓ src/modules/reporteria-y-analitica/__tests__/dashboard-estadisticas.service.test.ts (3 tests) 36ms
 ✓ src/modules/reporteria-y-analitica/__tests__/dashboard-estadisticas.utils.test.ts (10 tests) 32ms
 ✓ src/lib/db/migrations/__tests__/095_supervisor_permisos_estadisticas.test.ts (3 tests) 7ms
 ✓ src/modules/reporteria-y-analitica/__tests__/dashboard-estadisticas.repository.test.ts (1 test) 14ms
 ✓ src/app/api/dashboard/estadisticas/__tests__/route.test.ts (8 tests) 59ms
 ✓ src/app/openapi.json/__tests__/route.test.ts (1 test) 279ms

 Test Files  6 passed (6)
      Tests  26 passed (26)
   Duration  1.73s

# API: npm --prefix ../api test -- -t "H45"
 Test Files  4 passed | 190 skipped (194)
      Tests  24 passed | 1733 skipped (1757)
   Duration  12.20s
```

---

### 5.2. Verificación Estática, Build de Producción, Convergencia Git y Guía Visual

```bash
npx tsc --noEmit
(cd ../api && npx tsc --noEmit)
npm run lint
npx next build --webpack
git merge-tree --write-tree origin/develop HEAD
git -C ../api merge-tree --write-tree origin/develop HEAD
grep -rn "next/font/google" src || echo "OK: sin Google Fonts"
grep -rn "style={{" "src/app/(gestion)/gestion/dashboard/" src/components/supervisor/dashboard/ || echo "NO_INLINE_STYLES"
```

**Salidas reales observadas en Re-Test (`14/12/2026`):**
```text
npx tsc --noEmit                                     -> 0 errores (exit 0)
(cd ../api && npx tsc --noEmit)                      -> 0 errores (exit 0)
npm run lint                                         -> 0 errores, 0 warnings (exit 0)
npx next build --webpack                             -> Compiled 7.5s | TypeScript 42s | Static pages 55/55 (2.7s) incluyendo /gestion/dashboard (exit 0)
git merge-tree --write-tree origin/develop HEAD      -> dc8235baa43a64d091268c6d14abcc24b726d796 (0 conflictos)
git -C ../api merge-tree --write-tree origin/develop HEAD -> d665b6cdcd3d2fae04cb88ae948a251df4e8d510 (0 conflictos)
grep -rn "next/font/google" src                      -> OK
INLINE_STYLES_COUNT                                  -> 12 (0 en DashboardSkeleton.tsx ni InventarioConsumoPanel.tsx; 10 estilos dinámicos runtime en barras/chips + 2 muestras fijas #1B6F7D/#4FAE9B en TiemposDelegacionChart.tsx:110,118)
FILES_CHECKED: 19 TOTAL_EMOJIS: 0
```

---

### 5.3. Verificación OpenAPI, Esquema/BD PostgreSQL (`:5001`) y Evidencia HTTP (`sgrai-api`)

#### Paso 1: Paridad OpenAPI en Re-Test (`generarOpenAPISpec()` -> `openapi-typescript`)
```bash
(cd ../api && npx tsx -e "import { generarOpenAPISpec } from './src/lib/openapi/index.ts'; console.log(JSON.stringify(generarOpenAPISpec(), null, 2));") > /tmp/h45-retest-openapi.json
npx openapi-typescript /tmp/h45-retest-openapi.json -o /tmp/h45-retest-api-generated.d.ts
diff -u src/types/api-generated.d.ts /tmp/h45-retest-api-generated.d.ts | wc -l
```

**Salida real observada en Re-Test (`14/12/2026 17:17`):**
```text
OPENAPI_DIFF_LINES:0
```

#### Paso 2: Verificación directa de `DashboardEstadisticasQuerySchema` y `obtenerDashboardEstadisticasService` sobre PostgreSQL (`:5001`) en Re-Test
```bash
curl -s -o /dev/null -w "HTTP_3001:%{http_code}\n" http://localhost:3001/openapi.json

(cd ../api && npx tsx --env-file=.env -e "
import { DashboardEstadisticasQuerySchema } from './src/modules/reporteria-y-analitica/dashboard-estadisticas.schema.ts';
import { obtenerDashboardEstadisticasService } from './src/modules/reporteria-y-analitica/dashboard-estadisticas.service.ts';
async function main() {
  const rFuture = DashboardEstadisticasQuerySchema.safeParse({ fechaDesde: '2027-01-01' });
  const rLong = DashboardEstadisticasQuerySchema.safeParse({ fechaDesde: '2020-01-01' });
  const t0 = performance.now();
  const out = await obtenerDashboardEstadisticasService({ periodo: 'anio' });
  const ms = +(performance.now() - t0).toFixed(1);
  const res = out.data;
  const sep = res.incidentesMensuales.find(m => m.mes === '2026-09');
  const nov = res.incidentesMensuales.find(m => m.mes === '2026-11');
  console.log(JSON.stringify({
    zodFutureOk: rFuture.success,
    zodFutureMsg: rFuture.success ? null : rFuture.error.issues[0]?.message,
    zodLongOk: rLong.success,
    zodLongMsg: rLong.success ? null : rLong.error.issues[0]?.message,
    anioMs: ms,
    sep2026: sep ? { total: sep.total, porTipologia: sep.porTipologia } : null,
    nov2026: nov ? { total: nov.total, tipologiasCount: nov.porTipologia.length } : null,
    globalTipologiasCount: res.incidentesPorTipologia.length,
    topGlobal: res.incidentesPorTipologia[0],
    kpisAnio: res.kpis
  }));
  process.exit(0);
}
main();
")
```

**Salida real observada en Re-Test (`14/12/2026 17:17`):**
```text
HTTP_3001:000
{"zodFutureOk":false,"zodFutureMsg":"fechaDesde no puede ser posterior a la fecha actual cuando no se especifica fechaHasta.","zodLongOk":false,"zodLongMsg":"El rango entre fechaDesde y la fecha actual no puede superar los 366 días.","anioMs":77.8,"sep2026":{"total":13,"porTipologia":[{"tipologia":"Anegamiento","cantidad":6},{"tipologia":"Inundación","cantidad":6},{"tipologia":"Caída de árbol","cantidad":1}]},"nov2026":{"total":8,"tipologiasCount":6,"porTipologia":[{"tipologia":"Anegamiento de calzada","cantidad":2},{"tipologia":"Inundación","cantidad":2},{"tipologia":"Caída de árbol","cantidad":1},{"tipologia":"Corte de energía","cantidad":1},{"tipologia":"Deslizamiento de tierra","cantidad":1},{"tipologia":"Otro","cantidad":1}]},"globalTipologiasCount":7,"topGlobal":{"tipoIncidenteId":"40000000-0000-4000-8000-000000000001","tipologia":"Inundación","total":19,"porcentaje":43.2},"kpisAnio":{"totalIncidentes":44,"incidentesActivos":35,"incidentesResueltos":6,"incidentesNoAbordables":3,"tasaResolucionPorcentaje":13.6,"misionesTotales":39,"misionesCompletadas":11,"tiempoPromedioRespuestaMin":19405.2,"tiempoPromedioResolucionMin":4835.9,"consumoInventarioPorcentaje":10.5,"recursosBajoStockTotal":5}}
```

*Nota de entorno Re-Test:* Durante la ejecución del Re-Test, el servidor HTTP local de `sgrai-api` en `:3001` permaneció apagado (`HTTP_3001:000`), manteniéndose operativa la base PostgreSQL local (`:5001`); por ello las correcciones de `BUG-H45-WEB-01` y `BUG-H45-WEB-03` en backend fueron verificadas directamente contra PostgreSQL `:5001` vía `DashboardEstadisticasQuerySchema` y `obtenerDashboardEstadisticasService`, complementadas con las `6` suites Vitest (`26/26` tests) de `sgrai-api` y la referencia `cURL` ejecutada en vivo durante la auditoría inicial (`14/12/2026 12:51`):

```bash
# Referencia cURL para validación HTTP completa con servidor API activo en :3001
LOGIN_SUP=$(curl -sS -X POST "http://localhost:3001/api/seguridad/login" \
  -H "Content-Type: application/json" \
  -d '{"identificador":"supervisor@valdivia.cl","password":"<PASSWORD_SUPERVISOR>"}')
TOKEN_SUP=$(node -e "const d=JSON.parse(process.argv[1]); console.log(d.token||d.data?.token||'');" "$LOGIN_SUP")

LOGIN_CC=$(curl -sS -X POST "http://localhost:3001/api/seguridad/login" \
  -H "Content-Type: application/json" \
  -d '{"identificador":"callcenter@valdivia.cl","password":"<PASSWORD_CALLCENTER>"}')
TOKEN_CC=$(node -e "const d=JSON.parse(process.argv[1]); console.log(d.token||d.data?.token||'');" "$LOGIN_CC")

curl -sS -w "\nHTTP_CODE:%{http_code} TIME:%{time_total}s\n" \
  "http://localhost:3001/api/dashboard/estadisticas"

curl -sS -w "\nHTTP_CODE:%{http_code} TIME:%{time_total}s\n" \
  -H "Authorization: Bearer $TOKEN_CC" \
  "http://localhost:3001/api/dashboard/estadisticas"

curl -sS -w "\nHTTP_CODE:%{http_code} TIME:%{time_total}s\n" \
  -H "Authorization: Bearer $TOKEN_SUP" \
  "http://localhost:3001/api/dashboard/estadisticas?periodo=trimestre&delegacionId=30000000-0000-4000-8000-000000000001&estado=RESUELTO&busqueda=%25"

curl -sS -w "\nHTTP_CODE:%{http_code} TIME:%{time_total}s\n" \
  -H "Authorization: Bearer $TOKEN_SUP" \
  "http://localhost:3001/api/dashboard/estadisticas?fechaDesde=2027-01-01"

curl -sS -w "\nHTTP_CODE:%{http_code} TIME:%{time_total}s\n" \
  -H "Authorization: Bearer $TOKEN_SUP" \
  "http://localhost:3001/api/dashboard/estadisticas?periodo=anio"
```

**Respuestas históricas capturadas en Auditoría Inicial (`14/12/2026 12:51` en `:3001`):**
```text
# Sin token -> {"message":"Se requiere cabecera de autenticación Authorization: Bearer <token>."} | HTTP_CODE:401 TIME:0.012333s
# Call Center -> {"message":"No cuenta con el permiso requerido: dashboard:estadisticas:leer"} | HTTP_CODE:403 TIME:0.016057s
# Supervisor (mes_actual) -> HTTP_CODE:200 TIME:0.027032s (totalIncidentes: 23, totalRecursos: 51, alertasBajoStock: 5)
# Supervisor (trimestre + filtros + busqueda=%25) -> HTTP_CODE:200 TIME:0.031630s
# Rango invertido completo -> HTTP_CODE:400 TIME:0.019419s
```

---

## 6. Matriz de Trazabilidad de Criterios de Aceptación (HU-45)

| Criterio de Aceptación (CA) | Casos / Defectos Asociados | Estado Re-Test | Verificación Técnica Final |
|---|---|:---:|---|
| **CA-1:** Vista de dashboard gerencial en `/gestion/dashboard` accesible para el rol Supervisor. | `CP-H45-WEB-01`, `CP-H45-WEB-10`, `BUG-H45-WEB-04` | **Cumple** | Ruta `/gestion/dashboard` compilada (`55/55` rutas), `AppHeader.tsx` despliega `"Dashboard y Reportes"`, `SimulatedSessionContext.tsx` incluye `'dashboard:estadisticas:leer'` en fallback, y `navItems.ts` / `GestionModulosGrid.tsx` coinciden exactamente con la guarda RBAC de `page.tsx`. |
| **CA-2:** Tarjetas KPI y gráficos desde Kysely: (1) consumo de inventario y alertas `BAJO_STOCK`, (2) incidentes mensuales por tipología y estado, y (3) tiempos promedio de respuesta y resolución por delegación municipal. | `CP-H45-WEB-02`, `CP-H45-WEB-03`, `CP-H45-WEB-04`, `CP-H45-WEB-05`, `CP-H45-WEB-12`, `BUG-H45-WEB-01`, `BUG-H45-WEB-05` | **Cumple** | `sgrai-api` y componentes React consolidan tipologías catalogadas y sin catálogo (`sep2026`: `total: 13`; ranking `Inundación`: `19`, `43.2%`), agrupan excedentes en `"Otras"`, excluyen misiones rechazadas/canceladas del cálculo de tiempos, cumplen `< 500 ms` (`77.8 ms` en `anio` sobre `:5001`) y soportan navegación completa por teclado. |
| **CA-3:** Barra de filtros superior para segmentar por rango de fechas (mes actual, trimestre, año o personalizado) y delegación territorial. | `CP-H45-WEB-06`, `CP-H45-WEB-07`, `BUG-H45-WEB-03` | **Cumple** | Presets `Mes actual`, `Trimestre`, `Año` y `Personalizado` sincronizados en URL (`America/Santiago`); `validarRangoFechasDashboard` y `DashboardEstadisticasQuerySchema` rechazan `fechaDesde` parcial futuro o `> 366` días; y `"Personalizado"` expande automáticamente `FilterBar` si se encontraba colapsada. |
| **CA-4:** Gráficos responsivos con paleta institucional de Valdivia, CSS Modules y sin emojis. | `CP-H45-WEB-08`, `BUG-H45-WEB-05` | **Cumple** | Paleta institucional (`#1B6F7D`, `#4FAE9B`, `#2E7D32`), `border-radius: 0`, `0` emojis en `19` archivos, `0` imports de `next/font/google`, eliminación de los `5` estilos inline estáticos en `DashboardSkeleton.tsx` e `InventarioConsumoPanel.tsx`, `aria-label`/cursor diferenciados en modo `TIPOLOGIA` y eje Y sin duplicados. |
| **CA-5:** Manejo de estados de carga (`Skeleton`) y estados vacíos con `EmptyState` cuando no haya datos para el rango seleccionado. | `CP-H45-WEB-09`, `BUG-H45-WEB-02`, `BUG-H45-WEB-06` | **Cumple** | `useDashboardEstadisticas` limpia métricas obsoletas (`setEstadisticas(null)`) ante fallos HTTP o `!habilitado`, expone `DashboardSkeleton` inmediato durante hidratación `cargandoAuth: true -> false` mediante `haConsultado`, y despliega `EmptyState` global y por panel con `"Limpiar Filtros"`. |
| **CA-6:** Endpoint `GET /api/dashboard/estadisticas` protegido con permiso RBAC `dashboard:estadisticas:leer` asignado formalmente al rol `SUPERVISOR`. | `CP-H45-WEB-10`, `CP-H45-WEB-11`, `CP-H45-WEB-12`, `CP-H45-WEB-14` | **Cumple** | Migración `095_supervisor_permisos_estadisticas.ts` verificada (`3/3`), `route.test.ts` (`8/8`), paridad OpenAPI exacta (`0` líneas de diferencia), guardas fail-closed consistentes en UI/menú/grilla y regresión completa en verde (`202/202` archivos web, `6/6` suites API HU-45). |
