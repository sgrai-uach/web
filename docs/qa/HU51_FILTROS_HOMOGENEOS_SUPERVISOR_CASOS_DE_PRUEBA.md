# Informe y Matriz de Casos de Prueba (QA): HU-51 — Filtros Homogéneos en Vistas del Supervisor

> **Documento Oficial de Aseguramiento de Calidad (QA) — Frontend Web**  
> **Proyecto:** Sistema de Gestión de Recursos para Atención de Incidentes (SGRAI) — Dirección de Gestión de Riesgos de Desastres, Municipalidad de Valdivia.  
> **Módulo:** Supervisión Estratégica (`sgrai-web` — `/gestion/dashboard`, `/gestion/supervisor/incidentes`, `/gestion/supervisor/misiones` y `/gestion/supervisor/mapa`).  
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
> * `chore(git): integrar origin/feature/h48-listado-misiones-supervisor (H47, H44, H23) en H51`  
> * `chore(git): sincronizar ultimos commits de origin/develop en H51`  
> * `chore(git): integrar origin/feature/h45-dashboard-estadistico-supervisor en H51 (BUG-H51-WEB-01)`  
> * `chore(types): regenerar api-generated.d.ts contra OpenAPI consolidado (BUG-H51-WEB-07)`  
> * `fix(supervisor): integrar BarraFiltrosSupervisor en Incidentes y corregir Mapa Integral (BUG-H51-WEB-01, BUG-H51-WEB-08)`  
> * `test(h51): actualizar docs 4/4 vistas y pruebas de regresion para BUG-H51-WEB-01 y BUG-H51-WEB-08`  
>  
> **Contraparte Backend Evaluada (`sgrai-api` — `feature/h51-filtros-homogeneos-supervisor`):**  
> * `feat(supervision): estandarizar filtros homogéneos H51 en incidentes, misiones e índices 094`  
> * `docs(api): documentar estándar de filtros homogéneos de supervisión (H51)`  
> * `chore(git): integrar origin/feature/h48-listado-misiones-supervisor y resolver conflictos`  
> * `fix(incidentes,misiones,seguridad): resolver observaciones QA H51 en RBAC, zona horaria, query params, busqueda e indices`  
> * `test(h51): agregar pruebas de regresion para BUG-H51-API-01 a BUG-H51-API-06`  
> * `chore(git): integrar origin/develop (H49) en rama H51`  
> * `feat(geolocalizacion,incidentes): habilitar filtros homogeneos H51 y normalizacion de query params en GET /api/incidentes/mapa`  
> * `chore(git): integrar origin/feature/h48-listado-misiones-supervisor y origin/develop (H47, H62, H44, H23) en H51`  
> * `chore(git): integrar origin/feature/h45-dashboard-estadistico-supervisor en H51 (BUG-H51-WEB-01)`  
> * `fix(geolocalizacion,reporteria): normalizar query params en posiciones y endurecer paridad H51 en dashboard/estadisticas (BUG-H51-WEB-08)`  
>  
> **Fecha de Auditoría Inicial QA:** 07 de Diciembre de 2026 23:45.  
> **Fecha de Re-Test Ronda 1:** 08 de Diciembre de 2026 23:59.  
> **Fecha de Re-Test Ronda 2:** 09 de Diciembre de 2026 20:20.  
> **Fecha de Re-Test Ronda 3 (Cierre):** 13 de Diciembre de 2026 19:28.  
> **Estado de Certificación:** 🟢 **APROBADO EN RE-TEST QA (RONDA 3) — 8/8 DEFECTOS CORREGIDOS (`BUG-H51-WEB-01` a `BUG-H51-WEB-08`) · 23/23 ÍTEMS CONFORMES (100%)**.

---

## 1. Resumen Ejecutivo de Auditoría Técnica y Re-Test de Cierre (Ronda 3)

La presente auditoría de aseguramiento de calidad certifica el cierre integral de la historia de usuario **HU-51** tras el cuarto ciclo de verificación (auditoría inicial y tres rondas de Re-Test) sobre la rama `feature/h51-filtros-homogeneos-supervisor` en `sgrai-web` y su contraparte en `sgrai-api`.

En esta iteración se validaron las correcciones aplicadas sobre los tres defectos que permanecían abiertos en Ronda 2 (`BUG-H51-WEB-01`, `BUG-H51-WEB-07` y `BUG-H51-WEB-08`), junto con la no regresión de los cinco fixes previamente cerrados (`BUG-H51-WEB-02` a `BUG-H51-WEB-06`):

1. **Cierre de `BUG-H51-WEB-01` (`CORREGIDO` — Cobertura `4/4` vistas del módulo Supervisión CA-1):**
   - Quedaron integradas en esta rama las **4 vistas exigidas por el CA-1**: `/gestion/dashboard` (`DashboardEstadisticoContenido` envuelto en `<Suspense>`, integrado con `useFiltrosSupervisor` y `BarraFiltrosSupervisor` más selector de período rápido y `EmptyState`), `/gestion/supervisor/incidentes` (`SupervisorIncidentesPage` con `<Suspense>`, `IncidentesSupervisorView` conectado a `BarraFiltrosSupervisor`, `useFiltrosSupervisor` y `useIncidentesSupervisor` en modo controlado con `eventoAtpId`, `prioridad` y `tipoAfectacion`), `/gestion/supervisor/misiones` y `/gestion/supervisor/mapa`.
   - `navItems.ts` (líneas 83–115) y `GestionModulosGrid.tsx` (líneas 175–220) exponen activamente los 4 módulos estratégicos (`Supervisión de Misiones`, `Incidentes Comunales`, `Mapa Integral` y `Dashboard y Reportes`) con navegación bidireccional desde `AppSidebar` preservando filtros transversales y omitiendo `estado`.
   - En `sgrai-api` quedaron habilitados todos los endpoints de respaldo (`GET /api/dashboard/estadisticas`, `GET /api/incidentes?vista=supervision`, `GET /api/misiones`, `GET /api/incidentes/mapa` y `GET /api/geolocalizacion/posiciones`), tras ejecutar las migraciones Kysely pendientes en la base de datos local (`044`, `062`, `089_evento_atp_lectura`, `089_reporte_terreno_detalle_apoyo`, `090`, `091`, `095_supervisor_permisos_estadisticas`, `097`, `098` y `099`).
2. **Cierre de `BUG-H51-WEB-07` (`CORREGIDO` — Paridad OpenAPI y convergencia limpia con `origin/develop`):**
   - `sgrai-api` integró `origin/develop` y `H45`, y en `sgrai-web` se regeneró `src/types/api-generated.d.ts`.
   - La comparación en vivo `diff -u src/types/api-generated.d.ts` frente a `http://localhost:3001/openapi.json` arrojó **`0` líneas de diferencia**.
   - La simulación `git merge-tree --write-tree origin/develop HEAD` finalizó con **exit code `0` (`0` conflictos)** tanto en `sgrai-web` como en `sgrai-api`.
3. **Cierre de `BUG-H51-WEB-08` (`CORREGIDO` — Concurrencia y UX en Mapa Integral + normalización en `/api/geolocalizacion/posiciones`):**
   - En `useMapaIntegralSupervisor.ts` (línea `590`), `ultimoFiltroSoloIncidentesRef.current = claveSoloIncidentesRef.current` se actualiza síncronamente antes de `queueMicrotask(...)`, evitando el doble disparo concurrente a `GET /api/incidentes/mapa` al cambiar simultáneamente `delegacionId` y filtros exclusivos (`useMapaIntegralSupervisor.test.ts` `6/6`).
   - En `MapaIntegralSupervisorClient.tsx` (líneas `174-188`), cuando `hayFiltrosActivos && incidentes.length === 0 && totalElementos > 0 && !erroresPorCapa.incidentes`, se despliega `<InlineNotice variant="info" title="Sin incidentes coincidentes con los filtros aplicados">` sin ocultar las demás capas activas (`MapaIntegralSupervisorClient.test.tsx` `6/6`), conservando `<EmptyState />` cuando todas las capas suman `0`.
   - En `../api/src/app/api/geolocalizacion/posiciones/route.ts` (línea `29`) y `../api/src/app/api/dashboard/estadisticas/route.ts` (línea `29`), se aplica `normalizarQueryParams(request.nextUrl.searchParams)`, verificado en vivo con `HTTP 200` ante parámetros vacíos.

| Métrica de Calidad | Inicial (`07/12`) | Re-Test R1 (`08/12`) | Re-Test R2 (`09/12`) | Re-Test R3 (`13/12 19:28`) | Evidencia Final Verificada |
|---|---:|---:|---:|---:|---|
| **Total de Ítems en Matriz** | **18** | **18** | **21** | **23** | 8 Defectos (`BUG-01`–`08`) + 15 Casos (`CP-01`–`15`) |
| **Ítems Aprobados / Corregidos** | **12 / 18** | **17 / 18** | **17 / 21** | **23 / 23** | `8 CORREGIDO` + `15 APROBADO` |
| **Ítems Abiertos / Fallidos** | **6** | **1** | **4** | **0** | Sin defectos abiertos ni casos fallidos |
| **Tasa de Aprobación (% Matriz)** | **66.7%** | **94.4%** | **81.0%** | **100.0%** | Certificación aprobada al 100% |
| **Suites Focalizadas (`sgrai-web`)** | **7/7 (45)** | **8/8 (65)** | **11/11 (80)** | **15/15 (111/111 tests)** | Ejecutadas en `4.39s` (`0` warnings `act(...)` en `BarraFiltrosSupervisor.test.tsx`) |
| **Filtro Vitest `-t "H51"`** | **6/181 (15)** | **7/181 (26)** | **10/191 (31)** | **12/201 archivos (37 tests)** | `37 passed \| 1565 skipped (1602)` en `28.72s` |
| **Filtro Vitest `-t "BUG-H51-WEB"`** | **-** | **6/181 (8)** | **9/191 (13)** | **11/201 archivos (18 tests)** | `18 passed \| 1584 skipped (1602)` en `25.75s` |
| **Regresión Global `sgrai-web`** | **181/181 (1405)** | **181/181 (1423)** | **191/191 (1480)** | **201/201 (1602/1602 tests)** | 100% aprobado en `36.82s` |
| **Suites Evaluadas `sgrai-api`** | **4/4 (41)** | **9/9 (73)** | **11/11 (85)** | **16/16 (130/130 tests)** | `13` suites contrato/ruta (`117/117` en `1.29s`) + `3` suites analíticas (`13/13` en `519ms`) |
| **Chequeo de Tipos (`tsc --noEmit`)** | **0 errores** | **0 errores** | **0 errores** | **0 errores (`web` y `api`)** | En `sgrai-api` tras regenerar `next typegen` (`exit code 0`) |
| **ESLint (`sgrai-web`)** | **0 errores** | **0 errores** | **0 errores** | **0 errores, 0 warnings** | Verificado tanto globalmente (`npm run lint`) como sobre 33 archivos H51 |
| **Build Producción (`next build`)** | **Exit 0 (`52/52`)** | **Exit 0 (`52/52`)** | **Exit 0 (`53/53`)** | **Exit 0 (`55/55`)** | Compilación `14.8s`, TS `9.7s`, `55/55` rutas estáticas en `1277ms` (`4/4` vistas Supervisor) |
| **Paridad OpenAPI (`api-generated.d.ts`)** | **0 diffs** | **0 diffs** | 🔴 **275 diffs** | 🟢 **0 líneas de diferencia** | Verificado contra `http://localhost:3001/openapi.json` vivo |
| **Simulación Merge (`origin/develop`)** | **0 conflictos** | **0 conflictos** | 🟡 **API: 4 conf.** | 🟢 **Web: 0 \| API: 0 conflictos** | `git merge-tree --write-tree origin/develop HEAD` en verde en ambos repositorios |

---

## 2. Registro Técnico de Defectos Detectados

