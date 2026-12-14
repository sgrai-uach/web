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

**Contraparte Backend Evaluada (`sgrai-api` — `feature/h45-dashboard-estadistico-supervisor`):**
* `feat(reporteria): implementar endpoint GET /api/dashboard/estadisticas, migración 095 RBAC y OpenAPI (H45)`
* `docs(api): documentar módulo de reportería, consultas agregadas y permiso dashboard:estadisticas:leer (H45)`
* `fix(geolocalizacion,reporteria): normalizar query params en posiciones y endurecer paridad H51 en dashboard/estadisticas (BUG-H51-WEB-08)`
* `chore(git): integrar origin/develop y fixes QA de H48/H51 en H45`

**Fecha de Auditoría Inicial QA:** `14/12/2026 12:51`  
**Estado de Certificación QA:** `NO CERTIFICADO (CON DEFECTOS ABIERTOS) — 6 DEFECTOS ABIERTOS (3 ALTOS, 3 MEDIOS) | 14/20 CASOS APROBADOS (70.0%)`

---

## 1. Resumen Ejecutivo de Auditoría Técnica

La presente auditoría técnica de aseguramiento de calidad evalúa la implementación de la historia de usuario **HU-45** sobre la rama `feature/h45-dashboard-estadistico-supervisor` de `sgrai-web` (Next.js 16.3.4, React 19, TypeScript, Vitest v3.2.7, Testing Library y CSS Modules) y su respaldo contractual en `sgrai-api` (`GET /api/dashboard/estadisticas` y migración `095_supervisor_permisos_estadisticas.ts`).

El alcance verificado comprende:
- Ruta protegida `/gestion/dashboard` ([`src/app/(gestion)/gestion/dashboard/page.tsx`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/app/(gestion)/gestion/dashboard/page.tsx)), integración en barra lateral ([`src/components/layout/navItems.ts`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/components/layout/navItems.ts)), grilla de módulos ([`src/components/gestion/GestionModulosGrid.tsx`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/components/gestion/GestionModulosGrid.tsx)), cabecera ([`src/components/layout/AppHeader.tsx`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/components/layout/AppHeader.tsx)) y diccionario de permisos ([`src/components/common/AccesoDenegadoState.tsx`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/components/common/AccesoDenegadoState.tsx)).
- Componentes analíticos del tablero: [`DashboardKpiGrid.tsx`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/components/supervisor/dashboard/DashboardKpiGrid.tsx), [`IncidentesMensualesChart.tsx`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/components/supervisor/dashboard/IncidentesMensualesChart.tsx), [`IncidentesTipologiaChart.tsx`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/components/supervisor/dashboard/IncidentesTipologiaChart.tsx), [`TiemposDelegacionChart.tsx`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/components/supervisor/dashboard/TiemposDelegacionChart.tsx), [`InventarioConsumoPanel.tsx`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/components/supervisor/dashboard/InventarioConsumoPanel.tsx), [`DashboardSkeleton.tsx`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/components/supervisor/dashboard/DashboardSkeleton.tsx) y hoja [`DashboardEstadistico.module.css`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/components/supervisor/dashboard/DashboardEstadistico.module.css).
- Hooks, capa de acceso a datos, tipos y constantes: [`useDashboardEstadisticas.ts`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/hooks/useDashboardEstadisticas.ts), [`useContainerSize.ts`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/hooks/useContainerSize.ts), [`useFiltrosSupervisor.ts`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/hooks/useFiltrosSupervisor.ts), [`dashboardService.ts`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/services/dashboardService.ts), [`dashboard.ts`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/types/dashboard.ts), [`dashboardEnums.ts`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/lib/constants/dashboardEnums.ts) y contrato [`api-generated.d.ts`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/types/api-generated.d.ts).
- Documentación operativa y técnica: [`docs/manuals/H45-dashboard-estadistico-supervisor.md`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/docs/manuals/H45-dashboard-estadistico-supervisor.md), [`../api/docs/api/reporteria-y-analitica.md`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/api/docs/api/reporteria-y-analitica.md) y [`../api/docs/database/README.md`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/api/docs/database/README.md).

Si bien la arquitectura de solo lectura, la paridad OpenAPI (`0` líneas de diferencia), el rendimiento en vivo (`17–47 ms` por consulta) y el build de producción (`55/55` rutas) cumplen satisfactoriamente, la inspección forense de código y las pruebas integradas contra la API en ejecución detectaron **6 defectos reales (`3` Altos, `3` Medios)** que impiden la certificación en esta ronda: desdoblamiento y pérdida de tipologías en gráficos ante `tipo_incidente_id` nulo y falta de serie `"Otras"` (`BUG-H45-WEB-01`), retención de métricas obsoletas ante error HTTP o rango inválido más omisión de `Skeleton` al hidratar sesión (`BUG-H45-WEB-02`), evasión de validaciones temporales ante envío parcial de `fechaDesde` y clic inefectivo en `"Personalizado"` con barra colapsada (`BUG-H45-WEB-03`), inconsistencias de título en `AppHeader` y permisos fallback/guarda (`BUG-H45-WEB-04`), incumplimientos de CSS Modules, accesibilidad SVG/teclado y marcas Y (`BUG-H45-WEB-05`), y `7` advertencias `act(...)` junto a brechas de cobertura en `DashboardPage.test.tsx` (`BUG-H45-WEB-06`).

