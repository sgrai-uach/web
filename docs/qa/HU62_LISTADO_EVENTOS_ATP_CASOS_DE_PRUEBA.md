# Informe de Auditoría Técnica y Matriz de Casos de Prueba (QA): HU-62 — Listado de Eventos ATP con Resumen de Entidades

> **Documento Oficial de Aseguramiento de Calidad (QA) — Frontend Web**  
> **Proyecto:** Sistema de Gestión de Recursos para Atención de Incidentes (SGRAI) — Dirección de Gestión de Riesgos de Desastres, Municipalidad de Valdivia.  
> **Módulo:** Administración y Gestión Territorial / Eventos de Alerta Temprana Preventiva (`sgrai-web`).  
> **Historia de Usuario:** HU-62 — *"Como Administrador quiero visualizar un listado de eventos ATP con opción de inspeccionar el resumen de entidades e incidentes asociados para monitorear el estado de las alertas comunales vigentes, revisar su historial y dimensionar el volumen de emergencias agrupadas por cada evento."*  
> **Desarrollador Asignado:** Jonaju1  
> **Aplicación Cliente Auditada:** `sgrai-web` (Next.js 16.3.4 Webpack + React 19.2.8 + TypeScript 5 + CSS Modules + Vitest v3.2.7 + Testing Library).  
> **Rama Git Evaluada:** `feature/h62-listado-eventos-atp`  
> **Commits Evaluados (Conventional Commits):**  
> * `feat(web): implementar listado y drawer H62 de Eventos ATP`  
> * `test(web): cubrir filtros, drawer y estados H62`  
> * `docs(web): agregar manual, QA y arquitectura de H62`  
> * `fix(web): abrir catálogo de Eventos ATP desde Centro de Mando`  
> * `docs(web): actualizar accesos a Eventos ATP desde Centro de Mando`  
> * `fix(web): adaptar tabla de Eventos ATP sin scroll horizontal`  
> * `fix(web): ampliar listado de Eventos ATP y evitar títulos truncados`  
> * `fix(web): restaurar alineación de columnas en tabla de Eventos ATP`  
>  
> **Fecha de Auditoría Inicial:** 05 de Diciembre de 2026 21:24  
> **Fecha de Re-Test:** *(Pendiente de corrección por el desarrollador)*  
> **Dictamen Final:** **RECHAZADO EN CODE REVIEW — 7 DEFECTOS ABIERTOS (2 CRÍTICOS, 3 ALTOS, 2 MEDIOS)**

---

## Correcciones aplicadas para Re-Test (07/12/2026)

- `BUG-H62-WEB-01`: rama sincronizada con `develop`; contratos OpenAPI vigentes.
- `BUG-H62-WEB-02`: retorno de acceso denegado corregido a `RUTA_INICIO_GESTION`.
- `BUG-H62-WEB-03`: error con botón Reintentar, sin `EmptyState` falso y con corrección de página fuera de rango.
- `BUG-H62-WEB-04`: filtros coherentes con estado inicial `TODOS`, fechas convertidas a límites locales ISO y búsqueda con debounce de 300 ms.
- `BUG-H62-WEB-05`: drawer aislado por `evento.id`, sin contadores obsoletos y pruebas sin advertencias `act(...)`.
- `BUG-H62-WEB-06`: menús alineados con `eventos_atp:leer`, detalle de solo lectura sin consultas de candidatos, fila sin `role="button"` y uso de `Heading`/CSS Modules.
- `BUG-H62-WEB-07`: manual actualizado a 7 columnas y Sentence Case; pruebas de error, paginación, chips, cambio A→B, backdrop/Espacio y errores del resumen agregadas.

## 1. Resumen Ejecutivo de Calidad

| Métrica | Resultado | Observaciones |
|---|:---:|---|
| **Total de Casos en Matriz** | **21** | 7 Defectos Abiertos (`BUG-H62-WEB-01` a `BUG-H62-WEB-07`) + 14 Casos Funcionales, RBAC e Integración Aprobados |
| **Casos Aprobados (`APROBADO`)** | **14** | Cobertura funcional base de renderizado, paginación H34, apertura del drawer, estado vacío y contrato `200` vacío |
| **Defectos Abiertos (`ABIERTO`)** | **7** | **2 Críticos**, **3 Altos** y **2 Medios** que bloquean el merge a `develop` |
| **Casos Bloqueados (`BLOQUEADO`)** | **0** | Entorno de pruebas unitarias, compilación y contrato HTTP operativos |
| **Tasa de Aprobación Global (% Pass)** | **66.7%** | No apto para integración en `develop` hasta resolver los 7 hallazgos reportados |
| **Sincronización con `develop`** | **Desactualizada (56 commits)** | Divergencia con PR #57 (H33) y PR #60 (H25); colisión directa en `KanbanBoard.tsx` y `api-generated.d.ts` |
| **Análisis Estático (`npm run lint`)** | **0 errores (3 warnings)** | 0 errores ESLint; 3 advertencias preexistentes en `useIncidentesKanban.test.ts`; sin `next/font/google` (`OK: sin Google Fonts`) |
| **Chequeo de Tipos (`npx tsc --noEmit`)** | **Condicional a caché `.next`** | Fallo inicial por artefactos `.next/types` obsoletos; 0 errores tras regenerar caché con `npm run build` |
| **Compilación (`npm run build`)** | **Exitosa (51 rutas)** | Compilación Webpack exitosa; genera rutas `/gestion/admin/eventos-atp` y `/admin/eventos-atp` sin errores |
| **Suites del Módulo HU-62 (Vitest)** | **64/64 tests pass** | 9/9 archivos ejecutados (`3.25s`); se registran 5 advertencias `act(...)` en `EventoAtpResumenDrawer.test.tsx` |
| **Suite Global `sgrai-web` (Vitest)** | **1270/1270 tests pass** | 172/172 archivos ejecutados (`33.22s`) |
| **Verificación HTTP contra `sgrai-api`** | **Parcial (BD local sin migración 076)** | `admin@valdivia.cl` (`200`, `400`, `404`), `callcenter@valdivia.cl` (`403`) y anónimo (`401`) validados; `encargado@valdivia.cl` devolvió `403` por ausencia de `eventos_atp:leer` en la BD local en ejecución |

---

## 2. Registro Técnico de Defectos Detectados

Durante la auditoría estática, revisión funcional de criterios de aceptación y pruebas de integración sobre la rama `feature/h62-listado-eventos-atp` con fecha **05/12/2026 21:24**, se identificaron **7 defectos reales** que impiden aprobar la integración hacia `develop`:

