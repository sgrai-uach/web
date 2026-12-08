# Informe y Matriz de Casos de Prueba (QA): HU-51 — Filtros Homogéneos en Vistas del Supervisor

> **Documento Oficial de Aseguramiento de Calidad (QA) — Frontend Web**  
> **Proyecto:** Sistema de Gestión de Recursos para Atención de Incidentes (SGRAI) — Dirección de Gestión de Riesgos de Desastres, Municipalidad de Valdivia.  
> **Módulo:** Supervisión Estratégica (`sgrai-web` — `/gestion/supervisor/misiones`; vistas proyectadas: `/gestion/dashboard`, `/gestion/supervisor/incidentes` y `/gestion/supervisor/mapa`).  
> **Historia de Usuario:** HU-51 — *"Como Supervisor Quiero aplicar filtros homogéneos de delegación, estado, rango de fechas y eventos ATP en todas las vistas y tablas del módulo de supervisión Para focalizar rápidamente los análisis en sectores geográficos específicos, estados operativos o alertas comunales críticas con una experiencia de usuario consistente."*  
> **Desarrollador Asignado:** zetastormy  
> **Servicio Web Auditado:** `sgrai-web` (Next.js 16.3.4 App Router + React 19 + TypeScript + Vitest v3.2.7 + Testing Library + CSS Modules).  
> **Rama Git Evaluada:** `feature/h51-filtros-homogeneos-supervisor` (actualizada con `origin/feature/h51-filtros-homogeneos-supervisor`).  
> **Commits Evaluados (Conventional Commits):**  
> * `feat(supervisor): implementar vista de listado de misiones solo lectura y drawer de inspección (H48)`  
> * `docs(manuals): agregar manual de usuario de supervisión de misiones (H48)`  
> * `feat(supervisor): implementar hook useFiltrosSupervisor y BarraFiltrosSupervisor con URLSearchParams (H51)`  
> * `docs(supervisor): documentar estándar de filtros homogéneos H51 y manual de usuario`  
>  
> **Contraparte Backend Evaluada (`sgrai-api` — `feature/h51-filtros-homogeneos-supervisor`):**  
> * `feat(supervision): estandarizar filtros homogéneos H51 en incidentes, misiones e índices 094`  
> * `docs(api): documentar estándar de filtros homogéneos de supervisión (H51)`  
>  
> **Fecha de Auditoría Inicial QA:** 07 de Diciembre de 2026 23:45.  
> **Estado de Certificación:** 🔴 **RECHAZADO EN QA — 6 DEFECTOS ABIERTOS (1 CRÍTICO, 3 ALTOS, 1 MEDIO, 1 BAJO)**.

---

## 1. Resumen Ejecutivo de Auditoría Técnica

La presente auditoría técnica de aseguramiento de calidad evalúa la implementación de la historia de usuario **HU-51** en la rama `feature/h51-filtros-homogeneos-supervisor` de `sgrai-web` y su integración contractual frente a la rama homóloga de `sgrai-api`.

El alcance implementado y revisado comprende:
- Contratos tipados, presets de estado y utilitarios puros de serialización/validación sobre `URLSearchParams` en `src/types/supervisorFiltros.ts`.
- Hook compartido `useFiltrosSupervisor` (`src/hooks/useFiltrosSupervisor.ts`) con sincronización bidireccional con `useSearchParams()` / `useRouter().replace()`, *debounce* interno de `300 ms` y validación de rango temporal (máximo `366` días).
- Componente modular `BarraFiltrosSupervisor` (`src/components/supervisor/BarraFiltrosSupervisor.tsx` y `BarraFiltrosSupervisor.module.css`) con CSS Modules, tokens institucionales, `FilterBar`, `FilterSearchInput`, `FilterSelect` y `ActiveFilterChips`.
- Integración en la vista `/gestion/supervisor/misiones` (`src/app/(gestion)/gestion/supervisor/misiones/page.tsx`), adaptación de `useMisiones`, `misionesService`, `incidentesService`, `src/types/api-generated.d.ts` y preservación de filtros transversales en `AppSidebar` (`src/components/layout/AppSidebar.tsx`).
- Documentación de arquitectura (`docs/architecture/architecture.md`), catálogo de diseño (`docs/design/components.md`) y manuales (`docs/manuals/H51-filtros-homogeneos-supervisor.md`, `docs/manuals/H48-listado-misiones-supervisor.md`).

Durante la inspección forense, ejecución de pruebas automatizadas y verificación en vivo contra `sgrai-api` se detectaron **6 defectos reales** (**1 Crítico**, **3 Altos**, **1 Medio** y **1 Bajo**) que impiden la certificación de la rama en su estado actual:
1. Ausencia de integración en **Dashboard**, **Incidentes** y **Mapa** dentro de esta rama (solo existe e integra H51 la ruta `/gestion/supervisor/misiones`, mientras `Dashboard` continúa deshabilitado en `navItems.ts` y `sgrai-api` en esta rama responde `404` en `/api/dashboard/estadisticas` y `403` por `incidentes:kanban` al perfil Supervisor en `GET /api/incidentes`).
2. Anulación del *debounce* de búsqueda en `SupervisorMisionesPage` + `useMisiones`, disparando una llamada inmediata a `GET /api/misiones` por cada pulsación de tecla.
3. Desincronización de paginación (`page`/`limit`) respecto a `URLSearchParams`, provocando falsos `EmptyState` al retroceder en el historial o cambiar filtros externamente desde página > 1.
4. Envío de query parameters vacíos (`""`) en `incidentesService.listar()` generando respuestas `400 Bad Request` en la API.
5. Inconsistencias en `BarraFiltrosSupervisor`, `useFiltrosSupervisor` y `AppSidebar` (conteo con `mostrarEstado={false}`, UUID crudo en Evento ATP, falta de `maxLength={120}`, resurrección de borrador de búsqueda y pérdida de `estado` al pulsar el enlace activo).
6. Advertencia `act(...)` en `BarraFiltrosSupervisor.test.tsx` y brechas de cobertura para filtros selectores, debounce sin ráfagas y bloqueo de fetch ante rango inválido.

| Métrica de Calidad | Auditoría Inicial (`07/12/2026 23:45`) | Observaciones Verificadas |
|---|:---:|---|
| **Total de Ítems en Matriz** | **18** | 6 Defectos Formales (`BUG-H51-WEB-01` a `BUG-H51-WEB-06`) + 12 Casos Verificados (`CP-H51-WEB-01` a `CP-H51-WEB-12`) |
| **Casos Aprobados (`APROBADO`)** | **12 / 12** | Casos unitarios, contrato OpenAPI, endpoints `GET /api/misiones` / `GET /api/eventos-atp`, build y compilación aprobados |
| **Defectos Abiertos (`ABIERTO`)** | **6** | **1 Crítica**, **3 Altas**, **1 Media**, **1 Baja** — Bloquean aprobación de PR hasta aplicar correcciones |
| **Casos Bloqueados (`BLOQUEADO`)** | **0** | Sin bloqueos de entorno; evidencia ejecutada con `sgrai-api` y PostgreSQL locales activos |
| **Tasa de Aprobación Global (% Matriz)** | **66.7%** | 12 aprobados / 18 totales evaluados |
| **Suites Focalizadas H51/H48 (Vitest)** | **7/7 (45/45 tests)** | Ejecutadas en `2.33s`; con warning `act(...)` en `BarraFiltrosSupervisor.test.tsx` |
| **Filtro Vitest `-t "H51"`** | **6/181 archivos (15 tests)** | `15 passed \| 1390 skipped (1405)` en `26.69s` |
| **Regresión Global `sgrai-web` (`npm test`)** | **181/181 (1405/1405 tests)** | 100% en verde en `38.40s` |
| **Suites H51 `sgrai-api` (Vitest)** | **4/4 (41/41 tests)** | `supervisor-filters.schema.test.ts` (6), `mision-listado.test.ts` (10), `misiones/route.test.ts` (19), `incidentes/route.test.ts` (6) en `898ms` |
| **Chequeo de Tipos (`npx tsc --noEmit`)** | **0 errores** | Exit code `0` |
| **ESLint (`npm run lint` / archivos H51)** | **0 errores** | 0 errores y 0 warnings en archivos H51; 5 warnings preexistentes en `IncidenteMisionesSection.tsx` y `useIncidentesKanban.test.ts` |
| **Build de Producción (`npx next build --webpack`)** | **Exit code 0** | Compilación `12.4s`, TypeScript `2.2s`, `52/52` páginas estáticas en `1177ms` |
| **Paridad OpenAPI (`api-generated.d.ts` vs vivo)** | **0 líneas de diferencia** | Verificado contra `http://localhost:3001/openapi.json` en vivo |
| **Simulación de Merge (`origin/develop`)** | **0 conflictos** | `git merge-tree --write-tree origin/develop HEAD` con exit code `0` |
| **Guía Visual Municipal (`GEMINI.md`)** | **Cumple en componentes H51** | `border-radius: 0px`, tokens CSS, `lucide-react`, 0 emojis y sin imports de `next/font/google` |