> **Observación documental no bloqueante:** El manual textual [`docs/manuals/H45-dashboard-estadistico-supervisor.md`](file:///home/ds2fery/Documentos/Proyecto/sgrai-uach/web/docs/manuals/H45-dashboard-estadistico-supervisor.md) (`52` líneas, `0` emojis) documenta rol, objetivo, guía de interpretación de los 5 indicadores y gráficos, pasos numerados, errores esperables y relación multi-repositorio; las capturas de pantalla en `docs/manuals/assets/H45-dashboard-estadistico-supervisor/` quedan pendientes como complemento de despliegue en ambiente de pruebas.

| Métrica de Calidad | Auditoría Inicial (`14/12/2026 12:51`) | Evidencia Verificada |
|---|---:|---|
| **Total de Ítems en Matriz** | **20** | `6` Defectos (`BUG-H45-WEB-01`–`06`) + `14` Casos (`CP-H45-WEB-01`–`14`) |
| **Ítems Aprobados (`APROBADO`)** | **14 / 20** | `14` casos aprobados (`0` bloqueados) |
| **Defectos Abiertos (`ABIERTO`)** | **6 / 20** | `3` Altos (`BUG-01`–`03`) + `3` Medios (`BUG-04`–`06`) |
| **Tasa de Aprobación (% Matriz)** | **70.0%** | Rechazado en auditoría inicial hasta subsanar los `6` defectos |
| **Suites Focalizadas HU-45 (`sgrai-web`)** | **8/8 (46/46 tests)** | `2.10s`; emite `7` advertencias `act(...)` en `DashboardPage.test.tsx` |
| **Filtro Vitest `-t "H45"` (`sgrai-web`)** | **6/201 archivos (17 tests)** | `17 passed \| 1585 skipped (1602)` en `30.21s` |
| **Regresión Global `sgrai-web`** | **201/201 (1602/1602 tests)** | `38.71s` |
| **Suites HU-45 `sgrai-api`** | **6/6 (24/24 tests)** \| `-t "H45"`: **4/194 (22 tests)** | `1.27s` focalizadas \| `10.48s` filtro `H45` |
| **Chequeo de Tipos (`tsc --noEmit`)** | **0 errores (`web` y `api`)** | `exit code 0` en ambos repositorios |
| **ESLint (`npm run lint`)** | **0 errores, 0 warnings** | `exit code 0` |
| **Build Producción (`next build --webpack`)** | **55/55 rutas (`exit 0`)** | Compilación `10.8s`, TypeScript `36.5s`, páginas estáticas `1008ms` |
| **Paridad OpenAPI (`api-generated.d.ts`)** | **0 líneas de diferencia** | Comparado en vivo contra `http://localhost:3001/openapi.json` |
| **Rendimiento en Vivo `GET /api/dashboard/estadisticas`** | **`17–47 ms` (`< 500 ms`)** | Verificado sobre PostgreSQL local en `:3001` (`mes_actual`, `trimestre`, `anio`, filtros) |
| **Convergencia Git (`origin/develop`)** | **`web`: 0 \| `api`: 0 conflictos** | `git merge-tree --write-tree origin/develop HEAD` (`exit 0`) |

---

## 2. Registro Técnico de Defectos Detectados

| ID Defecto | Título y Descripción Técnica del Defecto | Severidad | Archivo(s) Afectado(s) | Fecha Hallazgo | Estado | Fecha Re-Test | Solución / Commit |
|---|---|:---:|---|:---:|:---:|:---:|---|
| `BUG-H45-WEB-01` | **Desfase y omisión de incidentes en modo `"Por tipología"` y barras duplicadas en `IncidentesTipologiaChart`:** La consulta de `sgrai-api` (`dashboard-estadisticas.repository.ts:215-224` y `service.ts:156-172`) agrupa por `(mes, tipo_incidente.id, tipologia)`, desdoblando registros con `tipo_incidente_id = null` respecto de aquellos con catálogo asignado (observado en vivo en `periodo=anio`: `2026-09` entrega `"Anegamiento"` `5` y `1`, `"Inundación"` `3` y `3`; el ranking global entrega `10` entradas con `"Inundación"` `16` y `3`, `"Anegamiento"` `5` y `1`, `"Caída de árbol"` `4` y `1`). En `IncidentesMensualesChart.tsx` (`líneas 269, 453`), `.find((pt) => pt.tipologia === t.tipologia)` descarta el segundo conteo (`4` de `13` incidentes perdidos en `2026-09`), en vista de 1 mes (`líneas 374-386`) usa `key={item.tipologia}` generando claves React duplicadas, y `topTipologias` (`líneas 47-62`) trunca `.slice(0, 5)` sin sumar una serie `"Otras"` (pese a que en `2026-11` existen `6` tipologías, omitiendo `"Corte de energía"` mientras la etiqueta superior imprime `8`). En `IncidentesTipologiaChart.tsx` (`líneas 55-63, 97-126`), se muestran barras repetidas con igual nombre, se subcalcula la predominante (`36.4%` en vez de `43.2%`) y se trunca `.slice(0, 8)` sobre `10` tipologías sin fila `"Otras"` ni aviso de recorte. | Alta | `src/components/supervisor/dashboard/IncidentesMensualesChart.tsx`, `src/components/supervisor/dashboard/IncidentesTipologiaChart.tsx`, `../api/src/modules/reporteria-y-analitica/dashboard-estadisticas.repository.ts`, `../api/src/modules/reporteria-y-analitica/dashboard-estadisticas.service.ts` | 14/12/2026 12:51 | `ABIERTO` | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H45-WEB-02` | **Retención de métricas obsoletas ante error HTTP o rango inválido y ausencia transitoria de `DashboardSkeleton` al hidratar sesión:** En `useDashboardEstadisticas.ts` (`líneas 24, 30-75`), la rama `else` de error conserva el valor previo de `estadisticas` sin ejecutar `setEstadisticas(null)`; al fallar una recarga o cambio de filtro tras una carga exitosa, `page.tsx` (`líneas 197-288`) muestra el `errorBanner` rojo junto a `.rangoResumen`, los 5 KPIs y los 4 gráficos del filtro anterior. Igual inconsistencia ocurre cuando `errorRangoFechas` deshabilita el hook (`habilitado = false`), manteniendo visibles métricas de otro rango debajo de la alerta de rango inválido. Además, al hidratar `AuthContext` (`cargandoAuth: true -> false`), `cargando` parte en `false` y `cargar()` se difiere con `Promise.resolve().then(...)`, omitiendo el `DashboardSkeleton` en el primer ciclo posterior a la verificación de permisos (ausencia de estado `haConsultado`). | Alta | `src/hooks/useDashboardEstadisticas.ts`, `src/app/(gestion)/gestion/dashboard/page.tsx` | 14/12/2026 12:51 | `ABIERTO` | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H45-WEB-03` | **Evasión de validación de rango invertido y límite de 366 días con `fechaDesde` parcial (sin `fechaHasta`) y fallo de `"Personalizado"` con barra colapsada:** `validarRangoFechasFiltrosSupervisor` (`src/types/supervisorFiltros.ts:98-128`) y `validarRangoFechasSupervisor` (`../api/src/lib/shared/supervisor-filters.schema.ts:119-164`) solo validan `fechaDesde <= fechaHasta` y `<= 366 días` cuando ambos parámetros están presentes. Si se envía únicamente `fechaDesde=2027-01-01` (sin `fechaHasta`), `page.tsx` ejecuta la consulta y `resolverRangoTemporalDashboard` rellena `fechaHasta = 2026-12-14` tras Zod, retornando `HTTP 200` con `fechaDesde > fechaHasta` (`"1 ene 2027 al 14 dic 2026"`). Si se envía `fechaDesde=2020-01-01` sin `fechaHasta`, evade el límite de `366` días (`2539` días), retornando `HTTP 200` con `generarMesesEnRango` truncado a `24` meses (`2020-01`..`2021-12`) más meses `2026-11`/`2026-12` anexados con etiqueta cruda `"2026-12"`. Adicionalmente, en `page.tsx` (`líneas 96-104`), pulsar `"Personalizado"` únicamente llama `.focus()` sobre `#supervisor-dashboard-fecha-desde`: si `FilterBar` está colapsada, el input no existe en el DOM y la acción no produce efecto visible. | Alta | `src/app/(gestion)/gestion/dashboard/page.tsx`, `src/types/supervisorFiltros.ts`, `src/components/supervisor/BarraFiltrosSupervisor.tsx`, `../api/src/lib/shared/supervisor-filters.schema.ts`, `../api/src/modules/reporteria-y-analitica/dashboard-estadisticas.utils.ts` | 14/12/2026 12:51 | `ABIERTO` | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H45-WEB-04` | **Título incorrecto en `AppHeader`, omisión de permiso en fallback de `SimulatedSessionContext` y discrepancia entre menú/grilla y guarda de página:** (1) `AppHeader.tsx` (`línea 22`) evalúa `pathname.startsWith('/dashboard')`, condición que siempre es `false` para la ruta canónica `/gestion/dashboard`, desplegando `"Portal de Gestión"` en lugar de `"Dashboard y Reportes"`. (2) `SimulatedSessionContext.tsx` (`líneas 81-160`) omite `'dashboard:estadisticas:leer'` en `obtenerPermisosFallback` para `Administrador` y `Supervisor Estratégico`. (3) `navItems.ts` (`línea 115`) y `GestionModulosGrid.tsx` (`línea 221`) habilitan el acceso si el usuario posee `dashboard:estadisticas:leer` o `reportes:senapred:exportar`, mientras `page.tsx` (`línea 125`) exige exclusivamente `dashboard:estadisticas:leer`, provocando `AccesoDenegadoState` para perfiles que solo posean `reportes:senapred:exportar`. | Media | `src/components/layout/AppHeader.tsx`, `src/context/SimulatedSessionContext.tsx`, `src/components/layout/navItems.ts`, `src/components/gestion/GestionModulosGrid.tsx`, `src/app/(gestion)/gestion/dashboard/page.tsx` | 14/12/2026 12:51 | `ABIERTO` | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H45-WEB-05` | **Estilos inline estáticos, cursor/`aria-label` incorrectos en modo tipología, marcas Y duplicadas y accesibilidad por teclado incompleta en gráficos:** (1) `DashboardSkeleton.tsx` (`línea 12`) e `InventarioConsumoPanel.tsx` (`líneas 107, 154, 156, 163`) mantienen estilos `style={{ ... }}` estáticos en lugar de declararlos en `DashboardEstadistico.module.css`. (2) `IncidentesMensualesChart.tsx` (`líneas 227, 411`) fija `aria-label="... por estado"` incluso en modo `"Por tipología"`, y sus `<rect>` (`líneas 303, 487`) aplican `cursor: pointer` también en modo `"Por tipología"` donde `onClick` no ejecuta acción. (3) Cuando `maxTotal === 1`, las marcas `[0, 0.5, 1]` con `Math.round(maxTotal * ratio)` (`líneas 248, 432`) imprimen `0`, `1`, `1` duplicando la marca del eje Y. (4) Los controles interactivos `<rect tabIndex={0}>` (`IncidentesMensualesChart.tsx`), `<g tabIndex={0}>` (`TiemposDelegacionChart.tsx:192`) y `<tr onClick>` (`TiemposDelegacionChart.tsx:274`) carecen de manejador `onKeyDown` (`Enter`/`Space`) y roles/etiquetas ARIA para *cross-filtering* por teclado. | Media | `src/components/supervisor/dashboard/DashboardSkeleton.tsx`, `src/components/supervisor/dashboard/InventarioConsumoPanel.tsx`, `src/components/supervisor/dashboard/IncidentesMensualesChart.tsx`, `src/components/supervisor/dashboard/TiemposDelegacionChart.tsx`, `src/components/supervisor/dashboard/DashboardEstadistico.module.css` | 14/12/2026 12:51 | `ABIERTO` | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H45-WEB-06` | **Advertencias `act(...)` en `DashboardPage.test.tsx` y brechas de cobertura de integración:** Al ejecutar `DashboardPage.test.tsx`, el caso `"sincroniza URLSearchParams al seleccionar el preset Trimestre y al limpiar filtros"` (`líneas 221-278`) emite **`7` advertencias `An update to DashboardEstadisticoContenido inside a test was not wrapped in act(...)`** por resoluciones asíncronas de `BarraFiltrosSupervisor` y re-consultas durante `rerender`. Además, no existen pruebas en `DashboardPage.test.tsx` ni suite `useDashboardEstadisticas.test.ts` para error `500`/red con `"Reintentar"`, respuesta `403` del servidor, bloqueo por `errorRangoFechas`, transición `cargandoAuth: true -> false` y *cross-filtering* integrado en página. | Media | `src/components/supervisor/dashboard/__tests__/DashboardPage.test.tsx`, `src/hooks/useDashboardEstadisticas.ts` | 14/12/2026 12:51 | `ABIERTO` | (Pendiente) | Pendiente (Rechazado en Code Review) |

---

## 3. Matriz Consolidada de Casos de Prueba (13 Columnas)

| ID Caso | Título del Caso de Prueba | Tipo de Prueba | Nivel | Prioridad | Precondición | Datos de Prueba (Payload / Headers / Query) | Resultado Esperado | Resultado Obtenido | Estado | Fecha / Hora Ejecución | Fecha / Hora Re-Test | Solución / Commit |
|---|---|---|---|---|---|---|---|---|:---:|:---:|:---:|---|
| `BUG-H45-WEB-01` | Consolidación de tipologías duplicadas (`tipo_incidente_id` nulo) y serie `"Otras"` (> 5 tipologías) en `IncidentesMensualesChart` e `IncidentesTipologiaChart` (CA-2) | Funcional / Integridad | Componente / API | Alta | Datos reales en BD con incidentes con y sin `tipo_incidente_id` y meses con >= 6 tipologías | `GET /api/dashboard/estadisticas?periodo=anio` (`2026-09` total `13`, `2026-11` con `6` tipologías, `10` items en `incidentesPorTipologia`) | Sumar conteos por tipología sin duplicados ni claves React repetidas, incluir serie `"Otras"` cuando existan > 5 tipologías y consolidar el ranking global | `ABIERTO`: `2026-09` pierde `4` incidentes vía `.find()`, duplica `key` en desglose, `2026-11` omite la 6ª tipología sin `"Otras"`, y el ranking duplica `Inundación`, `Anegamiento` y `Caída de árbol` | **ABIERTO** | 14/12/2026 12:51 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H45-WEB-02` | Limpieza de datos obsoletos ante error HTTP/rango inválido e indicador `DashboardSkeleton` en transición de hidratación `cargandoAuth` (CA-5) | Resiliencia / UX | Hook / Página | Alta | Dashboard cargado inicialmente con datos válidos que luego recibe fallo `500` o rango inválido, o monta con `cargandoAuth: true -> false` | Cambio de `Mes actual` a `Trimestre` con respuesta `500`; cambio a rango inválido; transición `cargandoAuth: true -> false` | Limpiar métricas previas al fallar o invalidarse el rango para no mezclar datos con el error, y mostrar `DashboardSkeleton` hasta completar la primera consulta | `ABIERTO`: `useDashboardEstadisticas` conserva `estadisticas` previas tras error o `habilitado=false`, y parte con `cargando=false` al hidratar sesión | **ABIERTO** | 14/12/2026 12:51 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H45-WEB-03` | Validación de rango cuando solo se informa `fechaDesde` (sin `fechaHasta`) y manejo de preset `"Personalizado"` con `FilterBar` colapsada (CA-3) | Validación / UX | Página / Esquema | Alta | Usuario en `/gestion/dashboard` o consulta HTTP con `fechaDesde` única | `?fechaDesde=2027-01-01`; `?fechaDesde=2020-01-01`; clic en `"Personalizado"` con `sgrai_filtros_supervisor_dashboard = "true"` | Rechazar o acotar rangos parciales invertidos o > 366 días tanto en cliente como en API, y expandir/activar controles al elegir `"Personalizado"` | `ABIERTO`: `?fechaDesde=2027-01-01` retorna `HTTP 200` con `fechaDesde > fechaHasta` (`2027-01-01` al `2026-12-14`), `2020-01-01` evade `366d` truncando meses, y `"Personalizado"` es no-op con barra colapsada | **ABIERTO** | 14/12/2026 12:51 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H45-WEB-04` | Título `"Dashboard y Reportes"` en `AppHeader`, permiso fallback en `SimulatedSessionContext` y coherencia RBAC de acceso (CA-1, CA-6) | Navegación / RBAC | Layout / Contexto | Media | Navegación hacia `/gestion/dashboard`, sesión fallback sin API y usuario con `reportes:senapred:exportar` sin `dashboard:estadisticas:leer` | `pathname = '/gestion/dashboard'`, `obtenerPermisosFallback('Supervisor Estratégico', false)`, `navItems.ts` vs `page.tsx` | Mostrar `"Dashboard y Reportes"` en `AppHeader`, incluir `dashboard:estadisticas:leer` en fallback y alinear permisos de menú/grilla con guarda de página | `ABIERTO`: `AppHeader` evalúa `startsWith('/dashboard')` y muestra `"Portal de Gestión"`, `SimulatedSessionContext` omite el permiso, y `navItems`/`GestionModulosGrid` discrepan de `page.tsx` | **ABIERTO** | 14/12/2026 12:51 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H45-WEB-05` | Eliminación de estilos `style={{...}}` estáticos, `aria-label`/cursor acorde al modo, ticks Y sin duplicados y teclado en gráficos SVG/tabla (CA-2, CA-4) | Estándar UI / A11y | Componente / CSS | Media | Inspección de `DashboardSkeleton`, `InventarioConsumoPanel`, `IncidentesMensualesChart` y `TiemposDelegacionChart` | `grep -rn "style={{"`, modo `TIPOLOGIA`, `maxTotal = 1`, navegación por `Tab` + `Enter`/`Space` | Cero estilos estáticos inline, `aria-label` y cursor diferenciados en `TIPOLOGIA`, eje Y sin `0/1/1`, y *cross-filtering* operable por teclado | `ABIERTO`: `5` `style={{...}}` estáticos detectados, `aria-label`/`cursor` fijos en modo tipología, ticks `[0,1,1]` cuando `maxTotal=1` y falta `onKeyDown` en SVG/filas | **ABIERTO** | 14/12/2026 12:51 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H45-WEB-06` | Eliminación de advertencias `act(...)` en `DashboardPage.test.tsx` y cobertura de errores `500`/`403`, rango inválido, hidratación y *cross-filtering* | Calidad de Pruebas | Suite Vitest | Media | Ejecución de `npx vitest run src/components/supervisor/dashboard/__tests__/DashboardPage.test.tsx` | Caso `sincroniza URLSearchParams...` y revisión de cobertura sobre `page.tsx` y `useDashboardEstadisticas.ts` | `0` warnings `act(...)` y pruebas automatizadas para reintento `500`, `403`, `errorRangoFechas`, hidratación y *cross-filtering* | `ABIERTO`: emite `7` warnings `act(...)` en `DashboardPage.test.tsx` y carece de casos para `500`, `403`, rango inválido, hidratación y *cross-filtering* en página | **ABIERTO** | 14/12/2026 12:51 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `CP-H45-WEB-01` | Provisión de ruta `/gestion/dashboard` envuelta en `<Suspense>`, modo solo lectura estricto y enlace `"Ver misiones del período"` con filtros transversales (CA-1) | Funcional / Seguridad | Página / Vista | Crítica | Sesión `SUPERVISOR` con permiso `dashboard:estadisticas:leer` | Ruta `/gestion/dashboard`, `grep` de `POST/PATCH/PUT/DELETE`, enlace `construirHrefConFiltros('/gestion/supervisor/misiones')` | Renderiza `Breadcrumbs`, `PageTitleCard` con `<Chip variant="solid-teal" size="md">Solo lectura</Chip>`, cero acciones de mutación y preserva filtros hacia Misiones | Verificado en `page.tsx`, `DashboardPage.test.tsx`, `next build --webpack` (`55/55` rutas) y `grep` (`OK: solo lectura`) | **APROBADO** | 14/12/2026 12:51 | — | feat(supervisor): implementar dashboard estadístico gerencial en /gestion/dashboard con gráficos SVG y filtros H51 (H45) |
| `CP-H45-WEB-02` | Visualización de las 5 tarjetas KPI superiores con formateo legible y sin exposición de enums técnicos (`BAJO_STOCK`, `America/Santiago`) (CA-2) | Funcional / UI | Componente | Crítica | Datos `DATOS_MOCK` y `DATOS_BASE` recibidos por `DashboardKpiGrid` | `totalIncidentes: 25`, `tasaResolucionPorcentaje: 88`, `consumoInventarioPorcentaje: 55`, `recursosBajoStockTotal: 1`, `tiempoPromedioRespuestaMin: 22`, `185` | Despliega las 5 tarjetas (`Total Incidentes`, `Consumo Inventario`, `Alertas Bajo Stock`, `Tiempo Respuesta Prom.`, `Tiempo Resolución Prom.`) con barra de progreso y duraciones humanas (`3 h 05 min`) | Verificado en `DashboardCharts.test.tsx` (`5/5`), `DashboardPage.test.tsx` y `types/dashboard.test.ts` (`4/4`): `0` enums crudos visibles | **APROBADO** | 14/12/2026 12:51 | — | refactor(supervisor): mejorar UX adaptativa, tooltips, cross-filtering y eliminar enums visibles en dashboard (H45) |
| `CP-H45-WEB-03` | Panel de consumo de inventario, barra proporcional por estado, desglose por delegación y alertas de bajo stock (`BAJO_STOCK`) (CA-2) | Funcional / UI | Componente | Crítica | Inventario con recursos activos, consumos por delegación y alertas `BAJO_STOCK` ordenadas | `Sacos de Arena` (`8 / 10`, `84%`), pestañas `Alertas (1)` y `Por delegación` (`70% (70/100 u.)`) | Muestra totales inventario/uso/disponible, chip semántico de alerta, tabla de bajo stock sin exponer `BAJO_STOCK` crudo y cambio a vista territorial | Verificado en `DashboardCharts.test.tsx`: despliega `Bajo Stock`, `8 / 10`, `Norte` y tab `Por delegación` con `70% (70/100 u.)` | **APROBADO** | 14/12/2026 12:51 | — | refactor(supervisor): mejorar UX adaptativa, tooltips, cross-filtering y eliminar enums visibles en dashboard (H45) |
| `CP-H45-WEB-04` | Gráfico `IncidentesMensualesChart` en modo `"Por estado"` (multi-mes y vista adaptativa de 1 mes) con *cross-filtering* en leyenda (CA-2) | Funcional / UX | Componente | Alta | `meses` con `1` mes (`Mes actual`) y múltiples meses (`Trimestre`/`Año`) | `meses = [Oct 2026]`, clic en botón leyenda `Resuelto` y clic en CTA `Ver últimos 3 meses` | Renderiza desglose lateral en 1 mes, invoca `onCambiarATrimestre`, dispara `onSeleccionarEstado('RESUELTO')` y alterna pestaña `Por tipología` | Verificado en `DashboardCharts.test.tsx` (`permite alternar Por estado / Por tipología, usar vista de 1 mes y cross-filtering`) | **APROBADO** | 14/12/2026 12:51 | — | refactor(supervisor): mejorar UX adaptativa, tooltips, cross-filtering y eliminar enums visibles en dashboard (H45) |
| `CP-H45-WEB-05` | Gráfico `TiemposDelegacionChart` comparativo de respuesta vs resolución por delegación y *cross-filtering* al seleccionar territorio (CA-2) | Funcional / UX | Componente | Alta | Arreglo `tiemposPorDelegacion` con delegaciones y métricas de tiempo | `Delegación Municipal Norte`, `totalIncidentes: 15`, `respuesta: 18 min`, `resolución: 150 min`, clic en fila/territorio `Norte` | Abrevia nombre a `Norte`, renderiza barras SVG respuesta (`#1B6F7D`) y resolución (`#4FAE9B`), tabla resumen e invoca `onSeleccionarDelegacion('del-1')` | Verificado en `DashboardCharts.test.tsx` y `types/dashboard.test.ts` (`abreviarNombreDelegacion`) | **APROBADO** | 14/12/2026 12:51 | — | refactor(supervisor): mejorar UX adaptativa, tooltips, cross-filtering y eliminar enums visibles en dashboard (H45) |
| `CP-H45-WEB-06` | Barra superior `BarraFiltrosSupervisor`, selector rápido de período (`Mes actual`, `Trimestre`, `Año`, `Personalizado`) y sincronización `URLSearchParams` (CA-3) | Funcional / Integración | Página / Hook | Crítica | Usuario en `/gestion/dashboard` con `useFiltrosSupervisor({ vista: 'dashboard' })` | Clic en `Trimestre`, parámetro URL `fechaDesde`/`fechaHasta`, clic en `Limpiar Filtros`, `calcularRangoPresetDashboard` y `detectarPresetDesdeFechas` | Actualiza `URLSearchParams` con fechas en zona `America/Santiago`, detecta preset desde URL y limpia filtros volviendo a `/gestion/dashboard` | Verificado en `DashboardPage.test.tsx`, `dashboard.test.ts`, `BarraFiltrosSupervisor.test.tsx` (`3/3`) y `useFiltrosSupervisor.test.ts` (`6/6`) | **APROBADO** | 14/12/2026 12:51 | — | feat(supervisor): implementar dashboard estadístico gerencial en /gestion/dashboard con gráficos SVG y filtros H51 (H45) |
| `CP-H45-WEB-07` | Validación de rango de fechas completo (`fechaDesde > fechaHasta` y `> 366 días`) en cliente y backend (`400 Bad Request`) (CA-3) | Validación / Límite | Utilidad / API | Alta | Pares `fechaDesde` y `fechaHasta` completos ingresados en UI o vía query string | `fechaDesde=2026-12-10&fechaHasta=2026-12-01`; `2025-01-01` a `2026-12-01`; `2026-02-30` | Cliente retorna error descriptivo y bloquea consulta; API retorna `HTTP 400` con detalle de campo; parámetros vacíos se normalizan a `HTTP 200` | Verificado en `useFiltrosSupervisor.test.ts`, `api/.../route.test.ts` (`7/7`) y prueba en vivo (`HTTP 400` en `19.4 ms`) | **APROBADO** | 14/12/2026 12:51 | — | fix(geolocalizacion,reporteria): normalizar query params en posiciones y endurecer paridad H51 en dashboard/estadisticas (BUG-H51-WEB-08) |
| `CP-H45-WEB-08` | Responsividad, paleta institucional Valdivia (`#1B6F7D`, `#4FAE9B`, `#2E7D32`), `lucide-react`, `0` emojis y ausencia de `next/font/google` (CA-4) | Estándar UI / Estático | CSS / Código | Media | Escaneo de archivos `HU-45` y hojas CSS Modules | `DashboardEstadistico.module.css` (`@media` 1200/960/640px), `grep -rn "next/font/google" src`, script `\p{Extended_Pictographic}` | Media queries adaptativas a 5/3/2/1 KPIs y 2/1 gráficos, `border-radius: 0`, `0` emojis y `0` imports de `next/font/google` | Verificado: `TOTAL_EMOJIS: 0`, `OK: sin Google Fonts`, `border-radius: 0` exclusivo y `eslint` con `0` errores/warnings | **APROBADO** | 14/12/2026 12:51 | — | feat(supervisor): implementar dashboard estadístico gerencial en /gestion/dashboard con gráficos SVG y filtros H51 (H45) |
| `CP-H45-WEB-09` | Estados de carga (`DashboardSkeleton`) y estado vacío institucional (`EmptyState`) global y por gráfico cuando no existen datos (CA-5) | Funcional / UX | Página / Componente | Alta | Promesa pendiente en carga inicial sin datos previos; respuesta `200 OK` sin incidentes ni recursos | `DashboardPage.test.tsx` (promesa pendiente + `totalIncidentes: 0, totalRecursos: 0`), `DashboardCharts.test.tsx` (`[]`) y vivo `2026-12-20`..`2026-12-31` | Despliega `data-testid="dashboard-skeleton"` mientras carga, y `EmptyState` global o por panel con botón `Limpiar Filtros` ante `0` resultados | Verificado en `DashboardPage.test.tsx` (`4/4`), `DashboardCharts.test.tsx` (`5/5`) y API en vivo (`HTTP 200` con `totalIncidentes: 0`) | **APROBADO** | 14/12/2026 12:51 | — | feat(supervisor): implementar dashboard estadístico gerencial en /gestion/dashboard con gráficos SVG y filtros H51 (H45) |
| `CP-H45-WEB-10` | Control RBAC fail-closed por `dashboard:estadisticas:leer` en `/gestion/dashboard`, `AccesoDenegadoState`, `AppSidebar` y `GestionModulosGrid` (CA-1, CA-6) | Seguridad / RBAC | Vista / Layout | Crítica | Sesiones `SUPERVISOR` con y sin `dashboard:estadisticas:leer`, `ENCARGADO` y `CALL_CENTER` | `renderDashboard(['misiones:leer'])`, `AppSidebar.test.tsx` (`13/13`), `GestionComponents.test.tsx` (`9/9`) | Bloquea petición HTTP sin permiso, renderiza `AccesoDenegadoState` legible y expone módulo en `AppSidebar`/`GestionModulosGrid` solo a roles autorizados | Verificado en `DashboardPage.test.tsx`, `AppSidebar.test.tsx` (`13/13`), `GestionComponents.test.tsx` (`9/9`) y `AccesoDenegadoState.tsx` | **APROBADO** | 14/12/2026 12:51 | — | feat(supervisor): implementar dashboard estadístico gerencial en /gestion/dashboard con gráficos SVG y filtros H51 (H45) |
| `CP-H45-WEB-11` | Verificación en vivo de RBAC (`401`/`403`/`200`), migración `095` y rendimiento `< 500 ms` en `GET /api/dashboard/estadisticas` (CA-6) | Seguridad / Rendimiento | API en Vivo / BD | Crítica | `sgrai-api` en `http://localhost:3001` y PostgreSQL con migración `095` ejecutada | Sin token (`401`), `callcenter@valdivia.cl` (`403`), `supervisor@valdivia.cl` en `mes_actual`, `trimestre`+filtros+`busqueda=%25` y `anio` | `401` sin Bearer, `403` sin `dashboard:estadisticas:leer`, `200 OK` para Supervisor en `< 500 ms` y escape de `%` en ILIKE | Verificado en vivo: `401` (`12.3 ms`), `403` (`16.1 ms`), `200` `mes_actual` (`27.0 ms`), `trimestre+%` (`31.6 ms`), `anio` (`31.0 ms`); migración `095` (`3/3`) | **APROBADO** | 14/12/2026 12:51 | — | feat(reporteria): implementar endpoint GET /api/dashboard/estadisticas, migración 095 RBAC y OpenAPI (H45) |
| `CP-H45-WEB-12` | Paridad exacta de `src/types/api-generated.d.ts` frente a `GET /openapi.json` vivo y consumo tipado en `dashboardService` sin casts inseguros (CA-2, CA-6) | Contrato / Tipos | DAL / OpenAPI | Crítica | `sgrai-api` exponiendo `/openapi.json` y cliente `openapi-fetch` | `npx openapi-typescript http://localhost:3001/openapi.json`, `diff -u`, `dashboardService.test.ts` (`2/2`) | `0` líneas de diferencia entre contrato vivo y `api-generated.d.ts`, limpieza de espacios en query y mapeo `401`/`403`/`400` | Verificado en vivo: `DIFF_LINES: 0`, `dashboardService.test.ts` (`2/2`) y `api/openapi.json/__tests__/route.test.ts` (`1/1`) | **APROBADO** | 14/12/2026 12:51 | — | feat(supervisor): implementar dashboard estadístico gerencial en /gestion/dashboard con gráficos SVG y filtros H51 (H45) |
| `CP-H45-WEB-13` | Validación documental de Manual de Usuario (`H45`), especificación de reportería en `sgrai-api` e índices analíticos en `docs/database/README.md` | Documentación | Repositorio | Media | Revisión de archivos documentales en `web` y `../api` | `docs/manuals/H45-dashboard-estadistico-supervisor.md`, `../api/docs/api/reporteria-y-analitica.md`, `../api/docs/database/README.md` | Manual explica indicadores, pasos, errores y relación multi-repo con `0` emojis; docs API/BD registran endpoint, fórmulas e índices de migración `095` | Verificado: manual H45 (`52` líneas, `0` emojis), `reporteria-y-analitica.md` (`45` líneas) y sección 8 en `docs/database/README.md` conformes | **APROBADO** | 14/12/2026 12:51 | — | docs(manuals): agregar manual de usuario del dashboard estadístico del supervisor (H45) |
| `CP-H45-WEB-14` | Regresión global `sgrai-web`, suites backend `sgrai-api`, compilación `tsc`, `eslint`, `next build --webpack` y convergencia Git con `origin/develop` | Regresión / CI | Sistema | Crítica | Ejecución integral sobre `feature/h45-dashboard-estadistico-supervisor` | `npm test -- --run`, `npx tsc --noEmit`, `npm run lint`, `npx next build --webpack`, `git merge-tree --write-tree origin/develop HEAD` | `100%` de suites existentes en verde, `0` errores TS/ESLint, build de producción completo y `0` conflictos con `origin/develop` en `web` y `api` | Verificado: `201/201` (`1602/1602` tests), `6/6` API (`24/24`), `tsc` `0` errores (`web`/`api`), `eslint` `0/0`, `next build` `55/55` y `merge-tree` `0` conflictos | **APROBADO** | 14/12/2026 12:51 | — | chore(git): integrar origin/develop y fixes QA de H48/H51 en H45 |

---

## 4. Bloque TSV

```tsv
ID Caso	Título del Caso de Prueba	Tipo de Prueba	Nivel	Prioridad	Precondición	Datos de Prueba (Payload / Headers / Query)	Resultado Esperado	Resultado Obtenido	Estado	Fecha / Hora Ejecución	Fecha / Hora Re-Test	Solución / Commit
BUG-H45-WEB-01	Consolidación de tipologías duplicadas (tipo_incidente_id nulo) y serie "Otras" (> 5 tipologías) en IncidentesMensualesChart e IncidentesTipologiaChart (CA-2)	Funcional / Integridad	Componente / API	Alta	Datos reales en BD con incidentes con y sin tipo_incidente_id y meses con >= 6 tipologías	GET /api/dashboard/estadisticas?periodo=anio (2026-09 total 13, 2026-11 con 6 tipologías, 10 items en incidentesPorTipologia)	Sumar conteos por tipología sin duplicados ni claves React repetidas, incluir serie "Otras" cuando existan > 5 tipologías y consolidar el ranking global	ABIERTO: 2026-09 pierde 4 incidentes vía .find(), duplica key en desglose, 2026-11 omite la 6ª tipología sin "Otras", y el ranking duplica Inundación, Anegamiento y Caída de árbol	ABIERTO	14/12/2026 12:51	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H45-WEB-02	Limpieza de datos obsoletos ante error HTTP/rango inválido e indicador DashboardSkeleton en transición de hidratación cargandoAuth (CA-5)	Resiliencia / UX	Hook / Página	Alta	Dashboard cargado inicialmente con datos válidos que luego recibe fallo 500 o rango inválido, o monta con cargandoAuth: true -> false	Cambio de Mes actual a Trimestre con respuesta 500; cambio a rango inválido; transición cargandoAuth: true -> false	Limpiar métricas previas al fallar o invalidarse el rango para no mezclar datos con el error, y mostrar DashboardSkeleton hasta completar la primera consulta	ABIERTO: useDashboardEstadisticas conserva estadisticas previas tras error o habilitado=false, y parte con cargando=false al hidratar sesión	ABIERTO	14/12/2026 12:51	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H45-WEB-03	Validación de rango cuando solo se informa fechaDesde (sin fechaHasta) y manejo de preset "Personalizado" con FilterBar colapsada (CA-3)	Validación / UX	Página / Esquema	Alta	Usuario en /gestion/dashboard o consulta HTTP con fechaDesde única	?fechaDesde=2027-01-01; ?fechaDesde=2020-01-01; clic en "Personalizado" con sgrai_filtros_supervisor_dashboard = "true"	Rechazar o acotar rangos parciales invertidos o > 366 días tanto en cliente como en API, y expandir/activar controles al elegir "Personalizado"	ABIERTO: ?fechaDesde=2027-01-01 retorna HTTP 200 con fechaDesde > fechaHasta (2027-01-01 al 2026-12-14), 2020-01-01 evade 366d truncando meses, y "Personalizado" es no-op con barra colapsada	ABIERTO	14/12/2026 12:51	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H45-WEB-04	Título "Dashboard y Reportes" en AppHeader, permiso fallback en SimulatedSessionContext y coherencia RBAC de acceso (CA-1, CA-6)	Navegación / RBAC	Layout / Contexto	Media	Navegación hacia /gestion/dashboard, sesión fallback sin API y usuario con reportes:senapred:exportar sin dashboard:estadisticas:leer	pathname = '/gestion/dashboard', obtenerPermisosFallback('Supervisor Estratégico', false), navItems.ts vs page.tsx	Mostrar "Dashboard y Reportes" en AppHeader, incluir dashboard:estadisticas:leer en fallback y alinear permisos de menú/grilla con guarda de página	ABIERTO: AppHeader evalúa startsWith('/dashboard') y muestra "Portal de Gestión", SimulatedSessionContext omite el permiso, y navItems/GestionModulosGrid discrepan de page.tsx	ABIERTO	14/12/2026 12:51	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H45-WEB-05	Estilos style={{...}} estáticos, aria-label/cursor incorrectos en modo tipología, ticks Y sin duplicados y teclado en gráficos SVG/tabla (CA-2, CA-4)	Estándar UI / A11y	Componente / CSS	Media	Inspección de DashboardSkeleton, InventarioConsumoPanel, IncidentesMensualesChart y TiemposDelegacionChart	grep -rn "style={{", modo TIPOLOGIA, maxTotal = 1, navegación por Tab + Enter/Space	Cero estilos estáticos inline, aria-label y cursor diferenciados en TIPOLOGIA, eje Y sin 0/1/1, y cross-filtering operable por teclado	ABIERTO: 5 style={{...}} estáticos detectados, aria-label/cursor fijos en modo tipología, ticks [0,1,1] cuando maxTotal=1 y falta onKeyDown en SVG/filas	ABIERTO	14/12/2026 12:51	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H45-WEB-06	Eliminación de advertencias act(...) en DashboardPage.test.tsx y cobertura de errores 500/403, rango inválido, hidratación y cross-filtering	Calidad de Pruebas	Suite Vitest	Media	Ejecución de npx vitest run src/components/supervisor/dashboard/__tests__/DashboardPage.test.tsx	Caso sincroniza URLSearchParams... y revisión de cobertura sobre page.tsx y useDashboardEstadisticas.ts	0 warnings act(...) y pruebas automatizadas para reintento 500, 403, errorRangoFechas, hidratación y cross-filtering	ABIERTO: emite 7 warnings act(...) en DashboardPage.test.tsx y carece de casos para 500, 403, rango inválido, hidratación y cross-filtering en página	ABIERTO	14/12/2026 12:51	(Pendiente)	Pendiente (Rechazado en Code Review)
CP-H45-WEB-01	Provisión de ruta /gestion/dashboard envuelta en Suspense, modo solo lectura estricto y enlace "Ver misiones del período" con filtros transversales (CA-1)	Funcional / Seguridad	Página / Vista	Crítica	Sesión SUPERVISOR con permiso dashboard:estadisticas:leer	Ruta /gestion/dashboard, grep de POST/PATCH/PUT/DELETE, enlace construirHrefConFiltros('/gestion/supervisor/misiones')	Renderiza Breadcrumbs, PageTitleCard con Chip variant="solid-teal" size="md" Solo lectura, cero acciones de mutación y preserva filtros hacia Misiones	Verificado en page.tsx, DashboardPage.test.tsx, next build --webpack (55/55 rutas) y grep (OK: solo lectura)	APROBADO	14/12/2026 12:51	—	feat(supervisor): implementar dashboard estadístico gerencial en /gestion/dashboard con gráficos SVG y filtros H51 (H45)
CP-H45-WEB-02	Visualización de las 5 tarjetas KPI superiores con formateo legible y sin exposición de enums técnicos (BAJO_STOCK, America/Santiago) (CA-2)	Funcional / UI	Componente	Crítica	Datos DATOS_MOCK y DATOS_BASE recibidos por DashboardKpiGrid	totalIncidentes: 25, tasaResolucionPorcentaje: 88, consumoInventarioPorcentaje: 55, recursosBajoStockTotal: 1, tiempoPromedioRespuestaMin: 22, 185	Despliega las 5 tarjetas (Total Incidentes, Consumo Inventario, Alertas Bajo Stock, Tiempo Respuesta Prom., Tiempo Resolución Prom.) con barra de progreso y duraciones humanas (3 h 05 min)	Verificado en DashboardCharts.test.tsx (5/5), DashboardPage.test.tsx y types/dashboard.test.ts (4/4): 0 enums crudos visibles	APROBADO	14/12/2026 12:51	—	refactor(supervisor): mejorar UX adaptativa, tooltips, cross-filtering y eliminar enums visibles en dashboard (H45)
CP-H45-WEB-03	Panel de consumo de inventario, barra proporcional por estado, desglose por delegación y alertas de bajo stock (BAJO_STOCK) (CA-2)	Funcional / UI	Componente	Crítica	Inventario con recursos activos, consumos por delegación y alertas BAJO_STOCK ordenadas	Sacos de Arena (8 / 10, 84%), pestañas Alertas (1) y Por delegación (70% (70/100 u.))	Muestra totales inventario/uso/disponible, chip semántico de alerta, tabla de bajo stock sin exponer BAJO_STOCK crudo y cambio a vista territorial	Verificado en DashboardCharts.test.tsx: despliega Bajo Stock, 8 / 10, Norte y tab Por delegación con 70% (70/100 u.)	APROBADO	14/12/2026 12:51	—	refactor(supervisor): mejorar UX adaptativa, tooltips, cross-filtering y eliminar enums visibles en dashboard (H45)
CP-H45-WEB-04	Gráfico IncidentesMensualesChart en modo "Por estado" (multi-mes y vista adaptativa de 1 mes) con cross-filtering en leyenda (CA-2)	Funcional / UX	Componente	Alta	meses con 1 mes (Mes actual) y múltiples meses (Trimestre/Año)	meses = [Oct 2026], clic en botón leyenda Resuelto y clic en CTA Ver últimos 3 meses	Renderiza desglose lateral en 1 mes, invoca onCambiarATrimestre, dispara onSeleccionarEstado('RESUELTO') y alterna pestaña Por tipología	Verificado en DashboardCharts.test.tsx (permite alternar Por estado / Por tipología, usar vista de 1 mes y cross-filtering)	APROBADO	14/12/2026 12:51	—	refactor(supervisor): mejorar UX adaptativa, tooltips, cross-filtering y eliminar enums visibles en dashboard (H45)
CP-H45-WEB-05	Gráfico TiemposDelegacionChart comparativo de respuesta vs resolución por delegación y cross-filtering al seleccionar territorio (CA-2)	Funcional / UX	Componente	Alta	Arreglo tiemposPorDelegacion con delegaciones y métricas de tiempo	Delegación Municipal Norte, totalIncidentes: 15, respuesta: 18 min, resolución: 150 min, clic en fila/territorio Norte	Abrevia nombre a Norte, renderiza barras SVG respuesta (#1B6F7D) y resolución (#4FAE9B), tabla resumen e invoca onSeleccionarDelegacion('del-1')	Verificado en DashboardCharts.test.tsx y types/dashboard.test.ts (abreviarNombreDelegacion)	APROBADO	14/12/2026 12:51	—	refactor(supervisor): mejorar UX adaptativa, tooltips, cross-filtering y eliminar enums visibles en dashboard (H45)
CP-H45-WEB-06	Barra superior BarraFiltrosSupervisor, selector rápido de período (Mes actual, Trimestre, Año, Personalizado) y sincronización URLSearchParams (CA-3)	Funcional / Integración	Página / Hook	Crítica	Usuario en /gestion/dashboard con useFiltrosSupervisor({ vista: 'dashboard' })	Clic en Trimestre, parámetro URL fechaDesde/fechaHasta, clic en Limpiar Filtros, calcularRangoPresetDashboard y detectarPresetDesdeFechas	Actualiza URLSearchParams con fechas en zona America/Santiago, detecta preset desde URL y limpia filtros volviendo a /gestion/dashboard	Verificado en DashboardPage.test.tsx, dashboard.test.ts, BarraFiltrosSupervisor.test.tsx (3/3) y useFiltrosSupervisor.test.ts (6/6)	APROBADO	14/12/2026 12:51	—	feat(supervisor): implementar dashboard estadístico gerencial en /gestion/dashboard con gráficos SVG y filtros H51 (H45)
CP-H45-WEB-07	Validación de rango de fechas completo (fechaDesde > fechaHasta y > 366 días) en cliente y backend (400 Bad Request) (CA-3)	Validación / Límite	Utilidad / API	Alta	Pares fechaDesde y fechaHasta completos ingresados en UI o vía query string	fechaDesde=2026-12-10&fechaHasta=2026-12-01; 2025-01-01 a 2026-12-01; 2026-02-30	Cliente retorna error descriptivo y bloquea consulta; API retorna HTTP 400 con detalle de campo; parámetros vacíos se normalizan a HTTP 200	Verificado en useFiltrosSupervisor.test.ts, api/.../route.test.ts (7/7) y prueba en vivo (HTTP 400 en 19.4 ms)	APROBADO	14/12/2026 12:51	—	fix(geolocalizacion,reporteria): normalizar query params en posiciones y endurecer paridad H51 en dashboard/estadisticas (BUG-H51-WEB-08)
CP-H45-WEB-08	Responsividad, paleta institucional Valdivia (#1B6F7D, #4FAE9B, #2E7D32), lucide-react, 0 emojis y ausencia de next/font/google (CA-4)	Estándar UI / Estático	CSS / Código	Media	Escaneo de archivos HU-45 y hojas CSS Modules	DashboardEstadistico.module.css (@media 1200/960/640px), grep -rn "next/font/google" src, script Extended_Pictographic	Media queries adaptativas a 5/3/2/1 KPIs y 2/1 gráficos, border-radius: 0, 0 emojis y 0 imports de next/font/google	Verificado: TOTAL_EMOJIS: 0, OK: sin Google Fonts, border-radius: 0 exclusivo y eslint con 0 errores/warnings	APROBADO	14/12/2026 12:51	—	feat(supervisor): implementar dashboard estadístico gerencial en /gestion/dashboard con gráficos SVG y filtros H51 (H45)
CP-H45-WEB-09	Estados de carga (DashboardSkeleton) y estado vacío institucional (EmptyState) global y por gráfico cuando no existen datos (CA-5)	Funcional / UX	Página / Componente	Alta	Promesa pendiente en carga inicial sin datos previos; respuesta 200 OK sin incidentes ni recursos	DashboardPage.test.tsx (promesa pendiente + totalIncidentes: 0, totalRecursos: 0), DashboardCharts.test.tsx ([]) y vivo 2026-12-20..2026-12-31	Despliega data-testid="dashboard-skeleton" mientras carga, y EmptyState global o por panel con botón Limpiar Filtros ante 0 resultados	Verificado en DashboardPage.test.tsx (4/4), DashboardCharts.test.tsx (5/5) y API en vivo (HTTP 200 con totalIncidentes: 0)	APROBADO	14/12/2026 12:51	—	feat(supervisor): implementar dashboard estadístico gerencial en /gestion/dashboard con gráficos SVG y filtros H51 (H45)
CP-H45-WEB-10	Control RBAC fail-closed por dashboard:estadisticas:leer en /gestion/dashboard, AccesoDenegadoState, AppSidebar y GestionModulosGrid (CA-1, CA-6)	Seguridad / RBAC	Vista / Layout	Crítica	Sesiones SUPERVISOR con y sin dashboard:estadisticas:leer, ENCARGADO y CALL_CENTER	renderDashboard(['misiones:leer']), AppSidebar.test.tsx (13/13), GestionComponents.test.tsx (9/9)	Bloquea petición HTTP sin permiso, renderiza AccesoDenegadoState legible y expone módulo en AppSidebar/GestionModulosGrid solo a roles autorizados	Verificado en DashboardPage.test.tsx, AppSidebar.test.tsx (13/13), GestionComponents.test.tsx (9/9) y AccesoDenegadoState.tsx	APROBADO	14/12/2026 12:51	—	feat(supervisor): implementar dashboard estadístico gerencial en /gestion/dashboard con gráficos SVG y filtros H51 (H45)
CP-H45-WEB-11	Verificación en vivo de RBAC (401/403/200), migración 095 y rendimiento < 500 ms en GET /api/dashboard/estadisticas (CA-6)	Seguridad / Rendimiento	API en Vivo / BD	Crítica	sgrai-api en http://localhost:3001 y PostgreSQL con migración 095 ejecutada	Sin token (401), callcenter@valdivia.cl (403), supervisor@valdivia.cl en mes_actual, trimestre+filtros+busqueda=%25 y anio	401 sin Bearer, 403 sin dashboard:estadisticas:leer, 200 OK para Supervisor en < 500 ms y escape de % en ILIKE	Verificado en vivo: 401 (12.3 ms), 403 (16.1 ms), 200 mes_actual (27.0 ms), trimestre+% (31.6 ms), anio (31.0 ms); migración 095 (3/3)	APROBADO	14/12/2026 12:51	—	feat(reporteria): implementar endpoint GET /api/dashboard/estadisticas, migración 095 RBAC y OpenAPI (H45)
CP-H45-WEB-12	Paridad exacta de src/types/api-generated.d.ts frente a GET /openapi.json vivo y consumo tipado en dashboardService sin casts inseguros (CA-2, CA-6)	Contrato / Tipos	DAL / OpenAPI	Crítica	sgrai-api exponiendo /openapi.json y cliente openapi-fetch	npx openapi-typescript http://localhost:3001/openapi.json, diff -u, dashboardService.test.ts (2/2)	0 líneas de diferencia entre contrato vivo y api-generated.d.ts, limpieza de espacios en query y mapeo 401/403/400	Verificado en vivo: DIFF_LINES: 0, dashboardService.test.ts (2/2) y api/openapi.json/__tests__/route.test.ts (1/1)	APROBADO	14/12/2026 12:51	—	feat(supervisor): implementar dashboard estadístico gerencial en /gestion/dashboard con gráficos SVG y filtros H51 (H45)
CP-H45-WEB-13	Validación documental de Manual de Usuario (H45), especificación de reportería en sgrai-api e índices analíticos en docs/database/README.md	Documentación	Repositorio	Media	Revisión de archivos documentales en web y ../api	docs/manuals/H45-dashboard-estadistico-supervisor.md, ../api/docs/api/reporteria-y-analitica.md, ../api/docs/database/README.md	Manual explica indicadores, pasos, errores y relación multi-repo con 0 emojis; docs API/BD registran endpoint, fórmulas e índices de migración 095	Verificado: manual H45 (52 líneas, 0 emojis), reporteria-y-analitica.md (45 líneas) y sección 8 en docs/database/README.md conformes	APROBADO	14/12/2026 12:51	—	docs(manuals): agregar manual de usuario del dashboard estadístico del supervisor (H45)
CP-H45-WEB-14	Regresión global sgrai-web, suites backend sgrai-api, compilación tsc, eslint, next build --webpack y convergencia Git con origin/develop	Regresión / CI	Sistema	Crítica	Ejecución integral sobre feature/h45-dashboard-estadistico-supervisor	npm test -- --run, npx tsc --noEmit, npm run lint, npx next build --webpack, git merge-tree --write-tree origin/develop HEAD	100% de suites existentes en verde, 0 errores TS/ESLint, build de producción completo y 0 conflictos con origin/develop en web y api	Verificado: 201/201 (1602/1602 tests), 6/6 API (24/24), tsc 0 errores (web/api), eslint 0/0, next build 55/55 y merge-tree 0 conflictos	APROBADO	14/12/2026 12:51	—	chore(git): integrar origin/develop y fixes QA de H48/H51 en H45
```

---

## 5. Guía de Ejecución Paso a Paso (Comandos y Evidencias Replicables)

### 5.1. Ejecución de Suites Automatizadas en `sgrai-web` y `sgrai-api` (Vitest)

#### Comando 1: Suites focalizadas del módulo Dashboard, filtros H51, barra lateral y grilla
```bash
npx vitest run \
  src/components/supervisor/dashboard/__tests__/DashboardPage.test.tsx \
  src/components/supervisor/dashboard/__tests__/DashboardCharts.test.tsx \
  src/services/__tests__/dashboardService.test.ts \
  src/types/__tests__/dashboard.test.ts \
  src/components/gestion/__tests__/GestionComponents.test.tsx \
  src/components/layout/__tests__/AppSidebar.test.tsx \
  src/components/supervisor/__tests__/BarraFiltrosSupervisor.test.tsx \
  src/hooks/__tests__/useFiltrosSupervisor.test.ts
```

**Salida real observada (`14/12/2026 12:48`):**
```text
 ✓ src/services/__tests__/dashboardService.test.ts (2 tests) 5ms
 ✓ src/types/__tests__/dashboard.test.ts (4 tests) 4ms
 ✓ src/hooks/__tests__/useFiltrosSupervisor.test.ts (6 tests) 36ms
 ✓ src/components/supervisor/dashboard/__tests__/DashboardCharts.test.tsx (5 tests) 265ms
 ✓ src/components/supervisor/__tests__/BarraFiltrosSupervisor.test.tsx (3 tests) 320ms
 ✓ src/components/gestion/__tests__/GestionComponents.test.tsx (9 tests) 324ms
 ✓ src/components/layout/__tests__/AppSidebar.test.tsx (13 tests) 476ms
 ✓ src/components/supervisor/dashboard/__tests__/DashboardPage.test.tsx (4 tests) 532ms

 Test Files  8 passed (8)
      Tests  46 passed (46)
   Duration  2.10s

# Evidencia BUG-H45-WEB-06 (stderr de DashboardPage.test.tsx):
npx vitest run src/components/supervisor/dashboard/__tests__/DashboardPage.test.tsx 2>&1 | grep -c "not wrapped in act"
-> 7
```

#### Comando 2: Filtros Vitest por historia `H45` y regresión global (`sgrai-web` y `sgrai-api`)
```bash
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

**Salidas reales observadas (`14/12/2026 12:49` – `12:51`):**
```text
# Web: npx vitest run -t "H45"
 Test Files  6 passed | 195 skipped (201)
      Tests  17 passed | 1585 skipped (1602)
   Duration  30.21s

# Web: npm test -- --run
 Test Files  201 passed (201)
      Tests  1602 passed (1602)
   Duration  38.71s

# API: suites focalizadas HU-45
 ✓ src/modules/reporteria-y-analitica/__tests__/dashboard-estadisticas.service.test.ts (2 tests) 22ms
 ✓ src/modules/reporteria-y-analitica/__tests__/dashboard-estadisticas.utils.test.ts (10 tests) 22ms
 ✓ src/lib/db/migrations/__tests__/095_supervisor_permisos_estadisticas.test.ts (3 tests) 5ms
 ✓ src/modules/reporteria-y-analitica/__tests__/dashboard-estadisticas.repository.test.ts (1 test) 8ms
 ✓ src/app/api/dashboard/estadisticas/__tests__/route.test.ts (7 tests) 22ms
 ✓ src/app/openapi.json/__tests__/route.test.ts (1 test) 216ms
 Test Files  6 passed (6) | Tests  24 passed (24) | Duration  1.27s

# API: npm --prefix ../api test -- -t "H45"
 Test Files  4 passed | 190 skipped (194)
      Tests  22 passed | 1733 skipped (1755)
   Duration  10.48s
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
grep -rn "border-radius" src/components/supervisor/dashboard/
```

**Salidas reales observadas (`14/12/2026 12:49` – `12:51`):**
```text
npx tsc --noEmit                                     -> 0 errores (exit 0)
(cd ../api && npx tsc --noEmit)                      -> 0 errores (exit 0)
npm run lint                                         -> 0 errores, 0 warnings (exit 0)
npx next build --webpack                             -> Compiled 10.8s | TypeScript 36.5s | Static pages 55/55 incluyendo /gestion/dashboard (exit 0)
git merge-tree --write-tree origin/develop HEAD      -> 0ca93f1a03daaad10af119e6c7c8999d6aa619ac (0 conflictos)
git -C ../api merge-tree --write-tree origin/develop HEAD -> c3dde71dca67969435d6d7590580910eb998113c (0 conflictos)
grep -rn "next/font/google" src                      -> OK: sin Google Fonts
grep -rn "style={{" ...                              -> 18 líneas detectadas (5 estáticos en DashboardSkeleton.tsx:12 e InventarioConsumoPanel.tsx:107,154,156,163 — BUG-H45-WEB-05)
grep -rn "border-radius" ...                         -> solo border-radius: 0 (líneas 231 y 323)
TOTAL_EMOJIS (13 archivos HU-45): 0
```

---

### 5.3. Verificación OpenAPI y Comandos `cURL` Reproducibles contra `sgrai-api` en Vivo (`http://localhost:3001`)

#### Paso 1: Paridad OpenAPI en vivo
```bash
curl -sS http://localhost:3001/openapi.json -o /tmp/h45-openapi-live.json
npx openapi-typescript /tmp/h45-openapi-live.json -o /tmp/h45-api-generated.d.ts
diff -u src/types/api-generated.d.ts /tmp/h45-api-generated.d.ts | wc -l
```

**Salida real observada:**
```text
DIFF_LINES: 0
```

#### Paso 2: Pruebas HTTP en vivo (RBAC, filtros, rendimiento `< 500 ms` y reproducción de `BUG-H45-WEB-01` y `BUG-H45-WEB-03`)
```bash
# 1. Autenticación Supervisor y Call Center
LOGIN_SUP=$(curl -sS -X POST "http://localhost:3001/api/seguridad/login" \
  -H "Content-Type: application/json" \
  -d '{"identificador":"supervisor@valdivia.cl","password":"Valdivia2026!"}')
TOKEN_SUP=$(node -e "const d=JSON.parse(process.argv[1]); console.log(d.token||d.data?.token||'');" "$LOGIN_SUP")

LOGIN_CC=$(curl -sS -X POST "http://localhost:3001/api/seguridad/login" \
  -H "Content-Type: application/json" \
  -d '{"identificador":"callcenter@valdivia.cl","password":"Valdivia2026!"}')
TOKEN_CC=$(node -e "const d=JSON.parse(process.argv[1]); console.log(d.token||d.data?.token||'');" "$LOGIN_CC")

# 2. Control sin token (401 esperado) y sin permiso dashboard:estadisticas:leer (403 esperado)
curl -sS -w "\nHTTP_CODE:%{http_code} TIME:%{time_total}s\n" \
  "http://localhost:3001/api/dashboard/estadisticas"

curl -sS -w "\nHTTP_CODE:%{http_code} TIME:%{time_total}s\n" \
  -H "Authorization: Bearer $TOKEN_CC" \
  "http://localhost:3001/api/dashboard/estadisticas"

# 3. Consulta por defecto (mes_actual) y filtros combinados H51 con comodín '%' escapado
curl -sS -w "\nHTTP_CODE:%{http_code} TIME:%{time_total}s\n" \
  -H "Authorization: Bearer $TOKEN_SUP" \
  "http://localhost:3001/api/dashboard/estadisticas"

curl -sS -w "\nHTTP_CODE:%{http_code} TIME:%{time_total}s\n" \
  -H "Authorization: Bearer $TOKEN_SUP" \
  "http://localhost:3001/api/dashboard/estadisticas?periodo=trimestre&delegacionId=30000000-0000-4000-8000-000000000001&estado=RESUELTO&busqueda=%25"

# 4. Rango sin incidentes (EmptyState de gráficos) y rango invertido completo (400 esperado)
curl -sS -w "\nHTTP_CODE:%{http_code} TIME:%{time_total}s\n" \
  -H "Authorization: Bearer $TOKEN_SUP" \
  "http://localhost:3001/api/dashboard/estadisticas?fechaDesde=2026-12-20&fechaHasta=2026-12-31"

curl -sS -w "\nHTTP_CODE:%{http_code} TIME:%{time_total}s\n" \
  -H "Authorization: Bearer $TOKEN_SUP" \
  "http://localhost:3001/api/dashboard/estadisticas?fechaDesde=2026-12-10&fechaHasta=2026-12-01"

# 5. Reproducción BUG-H45-WEB-03 (fechaDesde parcial futura sin fechaHasta)
curl -sS -w "\nHTTP_CODE:%{http_code} TIME:%{time_total}s\n" \
  -H "Authorization: Bearer $TOKEN_SUP" \
  "http://localhost:3001/api/dashboard/estadisticas?fechaDesde=2027-01-01"

# 6. Reproducción BUG-H45-WEB-01 (periodo=anio: tipologías desdobladas en 2026-09 y 6 tipologías en 2026-11)
curl -sS -w "\nHTTP_CODE:%{http_code} TIME:%{time_total}s\n" \
  -H "Authorization: Bearer $TOKEN_SUP" \
  "http://localhost:3001/api/dashboard/estadisticas?periodo=anio"
```

**Respuestas reales observadas (`14/12/2026`):**
```text
# 2a. Sin token
{"message":"Se requiere cabecera de autenticación Authorization: Bearer <token>."}
HTTP_CODE:401 TIME:0.012333s

# 2b. Call Center (sin permiso)
{"message":"No cuenta con el permiso requerido: dashboard:estadisticas:leer"}
HTTP_CODE:403 TIME:0.016057s

# 3a. Supervisor por defecto (mes_actual)
HTTP_CODE:200 TIME:0.027032s
{"filtrosAplicados":{"periodo":"mes_actual","fechaDesde":"2026-12-01","fechaHasta":"2026-12-14","zonaHoraria":"America/Santiago","delegacionId":null,"estado":null,"eventoAtpId":null,"busqueda":null},"kpis":{"totalIncidentes":23,"incidentesActivos":16,"incidentesResueltos":5,"incidentesNoAbordables":2,"tasaResolucionPorcentaje":21.7,"misionesTotales":16,"misionesCompletadas":7,"tiempoPromedioRespuestaMin":37.8,"tiempoPromedioResolucionMin":376.8,"consumoInventarioPorcentaje":10.5,"recursosBajoStockTotal":5},"totalRecursos":51,"alertasBajoStock":5}

# 3b. Supervisor trimestre + filtros + busqueda=%25
HTTP_CODE:200 TIME:0.031630s
{"filtrosAplicados":{"periodo":"trimestre","fechaDesde":"2026-10-01","fechaHasta":"2026-12-14","zonaHoraria":"America/Santiago","delegacionId":"30000000-0000-4000-8000-000000000001","estado":"RESUELTO","eventoAtpId":null,"busqueda":"%"},"kpis":{"totalIncidentes":0,"incidentesActivos":0,"incidentesResueltos":0,"incidentesNoAbordables":0,"tasaResolucionPorcentaje":0,"misionesTotales":0,"misionesCompletadas":0,"tiempoPromedioRespuestaMin":null,"tiempoPromedioResolucionMin":null,"consumoInventarioPorcentaje":0,"recursosBajoStockTotal":0},"tiemposPorDelegacion":[]}

# 4a. Rango futuro sin incidentes
HTTP_CODE:200 TIME:0.025271s
{"kpis":{"totalIncidentes":0,"incidentesActivos":0,"incidentesResueltos":0,"incidentesNoAbordables":0,"tasaResolucionPorcentaje":0,"misionesTotales":0,"misionesCompletadas":0,"tiempoPromedioRespuestaMin":null,"tiempoPromedioResolucionMin":null,"consumoInventarioPorcentaje":10.5,"recursosBajoStockTotal":5},"incidentesMensuales":1,"incidentesPorTipologia":0,"tiemposPorDelegacion":0,"totalRecursos":51}

# 4b. Rango invertido completo
{"message":"Parámetros de consulta inválidos.","errors":[{"campo":"fechaDesde","mensaje":"fechaDesde no puede ser posterior a fechaHasta."}]}
HTTP_CODE:400 TIME:0.019419s

# 5. Evidencia BUG-H45-WEB-03 (solo fechaDesde=2027-01-01)
HTTP_CODE:200 TIME:0.047422s
{"filtrosAplicados":{"periodo":"personalizado","fechaDesde":"2027-01-01","fechaHasta":"2026-12-14","zonaHoraria":"America/Santiago","delegacionId":null,"estado":null,"eventoAtpId":null,"busqueda":null}}

# 6. Evidencia BUG-H45-WEB-01 (periodo=anio)
HTTP_CODE:200 TIME:0.031047s
{"sep2026":{"mes":"2026-09","etiqueta":"Sep 2026","total":13,"porEstado":{"REPORTADO":9,"VERIFICANDO":4,"EN_ATENCION":0,"RESUELTO":0,"NO_ABORDABLE":0},"porTipologia":[{"tipologia":"Anegamiento","cantidad":5},{"tipologia":"Inundación","cantidad":3},{"tipologia":"Inundación","cantidad":3},{"tipologia":"Anegamiento","cantidad":1},{"tipologia":"Caída de árbol","cantidad":1}]},"nov2026":{"mes":"2026-11","etiqueta":"Nov 2026","total":8,"porEstado":{"REPORTADO":2,"VERIFICANDO":3,"EN_ATENCION":1,"RESUELTO":1,"NO_ABORDABLE":1},"porTipologia":[{"tipologia":"Inundación","cantidad":2},{"tipologia":"Anegamiento de calzada","cantidad":2},{"tipologia":"Deslizamiento de tierra","cantidad":1},{"tipologia":"Caída de árbol","cantidad":1},{"tipologia":"Otro","cantidad":1},{"tipologia":"Corte de energía","cantidad":1}]},"tipologiasCount":10}
```

---

## 6. Matriz de Trazabilidad de Criterios de Aceptación (HU-45)

| Criterio de Aceptación (CA) | Casos / Defectos Asociados | Estado Actual | Verificación Técnica |
|---|---|:---:|---|
| **CA-1:** Vista de dashboard gerencial en `/gestion/dashboard` accesible para el rol Supervisor. | `CP-H45-WEB-01`, `CP-H45-WEB-10`, `BUG-H45-WEB-04` | **Observado** | Ruta `/gestion/dashboard` operativa y compilada (`55/55`), pero `AppHeader.tsx` muestra `"Portal de Gestión"` en lugar de `"Dashboard y Reportes"`, `SimulatedSessionContext` omite el permiso en fallback y `navItems`/`GestionModulosGrid` admiten `reportes:senapred:exportar` sin correspondencia en `page.tsx`. |
| **CA-2:** Tarjetas KPI y gráficos desde Kysely: (1) consumo de inventario y alertas `BAJO_STOCK`, (2) incidentes mensuales por tipología y estado, y (3) tiempos promedio de respuesta y resolución por delegación municipal. | `CP-H45-WEB-02`, `CP-H45-WEB-03`, `CP-H45-WEB-04`, `CP-H45-WEB-05`, `CP-H45-WEB-12`, `BUG-H45-WEB-01` | **Observado** | KPIs, inventario/`BAJO_STOCK`, gráfico mensual `"Por estado"` y tiempos por delegación funcionan y cumplen `< 500 ms` (`27–32 ms`); sin embargo, `"Por tipología"` e `IncidentesTipologiaChart` desdoblan y omiten incidentes con `tipo_incidente_id = null` y no agrupan > 5 tipologías en `"Otras"`. |
| **CA-3:** Barra de filtros superior para segmentar por rango de fechas (mes actual, trimestre, año o personalizado) y delegación territorial. | `CP-H45-WEB-06`, `CP-H45-WEB-07`, `BUG-H45-WEB-03` | **Observado** | Presets `Mes actual`, `Trimestre`, `Año` y validación con par completo funcionan; al ingresar solo `fechaDesde` (sin `fechaHasta`) se evade la validación invertida y el límite de `366` días, y pulsar `"Personalizado"` no opera si la barra está colapsada. |
| **CA-4:** Gráficos responsivos con paleta institucional de Valdivia, CSS Modules y sin emojis. | `CP-H45-WEB-08`, `BUG-H45-WEB-05` | **Observado** | Paleta institucional, `border-radius: 0`, `0` emojis y `0` `next/font/google` verificados; quedan `5` atributos `style={{...}}` estáticos inline, `aria-label`/cursor erróneo en modo tipología, ticks Y `[0,1,1]` cuando `maxTotal=1` y controles SVG/tabla sin soporte `onKeyDown`. |
| **CA-5:** Manejo de estados de carga (`Skeleton`) y estados vacíos con `EmptyState` cuando no haya datos para el rango seleccionado. | `CP-H45-WEB-09`, `BUG-H45-WEB-02` | **Observado** | `DashboardSkeleton` y `EmptyState` operan en carga inicial limpia y rango vacío; tras error HTTP/rango inválido `useDashboardEstadisticas` conserva métricas obsoletas en pantalla y al hidratar `cargandoAuth` omite el `Skeleton` en el primer frame. |
| **CA-6:** Endpoint `GET /api/dashboard/estadisticas` protegido con permiso RBAC `dashboard:estadisticas:leer` asignado formalmente al rol `SUPERVISOR`. | `CP-H45-WEB-10`, `CP-H45-WEB-11`, `CP-H45-WEB-12`, `CP-H45-WEB-14` | **Cumple** | Migración `095_supervisor_permisos_estadisticas.ts` idempotente, `401` sin token (`12.3 ms`), `403` sin permiso (`16.1 ms`), `200 OK` para `SUPERVISOR` (`27.0 ms`), `0` diffs OpenAPI y guarda fail-closed en `/gestion/dashboard`. |
