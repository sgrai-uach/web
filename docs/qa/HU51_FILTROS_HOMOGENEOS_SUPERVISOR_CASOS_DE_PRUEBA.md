# Informe y Matriz de Casos de Prueba (QA): HU-51 — Filtros Homogéneos en Vistas del Supervisor

> **Documento Oficial de Aseguramiento de Calidad (QA) — Frontend Web**  
> **Proyecto:** Sistema de Gestión de Recursos para Atención de Incidentes (SGRAI) — Dirección de Gestión de Riesgos de Desastres, Municipalidad de Valdivia.  
> **Módulo:** Supervisión Estratégica (`sgrai-web` — `/gestion/supervisor/misiones`; vistas transversales proyectadas: `/gestion/dashboard`, `/gestion/supervisor/incidentes` y `/gestion/supervisor/mapa`).  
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
>  
> **Contraparte Backend Evaluada (`sgrai-api` — `feature/h51-filtros-homogeneos-supervisor`):**  
> * `feat(supervision): estandarizar filtros homogéneos H51 en incidentes, misiones e índices 094`  
> * `docs(api): documentar estándar de filtros homogéneos de supervisión (H51)`  
> * `chore(git): integrar origin/feature/h48-listado-misiones-supervisor y resolver conflictos`  
> * `fix(incidentes,misiones,seguridad): resolver observaciones QA H51 en RBAC, zona horaria, query params, busqueda e indices`  
> * `test(h51): agregar pruebas de regresion para BUG-H51-API-01 a BUG-H51-API-06`  
>  
> **Fecha de Auditoría Inicial QA:** 07 de Diciembre de 2026 23:45.  
> **Fecha de Re-Test QA:** 08 de Diciembre de 2026 23:59.  
> **Estado de Certificación:** 🔴 **RECHAZADO EN RE-TEST QA — 5 DEFECTOS CORREGIDOS (`BUG-H51-WEB-02` a `BUG-H51-WEB-06`) y 1 DEFECTO CRÍTICO ABIERTO (`BUG-H51-WEB-01`)**.

---

## 1. Resumen Ejecutivo de Auditoría Técnica y Re-Test

La presente auditoría técnica de aseguramiento de calidad evalúa la implementación original y los commits de corrección de la historia de usuario **HU-51** en la rama `feature/h51-filtros-homogeneos-supervisor` de `sgrai-web`, junto con su contraparte homóloga en `sgrai-api`.

El alcance verificado comprende:
- Contratos tipados, presets de estado y utilitarios puros de serialización/validación sobre `URLSearchParams` en `src/types/supervisorFiltros.ts`.
- Hook compartido `useFiltrosSupervisor` (`src/hooks/useFiltrosSupervisor.ts`) con sincronización bidireccional con `useSearchParams()` / `useRouter().replace()`, *debounce* interno de `300 ms`, limpieza sin resurrección de borrador y validación de rango temporal (máximo `366` días).
- Componente modular `BarraFiltrosSupervisor` (`src/components/supervisor/BarraFiltrosSupervisor.tsx` y `BarraFiltrosSupervisor.module.css`) con CSS Modules, tokens institucionales, `FilterBar`, `FilterSearchInput` (`maxLength={120}`), `FilterSelect` y `ActiveFilterChips`.
- Integración en la vista `/gestion/supervisor/misiones` (`src/app/(gestion)/gestion/supervisor/misiones/page.tsx`) con paginación URL (`page`/`limit`), adaptación de `useMisiones`, `misionesService`, `incidentesService`, `src/types/api-generated.d.ts` y preservación de filtros transversales en `AppSidebar` (`src/components/layout/AppSidebar.tsx`).
- Documentación de arquitectura (`docs/architecture/architecture.md`), catálogo de diseño (`docs/design/components.md`) y manuales (`docs/manuals/H51-filtros-homogeneos-supervisor.md`, `docs/manuals/H48-listado-misiones-supervisor.md`).

### Resultado del Re-Test (`08/12/2026 23:59`)
Los fixes aplicados en `sgrai-web` (`fix(supervisor,incidentes)...` y `test(h51)...`) y en `sgrai-api` (`fix(incidentes,misiones,seguridad)...` y `test(h51)...`) resolvieron integralmente **5 de los 6 defectos** reportados en la ronda inicial:
- **`BUG-H51-WEB-02` (`CORREGIDO`):** `manejarCambioFiltro` dejó de invocar `cambiarPagina(1)` en cada pulsación y `useMisiones.cambiarPagina` cortocircuita cuando `prev.page === nuevaPagina`, restaurando el *debounce* real de `300 ms` verificado con `vi.useFakeTimers()`.
- **`BUG-H51-WEB-03` (`CORREGIDO`):** `SupervisorMisionesPage` lee y sincroniza `page`/`limit` con `URLSearchParams`, y `useMisiones` reinicia `page` a `1` cuando `claveFiltrosExternosSinPagina` cambia sin parámetro explícito de página, eliminando falsos `EmptyState`.
- **`BUG-H51-WEB-04` (`CORREGIDO`):** `incidentesService.listar()` elimina aserciones `as unknown as`, omite parámetros vacíos o compuestos solo por espacios antes de enviar a `apiClient.GET`, expone detalles `400` y utiliza un mensaje RBAC neutro en `403`. En `sgrai-api`, `normalizarQueryParams` respalda adicionalmente los query parameters vacíos en el backend.
- **`BUG-H51-WEB-05` (`CORREGIDO`):** `contarFiltrosSupervisorActivos` respeta `incluirEstado: mostrarEstado`, `BarraFiltrosSupervisor` evita exponer UUIDs crudos de Evento ATP mediante `etiquetaEventoFallback` (`Cargando Evento ATP...` / `Evento ATP seleccionado`), `FilterSearchInput` recibe `maxLength={120}`, `useFiltrosSupervisor` reemplaza `useRef` por estado de render `estadoBusqueda` evitando resurrecciones, y `AppSidebar` preserva la ruta activa y admite query strings en `esRutaModuloSupervision`.
- **`BUG-H51-WEB-06` (`CORREGIDO`):** Se eliminó por completo la advertencia `act(...)` en `BarraFiltrosSupervisor.test.tsx` y se incorporaron casos explícitos en `SupervisorMisionesPage.test.tsx` para debounce de `300 ms`, paginación URL, selección de delegación, remoción individual de chips y bloqueo de fetch por `errorRangoFechas`.
- **`BUG-H51-WEB-01` (`ABIERTO` — Bloqueante de Integración Multi-Vista CA-1):** Aunque en `sgrai-api` se habilitó el acceso de lectura al perfil Supervisor en `GET /api/incidentes` y `GET /api/incidentes/{id}` mediante el permiso `incidentes:leer` (retornando `HTTP 200` en vivo con enmascaramiento PII de informante) y se aclaró el texto de `docs/manuals/H51-filtros-homogeneos-supervisor.md`, en esta rama de `sgrai-web` (`feature/h51-filtros-homogeneos-supervisor`) **3 de las 4 vistas exigidas por el CA-1 (`Dashboard`, `Incidentes` y `Mapa`) continúan ausentes**: `src/app/(gestion)/gestion/supervisor/` solo aloja `misiones/page.tsx`, `navItems.ts` y `GestionModulosGrid.tsx` mantienen `Dashboard` deshabilitado (`disabled: true` / `Próximamente`), y en `sgrai-api` el endpoint `/api/dashboard/estadisticas` continúa respondiendo `HTTP 404` sobre esta rama mientras dichas rutas residen en ramas separadas pendientes de convergencia en `develop`.

| Métrica de Calidad | Auditoría Inicial (`07/12/2026 23:45`) | Re-Test QA (`08/12/2026 23:59`) | Observaciones Verificadas en Re-Test |
|---|---:|---:|---|
| **Total de Ítems en Matriz** | **18** | **18** | 6 Defectos (`BUG-H51-WEB-01` a `BUG-H51-WEB-06`) + 12 Casos (`CP-H51-WEB-01` a `CP-H51-WEB-12`) |
| **Ítems Aprobados / Corregidos** | **12 / 18** (`12 APROBADO`) | **17 / 18** (`5 CORREGIDO` + `12 APROBADO`) | Todos los defectos de lógica, estado, debounce, URL pagination, servicio, UI y pruebas quedaron corregidos |
| **Defectos Abiertos (`ABIERTO`)** | **6** (`1 Crítica, 3 Altas, 1 Media, 1 Baja`) | **1** (`1 Crítica`) | Únicamente `BUG-H51-WEB-01` (ausencia de integración real en `Dashboard`, `Incidentes`, `Mapa` y `404` en `/api/dashboard/estadisticas` dentro de esta rama) |
| **Casos Bloqueados (`BLOQUEADO`)** | **0** | **0** | Sin bloqueos de entorno; PostgreSQL/PostGIS (`5001`), Redis (`6001`) y `sgrai-api` (`3001`) operativos |
| **Tasa de Aprobación Global (% Matriz)** | **66.7%** | **94.4%** | 17 ítems conformes / 18 totales evaluados |
| **Suites Focalizadas H51/H48 (`sgrai-web`)** | **7/7 (45/45 tests)** *(con warning `act`)* | **8/8 (65/65 tests)** | `0` warnings `act(...)` en `BarraFiltrosSupervisor.test.tsx`; incluye `useMisiones.test.ts` en `5.00s` |
| **Filtro Vitest `-t "H51"`** | **6/181 archivos (15 tests)** | **7/181 archivos (26 tests)** | `26 passed \| 1397 skipped (1423)` en `35.94s` |
| **Filtro Vitest `-t "BUG-H51-WEB"`** | **-** | **6/181 archivos (8 tests)** | `8 passed \| 1415 skipped (1423)` en `32.86s` |
| **Regresión Global `sgrai-web` (`npm test -- --run`)** | **181/181 (1405/1405 tests)** | **181/181 (1423/1423 tests)** | 100% aprobado en `47.08s` |
| **Suites H51 `sgrai-api` (Vitest)** | **4/4 (41/41 tests)** | **9/9 (73/73 tests)** | `supervisor-filters.schema`, `incidente-kanban.*`, `063_permiso_incidentes_leer`, `mision-listado.*`, rutas API en `2.19s` |
| **Chequeo de Tipos (`npx tsc --noEmit`)** | **0 errores** | **0 errores** | Exit code `0` |
| **ESLint (archivos H51 y global)** | **0 errores** | **0 errores** | `0` errores y `0` warnings en 15 archivos H51; `5` warnings preexistentes fuera de H51 |
| **Build de Producción (`npx next build --webpack`)** | **Exit code 0** (`52/52`) | **Exit code 0** (`52/52`) | Compilación `20.1s`, TypeScript `7.0s`, `52/52` páginas estáticas en `3.9s` |
| **Paridad OpenAPI (`api-generated.d.ts` vs vivo)** | **0 líneas de diferencia** | **0 líneas de diferencia** | Verificado contra `http://localhost:3001/openapi.json` en vivo tras sincronización H48/H51 |
| **Simulación de Merge (`origin/develop`)** | **0 conflictos** | **0 conflictos** | `git merge-tree --write-tree origin/develop HEAD` con exit code `0` en `web` y `api` |
| **Guía Visual Municipal (`GEMINI.md`)** | **Cumple en componentes H51** | **Cumple íntegramente** | `border-radius: 0px`, tokens CSS, `lucide-react`, `0` emojis y `0` imports de `next/font/google` |