---

## 2. Registro Técnico de Defectos Detectados

| ID Defecto | Título y Descripción Técnica del Defecto | Severidad | Archivo(s) Afectado(s) | Fecha Hallazgo | Estado | Fecha Re-Test | Solución / Commit |
|---|---|:---:|---|:---:|:---:|:---:|---|
| `BUG-H51-WEB-01` | **Cobertura parcial de vistas del módulo Supervisión (CA-1): solo `/gestion/supervisor/misiones` existe en la rama; `Dashboard`, `Incidentes` y `Mapa` no están integrados y sus rutas/endpoints fallan.** En `src/app/(gestion)/gestion/supervisor/` únicamente existe `misiones/page.tsx`. En `navItems.ts` (líneas 83–103) y `GestionModulosGrid.tsx` (líneas 180–201), `Dashboard` sigue `disabled: true` (`Próx.`) y no existen enlaces para `Incidentes` ni `Mapa`, impidiendo comprobar la navegación real entre vistas desde `AppSidebar` (el manual H51 documenta las 4 rutas como alcanzadas). En la contraparte `sgrai-api` de esta rama, `GET /api/dashboard/estadisticas` retorna `404` y `GET /api/incidentes` retorna `403` para `supervisor@valdivia.cl` al exigir `incidentes:kanban` en vez de `incidentes:leer`. | Crítica | `src/app/(gestion)/gestion/supervisor/`, `src/components/layout/navItems.ts`, `src/components/gestion/GestionModulosGrid.tsx`, `docs/manuals/H51-filtros-homogeneos-supervisor.md` | 07/12/2026 23:45 | `ABIERTO` | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H51-WEB-02` | **Anulación efectiva del *debounce* de búsqueda en `SupervisorMisionesPage` y `useMisiones`: cada pulsación de tecla ejecuta una petición inmediata a `GET /api/misiones`.** `BarraFiltrosSupervisor` configura `debounceBusquedaMs={0}` en `FilterSearchInput`, por lo que `manejarCambioFiltro('busqueda', valor)` se invoca tras 0 ms en cada carácter tecleado. `manejarCambioFiltro` (línea 105) llama inmediatamente a `cambiarPagina(1)`, y `useMisiones.ts` (línea 216) retorna `{ ...prev, page: 1 }` sin cortocircuitar cuando `prev.page === 1`, cambiando la referencia de `filtrosEfectivos` y disparando `misionesService.listar()` de inmediato con el valor previo de `filtrosAplicados.busqueda` (o en página 1 sin el término antes del timer de 300 ms). | Alta | `src/app/(gestion)/gestion/supervisor/misiones/page.tsx`, `src/hooks/useMisiones.ts`, `src/components/supervisor/BarraFiltrosSupervisor.tsx` | 07/12/2026 23:45 | `ABIERTO` | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H51-WEB-03` | **Desincronización de paginación (`page`/`limit`) respecto a `URLSearchParams` y falso `EmptyState` en cambios de historial o enlaces.** Aunque `serializarFiltrosSupervisorASearchParams` contempla reiniciar `page` y preservar `limit`, `SupervisorMisionesPage` no lee ni sincroniza `page`/`limit` con `URLSearchParams`, delegando la página exclusivamente al `useState` local de `useMisiones`. Si el usuario avanza a página 2 y cambia filtros mediante Atrás/Adelante del navegador o navegación por enlace (sin pasar por `manejarCambioFiltro`), `useMisiones` mantiene `page = 2` en memoria frente a nuevos `filtrosExternos`; si los resultados filtrados caben en 1 página, la tabla despliega falsamente `EmptyState` ("No hay misiones coincidentes") sobre una página 2 vacía. | Alta | `src/app/(gestion)/gestion/supervisor/misiones/page.tsx`, `src/hooks/useMisiones.ts` | 07/12/2026 23:45 | `ABIERTO` | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H51-WEB-04` | **`incidentesService.listar()` envía cadenas vacías (`""`) en parámetros H51 provocando `400 Bad Request` y conserva aserción `as unknown as`.** A diferencia de `misionesService.listar()`, `incidentesService.listar()` (líneas 165–180) pasa `query` sin omitir propiedades vacías (`""`) ni aplicar `.trim()`. Al consumir un objeto de estado con defaults `""` (como `FiltrosSupervisorState`), `openapi-fetch` serializa `?delegacionId=&fechaDesde=&busqueda=`, ante lo cual `sgrai-api` responde `HTTP 400` (*Invalid UUID / YYYY-MM-DD*). Adicionalmente mantiene `as unknown as` pese a que `api-generated.d.ts` ya incluye `fechaDesde` y `fechaHasta`, descarta mensajes `400` y emite en `403` un texto exclusivo de Encargado incompatible con Supervisión. | Alta | `src/services/incidentesService.ts` | 07/12/2026 23:45 | `ABIERTO` | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H51-WEB-05` | **Inconsistencias de estado/UI en `BarraFiltrosSupervisor`, `useFiltrosSupervisor`, `AppSidebar` y `supervisorFiltros.ts`.** (1) Si `mostrarEstado={false}` y la URL trae `?estado=...`, `BarraFiltrosSupervisor` oculta el chip pero `contarFiltrosSupervisorActivos` sigue contando `estado`, mostrando `"1 activo"` y habilitando `"Limpiar Filtros"` sin filtros visibles; (2) mientras carga/falla `listarEventosAtp({ limit: 100 })` o existen >100 eventos, el select y el chip muestran el UUID técnico crudo del Evento ATP; (3) `FilterSearchInput` no recibe `maxLength={120}` pese al truncado/validación de 120 chars; (4) `busquedaBorrador` en `useFiltrosSupervisor.ts` (líneas 45–56) no se limpia si `filtrosUrl.busqueda` cambia y luego vuelve al `urlBase` anterior, resucitando el borrador previo; (5) `AppSidebar.tsx` (líneas 125–140) elimina `estado` incluso al hacer clic en la ruta activa actual, y `esRutaModuloSupervision` falla si `/gestion/dashboard` lleva query string. | Media | `src/components/supervisor/BarraFiltrosSupervisor.tsx`, `src/hooks/useFiltrosSupervisor.ts`, `src/components/layout/AppSidebar.tsx`, `src/types/supervisorFiltros.ts` | 07/12/2026 23:45 | `ABIERTO` | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H51-WEB-06` | **Advertencia `act(...)` en `BarraFiltrosSupervisor.test.tsx` y brechas de cobertura de pruebas automatizadas.** El segundo caso de `BarraFiltrosSupervisor.test.tsx` (líneas 70–105) finaliza antes de que resuelva el `useEffect` asíncrono de `listarEventosAtp`, emitiendo el warning `An update to BarraFiltrosSupervisor inside a test was not wrapped in act(...)` en `stderr`. Además, `SupervisorMisionesPage.test.tsx` y `BarraFiltrosSupervisor.test.tsx` carecen de pruebas que verifiquen: ausencia de llamadas repetidas a `misionesService.listar` durante el debounce de teclado, selección de `delegacionId`/`estado`/`eventoAtpId`, eliminación individual de chips (`ActiveFilterChips`) y bloqueo efectivo de fetch cuando `errorRangoFechas` está activo. | Baja | `src/components/supervisor/__tests__/BarraFiltrosSupervisor.test.tsx`, `src/components/supervisor/misiones/__tests__/SupervisorMisionesPage.test.tsx` | 07/12/2026 23:45 | `ABIERTO` | (Pendiente) | Pendiente (Rechazado en Code Review) |

---

## 3. Matriz Consolidada de Casos de Prueba (13 Columnas)

| ID Caso | Título del Caso de Prueba | Tipo de Prueba | Nivel | Prioridad | Precondición | Datos de Prueba (Payload / Headers / Query) | Resultado Esperado | Resultado Obtenido | Estado | Fecha / Hora Ejecución | Fecha / Hora Re-Test | Solución / Commit |
|---|---|---|---|---|---|---|---|---|:---:|:---:|:---:|---|
| `BUG-H51-WEB-01` | Integración de `useFiltrosSupervisor` y `BarraFiltrosSupervisor` en las 4 vistas del módulo Supervisión (`Dashboard`, `Incidentes`, `Misiones`, `Mapa`) y disponibilidad de sus rutas/endpoints (CA-1) | Integración / Cobertura | Sistema / Rutas | Crítica | Rama `feature/h51-filtros-homogeneos-supervisor` en `sgrai-web` y `sgrai-api` | Rutas `/gestion/dashboard`, `/gestion/supervisor/incidentes`, `/gestion/supervisor/misiones`, `/gestion/supervisor/mapa`; `GET /api/dashboard/estadisticas` y `GET /api/incidentes` con JWT Supervisor | Las 4 vistas existen en `src/app/`, habilitan enlaces activos en `AppSidebar` (`navItems.ts`) e integran `BarraFiltrosSupervisor` + `useFiltrosSupervisor`, con endpoints respondiendo `200 OK` al Supervisor | Solo `/gestion/supervisor/misiones` existe e integra H51; `Dashboard` sigue `disabled: true` en `navItems.ts`, `Incidentes` y `Mapa` no existen en la rama, `GET /api/dashboard/estadisticas` retorna `404` y `GET /api/incidentes` retorna `403` para `supervisor@valdivia.cl` | **ABIERTO** | 07/12/2026 23:45 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H51-WEB-02` | Debounce de 300 ms en búsqueda libre sin disparos inmediatos hacia `GET /api/misiones` en `SupervisorMisionesPage` (CA-5) | Rendimiento / Reactividad | UI / Hook | Alta | Vista `/gestion/supervisor/misiones` renderizada con `useFiltrosSupervisor` y `useMisiones` | Pulsaciones sucesivas en `Búsqueda libre`: `P`, `Pi`, `Pic`, `Pica` antes de 300 ms | `misionesService.listar` no se invoca por cada carácter; se ejecuta una sola consulta tras 300 ms con `busqueda='Pica'` | Cada tecla dispara `FilterSearchInput` (0 ms) -> `manejarCambioFiltro` -> `cambiarPagina(1)`, creando nuevo objeto en `useMisiones` y disparando `misionesService.listar` inmediatamente por tecla con el filtro antiguo | **ABIERTO** | 07/12/2026 23:45 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H51-WEB-03` | Sincronización de paginación (`page`/`limit`) y reinicio de página ante cambios externos de `URLSearchParams` en `SupervisorMisionesPage` (CA-3) | Funcional / Navegación | UI / Hook | Alta | Usuario en página 2 (`meta.page = 2`) navega por historial del navegador o enlace hacia un filtro con <= 20 registros | Cambio externo de `useSearchParams()` de `?estado=COMPLETADA` (pág. 2) a `?estado=RECHAZADA` (total 3 registros) | La página se reinicia a `1` (o se sincroniza desde URL) mostrando los 3 registros coincidentes | `useMisiones` mantiene `page: 2` en estado local mientras actualiza `filtrosExternos`, consultando `page=2` y mostrando falsamente `EmptyState` ("No hay misiones coincidentes") | **ABIERTO** | 07/12/2026 23:45 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H51-WEB-04` | Sanitización de query parameters vacíos (`""`), tipado OpenAPI sin cast forzado y manejo `400`/`403` en `incidentesService.listar()` | Contrato API / Integración | Service / DAL | Alta | Invocación de `incidentesService.listar()` con campos vacíos de `FiltrosSupervisorState` o error `400`/`403` | `{ delegacionId: '', fechaDesde: '', fechaHasta: '', eventoAtpId: '', busqueda: '' }` contra `GET /api/incidentes` | Omite parámetros vacíos de la URL, prescinde de `as unknown as`, expone mensaje `400` de validación y usa mensaje RBAC neutro en `403` | `incidentesService.listar` envía `?delegacionId=&fechaDesde=&busqueda=`, provocando `400 Bad Request` en `sgrai-api` (`Invalid UUID` / `YYYY-MM-DD`); conserva `as unknown as` y texto fijo de Encargado en `403` | **ABIERTO** | 07/12/2026 23:45 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H51-WEB-05` | Consistencia de contador con `mostrarEstado={false}`, etiquetas legibles de Evento ATP, límite `120` chars en input, limpieza de borrador y clic en ruta activa de `AppSidebar` | Usabilidad / Estado / UI | Componente / Hook | Media | `BarraFiltrosSupervisor` con `mostrarEstado={false}` y `?estado=EN_CURSO`; carga lenta/fallida de ATP; texto >120 chars; navegación `AppSidebar` sobre misma ruta | `mostrarEstado={false}` con `filtros.estado='EN_CURSO'`; `eventoAtpId` sin catálogo; texto de 130 chars; clic en enlace activo con `?estado=EN_CURSO` | No contabiliza `estado` oculto, no exhibe UUID crudo de ATP, acota input a 120 chars, descarta borradores obsoletos al cambiar URL y preserva `estado` al pulsar ruta activa | Muestra `"1 activo"` sin chips visibles; exhibe UUID técnico crudo mientras carga/falla ATP; input acepta >120 chars; `busquedaBorrador` puede resucitar tras volver a `urlBase`; `AppSidebar` borra `estado` en misma ruta | **ABIERTO** | 07/12/2026 23:45 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H51-WEB-06` | Eliminación de warning `act(...)` en `BarraFiltrosSupervisor.test.tsx` y cobertura de selectores, chips individuales, debounce y error de rango en página | Calidad de Pruebas | Suite Vitest | Baja | Ejecución de suites Vitest en `src/components/supervisor/` | `npx vitest run src/components/supervisor/__tests__/BarraFiltrosSupervisor.test.tsx` y `SupervisorMisionesPage.test.tsx` | 0 warnings `act(...)` en `stderr` y cobertura explícita de selectores, eliminación de chip individual, debounce sin ráfagas y bloqueo por `errorRangoFechas` | `BarraFiltrosSupervisor.test.tsx` emite warning `An update to BarraFiltrosSupervisor inside a test was not wrapped in act(...)` y faltan aserciones en página para debounce, selectores y error de rango | **ABIERTO** | 07/12/2026 23:45 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `CP-H51-WEB-01` | Parseo y saneamiento defensivo de parámetros válidos y corruptos desde `URLSearchParams` en `parsearFiltrosSupervisorDesdeSearchParams` (CA-2, CA-3) | Pruebas Unitarias | Utilidad / Tipos | Crítica | Suite `useFiltrosSupervisor.test.ts` | `delegacionId=3000...0001&estado=en_curso&fechaDesde=2026-10-01&fechaHasta=2026-10-31&eventoAtpId=5000...0001&busqueda=%20Picarte%20`; luego valores corruptos (`no-uuid`, `2026-02-30`, `INVALIDO`) | Normaliza `estado` a mayúsculas, recorta `busqueda` y reemplaza valores corruptos o fechas inexistentes por cadena vacía sin lanzar excepciones | Verificado en `useFiltrosSupervisor.test.ts` (`5/5` tests aprobados en `31ms`): parsea valores válidos y retorna `FILTROS_SUPERVISOR_VACIOS` ante entradas corruptas | **APROBADO** | 07/12/2026 23:45 | - | feat(supervisor): implementar hook useFiltrosSupervisor y BarraFiltrosSupervisor con URLSearchParams (H51) |
| `CP-H51-WEB-02` | Serialización en `serializarFiltrosSupervisorASearchParams` preservando parámetros propios de vista y reiniciando `page` (CA-3) | Pruebas Unitarias | Utilidad / Tipos | Alta | Suite `useFiltrosSupervisor.test.ts` | Base `'tipoMision=PREVENCION&page=4&limit=20'` con `{ reiniciarPagina: true }` y filtros H51 parciales | Mantiene `tipoMision` y `limit`, elimina `page`, escribe criterios no vacíos y elimina claves vacías | Verificado en `useFiltrosSupervisor.test.ts`: preserva `tipoMision=PREVENCION` y `limit=20`, elimina `page` y `fechaHasta` | **APROBADO** | 07/12/2026 23:45 | - | feat(supervisor): implementar hook useFiltrosSupervisor y BarraFiltrosSupervisor con URLSearchParams (H51) |
| `CP-H51-WEB-03` | Validación en cliente de rango de fechas (`fechaDesde <= fechaHasta` y máximo `366` días) y alerta accesible `role="alert"` en `BarraFiltrosSupervisor` (CA-2, CA-7) | Pruebas Unitarias / A11y | Utilidad / UI | Alta | Render de `BarraFiltrosSupervisor` con `fechaDesde > fechaHasta` o rango > 366 días | `('2026-10-01','2026-10-31')`, `('2026-11-10','2026-11-01')`, `('2025-01-01','2026-01-03')` | Retorna mensaje descriptivo ante rango invertido o > 366 días, muestra `role="alert"` y aplica `aria-invalid="true"` + `aria-describedby` en ambos inputs de fecha | Validado en `useFiltrosSupervisor.test.ts` y `BarraFiltrosSupervisor.test.tsx`: alerta `role="alert"` visible con mensaje exacto y atributos ARIA aplicados | **APROBADO** | 07/12/2026 23:45 | - | feat(supervisor): implementar hook useFiltrosSupervisor y BarraFiltrosSupervisor con URLSearchParams (H51) |
| `CP-H51-WEB-04` | Inicialización bidireccional desde enlace compartido en `/gestion/supervisor/misiones` y consulta a `misionesService.listar` (CA-2, CA-3) | Integración / UI | Página / Vista | Crítica | Usuario con permiso `misiones:leer` accede a URL con filtros precargados | `?delegacionId=3000...0003&estado=CANCELADA&fechaDesde=2026-10-01&fechaHasta=2026-10-31&eventoAtpId=5000...0001&busqueda=Collico&tipoMision=RECUPERACION` | Pobla los controles de cabecera con los valores de la URL e invoca `misionesService.listar` con todos los filtros activos combinados | Verificado en `SupervisorMisionesPage.test.tsx` (`5/5` tests en `552ms`): inputs muestran valores de URL y `misionesService.listar` recibe todos los parámetros esperados | **APROBADO** | 07/12/2026 23:45 | - | feat(supervisor): implementar hook useFiltrosSupervisor y BarraFiltrosSupervisor con URLSearchParams (H51) |
| `CP-H51-WEB-05` | Botón visible `"Limpiar Filtros"` restableciendo filtros estándar y adicionales (`tipoMision`) y limpiando la URL en un clic (CA-4) | Funcional / UX | Hook / Página | Crítica | Filtros estándar y `tipoMision` activos en `/gestion/supervisor/misiones` | Clic sobre botón `Limpiar Filtros` | Restablece todos los filtros a valores por defecto, limpia `tipoMision` y ejecuta `router.replace('/gestion/supervisor/misiones', { scroll: false })` | Verificado en `useFiltrosSupervisor.test.ts`, `BarraFiltrosSupervisor.test.tsx` y `SupervisorMisionesPage.test.tsx`: URL restablecida a ruta base limpia en un clic | **APROBADO** | 07/12/2026 23:45 | - | feat(supervisor): implementar hook useFiltrosSupervisor y BarraFiltrosSupervisor con URLSearchParams (H51) |
| `CP-H51-WEB-06` | Despliegue consistente de `<EmptyState />` institucional en `SupervisorMisionesTabla` ante 0 resultados y ocultamiento de `<Pagination />` (CA-6) | Funcional / UI | Componente / Tabla | Alta | Consulta de misiones devuelve `data: []` y `total: 0` (con y sin filtros activos) | `meta: { total: 0, page: 1, limit: 20, totalPages: 0 }` | Renderiza `<EmptyState />` institucional (con botón `"Limpiar filtros"` si `hayFiltrosActivos = true`) y oculta el paginador | Validado en `SupervisorMisionesPage.test.tsx` y revisión de `SupervisorMisionesTabla.tsx` + `Pagination.tsx` (`currentTotal <= 0` retorna `null`) | **APROBADO** | 07/12/2026 23:45 | - | feat(supervisor): implementar vista de listado de misiones solo lectura y drawer de inspección (H48) |
| `CP-H51-WEB-07` | Conformidad visual municipal (`GEMINI.md`) y accesibilidad de `BarraFiltrosSupervisor`: CSS Modules, `border-radius: 0px`, `lucide-react`, 0 emojis y sin `next/font/google` (CA-7) | Estándar UI / A11y | Estático / UI | Media | Inspección de `BarraFiltrosSupervisor.tsx`, `BarraFiltrosSupervisor.module.css` y escaneo global del código fuente | `grep -rn "next/font/google" src` y análisis Unicode de pictogramas | Cero emojis, cero `next/font/google`, esquinas rectas `0px`, tokens institucionales (`--color-primary-teal`, `--color-danger`) e íconos `lucide-react` | `BarraFiltrosSupervisor.test.tsx` y escaneo de archivos H51 confirman 0 emojis, `next/font/google` ausente, CSS Modules con `--radius-none: 0px` y roles/etiquetas ARIA presentes | **APROBADO** | 07/12/2026 23:45 | - | feat(supervisor): implementar hook useFiltrosSupervisor y BarraFiltrosSupervisor con URLSearchParams (H51) |
| `CP-H51-WEB-08` | Construcción de enlaces entre vistas del módulo en `construirUrlSupervisorConFiltros` y `AppSidebar` preservando filtros transversales y omitiendo `estado` | Pruebas Unitarias / Navegación | Utilidad / Sidebar | Alta | Usuario simulado en `/gestion/supervisor/incidentes` con filtros transversales + `estado` en URL | Query `?delegacionId=3000...0001&estado=EN_ATENCION&fechaDesde=2026-10-01&busqueda=Picarte`; clic en `Supervisión de Misiones` | Propaga `delegacionId`, `fechaDesde`, `fechaHasta`, `eventoAtpId`, `busqueda` y omite `estado` al cambiar de entidad | Verificado en `useFiltrosSupervisor.test.ts` y `AppSidebar.test.tsx` (`7/7` tests aprobados en `384ms`) sobre componente aislado con mock de ruta | **APROBADO** | 07/12/2026 23:45 | - | feat(supervisor): implementar hook useFiltrosSupervisor y BarraFiltrosSupervisor con URLSearchParams (H51) |
| `CP-H51-WEB-09` | Propagación de filtros H51 no vacíos en `misionesService.listar()` e `incidentesService.listar()` y saneamiento de vacíos en `misionesService` | Pruebas Unitarias | Service / DAL | Alta | Suites `misionesService.test.ts` e `incidentesService.test.ts` con `apiClient.GET` mockeado | `delegacionId`, `estado`, `fechaDesde`, `fechaHasta`, `eventoAtpId`, `busqueda` | Ambas funciones remiten los parámetros esperados a `apiClient.GET` y `misionesService` prioriza `delegacionId` sobre traducción por nombre | Verificado en `misionesService.test.ts` (`14/14` en `25ms`) e `incidentesService.test.ts` (`11/11` en `12ms`); nota: valores `""` en `incidentesService` permanecen cubiertos por `BUG-H51-WEB-04` | **APROBADO** | 07/12/2026 23:45 | - | feat(supervisor): implementar hook useFiltrosSupervisor y BarraFiltrosSupervisor con URLSearchParams (H51) |
| `CP-H51-WEB-10` | Validación en vivo de endpoints `GET /api/misiones`, `GET /api/incidentes` y `GET /api/eventos-atp`: filtros H51 (`200`), errores Zod (`400`), escape `ILIKE` y RBAC (`401`/`403`) | Contrato / Seguridad | API en Vivo (cURL) | Crítica | Servicio `sgrai-api` activo en `http://localhost:3001` y PostgreSQL en puerto `5001` | Tokens JWT `supervisor@valdivia.cl`, `encargado@valdivia.cl`, `callcenter@valdivia.cl`; queries válidas e inválidas (`2026-02-30`, rango invertido, >366 días, UUID inválido, >120 chars, `%`) | `GET /api/misiones` y `GET /api/eventos-atp` retornan `200 OK` al Supervisor; `GET /api/incidentes` retorna `200 OK` al Encargado con filtros H51; rechazos `400`, `401` y `403` consistentes y `%` escapado sin coincidencia degenerada | Verificado vía cURL real: `200 OK` (`38` misiones sin filtro, `18` filtradas, `0` con `busqueda=%`), `400` en 5 casos inválidos, `401` sin JWT y `403` para Call Center en `/api/misiones` | **APROBADO** | 07/12/2026 23:45 | - | feat(supervision): estandarizar filtros homogéneos H51 en incidentes, misiones e índices 094 |
| `CP-H51-WEB-11` | Paridad exacta de `src/types/api-generated.d.ts` frente al OpenAPI vivo e índices PostgreSQL en migración `094` | Contrato / Esquema BD | Tipos / Migración | Alta | `sgrai-api` exponiendo `GET /openapi.json` e inspección de migración `094_indices_filtros_homogeneos_supervisor.ts` | `npx openapi-typescript http://localhost:3001/openapi.json -o /tmp/h51-openapi-live.d.ts` y `diff -u` | `0` diferencias entre OpenAPI vivo y `src/types/api-generated.d.ts`, e índices compuestos creados de forma idempotente (`IF NOT EXISTS`) | `diff -u` arroja `DIFF_LINES=0`; migración `094` define 3 índices compuestos/parciales idempotentes en `incidente` y `mision` con `down()` reversible | **APROBADO** | 07/12/2026 23:45 | - | feat(supervisor): implementar hook useFiltrosSupervisor y BarraFiltrosSupervisor con URLSearchParams (H51) |
| `CP-H51-WEB-12` | Regresión completa `sgrai-web` (`181` suites), pruebas `sgrai-api` (`4` suites), `tsc`, `eslint`, build de producción y convergencia con `origin/develop` | Regresión / Build / Git | Repositorio | Crítica | Ejecución integral de scripts de calidad y simulación de merge en `feature/h51-filtros-homogeneos-supervisor` | `npm test -- --run`, `npx tsc --noEmit`, `npm run lint`, `npx next build --webpack`, `git merge-tree --write-tree origin/develop HEAD` | 100% de pruebas, compilación TypeScript, ESLint (`0` errores), build webpack (`52/52` rutas) y merge sin conflictos | `181/181` suites (`1405/1405` tests en `38.40s`) y `4/4` suites API (`41/41` tests en `898ms`) aprobadas; `tsc` = 0 errores; `eslint` = 0 errores; `next build` = 52/52 rutas; `merge-tree` = 0 conflictos | **APROBADO** | 07/12/2026 23:45 | - | docs(supervisor): documentar estándar de filtros homogéneos H51 y manual de usuario |