| ID Defecto | Título y Descripción Técnica del Defecto | Severidad | Archivo(s) Afectado(s) | Fecha Hallazgo | Estado | Fecha Re-Test | Solución / Commit |
|---|---|:---:|---|:---:|:---:|:---:|---|
| `BUG-H51-WEB-01` | **Cobertura parcial de vistas del módulo Supervisión (CA-1).** Inicialmente solo existía Misiones, y en R2 solo existían Misiones y Mapa Integral. **Verificación Re-Test R3:** Se integraron `Dashboard` (`/gestion/dashboard`) e `Incidentes` (`/gestion/supervisor/incidentes`), completando `4/4` vistas con `BarraFiltrosSupervisor` y `useFiltrosSupervisor`, enlaces activos en `navItems.ts` y `GestionModulosGrid.tsx`, y respaldo en vivo en `/api/dashboard/estadisticas`, `/api/incidentes?vista=supervision`, `/api/misiones` y `/api/incidentes/mapa` (`200 OK`). | Crítica | `src/app/(gestion)/gestion/dashboard/page.tsx`, `src/app/(gestion)/gestion/supervisor/incidentes/page.tsx`, `src/components/supervisor/incidentes/IncidentesSupervisorView.tsx`, `src/hooks/useIncidentesSupervisor.ts`, `src/components/layout/navItems.ts`, `src/components/gestion/GestionModulosGrid.tsx` | 07/12/2026 23:45 | `CORREGIDO` | 13/12/2026 19:28 | fix(supervisor): integrar BarraFiltrosSupervisor en Incidentes y corregir Mapa Integral (BUG-H51-WEB-01, BUG-H51-WEB-08) |
| `BUG-H51-WEB-02` | **Anulación efectiva del *debounce* de búsqueda en `SupervisorMisionesPage` y `useMisiones` al invocar `cambiarPagina(1)` por pulsación.** **Verificación Re-Test R3:** `manejarCambioFiltro` delega solo a `actualizarFiltro`, `useMisiones.cambiarPagina` cortocircuita en igualdad y `SupervisorMisionesPage.test.tsx` (`11/11`) confirma `0` peticiones anticipadas antes de `300 ms`. | Alta | `src/app/(gestion)/gestion/supervisor/misiones/page.tsx`, `src/hooks/useMisiones.ts`, `src/components/supervisor/BarraFiltrosSupervisor.tsx` | 07/12/2026 23:45 | `CORREGIDO` | 13/12/2026 19:28 | fix(supervisor,incidentes): resolver observaciones QA H51 en debounce, paginacion URL, incidentesService y barra de filtros |
| `BUG-H51-WEB-03` | **Desincronización de paginación (`page`/`limit`) respecto a `URLSearchParams` y falso `EmptyState`.** **Verificación Re-Test R3:** `SupervisorMisionesPage` e `IncidentesSupervisorView` sincronizan `page`/`limit` con `URLSearchParams` y `useMisiones` reinicia `page=1` ante cambios externos sin `?page=`. | Alta | `src/app/(gestion)/gestion/supervisor/misiones/page.tsx`, `src/hooks/useMisiones.ts` | 07/12/2026 23:45 | `CORREGIDO` | 13/12/2026 19:28 | fix(supervisor,incidentes): resolver observaciones QA H51 en debounce, paginacion URL, incidentesService y barra de filtros |
| `BUG-H51-WEB-04` | **`incidentesService.listar()` enviaba cadenas vacías (`""`), conservaba `as unknown as`, omitía detalles `400` y restringía el mensaje `403`.** **Verificación Re-Test R3:** Eliminados `as unknown as` y parámetros vacíos, verificada respuesta `200 OK` en vivo en `GET /api/incidentes?vista=supervision&delegacionId=&...`. | Alta | `src/services/incidentesService.ts` | 07/12/2026 23:45 | `CORREGIDO` | 13/12/2026 19:28 | fix(supervisor,incidentes): resolver observaciones QA H51 en debounce, paginacion URL, incidentesService y barra de filtros |
| `BUG-H51-WEB-05` | **Inconsistencias de contador con `mostrarEstado={false}`, UUID crudo en Evento ATP, falta de `maxLength={120}`, borrador en `useFiltrosSupervisor` y `AppSidebar`.** **Verificación Re-Test R3:** `BarraFiltrosSupervisor.test.tsx` (`3/3`), `useFiltrosSupervisor.test.ts` (`6/6`) y `AppSidebar.test.tsx` (`13/13`) aprueban sin regresiones. | Media | `src/components/supervisor/BarraFiltrosSupervisor.tsx`, `src/components/common/filters/FilterSearchInput.tsx`, `src/hooks/useFiltrosSupervisor.ts`, `src/components/layout/AppSidebar.tsx`, `src/types/supervisorFiltros.ts` | 07/12/2026 23:45 | `CORREGIDO` | 13/12/2026 19:28 | fix(supervisor,incidentes): resolver observaciones QA H51 en debounce, paginacion URL, incidentesService y barra de filtros |
| `BUG-H51-WEB-06` | **Advertencia `act(...)` en `BarraFiltrosSupervisor.test.tsx` y brechas de cobertura de pruebas.** **Verificación Re-Test R3:** `BarraFiltrosSupervisor.test.tsx` ejecuta con `0` warnings `act(...)`; `15/15` suites focalizadas (`111/111` tests) aprobadas. *(Nota informativa: las advertencias `act(...)` en `DashboardPage.test.tsx` y `AdminEmpleadosPage.test.tsx` son preexistentes fuera de los archivos H51).* | Baja | `src/components/supervisor/__tests__/BarraFiltrosSupervisor.test.tsx`, `src/components/supervisor/misiones/__tests__/SupervisorMisionesPage.test.tsx` | 07/12/2026 23:45 | `CORREGIDO` | 13/12/2026 19:28 | test(h51): eliminar warning act y agregar pruebas de regresion para BUG-H51-WEB-02 a BUG-H51-WEB-06 |
| `BUG-H51-WEB-07` | **Desincronización OpenAPI (`275` líneas de diff) entre `sgrai-web` y `sgrai-api` más `4` conflictos en `sgrai-api` contra `origin/develop`.** **Verificación Re-Test R3:** Tras consolidar `origin/develop` y `H45` en `sgrai-api` y regenerar `src/types/api-generated.d.ts`, `diff -u` contra `http://localhost:3001/openapi.json` es `0` líneas y `git merge-tree` contra `origin/develop` arroja `0` conflictos en ambos repositorios. | Alta | `src/types/api-generated.d.ts`, `../api/src/lib/openapi/index.ts`, `../api/src/modules/incidentes/` | 09/12/2026 20:20 | `CORREGIDO` | 13/12/2026 19:28 | chore(types): regenerar api-generated.d.ts contra OpenAPI consolidado (BUG-H51-WEB-07) |
| `BUG-H51-WEB-08` | **Doble petición en `useMapaIntegralSupervisor`, omisión de aviso vacío con otras capas activas en Mapa y falta de `normalizarQueryParams` en `/api/geolocalizacion/posiciones`.** **Verificación Re-Test R3:** (1) `ultimoFiltroSoloIncidentesRef` se sincroniza antes de `queueMicrotask` (`useMapaIntegralSupervisor.test.ts` `6/6` confirma 1 sola llamada al limpiar `delegacionId` + filtros); (2) `MapaIntegralSupervisorClient.tsx` muestra `<InlineNotice variant="info">` cuando `incidentes.length === 0 && totalElementos > 0` (`MapaIntegralSupervisorClient.test.tsx` `6/6`); (3) `GET /api/geolocalizacion/posiciones?incluirUltimaPersistida=true&delegacionId=` retorna `HTTP 200`. | Media | `src/hooks/useMapaIntegralSupervisor.ts`, `src/components/supervisor/MapaIntegralSupervisorClient.tsx`, `../api/src/app/api/geolocalizacion/posiciones/route.ts`, `../api/src/app/api/dashboard/estadisticas/route.ts` | 09/12/2026 20:20 | `CORREGIDO` | 13/12/2026 19:28 | fix(supervisor): integrar BarraFiltrosSupervisor en Incidentes y corregir Mapa Integral (BUG-H51-WEB-01, BUG-H51-WEB-08) |

---

## 3. Matriz Consolidada de Casos de Prueba (13 Columnas)