---

## 2. Registro Técnico de Defectos Detectados

| ID Defecto | Título y Descripción Técnica del Defecto | Severidad | Archivo(s) Afectado(s) | Fecha Hallazgo | Estado | Fecha Re-Test | Solución / Commit |
|---|---|:---:|---|:---:|:---:|:---:|---|
| `BUG-H51-WEB-01` | **Cobertura parcial de vistas del módulo Supervisión (CA-1): solo `/gestion/supervisor/misiones` existe en la rama; `Dashboard`, `Incidentes` y `Mapa` no están integrados.** En el Re-Test, `sgrai-api` corrigió el acceso RBAC de lectura en `GET /api/incidentes` y `GET /api/incidentes/{id}` mediante `incidentes:leer` (retornando `HTTP 200` real para `supervisor@valdivia.cl` con PII enmascarado) y `H51-filtros-homogeneos-supervisor.md` acotó la documentación de alcance a Misiones más el contrato compartido. No obstante, en esta rama de `sgrai-web`, `src/app/(gestion)/gestion/supervisor/` continúa conteniendo exclusivamente `misiones/page.tsx`; `Dashboard` (`navItems.ts` líneas 94–101 y `GestionModulosGrid.tsx` líneas 180–205) permanece `disabled: true` (`Próx.` / `Próximamente`); `Incidentes` y `Mapa` no existen en esta rama; `docs/architecture/architecture.md` (línea 141) documenta las 4 rutas compartiendo la infraestructura; y `GET /api/dashboard/estadisticas` en `sgrai-api` retorna `404` sobre esta rama. | Crítica | `src/app/(gestion)/gestion/supervisor/`, `src/components/layout/navItems.ts`, `src/components/gestion/GestionModulosGrid.tsx`, `docs/architecture/architecture.md` | 07/12/2026 23:45 | `ABIERTO` | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H51-WEB-02` | **Anulación efectiva del *debounce* de búsqueda en `SupervisorMisionesPage` y `useMisiones` al invocar `cambiarPagina(1)` en cada pulsación de tecla.** En `page.tsx` se invocaba `cambiarPagina(1)` dentro de `manejarCambioFiltro` en cada tecla emitida por `FilterSearchInput` (`debounceBusquedaMs={0}`), y `useMisiones.cambiarPagina` creaba `{ ...prev, page: 1 }` sin cortocircuitar si ya se encontraba en página 1. **Verificación Re-Test:** `manejarCambioFiltro` ahora solo delega a `actualizarFiltro`, `useMisiones.cambiarPagina` retorna `prev` cuando `prev.page === nuevaPagina` (y `cambiarLimite` cortocircuita en igualdad), y tanto `useMisiones.test.ts` como `SupervisorMisionesPage.test.tsx` (`vi.useFakeTimers()`) confirman `0` peticiones tras 7 pulsaciones antes de `300 ms` y `1` única consulta al vencer los `300 ms`. | Alta | `src/app/(gestion)/gestion/supervisor/misiones/page.tsx`, `src/hooks/useMisiones.ts`, `src/components/supervisor/BarraFiltrosSupervisor.tsx` | 07/12/2026 23:45 | `CORREGIDO` | 08/12/2026 23:59 | fix(supervisor,incidentes): resolver observaciones QA H51 en debounce, paginacion URL, incidentesService y barra de filtros |
| `BUG-H51-WEB-03` | **Desincronización de paginación (`page`/`limit`) respecto a `URLSearchParams` y falso `EmptyState` tras cambios de historial o enlaces.** `SupervisorMisionesPage` mantenía `page`/`limit` solo en el `useState` local de `useMisiones`, preservando `page = 2` ante navegación Atrás/Adelante o reemplazo externo de filtros en URL. **Verificación Re-Test:** `SupervisorMisionesPage` parsea y sincroniza `page` y `limit` (`[10, 20, 50]`) en `URLSearchParams`, `useMisiones` detecta variaciones de `claveFiltrosExternosSinPagina` reiniciando `page` a `1` cuando `filtrosExternos.page === undefined`, y `SupervisorMisionesPage.test.tsx` comprueba ausencia de falsos `EmptyState` al actualizar filtros en URL tras estar en página `2`. | Alta | `src/app/(gestion)/gestion/supervisor/misiones/page.tsx`, `src/hooks/useMisiones.ts` | 07/12/2026 23:45 | `CORREGIDO` | 08/12/2026 23:59 | fix(supervisor,incidentes): resolver observaciones QA H51 en debounce, paginacion URL, incidentesService y barra de filtros |
| `BUG-H51-WEB-04` | **`incidentesService.listar()` enviaba cadenas vacías (`""`) en parámetros H51, conservaba `as unknown as`, descartaba detalles `400` y restringía el texto `403` al Encargado.** **Verificación Re-Test:** `incidentesService.ts` tipa `ListarIncidentesQuery` directo desde `paths['/api/incidentes']['get']['parameters']['query']`, construye `queryLimpio` aplicando `.trim()` y omitiendo cadenas vacías/blancas, propaga `errors[0].mensaje` o `message` en `400` y emite mensaje RBAC neutro en `403`. Verificado en `incidentesService.test.ts` (`12/12`) y en vivo contra `GET /api/incidentes?delegacionId=&fechaDesde=&busqueda=` (`HTTP 200` para Supervisor y Encargado). | Alta | `src/services/incidentesService.ts` | 07/12/2026 23:45 | `CORREGIDO` | 08/12/2026 23:59 | fix(supervisor,incidentes): resolver observaciones QA H51 en debounce, paginacion URL, incidentesService y barra de filtros |
| `BUG-H51-WEB-05` | **Inconsistencias de contador con `mostrarEstado={false}`, UUID crudo de Evento ATP, falta de `maxLength={120}`, resurrección de borrador de búsqueda y pérdida de `estado` al pulsar ruta activa en `AppSidebar`.** **Verificación Re-Test:** `contarFiltrosSupervisorActivos` recibe `{ incluirEstado: mostrarEstado }`; `BarraFiltrosSupervisor` muestra `'Cargando Evento ATP...'` o `'Evento ATP seleccionado'` en select y chips cuando falta el nombre y pasa `maxLength={120}` a `FilterSearchInput`; `useFiltrosSupervisor` adopta el patrón de estado de render `estadoBusqueda` evitando el efecto secundario de `useRef`; `esRutaModuloSupervision` limpia `?` y `#`; y `AppSidebar` solo aplica `construirUrlSupervisorConFiltros` cuando `pathname !== item.href`. Validado en `BarraFiltrosSupervisor.test.tsx`, `useFiltrosSupervisor.test.ts` y `AppSidebar.test.tsx`. | Media | `src/components/supervisor/BarraFiltrosSupervisor.tsx`, `src/components/common/filters/FilterSearchInput.tsx`, `src/hooks/useFiltrosSupervisor.ts`, `src/components/layout/AppSidebar.tsx`, `src/types/supervisorFiltros.ts` | 07/12/2026 23:45 | `CORREGIDO` | 08/12/2026 23:59 | fix(supervisor,incidentes): resolver observaciones QA H51 en debounce, paginacion URL, incidentesService y barra de filtros |
| `BUG-H51-WEB-06` | **Advertencia `act(...)` en `BarraFiltrosSupervisor.test.tsx` y brechas de cobertura para selectores, chips individuales, debounce y bloqueo por rango de fechas inválido.** **Verificación Re-Test:** `BarraFiltrosSupervisor.test.tsx` espera la resolución asíncrona de `ATP-2026-001` mediante `waitFor`, eliminando `100%` de los warnings `act(...)`; `SupervisorMisionesPage.test.tsx` suma casos específicos para debounce sin ráfagas, sincronización URL de `page`/`limit`, selección de delegación, remoción individual de chip (`Quitar filtro de delegación`) y bloqueo de consulta ante `errorRangoFechas`. | Baja | `src/components/supervisor/__tests__/BarraFiltrosSupervisor.test.tsx`, `src/components/supervisor/misiones/__tests__/SupervisorMisionesPage.test.tsx` | 07/12/2026 23:45 | `CORREGIDO` | 08/12/2026 23:59 | test(h51): eliminar warning act y agregar pruebas de regresion para BUG-H51-WEB-02 a BUG-H51-WEB-06 |

---

## 3. Matriz Consolidada de Casos de Prueba (13 Columnas)