---

## 4. Bloque TSV

```tsv
ID Caso	Título del Caso de Prueba	Tipo de Prueba	Nivel	Prioridad	Precondición	Datos de Prueba (Payload / Headers / Query)	Resultado Esperado	Resultado Obtenido	Estado	Fecha / Hora Ejecución	Fecha / Hora Re-Test	Solución / Commit
BUG-H51-WEB-01	Integración de useFiltrosSupervisor y BarraFiltrosSupervisor en las 4 vistas del módulo Supervisión (Dashboard, Incidentes, Misiones, Mapa) y disponibilidad de sus rutas/endpoints (CA-1)	Integración / Cobertura	Sistema / Rutas	Crítica	Rama feature/h51-filtros-homogeneos-supervisor en sgrai-web y sgrai-api	Rutas /gestion/dashboard, /gestion/supervisor/incidentes, /gestion/supervisor/misiones, /gestion/supervisor/mapa; GET /api/dashboard/estadisticas y GET /api/incidentes con JWT Supervisor	Las 4 vistas existen en src/app/, habilitan enlaces activos en AppSidebar (navItems.ts) e integran BarraFiltrosSupervisor + useFiltrosSupervisor, con endpoints respondiendo 200 OK al Supervisor	Solo /gestion/supervisor/misiones existe e integra H51; Dashboard sigue disabled: true en navItems.ts, Incidentes y Mapa no existen en la rama, GET /api/dashboard/estadisticas retorna 404 y GET /api/incidentes retorna 403 para supervisor@valdivia.cl	ABIERTO	07/12/2026 23:45	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H51-WEB-02	Debounce de 300 ms en búsqueda libre sin disparos inmediatos hacia GET /api/misiones en SupervisorMisionesPage (CA-5)	Rendimiento / Reactividad	UI / Hook	Alta	Vista /gestion/supervisor/misiones renderizada con useFiltrosSupervisor y useMisiones	Pulsaciones sucesivas en Búsqueda libre: P, Pi, Pic, Pica antes de 300 ms	misionesService.listar no se invoca por cada carácter; se ejecuta una sola consulta tras 300 ms con busqueda='Pica'	Cada tecla dispara FilterSearchInput (0 ms) -> manejarCambioFiltro -> cambiarPagina(1), creando nuevo objeto en useMisiones y disparando misionesService.listar inmediatamente por tecla con el filtro antiguo	ABIERTO	07/12/2026 23:45	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H51-WEB-03	Sincronización de paginación (page/limit) y reinicio de página ante cambios externos de URLSearchParams en SupervisorMisionesPage (CA-3)	Funcional / Navegación	UI / Hook	Alta	Usuario en página 2 (meta.page = 2) navega por historial del navegador o enlace hacia un filtro con <= 20 registros	Cambio externo de useSearchParams() de ?estado=COMPLETADA (pág. 2) a ?estado=RECHAZADA (total 3 registros)	La página se reinicia a 1 (o se sincroniza desde URL) mostrando los 3 registros coincidentes	useMisiones mantiene page: 2 en estado local mientras actualiza filtrosExternos, consultando page=2 y mostrando falsamente EmptyState ("No hay misiones coincidentes")	ABIERTO	07/12/2026 23:45	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H51-WEB-04	Sanitización de query parameters vacíos (""), tipado OpenAPI sin cast forzado y manejo 400/403 en incidentesService.listar()	Contrato API / Integración	Service / DAL	Alta	Invocación de incidentesService.listar() con campos vacíos de FiltrosSupervisorState o error 400/403	{ delegacionId: '', fechaDesde: '', fechaHasta: '', eventoAtpId: '', busqueda: '' } contra GET /api/incidentes	Omite parámetros vacíos de la URL, prescinde de as unknown as, expone mensaje 400 de validación y usa mensaje RBAC neutro en 403	incidentesService.listar envía ?delegacionId=&fechaDesde=&busqueda=, provocando 400 Bad Request en sgrai-api (Invalid UUID / YYYY-MM-DD); conserva as unknown as y texto fijo de Encargado en 403	ABIERTO	07/12/2026 23:45	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H51-WEB-05	Consistencia de contador con mostrarEstado=false, etiquetas legibles de Evento ATP, límite 120 chars en input, limpieza de borrador y clic en ruta activa de AppSidebar	Usabilidad / Estado / UI	Componente / Hook	Media	BarraFiltrosSupervisor con mostrarEstado=false y ?estado=EN_CURSO; carga lenta/fallida de ATP; texto >120 chars; navegación AppSidebar sobre misma ruta	mostrarEstado=false con filtros.estado='EN_CURSO'; eventoAtpId sin catálogo; texto de 130 chars; clic en enlace activo con ?estado=EN_CURSO	No contabiliza estado oculto, no exhibe UUID crudo de ATP, acota input a 120 chars, descarta borradores obsoletos al cambiar URL y preserva estado al pulsar ruta activa	Muestra "1 activo" sin chips visibles; exhibe UUID técnico crudo mientras carga/falla ATP; input acepta >120 chars; busquedaBorrador puede resucitar tras volver a urlBase; AppSidebar borra estado en misma ruta	ABIERTO	07/12/2026 23:45	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H51-WEB-06	Eliminación de warning act(...) en BarraFiltrosSupervisor.test.tsx y cobertura de selectores, chips individuales, debounce y error de rango en página	Calidad de Pruebas	Suite Vitest	Baja	Ejecución de suites Vitest en src/components/supervisor/	npx vitest run src/components/supervisor/__tests__/BarraFiltrosSupervisor.test.tsx y SupervisorMisionesPage.test.tsx	0 warnings act(...) en stderr y cobertura explícita de selectores, eliminación de chip individual, debounce sin ráfagas y bloqueo por errorRangoFechas	BarraFiltrosSupervisor.test.tsx emite warning An update to BarraFiltrosSupervisor inside a test was not wrapped in act(...) y faltan aserciones en página para debounce, selectores y error de rango	ABIERTO	07/12/2026 23:45	(Pendiente)	Pendiente (Rechazado en Code Review)
CP-H51-WEB-01	Parseo y saneamiento defensivo de parámetros válidos y corruptos desde URLSearchParams en parsearFiltrosSupervisorDesdeSearchParams (CA-2, CA-3)	Pruebas Unitarias	Utilidad / Tipos	Crítica	Suite useFiltrosSupervisor.test.ts	delegacionId=3000...0001&estado=en_curso&fechaDesde=2026-10-01&fechaHasta=2026-10-31&eventoAtpId=5000...0001&busqueda=%20Picarte%20; luego valores corruptos (no-uuid, 2026-02-30, INVALIDO)	Normaliza estado a mayúsculas, recorta busqueda y reemplaza valores corruptos o fechas inexistentes por cadena vacía sin lanzar excepciones	Verificado en useFiltrosSupervisor.test.ts (5/5 tests aprobados en 31ms): parsea valores válidos y retorna FILTROS_SUPERVISOR_VACIOS ante entradas corruptas	APROBADO	07/12/2026 23:45	-	feat(supervisor): implementar hook useFiltrosSupervisor y BarraFiltrosSupervisor con URLSearchParams (H51)
CP-H51-WEB-02	Serialización en serializarFiltrosSupervisorASearchParams preservando parámetros propios de vista y reiniciando page (CA-3)	Pruebas Unitarias	Utilidad / Tipos	Alta	Suite useFiltrosSupervisor.test.ts	Base 'tipoMision=PREVENCION&page=4&limit=20' con { reiniciarPagina: true } y filtros H51 parciales	Mantiene tipoMision y limit, elimina page, escribe criterios no vacíos y elimina claves vacías	Verificado en useFiltrosSupervisor.test.ts: preserva tipoMision=PREVENCION y limit=20, elimina page y fechaHasta	APROBADO	07/12/2026 23:45	-	feat(supervisor): implementar hook useFiltrosSupervisor y BarraFiltrosSupervisor con URLSearchParams (H51)
CP-H51-WEB-03	Validación en cliente de rango de fechas (fechaDesde <= fechaHasta y máximo 366 días) y alerta accesible role="alert" en BarraFiltrosSupervisor (CA-2, CA-7)	Pruebas Unitarias / A11y	Utilidad / UI	Alta	Render de BarraFiltrosSupervisor con fechaDesde > fechaHasta o rango > 366 días	('2026-10-01','2026-10-31'), ('2026-11-10','2026-11-01'), ('2025-01-01','2026-01-03')	Retorna mensaje descriptivo ante rango invertido o > 366 días, muestra role="alert" y aplica aria-invalid="true" + aria-describedby en ambos inputs de fecha	Validado en useFiltrosSupervisor.test.ts y BarraFiltrosSupervisor.test.tsx: alerta role="alert" visible con mensaje exacto y atributos ARIA aplicados	APROBADO	07/12/2026 23:45	-	feat(supervisor): implementar hook useFiltrosSupervisor y BarraFiltrosSupervisor con URLSearchParams (H51)
CP-H51-WEB-04	Inicialización bidireccional desde enlace compartido en /gestion/supervisor/misiones y consulta a misionesService.listar (CA-2, CA-3)	Integración / UI	Página / Vista	Crítica	Usuario con permiso misiones:leer accede a URL con filtros precargados	?delegacionId=3000...0003&estado=CANCELADA&fechaDesde=2026-10-01&fechaHasta=2026-10-31&eventoAtpId=5000...0001&busqueda=Collico&tipoMision=RECUPERACION	Pobla los controles de cabecera con los valores de la URL e invoca misionesService.listar con todos los filtros activos combinados	Verificado en SupervisorMisionesPage.test.tsx (5/5 tests en 552ms): inputs muestran valores de URL y misionesService.listar recibe todos los parámetros esperados	APROBADO	07/12/2026 23:45	-	feat(supervisor): implementar hook useFiltrosSupervisor y BarraFiltrosSupervisor con URLSearchParams (H51)
CP-H51-WEB-05	Botón visible "Limpiar Filtros" restableciendo filtros estándar y adicionales (tipoMision) y limpiando la URL en un clic (CA-4)	Funcional / UX	Hook / Página	Crítica	Filtros estándar y tipoMision activos en /gestion/supervisor/misiones	Clic sobre botón Limpiar Filtros	Restablece todos los filtros a valores por defecto, limpia tipoMision y ejecuta router.replace('/gestion/supervisor/misiones', { scroll: false })	Verificado en useFiltrosSupervisor.test.ts, BarraFiltrosSupervisor.test.tsx y SupervisorMisionesPage.test.tsx: URL restablecida a ruta base limpia en un clic	APROBADO	07/12/2026 23:45	-	feat(supervisor): implementar hook useFiltrosSupervisor y BarraFiltrosSupervisor con URLSearchParams (H51)
CP-H51-WEB-06	Despliegue consistente de EmptyState institucional en SupervisorMisionesTabla ante 0 resultados y ocultamiento de Pagination (CA-6)	Funcional / UI	Componente / Tabla	Alta	Consulta de misiones devuelve data: [] y total: 0 (con y sin filtros activos)	meta: { total: 0, page: 1, limit: 20, totalPages: 0 }	Renderiza EmptyState institucional (con botón "Limpiar filtros" si hayFiltrosActivos = true) y oculta el paginador	Validado en SupervisorMisionesPage.test.tsx y revisión de SupervisorMisionesTabla.tsx + Pagination.tsx (currentTotal <= 0 retorna null)	APROBADO	07/12/2026 23:45	-	feat(supervisor): implementar vista de listado de misiones solo lectura y drawer de inspección (H48)
CP-H51-WEB-07	Conformidad visual municipal (GEMINI.md) y accesibilidad de BarraFiltrosSupervisor: CSS Modules, border-radius: 0px, lucide-react, 0 emojis y sin next/font/google (CA-7)	Estándar UI / A11y	Estático / UI	Media	Inspección de BarraFiltrosSupervisor.tsx, BarraFiltrosSupervisor.module.css y escaneo global del código fuente	grep -rn "next/font/google" src y análisis Unicode de pictogramas	Cero emojis, cero next/font/google, esquinas rectas 0px, tokens institucionales (--color-primary-teal, --color-danger) e íconos lucide-react	BarraFiltrosSupervisor.test.tsx y escaneo de archivos H51 confirman 0 emojis, next/font/google ausente, CSS Modules con --radius-none: 0px y roles/etiquetas ARIA presentes	APROBADO	07/12/2026 23:45	-	feat(supervisor): implementar hook useFiltrosSupervisor y BarraFiltrosSupervisor con URLSearchParams (H51)
CP-H51-WEB-08	Construcción de enlaces entre vistas del módulo en construirUrlSupervisorConFiltros y AppSidebar preservando filtros transversales y omitiendo estado	Pruebas Unitarias / Navegación	Utilidad / Sidebar	Alta	Usuario simulado en /gestion/supervisor/incidentes con filtros transversales + estado en URL	Query ?delegacionId=3000...0001&estado=EN_ATENCION&fechaDesde=2026-10-01&busqueda=Picarte; clic en Supervisión de Misiones	Propaga delegacionId, fechaDesde, fechaHasta, eventoAtpId, busqueda y omite estado al cambiar de entidad	Verificado en useFiltrosSupervisor.test.ts y AppSidebar.test.tsx (7/7 tests aprobados en 384ms) sobre componente aislado con mock de ruta	APROBADO	07/12/2026 23:45	-	feat(supervisor): implementar hook useFiltrosSupervisor y BarraFiltrosSupervisor con URLSearchParams (H51)
CP-H51-WEB-09	Propagación de filtros H51 no vacíos en misionesService.listar() e incidentesService.listar() y saneamiento de vacíos en misionesService	Pruebas Unitarias	Service / DAL	Alta	Suites misionesService.test.ts e incidentesService.test.ts con apiClient.GET mockeado	delegacionId, estado, fechaDesde, fechaHasta, eventoAtpId, busqueda	Ambas funciones remiten los parámetros esperados a apiClient.GET y misionesService prioriza delegacionId sobre traducción por nombre	Verificado en misionesService.test.ts (14/14 en 25ms) e incidentesService.test.ts (11/11 en 12ms); nota: valores "" en incidentesService permanecen cubiertos por BUG-H51-WEB-04	APROBADO	07/12/2026 23:45	-	feat(supervisor): implementar hook useFiltrosSupervisor y BarraFiltrosSupervisor con URLSearchParams (H51)
CP-H51-WEB-10	Validación en vivo de endpoints GET /api/misiones, GET /api/incidentes y GET /api/eventos-atp: filtros H51 (200), errores Zod (400), escape ILIKE y RBAC (401/403)	Contrato / Seguridad	API en Vivo (cURL)	Crítica	Servicio sgrai-api activo en http://localhost:3001 y PostgreSQL en puerto 5001	Tokens JWT supervisor@valdivia.cl, encargado@valdivia.cl, callcenter@valdivia.cl; queries válidas e inválidas (2026-02-30, rango invertido, >366 días, UUID inválido, >120 chars, %)	GET /api/misiones y GET /api/eventos-atp retornan 200 OK al Supervisor; GET /api/incidentes retorna 200 OK al Encargado con filtros H51; rechazos 400, 401 y 403 consistentes y % escapado sin coincidencia degenerada	Verificado vía cURL real: 200 OK (38 misiones sin filtro, 18 filtradas, 0 con busqueda=%), 400 en 5 casos inválidos, 401 sin JWT y 403 para Call Center en /api/misiones	APROBADO	07/12/2026 23:45	-	feat(supervision): estandarizar filtros homogéneos H51 en incidentes, misiones e índices 094
CP-H51-WEB-11	Paridad exacta de src/types/api-generated.d.ts frente al OpenAPI vivo e índices PostgreSQL en migración 094	Contrato / Esquema BD	Tipos / Migración	Alta	sgrai-api exponiendo GET /openapi.json e inspección de migración 094_indices_filtros_homogeneos_supervisor.ts	npx openapi-typescript http://localhost:3001/openapi.json -o /tmp/h51-openapi-live.d.ts y diff -u	0 diferencias entre OpenAPI vivo y src/types/api-generated.d.ts, e índices compuestos creados de forma idempotente (IF NOT EXISTS)	diff -u arroja DIFF_LINES=0; migración 094 define 3 índices compuestos/parciales idempotentes en incidente y mision con down() reversible	APROBADO	07/12/2026 23:45	-	feat(supervisor): implementar hook useFiltrosSupervisor y BarraFiltrosSupervisor con URLSearchParams (H51)
CP-H51-WEB-12	Regresión completa sgrai-web (181 suites), pruebas sgrai-api (4 suites), tsc, eslint, build de producción y convergencia con origin/develop	Regresión / Build / Git	Repositorio	Crítica	Ejecución integral de scripts de calidad y simulación de merge en feature/h51-filtros-homogeneos-supervisor	npm test -- --run, npx tsc --noEmit, npm run lint, npx next build --webpack, git merge-tree --write-tree origin/develop HEAD	100% de pruebas, compilación TypeScript, ESLint (0 errores), build webpack (52/52 rutas) y merge sin conflictos	181/181 suites (1405/1405 tests en 38.40s) y 4/4 suites API (41/41 tests en 898ms) aprobadas; tsc = 0 errores; eslint = 0 errores; next build = 52/52 rutas; merge-tree = 0 conflictos	APROBADO	07/12/2026 23:45	-	docs(supervisor): documentar estándar de filtros homogéneos H51 y manual de usuario
```