| ID Defecto | Título y Descripción Técnica del Defecto | Severidad | Archivo(s) Afectado(s) | Fecha Detección | Estado | Fecha Re-Test | Solución / Commit |
|---|---|:---:|---|:---:|:---:|:---:|---|
| `BUG-H62-WEB-01` | **Desincronización crítica con `develop` (56 commits de atraso), conflictos de merge y desfase en `api-generated.d.ts`:** La rama diverge en `3dae2958`, omitiendo PR #57 (H33) y PR #60 (H25). Existen conflictos directos al fusionar `develop` en `KanbanBoard.tsx` y `api-generated.d.ts`, y faltan 4 endpoints OpenAPI ya integrados en `develop` (`/api/eventos-atp/asistencia-social/{id}`, `/api/incidentes/{id}/asistencia-social`, `/api/eventos-atp/prevencion/{id}`, `/api/eventos-atp/prevencion/{id}/recursos`). | **Crítica** | `src/components/mando/KanbanBoard.tsx`, `src/types/api-generated.d.ts` | 05/12/2026 21:24 | **ABIERTO** | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H62-WEB-02` | **Enlace roto (HTTP 404 Not Found) en `AccesoDenegadoState` de `EventosAtpPage` hacia rutas inexistentes `/gestion/admin` y `/admin`:** `panelPath` construye `/gestion/admin` o `/admin`, rutas sin `page.tsx` en `src/app/` (y `src/proxy.ts` redirige `/admin` hacia `/gestion/admin`), provocando HTTP 404 al pulsar "Volver al Panel de Administración" (regresión de `BUG-H61-WEB-01`). | **Crítica** | `src/app/(admin)/admin/eventos-atp/page.tsx` | 05/12/2026 21:24 | **ABIERTO** | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H62-WEB-03` | **Falso `EmptyState` durante errores HTTP/red, prop `refrescar` sin uso y usuario atrapado en páginas fuera de rango:** Ante errores `500`/`400` o de red, `EventosAtpPage` renderiza simultáneamente `<InlineNotice>` y `<EventosAtpEmptyState title="Aún no hay Eventos ATP registrados" />` sin botón de reintento (`refrescar` queda muerto). Si la URL apunta a `?page=2` con `total > 0` y `totalPages === 1`, se oculta `<Pagination>` y el usuario queda sin controles para volver a la página 1. | **Alta** | `src/app/(admin)/admin/eventos-atp/page.tsx` | 05/12/2026 21:24 | **ABIERTO** | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H62-WEB-04` | **Contradicción de filtros `ACTIVO` vs `TODOS` en `limpiarFiltros`/`tieneFiltros`, desfase horario UTC en fechas y ausencia de debounce en búsqueda:** (1) `limpiarFiltros()` fija `estado: 'TODOS'`, pero `tieneFiltros` evalúa `estado !== 'ACTIVO'`, dejando el botón "Limpiar filtros" habilitado, chips activos permanentes, `?estado=TODOS` en URL y un bucle en "Sin eventos coincidentes" cuando el catálogo está vacío; asimismo, si solo existen eventos `FINALIZADO`, el estado inicial muestra "Aún no hay Eventos ATP registrados". (2) `fechaDesde`/`fechaHasta` se envían en formato `YYYY-MM-DD` sin `toIsoBoundary`, haciendo que el backend aplique límites UTC y excluya/incluya eventos nocturnos en `America/Santiago`. (3) El buscador usa `<Input type="search">` sin debounce en lugar de `<FilterSearchInput>` y el chip de estado exhibe enums crudos (`Estado: FINALIZADO`). | **Alta** | `src/hooks/useEventosAtpListado.ts`, `src/app/(admin)/admin/eventos-atp/page.tsx`, `src/components/admin/eventos-atp/EventosAtpFiltros.tsx`, `src/services/eventosAtpService.ts` | 05/12/2026 21:24 | **ABIERTO** | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H62-WEB-05` | **Destello de datos y contadores obsoletos entre eventos en `EventoAtpResumenDrawer` y advertencias `act(...)`:** `resumen` y `error` solo se limpian de forma diferida dentro de `Promise.resolve().then(...)`. Al cerrar el Evento A y abrir el Evento B, durante el render inicial (`cargando === false`) el drawer muestra el encabezado y los contadores del Evento A sobre el Evento B. Además el efecto depende de `[isOpen, evento, reintento]` y el listener `Escape` depende de `onClose` inline, y `EventoAtpResumenDrawer.test.tsx` genera 5 advertencias `act(...)` en stderr. | **Alta** | `src/components/admin/eventos-atp/EventoAtpResumenDrawer.tsx`, `src/app/(admin)/admin/eventos-atp/page.tsx`, `src/components/admin/eventos-atp/__tests__/EventoAtpResumenDrawer.test.tsx` | 05/12/2026 21:24 | **ABIERTO** | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H62-WEB-06` | **Brechas RBAC en menús/detalle H60 y violaciones de accesibilidad ARIA y estándares UI institucionales:** (1) `navItems.ts` y `GestionModulosGrid.tsx` muestran el enlace al listado `/gestion/admin/eventos-atp` con `eventos_atp:vincular` o `eventos_atp:crear` aunque el módulo exige `eventos_atp:leer`. (2) En `[id]/page.tsx`, un perfil con `eventos_atp:leer` sin `eventos_atp:vincular` dispara 4 consultas de candidatos, muestra botones/checkboxes deshabilitados en lugar de ocultarlos y no renderiza `AccesoDenegadoState` ante `403` del servidor. (3) `EventosAtpTabla.tsx` coloca `<tr role="button">` envolviendo un `<Link>` (`nested-interactive` en ARIA). (4) `EventoAtpResumenDrawer.tsx` emplea `<h3>` crudos en vez de `<Heading>` y estilos inline junto a `EventosAtpPage.tsx` y `[id]/page.tsx`. | **Media** | `src/components/layout/navItems.ts`, `src/components/gestion/GestionModulosGrid.tsx`, `src/app/(admin)/admin/eventos-atp/[id]/page.tsx`, `src/components/admin/eventos-atp/EventosAtpTabla.tsx`, `src/components/admin/eventos-atp/EventoAtpResumenDrawer.tsx`, `src/app/(admin)/admin/eventos-atp/page.tsx` | 05/12/2026 21:24 | **ABIERTO** | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H62-WEB-07` | **Discrepancias en manual `H62-listado-eventos-atp.md` y brechas de cobertura en pruebas unitarias:** El manual documenta 9 columnas (omitiendo `Acciones`) y estados en mayúsculas en lugar de las 7 columnas agrupadas y formato Sentence Case de la UI, carece de capturas en `docs/manuals/assets/H62-listado-eventos-atp/`, y `docs/architecture/eventos-atp.md` declara `delegacionId` sin implementarlo en los filtros. En Vitest faltan pruebas para errores 500/red y paginación en `EventosAtpPage.test.tsx` (titulado `(H60)`), `botonVolverHref` en acceso denegado, clic en chips individuales en `EventosAtpFiltros.test.tsx`, cambio de evento A→B y cierre por backdrop/`Espacio` en `EventoAtpResumenDrawer.test.tsx`, y manejo de errores `401`/`403`/`404`/`500` de `obtenerResumenEventoAtp` en `eventosAtpService.test.ts`. | **Media** | `docs/manuals/H62-listado-eventos-atp.md`, `src/app/(admin)/admin/eventos-atp/__tests__/EventosAtpPage.test.tsx`, `src/components/admin/eventos-atp/__tests__/EventosAtpFiltros.test.tsx`, `src/components/admin/eventos-atp/__tests__/EventoAtpResumenDrawer.test.tsx`, `src/services/__tests__/eventosAtpService.test.ts` | 05/12/2026 21:24 | **ABIERTO** | (Pendiente) | Pendiente (Rechazado en Code Review) |

---

## 3. Matriz Consolidada de Casos de Prueba (13 Columnas)