| ID Caso | Título del Caso de Prueba | Tipo de Prueba | Nivel | Prioridad | Precondición | Datos de Prueba (Payload / Headers / Query) | Resultado Esperado | Resultado Obtenido | Estado | Fecha / Hora Ejecución | Fecha / Hora Re-Test | Solución / Commit |
|---|---|---|---|---|---|---|---|---|:---:|:---:|:---:|---|
| `BUG-H51-WEB-01` | Integración de `useFiltrosSupervisor` y `BarraFiltrosSupervisor` en las 4 vistas del módulo Supervisión (`Dashboard`, `Incidentes`, `Misiones`, `Mapa`) y disponibilidad de sus rutas/endpoints (CA-1) | Integración / Cobertura | Sistema / Rutas | Crítica | Rama `feature/h51-filtros-homogeneos-supervisor` en `sgrai-web` y `sgrai-api` | Rutas `/gestion/dashboard`, `/gestion/supervisor/incidentes`, `/gestion/supervisor/misiones`, `/gestion/supervisor/mapa`; `GET /api/dashboard/estadisticas` y `GET /api/incidentes` con JWT Supervisor | Las 4 vistas existen en `src/app/`, habilitan enlaces activos en `AppSidebar` (`navItems.ts`) e integran `BarraFiltrosSupervisor` + `useFiltrosSupervisor`, con endpoints respondiendo `200 OK` al Supervisor | `GET /api/incidentes` e `/api/incidentes/{id}` ya retornan `200 OK` al Supervisor con PII enmascarado; sin embargo, en esta rama de `sgrai-web` solo existe `/gestion/supervisor/misiones` (`Dashboard` sigue `disabled: true` en `navItems.ts`, `Incidentes` y `Mapa` siguen ausentes y `GET /api/dashboard/estadisticas` retorna `404`) | **ABIERTO** | 07/12/2026 23:45 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H51-WEB-02` | Debounce de 300 ms en búsqueda libre sin disparos inmediatos hacia `GET /api/misiones` en `SupervisorMisionesPage` (CA-5) | Rendimiento / Reactividad | UI / Hook | Alta | Vista `/gestion/supervisor/misiones` renderizada con `useFiltrosSupervisor` y `useMisiones` | Pulsaciones sucesivas `P`, `i`, `c`, `a`, `r`, `t`, `e` en `Búsqueda libre` antes de 300 ms | `misionesService.listar` no se invoca por cada carácter; se ejecuta una sola consulta tras 300 ms con `busqueda='Picarte'` y `page=1` | Corregido: `manejarCambioFiltro` omite `cambiarPagina(1)` y `useMisiones.cambiarPagina` cortocircuita en `page=1`; `SupervisorMisionesPage.test.tsx` (`vi.useFakeTimers()`) confirma `0` llamadas antes de 300 ms y `1` sola llamada con `busqueda: 'Picarte'` tras 300 ms | **CORREGIDO** | 07/12/2026 23:45 | 08/12/2026 23:59 | fix(supervisor,incidentes): resolver observaciones QA H51 en debounce, paginacion URL, incidentesService y barra de filtros |
| `BUG-H51-WEB-03` | Sincronización de paginación (`page`/`limit`) y reinicio de página ante cambios externos de `URLSearchParams` en `SupervisorMisionesPage` (CA-3) | Funcional / Navegación | UI / Hook | Alta | Usuario avanza a página 2 (`page=2` en URL) y cambia filtros mediante historial o enlace externo sin `?page=` | Cambio de `?page=2` a `?estado=EN_CURSO` en `useSearchParams()` | `page` se reinicia a `1` al variar `claveFiltrosExternosSinPagina` y `page`/`limit` persisten en URL evitando falsos `EmptyState` | Corregido: `SupervisorMisionesPage` sincroniza `page` y `limit` con `URLSearchParams` y `useMisiones` reinicia `page=1` al cambiar filtros externos; `SupervisorMisionesPage.test.tsx` valida transición desde página 2 sin falso `EmptyState` | **CORREGIDO** | 07/12/2026 23:45 | 08/12/2026 23:59 | fix(supervisor,incidentes): resolver observaciones QA H51 en debounce, paginacion URL, incidentesService y barra de filtros |
| `BUG-H51-WEB-04` | Sanitización de query parameters vacíos (`""`), tipado OpenAPI sin cast forzado y manejo `400`/`403` en `incidentesService.listar()` | Contrato API / Integración | Service / DAL | Alta | Invocación de `incidentesService.listar()` con campos vacíos o en blanco y prueba viva con `?delegacionId=&fechaDesde=&busqueda=` | `{ delegacionId: '', fechaDesde: '   ', busqueda: '' }` y respuesta `400` / `403` | Omite parámetros vacíos o en blanco de la consulta, prescinde de `as unknown as`, expone detalle `400` y emite mensaje RBAC neutro en `403` | Corregido: `incidentesService.test.ts` (`12/12`) verifica limpieza de query, mensaje `400` y texto neutro `403`; en vivo contra `sgrai-api`, `GET /api/incidentes?delegacionId=&fechaDesde=&busqueda=` retorna `HTTP 200` | **CORREGIDO** | 07/12/2026 23:45 | 08/12/2026 23:59 | fix(supervisor,incidentes): resolver observaciones QA H51 en debounce, paginacion URL, incidentesService y barra de filtros |
| `BUG-H51-WEB-05` | Consistencia de contador con `mostrarEstado={false}`, etiquetas legibles de Evento ATP, límite `120` chars en input, limpieza de borrador y clic en ruta activa de `AppSidebar` | Usabilidad / Estado / UI | Componente / Hook | Media | `BarraFiltrosSupervisor` con `mostrarEstado={false}` y `?estado=EN_CURSO`; ATP en carga/no hallado; input 120 chars; ruta activa en `AppSidebar` | `mostrarEstado={false}` + `estado='EN_CURSO'`; `eventoAtpId` sin catálogo; `maxLength`; cambio y retorno de URL en `busqueda`; clic en ruta activa | Ignora `estado` oculto en contador, muestra fallback legible en lugar de UUID crudo, aplica `maxLength={120}`, limpia borrador descartado y conserva `estado` en clic sobre ruta activa | Corregido: verificado en `BarraFiltrosSupervisor.test.tsx` (`"Cargando Evento ATP..."`, `"Evento ATP seleccionado"`, `maxLength="120"`, contador excluye estado oculto), `useFiltrosSupervisor.test.ts` (no resurrección) y `AppSidebar.test.tsx` (clic activo conserva URL) | **CORREGIDO** | 07/12/2026 23:45 | 08/12/2026 23:59 | fix(supervisor,incidentes): resolver observaciones QA H51 en debounce, paginacion URL, incidentesService y barra de filtros |
| `BUG-H51-WEB-06` | Eliminación de warning `act(...)` en `BarraFiltrosSupervisor.test.tsx` y cobertura de selectores, chips individuales, debounce y error de rango en página | Calidad de Pruebas | Suite Vitest | Baja | Ejecución de suites Vitest en `src/components/supervisor/` y `misiones/` | `npx vitest run src/components/supervisor/__tests__/BarraFiltrosSupervisor.test.tsx` y `SupervisorMisionesPage.test.tsx` | `0` warnings `act(...)` en `stderr` y pruebas explícitas para selectores, remoción individual de chip, debounce y bloqueo por rango inválido | Corregido: `8/8` suites (`65/65` tests en `5.00s`) ejecutan con `0` warnings `act(...)` en `BarraFiltrosSupervisor.test.tsx` (`3/3`) y `SupervisorMisionesPage.test.tsx` (`11/11`) cubre todos los escenarios solicitados | **CORREGIDO** | 07/12/2026 23:45 | 08/12/2026 23:59 | test(h51): eliminar warning act y agregar pruebas de regresion para BUG-H51-WEB-02 a BUG-H51-WEB-06 |
| `CP-H51-WEB-01` | Parseo y saneamiento defensivo de parámetros válidos y corruptos desde `URLSearchParams` en `parsearFiltrosSupervisorDesdeSearchParams` (CA-2, CA-3) | Pruebas Unitarias | Utilidad / Tipos | Crítica | Suite `useFiltrosSupervisor.test.ts` | `delegacionId=3000...0001&estado=en_curso&fechaDesde=2026-10-01&fechaHasta=2026-10-31&eventoAtpId=5000...0001&busqueda=%20Picarte%20`; luego valores corruptos (`no-uuid`, `2026-02-30`, `INVALIDO`) | Normaliza `estado` a mayúsculas, recorta `busqueda` y reemplaza valores corruptos o fechas inexistentes por cadena vacía sin lanzar excepciones | Re-Test aprobado en `useFiltrosSupervisor.test.ts` (`6/6` tests aprobados): parsea valores válidos y retorna `FILTROS_SUPERVISOR_VACIOS` ante entradas corruptas | **APROBADO** | 07/12/2026 23:45 | 08/12/2026 23:59 | feat(supervisor): implementar hook useFiltrosSupervisor y BarraFiltrosSupervisor con URLSearchParams (H51) |
| `CP-H51-WEB-02` | Serialización en `serializarFiltrosSupervisorASearchParams` preservando parámetros propios de vista y reiniciando `page` (CA-3) | Pruebas Unitarias | Utilidad / Tipos | Alta | Suite `useFiltrosSupervisor.test.ts` | Base `'tipoMision=PREVENCION&page=4&limit=20'` con `{ reiniciarPagina: true }` y filtros H51 parciales | Mantiene `tipoMision` y `limit`, elimina `page`, escribe criterios no vacíos y elimina claves vacías | Re-Test aprobado en `useFiltrosSupervisor.test.ts`: preserva `tipoMision=PREVENCION` y `limit=20`, elimina `page` y `fechaHasta` | **APROBADO** | 07/12/2026 23:45 | 08/12/2026 23:59 | feat(supervisor): implementar hook useFiltrosSupervisor y BarraFiltrosSupervisor con URLSearchParams (H51) |
| `CP-H51-WEB-03` | Validación en cliente de rango de fechas (`fechaDesde <= fechaHasta` y máximo `366` días) y alerta accesible `role="alert"` en `BarraFiltrosSupervisor` (CA-2, CA-7) | Pruebas Unitarias / A11y | Utilidad / UI | Alta | Render de `BarraFiltrosSupervisor` con `fechaDesde > fechaHasta` o rango > 366 días | `('2026-10-01','2026-10-31')`, `('2026-11-10','2026-11-01')`, `('2025-01-01','2026-01-03')` | Retorna mensaje descriptivo ante rango invertido o > 366 días, muestra `role="alert"` y aplica `aria-invalid="true"` + `aria-describedby` en ambos inputs de fecha | Re-Test aprobado en `useFiltrosSupervisor.test.ts`, `BarraFiltrosSupervisor.test.tsx` (`3/3`) y `SupervisorMisionesPage.test.tsx` (`11/11`): alerta `role="alert"` visible y bloqueo efectivo de fetch | **APROBADO** | 07/12/2026 23:45 | 08/12/2026 23:59 | feat(supervisor): implementar hook useFiltrosSupervisor y BarraFiltrosSupervisor con URLSearchParams (H51) |
| `CP-H51-WEB-04` | Inicialización bidireccional desde enlace compartido en `/gestion/supervisor/misiones` y consulta a `misionesService.listar` (CA-2, CA-3) | Integración / UI | Página / Vista | Crítica | Usuario con permiso `misiones:leer` accede a URL con filtros precargados | `?delegacionId=3000...0003&estado=CANCELADA&fechaDesde=2026-10-01&fechaHasta=2026-10-31&eventoAtpId=5000...0001&busqueda=Collico&tipoMision=RECUPERACION` | Pobla los controles de cabecera con los valores de la URL e invoca `misionesService.listar` con todos los filtros activos combinados | Re-Test aprobado en `SupervisorMisionesPage.test.tsx` (`11/11` tests en `3636ms`): inputs muestran valores de URL y `misionesService.listar` recibe los parámetros completos y paginación sincronizada | **APROBADO** | 07/12/2026 23:45 | 08/12/2026 23:59 | fix(supervisor,incidentes): resolver observaciones QA H51 en debounce, paginacion URL, incidentesService y barra de filtros |
| `CP-H51-WEB-05` | Botón visible `"Limpiar Filtros"` restableciendo filtros estándar y adicionales (`tipoMision`) y limpiando la URL en un clic (CA-4) | Funcional / UX | Hook / Página | Crítica | Filtros estándar y `tipoMision` activos en `/gestion/supervisor/misiones` | Clic sobre botón `Limpiar Filtros` | Restablece todos los filtros a valores por defecto, limpia `tipoMision` y ejecuta `router.replace('/gestion/supervisor/misiones', { scroll: false })` | Re-Test aprobado en `useFiltrosSupervisor.test.ts`, `BarraFiltrosSupervisor.test.tsx` y `SupervisorMisionesPage.test.tsx`: URL restablecida a ruta base limpia en un clic | **APROBADO** | 07/12/2026 23:45 | 08/12/2026 23:59 | feat(supervisor): implementar hook useFiltrosSupervisor y BarraFiltrosSupervisor con URLSearchParams (H51) |
| `CP-H51-WEB-06` | Despliegue consistente de `<EmptyState />` institucional en `SupervisorMisionesTabla` ante 0 resultados y ocultamiento de `<Pagination />` (CA-6) | Funcional / UI | Componente / Tabla | Alta | Consulta de misiones devuelve `data: []` y `total: 0` (con y sin filtros activos) | `meta: { total: 0, page: 1, limit: 20, totalPages: 0 }` | Renderiza `<EmptyState />` institucional (con botón `"Limpiar filtros"` si `hayFiltrosActivos = true`) y oculta el paginador | Re-Test aprobado en `SupervisorMisionesPage.test.tsx` (`11/11` tests): muestra `<EmptyState />` ante 0 resultados reales y evita falsos vacíos al cambiar filtros desde página > 1 | **APROBADO** | 07/12/2026 23:45 | 08/12/2026 23:59 | fix(supervisor): resolver observaciones de QA H48 en listado, drawer, socket y pruebas |
| `CP-H51-WEB-07` | Conformidad visual municipal (`GEMINI.md`) y accesibilidad de `BarraFiltrosSupervisor`: CSS Modules, `border-radius: 0px`, `lucide-react`, 0 emojis y sin `next/font/google` (CA-7) | Estándar UI / A11y | Estático / UI | Media | Inspección de `BarraFiltrosSupervisor.tsx`, `BarraFiltrosSupervisor.module.css` y escaneo global del código fuente | `grep -rn "next/font/google" src` y validación en `BarraFiltrosSupervisor.test.tsx` | Cero emojis, cero `next/font/google`, esquinas rectas `0px`, tokens institucionales (`--color-primary-teal`, `--color-danger`) e íconos `lucide-react` | Re-Test aprobado: `grep` retorna `OK: sin Google Fonts`, `BarraFiltrosSupervisor.test.tsx` valida ausencia de emojis y accesibilidad con `0` warnings `act(...)` | **APROBADO** | 07/12/2026 23:45 | 08/12/2026 23:59 | feat(supervisor): implementar hook useFiltrosSupervisor y BarraFiltrosSupervisor con URLSearchParams (H51) |
| `CP-H51-WEB-08` | Construcción de enlaces entre vistas del módulo en `construirUrlSupervisorConFiltros` y `AppSidebar` preservando filtros transversales y omitiendo `estado` | Pruebas Unitarias / Navegación | Utilidad / Sidebar | Alta | Usuario simulado en `/gestion/supervisor/incidentes` y en `/gestion/dashboard?tab=1` con filtros + `estado` en URL | Query `?delegacionId=3000...0001&estado=EN_ATENCION&fechaDesde=2026-10-01&busqueda=Picarte`; clic en enlace destino y en enlace activo | Propaga filtros transversales y omite `estado` al cambiar de ruta; admite query strings en rutas y conserva URL en clic activo | Re-Test aprobado en `useFiltrosSupervisor.test.ts` (`6/6`) y `AppSidebar.test.tsx` (`8/8`): propaga filtros transversales entre rutas y mantiene URL al pulsar el enlace activo | **APROBADO** | 07/12/2026 23:45 | 08/12/2026 23:59 | fix(supervisor,incidentes): resolver observaciones QA H51 en debounce, paginacion URL, incidentesService y barra de filtros |
| `CP-H51-WEB-09` | Propagación y saneamiento de filtros H51 en `misionesService.listar()` e `incidentesService.listar()` sin cadenas vacías | Pruebas Unitarias | Service / DAL | Alta | Suites `misionesService.test.ts` (`15`) e `incidentesService.test.ts` (`12`) con `apiClient.GET` mockeado | `delegacionId`, `estado`, `fechaDesde`, `fechaHasta`, `eventoAtpId`, `busqueda`, más campos `""` y `'   '` | Ambas funciones remiten los parámetros válidos a `apiClient.GET`, omiten vacíos/espacios y prescinden de aserciones `as unknown as` | Re-Test aprobado en `misionesService.test.ts` (`15/15`) e `incidentesService.test.ts` (`12/12`): sanean vacíos en ambos servicios y propagan `400`/`403` correctamente | **APROBADO** | 07/12/2026 23:45 | 08/12/2026 23:59 | fix(supervisor,incidentes): resolver observaciones QA H51 en debounce, paginacion URL, incidentesService y barra de filtros |
| `CP-H51-WEB-10` | Validación en vivo de endpoints `GET /api/misiones`, `GET /api/incidentes`, `GET /api/incidentes/{id}` y `GET /api/eventos-atp`: filtros H51 (`200`), params vacíos (`200`), errores Zod (`400`), escape `ILIKE`, PII masking y RBAC (`401`/`403`) | Contrato / Seguridad | API en Vivo (cURL) | Crítica | Servicio `sgrai-api` activo en `http://localhost:3001` y PostgreSQL en puerto `5001` | Tokens JWT `supervisor@valdivia.cl`, `encargado@valdivia.cl`, `callcenter@valdivia.cl`; queries válidas, vacías e inválidas (`2026-02-30`, rango invertido, >366 días, `%`) | `GET /api/incidentes`, `GET /api/incidentes/{id}`, `GET /api/misiones` y `GET /api/eventos-atp` retornan `200 OK` al Supervisor con PII enmascarado; queries vacías normalizan a `200`; `400`, `401` y `403` consistentes | Re-Test aprobado vía consultas HTTP en vivo: Supervisor recibe `200 OK` en `/api/incidentes` (`41` total, `4` filtrados), `/api/incidentes/{id}` (`rut: 21.***.***-1`, `telefono: +56 9 **** 4567`, `asteriskCallId: null`), `/api/misiones` (`38` total, `13` filtrados, `0` con `%`) y `/api/eventos-atp` (`5` total); params vacíos retornan `200 OK`; `400` en 3 casos de fecha, `401` sin token y `403` para Call Center | **APROBADO** | 07/12/2026 23:45 | 08/12/2026 23:59 | fix(incidentes,misiones,seguridad): resolver observaciones QA H51 en RBAC, zona horaria, query params, busqueda e indices |
| `CP-H51-WEB-11` | Paridad exacta de `src/types/api-generated.d.ts` frente al OpenAPI vivo e índices PostgreSQL en migración `094` | Contrato / Esquema BD | Tipos / Migración | Alta | `sgrai-api` exponiendo `GET /openapi.json` e inspección de migración `094_indices_filtros_homogeneos_supervisor.ts` | `npx openapi-typescript http://localhost:3001/openapi.json -o /tmp/h51-openapi-retest.d.ts` y `diff -u` | `0` diferencias entre OpenAPI vivo y `src/types/api-generated.d.ts`, e índices compuestos creados de forma idempotente (`IF NOT EXISTS`) | Re-Test aprobado: `diff -u` arroja `0` líneas de diferencia tras integrar H48 y sincronizar tipos OpenAPI | **APROBADO** | 07/12/2026 23:45 | 08/12/2026 23:59 | chore(git): integrar origin/feature/h48-listado-misiones-supervisor y sincronizar tipos OpenAPI |
| `CP-H51-WEB-12` | Regresión completa `sgrai-web` (`181` suites / `1423` tests), pruebas `sgrai-api` (`9` suites / `73` tests), `tsc`, `eslint`, `next build` (`52/52`) y convergencia con `origin/develop` | Regresión / Build / Git | Repositorio | Crítica | Ejecución integral de scripts de calidad y simulación de merge en `feature/h51-filtros-homogeneos-supervisor` | `npm test -- --run`, `npx tsc --noEmit`, `npm run lint`, `npx next build --webpack`, `git merge-tree --write-tree origin/develop HEAD` | 100% de pruebas, compilación TypeScript, ESLint (`0` errores), build webpack (`52/52` rutas) y merge sin conflictos en `web` y `api` | Re-Test aprobado: `181/181` suites web (`1423/1423` tests en `47.08s`) y `9/9` suites API (`73/73` tests en `2.19s`) aprobadas; `tsc` = 0 errores; `eslint` = 0 errores; `next build` = 52/52 rutas; `merge-tree` = 0 conflictos | **APROBADO** | 07/12/2026 23:45 | 08/12/2026 23:59 | test(h51): eliminar warning act y agregar pruebas de regresion para BUG-H51-WEB-02 a BUG-H51-WEB-06 |