| ID Caso | Título del Caso de Prueba | Tipo de Prueba | Nivel | Prioridad | Precondición | Datos de Prueba (Payload / Headers / Query) | Resultado Esperado | Resultado Obtenido | Estado | Fecha / Hora Ejecución | Fecha / Hora Re-Test | Solución / Commit |
|---|---|---|---|---|---|---|---|---|:---:|:---:|:---:|---|
| `BUG-H51-WEB-01` | Integración de `useFiltrosSupervisor` y `BarraFiltrosSupervisor` en las 4 vistas del módulo Supervisión (`Dashboard`, `Incidentes`, `Misiones`, `Mapa`) y disponibilidad de sus rutas/endpoints (CA-1) | Integración / Cobertura | Sistema / Rutas | Crítica | Rama `feature/h51-filtros-homogeneos-supervisor` en `sgrai-web` y `sgrai-api` | Rutas `/gestion/dashboard`, `/gestion/supervisor/incidentes`, `/gestion/supervisor/misiones`, `/gestion/supervisor/mapa`; `GET /api/dashboard/estadisticas`, `GET /api/incidentes`, `GET /api/misiones`, `GET /api/incidentes/mapa` | Las 4 vistas existen en `src/app/`, habilitan enlaces activos en `AppSidebar` (`navItems.ts`), integran `BarraFiltrosSupervisor` + `useFiltrosSupervisor` y sus endpoints responden `200 OK` | Re-Test R3 aprobado: `4/4` rutas compiladas en `next build` (`55/55`), enlaces activos en `navItems.ts` y `GestionModulosGrid.tsx`, y los 4 endpoints retornan `200 OK` al Supervisor en vivo | **CORREGIDO** | 07/12/2026 23:45 | 13/12/2026 19:28 | fix(supervisor): integrar BarraFiltrosSupervisor en Incidentes y corregir Mapa Integral (BUG-H51-WEB-01, BUG-H51-WEB-08) |
| `BUG-H51-WEB-02` | Debounce de 300 ms en búsqueda libre sin disparos inmediatos hacia `GET /api/misiones` en `SupervisorMisionesPage` (CA-5) | Rendimiento / Reactividad | UI / Hook | Alta | Vista `/gestion/supervisor/misiones` renderizada con `useFiltrosSupervisor` y `useMisiones` | Pulsaciones sucesivas `P`, `i`, `c`, `a`, `r`, `t`, `e` en `Búsqueda libre` antes de 300 ms | `misionesService.listar` no se invoca por cada carácter; se ejecuta una sola consulta tras 300 ms con `busqueda='Picarte'` y `page=1` | Re-Test R3 conforme: `useMisiones.test.ts` (`5/5`) y `SupervisorMisionesPage.test.tsx` (`11/11`) verifican debounce `300 ms` sin disparos por tecla | **CORREGIDO** | 07/12/2026 23:45 | 13/12/2026 19:28 | fix(supervisor,incidentes): resolver observaciones QA H51 en debounce, paginacion URL, incidentesService y barra de filtros |
| `BUG-H51-WEB-03` | Sincronización de paginación (`page`/`limit`) y reinicio de página ante cambios externos de `URLSearchParams` en `SupervisorMisionesPage` (CA-3) | Funcional / Navegación | UI / Hook | Alta | Usuario avanza a página 2 (`page=2` en URL) y cambia filtros mediante historial o enlace externo sin `?page=` | Cambio de `?page=2` a `?estado=EN_CURSO` en `useSearchParams()` | `page` se reinicia a `1` al variar `claveFiltrosExternosSinPagina` y `page`/`limit` persisten en URL evitando falsos `EmptyState` | Re-Test R3 conforme: paginación sincronizada en URL y transición desde página `2` sin falso `EmptyState` | **CORREGIDO** | 07/12/2026 23:45 | 13/12/2026 19:28 | fix(supervisor,incidentes): resolver observaciones QA H51 en debounce, paginacion URL, incidentesService y barra de filtros |
| `BUG-H51-WEB-04` | Sanitización de query parameters vacíos (`""`), tipado OpenAPI sin cast forzado y manejo `400`/`403` en `incidentesService.listar()` | Contrato API / Integración | Service / DAL | Alta | Invocación de `incidentesService.listar()` con campos vacíos o en blanco y prueba viva con `?delegacionId=&fechaDesde=&busqueda=` | `{ delegacionId: '', fechaDesde: '   ', busqueda: '' }` y respuesta `400` / `403` | Omite parámetros vacíos o en blanco de la consulta, prescinde de `as unknown as`, expone detalle `400` y emite mensaje RBAC neutro en `403` | Re-Test R3 conforme: `incidentesService.test.ts` (`12/12`) y `GET /api/incidentes?vista=supervision&delegacionId=&...` (`HTTP 200`) verificados | **CORREGIDO** | 07/12/2026 23:45 | 13/12/2026 19:28 | fix(supervisor,incidentes): resolver observaciones QA H51 en debounce, paginacion URL, incidentesService y barra de filtros |
| `BUG-H51-WEB-05` | Consistencia de contador con `mostrarEstado={false}`, etiquetas legibles de Evento ATP, límite `120` chars en input, limpieza de borrador y clic en ruta activa de `AppSidebar` | Usabilidad / Estado / UI | Componente / Hook | Media | `BarraFiltrosSupervisor` con `mostrarEstado={false}` y `?estado=EN_CURSO`; ATP en carga/no hallado; input 120 chars; ruta activa en `AppSidebar` | `mostrarEstado={false}` + `estado='EN_CURSO'`; `eventoAtpId` sin catálogo; `maxLength`; cambio y retorno de URL en `busqueda`; clic en ruta activa | Ignora `estado` oculto en contador, muestra fallback legible en lugar de UUID crudo, aplica `maxLength={120}`, limpia borrador descartado y conserva `estado` en clic sobre ruta activa | Re-Test R3 conforme: `BarraFiltrosSupervisor.test.tsx` (`3/3`), `useFiltrosSupervisor.test.ts` (`6/6`) y `AppSidebar.test.tsx` (`13/13`) aprobados | **CORREGIDO** | 07/12/2026 23:45 | 13/12/2026 19:28 | fix(supervisor,incidentes): resolver observaciones QA H51 en debounce, paginacion URL, incidentesService y barra de filtros |
| `BUG-H51-WEB-06` | Eliminación de warning `act(...)` en `BarraFiltrosSupervisor.test.tsx` y cobertura de selectores, chips individuales, debounce y error de rango en página | Calidad de Pruebas | Suite Vitest | Baja | Ejecución de suites Vitest focalizadas en `BarraFiltrosSupervisor` y vistas Supervisor | `npx vitest run src/components/supervisor/__tests__/BarraFiltrosSupervisor.test.tsx` y `SupervisorMisionesPage.test.tsx` | `0` warnings `act(...)` en `BarraFiltrosSupervisor.test.tsx` y cobertura explícita en página para selectores, chips, debounce y rango inválido | Re-Test R3 conforme: `BarraFiltrosSupervisor.test.tsx` (`3/3`) ejecuta sin warnings `act(...)` y `15/15` suites focalizadas (`111/111` tests) aprueban | **CORREGIDO** | 07/12/2026 23:45 | 13/12/2026 19:28 | test(h51): eliminar warning act y agregar pruebas de regresion para BUG-H51-WEB-02 a BUG-H51-WEB-06 |
| `BUG-H51-WEB-07` | Paridad OpenAPI completa entre `src/types/api-generated.d.ts` y `sgrai-api` vivo más convergencia limpia de `sgrai-api` con `origin/develop` | Contrato / Git | Repositorio / OpenAPI | Alta | Ramas `feature/h51-filtros-homogeneos-supervisor` en `sgrai-web` y `sgrai-api` tras consolidar `origin/develop` y `H45` | `npx openapi-typescript http://localhost:3001/openapi.json` vs `src/types/api-generated.d.ts` y `git -C ../api merge-tree --write-tree origin/develop HEAD` | `0` diferencias OpenAPI y `0` conflictos de fusión frente a `origin/develop` en ambos repositorios | Re-Test R3 aprobado: `diff -u` arroja `0` líneas de diferencia contra `openapi.json` vivo y `git merge-tree` da `0` conflictos en `web` y `api` | **CORREGIDO** | 09/12/2026 20:20 | 13/12/2026 19:28 | chore(types): regenerar api-generated.d.ts contra OpenAPI consolidado (BUG-H51-WEB-07) |
| `BUG-H51-WEB-08` | Refresco sin duplicidad al cambiar `delegacionId` con filtros exclusivos, aviso de 0 incidentes en Mapa con otras capas activas y `normalizarQueryParams` en `/api/geolocalizacion/posiciones` | Concurrencia / UX / API | Hook / UI / Route | Media | Vista `/gestion/supervisor/mapa` cargada con otras capas activas; consulta a `/api/geolocalizacion/posiciones?delegacionId=` | Cambio simultáneo de `delegacionId` + filtros exclusivos; búsqueda con 0 incidentes y >0 puntos críticos/recursos; `GET /api/geolocalizacion/posiciones?incluirUltimaPersistida=true&delegacionId=` | Solo 1 consulta a `/api/incidentes/mapa` por cambio; aviso `InlineNotice` cuando solo incidentes arroja `0` con otras capas visibles; `HTTP 200` en `/api/geolocalizacion/posiciones?delegacionId=` | Re-Test R3 aprobado: `useMapaIntegralSupervisor.test.ts` (`6/6`), `MapaIntegralSupervisorClient.test.tsx` (`6/6`, verifica `Sin incidentes coincidentes con los filtros aplicados`) y vivo `/api/geolocalizacion/posiciones` `HTTP 200` (`total: 3`) | **CORREGIDO** | 09/12/2026 20:20 | 13/12/2026 19:28 | fix(supervisor): integrar BarraFiltrosSupervisor en Incidentes y corregir Mapa Integral (BUG-H51-WEB-01, BUG-H51-WEB-08) |
| `CP-H51-WEB-01` | Parseo y saneamiento defensivo de parámetros válidos y corruptos desde `URLSearchParams` en `parsearFiltrosSupervisorDesdeSearchParams` (CA-2, CA-3) | Pruebas Unitarias | Utilidad / Tipos | Crítica | Suite `useFiltrosSupervisor.test.ts` | `delegacionId=3000...0001&estado=en_curso&fechaDesde=2026-10-01&fechaHasta=2026-10-31&eventoAtpId=5000...0001&busqueda=%20Picarte%20`; luego valores corruptos (`no-uuid`, `2026-02-30`, `INVALIDO`) | Normaliza `estado` a mayúsculas, recorta `busqueda` y reemplaza valores corruptos o fechas inexistentes por cadena vacía sin lanzar excepciones | Re-Test R3 aprobado en `useFiltrosSupervisor.test.ts` (`6/6` tests aprobados) | **APROBADO** | 07/12/2026 23:45 | 13/12/2026 19:28 | feat(supervisor): implementar hook useFiltrosSupervisor y BarraFiltrosSupervisor con URLSearchParams (H51) |
| `CP-H51-WEB-02` | Serialización en `serializarFiltrosSupervisorASearchParams` preservando parámetros propios de vista y reiniciando `page` (CA-3) | Pruebas Unitarias | Utilidad / Tipos | Alta | Suite `useFiltrosSupervisor.test.ts` | Base `'tipoMision=PREVENCION&page=4&limit=20'` con `{ reiniciarPagina: true }` y filtros H51 parciales | Mantiene `tipoMision` y `limit`, elimina `page`, escribe criterios no vacíos y elimina claves vacías | Re-Test R3 aprobado en `useFiltrosSupervisor.test.ts` (`6/6` tests aprobados) | **APROBADO** | 07/12/2026 23:45 | 13/12/2026 19:28 | feat(supervisor): implementar hook useFiltrosSupervisor y BarraFiltrosSupervisor con URLSearchParams (H51) |
| `CP-H51-WEB-03` | Validación en cliente de rango de fechas (`fechaDesde <= fechaHasta` y máximo `366` días) y alerta accesible `role="alert"` en `BarraFiltrosSupervisor` (CA-2, CA-7) | Pruebas Unitarias / A11y | Utilidad / UI | Alta | Render de `BarraFiltrosSupervisor` con `fechaDesde > fechaHasta` o rango > 366 días | `('2026-10-01','2026-10-31')`, `('2026-11-10','2026-11-01')`, `('2025-01-01','2026-01-03')` | Retorna mensaje descriptivo ante rango invertido o > 366 días, muestra `role="alert"` y aplica `aria-invalid="true"` + `aria-describedby` en ambos inputs de fecha | Re-Test R3 aprobado en `useFiltrosSupervisor.test.ts`, `BarraFiltrosSupervisor.test.tsx`, `SupervisorMisionesPage.test.tsx`, `MapaIntegralSupervisorClient.test.tsx` e `IncidentesSupervisorView.test.tsx` | **APROBADO** | 07/12/2026 23:45 | 13/12/2026 19:28 | feat(supervisor): implementar hook useFiltrosSupervisor y BarraFiltrosSupervisor con URLSearchParams (H51) |
| `CP-H51-WEB-04` | Inicialización bidireccional desde enlace compartido en `/gestion/supervisor/misiones` y consulta a `misionesService.listar` (CA-2, CA-3) | Integración / UI | Página / Vista | Crítica | Usuario con permiso `misiones:leer` accede a URL con filtros precargados | `?delegacionId=3000...0003&estado=CANCELADA&fechaDesde=2026-10-01&fechaHasta=2026-10-31&eventoAtpId=5000...0001&busqueda=Collico&tipoMision=RECUPERACION` | Pobla los controles de cabecera con los valores de la URL e invoca `misionesService.listar` con todos los filtros activos combinados | Re-Test R3 aprobado en `SupervisorMisionesPage.test.tsx` (`11/11` tests en `1702ms`) | **APROBADO** | 07/12/2026 23:45 | 13/12/2026 19:28 | fix(supervisor,incidentes): resolver observaciones QA H51 en debounce, paginacion URL, incidentesService y barra de filtros |
| `CP-H51-WEB-05` | Botón visible `"Limpiar Filtros"` restableciendo filtros estándar y adicionales (`tipoMision`, `prioridad`, `tipoAfectacion`) y limpiando la URL en un clic (CA-4) | Funcional / UX | Hook / Página | Crítica | Filtros estándar y adicionales activos en las 4 vistas del módulo Supervisión | Clic sobre botón `Limpiar Filtros` | Restablece filtros estándar y `clavesExtrasAlLimpiar`, ejecutando `router.replace(..., { scroll: false })` | Re-Test R3 aprobado en `useFiltrosSupervisor.test.ts`, `BarraFiltrosSupervisor.test.tsx`, `DashboardPage.test.tsx`, `IncidentesSupervisorView.test.tsx`, `SupervisorMisionesPage.test.tsx` y `MapaIntegralSupervisorClient.test.tsx` | **APROBADO** | 07/12/2026 23:45 | 13/12/2026 19:28 | fix(supervisor): integrar BarraFiltrosSupervisor en Incidentes y corregir Mapa Integral (BUG-H51-WEB-01, BUG-H51-WEB-08) |
| `CP-H51-WEB-06` | Despliegue consistente de `<EmptyState />` institucional en las vistas del módulo ante 0 resultados y ocultamiento de `<Pagination />` (CA-6) | Funcional / UI | Componente / Vista | Alta | Consultas devuelven 0 resultados con filtros activos o sin ellos | `total: 0` en Misiones, Incidentes y Dashboard (`kpis.totalIncidentes: 0 && totalRecursos: 0`); `totalElementos: 0` en Mapa (`InlineNotice` cuando otras capas > 0) | Renderiza `<EmptyState />` institucional en todas las vistas con acción `"Limpiar Filtros"` y oculta el paginador | Re-Test R3 aprobado en `SupervisorMisionesPage.test.tsx`, `IncidentesSupervisorView.test.tsx`, `DashboardPage.test.tsx` y `MapaIntegralSupervisorClient.test.tsx` | **APROBADO** | 07/12/2026 23:45 | 13/12/2026 19:28 | fix(supervisor): integrar BarraFiltrosSupervisor en Incidentes y corregir Mapa Integral (BUG-H51-WEB-01, BUG-H51-WEB-08) |
| `CP-H51-WEB-07` | Conformidad visual municipal (`GEMINI.md`) y accesibilidad de `BarraFiltrosSupervisor`: CSS Modules, `border-radius: 0px`, `lucide-react`, 0 emojis y sin `next/font/google` (CA-7) | Estándar UI / A11y | Estático / UI | Media | Inspección de `BarraFiltrosSupervisor.tsx`, `BarraFiltrosSupervisor.module.css` y escaneo global del código fuente | `grep -rn "next/font/google" src` y validación en `BarraFiltrosSupervisor.test.tsx` | Cero emojis, cero `next/font/google`, esquinas rectas `0px`, tokens institucionales (`--color-primary-teal`, `--color-danger`) e íconos `lucide-react` | Re-Test R3 aprobado: `grep` retorna `OK: sin Google Fonts`, `BarraFiltrosSupervisor.test.tsx` (`3/3`) sin warnings `act(...)` | **APROBADO** | 07/12/2026 23:45 | 13/12/2026 19:28 | feat(supervisor): implementar hook useFiltrosSupervisor y BarraFiltrosSupervisor con URLSearchParams (H51) |
| `CP-H51-WEB-08` | Construcción de enlaces entre las 4 vistas del módulo en `construirUrlSupervisorConFiltros` y `AppSidebar` preservando filtros transversales y omitiendo `estado` | Pruebas Unitarias / Navegación | Utilidad / Sidebar | Alta | Usuario simulado navegando entre Dashboard, Incidentes, Misiones y Mapa Integral con filtros + `estado` en URL | Query `?delegacionId=3000...0001&estado=EN_CURSO&fechaDesde=2026-10-01&eventoAtpId=5000...0001&busqueda=Picarte`; clics en las 4 vistas del grupo `Estratégico` y ruta activa | Propaga los 5 filtros transversales y omite `estado` al cambiar de vista; conserva URL completa al pulsar la ruta activa | Re-Test R3 aprobado en `useFiltrosSupervisor.test.ts` (`6/6`) y `AppSidebar.test.tsx` (`13/13` en `828ms`) cubriendo navegación transversal entre las 4 vistas | **APROBADO** | 07/12/2026 23:45 | 13/12/2026 19:28 | test(h51): actualizar docs 4/4 vistas y pruebas de regresion para BUG-H51-WEB-01 y BUG-H51-WEB-08 |
| `CP-H51-WEB-09` | Propagación y saneamiento de filtros H51 en `dashboardService`, `incidentesService`, `misionesService` y `mapaIntegralService` sin cadenas vacías | Pruebas Unitarias | Service / DAL | Alta | Suites `dashboardService.test.ts` (`2`), `incidentesService.test.ts` (`12`), `misionesService.test.ts` (`19`) y `mapaIntegralService.test.ts` (`3`) | `delegacionId`, `estado`, `fechaDesde`, `fechaHasta`, `eventoAtpId`, `busqueda`, más campos `""` y `'   '` | Los cuatro servicios remiten parámetros válidos a `apiClient.GET`, omiten vacíos/espacios y prescinden de `as unknown as` | Re-Test R3 aprobado en las 4 suites de servicio (`36/36` tests aprobados) | **APROBADO** | 07/12/2026 23:45 | 13/12/2026 19:28 | fix(supervisor): integrar BarraFiltrosSupervisor en Incidentes y corregir Mapa Integral (BUG-H51-WEB-01, BUG-H51-WEB-08) |
| `CP-H51-WEB-10` | Validación en vivo de endpoints `GET /api/dashboard/estadisticas`, `GET /api/incidentes?vista=supervision`, `GET /api/misiones`, `GET /api/incidentes/mapa`, `GET /api/geolocalizacion/posiciones` y `GET /api/eventos-atp` (H51 + H62) | Contrato / Seguridad | API en Vivo (HTTP) | Crítica | Servicio `sgrai-api` activo en `http://localhost:3001` y PostgreSQL migrado hasta `099` en puerto `5001` | Tokens JWT `supervisor@valdivia.cl` y `callcenter@valdivia.cl`; filtros válidos, vacíos, `busqueda=%25`, `fechaDesde > fechaHasta`, rango >366d, `401` y `403` | Todos los endpoints responden `200 OK` al Supervisor con filtros y vacíos normalizados; `%` escapado; `400` en fechas inválidas; `401` sin token y `403` sin permiso | Re-Test R3 aprobado en vivo: `dashboard/estadisticas` (`200` por defecto/vacío/H51, `totalInc: 4`, `misiones: 7`; `totalInc: 2` con `%`; `400` en fechas; `401`/`403`), `geolocalizacion/posiciones` (`200`, `total: 3`), `incidentes?vista=supervision` (`41`, `4` filtrados), `misiones` (`38`), `incidentes/mapa` (`34`, `4` filtrados, `0` con `%`) y `eventos-atp` H62 (`5` + `/resumen` `200`) | **APROBADO** | 07/12/2026 23:45 | 13/12/2026 19:28 | fix(geolocalizacion,reporteria): normalizar query params en posiciones y endurecer paridad H51 en dashboard/estadisticas (BUG-H51-WEB-08) |
| `CP-H51-WEB-11` | Paridad exacta de `src/types/api-generated.d.ts` frente al `GET /openapi.json` vivo de `sgrai-api` y convergencia limpia con `origin/develop` en ambos repositorios | Contrato / Esquema | Tipos / Repositorio | Alta | `sgrai-api` exponiendo `GET /openapi.json` en `http://localhost:3001` y verificación de merge en `web` y `../api` | `npx openapi-typescript http://localhost:3001/openapi.json -o /tmp/h51-openapi-retest3.d.ts`, `diff -u` y `git merge-tree --write-tree origin/develop HEAD` | `0` diferencias entre `src/types/api-generated.d.ts` y el OpenAPI vivo, y `0` conflictos con `origin/develop` en `web` y `api` | Re-Test R3 aprobado: `diff -u` arroja `0` líneas de diferencia y `merge-tree` finaliza con exit code `0` (`0` conflictos) en `web` y `api` | **APROBADO** | 07/12/2026 23:45 | 13/12/2026 19:28 | chore(types): regenerar api-generated.d.ts contra OpenAPI consolidado (BUG-H51-WEB-07) |
| `CP-H51-WEB-12` | Regresión completa `sgrai-web` (`201` suites / `1602` tests), pruebas `sgrai-api` (`16` suites / `130` tests), `tsc`, `eslint` (`0` warnings) y `next build` (`55/55`) | Regresión / Build / Git | Repositorio | Crítica | Ejecución integral de scripts de calidad en `feature/h51-filtros-homogeneos-supervisor` | `npm test -- --run`, `npx tsc --noEmit`, `npm run lint`, `npx next build --webpack`, `(cd ../api && npx next typegen && npx tsc --noEmit)` | 100% de pruebas web (`201`) y API evaluadas (`16`), compilación TypeScript (`web`/`api`), ESLint (`0` errores / `0` warnings) y build webpack (`55/55`) | Re-Test R3 aprobado: `201/201` suites web (`1602/1602` en `36.82s`), `13/13` (`117`) + `3/3` (`13`) suites API (`130/130`), `tsc` = `0` errores en web y api, `eslint` = `0` errores / `0` warnings, `next build` = `55/55` rutas (`exit 0`) | **APROBADO** | 07/12/2026 23:45 | 13/12/2026 19:28 | test(h51): actualizar docs 4/4 vistas y pruebas de regresion para BUG-H51-WEB-01 y BUG-H51-WEB-08 |
| `CP-H51-WEB-13` | Integración de `BarraFiltrosSupervisor` y `useFiltrosSupervisor` en `/gestion/supervisor/mapa` (`MapaIntegralSupervisorClient`, `useMapaIntegralSupervisor` y `<Suspense>` en `page.tsx`) | Integración / UI | Página / Hook | Crítica | Usuario con permiso `geolocalizacion:mapa:leer` accede a `/gestion/supervisor/mapa` con filtros URL y luego limpia filtros o ingresa rango inválido | URL con los 6 filtros H51; limpieza de filtros; rango inválido `2026-11-10 > 2026-11-01`; caso `incidentes = 0` con capas activas | Pobla `BarraFiltrosSupervisor`, pasa los 6 filtros a `useMapaIntegralSupervisor`, evita petición duplicada al limpiar `delegacionId` + filtros, muestra `InlineNotice` ante 0 incidentes y bloquea con rango inválido | Re-Test R3 aprobado en `MapaIntegralSupervisorClient.test.tsx` (`6/6` en `521ms`), `useMapaIntegralSupervisor.test.ts` (`6/6` en `129ms`) y `next build` (`55/55`) | **APROBADO** | 09/12/2026 20:20 | 13/12/2026 19:28 | fix(supervisor): integrar BarraFiltrosSupervisor en Incidentes y corregir Mapa Integral (BUG-H51-WEB-01, BUG-H51-WEB-08) |
| `CP-H51-WEB-14` | Integración de `BarraFiltrosSupervisor` y `useFiltrosSupervisor` en `/gestion/supervisor/incidentes` (`IncidentesSupervisorView`, `useIncidentesSupervisor` controlado y `<Suspense>`) | Integración / UI | Página / Hook | Crítica | Usuario con permiso `incidentes:leer` accede a `/gestion/supervisor/incidentes` con filtros H51 + `prioridad` + `tipoAfectacion` | URL `?delegacionId=...&estado=EN_ATENCION&eventoAtpId=...&prioridad=ALTA&tipoAfectacion=Anegamiento&busqueda=...` y clic en `Limpiar Filtros` | Consulta `GET /api/incidentes?vista=supervision` propagando los 6 filtros H51 más `prioridad` y `tipoAfectacion`, sincroniza `page`/`limit`, muestra `EmptyState` y limpia todo incluyendo `clavesExtrasAlLimpiar` | Re-Test R3 aprobado en `IncidentesSupervisorView.test.tsx` (`11/11` tests en `1376ms`) y compilado en `next build` (`/gestion/supervisor/incidentes`) | **APROBADO** | 13/12/2026 19:28 | 13/12/2026 19:28 | fix(supervisor): integrar BarraFiltrosSupervisor en Incidentes y corregir Mapa Integral (BUG-H51-WEB-01, BUG-H51-WEB-08) |
| `CP-H51-WEB-15` | Integración de `BarraFiltrosSupervisor`, selector rápido de período y `useFiltrosSupervisor` en `/gestion/dashboard` (`DashboardEstadisticoContenido`, `useDashboardEstadisticas` y `<Suspense>`) | Integración / UI | Página / Hook | Crítica | Usuario con permiso `dashboard:estadisticas:leer` accede a `/gestion/dashboard` aplicando período, filtros H51 o rango inválido | Preset `Trimestre`, filtros URL (`delegacionId`, `estado`, `eventoAtpId`, `busqueda`), clic en gráficos, `Limpiar Filtros` y rango inválido | Consulta `GET /api/dashboard/estadisticas` con todos los parámetros H51, actualiza KPIs y 4 gráficos, bloquea con rango inválido y muestra `<EmptyState />` cuando `totalIncidentes === 0 && totalRecursos === 0` | Re-Test R3 aprobado en `DashboardPage.test.tsx` (`4/4` en `872ms`), `DashboardCharts.test.tsx` (`5/5` en `486ms`), `dashboardService.test.ts` (`2/2`) y compilado en `next build` (`/gestion/dashboard`) | **APROBADO** | 13/12/2026 19:28 | 13/12/2026 19:28 | chore(git): integrar origin/feature/h45-dashboard-estadistico-supervisor en H51 (BUG-H51-WEB-01) |