| ID Caso | Título del Caso de Prueba | Tipo de Prueba | Nivel | Prioridad | Precondición | Datos de Prueba (Payload / Headers / Query) | Resultado Esperado | Resultado Obtenido | Estado | Fecha / Hora Ejecución | Fecha / Hora Re-Test | Solución / Commit |
|---|---|---|---|---|---|---|---|---|:---:|:---:|:---:|---|
| `BUG-H62-WEB-01` | Sincronización de rama con `develop`, resolución de conflictos y actualización de `api-generated.d.ts` | Integración / Git | Repositorio / Contratos | Crítica | Rama `feature/h62-listado-eventos-atp` frente a `origin/develop` (PR #57 H33 y PR #60 H25 integrados) | `git rev-list --count $MB..develop` y `git merge-tree $MB HEAD develop` | Rama al día con `develop`, sin conflictos en `KanbanBoard.tsx` ni `api-generated.d.ts`, y con todos los paths OpenAPI vigentes | Falla: 56 commits detrás de `develop`; colisión directa en `KanbanBoard.tsx` y `api-generated.d.ts`; faltan 4 paths de H25/H33 en `api-generated.d.ts` | **ABIERTO** | 05/12/2026 21:24 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H62-WEB-02` | Retorno válido desde `AccesoDenegadoState` en `EventosAtpPage` sin HTTP 404 | Navegación / RBAC | Página / App Router | Crítica | Usuario sin `eventos_atp:leer` ni rol Administrador en `/gestion/admin/eventos-atp` | `pathname = '/gestion/admin/eventos-atp'`, clic en "Volver al Panel de Administración" (`botonVolverHref`) | Enlace apunta a ruta existente `RUTA_INICIO_GESTION` (`/gestion`) sin producir 404 | Falla: `panelPath` apunta a `/gestion/admin` o `/admin`, rutas inexistentes en `src/app/` (redirección a 404 vía `src/proxy.ts`) | **ABIERTO** | 05/12/2026 21:24 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H62-WEB-03` | Manejo exclusivo de error HTTP/red con botón Reintentar y control de página fuera de rango | Resiliencia / UX | Página / Hook | Alta | Error HTTP `500`/`400` o de red en `listarEventosAtp`, o URL `?page=2` con `total=5` (`totalPages=1`) | Respuesta `{ exito: false, codigoError: 500 }` o `?page=2&limit=10` con `total: 5` | Aviso de error con botón Reintentar (`refrescar`) sin renderizar `EmptyState` falso; control o redirección al superar `totalPages` | Falla: renderiza `<InlineNotice>` y `<EventosAtpEmptyState>` simultáneamente sin usar `refrescar`; `?page=2` oculta `<Pagination>` atrapando al usuario | **ABIERTO** | 05/12/2026 21:24 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H62-WEB-04` | Coherencia de `limpiarFiltros`/`tieneFiltros`, normalización horaria local en rango de fechas y debounce en búsqueda | Lógica / Filtros H34 | Hook / Filtros / Service | Alta | Listado montado con filtros por defecto (`estado: 'ACTIVO'`) o en zona horaria `America/Santiago` | Clic en "Limpiar filtros" con 0 registros; filtro `fechaHasta: '2026-05-31'` con evento `2026-05-31T21:00` local; escritura rápida `'frontal'` | Al limpiar, no quedan chips activos ni `?estado=TODOS`; fechas se convierten con `toIsoBoundary`; búsqueda aplica debounce (`300ms`) y chip usa Sentence Case | Falla: `limpiarFiltros` fija `estado: 'TODOS'` mientras `tieneFiltros` exige `!== 'ACTIVO'`; fechas viajan como `YYYY-MM-DD` con corte UTC; buscador dispara petición por tecla y chip muestra `FINALIZADO` | **ABIERTO** | 05/12/2026 21:24 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H62-WEB-05` | Aislamiento de estado de `EventoAtpResumenDrawer` al alternar eventos, estabilidad de efectos y pruebas sin `act(...)` | Concurrencia / UI | Componente / Pruebas | Alta | Drawer abierto previamente para Evento A (`resumen` cargado), cerrado y reabierto para Evento B | Selección consecutiva de Evento A (`total: 14`) seguido de Evento B con respuesta diferida | En la apertura de Evento B se muestra estado de carga limpio sin datos ni contadores del Evento A; suite sin warnings `act(...)` | Falla: `resumen` se limpia en microtarea posterior; en el primer render muestra título/contadores de Evento A; `EventoAtpResumenDrawer.test.tsx` emite 5 warnings `act(...)` | **ABIERTO** | 05/12/2026 21:24 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H62-WEB-06` | Coherencia RBAC en menús y detalle H60, semántica ARIA en tabla y cumplimiento de `<Heading>` / CSS Modules | Seguridad / Accesibilidad / UI | Navegación / UI | Media | Usuario con `eventos_atp:vincular`/`crear` sin `leer`, usuario con `leer` sin `vincular`, e inspección DOM/CSS | `navItems.ts`, `GestionModulosGrid.tsx`, `[id]/page.tsx`, `EventosAtpTabla.tsx`, `EventoAtpResumenDrawer.tsx` | Menús alineados con `eventos_atp:leer`; detalle solo lectura sin peticiones ni controles de vinculación; `<tr>` sin `role="button"`; uso de `<Heading>` y CSS Modules | Falla: menús muestran acceso al listado sin `leer`; `[id]/page.tsx` muestra botones deshabilitados y no captura 403; `<tr role="button">` anida `<Link>`; `<h3>` crudos y estilos inline en drawer/páginas | **ABIERTO** | 05/12/2026 21:24 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H62-WEB-07` | Alineación de manual `H62-listado-eventos-atp.md` con UI real y cobertura unitaria de casos borde | Documentación / Calidad | Manual / Suites Vitest | Media | Revisión documental de `docs/manuals/H62-listado-eventos-atp.md` y suites de HU-62 | Inspección de manual, `assets/`, `EventosAtpPage.test.tsx`, `EventosAtpFiltros.test.tsx`, `EventoAtpResumenDrawer.test.tsx`, `eventosAtpService.test.ts` | Manual refleja 7 columnas agrupadas, Sentence Case y capturas en `assets/`; suites cubren error 500, paginación, chips individuales, cambio A→B y errores de resumen | Falla: manual describe 9 columnas sin `Acciones`, estados en mayúsculas y sin capturas; faltan pruebas de 500, paginación, `botonVolverHref`, chips, backdrop/Espacio, cambio A→B y errores HTTP en `obtenerResumenEventoAtp` | **ABIERTO** | 05/12/2026 21:24 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `CP-H62-WEB-01` | Renderizado del listado de Eventos ATP en `/gestion/admin/eventos-atp` y ruta espejo `/admin/eventos-atp` para rol Administrador (CA-1, CA-7) | Funcional | Página / RBAC | Crítica | Sesión hidratada con `rol: 'Administrador'`, `esAdmin: true`, `isMounted: true` | Navegación a `/gestion/admin/eventos-atp` y `/admin/eventos-atp` con `GET /api/eventos-atp` mockeado `200 OK` | Despliega breadcrumbs, `PageTitleCard` ("Eventos de Alerta Temprana Preventiva"), botón `+ Nuevo Evento ATP`, filtros y tabla | Verificado en `EventosAtpPage.test.tsx` y `npm run build` (rutas `/gestion/admin/eventos-atp` y `/admin/eventos-atp` compiladas correctamente) | **APROBADO** | 05/12/2026 21:24 | - | `feat(web): implementar listado y drawer H62 de Eventos ATP` |
| `CP-H62-WEB-02` | Habilitación de acceso mediante permiso granular `eventos_atp:leer` desde `AuthContext` y `SimulatedSessionContext` con política Fail-Closed (CA-7) | Seguridad / RBAC | Hook / Página | Crítica | Sesión hidratada con `eventos_atp:leer` o estado pre-hidratación (`isMounted: false`, `cargando: true`, `cargandoPermisos: true`) | `usePuedeLeerEventoAtp.test.tsx` (7 casos) y `EventosAtpPage.test.tsx` | Mientras la sesión o permisos cargan, retorna `false` sin disparar `listarEventosAtp`; con `eventos_atp:leer` en `AuthContext` o `SimulatedSessionContext` habilita el listado | Verificado en `usePuedeLeerEventoAtp.test.tsx` (`7/7` pass) y `EventosAtpPage.test.tsx` (prioridad de `AuthContext` sobre sesión simulada y espera pre-hidratación) | **APROBADO** | 05/12/2026 21:24 | - | `feat(web): implementar listado y drawer H62 de Eventos ATP` |
| `CP-H62-WEB-03` | Bloqueo de acceso en cliente para perfiles sin `eventos_atp:leer` ni rol Administrador y ante respuesta `403` del servidor (CA-7) | Seguridad / RBAC | Página / Servicio | Crítica | Sesión de usuario `Informante` sin permisos o respuesta `{ exito: false, codigoError: 403 }` | `usuarioActivo: usuarioInformante`, `permisos: new Set()` y respuesta `403` de `listarEventosAtp` | No dispara `GET /api/eventos-atp` en cliente sin permiso y renderiza `AccesoDenegadoState` ("Acceso Restringido") mencionando `eventos_atp:leer` | Verificado en `EventosAtpPage.test.tsx` y `eventosAtpService.test.ts` (traducción 403 con mención a `eventos_atp:leer`) | **APROBADO** | 05/12/2026 21:24 | - | `test(web): cubrir filtros, drawer y estados H62` |
| `CP-H62-WEB-04` | Despliegue de columnas, badge temático de nivel de alerta, vigencia, estado, delegaciones o "Comunal centralizado" y total de entidades (CA-2) | Funcional / UI | Componente / Tabla | Crítica | Listado con eventos con delegaciones y con `delegaciones: []` | `codigo: 'ATP-2026-0001'`, `nivelAlerta: 'ROJA'`, `delegaciones: [DEL_NORTE]` y `delegaciones: []`, `totalVinculados: 14` | Muestra código, nombre, tipo de amenaza, `<EventoAtpNivelBadge>` ("Alerta Verde"/"Alerta Amarilla"/"Alerta Roja"), fechas, estado, delegaciones o "Comunal centralizado" y total `14` | Verificado en `EventosAtpTabla.test.tsx` (`4/4` pass) y `EventoAtpNivelBadge.tsx` (`Chip` con variantes `success`/`warning`/`danger`) | **APROBADO** | 05/12/2026 21:24 | - | `fix(web): restaurar alineación de columnas en tabla de Eventos ATP` |
| `CP-H62-WEB-05` | Separación del botón `+ Nuevo Evento ATP` y acceso rápido condicional "Eventos ATP" desde cabecera del Centro de Mando (CA-7) | Funcional / RBAC | Componente / Mando | Alta | Usuario en listado o cabecera de Centro de Mando (`/gestion/centro-incidentes`) con `eventos_atp:leer` y con/sin `eventos_atp:crear` | `EventosAtpPage.test.tsx` y `KanbanHeader.test.tsx` (`puedeVerEventosAtp`, `puedeCrearEventoAtp`) | Con `eventos_atp:leer` sin `crear`, oculta `+ Nuevo Evento ATP` y "Nuevo Evento ATP" del menú; con `leer` muestra botón "Eventos ATP" hacia `/gestion/admin/eventos-atp` | Verificado en `EventosAtpPage.test.tsx` y `KanbanHeader.test.tsx` (`10/10` pass) | **APROBADO** | 05/12/2026 21:24 | - | `fix(web): abrir catálogo de Eventos ATP desde Centro de Mando` |
| `CP-H62-WEB-06` | Renderizado y notificación de controles de filtro por estado, tipo de amenaza, fechas y buscador textual (CA-3) | Funcional | Componente / Filtros | Alta | Barra `EventosAtpFiltros` montada | Selección de `TODOS`, `INUNDACION`, `2026-05-01`, `2026-05-31` y `'frontal'` | Renderiza los 5 controles con etiquetas accesibles y dispara callbacks con los valores seleccionados | Verificado en `EventosAtpFiltros.test.tsx` (`3/3` pass) | **APROBADO** | 05/12/2026 21:24 | - | `feat(web): implementar listado y drawer H62 de Eventos ATP` |
| `CP-H62-WEB-07` | Hidratación inicial y sincronización de filtros y paginación en `URLSearchParams` con validación de enums (CA-1, CA-3) | Funcional / Estado | Hook | Alta | Navegación con query params válidos e inválidos en `window.location.search` | `?estado=TODOS&tipoAmenaza=ROJA&fechaDesde=2026-05-01&fechaHasta=2026-05-31&busqueda=frontal&page=2&limit=20` y mutaciones en `actualizarFiltro` | Lee parámetros válidos desde URL, descarta enum inválido (`tipoAmenaza: 'ROJA' -> undefined`), sincroniza cambios vía `replaceState` y reinicia `page` a `1` | Verificado en `useEventosAtpListado.test.ts` (`3/3` pass) | **APROBADO** | 05/12/2026 21:24 | - | `test(web): cubrir filtros, drawer y estados H62` |
| `CP-H62-WEB-08` | Paginación bajo contrato H34 (`page`, `limit`, `total`, `totalPages`) en servicio, hook y componente `Pagination` (CA-1) | Integración / Contrato | Hook / Servicio / UI | Alta | Respuesta `GET /api/eventos-atp` con `meta` H34 y controles de página/límite | `meta: { total: 1, page: 1, limit: 100, totalPages: 1, hasNext: false, hasPrev: false }` y límites `[10, 20, 50]` | `eventosAtpService` envía query tipado con `openapi-fetch`, propaga `meta` y `Pagination` habilita cambio de página y límite | Verificado en `eventosAtpService.test.ts` (`17/17` pass), `useEventosAtpListado.ts` y `Pagination.tsx` | **APROBADO** | 05/12/2026 21:24 | - | `feat(web): implementar listado y drawer H62 de Eventos ATP` |
| `CP-H62-WEB-09` | Apertura de `EventoAtpResumenDrawer` al hacer clic o pulsar `Enter` en fila y despliegue de los 4 contadores agregados más total (CA-4) | Funcional / Integración | Página / Drawer | Crítica | Listado con fila `ATP-2026-0001` y respuesta `200 OK` de `GET /api/eventos-atp/{id}/resumen` | `contadores: { incidentes: 8, eventosPrevencion: 3, recuperaciones: 2, eventosAsistenciaSocial: 1, total: 14 }` | Abre el drawer lateral, consulta `/api/eventos-atp/{id}/resumen` y renderiza `8`, `3`, `2`, `1` y total `14` | Verificado en `EventosAtpPage.test.tsx`, `EventosAtpTabla.test.tsx` y `EventoAtpResumenDrawer.test.tsx` (`contador-incidentes: 8`, `contador-total: 14`) | **APROBADO** | 05/12/2026 21:24 | - | `feat(web): implementar listado y drawer H62 de Eventos ATP` |
| `CP-H62-WEB-10` | Cierre del drawer con `Escape`, reintento ante error de resumen y navegación a detalle H60 sin propagación de clic en tabla (CA-4) | Usabilidad / Navegación | Drawer / Tabla | Media | Drawer abierto o tabla con enlace `Ver detalle completo` | Tecla `Escape`, error seguido de clic en `Reintentar` (`contadores: 0`) y clic en `Ver detalle` | `Escape` invoca `onClose`; `Reintentar` vuelve a consultar el resumen mostrando contadores `0`; clic en `Ver detalle` apunta a H60 sin disparar `onSeleccionar` | Verificado en `EventoAtpResumenDrawer.test.tsx` (`4/4` pass) y `EventosAtpTabla.test.tsx` | **APROBADO** | 05/12/2026 21:24 | - | `test(web): cubrir filtros, drawer y estados H62` |
| `CP-H62-WEB-11` | Despliegue del componente institucional `EmptyState` sin registros y con filtros de búsqueda sin coincidencias (CA-5) | Funcional / UI | Página / Componente | Alta | Respuesta `200 OK` con `eventos: []` y `total: 0` | Estado inicial sin datos y escritura de `'sin-coincidencias'` en buscador | Muestra "Aún no hay Eventos ATP registrados" sin filtros y "Sin eventos coincidentes" con botón "Limpiar filtros" cuando hay filtros activos | Verificado en `EventosAtpPage.test.tsx` y `EventosAtpEmptyState.tsx` | **APROBADO** | 05/12/2026 21:24 | - | `feat(web): implementar listado y drawer H62 de Eventos ATP` |
| `CP-H62-WEB-12` | Manejo de respuesta `200 OK` vacía (`data: []`, `total: 0`) sin error `404` en servicio y API (CA-6) | Contrato / Integración | API / Service DAL | Crítica | Servidor `sgrai-api` en `http://localhost:3001` y DAL `eventosAtpService` | `GET /api/eventos-atp?busqueda=NO_EXISTE_QA_H62` con JWT de Administrador | Responde `HTTP 200 OK` con `data: []`, `total: 0`, `meta.total: 0`, `totalPages: 0` (nunca `404`) y servicio retorna `exito: true` | Verificado en vivo vía cURL contra `http://localhost:3001/api/eventos-atp?busqueda=NO_EXISTE_QA_H62` (`200 OK`, `total: 0`) | **APROBADO** | 05/12/2026 21:24 | - | `feat(web): implementar listado y drawer H62 de Eventos ATP` |
| `CP-H62-WEB-13` | Validación en vivo de seguridad y contratos `GET /api/eventos-atp` y `GET /api/eventos-atp/{id}/resumen` (`401`, `403`, `400`, `404`, `200`) (CA-1, CA-4, CA-6, CA-7) | Integración API | cURL / Backend | Crítica | API activa en `http://localhost:3001` | Peticiones sin token, `callcenter@valdivia.cl`, `admin@valdivia.cl`, fechas invertidas, UUID inexistente e ID no UUID | `401` sin token; `403` Call Center; `200` Administrador en listado y resumen; `400` en `fechaDesde > fechaHasta` e ID no UUID; `404` en UUID inexistente *(Nota de entorno: `encargado@valdivia.cl` devolvió `403` por no estar ejecutada aún la migración `076` en la BD local)* | Verificado en vivo vía cURL (`401`, `403`, `200` listado con `total: 5`, `200` resumen con `contadores`, `400` fechas/UUID, `404` inexistente) | **APROBADO** | 05/12/2026 21:24 | - | `feat(web): implementar listado y drawer H62 de Eventos ATP` |
| `CP-H62-WEB-14` | Verificación de fuentes locales (`next/font/local`), ESLint, compilación Next.js y suite completa Vitest | Calidad / Build | Sistema | Alta | Dependencias instaladas en `sgrai-web` | `grep -rn "next/font/google" src`, `npm run lint`, `npm run build`, `npx tsc --noEmit`, `npm test -- --run` | Sin `next/font/google`, 0 errores ESLint, compilación Webpack exitosa, 0 errores `tsc` tras build y 100% de tests en verde | `OK: sin Google Fonts`, ESLint 0 errores (3 warnings preexistentes en `useIncidentesKanban.test.ts`), build 51/51 rutas OK, `tsc` OK tras build, Vitest 172/172 archivos (`1270/1270` pass) | **APROBADO** | 05/12/2026 21:24 | - | `fix(web): ampliar listado de Eventos ATP y evitar títulos truncados` |

---

## 4. Bloque TSV para Hoja de Cálculo

```tsv
ID Caso	Título del Caso de Prueba	Tipo de Prueba	Nivel	Prioridad	Precondición	Datos de Prueba (Payload / Headers / Query)	Resultado Esperado	Resultado Obtenido	Estado	Fecha / Hora Ejecución	Fecha / Hora Re-Test	Solución / Commit
BUG-H62-WEB-01	Sincronización de rama con develop, resolución de conflictos y actualización de api-generated.d.ts	Integración / Git	Repositorio / Contratos	Crítica	Rama feature/h62-listado-eventos-atp frente a origin/develop (PR #57 H33 y PR #60 H25 integrados)	git rev-list --count $MB..develop y git merge-tree $MB HEAD develop	Rama al día con develop, sin conflictos en KanbanBoard.tsx ni api-generated.d.ts, y con todos los paths OpenAPI vigentes	Falla: 56 commits detrás de develop; colisión directa en KanbanBoard.tsx y api-generated.d.ts; faltan 4 paths de H25/H33 en api-generated.d.ts	ABIERTO	05/12/2026 21:24	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H62-WEB-02	Retorno válido desde AccesoDenegadoState en EventosAtpPage sin HTTP 404	Navegación / RBAC	Página / App Router	Crítica	Usuario sin eventos_atp:leer ni rol Administrador en /gestion/admin/eventos-atp	pathname = '/gestion/admin/eventos-atp', clic en "Volver al Panel de Administración" (botonVolverHref)	Enlace apunta a ruta existente RUTA_INICIO_GESTION (/gestion) sin producir 404	Falla: panelPath apunta a /gestion/admin o /admin, rutas inexistentes en src/app/ (redirección a 404 vía src/proxy.ts)	ABIERTO	05/12/2026 21:24	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H62-WEB-03	Manejo exclusivo de error HTTP/red con botón Reintentar y control de página fuera de rango	Resiliencia / UX	Página / Hook	Alta	Error HTTP 500/400 o de red en listarEventosAtp, o URL ?page=2 con total=5 (totalPages=1)	Respuesta { exito: false, codigoError: 500 } o ?page=2&limit=10 con total: 5	Aviso de error con botón Reintentar (refrescar) sin renderizar EmptyState falso; control o redirección al superar totalPages	Falla: renderiza InlineNotice y EventosAtpEmptyState simultáneamente sin usar refrescar; ?page=2 oculta Pagination atrapando al usuario	ABIERTO	05/12/2026 21:24	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H62-WEB-04	Coherencia de limpiarFiltros/tieneFiltros, normalización horaria local en fechas y debounce en búsqueda	Lógica / Filtros H34	Hook / Filtros / Service	Alta	Listado montado con filtros por defecto (estado: 'ACTIVO') o en zona horaria America/Santiago	Clic en "Limpiar filtros" con 0 registros; filtro fechaHasta: '2026-05-31' con evento 2026-05-31T21:00 local; escritura rápida 'frontal'	Al limpiar, no quedan chips activos ni ?estado=TODOS; fechas se convierten con toIsoBoundary; búsqueda aplica debounce (300ms) y chip usa Sentence Case	Falla: limpiarFiltros fija estado: 'TODOS' mientras tieneFiltros exige !== 'ACTIVO'; fechas viajan como YYYY-MM-DD con corte UTC; buscador dispara petición por tecla y chip muestra FINALIZADO	ABIERTO	05/12/2026 21:24	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H62-WEB-05	Aislamiento de estado de EventoAtpResumenDrawer al alternar eventos, estabilidad de efectos y pruebas sin act(...)	Concurrencia / UI	Componente / Pruebas	Alta	Drawer abierto previamente para Evento A (resumen cargado), cerrado y reabierto para Evento B	Selección consecutiva de Evento A (total: 14) seguido de Evento B con respuesta diferida	En la apertura de Evento B se muestra estado de carga limpio sin datos ni contadores del Evento A; suite sin warnings act(...)	Falla: resumen se limpia en microtarea posterior; en el primer render muestra título/contadores de Evento A; EventoAtpResumenDrawer.test.tsx emite 5 warnings act(...)	ABIERTO	05/12/2026 21:24	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H62-WEB-06	Brechas RBAC en menús y detalle H60, semántica ARIA en tabla y cumplimiento de Heading / CSS Modules	Seguridad / Accesibilidad / UI	Navegación / UI	Media	Usuario con eventos_atp:vincular/crear sin leer, usuario con leer sin vincular, e inspección DOM/CSS	navItems.ts, GestionModulosGrid.tsx, [id]/page.tsx, EventosAtpTabla.tsx, EventoAtpResumenDrawer.tsx	Menús alineados con eventos_atp:leer; detalle solo lectura sin peticiones ni controles de vinculación; tr sin role="button"; uso de Heading y CSS Modules	Falla: menús muestran acceso al listado sin leer; [id]/page.tsx muestra botones deshabilitados y no captura 403; tr role="button" anida Link; h3 crudos y estilos inline en drawer/páginas	ABIERTO	05/12/2026 21:24	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H62-WEB-07	Alineación de manual H62-listado-eventos-atp.md con UI real y cobertura unitaria de casos borde	Documentación / Calidad	Manual / Suites Vitest	Media	Revisión documental de docs/manuals/H62-listado-eventos-atp.md y suites de HU-62	Inspección de manual, assets/, EventosAtpPage.test.tsx, EventosAtpFiltros.test.tsx, EventoAtpResumenDrawer.test.tsx, eventosAtpService.test.ts	Manual refleja 7 columnas agrupadas, Sentence Case y capturas en assets/; suites cubren error 500, paginación, chips individuales, cambio A->B y errores de resumen	Falla: manual describe 9 columnas sin Acciones, estados en mayúsculas y sin capturas; faltan pruebas de 500, paginación, botonVolverHref, chips, backdrop/Espacio, cambio A->B y errores HTTP en obtenerResumenEventoAtp	ABIERTO	05/12/2026 21:24	(Pendiente)	Pendiente (Rechazado en Code Review)
CP-H62-WEB-01	Renderizado del listado de Eventos ATP en /gestion/admin/eventos-atp y ruta espejo /admin/eventos-atp para rol Administrador (CA-1, CA-7)	Funcional	Página / RBAC	Crítica	Sesión hidratada con rol: 'Administrador', esAdmin: true, isMounted: true	Navegación a /gestion/admin/eventos-atp y /admin/eventos-atp con GET /api/eventos-atp mockeado 200 OK	Despliega breadcrumbs, PageTitleCard ("Eventos de Alerta Temprana Preventiva"), botón + Nuevo Evento ATP, filtros y tabla	Verificado en EventosAtpPage.test.tsx y npm run build (rutas /gestion/admin/eventos-atp y /admin/eventos-atp compiladas correctamente)	APROBADO	05/12/2026 21:24	-	feat(web): implementar listado y drawer H62 de Eventos ATP
CP-H62-WEB-02	Habilitación de acceso mediante permiso granular eventos_atp:leer desde AuthContext y SimulatedSessionContext con política Fail-Closed (CA-7)	Seguridad / RBAC	Hook / Página	Crítica	Sesión hidratada con eventos_atp:leer o estado pre-hidratación (isMounted: false, cargando: true, cargandoPermisos: true)	usePuedeLeerEventoAtp.test.tsx (7 casos) y EventosAtpPage.test.tsx	Mientras la sesión o permisos cargan, retorna false sin disparar listarEventosAtp; con eventos_atp:leer en AuthContext o SimulatedSessionContext habilita el listado	Verificado en usePuedeLeerEventoAtp.test.tsx (7/7 pass) y EventosAtpPage.test.tsx (prioridad de AuthContext sobre sesión simulada y espera pre-hidratación)	APROBADO	05/12/2026 21:24	-	feat(web): implementar listado y drawer H62 de Eventos ATP
CP-H62-WEB-03	Bloqueo de acceso en cliente para perfiles sin eventos_atp:leer ni rol Administrador y ante respuesta 403 del servidor (CA-7)	Seguridad / RBAC	Página / Servicio	Crítica	Sesión de usuario Informante sin permisos o respuesta { exito: false, codigoError: 403 }	usuarioActivo: usuarioInformante, permisos: new Set() y respuesta 403 de listarEventosAtp	No dispara GET /api/eventos-atp en cliente sin permiso y renderiza AccesoDenegadoState ("Acceso Restringido") mencionando eventos_atp:leer	Verificado en EventosAtpPage.test.tsx y eventosAtpService.test.ts (traducción 403 con mención a eventos_atp:leer)	APROBADO	05/12/2026 21:24	-	test(web): cubrir filtros, drawer y estados H62
CP-H62-WEB-04	Despliegue de columnas, badge temático de nivel de alerta, vigencia, estado, delegaciones o "Comunal centralizado" y total de entidades (CA-2)	Funcional / UI	Componente / Tabla	Crítica	Listado con eventos con delegaciones y con delegaciones: []	codigo: 'ATP-2026-0001', nivelAlerta: 'ROJA', delegaciones: [DEL_NORTE] y delegaciones: [], totalVinculados: 14	Muestra código, nombre, tipo de amenaza, EventoAtpNivelBadge ("Alerta Verde"/"Alerta Amarilla"/"Alerta Roja"), fechas, estado, delegaciones o "Comunal centralizado" y total 14	Verificado en EventosAtpTabla.test.tsx (4/4 pass) y EventoAtpNivelBadge.tsx (Chip con variantes success/warning/danger)	APROBADO	05/12/2026 21:24	-	fix(web): restaurar alineación de columnas en tabla de Eventos ATP
CP-H62-WEB-05	Separación del botón + Nuevo Evento ATP y acceso rápido condicional "Eventos ATP" desde cabecera del Centro de Mando (CA-7)	Funcional / RBAC	Componente / Mando	Alta	Usuario en listado o cabecera de Centro de Mando (/gestion/centro-incidentes) con eventos_atp:leer y con/sin eventos_atp:crear	EventosAtpPage.test.tsx y KanbanHeader.test.tsx (puedeVerEventosAtp, puedeCrearEventoAtp)	Con eventos_atp:leer sin crear, oculta + Nuevo Evento ATP y "Nuevo Evento ATP" del menú; con leer muestra botón "Eventos ATP" hacia /gestion/admin/eventos-atp	Verificado en EventosAtpPage.test.tsx y KanbanHeader.test.tsx (10/10 pass)	APROBADO	05/12/2026 21:24	-	fix(web): abrir catálogo de Eventos ATP desde Centro de Mando
CP-H62-WEB-06	Renderizado y notificación de controles de filtro por estado, tipo de amenaza, fechas y buscador textual (CA-3)	Funcional	Componente / Filtros	Alta	Barra EventosAtpFiltros montada	Selección de TODOS, INUNDACION, 2026-05-01, 2026-05-31 y 'frontal'	Renderiza los 5 controles con etiquetas accesibles y dispara callbacks con los valores seleccionados	Verificado en EventosAtpFiltros.test.tsx (3/3 pass)	APROBADO	05/12/2026 21:24	-	feat(web): implementar listado y drawer H62 de Eventos ATP
CP-H62-WEB-07	Hidratación inicial y sincronización de filtros y paginación en URLSearchParams con validación de enums (CA-1, CA-3)	Funcional / Estado	Hook	Alta	Navegación con query params válidos e inválidos en window.location.search	?estado=TODOS&tipoAmenaza=ROJA&fechaDesde=2026-05-01&fechaHasta=2026-05-31&busqueda=frontal&page=2&limit=20 y mutaciones en actualizarFiltro	Lee parámetros válidos desde URL, descarta enum inválido (tipoAmenaza: 'ROJA' -> undefined), sincroniza cambios vía replaceState y reinicia page a 1	Verificado en useEventosAtpListado.test.ts (3/3 pass)	APROBADO	05/12/2026 21:24	-	test(web): cubrir filtros, drawer y estados H62
CP-H62-WEB-08	Paginación bajo contrato H34 (page, limit, total, totalPages) en servicio, hook y componente Pagination (CA-1)	Integración / Contrato	Hook / Servicio / UI	Alta	Respuesta GET /api/eventos-atp con meta H34 y controles de página/límite	meta: { total: 1, page: 1, limit: 100, totalPages: 1, hasNext: false, hasPrev: false } y límites [10, 20, 50]	eventosAtpService envía query tipado con openapi-fetch, propaga meta y Pagination habilita cambio de página y límite	Verificado en eventosAtpService.test.ts (17/17 pass), useEventosAtpListado.ts y Pagination.tsx	APROBADO	05/12/2026 21:24	-	feat(web): implementar listado y drawer H62 de Eventos ATP
CP-H62-WEB-09	Apertura de EventoAtpResumenDrawer al hacer clic o pulsar Enter en fila y despliegue de los 4 contadores agregados más total (CA-4)	Funcional / Integración	Página / Drawer	Crítica	Listado con fila ATP-2026-0001 y respuesta 200 OK de GET /api/eventos-atp/{id}/resumen	contadores: { incidentes: 8, eventosPrevencion: 3, recuperaciones: 2, eventosAsistenciaSocial: 1, total: 14 }	Abre el drawer lateral, consulta /api/eventos-atp/{id}/resumen y renderiza 8, 3, 2, 1 y total 14	Verificado en EventosAtpPage.test.tsx, EventosAtpTabla.test.tsx y EventoAtpResumenDrawer.test.tsx (contador-incidentes: 8, contador-total: 14)	APROBADO	05/12/2026 21:24	-	feat(web): implementar listado y drawer H62 de Eventos ATP
CP-H62-WEB-10	Cierre del drawer con Escape, reintento ante error de resumen y navegación a detalle H60 sin propagación de clic en tabla (CA-4)	Usabilidad / Navegación	Drawer / Tabla	Media	Drawer abierto o tabla con enlace Ver detalle completo	Tecla Escape, error seguido de clic en Reintentar (contadores: 0) y clic en Ver detalle	Escape invoca onClose; Reintentar vuelve a consultar el resumen mostrando contadores 0; clic en Ver detalle apunta a H60 sin disparar onSeleccionar	Verificado en EventoAtpResumenDrawer.test.tsx (4/4 pass) y EventosAtpTabla.test.tsx	APROBADO	05/12/2026 21:24	-	test(web): cubrir filtros, drawer y estados H62
CP-H62-WEB-11	Despliegue del componente institucional EmptyState sin registros y con filtros de búsqueda sin coincidencias (CA-5)	Funcional / UI	Página / Componente	Alta	Respuesta 200 OK con eventos: [] y total: 0	Estado inicial sin datos y escritura de 'sin-coincidencias' en buscador	Muestra "Aún no hay Eventos ATP registrados" sin filtros y "Sin eventos coincidentes" con botón "Limpiar filtros" cuando hay filtros activos	Verificado en EventosAtpPage.test.tsx y EventosAtpEmptyState.tsx	APROBADO	05/12/2026 21:24	-	feat(web): implementar listado y drawer H62 de Eventos ATP
CP-H62-WEB-12	Manejo de respuesta 200 OK vacía (data: [], total: 0) sin error 404 en servicio y API (CA-6)	Contrato / Integración	API / Service DAL	Crítica	Servidor sgrai-api en http://localhost:3001 y DAL eventosAtpService	GET /api/eventos-atp?busqueda=NO_EXISTE_QA_H62 con JWT de Administrador	Responde HTTP 200 OK con data: [], total: 0, meta.total: 0, totalPages: 0 (nunca 404) y servicio retorna exito: true	Verificado en vivo vía cURL contra http://localhost:3001/api/eventos-atp?busqueda=NO_EXISTE_QA_H62 (200 OK, total: 0)	APROBADO	05/12/2026 21:24	-	feat(web): implementar listado y drawer H62 de Eventos ATP
CP-H62-WEB-13	Validación en vivo de seguridad y contratos GET /api/eventos-atp y GET /api/eventos-atp/{id}/resumen (401, 403, 400, 404, 200) (CA-1, CA-4, CA-6, CA-7)	Integración API	cURL / Backend	Crítica	API activa en http://localhost:3001	Peticiones sin token, callcenter@valdivia.cl, admin@valdivia.cl, fechas invertidas, UUID inexistente e ID no UUID	401 sin token; 403 Call Center; 200 Administrador en listado y resumen; 400 en fechaDesde > fechaHasta e ID no UUID; 404 en UUID inexistente (Entorno: encargado@valdivia.cl devolvió 403 por migración 076 pendiente en BD local)	Verificado en vivo vía cURL (401, 403, 200 listado con total: 5, 200 resumen con contadores, 400 fechas/UUID, 404 inexistente)	APROBADO	05/12/2026 21:24	-	feat(web): implementar listado y drawer H62 de Eventos ATP
CP-H62-WEB-14	Verificación de fuentes locales (next/font/local), ESLint, compilación Next.js y suite completa Vitest	Calidad / Build	Sistema	Alta	Dependencias instaladas en sgrai-web	grep -rn "next/font/google" src, npm run lint, npm run build, npx tsc --noEmit, npm test -- --run	Sin next/font/google, 0 errores ESLint, compilación Webpack exitosa, 0 errores tsc tras build y 100% de tests en verde	OK: sin Google Fonts, ESLint 0 errores (3 warnings preexistentes en useIncidentesKanban.test.ts), build 51/51 rutas OK, tsc OK tras build, Vitest 172/172 archivos (1270/1270 pass)	APROBADO	05/12/2026 21:24	-	fix(web): ampliar listado de Eventos ATP y evitar títulos truncados
```

---

## 5. Guía de Ejecución y Replicabilidad Paso a Paso

### 5.1 Verificación de Sincronización con `develop` y Conflictos (`BUG-H62-WEB-01`)

```bash
MB=$(git merge-base develop HEAD)
echo "Merge base: $MB"
git rev-list --count "$MB..develop"
comm -12 <(git diff --name-only "$MB..HEAD" | sort) <(git diff --name-only "$MB..develop" | sort)
```

**Evidencia real obtenida:**
```text
Merge base: 3dae2958441cb30d192582a8313f4ec07fc62a61
56
src/components/mando/KanbanBoard.tsx
src/types/api-generated.d.ts
```

Validación de endpoints faltantes en `src/types/api-generated.d.ts` respecto a `develop`:
```bash
git show develop:src/types/api-generated.d.ts > /tmp/dev_api.d.ts
node -e "
const fs = require('fs');
const dev = fs.readFileSync('/tmp/dev_api.d.ts', 'utf8');
const head = fs.readFileSync('src/types/api-generated.d.ts', 'utf8');
const devPaths = [...dev.matchAll(/^    \"(\/api\/[^\"]+)\":/gm)].map(m => m[1]);
const headPaths = [...head.matchAll(/^    \"(\/api\/[^\"]+)\":/gm)].map(m => m[1]);
console.log('In develop but NOT in HEAD:', devPaths.filter(p => !headPaths.includes(p)));
console.log('In HEAD but NOT in develop:', headPaths.filter(p => !devPaths.includes(p)));
"
rm -f /tmp/dev_api.d.ts
```

**Evidencia real obtenida:**
```text
In develop but NOT in HEAD: [
  '/api/eventos-atp/asistencia-social/{id}',
  '/api/incidentes/{id}/asistencia-social',
  '/api/eventos-atp/prevencion/{id}',
  '/api/eventos-atp/prevencion/{id}/recursos'
]
In HEAD but NOT in develop: [ '/api/eventos-atp/{id}/resumen' ]
```

### 5.2 Pruebas Automatizadas del Módulo HU-62 y Suite Global (Vitest)

**Ejecución completa de los 9 archivos de prueba asociados a HU-62:**
```bash
npx vitest run \
  'src/app/(admin)/admin/eventos-atp/__tests__/EventosAtpPage.test.tsx' \
  'src/app/(admin)/admin/eventos-atp/[id]/__tests__/page.test.tsx' \
  src/components/admin/eventos-atp/__tests__/EventoAtpResumenDrawer.test.tsx \
  src/components/admin/eventos-atp/__tests__/EventosAtpFiltros.test.tsx \
  src/components/admin/eventos-atp/__tests__/EventosAtpTabla.test.tsx \
  src/hooks/__tests__/useEventosAtpListado.test.ts \
  src/hooks/__tests__/usePuedeLeerEventoAtp.test.tsx \
  src/services/__tests__/eventosAtpService.test.ts \
  src/components/mando/__tests__/KanbanHeader.test.tsx
```

**Evidencia real obtenida:**
```text
 ✓ src/hooks/__tests__/useEventosAtpListado.test.ts (3 tests) 112ms
 ✓ src/services/__tests__/eventosAtpService.test.ts (17 tests) 26ms
 ✓ src/hooks/__tests__/usePuedeLeerEventoAtp.test.tsx (7 tests) 41ms
 ✓ src/components/admin/eventos-atp/__tests__/EventoAtpResumenDrawer.test.tsx (4 tests) 510ms
   # Nota stderr: 5 advertencias "An update to EventoAtpResumenDrawer inside a test was not wrapped in act(...)."
 ✓ src/components/mando/__tests__/KanbanHeader.test.tsx (10 tests) 749ms
 ✓ src/app/(admin)/admin/eventos-atp/[id]/__tests__/page.test.tsx (8 tests) 646ms
 ✓ src/app/(admin)/admin/eventos-atp/__tests__/EventosAtpPage.test.tsx (8 tests) 803ms

 Test Files  9 passed (9)
      Tests  64 passed (64)
   Duration  3.25s
```

*(Los 9 archivos de la suite incluyeron además `EventosAtpFiltros.test.tsx` con 3 pruebas y `EventosAtpTabla.test.tsx` con 4 pruebas, totalizando 64/64 pruebas aprobadas).*

**Ejecución filtrada por caso (`npm test -- -t "..."`):**
```bash
npm test -- 'src/app/(admin)/admin/eventos-atp/__tests__/EventosAtpPage.test.tsx' -t "abre el drawer de resumen"
```

**Evidencia real obtenida:**
```text
 ✓ src/app/(admin)/admin/eventos-atp/__tests__/EventosAtpPage.test.tsx (8 tests | 7 skipped) 397ms
   ✓ Página de Eventos ATP (H60) > abre el drawer de resumen al hacer clic en una fila y muestra los contadores  394ms

 Test Files  1 passed (1)
      Tests  1 passed | 7 skipped (8)
   Duration  2.59s
```

**Ejecución de la suite completa del repositorio `sgrai-web`:**
```bash
npm test -- --run
```

**Evidencia real obtenida:**
```text
 Test Files  172 passed (172)
      Tests  1270 passed (1270)
   Duration  33.22s
```

### 5.3 Análisis Estático, Chequeo de Tipos, Fuentes y Compilación Next.js

```bash
grep -rn "next/font/google" src || echo "OK: sin Google Fonts"
npm run lint
npm run build
npx tsc --noEmit
```

**Evidencia real obtenida:**
```text
OK: sin Google Fonts

# npm run lint:
/home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/hooks/__tests__/useIncidentesKanban.test.ts
   9:8  warning  'IncidenteCreadoPayload' is defined but never used       @typescript-eslint/no-unused-vars
  10:8  warning  'IncidenteActualizadoPayload' is defined but never used  @typescript-eslint/no-unused-vars
  11:8  warning  'MisionRechazadaPayload' is defined but never used       @typescript-eslint/no-unused-vars
✖ 3 problems (0 errors, 3 warnings)

# npm run build:
✓ Compiled successfully in 8.4s
✓ Generating static pages using 15 workers (51/51) in 1011ms
├ ○ /admin/eventos-atp
├ ƒ /admin/eventos-atp/[id]
├ ○ /admin/eventos-atp/nuevo
├ ○ /gestion/admin/eventos-atp
├ ƒ /gestion/admin/eventos-atp/[id]
├ ○ /gestion/admin/eventos-atp/nuevo

# npx tsc --noEmit (tras regenerar .next con npm run build):
Exit code 0
```

*(Nota: previo a `npm run build`, la ejecución inicial de `npx tsc --noEmit` reportó 3 errores en archivos residuales de caché `.next/types/app/(mando)/eventos-atp/prevencion/[id]/page.ts` y `.next/types/validator.ts`, los cuales desaparecieron al regenerar `.next`).*

### 5.4 Pruebas de Contrato HTTP/JSON con cURL (`GET /api/eventos-atp` y `GET /api/eventos-atp/{id}/resumen`)

#### Escenario A: Petición sin token JWT (`401 Unauthorized`)

```bash
curl -i -s "http://localhost:3001/api/eventos-atp"
```

**Respuesta HTTP/JSON obtenida:**
```http
HTTP/1.1 401 Unauthorized
content-type: application/json

{"message":"Se requiere cabecera de autenticación Authorization: Bearer <token>."}
```

#### Escenario B: Token de usuario Call Center sin rol Administrador ni permiso `eventos_atp:leer` (`403 Forbidden`)

```bash
CALL_TOKEN=$(curl -s -X POST "http://localhost:3001/api/seguridad/login" \
  -H "Content-Type: application/json" \
  -d '{"identificador":"callcenter@valdivia.cl","password":"Valdivia2026!"}' \
  | node -e "const d=JSON.parse(require('fs').readFileSync(0,'utf8')); console.log(d.data?.token || '')")

curl -i -s "http://localhost:3001/api/eventos-atp" \
  -H "Authorization: Bearer $CALL_TOKEN"
```

**Respuesta HTTP/JSON obtenida:**
```http
HTTP/1.1 403 Forbidden
content-type: application/json

{"message":"Acceso denegado. Se requiere el permiso 'eventos_atp:leer' o el rol Administrador para consultar Eventos ATP."}
```

#### Escenario C: Listado con Administrador y contrato H34 (`200 OK`)

```bash
ADMIN_TOKEN=$(curl -s -X POST "http://localhost:3001/api/seguridad/login" \
  -H "Content-Type: application/json" \
  -d '{"identificador":"admin@valdivia.cl","password":"Valdivia2026!"}' \
  | node -e "const d=JSON.parse(require('fs').readFileSync(0,'utf8')); console.log(d.data?.token || '')")

curl -i -s "http://localhost:3001/api/eventos-atp?estado=TODOS&page=1&limit=10" \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```

**Respuesta HTTP/JSON obtenida:**
```http
HTTP/1.1 200 OK
content-type: application/json

{"message":"Listado de Eventos ATP obtenido exitosamente.","data":[{"id":"52d1ce84-1122-4f11-981d-2be3d0288493","codigo":"ATP-2026-MAYO","nombre":"Evento Manual Mayo","descripcion":"Descripcion detallada de prueba para evento manual.","tipoAmenaza":"METEOROLOGICA","nivelAlerta":"AMARILLA","fechaInicio":"2026-05-01T14:00:00.000Z","fechaTermino":"2026-05-03T22:00:00.000Z","estado":"ACTIVO","delegaciones":[],"creadoPorId":"00000000-0000-4000-8000-000000000001","creadoEn":"2026-11-17T01:39:02.599Z","actualizadoEn":"2026-11-17T01:39:02.599Z","totalVinculados":0},{"id":"934f20f4-ef61-4d49-8f1f-e310fe30f03b","codigo":"ATP-2026-0004","nombre":"Evento Codigo Null","descripcion":"Descripcion valida de prueba para codigo null.","tipoAmenaza":"METEOROLOGICA","nivelAlerta":"AMARILLA","fechaInicio":"2026-05-01T14:00:00.000Z","fechaTermino":"2026-05-03T22:00:00.000Z","estado":"ACTIVO","delegaciones":[],"creadoPorId":"00000000-0000-4000-8000-000000000001","creadoEn":"2026-11-17T01:39:24.474Z","actualizadoEn":"2026-11-17T01:39:24.474Z","totalVinculados":0},{"id":"65d9934c-da5d-482a-aa62-a5bb4f71d746","codigo":"ATP-2026-0003","nombre":"Evento Codigo Vacio","descripcion":"Descripcion valida de prueba para codigo vacio.","tipoAmenaza":"METEOROLOGICA","nivelAlerta":"AMARILLA","fechaInicio":"2026-05-01T14:00:00.000Z","fechaTermino":"2026-05-03T22:00:00.000Z","estado":"ACTIVO","delegaciones":[],"creadoPorId":"00000000-0000-4000-8000-000000000001","creadoEn":"2026-11-17T01:39:24.414Z","actualizadoEn":"2026-11-17T01:39:24.414Z","totalVinculados":0},{"id":"c1613cd9-9f2b-4a11-8ef7-6b62fde4728b","codigo":"ATP-2026-0002","nombre":"Sistema Frontal Auto 2","descripcion":"Descripcion detallada de prueba para evento automatico 2.","tipoAmenaza":"METEOROLOGICA","nivelAlerta":"AMARILLA","fechaInicio":"2026-05-01T14:00:00.000Z","fechaTermino":"2026-05-03T22:00:00.000Z","estado":"ACTIVO","delegaciones":[],"creadoPorId":"00000000-0000-4000-8000-000000000001","creadoEn":"2026-11-17T01:39:02.804Z","actualizadoEn":"2026-11-17T01:39:02.804Z","totalVinculados":0},{"id":"9ee56b03-c2ad-4fdf-9fc1-012c84d6c531","codigo":"ATP-2026-0001","nombre":"Sistema Frontal Auto 1","descripcion":"Descripcion detallada de prueba para evento automatico 1.","tipoAmenaza":"METEOROLOGICA","nivelAlerta":"AMARILLA","fechaInicio":"2026-05-01T14:00:00.000Z","fechaTermino":"2026-05-03T22:00:00.000Z","estado":"ACTIVO","delegaciones":[],"creadoPorId":"00000000-0000-4000-8000-000000000001","creadoEn":"2026-11-17T01:39:02.692Z","actualizadoEn":"2026-11-17T01:39:02.692Z","totalVinculados":0}],"meta":{"total":5,"page":1,"limit":10,"totalPages":1,"hasNext":false,"hasPrev":false},"total":5,"totalPages":1}
```

#### Escenario D: Listado vacío sin coincidencias (`200 OK`, nunca `404`)

```bash
curl -i -s "http://localhost:3001/api/eventos-atp?busqueda=NO_EXISTE_QA_H62" \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```

**Respuesta HTTP/JSON obtenida:**
```http
HTTP/1.1 200 OK
content-type: application/json

{"message":"Listado de Eventos ATP obtenido exitosamente.","data":[],"meta":{"total":0,"page":1,"limit":20,"totalPages":0,"hasNext":false,"hasPrev":false},"total":0,"totalPages":0}
```

#### Escenario E: Validación de rango de fechas invertido (`400 Bad Request`)

```bash
curl -i -s "http://localhost:3001/api/eventos-atp?fechaDesde=2026-06-10&fechaHasta=2026-06-01" \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```

**Respuesta HTTP/JSON obtenida:**
```http
HTTP/1.1 400 Bad Request
content-type: application/json

{"message":"Parámetros de consulta inválidos.","errors":[{"campo":"fechaDesde","mensaje":"fechaDesde debe ser menor o igual a fechaHasta."}]}
```

#### Escenario F: Resumen técnico del evento (`GET /api/eventos-atp/{id}/resumen` — `200`, `404`, `400`)

```bash
# 200 OK:
curl -i -s "http://localhost:3001/api/eventos-atp/52d1ce84-1122-4f11-981d-2be3d0288493/resumen" \
  -H "Authorization: Bearer $ADMIN_TOKEN"

# 404 Not Found (UUID inexistente):
curl -i -s "http://localhost:3001/api/eventos-atp/99999999-9999-4999-8999-999999999999/resumen" \
  -H "Authorization: Bearer $ADMIN_TOKEN"

# 400 Bad Request (identificador no UUID):
curl -i -s "http://localhost:3001/api/eventos-atp/no-es-uuid/resumen" \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```

**Respuestas HTTP/JSON obtenidas:**
```http
HTTP/1.1 200 OK
content-type: application/json

{"message":"Resumen de Evento ATP obtenido exitosamente.","data":{"id":"52d1ce84-1122-4f11-981d-2be3d0288493","codigo":"ATP-2026-MAYO","nombre":"Evento Manual Mayo","descripcion":"Descripcion detallada de prueba para evento manual.","tipoAmenaza":"METEOROLOGICA","nivelAlerta":"AMARILLA","fechaInicio":"2026-05-01T14:00:00.000Z","fechaTermino":"2026-05-03T22:00:00.000Z","estado":"ACTIVO","delegaciones":[],"creadoPorId":"00000000-0000-4000-8000-000000000001","creadoEn":"2026-11-17T01:39:02.599Z","actualizadoEn":"2026-11-17T01:39:02.599Z","contadores":{"incidentes":0,"eventosPrevencion":0,"recuperaciones":0,"eventosAsistenciaSocial":0,"total":0}}}
```
```http
HTTP/1.1 404 Not Found
content-type: application/json

{"message":"El Evento ATP '99999999-9999-4999-8999-999999999999' no existe en el sistema."}
```
```http
HTTP/1.1 400 Bad Request
content-type: application/json

{"message":"El identificador del Evento ATP proporcionado no es un UUID válido."}
```

#### Escenario G: Verificación de rol Encargado en entorno local

```bash
ENC_TOKEN=$(curl -s -X POST "http://localhost:3001/api/seguridad/login" \
  -H "Content-Type: application/json" \
  -d '{"identificador":"encargado@valdivia.cl","password":"Valdivia2026!"}' \
  | node -e "const d=JSON.parse(require('fs').readFileSync(0,'utf8')); console.log(d.data?.token || '')")

curl -i -s "http://localhost:3001/api/eventos-atp?estado=ACTIVO" \
  -H "Authorization: Bearer $ENC_TOKEN"
```

**Respuesta HTTP/JSON obtenida:**
```http
HTTP/1.1 403 Forbidden
content-type: application/json

{"message":"Acceso denegado. Se requiere el permiso 'eventos_atp:leer' o el rol Administrador para consultar Eventos ATP."}
```
*(Verificado mediante `GET /api/seguridad/usuario-activo` que la instancia local en ejecución no tenía aplicada aún la migración `076_evento_atp_lectura.ts` sobre la base de datos).*

---

## 6. Matriz de Trazabilidad de Criterios de Aceptación

| Criterio de Aceptación (CA) | Descripción | Casos y Defectos Asociados | Estado QA |
|---|---|---|:---:|
| **CA-1** | El sistema debe proveer una tabla de listado en `/gestion/admin/eventos-atp` bajo el estándar de contratos H34 (`page`, `limit`, `total`, `totalPages`). | `CP-H62-WEB-01`, `CP-H62-WEB-07`, `CP-H62-WEB-08`, `CP-H62-WEB-13`, `BUG-H62-WEB-01`, `BUG-H62-WEB-03` | **CON OBSERVACIONES** |
| **CA-2** | La tabla debe mostrar: Código, Nombre del evento, Tipo de amenaza, Nivel de alerta (con badge temático institucional), Fechas de inicio/término, Estado (`ACTIVO` o `FINALIZADO`) y Delegaciones afectadas. | `CP-H62-WEB-04`, `BUG-H62-WEB-06`, `BUG-H62-WEB-07` | **CON OBSERVACIONES** |
| **CA-3** | Debe incluir filtros por estado del evento (`ACTIVO`, `FINALIZADO` o `TODOS`), tipo de amenaza, rango de fechas y buscador textual por código o nombre. | `CP-H62-WEB-06`, `CP-H62-WEB-07`, `BUG-H62-WEB-04` | **FALLIDO** |
| **CA-4** | Al hacer clic sobre una fila, se debe desplegar un drawer lateral o panel de resumen detallando la información del evento y contadores de entidades agrupadas: número de incidentes vinculados, eventos de prevención, recuperaciones y asistencias sociales. | `CP-H62-WEB-09`, `CP-H62-WEB-10`, `CP-H62-WEB-13`, `BUG-H62-WEB-05`, `BUG-H62-WEB-06`, `BUG-H62-WEB-07` | **CON OBSERVACIONES** |
| **CA-5** | Si no existen eventos coincidentes con los filtros aplicados, la tabla debe desplegar el componente institucional `EmptyState`. | `CP-H62-WEB-11`, `BUG-H62-WEB-03`, `BUG-H62-WEB-04` | **CON OBSERVACIONES** |
| **CA-6** | El endpoint `GET /api/eventos-atp` debe responder `200 OK` con `data: []` y `total: 0` cuando no haya registros (nunca `404`). | `CP-H62-WEB-12`, `CP-H62-WEB-13` | **CUMPLIDO** |
| **CA-7** | El acceso debe estar restringido a usuarios con el permiso RBAC `eventos_atp:leer` o rol Administrador. | `CP-H62-WEB-01`, `CP-H62-WEB-02`, `CP-H62-WEB-03`, `CP-H62-WEB-05`, `CP-H62-WEB-13`, `BUG-H62-WEB-02`, `BUG-H62-WEB-06` | **CON OBSERVACIONES** |