---

## 4. Bloque TSV

```tsv
ID Caso	Título del Caso de Prueba	Tipo de Prueba	Nivel	Prioridad	Precondición	Datos de Prueba (Payload / Headers / Query)	Resultado Esperado	Resultado Obtenido	Estado	Fecha / Hora Ejecución	Fecha / Hora Re-Test	Solución / Commit
BUG-H51-WEB-01	Integración de useFiltrosSupervisor y BarraFiltrosSupervisor en las 4 vistas del módulo Supervisión (Dashboard, Incidentes, Misiones, Mapa) y disponibilidad de sus rutas/endpoints (CA-1)	Integración / Cobertura	Sistema / Rutas	Crítica	Rama feature/h51-filtros-homogeneos-supervisor en sgrai-web y sgrai-api	Rutas /gestion/dashboard, /gestion/supervisor/incidentes, /gestion/supervisor/misiones, /gestion/supervisor/mapa; GET /api/dashboard/estadisticas y GET /api/incidentes con JWT Supervisor	Las 4 vistas existen en src/app/, habilitan enlaces activos en AppSidebar (navItems.ts) e integran BarraFiltrosSupervisor + useFiltrosSupervisor, con endpoints respondiendo 200 OK al Supervisor	GET /api/incidentes e /api/incidentes/{id} ya retornan 200 OK al Supervisor con PII enmascarado; sin embargo, en esta rama de sgrai-web solo existe /gestion/supervisor/misiones (Dashboard sigue disabled: true en navItems.ts, Incidentes y Mapa siguen ausentes y GET /api/dashboard/estadisticas retorna 404)	ABIERTO	07/12/2026 23:45	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H51-WEB-02	Debounce de 300 ms en búsqueda libre sin disparos inmediatos hacia GET /api/misiones en SupervisorMisionesPage (CA-5)	Rendimiento / Reactividad	UI / Hook	Alta	Vista /gestion/supervisor/misiones renderizada con useFiltrosSupervisor y useMisiones	Pulsaciones sucesivas P, i, c, a, r, t, e en Búsqueda libre antes de 300 ms	misionesService.listar no se invoca por cada carácter; se ejecuta una sola consulta tras 300 ms con busqueda='Picarte' y page=1	Corregido: manejarCambioFiltro omite cambiarPagina(1) y useMisiones.cambiarPagina cortocircuita en page=1; SupervisorMisionesPage.test.tsx (vi.useFakeTimers()) confirma 0 llamadas antes de 300 ms y 1 sola llamada con busqueda: 'Picarte' tras 300 ms	CORREGIDO	07/12/2026 23:45	08/12/2026 23:59	fix(supervisor,incidentes): resolver observaciones QA H51 en debounce, paginacion URL, incidentesService y barra de filtros
BUG-H51-WEB-03	Sincronización de paginación (page/limit) y reinicio de página ante cambios externos de URLSearchParams en SupervisorMisionesPage (CA-3)	Funcional / Navegación	UI / Hook	Alta	Usuario avanza a página 2 (page=2 en URL) y cambia filtros mediante historial o enlace externo sin ?page=	Cambio de ?page=2 a ?estado=EN_CURSO en useSearchParams()	page se reinicia a 1 al variar claveFiltrosExternosSinPagina y page/limit persisten en URL evitando falsos EmptyState	Corregido: SupervisorMisionesPage sincroniza page y limit con URLSearchParams y useMisiones reinicia page=1 al cambiar filtros externos; SupervisorMisionesPage.test.tsx valida transición desde página 2 sin falso EmptyState	CORREGIDO	07/12/2026 23:45	08/12/2026 23:59	fix(supervisor,incidentes): resolver observaciones QA H51 en debounce, paginacion URL, incidentesService y barra de filtros
BUG-H51-WEB-04	Sanitización de query parameters vacíos (""), tipado OpenAPI sin cast forzado y manejo 400/403 en incidentesService.listar()	Contrato API / Integración	Service / DAL	Alta	Invocación de incidentesService.listar() con campos vacíos o en blanco y prueba viva con ?delegacionId=&fechaDesde=&busqueda=	{ delegacionId: '', fechaDesde: '   ', busqueda: '' } y respuesta 400 / 403	Omite parámetros vacíos o en blanco de la consulta, prescinde de as unknown as, expone detalle 400 y emite mensaje RBAC neutro en 403	Corregido: incidentesService.test.ts (12/12) verifica limpieza de query, mensaje 400 y texto neutro 403; en vivo contra sgrai-api, GET /api/incidentes?delegacionId=&fechaDesde=&busqueda= retorna HTTP 200	CORREGIDO	07/12/2026 23:45	08/12/2026 23:59	fix(supervisor,incidentes): resolver observaciones QA H51 en debounce, paginacion URL, incidentesService y barra de filtros
BUG-H51-WEB-05	Consistencia de contador con mostrarEstado=false, etiquetas legibles de Evento ATP, límite 120 chars en input, limpieza de borrador y clic en ruta activa de AppSidebar	Usabilidad / Estado / UI	Componente / Hook	Media	BarraFiltrosSupervisor con mostrarEstado=false y ?estado=EN_CURSO; ATP en carga/no hallado; input 120 chars; ruta activa en AppSidebar	mostrarEstado=false + estado='EN_CURSO'; eventoAtpId sin catálogo; maxLength; cambio y retorno de URL en busqueda; clic en ruta activa	Ignora estado oculto en contador, muestra fallback legible en lugar de UUID crudo, aplica maxLength=120, limpia borrador descartado y conserva estado en clic sobre ruta activa	Corregido: verificado en BarraFiltrosSupervisor.test.tsx ("Cargando Evento ATP...", "Evento ATP seleccionado", maxLength="120", contador excluye estado oculto), useFiltrosSupervisor.test.ts (no resurrección) y AppSidebar.test.tsx (clic activo conserva URL)	CORREGIDO	07/12/2026 23:45	08/12/2026 23:59	fix(supervisor,incidentes): resolver observaciones QA H51 en debounce, paginacion URL, incidentesService y barra de filtros
BUG-H51-WEB-06	Eliminación de warning act(...) en BarraFiltrosSupervisor.test.tsx y cobertura de selectores, chips individuales, debounce y error de rango en página	Calidad de Pruebas	Suite Vitest	Baja	Ejecución de suites Vitest en src/components/supervisor/ y misiones/	npx vitest run src/components/supervisor/__tests__/BarraFiltrosSupervisor.test.tsx y SupervisorMisionesPage.test.tsx	0 warnings act(...) en stderr y pruebas explícitas para selectores, remoción individual de chip, debounce y bloqueo por rango inválido	Corregido: 8/8 suites (65/65 tests en 5.00s) ejecutan con 0 warnings act(...) en BarraFiltrosSupervisor.test.tsx (3/3) y SupervisorMisionesPage.test.tsx (11/11) cubre todos los escenarios solicitados	CORREGIDO	07/12/2026 23:45	08/12/2026 23:59	test(h51): eliminar warning act y agregar pruebas de regresion para BUG-H51-WEB-02 a BUG-H51-WEB-06
CP-H51-WEB-01	Parseo y saneamiento defensivo de parámetros válidos y corruptos desde URLSearchParams en parsearFiltrosSupervisorDesdeSearchParams (CA-2, CA-3)	Pruebas Unitarias	Utilidad / Tipos	Crítica	Suite useFiltrosSupervisor.test.ts	delegacionId=3000...0001&estado=en_curso&fechaDesde=2026-10-01&fechaHasta=2026-10-31&eventoAtpId=5000...0001&busqueda=%20Picarte%20; luego valores corruptos (no-uuid, 2026-02-30, INVALIDO)	Normaliza estado a mayúsculas, recorta busqueda y reemplaza valores corruptos o fechas inexistentes por cadena vacía sin lanzar excepciones	Re-Test aprobado en useFiltrosSupervisor.test.ts (6/6 tests aprobados): parsea valores válidos y retorna FILTROS_SUPERVISOR_VACIOS ante entradas corruptas	APROBADO	07/12/2026 23:45	08/12/2026 23:59	feat(supervisor): implementar hook useFiltrosSupervisor y BarraFiltrosSupervisor con URLSearchParams (H51)
CP-H51-WEB-02	Serialización en serializarFiltrosSupervisorASearchParams preservando parámetros propios de vista y reiniciando page (CA-3)	Pruebas Unitarias	Utilidad / Tipos	Alta	Suite useFiltrosSupervisor.test.ts	Base 'tipoMision=PREVENCION&page=4&limit=20' con { reiniciarPagina: true } y filtros H51 parciales	Mantiene tipoMision y limit, elimina page, escribe criterios no vacíos y elimina claves vacías	Re-Test aprobado en useFiltrosSupervisor.test.ts: preserva tipoMision=PREVENCION y limit=20, elimina page y fechaHasta	APROBADO	07/12/2026 23:45	08/12/2026 23:59	feat(supervisor): implementar hook useFiltrosSupervisor y BarraFiltrosSupervisor con URLSearchParams (H51)
CP-H51-WEB-03	Validación en cliente de rango de fechas (fechaDesde <= fechaHasta y máximo 366 días) y alerta accesible role="alert" en BarraFiltrosSupervisor (CA-2, CA-7)	Pruebas Unitarias / A11y	Utilidad / UI	Alta	Render de BarraFiltrosSupervisor con fechaDesde > fechaHasta o rango > 366 días	('2026-10-01','2026-10-31'), ('2026-11-10','2026-11-01'), ('2025-01-01','2026-01-03')	Retorna mensaje descriptivo ante rango invertido o > 366 días, muestra role="alert" y aplica aria-invalid="true" + aria-describedby en ambos inputs de fecha	Re-Test aprobado en useFiltrosSupervisor.test.ts, BarraFiltrosSupervisor.test.tsx (3/3) y SupervisorMisionesPage.test.tsx (11/11): alerta role="alert" visible y bloqueo efectivo de fetch	APROBADO	07/12/2026 23:45	08/12/2026 23:59	feat(supervisor): implementar hook useFiltrosSupervisor y BarraFiltrosSupervisor con URLSearchParams (H51)
CP-H51-WEB-04	Inicialización bidireccional desde enlace compartido en /gestion/supervisor/misiones y consulta a misionesService.listar (CA-2, CA-3)	Integración / UI	Página / Vista	Crítica	Usuario con permiso misiones:leer accede a URL con filtros precargados	?delegacionId=3000...0003&estado=CANCELADA&fechaDesde=2026-10-01&fechaHasta=2026-10-31&eventoAtpId=5000...0001&busqueda=Collico&tipoMision=RECUPERACION	Pobla los controles de cabecera con los valores de la URL e invoca misionesService.listar con todos los filtros activos combinados	Re-Test aprobado en SupervisorMisionesPage.test.tsx (11/11 tests en 3636ms): inputs muestran valores de URL y misionesService.listar recibe los parámetros completos y paginación sincronizada	APROBADO	07/12/2026 23:45	08/12/2026 23:59	fix(supervisor,incidentes): resolver observaciones QA H51 en debounce, paginacion URL, incidentesService y barra de filtros
CP-H51-WEB-05	Botón visible "Limpiar Filtros" restableciendo filtros estándar y adicionales (tipoMision) y limpiando la URL en un clic (CA-4)	Funcional / UX	Hook / Página	Crítica	Filtros estándar y tipoMision activos en /gestion/supervisor/misiones	Clic sobre botón Limpiar Filtros	Restablece todos los filtros a valores por defecto, limpia tipoMision y ejecuta router.replace('/gestion/supervisor/misiones', { scroll: false })	Re-Test aprobado en useFiltrosSupervisor.test.ts, BarraFiltrosSupervisor.test.tsx y SupervisorMisionesPage.test.tsx: URL restablecida a ruta base limpia en un clic	APROBADO	07/12/2026 23:45	08/12/2026 23:59	feat(supervisor): implementar hook useFiltrosSupervisor y BarraFiltrosSupervisor con URLSearchParams (H51)
CP-H51-WEB-06	Despliegue consistente de EmptyState institucional en SupervisorMisionesTabla ante 0 resultados y ocultamiento de Pagination (CA-6)	Funcional / UI	Componente / Tabla	Alta	Consulta de misiones devuelve data: [] y total: 0 (con y sin filtros activos)	meta: { total: 0, page: 1, limit: 20, totalPages: 0 }	Renderiza EmptyState institucional (con botón "Limpiar filtros" si hayFiltrosActivos = true) y oculta el paginador	Re-Test aprobado en SupervisorMisionesPage.test.tsx (11/11 tests): muestra EmptyState ante 0 resultados reales y evita falsos vacíos al cambiar filtros desde página > 1	APROBADO	07/12/2026 23:45	08/12/2026 23:59	fix(supervisor): resolver observaciones de QA H48 en listado, drawer, socket y pruebas
CP-H51-WEB-07	Conformidad visual municipal (GEMINI.md) y accesibilidad de BarraFiltrosSupervisor: CSS Modules, border-radius: 0px, lucide-react, 0 emojis y sin next/font/google (CA-7)	Estándar UI / A11y	Estático / UI	Media	Inspección de BarraFiltrosSupervisor.tsx, BarraFiltrosSupervisor.module.css y escaneo global del código fuente	grep -rn "next/font/google" src y validación en BarraFiltrosSupervisor.test.tsx	Cero emojis, cero next/font/google, esquinas rectas 0px, tokens institucionales (--color-primary-teal, --color-danger) e íconos lucide-react	Re-Test aprobado: grep retorna OK: sin Google Fonts, BarraFiltrosSupervisor.test.tsx valida ausencia de emojis y accesibilidad con 0 warnings act(...)	APROBADO	07/12/2026 23:45	08/12/2026 23:59	feat(supervisor): implementar hook useFiltrosSupervisor y BarraFiltrosSupervisor con URLSearchParams (H51)
CP-H51-WEB-08	Construcción de enlaces entre vistas del módulo en construirUrlSupervisorConFiltros y AppSidebar preservando filtros transversales y omitiendo estado	Pruebas Unitarias / Navegación	Utilidad / Sidebar	Alta	Usuario simulado en /gestion/supervisor/incidentes y en /gestion/dashboard?tab=1 con filtros + estado en URL	Query ?delegacionId=3000...0001&estado=EN_ATENCION&fechaDesde=2026-10-01&busqueda=Picarte; clic en enlace destino y en enlace activo	Propaga filtros transversales y omite estado al cambiar de ruta; admite query strings en rutas y conserva URL en clic activo	Re-Test aprobado en useFiltrosSupervisor.test.ts (6/6) y AppSidebar.test.tsx (8/8): propaga filtros transversales entre rutas y mantiene URL al pulsar el enlace activo	APROBADO	07/12/2026 23:45	08/12/2026 23:59	fix(supervisor,incidentes): resolver observaciones QA H51 en debounce, paginacion URL, incidentesService y barra de filtros
CP-H51-WEB-09	Propagación y saneamiento de filtros H51 en misionesService.listar() e incidentesService.listar() sin cadenas vacías	Pruebas Unitarias	Service / DAL	Alta	Suites misionesService.test.ts (15) e incidentesService.test.ts (12) con apiClient.GET mockeado	delegacionId, estado, fechaDesde, fechaHasta, eventoAtpId, busqueda, más campos "" y '   '	Ambas funciones remiten los parámetros válidos a apiClient.GET, omiten vacíos/espacios y prescinden de aserciones as unknown as	Re-Test aprobado en misionesService.test.ts (15/15) e incidentesService.test.ts (12/12): sanean vacíos en ambos servicios y propagan 400/403 correctamente	APROBADO	07/12/2026 23:45	08/12/2026 23:59	fix(supervisor,incidentes): resolver observaciones QA H51 en debounce, paginacion URL, incidentesService y barra de filtros
CP-H51-WEB-10	Validación en vivo de endpoints GET /api/misiones, GET /api/incidentes, GET /api/incidentes/{id} y GET /api/eventos-atp: filtros H51 (200), params vacíos (200), errores Zod (400), escape ILIKE, PII masking y RBAC (401/403)	Contrato / Seguridad	API en Vivo (cURL)	Crítica	Servicio sgrai-api activo en http://localhost:3001 y PostgreSQL en puerto 5001	Tokens JWT supervisor@valdivia.cl, encargado@valdivia.cl, callcenter@valdivia.cl; queries válidas, vacías e inválidas (2026-02-30, rango invertido, >366 días, %)	GET /api/incidentes, GET /api/incidentes/{id}, GET /api/misiones y GET /api/eventos-atp retornan 200 OK al Supervisor con PII enmascarado; queries vacías normalizan a 200; 400, 401 y 403 consistentes	Re-Test aprobado vía consultas HTTP en vivo: Supervisor recibe 200 OK en /api/incidentes (41 total, 4 filtrados), /api/incidentes/{id} (rut: 21.***.***-1, telefono: +56 9 **** 4567, asteriskCallId: null), /api/misiones (38 total, 13 filtrados, 0 con %) y /api/eventos-atp (5 total); params vacíos retornan 200 OK; 400 en 3 casos de fecha, 401 sin token y 403 para Call Center	APROBADO	07/12/2026 23:45	08/12/2026 23:59	fix(incidentes,misiones,seguridad): resolver observaciones QA H51 en RBAC, zona horaria, query params, busqueda e indices
CP-H51-WEB-11	Paridad exacta de src/types/api-generated.d.ts frente al OpenAPI vivo e índices PostgreSQL en migración 094	Contrato / Esquema BD	Tipos / Migración	Alta	sgrai-api exponiendo GET /openapi.json e inspección de migración 094_indices_filtros_homogeneos_supervisor.ts	npx openapi-typescript http://localhost:3001/openapi.json -o /tmp/h51-openapi-retest.d.ts y diff -u	0 diferencias entre OpenAPI vivo y src/types/api-generated.d.ts, e índices compuestos creados de forma idempotente (IF NOT EXISTS)	Re-Test aprobado: diff -u arroja 0 líneas de diferencia tras integrar H48 y sincronizar tipos OpenAPI	APROBADO	07/12/2026 23:45	08/12/2026 23:59	chore(git): integrar origin/feature/h48-listado-misiones-supervisor y sincronizar tipos OpenAPI
CP-H51-WEB-12	Regresión completa sgrai-web (181 suites / 1423 tests), pruebas sgrai-api (9 suites / 73 tests), tsc, eslint, next build (52/52) y convergencia con origin/develop	Regresión / Build / Git	Repositorio	Crítica	Ejecución integral de scripts de calidad y simulación de merge en feature/h51-filtros-homogeneos-supervisor	npm test -- --run, npx tsc --noEmit, npm run lint, npx next build --webpack, git merge-tree --write-tree origin/develop HEAD	100% de pruebas, compilación TypeScript, ESLint (0 errores), build webpack (52/52 rutas) y merge sin conflictos en web y api	Re-Test aprobado: 181/181 suites web (1423/1423 tests en 47.08s) y 9/9 suites API (73/73 tests en 2.19s) aprobadas; tsc = 0 errores; eslint = 0 errores; next build = 52/52 rutas; merge-tree = 0 conflictos	APROBADO	07/12/2026 23:45	08/12/2026 23:59	test(h51): eliminar warning act y agregar pruebas de regresion para BUG-H51-WEB-02 a BUG-H51-WEB-06
```