---

## 4. Bloque TSV

```tsv
ID Caso	Título del Caso de Prueba	Tipo de Prueba	Nivel	Prioridad	Precondición	Datos de Prueba (Payload / Headers / Query)	Resultado Esperado	Resultado Obtenido	Estado	Fecha / Hora Ejecución	Fecha / Hora Re-Test	Solución / Commit
BUG-H51-WEB-01	Integración de useFiltrosSupervisor y BarraFiltrosSupervisor en las 4 vistas del módulo Supervisión (Dashboard, Incidentes, Misiones, Mapa) y disponibilidad de sus rutas/endpoints (CA-1)	Integración / Cobertura	Sistema / Rutas	Crítica	Rama feature/h51-filtros-homogeneos-supervisor en sgrai-web y sgrai-api	Rutas /gestion/dashboard, /gestion/supervisor/incidentes, /gestion/supervisor/misiones, /gestion/supervisor/mapa; GET /api/dashboard/estadisticas, GET /api/incidentes, GET /api/misiones, GET /api/incidentes/mapa	Las 4 vistas existen en src/app/, habilitan enlaces activos en AppSidebar (navItems.ts), integran BarraFiltrosSupervisor + useFiltrosSupervisor y sus endpoints responden 200 OK	Re-Test R3 aprobado: 4/4 rutas compiladas en next build (55/55), enlaces activos en navItems.ts y GestionModulosGrid.tsx, y los 4 endpoints retornan 200 OK al Supervisor en vivo	CORREGIDO	07/12/2026 23:45	13/12/2026 19:28	fix(supervisor): integrar BarraFiltrosSupervisor en Incidentes y corregir Mapa Integral (BUG-H51-WEB-01, BUG-H51-WEB-08)
BUG-H51-WEB-02	Debounce de 300 ms en búsqueda libre sin disparos inmediatos hacia GET /api/misiones en SupervisorMisionesPage (CA-5)	Rendimiento / Reactividad	UI / Hook	Alta	Vista /gestion/supervisor/misiones renderizada con useFiltrosSupervisor y useMisiones	Pulsaciones sucesivas P, i, c, a, r, t, e en Búsqueda libre antes de 300 ms	misionesService.listar no se invoca por cada carácter; se ejecuta una sola consulta tras 300 ms con busqueda='Picarte' y page=1	Re-Test R3 conforme: useMisiones.test.ts (5/5) y SupervisorMisionesPage.test.tsx (11/11) verifican debounce 300 ms sin disparos por tecla	CORREGIDO	07/12/2026 23:45	13/12/2026 19:28	fix(supervisor,incidentes): resolver observaciones QA H51 en debounce, paginacion URL, incidentesService y barra de filtros
BUG-H51-WEB-03	Sincronización de paginación (page/limit) y reinicio de página ante cambios externos de URLSearchParams en SupervisorMisionesPage (CA-3)	Funcional / Navegación	UI / Hook	Alta	Usuario avanza a página 2 (page=2 en URL) y cambia filtros mediante historial o enlace externo sin ?page=	Cambio de ?page=2 a ?estado=EN_CURSO en useSearchParams()	page se reinicia a 1 al variar claveFiltrosExternosSinPagina y page/limit persisten en URL evitando falsos EmptyState	Re-Test R3 conforme: paginación sincronizada en URL y transición desde página 2 sin falso EmptyState	CORREGIDO	07/12/2026 23:45	13/12/2026 19:28	fix(supervisor,incidentes): resolver observaciones QA H51 en debounce, paginacion URL, incidentesService y barra de filtros
BUG-H51-WEB-04	Sanitización de query parameters vacíos (""), tipado OpenAPI sin cast forzado y manejo 400/403 en incidentesService.listar()	Contrato API / Integración	Service / DAL	Alta	Invocación de incidentesService.listar() con campos vacíos o en blanco y prueba viva con ?delegacionId=&fechaDesde=&busqueda=	{ delegacionId: '', fechaDesde: '   ', busqueda: '' } y respuesta 400 / 403	Omite parámetros vacíos o en blanco de la consulta, prescinde de as unknown as, expone detalle 400 y emite mensaje RBAC neutro en 403	Re-Test R3 conforme: incidentesService.test.ts (12/12) y GET /api/incidentes?vista=supervision&delegacionId=&... (HTTP 200) verificados	CORREGIDO	07/12/2026 23:45	13/12/2026 19:28	fix(supervisor,incidentes): resolver observaciones QA H51 en debounce, paginacion URL, incidentesService y barra de filtros
BUG-H51-WEB-05	Consistencia de contador con mostrarEstado=false, etiquetas legibles de Evento ATP, límite 120 chars en input, limpieza de borrador y clic en ruta activa de AppSidebar	Usabilidad / Estado / UI	Componente / Hook	Media	BarraFiltrosSupervisor con mostrarEstado=false y ?estado=EN_CURSO; ATP en carga/no hallado; input 120 chars; ruta activa en AppSidebar	mostrarEstado=false + estado='EN_CURSO'; eventoAtpId sin catálogo; maxLength; cambio y retorno de URL en busqueda; clic en ruta activa	Ignora estado oculto en contador, muestra fallback legible en lugar de UUID crudo, aplica maxLength=120, limpia borrador descartado y conserva estado en clic sobre ruta activa	Re-Test R3 conforme: BarraFiltrosSupervisor.test.tsx (3/3), useFiltrosSupervisor.test.ts (6/6) y AppSidebar.test.tsx (13/13) aprobados	CORREGIDO	07/12/2026 23:45	13/12/2026 19:28	fix(supervisor,incidentes): resolver observaciones QA H51 en debounce, paginacion URL, incidentesService y barra de filtros
BUG-H51-WEB-06	Eliminación de warning act(...) en BarraFiltrosSupervisor.test.tsx y cobertura de selectores, chips individuales, debounce y error de rango en página	Calidad de Pruebas	Suite Vitest	Baja	Ejecución de suites Vitest focalizadas en BarraFiltrosSupervisor y vistas Supervisor	npx vitest run src/components/supervisor/__tests__/BarraFiltrosSupervisor.test.tsx y SupervisorMisionesPage.test.tsx	0 warnings act(...) en BarraFiltrosSupervisor.test.tsx y cobertura explícita en página para selectores, chips, debounce y rango inválido	Re-Test R3 conforme: BarraFiltrosSupervisor.test.tsx (3/3) ejecuta sin warnings act(...) y 15/15 suites focalizadas (111/111 tests) aprueban	CORREGIDO	07/12/2026 23:45	13/12/2026 19:28	test(h51): eliminar warning act y agregar pruebas de regresion para BUG-H51-WEB-02 a BUG-H51-WEB-06
BUG-H51-WEB-07	Paridad OpenAPI completa entre src/types/api-generated.d.ts y sgrai-api vivo más convergencia limpia de sgrai-api con origin/develop	Contrato / Git	Repositorio / OpenAPI	Alta	Ramas feature/h51-filtros-homogeneos-supervisor en sgrai-web y sgrai-api tras consolidar origin/develop y H45	npx openapi-typescript http://localhost:3001/openapi.json vs src/types/api-generated.d.ts y git -C ../api merge-tree --write-tree origin/develop HEAD	0 diferencias OpenAPI y 0 conflictos de fusión frente a origin/develop en ambos repositorios	Re-Test R3 aprobado: diff -u arroja 0 líneas de diferencia contra openapi.json vivo y git merge-tree da 0 conflictos en web y api	CORREGIDO	09/12/2026 20:20	13/12/2026 19:28	chore(types): regenerar api-generated.d.ts contra OpenAPI consolidado (BUG-H51-WEB-07)
BUG-H51-WEB-08	Refresco sin duplicidad al cambiar delegacionId con filtros exclusivos, aviso de 0 incidentes en Mapa con otras capas activas y normalizarQueryParams en /api/geolocalizacion/posiciones	Concurrencia / UX / API	Hook / UI / Route	Media	Vista /gestion/supervisor/mapa cargada con otras capas activas; consulta a /api/geolocalizacion/posiciones?delegacionId=	Cambio simultáneo de delegacionId + filtros exclusivos; búsqueda con 0 incidentes y >0 puntos críticos/recursos; GET /api/geolocalizacion/posiciones?incluirUltimaPersistida=true&delegacionId=	Solo 1 consulta a /api/incidentes/mapa por cambio; aviso InlineNotice cuando solo incidentes arroja 0 con otras capas visibles; HTTP 200 en /api/geolocalizacion/posiciones?delegacionId=	Re-Test R3 aprobado: useMapaIntegralSupervisor.test.ts (6/6), MapaIntegralSupervisorClient.test.tsx (6/6, verifica Sin incidentes coincidentes con los filtros aplicados) y vivo /api/geolocalizacion/posiciones HTTP 200 (total: 3)	CORREGIDO	09/12/2026 20:20	13/12/2026 19:28	fix(supervisor): integrar BarraFiltrosSupervisor en Incidentes y corregir Mapa Integral (BUG-H51-WEB-01, BUG-H51-WEB-08)
CP-H51-WEB-01	Parseo y saneamiento defensivo de parámetros válidos y corruptos desde URLSearchParams en parsearFiltrosSupervisorDesdeSearchParams (CA-2, CA-3)	Pruebas Unitarias	Utilidad / Tipos	Crítica	Suite useFiltrosSupervisor.test.ts	delegacionId=3000...0001&estado=en_curso&fechaDesde=2026-10-01&fechaHasta=2026-10-31&eventoAtpId=5000...0001&busqueda=%20Picarte%20; luego valores corruptos (no-uuid, 2026-02-30, INVALIDO)	Normaliza estado a mayúsculas, recorta busqueda y reemplaza valores corruptos o fechas inexistentes por cadena vacía sin lanzar excepciones	Re-Test R3 aprobado en useFiltrosSupervisor.test.ts (6/6 tests aprobados)	APROBADO	07/12/2026 23:45	13/12/2026 19:28	feat(supervisor): implementar hook useFiltrosSupervisor y BarraFiltrosSupervisor con URLSearchParams (H51)
CP-H51-WEB-02	Serialización en serializarFiltrosSupervisorASearchParams preservando parámetros propios de vista y reiniciando page (CA-3)	Pruebas Unitarias	Utilidad / Tipos	Alta	Suite useFiltrosSupervisor.test.ts	Base 'tipoMision=PREVENCION&page=4&limit=20' con { reiniciarPagina: true } y filtros H51 parciales	Mantiene tipoMision y limit, elimina page, escribe criterios no vacíos y elimina claves vacías	Re-Test R3 aprobado en useFiltrosSupervisor.test.ts (6/6 tests aprobados)	APROBADO	07/12/2026 23:45	13/12/2026 19:28	feat(supervisor): implementar hook useFiltrosSupervisor y BarraFiltrosSupervisor con URLSearchParams (H51)
CP-H51-WEB-03	Validación en cliente de rango de fechas (fechaDesde <= fechaHasta y máximo 366 días) y alerta accesible role="alert" en BarraFiltrosSupervisor (CA-2, CA-7)	Pruebas Unitarias / A11y	Utilidad / UI	Alta	Render de BarraFiltrosSupervisor con fechaDesde > fechaHasta o rango > 366 días	('2026-10-01','2026-10-31'), ('2026-11-10','2026-11-01'), ('2025-01-01','2026-01-03')	Retorna mensaje descriptivo ante rango invertido o > 366 días, muestra role="alert" y aplica aria-invalid="true" + aria-describedby en ambos inputs de fecha	Re-Test R3 aprobado en useFiltrosSupervisor.test.ts, BarraFiltrosSupervisor.test.tsx, SupervisorMisionesPage.test.tsx, MapaIntegralSupervisorClient.test.tsx e IncidentesSupervisorView.test.tsx	APROBADO	07/12/2026 23:45	13/12/2026 19:28	feat(supervisor): implementar hook useFiltrosSupervisor y BarraFiltrosSupervisor con URLSearchParams (H51)
CP-H51-WEB-04	Inicialización bidireccional desde enlace compartido en /gestion/supervisor/misiones y consulta a misionesService.listar (CA-2, CA-3)	Integración / UI	Página / Vista	Crítica	Usuario con permiso misiones:leer accede a URL con filtros precargados	?delegacionId=3000...0003&estado=CANCELADA&fechaDesde=2026-10-01&fechaHasta=2026-10-31&eventoAtpId=5000...0001&busqueda=Collico&tipoMision=RECUPERACION	Pobla los controles de cabecera con los valores de la URL e invoca misionesService.listar con todos los filtros activos combinados	Re-Test R3 aprobado en SupervisorMisionesPage.test.tsx (11/11 tests en 1702ms)	APROBADO	07/12/2026 23:45	13/12/2026 19:28	fix(supervisor,incidentes): resolver observaciones QA H51 en debounce, paginacion URL, incidentesService y barra de filtros
CP-H51-WEB-05	Botón visible "Limpiar Filtros" restableciendo filtros estándar y adicionales (tipoMision, prioridad, tipoAfectacion) y limpiando la URL en un clic (CA-4)	Funcional / UX	Hook / Página	Crítica	Filtros estándar y adicionales activos en las 4 vistas del módulo Supervisión	Clic sobre botón Limpiar Filtros	Restablece filtros estándar y clavesExtrasAlLimpiar, ejecutando router.replace(..., { scroll: false })	Re-Test R3 aprobado en useFiltrosSupervisor.test.ts, BarraFiltrosSupervisor.test.tsx, DashboardPage.test.tsx, IncidentesSupervisorView.test.tsx, SupervisorMisionesPage.test.tsx y MapaIntegralSupervisorClient.test.tsx	APROBADO	07/12/2026 23:45	13/12/2026 19:28	fix(supervisor): integrar BarraFiltrosSupervisor en Incidentes y corregir Mapa Integral (BUG-H51-WEB-01, BUG-H51-WEB-08)
CP-H51-WEB-06	Despliegue consistente de EmptyState institucional en las vistas del módulo ante 0 resultados y ocultamiento de Pagination (CA-6)	Funcional / UI	Componente / Vista	Alta	Consultas devuelven 0 resultados con filtros activos o sin ellos	total: 0 en Misiones, Incidentes y Dashboard (kpis.totalIncidentes: 0 && totalRecursos: 0); totalElementos: 0 en Mapa (InlineNotice cuando otras capas > 0)	Renderiza EmptyState institucional en todas las vistas con acción "Limpiar Filtros" y oculta el paginador	Re-Test R3 aprobado en SupervisorMisionesPage.test.tsx, IncidentesSupervisorView.test.tsx, DashboardPage.test.tsx y MapaIntegralSupervisorClient.test.tsx	APROBADO	07/12/2026 23:45	13/12/2026 19:28	fix(supervisor): integrar BarraFiltrosSupervisor en Incidentes y corregir Mapa Integral (BUG-H51-WEB-01, BUG-H51-WEB-08)
CP-H51-WEB-07	Conformidad visual municipal (GEMINI.md) y accesibilidad de BarraFiltrosSupervisor: CSS Modules, border-radius: 0px, lucide-react, 0 emojis y sin next/font/google (CA-7)	Estándar UI / A11y	Estático / UI	Media	Inspección de BarraFiltrosSupervisor.tsx, BarraFiltrosSupervisor.module.css y escaneo global del código fuente	grep -rn "next/font/google" src y validación en BarraFiltrosSupervisor.test.tsx	Cero emojis, cero next/font/google, esquinas rectas 0px, tokens institucionales (--color-primary-teal, --color-danger) e íconos lucide-react	Re-Test R3 aprobado: grep retorna OK: sin Google Fonts, BarraFiltrosSupervisor.test.tsx (3/3) sin warnings act(...)	APROBADO	07/12/2026 23:45	13/12/2026 19:28	feat(supervisor): implementar hook useFiltrosSupervisor y BarraFiltrosSupervisor con URLSearchParams (H51)
CP-H51-WEB-08	Construcción de enlaces entre las 4 vistas del módulo en construirUrlSupervisorConFiltros y AppSidebar preservando filtros transversales y omitiendo estado	Pruebas Unitarias / Navegación	Utilidad / Sidebar	Alta	Usuario simulado navegando entre Dashboard, Incidentes, Misiones y Mapa Integral con filtros + estado en URL	Query ?delegacionId=3000...0001&estado=EN_CURSO&fechaDesde=2026-10-01&eventoAtpId=5000...0001&busqueda=Picarte; clics en las 4 vistas del grupo Estratégico y ruta activa	Propaga los 5 filtros transversales y omite estado al cambiar de vista; conserva URL completa al pulsar la ruta activa	Re-Test R3 aprobado en useFiltrosSupervisor.test.ts (6/6) y AppSidebar.test.tsx (13/13 en 828ms) cubriendo navegación transversal entre las 4 vistas	APROBADO	07/12/2026 23:45	13/12/2026 19:28	test(h51): actualizar docs 4/4 vistas y pruebas de regresion para BUG-H51-WEB-01 y BUG-H51-WEB-08
CP-H51-WEB-09	Propagación y saneamiento de filtros H51 en dashboardService, incidentesService, misionesService y mapaIntegralService sin cadenas vacías	Pruebas Unitarias	Service / DAL	Alta	Suites dashboardService.test.ts (2), incidentesService.test.ts (12), misionesService.test.ts (19) y mapaIntegralService.test.ts (3)	delegacionId, estado, fechaDesde, fechaHasta, eventoAtpId, busqueda, más campos "" y '   '	Los cuatro servicios remiten parámetros válidos a apiClient.GET, omiten vacíos/espacios y prescinden de as unknown as	Re-Test R3 aprobado en las 4 suites de servicio (36/36 tests aprobados)	APROBADO	07/12/2026 23:45	13/12/2026 19:28	fix(supervisor): integrar BarraFiltrosSupervisor en Incidentes y corregir Mapa Integral (BUG-H51-WEB-01, BUG-H51-WEB-08)
CP-H51-WEB-10	Validación en vivo de endpoints GET /api/dashboard/estadisticas, GET /api/incidentes?vista=supervision, GET /api/misiones, GET /api/incidentes/mapa, GET /api/geolocalizacion/posiciones y GET /api/eventos-atp (H51 + H62)	Contrato / Seguridad	API en Vivo (HTTP)	Crítica	Servicio sgrai-api activo en http://localhost:3001 y PostgreSQL migrado hasta 099 en puerto 5001	Tokens JWT supervisor@valdivia.cl y callcenter@valdivia.cl; filtros válidos, vacíos, busqueda=%25, fechaDesde > fechaHasta, rango >366d, 401 y 403	Todos los endpoints responden 200 OK al Supervisor con filtros y vacíos normalizados; % escapado; 400 en fechas inválidas; 401 sin token y 403 sin permiso	Re-Test R3 aprobado en vivo: dashboard/estadisticas (200 por defecto/vacío/H51, totalInc: 4, misiones: 7; totalInc: 2 con %; 400 en fechas; 401/403), geolocalizacion/posiciones (200, total: 3), incidentes?vista=supervision (41, 4 filtrados), misiones (38), incidentes/mapa (34, 4 filtrados, 0 con %) y eventos-atp H62 (5 + /resumen 200)	APROBADO	07/12/2026 23:45	13/12/2026 19:28	fix(geolocalizacion,reporteria): normalizar query params en posiciones y endurecer paridad H51 en dashboard/estadisticas (BUG-H51-WEB-08)
CP-H51-WEB-11	Paridad exacta de src/types/api-generated.d.ts frente al GET /openapi.json vivo de sgrai-api y convergencia limpia con origin/develop en ambos repositorios	Contrato / Esquema	Tipos / Repositorio	Alta	sgrai-api exponiendo GET /openapi.json en http://localhost:3001 y verificación de merge en web y ../api	npx openapi-typescript http://localhost:3001/openapi.json -o /tmp/h51-openapi-retest3.d.ts, diff -u y git merge-tree --write-tree origin/develop HEAD	0 diferencias entre src/types/api-generated.d.ts y el OpenAPI vivo, y 0 conflictos con origin/develop en web y api	Re-Test R3 aprobado: diff -u arroja 0 líneas de diferencia y merge-tree finaliza con exit code 0 (0 conflictos) en web y api	APROBADO	07/12/2026 23:45	13/12/2026 19:28	chore(types): regenerar api-generated.d.ts contra OpenAPI consolidado (BUG-H51-WEB-07)
CP-H51-WEB-12	Regresión completa sgrai-web (201 suites / 1602 tests), pruebas sgrai-api (16 suites / 130 tests), tsc, eslint (0 warnings) y next build (55/55)	Regresión / Build / Git	Repositorio	Crítica	Ejecución integral de scripts de calidad en feature/h51-filtros-homogeneos-supervisor	npm test -- --run, npx tsc --noEmit, npm run lint, npx next build --webpack, (cd ../api && npx next typegen && npx tsc --noEmit)	100% de pruebas web (201) y API evaluadas (16), compilación TypeScript (web/api), ESLint (0 errores / 0 warnings) y build webpack (55/55)	Re-Test R3 aprobado: 201/201 suites web (1602/1602 en 36.82s), 13/13 (117) + 3/3 (13) suites API (130/130), tsc = 0 errores en web y api, eslint = 0 errores / 0 warnings, next build = 55/55 rutas (exit 0)	APROBADO	07/12/2026 23:45	13/12/2026 19:28	test(h51): actualizar docs 4/4 vistas y pruebas de regresion para BUG-H51-WEB-01 y BUG-H51-WEB-08
CP-H51-WEB-13	Integración de BarraFiltrosSupervisor y useFiltrosSupervisor en /gestion/supervisor/mapa (MapaIntegralSupervisorClient, useMapaIntegralSupervisor y Suspense en page.tsx)	Integración / UI	Página / Hook	Crítica	Usuario con permiso geolocalizacion:mapa:leer accede a /gestion/supervisor/mapa con filtros URL y luego limpia filtros o ingresa rango inválido	URL con los 6 filtros H51; limpieza de filtros; rango inválido 2026-11-10 > 2026-11-01; caso incidentes = 0 con capas activas	Pobla BarraFiltrosSupervisor, pasa los 6 filtros a useMapaIntegralSupervisor, evita petición duplicada al limpiar delegacionId + filtros, muestra InlineNotice ante 0 incidentes y bloquea con rango inválido	Re-Test R3 aprobado en MapaIntegralSupervisorClient.test.tsx (6/6 en 521ms), useMapaIntegralSupervisor.test.ts (6/6 en 129ms) y next build (55/55)	APROBADO	09/12/2026 20:20	13/12/2026 19:28	fix(supervisor): integrar BarraFiltrosSupervisor en Incidentes y corregir Mapa Integral (BUG-H51-WEB-01, BUG-H51-WEB-08)
CP-H51-WEB-14	Integración de BarraFiltrosSupervisor y useFiltrosSupervisor en /gestion/supervisor/incidentes (IncidentesSupervisorView, useIncidentesSupervisor controlado y Suspense)	Integración / UI	Página / Hook	Crítica	Usuario con permiso incidentes:leer accede a /gestion/supervisor/incidentes con filtros H51 + prioridad + tipoAfectacion	URL ?delegacionId=...&estado=EN_ATENCION&eventoAtpId=...&prioridad=ALTA&tipoAfectacion=Anegamiento&busqueda=... y clic en Limpiar Filtros	Consulta GET /api/incidentes?vista=supervision propagando los 6 filtros H51 más prioridad y tipoAfectacion, sincroniza page/limit, muestra EmptyState y limpia todo incluyendo clavesExtrasAlLimpiar	Re-Test R3 aprobado en IncidentesSupervisorView.test.tsx (11/11 tests en 1376ms) y compilado en next build (/gestion/supervisor/incidentes)	APROBADO	13/12/2026 19:28	13/12/2026 19:28	fix(supervisor): integrar BarraFiltrosSupervisor en Incidentes y corregir Mapa Integral (BUG-H51-WEB-01, BUG-H51-WEB-08)
CP-H51-WEB-15	Integración de BarraFiltrosSupervisor, selector rápido de período y useFiltrosSupervisor en /gestion/dashboard (DashboardEstadisticoContenido, useDashboardEstadisticas y Suspense)	Integración / UI	Página / Hook	Crítica	Usuario con permiso dashboard:estadisticas:leer accede a /gestion/dashboard aplicando período, filtros H51 o rango inválido	Preset Trimestre, filtros URL (delegacionId, estado, eventoAtpId, busqueda), clic en gráficos, Limpiar Filtros y rango inválido	Consulta GET /api/dashboard/estadisticas con todos los parámetros H51, actualiza KPIs y 4 gráficos, bloquea con rango inválido y muestra EmptyState cuando totalIncidentes === 0 && totalRecursos === 0	Re-Test R3 aprobado en DashboardPage.test.tsx (4/4 en 872ms), DashboardCharts.test.tsx (5/5 en 486ms), dashboardService.test.ts (2/2) y compilado en next build (/gestion/dashboard)	APROBADO	13/12/2026 19:28	13/12/2026 19:28	chore(git): integrar origin/feature/h45-dashboard-estadistico-supervisor en H51 (BUG-H51-WEB-01)
```