---

## 5. Guía de Ejecución Paso a Paso y Evidencias Replicables

### 5.1. Pruebas Automatizadas en `sgrai-web` y `sgrai-api` (Vitest)

#### Comando 1: Suites focalizadas de H51 y H48 en `sgrai-web`
```bash
npx vitest run \
  src/hooks/__tests__/useFiltrosSupervisor.test.ts \
  src/components/supervisor/__tests__/BarraFiltrosSupervisor.test.tsx \
  src/components/supervisor/misiones/__tests__/SupervisorMisionesPage.test.tsx \
  src/components/supervisor/misiones/__tests__/SupervisorMisionDetalleDrawer.test.tsx \
  src/components/layout/__tests__/AppSidebar.test.tsx \
  src/services/__tests__/incidentesService.test.ts \
  src/services/__tests__/misionesService.test.ts
```

**Salida real observada:**
```text
 ✓ src/services/__tests__/incidentesService.test.ts (11 tests) 12ms
 ✓ src/services/__tests__/misionesService.test.ts (14 tests) 25ms
 ✓ src/hooks/__tests__/useFiltrosSupervisor.test.ts (5 tests) 31ms
 ✓ src/components/supervisor/__tests__/BarraFiltrosSupervisor.test.tsx (2 tests) 272ms
   stderr: An update to BarraFiltrosSupervisor inside a test was not wrapped in act(...).
 ✓ src/components/supervisor/misiones/__tests__/SupervisorMisionDetalleDrawer.test.tsx (1 test) 279ms
 ✓ src/components/layout/__tests__/AppSidebar.test.tsx (7 tests) 384ms
 ✓ src/components/supervisor/misiones/__tests__/SupervisorMisionesPage.test.tsx (5 tests) 552ms

 Test Files  7 passed (7)
      Tests  45 passed (45)
   Duration  2.33s
```