---

## 5. Guía de Ejecución Paso a Paso y Evidencias Replicables (Re-Test `08/12/2026 23:59`)

### 5.1. Pruebas Automatizadas en `sgrai-web` y `sgrai-api` (Vitest)

#### Comando 1: Suites focalizadas de H51 y H48 en `sgrai-web`
```bash
npx vitest run \
  src/hooks/__tests__/useFiltrosSupervisor.test.ts \
  src/hooks/__tests__/useMisiones.test.ts \
  src/components/supervisor/__tests__/BarraFiltrosSupervisor.test.tsx \
  src/components/supervisor/misiones/__tests__/SupervisorMisionesPage.test.tsx \
  src/components/supervisor/misiones/__tests__/SupervisorMisionDetalleDrawer.test.tsx \
  src/components/layout/__tests__/AppSidebar.test.tsx \
  src/services/__tests__/incidentesService.test.ts \
  src/services/__tests__/misionesService.test.ts
```

**Salida real observada en Re-Test:**
```text
 ✓ src/services/__tests__/incidentesService.test.ts (12 tests)
 ✓ src/services/__tests__/misionesService.test.ts (15 tests)
 ✓ src/hooks/__tests__/useFiltrosSupervisor.test.ts (6 tests)
 ✓ src/hooks/__tests__/useMisiones.test.ts (5 tests)
 ✓ src/components/supervisor/__tests__/BarraFiltrosSupervisor.test.tsx (3 tests)   # 0 warnings act(...)
 ✓ src/components/layout/__tests__/AppSidebar.test.tsx (8 tests)
 ✓ src/components/supervisor/misiones/__tests__/SupervisorMisionDetalleDrawer.test.tsx (5 tests)
 ✓ src/components/supervisor/misiones/__tests__/SupervisorMisionesPage.test.tsx (11 tests) 3636ms

 Test Files  8 passed (8)
      Tests  65 passed (65)
   Duration  5.00s
```