---

## 5. Guía de Ejecución Paso a Paso y Evidencias Replicables (Re-Test Ronda 3: `13/12/2026 19:28`)

### 5.1. Pruebas Automatizadas en `sgrai-web` y `sgrai-api` (Vitest)

#### Comando 1: Suites focalizadas de las 4 vistas H51 (`sgrai-web`)
```bash
npx vitest run \
  src/hooks/__tests__/useFiltrosSupervisor.test.ts \
  src/hooks/__tests__/useMisiones.test.ts \
  src/hooks/__tests__/useMapaIntegralSupervisor.test.ts \
  src/components/supervisor/__tests__/BarraFiltrosSupervisor.test.tsx \
  src/components/supervisor/__tests__/MapaIntegralSupervisorClient.test.tsx \
  src/components/supervisor/incidentes/__tests__/IncidentesSupervisorView.test.tsx \
  src/components/supervisor/dashboard/__tests__/DashboardPage.test.tsx \
  src/components/supervisor/dashboard/__tests__/DashboardCharts.test.tsx \
  src/components/supervisor/misiones/__tests__/SupervisorMisionesPage.test.tsx \
  src/components/supervisor/misiones/__tests__/SupervisorMisionDetalleDrawer.test.tsx \
  src/components/layout/__tests__/AppSidebar.test.tsx \
  src/services/__tests__/incidentesService.test.ts \
  src/services/__tests__/misionesService.test.ts \
  src/services/__tests__/mapaIntegralService.test.ts \
  src/services/__tests__/dashboardService.test.ts
```