#### Comando 2: Ejecución filtrada `-t "H51"` y regresión completa de `sgrai-web`
```bash
npm test -- --run -t "H51"
npm test -- --run
```

**Salidas reales observadas:**
```text
# npm test -- --run -t "H51"
 Test Files  6 passed | 175 skipped (181)
      Tests  15 passed | 1390 skipped (1405)
   Duration  26.69s

# npm test -- --run
 Test Files  181 passed (181)
      Tests  1405 passed (1405)
   Duration  38.40s
```

#### Comando 3: Suites de contrato, esquema y repositorio H51 en `sgrai-api`
```bash
npx vitest run --dir ../api --config ../api/vitest.config.ts \
  ../api/src/lib/shared/__tests__/supervisor-filters.schema.test.ts \
  ../api/src/app/api/incidentes/__tests__/route.test.ts \
  ../api/src/app/api/misiones/__tests__/route.test.ts \
  ../api/src/modules/misiones/__tests__/mision-listado.test.ts
```

**Salida real observada:**
```text
 ✓ ../api/src/lib/shared/__tests__/supervisor-filters.schema.test.ts (6 tests) 10ms
 ✓ ../api/src/modules/misiones/__tests__/mision-listado.test.ts (10 tests) 13ms
 ✓ ../api/src/app/api/misiones/__tests__/route.test.ts (19 tests) 34ms
 ✓ ../api/src/app/api/incidentes/__tests__/route.test.ts (6 tests) 19ms

 Test Files  4 passed (4)
      Tests  41 passed (41)
   Duration  898ms
```