#### Comando 2: Filtros `-t "H51"`, `-t "BUG-H51-WEB"` y regresión completa de `sgrai-web`
```bash
npm test -- --run -t "H51"
npm test -- --run -t "BUG-H51-WEB"
npm test -- --run
```

**Salidas reales observadas en Re-Test:**
```text
# npm test -- --run -t "H51"
 Test Files  7 passed | 174 skipped (181)
      Tests  26 passed | 1397 skipped (1423)
   Duration  35.94s

# npm test -- --run -t "BUG-H51-WEB"
 Test Files  6 passed | 175 skipped (181)
      Tests  8 passed | 1415 skipped (1423)
   Duration  32.86s

# npm test -- --run
 Test Files  181 passed (181)
      Tests  1423 passed (1423)
   Duration  47.08s
```

#### Comando 3: Suites de contrato, RBAC, esquema y repositorio H51 en `sgrai-api`
```bash
npx vitest run \
  src/lib/shared/__tests__/supervisor-filters.schema.test.ts \
  src/modules/incidentes/__tests__/incidente-kanban.service.test.ts \
  src/modules/incidentes/__tests__/incidente-kanban.repository.test.ts \
  src/lib/db/migrations/__tests__/063_permiso_incidentes_leer.test.ts \
  src/modules/misiones/__tests__/mision-listado.test.ts \
  src/modules/misiones/__tests__/mision-listado.repository.test.ts \
  src/app/api/misiones/__tests__/route.test.ts \
  "src/app/api/incidentes/[id]/__tests__/route.test.ts" \
  src/app/api/incidentes/__tests__/route.test.ts
```