**Salida real observada en Re-Test R3:**
```text
 ✓ src/services/__tests__/dashboardService.test.ts (2 tests) 18ms
 ✓ src/services/__tests__/incidentesService.test.ts (12 tests) 11ms
 ✓ src/services/__tests__/mapaIntegralService.test.ts (3 tests) 15ms
 ✓ src/hooks/__tests__/useFiltrosSupervisor.test.ts (6 tests) 47ms
 ✓ src/services/__tests__/misionesService.test.ts (19 tests) 71ms
 ✓ src/hooks/__tests__/useMapaIntegralSupervisor.test.ts (6 tests) 129ms
 ✓ src/hooks/__tests__/useMisiones.test.ts (5 tests) 679ms
 ✓ src/components/supervisor/__tests__/BarraFiltrosSupervisor.test.tsx (3 tests) 512ms   # 0 warnings act(...)
 ✓ src/components/supervisor/dashboard/__tests__/DashboardCharts.test.tsx (5 tests) 486ms
 ✓ src/components/supervisor/__tests__/MapaIntegralSupervisorClient.test.tsx (6 tests) 521ms
 ✓ src/components/supervisor/misiones/__tests__/SupervisorMisionDetalleDrawer.test.tsx (5 tests) 546ms
 ✓ src/components/layout/__tests__/AppSidebar.test.tsx (13 tests) 828ms
 ✓ src/components/supervisor/dashboard/__tests__/DashboardPage.test.tsx (4 tests) 872ms
 ✓ src/components/supervisor/incidentes/__tests__/IncidentesSupervisorView.test.tsx (11 tests) 1376ms
 ✓ src/components/supervisor/misiones/__tests__/SupervisorMisionesPage.test.tsx (11 tests) 1702ms

 Test Files  15 passed (15)
      Tests  111 passed (111)
   Duration  4.39s
```