---

### 5.2. Verificación Estática, Build de Producción, OpenAPI y Convergencia Git

```bash
npx tsc --noEmit
npm run lint
npx eslint src/types/supervisorFiltros.ts src/hooks/useFiltrosSupervisor.ts src/hooks/useMisiones.ts \
  src/components/supervisor/BarraFiltrosSupervisor.tsx src/components/layout/AppSidebar.tsx \
  "src/app/(gestion)/gestion/supervisor/misiones/page.tsx" src/services/incidentesService.ts \
  src/services/misionesService.ts src/hooks/__tests__/useFiltrosSupervisor.test.ts \
  src/components/supervisor/__tests__/BarraFiltrosSupervisor.test.tsx \
  src/components/supervisor/misiones/__tests__/SupervisorMisionesPage.test.tsx \
  src/components/layout/__tests__/AppSidebar.test.tsx
npx next build --webpack
grep -rn "next/font/google" src || echo "OK: sin Google Fonts"
git merge-tree --write-tree origin/develop HEAD
npx openapi-typescript http://localhost:3001/openapi.json -o /tmp/h51-openapi-live.d.ts && diff -u src/types/api-generated.d.ts /tmp/h51-openapi-live.d.ts | wc -l
```

**Salidas reales observadas:**
```text
npx tsc --noEmit                                     -> Exit code 0 (0 errores)
npm run lint                                         -> Exit code 0 (0 errores, 5 warnings preexistentes fuera de H51)
npx eslint <12 archivos H51>                         -> Exit code 0 (0 errores, 0 warnings)
npx next build --webpack                             -> Compiled successfully in 12.4s | Finished TypeScript in 2.2s | 52/52 rutas (1177ms, exit code 0)
grep -rn "next/font/google" src                      -> OK: sin Google Fonts
git merge-tree --write-tree origin/develop HEAD      -> Exit code 0 (0 conflictos)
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

#### Paso 2: Pruebas RBAC (`401` / `403`) y existencia de endpoints del módulo (`GET /api/misiones`, `GET /api/incidentes`, `GET /api/dashboard/estadisticas`, `GET /api/eventos-atp`)
```bash
# Sin token -> 401
curl -sS -w "\nHTTP:%{http_code}\n" "http://localhost:3001/api/misiones"