**Salida real observada en Re-Test (ejecutado desde `../api`):**
```text
 ✓ src/lib/shared/__tests__/supervisor-filters.schema.test.ts (7 tests) 32ms
 ✓ src/modules/incidentes/__tests__/incidente-kanban.service.test.ts (12 tests) 34ms
 ✓ src/lib/db/migrations/__tests__/063_permiso_incidentes_leer.test.ts (2 tests) 13ms
 ✓ src/modules/misiones/__tests__/mision-listado.test.ts (10 tests) 33ms
 ✓ src/modules/misiones/__tests__/mision-listado.repository.test.ts (3 tests) 28ms
 ✓ src/modules/incidentes/__tests__/incidente-kanban.repository.test.ts (3 tests) 42ms
 ✓ src/app/api/misiones/__tests__/route.test.ts (20 tests) 94ms
 ✓ src/app/api/incidentes/[id]/__tests__/route.test.ts (6 tests) 40ms
 ✓ src/app/api/incidentes/__tests__/route.test.ts (10 tests) 63ms

 Test Files  9 passed (9)
      Tests  73 passed (73)
   Duration  2.19s
```

---

### 5.2. Verificación Estática, Build de Producción, OpenAPI y Convergencia Git

```bash
npx tsc --noEmit
npm run lint
npx eslint src/types/supervisorFiltros.ts src/hooks/useFiltrosSupervisor.ts src/hooks/useMisiones.ts \
  src/components/supervisor/BarraFiltrosSupervisor.tsx src/components/common/filters/FilterSearchInput.tsx \
  src/components/layout/AppSidebar.tsx "src/app/(gestion)/gestion/supervisor/misiones/page.tsx" \
  src/services/incidentesService.ts src/hooks/__tests__/useFiltrosSupervisor.test.ts \
  src/hooks/__tests__/useMisiones.test.ts src/components/supervisor/__tests__/BarraFiltrosSupervisor.test.tsx \
  src/components/supervisor/misiones/__tests__/SupervisorMisionesPage.test.tsx \
  src/components/layout/__tests__/AppSidebar.test.tsx src/services/__tests__/incidentesService.test.ts \
  src/services/__tests__/misionesService.test.ts
npx next build --webpack
grep -rn "next/font/google" src || echo "OK: sin Google Fonts"
git merge-tree --write-tree origin/develop HEAD
git -C ../api merge-tree --write-tree origin/develop HEAD
npx openapi-typescript http://localhost:3001/openapi.json -o /tmp/h51-openapi-retest.d.ts && diff -u src/types/api-generated.d.ts /tmp/h51-openapi-retest.d.ts | wc -l
```

**Salidas reales observadas en Re-Test:**
```text
npx tsc --noEmit                                     -> Exit code 0 (0 errores)
npm run lint                                         -> Exit code 0 (0 errores; 5 warnings preexistentes en IncidenteMisionesSection.tsx y useIncidentesKanban.test.ts)
npx eslint <15 archivos H51>                         -> Exit code 0 (0 errores, 0 warnings)
npx next build --webpack                             -> Compiled successfully in 20.1s | Finished TypeScript in 7.0s | 52/52 páginas estáticas en 3.9s (exit code 0)
grep -rn "next/font/google" src                      -> OK: sin Google Fonts
git merge-tree --write-tree origin/develop HEAD      -> Exit code 0 (0 conflictos en web y ../api)
diff -u api-generated.d.ts vs openapi.json vivo      -> 0 líneas de diferencia
```

---

### 5.3. Validación en Vivo contra `sgrai-api` (`cURL`)

#### Paso 1: Autenticación JWT de perfiles de prueba (`200 OK`)
```bash
SUP_TOKEN=$(curl -sS -X POST "http://localhost:3001/api/seguridad/login" \
  -H "Content-Type: application/json" \
  -d '{"identificador":"supervisor@valdivia.cl","password":"Valdivia2026!"}' \
  | node -e "const d=JSON.parse(require('fs').readFileSync(0,'utf8')); console.log(d.data.token)")

ENC_TOKEN=$(curl -sS -X POST "http://localhost:3001/api/seguridad/login" \
  -H "Content-Type: application/json" \
  -d '{"identificador":"encargado@valdivia.cl","password":"Valdivia2026!"}' \
  | node -e "const d=JSON.parse(require('fs').readFileSync(0,'utf8')); console.log(d.data.token)")

CC_TOKEN=$(curl -sS -X POST "http://localhost:3001/api/seguridad/login" \
  -H "Content-Type: application/json" \
  -d '{"identificador":"callcenter@valdivia.cl","password":"Valdivia2026!"}' \
  | node -e "const d=JSON.parse(require('fs').readFileSync(0,'utf8')); console.log(d.data.token)")
```

#### Paso 2: Pruebas RBAC (`401`/`403`), PII masking (`200`) y existencia de endpoints del módulo
```bash
# Sin token -> 401
curl -sS -w "\nHTTP:%{http_code}\n" "http://localhost:3001/api/misiones"

# Call Center sin misiones:leer -> 403
curl -sS -w "\nHTTP:%{http_code}\n" -H "Authorization: Bearer $CC_TOKEN" "http://localhost:3001/api/misiones"

# Call Center sin incidentes:leer ni incidentes:kanban -> 403
curl -sS -w "\nHTTP:%{http_code}\n" -H "Authorization: Bearer $CC_TOKEN" "http://localhost:3001/api/incidentes?page=1&limit=1"

# Supervisor en GET /api/incidentes (reparado en sgrai-api) -> 200 OK
curl -sS -w "\nHTTP:%{http_code}\n" -H "Authorization: Bearer $SUP_TOKEN" "http://localhost:3001/api/incidentes?page=1&limit=2"

# Supervisor en GET /api/incidentes/{id} (enmascaramiento PII) -> 200 OK
curl -sS -w "\nHTTP:%{http_code}\n" -H "Authorization: Bearer $SUP_TOKEN" "http://localhost:3001/api/incidentes/a2100000-0000-4000-8000-000000000003"

# Dashboard estadísticas en rama H51 (pendiente de rama H45 - BUG-H51-WEB-01) -> 404
curl -sS -w "\nHTTP:%{http_code}\n" -H "Authorization: Bearer $SUP_TOKEN" "http://localhost:3001/api/dashboard/estadisticas"

# Supervisor en GET /api/eventos-atp -> 200 OK
curl -sS -w "\nHTTP:%{http_code}\n" -H "Authorization: Bearer $SUP_TOKEN" "http://localhost:3001/api/eventos-atp?limit=5"
```

**Respuestas reales observadas en Re-Test:**
```http
# GET /api/misiones (sin token) -> HTTP:401
{"message":"Se requiere cabecera de autenticación Authorization: Bearer <token>."}

# GET /api/misiones (Call Center) -> HTTP:403
{"message":"No cuenta con el permiso requerido: misiones:leer"}

# GET /api/incidentes?page=1&limit=1 (Call Center) -> HTTP:403
(código de estado HTTP 403)

# GET /api/incidentes?page=1&limit=2 (Supervisor con incidentes:leer) -> HTTP:200
{"message":"Listado de incidentes obtenido exitosamente","data":[{"id":"a2100000-0000-4000-8000-000000000003","codigo":"INC-H21-QA-003",...}],"meta":{"total":41,"page":1,"limit":2,"totalPages":21,"hasNext":true,"hasPrev":false}}

# GET /api/incidentes/a2100000-0000-4000-8000-000000000003 (Supervisor) -> HTTP:200 (resumen campos data)
{"data":{"id":"a2100000-0000-4000-8000-000000000003","codigo":"INC-H21-QA-003","informante":{"id":"a2100000-0000-4000-8000-000000000009","rut":"21.***.***-1","nombre":"QA H21 Informante","telefono":"+56 9 **** 4567"},"asteriskCallId":null}}

# GET /api/dashboard/estadisticas -> HTTP:404

# GET /api/eventos-atp?limit=5 (Supervisor) -> HTTP:200
{"message":"Listado de Eventos ATP obtenido exitosamente.","data":[{"id":"52d1ce84-1122-4f11-981d-2be3d0288493","codigo":"ATP-2026-MAYO",...}],"meta":{"total":5,"page":1,"limit":5,"totalPages":1,"hasNext":false,"hasPrev":false}}
```