#### Comando 2: Filtros `-t "H51"`, `-t "BUG-H51-WEB"` y regresión completa de `sgrai-web`
```bash
npm test -- --run -t "H51"
npm test -- --run -t "BUG-H51-WEB"
npm test -- --run
```

**Salidas reales observadas en Re-Test R3:**
```text
# npm test -- --run -t "H51"
 Test Files  12 passed | 189 skipped (201)
      Tests  37 passed | 1565 skipped (1602)
   Duration  28.72s

# npm test -- --run -t "BUG-H51-WEB"
 Test Files  11 passed | 190 skipped (201)
      Tests  18 passed | 1584 skipped (1602)
   Duration  25.75s

# npm test -- --run
 Test Files  201 passed (201)
      Tests  1602 passed (1602)
   Duration  36.82s
```

#### Comando 3: Suites de contrato, RBAC, analítica H45/H51, mapa y repositorios en `sgrai-api`
```bash
# Desde ../api
npx vitest run \
  src/lib/shared/__tests__/supervisor-filters.schema.test.ts \
  src/modules/incidentes/__tests__/incidente-kanban.service.test.ts \
  src/modules/incidentes/__tests__/incidente-kanban.repository.test.ts \
  src/modules/incidentes/__tests__/incidente-mapa.test.ts \
  src/lib/db/migrations/__tests__/063_permiso_incidentes_leer.test.ts \
  src/modules/misiones/__tests__/mision-listado.test.ts \
  src/modules/misiones/__tests__/mision-listado.repository.test.ts \
  src/app/api/dashboard/estadisticas/__tests__/route.test.ts \
  src/app/api/geolocalizacion/posiciones/__tests__/route.test.ts \
  src/app/api/misiones/__tests__/route.test.ts \
  "src/app/api/incidentes/[id]/__tests__/route.test.ts" \
  src/app/api/incidentes/__tests__/route.test.ts \
  src/app/api/incidentes/mapa/__tests__/route.test.ts

npx vitest run \
  src/modules/reporteria-y-analitica/__tests__/dashboard-estadisticas.repository.test.ts \
  src/modules/reporteria-y-analitica/__tests__/dashboard-estadisticas.service.test.ts \
  src/modules/reporteria-y-analitica/__tests__/dashboard-estadisticas.utils.test.ts
```

**Salidas reales observadas en Re-Test R3:**
```text
# Bloque 1 (13 archivos)
 ✓ src/lib/db/migrations/__tests__/063_permiso_incidentes_leer.test.ts (2 tests) 5ms
 ✓ src/lib/shared/__tests__/supervisor-filters.schema.test.ts (7 tests) 9ms
 ✓ src/modules/incidentes/__tests__/incidente-kanban.service.test.ts (20 tests) 21ms
 ✓ src/modules/misiones/__tests__/mision-listado.repository.test.ts (3 tests) 13ms
 ✓ src/app/api/dashboard/estadisticas/__tests__/route.test.ts (7 tests) 27ms
 ✓ src/modules/misiones/__tests__/mision-listado.test.ts (10 tests) 16ms
 ✓ src/modules/incidentes/__tests__/incidente-kanban.repository.test.ts (9 tests) 38ms
 ✓ src/app/api/misiones/__tests__/route.test.ts (20 tests) 52ms
 ✓ src/app/api/incidentes/[id]/__tests__/route.test.ts (8 tests) 22ms
 ✓ src/modules/incidentes/__tests__/incidente-mapa.test.ts (5 tests) 21ms
 ✓ src/app/api/geolocalizacion/posiciones/__tests__/route.test.ts (8 tests) 20ms
 ✓ src/app/api/incidentes/mapa/__tests__/route.test.ts (7 tests) 20ms
 ✓ src/app/api/incidentes/__tests__/route.test.ts (11 tests) 19ms
 Test Files  13 passed (13) | Tests 117 passed (117) | Duration 1.29s

# Bloque 2 (3 archivos reportería/analítica)
 ✓ src/modules/reporteria-y-analitica/__tests__/dashboard-estadisticas.utils.test.ts (10 tests) 21ms
 ✓ src/modules/reporteria-y-analitica/__tests__/dashboard-estadisticas.service.test.ts (2 tests) 24ms
 ✓ src/modules/reporteria-y-analitica/__tests__/dashboard-estadisticas.repository.test.ts (1 test) 7ms
 Test Files  3 passed (3) | Tests 13 passed (13) | Duration 519ms
```

---

### 5.2. Verificación Estática, Build de Producción, OpenAPI y Convergencia Git

```bash
npx tsc --noEmit
(cd ../api && npx next typegen && npx tsc --noEmit)
npm run lint
npx eslint src/types/supervisorFiltros.ts src/hooks/useFiltrosSupervisor.ts src/hooks/useMisiones.ts \
  src/hooks/useMapaIntegralSupervisor.ts src/hooks/useIncidentesSupervisor.ts src/hooks/useDashboardEstadisticas.ts \
  src/components/supervisor/BarraFiltrosSupervisor.tsx src/components/supervisor/MapaIntegralSupervisorClient.tsx \
  src/components/supervisor/incidentes/IncidentesSupervisorView.tsx src/components/common/filters/FilterSearchInput.tsx \
  src/components/layout/AppSidebar.tsx src/components/layout/navItems.ts src/components/gestion/GestionModulosGrid.tsx \
  "src/app/(gestion)/gestion/dashboard/page.tsx" "src/app/(gestion)/gestion/supervisor/incidentes/page.tsx" \
  "src/app/(gestion)/gestion/supervisor/misiones/page.tsx" "src/app/(gestion)/gestion/supervisor/mapa/page.tsx" \
  src/services/incidentesService.ts src/services/mapaIntegralService.ts src/services/dashboardService.ts \
  src/hooks/__tests__/useFiltrosSupervisor.test.ts src/hooks/__tests__/useMisiones.test.ts \
  src/hooks/__tests__/useMapaIntegralSupervisor.test.ts src/components/supervisor/__tests__/BarraFiltrosSupervisor.test.tsx \
  src/components/supervisor/__tests__/MapaIntegralSupervisorClient.test.tsx \
  src/components/supervisor/incidentes/__tests__/IncidentesSupervisorView.test.tsx \
  src/components/supervisor/dashboard/__tests__/DashboardPage.test.tsx \
  src/components/supervisor/misiones/__tests__/SupervisorMisionesPage.test.tsx \
  src/components/layout/__tests__/AppSidebar.test.tsx src/services/__tests__/incidentesService.test.ts \
  src/services/__tests__/misionesService.test.ts src/services/__tests__/mapaIntegralService.test.ts \
  src/services/__tests__/dashboardService.test.ts
npx next build --webpack
grep -rn "next/font/google" src || echo "OK: sin Google Fonts"
git merge-tree --write-tree origin/develop HEAD
git -C ../api merge-tree --write-tree origin/develop HEAD
npx openapi-typescript http://localhost:3001/openapi.json -o /tmp/h51-openapi-retest3.d.ts && diff -u src/types/api-generated.d.ts /tmp/h51-openapi-retest3.d.ts | wc -l
```

**Salidas reales observadas en Re-Test R3:**
```text
npx tsc --noEmit (web y api)                         -> Exit code 0 (0 errores)
npm run lint                                         -> Exit code 0 (0 errores, 0 warnings)
npx eslint <33 archivos H51/Supervisor>              -> Exit code 0 (0 errores, 0 warnings)
npx next build --webpack                             -> Compiled successfully in 14.8s | Finished TypeScript in 9.7s | 55/55 páginas estáticas en 1277ms (exit code 0)
grep -rn "next/font/google" src                      -> OK: sin Google Fonts
git merge-tree --write-tree origin/develop HEAD (web)-> Exit code 0 (0 conflictos)
git -C ../api merge-tree --write-tree origin/develop -> Exit code 0 (0 conflictos)
diff -u api-generated.d.ts vs openapi.json vivo      -> 0 líneas de diferencia
```

---

### 5.3. Validación en Vivo contra `sgrai-api` (`cURL`)

#### Paso 1: Migraciones en BD local y autenticación JWT (`200 OK`)
```bash
(cd ../api && npm run db:migrate)

SUP_TOKEN=$(curl -sS -X POST "http://localhost:3001/api/seguridad/login" \
  -H "Content-Type: application/json" \
  -d '{"identificador":"supervisor@valdivia.cl","password":"Valdivia2026!"}' \
  | node -e "const d=JSON.parse(require('fs').readFileSync(0,'utf8')); console.log(d.data.token)")

CC_TOKEN=$(curl -sS -X POST "http://localhost:3001/api/seguridad/login" \
  -H "Content-Type: application/json" \
  -d '{"identificador":"callcenter@valdivia.cl","password":"Valdivia2026!"}' \
  | node -e "const d=JSON.parse(require('fs').readFileSync(0,'utf8')); console.log(d.data.token)")
```