# Call Center sin misiones:leer -> 403
curl -sS -w "\nHTTP:%{http_code}\n" -H "Authorization: Bearer $CC_TOKEN" "http://localhost:3001/api/misiones"

# Supervisor en GET /api/incidentes (brecha BUG-H51-WEB-01) -> 403
curl -sS -w "\nHTTP:%{http_code}\n" -H "Authorization: Bearer $SUP_TOKEN" "http://localhost:3001/api/incidentes?page=1&limit=2"

# Dashboard estadísticas en rama H51 (brecha BUG-H51-WEB-01) -> 404
curl -sS -w "\nHTTP:%{http_code}\n" "http://localhost:3001/api/dashboard/estadisticas"

# Supervisor en GET /api/eventos-atp -> 200 OK
curl -sS -w "\nHTTP:%{http_code}\n" -H "Authorization: Bearer $SUP_TOKEN" "http://localhost:3001/api/eventos-atp?limit=5"
```

**Respuestas reales observadas:**
```http
# GET /api/misiones (sin token) -> HTTP:401
{"message":"Se requiere cabecera de autenticación Authorization: Bearer <token>."}

# GET /api/misiones (Call Center) -> HTTP:403
{"message":"No cuenta con el permiso requerido: misiones:leer"}

# GET /api/incidentes (Supervisor con permiso incidentes:leer) -> HTTP:403
{"message":"No cuenta con el permiso requerido: incidentes:kanban"}