#### Paso 3: Consultas multicriterio H51 (`200 OK`), parámetros vacíos normalizados (`200 OK`) y validaciones Zod (`400 Bad Request`)
```bash
# Misiones con filtros homogéneos H51 -> 200 OK
curl -sS -w "\nHTTP:%{http_code}\n" -H "Authorization: Bearer $SUP_TOKEN" \
  "http://localhost:3001/api/misiones?delegacionId=30000000-0000-4000-8000-000000000001&fechaDesde=2026-01-01&fechaHasta=2026-12-31&busqueda=MIS&page=1&limit=2"

# Incidentes con filtros homogéneos H51 (Supervisor) -> 200 OK
curl -sS -w "\nHTTP:%{http_code}\n" -H "Authorization: Bearer $SUP_TOKEN" \
  "http://localhost:3001/api/incidentes?delegacionId=30000000-0000-4000-8000-000000000001&fechaDesde=2026-01-01&fechaHasta=2026-12-31&busqueda=INC&page=1&limit=2"

# Parámetros vacíos en incidentes (Supervisor y Encargado, normalizados) -> 200 OK
curl -sS -w "\nHTTP:%{http_code}\n" -H "Authorization: Bearer $SUP_TOKEN" \
  "http://localhost:3001/api/incidentes?delegacionId=&fechaDesde=&busqueda="
curl -sS -w "\nHTTP:%{http_code}\n" -H "Authorization: Bearer $ENC_TOKEN" \
  "http://localhost:3001/api/incidentes?delegacionId=&fechaDesde=&busqueda="

# Búsqueda con comodín ILIKE (%) escapado -> 200 OK (0 en misiones; solo coincidencias literales en incidentes)
curl -sS -w "\nHTTP:%{http_code}\n" -H "Authorization: Bearer $SUP_TOKEN" \
  "http://localhost:3001/api/misiones?busqueda=%25"

# Rango invertido -> 400 Bad Request
curl -sS -w "\nHTTP:%{http_code}\n" -H "Authorization: Bearer $SUP_TOKEN" \
  "http://localhost:3001/api/misiones?fechaDesde=2026-11-15&fechaHasta=2026-11-01"

# Rango > 366 días -> 400 Bad Request
curl -sS -w "\nHTTP:%{http_code}\n" -H "Authorization: Bearer $SUP_TOKEN" \
  "http://localhost:3001/api/misiones?fechaDesde=2025-01-01&fechaHasta=2026-01-03"

# Fecha calendario inexistente -> 400 Bad Request
curl -sS -w "\nHTTP:%{http_code}\n" -H "Authorization: Bearer $SUP_TOKEN" \
  "http://localhost:3001/api/misiones?fechaDesde=2026-02-30"
```

**Respuestas reales observadas en Re-Test:**
```json
// GET /api/misiones con filtros H51 (HTTP:200)
{"message":"Listado de misiones obtenido exitosamente","data":[{"id":"f4140000-0000-4000-8000-000000000001","codigo":"MIS-H41-QA-001","estado":"DESPACHADA",...}],"meta":{"total":13,"page":1,"limit":2,"totalPages":7,"hasNext":true,"hasPrev":false}}

// GET /api/incidentes con filtros H51 para Supervisor (HTTP:200)
{"message":"Listado de incidentes obtenido exitosamente","data":[{"codigo":"INC-H41-QA-001","estado":"EN_ATENCION",...}],"meta":{"total":4,"page":1,"limit":2,"totalPages":2,"hasNext":true,"hasPrev":false}}

// GET /api/incidentes?delegacionId=&fechaDesde=&busqueda= (HTTP:200 para Supervisor y Encargado)
{"message":"Listado de incidentes obtenido exitosamente","data":[{"id":"a2100000-0000-4000-8000-000000000003","codigo":"INC-H21-QA-003","estado":"VERIFICANDO",...}],...}

// GET /api/misiones?busqueda=%25 (HTTP:200)
{"message":"Listado de misiones obtenido exitosamente","data":[],"meta":{"total":0,"page":1,"limit":20,"totalPages":0,"hasNext":false,"hasPrev":false}}

// GET /api/misiones?fechaDesde=2026-11-15&fechaHasta=2026-11-01 (HTTP:400)
{"message":"Parámetros de consulta inválidos.","errors":[{"campo":"fechaDesde","mensaje":"fechaDesde no puede ser posterior a fechaHasta."}]}

// GET /api/misiones?fechaDesde=2025-01-01&fechaHasta=2026-01-03 (HTTP:400)
{"message":"Parámetros de consulta inválidos.","errors":[{"campo":"fechaHasta","mensaje":"El rango entre fechaDesde y fechaHasta no puede superar los 366 días."}]}

// GET /api/misiones?fechaDesde=2026-02-30 (HTTP:400)
{"message":"Parámetros de consulta inválidos.","errors":[{"campo":"fechaDesde","mensaje":"fechaDesde no corresponde a una fecha de calendario válida."}]}
```

---

## 6. Matriz de Trazabilidad de Criterios de Aceptación (CA)

| Criterio de Aceptación (CA) | Casos Asociados | Estado QA (Re-Test) | Observaciones Técnicas |
|---|---|:---:|---|
| **CA-1:** Todas las vistas del módulo de supervisión (Dashboard, Incidentes, Misiones y Mapa) deben incorporar una barra de filtros unificada en su cabecera. | `BUG-H51-WEB-01`, `CP-H51-WEB-04` | 🔴 **INCUMPLIMIENTO PARCIAL** | En `sgrai-api` quedó habilitado `GET /api/incidentes` y `GET /api/incidentes/{id}` para `supervisor@valdivia.cl` (`200 OK` con PII enmascarado). Sin embargo, en `feature/h51-filtros-homogeneos-supervisor` de `sgrai-web`, solo `/gestion/supervisor/misiones` existe e integra H51; `Dashboard`, `Incidentes` y `Mapa` siguen ausentes en esta rama, `Dashboard` sigue `disabled: true` en `navItems.ts` y `/api/dashboard/estadisticas` retorna `404` aquí. |
| **CA-2:** La barra de filtros debe soportar `delegacionId`, `estado`, rango de fechas (desde/hasta), `eventoAtpId` y búsqueda libre (`busqueda`). | `CP-H51-WEB-01`, `CP-H51-WEB-03`, `CP-H51-WEB-04`, `CP-H51-WEB-09`, `CP-H51-WEB-10`, `BUG-H51-WEB-04`, `BUG-H51-WEB-05` | 🟢 **CUMPLIDO** | Los 6 criterios están implementados, tipados sin `as unknown as`, saneados ante vacíos en `misionesService` e `incidentesService`, acotados a `maxLength={120}`, sin exposición de UUID crudo de Evento ATP y con soporte verificado en vivo en `GET /api/misiones` e `GET /api/incidentes`. |
| **CA-3:** Sincronización bidireccional con `URLSearchParams` permitiendo compartir enlaces filtrados o recargar preservando el contexto. | `CP-H51-WEB-01`, `CP-H51-WEB-02`, `CP-H51-WEB-04`, `CP-H51-WEB-08`, `BUG-H51-WEB-03`, `BUG-H51-WEB-05` | 🟢 **CUMPLIDO** | Sincronización bidireccional completa incluyendo `page` y `limit` en `URLSearchParams`, reinicio automático de página al variar filtros externos, descarte seguro de borrador de búsqueda y preservación de filtros al pulsar la ruta activa en `AppSidebar`. |
| **CA-4:** Botón visible `'Limpiar Filtros'` que restablezca todos los parámetros a sus valores por defecto con un clic. | `CP-H51-WEB-05`, `BUG-H51-WEB-05` | 🟢 **CUMPLIDO** | Botón visible `"Limpiar Filtros"` en cabecera y acción `"Quitar todos"` en chips activos restablecen filtros estándar y `clavesExtrasAlLimpiar` (`tipoMision`), respetando `incluirEstado: mostrarEstado` en el contador y limpiando la URL en un clic. |
| **CA-5:** Interacción inmediata con tabla y gráficos, aplicando *debounce* en el campo de búsqueda de texto. | `BUG-H51-WEB-02`, `BUG-H51-WEB-06` | 🟢 **CUMPLIDO** *(en Misiones)* | Eliminada la llamada anticipada a `cambiarPagina(1)` en `manejarCambioFiltro` y cortocircuitado `useMisiones.cambiarPagina`; verificado con `vi.useFakeTimers()` (`0` peticiones en ráfagas de teclado antes de `300 ms` y `1` única consulta al completar el *debounce*). |
| **CA-6:** Despliegue consistente de `EmptyState` cuando la combinación de filtros no arroja resultados. | `CP-H51-WEB-06`, `BUG-H51-WEB-03` | 🟢 **CUMPLIDO** | `SupervisorMisionesTabla` despliega `<EmptyState />` institucional ante 0 resultados y evita falsos vacíos al cambiar filtros desde página > 1 gracias a la sincronización de paginación URL y reinicio en `useMisiones`. |
| **CA-7:** Construcción con CSS Modules y tokens institucionales asegurando plena accesibilidad. | `CP-H51-WEB-03`, `CP-H51-WEB-07`, `BUG-H51-WEB-06` | 🟢 **CUMPLIDO** | `BarraFiltrosSupervisor.module.css` usa exclusivamente tokens institucionales (`--radius-none: 0px`, `--color-primary-teal`, `--color-danger`), `lucide-react`, `0` emojis, atributos ARIA (`role="alert"`, `aria-invalid`, `aria-describedby`), `0` warnings `act(...)` y sin `next/font/google`. |