#### Paso 2: Validación en vivo de las 4 vistas (`dashboard`, `incidentes`, `misiones`, `mapa`), `posiciones` y `eventos-atp`
```bash
# Dashboard estadístico: por defecto, parámetros vacíos, filtros H51, % escapado, Evento ATP y errores 400/401/403
curl -sS -w "\nHTTP:%{http_code}\n" -H "Authorization: Bearer $SUP_TOKEN" "http://localhost:3001/api/dashboard/estadisticas"
curl -sS -w "\nHTTP:%{http_code}\n" -H "Authorization: Bearer $SUP_TOKEN" \
  "http://localhost:3001/api/dashboard/estadisticas?delegacionId=&estado=&fechaDesde=&fechaHasta=&eventoAtpId=&busqueda=%20%20"
curl -sS -w "\nHTTP:%{http_code}\n" -H "Authorization: Bearer $SUP_TOKEN" \
  "http://localhost:3001/api/dashboard/estadisticas?periodo=personalizado&delegacionId=30000000-0000-4000-8000-000000000001&fechaDesde=2026-01-01&fechaHasta=2026-12-31&busqueda=INC"
curl -sS -w "\nHTTP:%{http_code}\n" -H "Authorization: Bearer $SUP_TOKEN" \
  "http://localhost:3001/api/dashboard/estadisticas?periodo=personalizado&fechaDesde=2026-01-01&fechaHasta=2026-12-31&busqueda=%25"
curl -sS -w "\nHTTP:%{http_code}\n" -H "Authorization: Bearer $SUP_TOKEN" \
  "http://localhost:3001/api/dashboard/estadisticas?periodo=personalizado&fechaDesde=2026-01-01&fechaHasta=2026-12-31&eventoAtpId=52d1ce84-1122-4f11-981d-2be3d0288493"
curl -sS -w "\nHTTP:%{http_code}\n" -H "Authorization: Bearer $SUP_TOKEN" \
  "http://localhost:3001/api/dashboard/estadisticas?fechaDesde=2026-11-10&fechaHasta=2026-11-01"
curl -sS -w "\nHTTP:%{http_code}\n" -H "Authorization: Bearer $SUP_TOKEN" \
  "http://localhost:3001/api/dashboard/estadisticas?fechaDesde=2025-01-01&fechaHasta=2026-01-03"
curl -sS -w "\nHTTP:%{http_code}\n" "http://localhost:3001/api/dashboard/estadisticas"
curl -sS -w "\nHTTP:%{http_code}\n" -H "Authorization: Bearer $CC_TOKEN" "http://localhost:3001/api/dashboard/estadisticas"

# Telemetría posiciones con delegacionId vacío (BUG-H51-WEB-08) -> 200 OK
curl -sS -w "\nHTTP:%{http_code}\n" -H "Authorization: Bearer $SUP_TOKEN" \
  "http://localhost:3001/api/geolocalizacion/posiciones?incluirUltimaPersistida=true&delegacionId="

# Incidentes vista supervisión, Misiones, Mapa incidentes y Eventos ATP H62 -> 200 OK / 400
curl -sS -w "\nHTTP:%{http_code}\n" -H "Authorization: Bearer $SUP_TOKEN" "http://localhost:3001/api/incidentes?vista=supervision&page=1&limit=2"
curl -sS -w "\nHTTP:%{http_code}\n" -H "Authorization: Bearer $SUP_TOKEN" \
  "http://localhost:3001/api/incidentes?vista=supervision&delegacionId=&estado=&fechaDesde=&fechaHasta=&eventoAtpId=&busqueda="
curl -sS -w "\nHTTP:%{http_code}\n" -H "Authorization: Bearer $SUP_TOKEN" \
  "http://localhost:3001/api/incidentes?vista=supervision&delegacionId=30000000-0000-4000-8000-000000000001&fechaDesde=2026-01-01&fechaHasta=2026-12-31&busqueda=INC&page=1&limit=2"
curl -sS -w "\nHTTP:%{http_code}\n" -H "Authorization: Bearer $SUP_TOKEN" \
  "http://localhost:3001/api/incidentes?vista=supervision&fechaDesde=2026-11-10&fechaHasta=2026-11-01"
curl -sS -w "\nHTTP:%{http_code}\n" -H "Authorization: Bearer $SUP_TOKEN" "http://localhost:3001/api/misiones?page=1&limit=2"
curl -sS -w "\nHTTP:%{http_code}\n" -H "Authorization: Bearer $SUP_TOKEN" \
  "http://localhost:3001/api/incidentes/mapa?delegacionId=&estado=&fechaDesde=&fechaHasta=&eventoAtpId=&busqueda="
curl -sS -w "\nHTTP:%{http_code}\n" -H "Authorization: Bearer $SUP_TOKEN" \
  "http://localhost:3001/api/incidentes/mapa?delegacionId=30000000-0000-4000-8000-000000000001&estado=EN_ATENCION&fechaDesde=2026-01-01&fechaHasta=2026-12-31&busqueda=INC"
curl -sS -w "\nHTTP:%{http_code}\n" -H "Authorization: Bearer $SUP_TOKEN" "http://localhost:3001/api/incidentes/mapa?busqueda=%25"
curl -sS -w "\nHTTP:%{http_code}\n" -H "Authorization: Bearer $SUP_TOKEN" "http://localhost:3001/api/eventos-atp?estado=TODOS&limit=5"
curl -sS -w "\nHTTP:%{http_code}\n" -H "Authorization: Bearer $SUP_TOKEN" "http://localhost:3001/api/eventos-atp/52d1ce84-1122-4f11-981d-2be3d0288493/resumen"
```

**Respuestas reales observadas en Re-Test R3:**
```json
// GET /api/dashboard/estadisticas (default y vacíos normalizados) -> HTTP:200
{"totalIncidentes":0,"misionesTotales":0,"filtrosAplicados":{"periodo":"mes_actual","fechaDesde":"2026-12-01","fechaHasta":"2026-12-13","zonaHoraria":"America/Santiago","delegacionId":null,"estado":null,"eventoAtpId":null,"busqueda":null}}

// GET /api/dashboard/estadisticas con filtros H51 (delegacionId + fechaDesde/Hasta + busqueda=INC) -> HTTP:200
{"totalIncidentes":4,"misionesTotales":7,"filtrosAplicados":{"periodo":"personalizado","fechaDesde":"2026-01-01","fechaHasta":"2026-12-31","zonaHoraria":"America/Santiago","delegacionId":"30000000-0000-4000-8000-000000000001","estado":null,"eventoAtpId":null,"busqueda":"INC"}}

// GET /api/dashboard/estadisticas?busqueda=%25 -> HTTP:200
{"totalIncidentes":2,"misionesTotales":0,"filtrosAplicados":{"periodo":"personalizado","fechaDesde":"2026-01-01","fechaHasta":"2026-12-31","zonaHoraria":"America/Santiago","delegacionId":null,"estado":null,"eventoAtpId":null,"busqueda":"%"}}

// GET /api/dashboard/estadisticas (rango invertido / >366d) -> HTTP:400
[{"campo":"fechaDesde","mensaje":"fechaDesde no puede ser posterior a fechaHasta."}]
[{"campo":"fechaHasta","mensaje":"El rango entre fechaDesde y fechaHasta no puede superar los 366 días."}]

// GET /api/dashboard/estadisticas (sin token / Call Center) -> HTTP:401 / HTTP:403
{"message":"Se requiere cabecera de autenticación Authorization: Bearer <token>."}
{"message":"No cuenta con el permiso requerido: dashboard:estadisticas:leer"}

// GET /api/geolocalizacion/posiciones?incluirUltimaPersistida=true&delegacionId= -> HTTP:200
{"message":"Posiciones activas obtenidas exitosamente.","meta":{"total":3,"devueltos":3,"limite":2000,"truncado":false}}

// GET /api/incidentes?vista=supervision (base / vacíos / filtros H51 / fecha invertida)
// Base y vacíos -> HTTP:200 {"meta":{"total":41,...}} | Filtros H51 -> HTTP:200 {"meta":{"total":4,"page":1,"limit":2,"totalPages":2,"hasNext":true,"hasPrev":false}} | Fecha invertida -> HTTP:400

// GET /api/misiones?page=1&limit=2 -> HTTP:200 {"meta":{"total":38,"page":1,"limit":2,"totalPages":19,"hasNext":true,"hasPrev":false}}
// GET /api/incidentes/mapa (vacíos -> 200 total 34 | filtros H51 -> 200 total 4 | % -> 200 total 0)
// GET /api/eventos-atp?estado=TODOS&limit=5 -> HTTP:200 {"meta":{"total":5,"page":1,"limit":5,"totalPages":1,"hasNext":false,"hasPrev":false}}
// GET /api/eventos-atp/52d1ce84-1122-4f11-981d-2be3d0288493/resumen -> HTTP:200 {"message":"Resumen de Evento ATP obtenido exitosamente.",...}
```

---

## 6. Matriz de Trazabilidad de Criterios de Aceptación (CA)

| Criterio de Aceptación (CA) | Casos Asociados | Estado QA (Re-Test R3) | Observaciones Técnicas |
|---|---|:---:|---|
| **CA-1:** Todas las vistas del módulo de supervisión (Dashboard, Incidentes, Misiones y Mapa) deben incorporar una barra de filtros unificada en su cabecera. | `BUG-H51-WEB-01`, `CP-H51-WEB-04`, `CP-H51-WEB-13`, `CP-H51-WEB-14`, `CP-H51-WEB-15` | 🟢 **CUMPLIDO** | Las `4/4` vistas (`/gestion/dashboard`, `/gestion/supervisor/incidentes`, `/gestion/supervisor/misiones` y `/gestion/supervisor/mapa`) existen en `src/app/`, habilitan enlaces activos en `AppSidebar` (`navItems.ts` y `GestionModulosGrid.tsx`), integran `BarraFiltrosSupervisor` + `useFiltrosSupervisor` y están respaldadas en vivo (`HTTP 200`) por `sgrai-api`. |
| **CA-2:** La barra de filtros debe soportar `delegacionId`, `estado`, rango de fechas (desde/hasta), `eventoAtpId` y búsqueda libre (`busqueda`). | `CP-H51-WEB-01`, `CP-H51-WEB-03`, `CP-H51-WEB-04`, `CP-H51-WEB-09`, `CP-H51-WEB-10`, `CP-H51-WEB-11`, `CP-H51-WEB-13`, `CP-H51-WEB-14`, `CP-H51-WEB-15`, `BUG-H51-WEB-04`, `BUG-H51-WEB-05`, `BUG-H51-WEB-07`, `BUG-H51-WEB-08` | 🟢 **CUMPLIDO** | Los 6 criterios están implementados, validados por Zod en `sgrai-api` (incluyendo `normalizarQueryParams` en todas las rutas y `/api/geolocalizacion/posiciones`), saneados en todos los servicios DAL sin `as unknown as` y sincronizados al `100%` con el esquema OpenAPI vivo (`0` diferencias). |
| **CA-3:** Sincronización bidireccional con `URLSearchParams` permitiendo compartir enlaces filtrados o recargar preservando el contexto. | `CP-H51-WEB-01`, `CP-H51-WEB-02`, `CP-H51-WEB-04`, `CP-H51-WEB-08`, `CP-H51-WEB-13`, `CP-H51-WEB-14`, `CP-H51-WEB-15`, `BUG-H51-WEB-03`, `BUG-H51-WEB-05` | 🟢 **CUMPLIDO** | Sincronización bidireccional operativa en las 4 vistas (con `page`/`limit` en Misiones e Incidentes), navegación transversal en `AppSidebar` omitiendo `estado` al cambiar de entidad y conservación intacta al pulsar la ruta activa. |
| **CA-4:** Botón visible `'Limpiar Filtros'` que restablezca todos los parámetros a sus valores por defecto con un clic. | `CP-H51-WEB-05`, `BUG-H51-WEB-05`, `BUG-H51-WEB-08` | 🟢 **CUMPLIDO** | Restablece todos los filtros estándar y `clavesExtrasAlLimpiar` (`tipoMision`, `prioridad`, `tipoAfectacion`), limpia la URL en un clic y ejecuta una sola recarga sin duplicidad en `useMapaIntegralSupervisor`. |
| **CA-5:** Interacción inmediata con tabla y gráficos, aplicando *debounce* en el campo de búsqueda de texto. | `BUG-H51-WEB-02`, `BUG-H51-WEB-06`, `CP-H51-WEB-13`, `CP-H51-WEB-14`, `CP-H51-WEB-15` | 🟢 **CUMPLIDO** | *Debounce* de `300 ms` mediante `filtrosAplicados` en las 4 vistas (Misiones, Incidentes, Dashboard y Mapa) sin ráfagas HTTP por tecla. |
| **CA-6:** Despliegue consistente de `EmptyState` cuando la combinación de filtros no arroja resultados. | `CP-H51-WEB-06`, `BUG-H51-WEB-03`, `BUG-H51-WEB-08` | 🟢 **CUMPLIDO** | `<EmptyState />` institucional con acción directa `"Limpiar Filtros"` en Misiones, Incidentes, Dashboard y Mapa (sumando `<InlineNotice variant="info">` no bloqueante en Mapa cuando solo `incidentes` retorna `0` con otras capas visibles). |
| **CA-7:** Construcción con CSS Modules y tokens institucionales asegurando plena accesibilidad. | `CP-H51-WEB-03`, `CP-H51-WEB-07`, `BUG-H51-WEB-06` | 🟢 **CUMPLIDO** | `BarraFiltrosSupervisor.module.css` usa exclusivamente tokens institucionales (`--radius-none: 0px`), `lucide-react`, `0` emojis, atributos ARIA completos (`role="alert"`, `aria-invalid`, `aria-describedby`), `0` warnings `act(...)` en `BarraFiltrosSupervisor.test.tsx` y `0` imports de `next/font/google`. |