# GET /api/dashboard/estadisticas -> HTTP:404

# GET /api/eventos-atp?limit=5 (Supervisor) -> HTTP:200
{"message":"Listado de Eventos ATP obtenido exitosamente.","data":[...],"meta":{"total":5,"page":1,"limit":5,"totalPages":1,"hasNext":false,"hasPrev":false}}
```

#### Paso 3: Consultas multicriterio H51 (`200 OK`) y validaciones Zod (`400 Bad Request`)
```bash
# Misiones con filtros homogéneos H51 -> 200 OK
curl -sS -w "\nHTTP:%{http_code}\n" -H "Authorization: Bearer $SUP_TOKEN" \
  "http://localhost:3001/api/misiones?delegacionId=30000000-0000-4000-8000-000000000001&fechaDesde=2026-01-01&fechaHasta=2026-12-31&busqueda=MIS&page=1&limit=2"

# Búsqueda con comodín ILIKE (%) escapado -> 200 OK (0 falsos positivos)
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

# Parámetros vacíos (reproducción BUG-H51-WEB-04) -> 400 Bad Request
curl -sS -w "\nHTTP:%{http_code}\n" -H "Authorization: Bearer $ENC_TOKEN" \
  "http://localhost:3001/api/incidentes?delegacionId=&fechaDesde=&busqueda="
```

**Respuestas reales observadas:**
```json
// GET /api/misiones con filtros H51 (HTTP:200)
{"message":"Listado de misiones obtenido exitosamente","data":[{"id":"f4140000-0000-4000-8000-000000000001","codigo":"MIS-H41-QA-001","estado":"DESPACHADA","delegacionId":"30000000-0000-4000-8000-000000000001","delegacionNombre":"Delegación Municipal Norte"},{"id":"d1e10000-0000-4000-8000-000000000002","codigo":"MIS-EST-0002","estado":"EN_CURSO","delegacionId":"30000000-0000-4000-8000-000000000001"}],"meta":{"total":18,"page":1,"limit":2,"totalPages":9,"hasNext":true,"hasPrev":false}}

// GET /api/misiones?busqueda=%25 (HTTP:200)
{"message":"Listado de misiones obtenido exitosamente","data":[],"meta":{"total":0,"page":1,"limit":20,"totalPages":0,"hasNext":false,"hasPrev":false}}

// GET /api/misiones?fechaDesde=2026-11-15&fechaHasta=2026-11-01 (HTTP:400)
{"message":"Parámetros de consulta inválidos.","errors":[{"campo":"fechaDesde","mensaje":"fechaDesde no puede ser posterior a fechaHasta."}]}

// GET /api/misiones?fechaDesde=2025-01-01&fechaHasta=2026-01-03 (HTTP:400)
{"message":"Parámetros de consulta inválidos.","errors":[{"campo":"fechaHasta","mensaje":"El rango entre fechaDesde y fechaHasta no puede superar los 366 días."}]}

// GET /api/misiones?fechaDesde=2026-02-30 (HTTP:400)
{"message":"Parámetros de consulta inválidos.","errors":[{"campo":"fechaDesde","mensaje":"fechaDesde no corresponde a una fecha de calendario válida."}]}

// GET /api/incidentes?delegacionId=&fechaDesde=&busqueda= (HTTP:400 - BUG-H51-WEB-04)
{"message":"Parámetros de consulta inválidos.","errors":[{"campo":"delegacionId","mensaje":"El identificador de delegación debe ser un UUID válido"},{"campo":"fechaDesde","mensaje":"El formato de fecha debe ser YYYY-MM-DD"}]}
```

---

## 6. Matriz de Trazabilidad de Criterios de Aceptación (CA)

| Criterio de Aceptación (CA) | Casos Asociados | Estado QA | Observaciones Técnicas |
|---|---|:---:|---|
| **CA-1:** Todas las vistas del módulo de supervisión (Dashboard, Incidentes, Misiones y Mapa) deben incorporar una barra de filtros unificada en su cabecera. | `BUG-H51-WEB-01`, `CP-H51-WEB-04` | 🔴 **INCUMPLIMIENTO PARCIAL** | Solo `/gestion/supervisor/misiones` existe e incorpora `BarraFiltrosSupervisor` y `useFiltrosSupervisor`. `Dashboard`, `Incidentes` y `Mapa` no están presentes/integrados en esta rama, `Dashboard` continúa `disabled: true` en `navItems.ts` y en `sgrai-api` faltan `/api/dashboard/estadisticas` y el acceso `incidentes:leer` en `/api/incidentes`. |
| **CA-2:** La barra de filtros debe soportar `delegacionId`, `estado`, rango de fechas (desde/hasta), `eventoAtpId` y búsqueda libre (`busqueda`). | `CP-H51-WEB-01`, `CP-H51-WEB-03`, `CP-H51-WEB-04`, `CP-H51-WEB-10`, `BUG-H51-WEB-04`, `BUG-H51-WEB-05` | 🟡 **OBSERVADO** | Los 6 criterios están implementados en `BarraFiltrosSupervisor` y respaldados en `/api/misiones` e `/api/incidentes`; persisten observaciones en `incidentesService.listar()` con parámetros `""`, `mostrarEstado={false}`, UUID crudo de ATP y falta de `maxLength={120}`. |
| **CA-3:** Sincronización bidireccional con `URLSearchParams` permitiendo compartir enlaces filtrados o recargar preservando el contexto. | `CP-H51-WEB-01`, `CP-H51-WEB-02`, `CP-H51-WEB-04`, `CP-H51-WEB-08`, `BUG-H51-WEB-03`, `BUG-H51-WEB-05` | 🟡 **OBSERVADO** | La sincronización de los 6 filtros estándar funciona correctamente al recargar/compartir; queda abierto `BUG-H51-WEB-03` por falta de sincronización de `page` frente a historial del navegador y observaciones de `useFiltrosSupervisor` / `AppSidebar`. |
| **CA-4:** Botón visible `'Limpiar Filtros'` que restablezca todos los parámetros a sus valores por defecto con un clic. | `CP-H51-WEB-05` | 🟢 **CUMPLIDO** | Botón visible `"Limpiar Filtros"` en cabecera y acción `"Quitar todos"` en chips activos restablecen filtros estándar y `clavesExtrasAlLimpiar` (`tipoMision`), limpiando la URL en un clic. |
| **CA-5:** Interacción inmediata con tabla y gráficos, aplicando *debounce* en el campo de búsqueda de texto. | `BUG-H51-WEB-02`, `BUG-H51-WEB-06` | 🔴 **NO CUMPLE** | `SupervisorMisionesPage` llama a `cambiarPagina(1)` en cada pulsación de tecla (`debounceBusquedaMs={0}` en `FilterSearchInput`) y `useMisiones.cambiarPagina` crea un nuevo objeto aunque `page === 1`, disparando peticiones HTTP inmediatas en cada carácter sin respetar el *debounce* de 300 ms. |
| **CA-6:** Despliegue consistente de `EmptyState` cuando la combinación de filtros no arroja resultados. | `CP-H51-WEB-06`, `BUG-H51-WEB-03` | 🟢 **CUMPLIDO** *(con observación en pág. > 1)* | `SupervisorMisionesTabla` despliega `<EmptyState />` institucional con acción directa para limpiar filtros cuando `misiones.length === 0`; debe corregirse `BUG-H51-WEB-03` para evitar falsos `EmptyState` tras cambio de filtros en página > 1. |
| **CA-7:** Construcción con CSS Modules y tokens institucionales asegurando plena accesibilidad. | `CP-H51-WEB-03`, `CP-H51-WEB-07` | 🟢 **CUMPLIDO** | `BarraFiltrosSupervisor.module.css` usa exclusivamente tokens institucionales (`--radius-none: 0px`, `--color-primary-teal`, `--color-danger`), `lucide-react`, 0 emojis, atributos `aria-label` / `aria-invalid` / `aria-describedby` / `role="alert"` y sin `next/font/google`. |
