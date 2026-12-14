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
> * `docs(qa): documentar casos de prueba`  
> * `Merge branch 'develop' into feature/h62-listado-eventos-atp`  
> * `fix(web): corregir observaciones QA de H62`  
>  
> **Fecha de Auditoría Inicial:** 05 de Diciembre de 2026 21:24  
> **Fecha de Re-Test Oficial:** 08 de Diciembre de 2026 00:09  
> **Dictamen Final:** **APROBADO EN RE-TEST — APTO PARA INTEGRACIÓN (100% CASOS SUPERADOS, 0 DEFECTOS ABIERTOS)**

---

## 1. Resumen Ejecutivo de Calidad

| Métrica | Auditoría Inicial (05/12) | Re-Test Final (08/12) | Observaciones |
|---|:---:|:---:|---|
| **Total de Casos en Matriz** | **21** | **21** | 7 Defectos Subsanados (`BUG-H62-WEB-01` a `BUG-H62-WEB-07`) + 14 Casos Funcionales, RBAC e Integración Aprobados |
| **Casos Aprobados / Corregidos** | **14** | **21** | **14 `APROBADO` + 7 `CORREGIDO`** tras verificación completa de las correcciones |
| **Defectos Abiertos (`ABIERTO`)** | **7** | **0** | **0 Críticos, 0 Altos, 0 Medios** pendientes |
| **Casos Bloqueados (`BLOQUEADO`)** | **0** | **0** | Entorno de compilación, linter y suites automatizadas operativos |
| **Tasa de Aprobación Global (% Pass)** | **66.7%** | **100.0%** | **Apto para integración en `develop`** cumpliendo los 7 Criterios de Aceptación y estándares UI/H34 |
| **Sincronización con `origin/develop`** | **56 commits de atraso** | **Sincronizada (0 atrás)** | Integración limpia con `develop` (incluye PR #57 H33, PR #60 H25 y PR #61 H40); 0 rutas faltantes en `api-generated.d.ts` |
| **Análisis Estático (`npm run lint`)** | **0 errores (3 warnings)** | **0 errores (5 warnings)** | 0 errores y 0 advertencias en archivos de HU-62 (5 warnings preexistentes en `IncidenteMisionesSection.tsx` y `useIncidentesKanban.test.ts`); `OK: sin Google Fonts` |
| **Chequeo de Tipos (`npx tsc --noEmit`)** | **Condicional a caché** | **0 errores** | Compilación TypeScript estricta limpia (`Exit code 0`) tras compilación Webpack |
| **Compilación (`npm run build`)** | **Exitosa (51 estáticas)** | **Exitosa (51 estáticas)** | Compilación Next.js 16.3.4 Webpack limpia; todas las rutas `/gestion/admin/eventos-atp*` y `/admin/eventos-atp*` generadas |
| **Suites del Módulo HU-62 (Vitest)** | **64/64 pass (5 `act`)** | **75/75 pass (0 `act`)** | 9/9 archivos ejecutados en `2.71s` sin advertencias `act(...)` en `EventoAtpResumenDrawer.test.tsx` |
| **Suite Global `sgrai-web` (Vitest)** | **1270/1270 pass** | **1424/1424 pass** | 182/182 archivos ejecutados en `33.95s` sin regresiones |
| **Verificación HTTP contra `sgrai-api`** | **Verificada (05/12)** | **Validación unitaria/contrato** | Endpoints validados en vivo el 05/12 (`401`, `403`, `200`, `200` vacío, `400`, `404`); durante el Re-Test del 08/12 el servidor `:3001` estuvo fuera de línea, verificándose los contratos mediante `api-generated.d.ts` y `eventosAtpService.test.ts` (`21/21` pass) |

---

## 2. Registro Técnico de Defectos y Verificación en Re-Test

Durante la auditoría inicial del **05/12/2026 21:24** se documentaron **7 defectos técnicos**. Con fecha **08/12/2026 00:09** se ejecutó el Re-Test sobre los commits `Merge branch 'develop' into feature/h62-listado-eventos-atp` y `fix(web): corregir observaciones QA de H62`, verificando el cierre definitivo de la totalidad de los hallazgos:

| ID Defecto | Título y Descripción Técnica del Defecto | Severidad | Archivo(s) Afectado(s) | Fecha Detección | Estado | Fecha Re-Test | Solución / Commit | Dictamen Re-Test |
|---|---|:---:|---|:---:|:---:|:---:|---|---|
| `BUG-H62-WEB-01` | **Desincronización crítica con `develop` (56 commits de atraso), conflictos de merge y desfase en `api-generated.d.ts`:** La rama divergía omitiendo PR #57 (H33) y PR #60 (H25), con colisiones en `KanbanBoard.tsx` y `api-generated.d.ts` y 4 endpoints OpenAPI faltantes. | **Crítica** | `src/components/mando/KanbanBoard.tsx`, `src/types/api-generated.d.ts` | 05/12/2026 21:24 | **CORREGIDO** | 08/12/2026 00:09 | `fix(web): corregir observaciones QA de H62` | **Verificado:** `Merge branch 'develop' into feature/h62-listado-eventos-atp` integró `develop` (`0` commits detrás de `origin/develop`), resolvió `KanbanBoard.tsx` preservando `usePuedeLeerEventoAtp` y actualizó `api-generated.d.ts` con todos los endpoints de `origin/develop` más `/api/eventos-atp/{id}/resumen`. |
| `BUG-H62-WEB-02` | **Enlace roto (HTTP 404 Not Found) en `AccesoDenegadoState` de `EventosAtpPage` hacia rutas inexistentes `/gestion/admin` y `/admin`:** `panelPath` apuntaba a rutas sin `page.tsx`, generando 404 al retornar desde Acceso Restringido. | **Crítica** | `src/app/(admin)/admin/eventos-atp/page.tsx` | 05/12/2026 21:24 | **CORREGIDO** | 08/12/2026 00:09 | `fix(web): corregir observaciones QA de H62` | **Verificado:** Se reemplazó `panelPath` por `RUTA_INICIO_GESTION` (`/gestion`) y se incorporó prueba en `EventosAtpPage.test.tsx` comprobando `href="/gestion"`. |
| `BUG-H62-WEB-03` | **Falso `EmptyState` durante errores HTTP/red, prop `refrescar` sin uso y usuario atrapado en páginas fuera de rango:** Errores `500`/`400` renderizaban `<InlineNotice>` + `<EventosAtpEmptyState>` simultáneamente sin botón Reintentar; `?page=2` con `totalPages=1` ocultaba `<Pagination>`. | **Alta** | `src/app/(admin)/admin/eventos-atp/page.tsx`, `src/hooks/useEventosAtpListado.ts` | 05/12/2026 21:24 | **CORREGIDO** | 08/12/2026 00:09 | `fix(web): corregir observaciones QA de H62` | **Verificado:** `EventosAtpPage` conecta `refrescar` en botón **Reintentar** dentro de `<InlineNotice>`, suprime `EmptyState` cuando `error` está activo o `meta.total > 0`, y `useEventosAtpListado` reajusta `pagina` a `metaRecibida.totalPages` cuando excede el total de páginas. |
| `BUG-H62-WEB-04` | **Contradicción de filtros `ACTIVO` vs `TODOS` en `limpiarFiltros`/`tieneFiltros`, desfase horario UTC en fechas y ausencia de debounce en búsqueda:** `limpiarFiltros` fijaba `TODOS` mientras `tieneFiltros` exigía `!== 'ACTIVO'`, fechas viajaban sin `toIsoBoundary`, buscador operaba sin debounce y chip mostraba enum técnico crudo. | **Alta** | `src/hooks/useEventosAtpListado.ts`, `src/app/(admin)/admin/eventos-atp/page.tsx`, `src/components/admin/eventos-atp/EventosAtpFiltros.tsx` | 05/12/2026 21:24 | **CORREGIDO** | 08/12/2026 00:09 | `fix(web): corregir observaciones QA de H62` | **Verificado:** `FILTROS_EVENTOS_ATP_INICIALES` y `tieneFiltros` unificados en `'TODOS'`; `toIsoBoundary` convierte fechas al inicio/fin del día en hora local; `EventosAtpFiltros` usa `<FilterSearchInput debounceMs={300} />` y etiqueta los chips de estado en Sentence Case (`Estado: Activo`/`Finalizado`). |
| `BUG-H62-WEB-05` | **Destello de datos y contadores obsoletos entre eventos en `EventoAtpResumenDrawer` y advertencias `act(...)`:** `resumen` y `error` persistían del evento previo hasta ejecutarse la microtarea y la suite emitía 5 warnings `act(...)`. | **Alta** | `src/components/admin/eventos-atp/EventoAtpResumenDrawer.tsx`, `src/components/admin/eventos-atp/__tests__/EventoAtpResumenDrawer.test.tsx` | 05/12/2026 21:24 | **CORREGIDO** | 08/12/2026 00:09 | `fix(web): corregir observaciones QA de H62` | **Verificado:** `resumenActual` y `errorActual` se filtran por `evento.id` (`estaCargando` inmediato), el efecto usa `[isOpen, eventoId, reintento]` y `EventoAtpResumenDrawer.test.tsx` (`6/6` pass) valida la transición A→B con `0` warnings `act(...)`. |
| `BUG-H62-WEB-06` | **Brechas RBAC en menús/detalle H60 y violaciones de accesibilidad ARIA y estándares UI institucionales:** Menús admitían `vincular`/`crear` sin `leer`, `[id]/page.tsx` disparaba candidatos y mostraba botones deshabilitados sin `vincular` (y sin manejo `403`), `<tr role="button">` anidaba `<Link>`, y existían `<h3>` crudos junto a estilos inline. | **Media** | `src/components/layout/navItems.ts`, `src/components/gestion/GestionModulosGrid.tsx`, `src/app/(admin)/admin/eventos-atp/[id]/page.tsx`, `src/components/admin/eventos-atp/EventosAtpTabla.tsx`, `src/components/admin/eventos-atp/EventoAtpResumenDrawer.tsx`, `src/app/(admin)/admin/eventos-atp/page.tsx` | 05/12/2026 21:24 | **CORREGIDO** | 08/12/2026 00:09 | `fix(web): corregir observaciones QA de H62` | **Verificado:** `navItems.ts` y `GestionModulosGrid.tsx` exigen `eventos_atp:leer`; `[id]/page.tsx` omite consultas de candidatos y oculta controles en modo solo lectura (`puedeVincular === false`), maneja `403` con `AccesoDenegadoState` y usa `EventoAtpDetalle.module.css`; `<tr>` elimina `role="button"`; `EventoAtpResumenDrawer` usa `<Heading>`; `grep` confirma 0 estilos inline y 0 encabezados nativos en HU-62. |
| `BUG-H62-WEB-07` | **Discrepancias en manual `H62-listado-eventos-atp.md` y brechas de cobertura en pruebas unitarias:** Manual describía 9 columnas y enums en mayúsculas sin carpeta `assets/`, `arquitectura` incluía `delegacionId` sin aclaración, y faltaban pruebas de error `500`, `botonVolverHref`, chips individuales, cambio A→B, backdrop/`Espacio` y errores del resumen. | **Media** | `docs/manuals/H62-listado-eventos-atp.md`, `docs/architecture/eventos-atp.md`, `src/app/(admin)/admin/eventos-atp/__tests__/EventosAtpPage.test.tsx`, `src/app/(admin)/admin/eventos-atp/[id]/__tests__/page.test.tsx`, `src/components/admin/eventos-atp/__tests__/`, `src/services/__tests__/eventosAtpService.test.ts` | 05/12/2026 21:24 | **CORREGIDO** | 08/12/2026 00:09 | `fix(web): corregir observaciones QA de H62` | **Verificado:** Manual alineado con las 7 columnas reales, Sentence Case, filtro inicial `Todos` y migración `089`; `docs/manuals/assets/H62-listado-eventos-atp/.gitkeep` creado *(observación menor no bloqueante: sin `.png` adjuntos, siguiendo la práctica vigente en `develop`)*; arquitectura aclarada; módulo pasa de 64 a **75/75** pruebas cubriendo todos los escenarios faltantes. |

---

## 3. Matriz Consolidada de Casos de Prueba (13 Columnas)

| ID Caso | Título del Caso de Prueba | Tipo de Prueba | Nivel | Prioridad | Precondición | Datos de Prueba (Payload / Headers / Query) | Resultado Esperado | Resultado Obtenido | Estado | Fecha / Hora Ejecución | Fecha / Hora Re-Test | Solución / Commit |
|---|---|---|---|---|---|---|---|---|:---:|:---:|:---:|---|
| `BUG-H62-WEB-01` | Sincronización de rama con `develop`, resolución de conflictos y actualización de `api-generated.d.ts` | Integración / Git | Repositorio / Contratos | Crítica | Rama `feature/h62-listado-eventos-atp` frente a `origin/develop` (PR #57 H33, PR #60 H25 y PR #61 H40) | `git merge-base origin/develop HEAD` y comparación de rutas OpenAPI en `src/types/api-generated.d.ts` | Rama al día con `origin/develop`, sin conflictos en `KanbanBoard.tsx` ni `api-generated.d.ts`, y con todos los paths OpenAPI vigentes | Corregido: `0` commits detrás de `origin/develop`; `KanbanBoard.tsx` integrado con H25/H33/H40/H62; `api-generated.d.ts` incluye 100% de rutas de `origin/develop` más `/api/eventos-atp/{id}/resumen` | **CORREGIDO** | 05/12/2026 21:24 | 08/12/2026 00:09 | `fix(web): corregir observaciones QA de H62` |
| `BUG-H62-WEB-02` | Retorno válido desde `AccesoDenegadoState` en `EventosAtpPage` sin HTTP 404 | Navegación / RBAC | Página / App Router | Crítica | Usuario sin `eventos_atp:leer` ni rol Administrador en `/gestion/admin/eventos-atp` | `pathname = '/gestion/admin/eventos-atp'`, enlace "Volver al Panel de Administración" (`botonVolverHref`) | Enlace apunta a ruta existente `RUTA_INICIO_GESTION` (`/gestion`) sin producir 404 | Corregido: `EventosAtpPage` usa `RUTA_INICIO_GESTION` (`/gestion`) y `EventosAtpPage.test.tsx` verifica `href="/gestion"` | **CORREGIDO** | 05/12/2026 21:24 | 08/12/2026 00:09 | `fix(web): corregir observaciones QA de H62` |
| `BUG-H62-WEB-03` | Manejo exclusivo de error HTTP/red con botón Reintentar y control de página fuera de rango | Resiliencia / UX | Página / Hook | Alta | Error HTTP `500`/`400` o de red en `listarEventosAtp`, o URL `?page=2` con `total=1` (`totalPages=1`) | Respuesta `{ exito: false, codigoError: 500 }` o `?page=2&limit=20` con `totalPages: 1` | Aviso de error con botón Reintentar (`refrescar`) sin `EmptyState` falso; ajuste automático si `pagina > totalPages` | Corregido: ante `500` solo renderiza `InlineNotice` con botón **Reintentar** (probado en `EventosAtpPage.test.tsx`); `useEventosAtpListado` reajusta `pagina` de `2` a `1` | **CORREGIDO** | 05/12/2026 21:24 | 08/12/2026 00:09 | `fix(web): corregir observaciones QA de H62` |
| `BUG-H62-WEB-04` | Coherencia de `limpiarFiltros`/`tieneFiltros`, normalización horaria local en fechas y debounce en búsqueda | Lógica / Filtros H34 | Hook / Filtros | Alta | Listado montado con filtros iniciales o en zona horaria `America/Santiago` | Estado inicial `'TODOS'`, `fechaDesde: '2026-05-01'`, `fechaHasta: '2026-05-31'`, búsqueda `'frontal'` (`300ms`) y chip `FINALIZADO` | Al limpiar, no quedan chips activos ni `?estado=TODOS`; fechas se convierten con `toIsoBoundary`; búsqueda aplica debounce (`300ms`) y chip usa Sentence Case | Corregido: estado inicial/limpio unificado en `'TODOS'`; `toIsoBoundary` envía límites ISO locales; `<FilterSearchInput debounceMs={300}>` operativo; chip renderiza `Estado: Finalizado` | **CORREGIDO** | 05/12/2026 21:24 | 08/12/2026 00:09 | `fix(web): corregir observaciones QA de H62` |
| `BUG-H62-WEB-05` | Aislamiento de estado de `EventoAtpResumenDrawer` al alternar eventos, estabilidad de efectos y pruebas sin `act(...)` | Concurrencia / UI | Componente / Pruebas | Alta | Drawer abierto previamente para Evento A (`total: 14`), actualizado a Evento B con respuesta diferida | Cambio de prop `evento` de `ATP-2026-0001` a `ATP-2026-0002` con promesa pendiente | En la apertura de Evento B se muestra estado de carga limpio sin contadores del Evento A; suite sin warnings `act(...)` | Corregido: `resumenActual` y `errorActual` validan `evento.id`; el test `A→B` verifica ausencia inmediata de `contador-total` previo y la suite corre con `0` warnings `act(...)` | **CORREGIDO** | 05/12/2026 21:24 | 08/12/2026 00:09 | `fix(web): corregir observaciones QA de H62` |
| `BUG-H62-WEB-06` | Coherencia RBAC en menús y detalle H60, semántica ARIA en tabla y cumplimiento de `<Heading>` / CSS Modules | Seguridad / Accesibilidad / UI | Navegación / UI | Media | Usuario sin `eventos_atp:leer`, usuario con `leer` sin `vincular`, e inspección DOM/CSS | `navItems.ts`, `GestionModulosGrid.tsx`, `[id]/page.tsx`, `EventosAtpTabla.tsx`, `EventoAtpResumenDrawer.tsx` | Menús restringidos a `eventos_atp:leer`; detalle solo lectura sin peticiones ni controles de vinculación; `<tr>` sin `role="button"`; uso de `<Heading>` y CSS Modules | Corregido: menús exigen `eventos_atp:leer`; `[id]/page.tsx` omite candidatos/botones sin `vincular`, maneja `403` y usa CSS Modules; `<tr>` sin `role="button"`; 0 `<h3>` ni estilos inline | **CORREGIDO** | 05/12/2026 21:24 | 08/12/2026 00:09 | `fix(web): corregir observaciones QA de H62` |
| `BUG-H62-WEB-07` | Alineación de manual `H62-listado-eventos-atp.md` con UI real y cobertura unitaria de casos borde | Documentación / Calidad | Manual / Suites Vitest | Media | Revisión documental de `docs/manuals/H62-listado-eventos-atp.md` y suites de HU-62 | Manual, `assets/`, `EventosAtpPage.test.tsx`, `[id]/__tests__/page.test.tsx`, `Filtros`, `Tabla`, `Drawer`, `eventosAtpService.test.ts` | Manual refleja 7 columnas, Sentence Case y carpeta `assets/`; suites cubren error 500, `botonVolverHref`, chips, cambio A→B, backdrop/`Espacio` y errores de resumen | Corregido: manual y arquitectura alineados; carpeta `assets/H62-listado-eventos-atp/.gitkeep` creada; suite del módulo ampliada de 64 a **75/75** pruebas aprobadas | **CORREGIDO** | 05/12/2026 21:24 | 08/12/2026 00:09 | `fix(web): corregir observaciones QA de H62` |
| `CP-H62-WEB-01` | Renderizado del listado de Eventos ATP en `/gestion/admin/eventos-atp` y ruta espejo `/admin/eventos-atp` para rol Administrador (CA-1, CA-7) | Funcional | Página / RBAC | Crítica | Sesión hidratada con `rol: 'Administrador'`, `esAdmin: true`, `isMounted: true` | Navegación a `/gestion/admin/eventos-atp` y `/admin/eventos-atp` con `GET /api/eventos-atp` mockeado `200 OK` | Despliega breadcrumbs, `PageTitleCard` ("Eventos de Alerta Temprana Preventiva"), botón `+ Nuevo Evento ATP`, filtros y tabla | Verificado en `EventosAtpPage.test.tsx` (`10/10` pass) y `npm run build` (rutas `/gestion/admin/eventos-atp` y `/admin/eventos-atp` compiladas) | **APROBADO** | 05/12/2026 21:24 | 08/12/2026 00:09 | `feat(web): implementar listado y drawer H62 de Eventos ATP` |
| `CP-H62-WEB-02` | Habilitación de acceso mediante permiso granular `eventos_atp:leer` desde `AuthContext` y `SimulatedSessionContext` con política Fail-Closed (CA-7) | Seguridad / RBAC | Hook / Página | Crítica | Sesión hidratada con `eventos_atp:leer` o estado pre-hidratación (`isMounted: false`, `cargando: true`, `cargandoPermisos: true`) | `usePuedeLeerEventoAtp.test.tsx` (7 casos) y `EventosAtpPage.test.tsx` | Mientras la sesión o permisos cargan, retorna `false` sin disparar `listarEventosAtp`; con `eventos_atp:leer` habilita el listado | Verificado en `usePuedeLeerEventoAtp.test.tsx` (`7/7` pass) y `EventosAtpPage.test.tsx` | **APROBADO** | 05/12/2026 21:24 | 08/12/2026 00:09 | `feat(web): implementar listado y drawer H62 de Eventos ATP` |
| `CP-H62-WEB-03` | Bloqueo de acceso en cliente para perfiles sin `eventos_atp:leer` ni rol Administrador y ante respuesta `403` del servidor (CA-7) | Seguridad / RBAC | Página / Servicio | Crítica | Sesión de usuario `Informante` sin permisos o respuesta `{ exito: false, codigoError: 403 }` | `usuarioActivo: usuarioInformante`, `permisos: new Set()` y respuesta `403` en listado y detalle | No dispara `GET /api/eventos-atp` en cliente sin permiso y renderiza `AccesoDenegadoState` ("Acceso Restringido") mencionando `eventos_atp:leer` | Verificado en `EventosAtpPage.test.tsx`, `[id]/__tests__/page.test.tsx` y `eventosAtpService.test.ts` | **APROBADO** | 05/12/2026 21:24 | 08/12/2026 00:09 | `test(web): cubrir filtros, drawer y estados H62` |
| `CP-H62-WEB-04` | Despliegue de columnas, badge temático de nivel de alerta, vigencia, estado, delegaciones o "Comunal centralizado" y total de entidades (CA-2) | Funcional / UI | Componente / Tabla | Crítica | Listado con eventos con delegaciones y con `delegaciones: []` | `codigo: 'ATP-2026-0001'`, `nivelAlerta: 'ROJA'`, `delegaciones: [DEL_NORTE]` y `delegaciones: []`, `totalVinculados: 14` | Muestra Evento, Clasificación con `<EventoAtpNivelBadge>`, Vigencia, Estado, Delegaciones o "Comunal centralizado", Entidades `14` y Acciones | Verificado en `EventosAtpTabla.test.tsx` (`4/4` pass) y `EventoAtpNivelBadge.tsx` | **APROBADO** | 05/12/2026 21:24 | 08/12/2026 00:09 | `fix(web): restaurar alineación de columnas en tabla de Eventos ATP` |
| `CP-H62-WEB-05` | Separación del botón `+ Nuevo Evento ATP` y acceso rápido condicional "Eventos ATP" desde cabecera del Centro de Mando (CA-7) | Funcional / RBAC | Componente / Mando | Alta | Usuario en listado o cabecera de Centro de Mando (`/gestion/centro-incidentes`) con `eventos_atp:leer` y con/sin `eventos_atp:crear` | `EventosAtpPage.test.tsx` y `KanbanHeader.test.tsx` (`puedeVerEventosAtp`, `puedeCrearEventoAtp`) | Con `eventos_atp:leer` sin `crear`, oculta `+ Nuevo Evento ATP` y "Nuevo Evento ATP" del menú; con `leer` muestra botón "Eventos ATP" hacia `/gestion/admin/eventos-atp` | Verificado en `EventosAtpPage.test.tsx` y `KanbanHeader.test.tsx` (`10/10` pass) | **APROBADO** | 05/12/2026 21:24 | 08/12/2026 00:09 | `fix(web): abrir catálogo de Eventos ATP desde Centro de Mando` |
| `CP-H62-WEB-06` | Renderizado, chips removibles y notificación de controles de filtro por estado, tipo de amenaza, fechas y buscador con debounce (CA-3) | Funcional | Componente / Filtros | Alta | Barra `EventosAtpFiltros` montada | Selección de `TODOS`, `INUNDACION`, `2026-05-01`, `2026-05-31`, `'frontal'` (`350ms`) y remoción individual de cada chip | Renderiza los 5 controles, aplica debounce en búsqueda, remueve cada filtro por chip y dispara `onLimpiar` | Verificado en `EventosAtpFiltros.test.tsx` (`4/4` pass) | **APROBADO** | 05/12/2026 21:24 | 08/12/2026 00:09 | `fix(web): corregir observaciones QA de H62` |
| `CP-H62-WEB-07` | Hidratación inicial y sincronización de filtros y paginación en `URLSearchParams` con validación de enums (CA-1, CA-3) | Funcional / Estado | Hook | Alta | Navegación con query params válidos e inválidos en `window.location.search` | `?estado=TODOS&tipoAmenaza=ROJA&fechaDesde=2026-05-01&fechaHasta=2026-05-31&busqueda=frontal&page=2&limit=20`, `actualizarFiltro` y `limpiarFiltros` | Lee parámetros válidos desde URL, descarta enum inválido, sincroniza vía `replaceState` y deja `estado` limpio sin query param | Verificado en `useEventosAtpListado.test.ts` (`3/3` pass) | **APROBADO** | 05/12/2026 21:24 | 08/12/2026 00:09 | `fix(web): corregir observaciones QA de H62` |
| `CP-H62-WEB-08` | Paginación bajo contrato H34 (`page`, `limit`, `total`, `totalPages`) en servicio, hook y componente `Pagination` (CA-1) | Integración / Contrato | Hook / Servicio / UI | Alta | Respuesta `GET /api/eventos-atp` con `meta` H34 y controles de página/límite | `meta: { total: 1, page: 1, limit: 100, totalPages: 1, hasNext: false, hasPrev: false }` y límites `[10, 20, 50]` | `eventosAtpService` envía query tipado con `openapi-fetch`, propaga `meta` y `Pagination` habilita cambio de página y límite | Verificado en `eventosAtpService.test.ts` (`21/21` pass), `useEventosAtpListado.ts` y `Pagination.tsx` | **APROBADO** | 05/12/2026 21:24 | 08/12/2026 00:09 | `feat(web): implementar listado y drawer H62 de Eventos ATP` |
| `CP-H62-WEB-09` | Apertura de `EventoAtpResumenDrawer` al hacer clic o pulsar `Enter`/`Espacio` en fila y despliegue de los 4 contadores agregados más total (CA-4) | Funcional / Integración | Página / Drawer | Crítica | Listado con fila `ATP-2026-0001` y respuesta `200 OK` de `GET /api/eventos-atp/{id}/resumen` | `contadores: { incidentes: 8, eventosPrevencion: 3, recuperaciones: 2, eventosAsistenciaSocial: 1, total: 14 }` | Abre el drawer lateral por clic, `Enter` o `Espacio`, consulta `/api/eventos-atp/{id}/resumen` y renderiza `8`, `3`, `2`, `1` y total `14` | Verificado en `EventosAtpPage.test.tsx`, `EventosAtpTabla.test.tsx` (`4/4`) y `EventoAtpResumenDrawer.test.tsx` (`6/6`) | **APROBADO** | 05/12/2026 21:24 | 08/12/2026 00:09 | `fix(web): corregir observaciones QA de H62` |
| `CP-H62-WEB-10` | Cierre del drawer con `Escape`/backdrop, reintento ante error de resumen y navegación a detalle H60 sin propagación de clic (CA-4) | Usabilidad / Navegación | Drawer / Tabla | Media | Drawer abierto o tabla con enlace `Ver detalle completo` | Tecla `Escape`, clic en backdrop, error seguido de `Reintentar` (`contadores: 0`) y clic en `Ver detalle` | `Escape` y backdrop invocan `onClose`; `Reintentar` vuelve a consultar el resumen mostrando contadores `0`; `Ver detalle` apunta a H60 sin disparar `onSeleccionar` | Verificado en `EventoAtpResumenDrawer.test.tsx` (`6/6` pass) y `EventosAtpTabla.test.tsx` (`4/4` pass) | **APROBADO** | 05/12/2026 21:24 | 08/12/2026 00:09 | `fix(web): corregir observaciones QA de H62` |
| `CP-H62-WEB-11` | Despliegue del componente institucional `EmptyState` sin registros y con filtros de búsqueda sin coincidencias (CA-5) | Funcional / UI | Página / Componente | Alta | Respuesta `200 OK` con `eventos: []` y `total: 0` | Estado inicial sin datos (`estado: 'TODOS'`) y escritura de `'sin-coincidencias'` en buscador | Muestra "Aún no hay Eventos ATP registrados" sin filtros y "Sin eventos coincidentes" con botón "Limpiar filtros" cuando hay filtros activos | Verificado en `EventosAtpPage.test.tsx` y `EventosAtpEmptyState.tsx` | **APROBADO** | 05/12/2026 21:24 | 08/12/2026 00:09 | `feat(web): implementar listado y drawer H62 de Eventos ATP` |
| `CP-H62-WEB-12` | Manejo de respuesta `200 OK` vacía (`data: []`, `total: 0`) sin error `404` en servicio y API (CA-6) | Contrato / Integración | API / Service DAL | Crítica | Servidor `sgrai-api` en `http://localhost:3001` (auditoría inicial) y DAL `eventosAtpService` | `GET /api/eventos-atp?busqueda=NO_EXISTE_QA_H62` con JWT de Administrador | Responde `HTTP 200 OK` con `data: []`, `total: 0`, `meta.total: 0`, `totalPages: 0` (nunca `404`) y servicio retorna `exito: true` | Verificado en vivo el 05/12 vía cURL (`200 OK`, `total: 0`) y en `eventosAtpService.test.ts` *(servidor `:3001` fuera de línea durante Re-Test)* | **APROBADO** | 05/12/2026 21:24 | - | `feat(web): implementar listado y drawer H62 de Eventos ATP` |
| `CP-H62-WEB-13` | Validación en vivo de seguridad y contratos `GET /api/eventos-atp` y `GET /api/eventos-atp/{id}/resumen` (`401`, `403`, `400`, `404`, `200`) (CA-1, CA-4, CA-6, CA-7) | Integración API | cURL / Backend | Crítica | API activa en `http://localhost:3001` durante ciclo inicial | Peticiones sin token, `callcenter@valdivia.cl`, `admin@valdivia.cl`, fechas invertidas, UUID inexistente e ID no UUID | `401` sin token; `403` Call Center; `200` Administrador en listado y resumen; `400` en `fechaDesde > fechaHasta` e ID no UUID; `404` en UUID inexistente *(Nota: `encargado@valdivia.cl` devolvió `403` el 05/12 por migración pendiente en BD local)* | Verificado en vivo el 05/12 vía cURL (`401`, `403`, `200` listado con `total: 5`, `200` resumen con `contadores`, `400`, `404`) y cubierto en `eventosAtpService.test.ts` en Re-Test *(servidor `:3001` fuera de línea el 08/12)* | **APROBADO** | 05/12/2026 21:24 | - | `feat(web): implementar listado y drawer H62 de Eventos ATP` |
| `CP-H62-WEB-14` | Verificación de fuentes locales (`next/font/local`), ESLint, compilación Next.js, TypeScript y suite completa Vitest | Calidad / Build | Sistema | Alta | Rama `feature/h62-listado-eventos-atp` con fixes integrados | `grep -rn "next/font/google" src`, `npm run lint`, `npm run build`, `npx tsc --noEmit`, `npm test -- --run` | Sin `next/font/google`, 0 errores ESLint, compilación Webpack exitosa, 0 errores `tsc` y 100% de tests en verde | `OK: sin Google Fonts`, ESLint 0 errores (5 warnings en archivos ajenos a HU-62), build 51/51 páginas estáticas OK, `tsc` OK, Vitest 182/182 archivos (`1424/1424` pass; `75/75` en HU-62) | **APROBADO** | 05/12/2026 21:24 | 08/12/2026 00:09 | `fix(web): corregir observaciones QA de H62` |

---

## 4. Bloque TSV para Hoja de Cálculo

```tsv
ID Caso	Título del Caso de Prueba	Tipo de Prueba	Nivel	Prioridad	Precondición	Datos de Prueba (Payload / Headers / Query)	Resultado Esperado	Resultado Obtenido	Estado	Fecha / Hora Ejecución	Fecha / Hora Re-Test	Solución / Commit
BUG-H62-WEB-01	Sincronización de rama con develop, resolución de conflictos y actualización de api-generated.d.ts	Integración / Git	Repositorio / Contratos	Crítica	Rama feature/h62-listado-eventos-atp frente a origin/develop (PR #57 H33, PR #60 H25 y PR #61 H40)	git merge-base origin/develop HEAD y comparación de rutas OpenAPI en src/types/api-generated.d.ts	Rama al día con origin/develop, sin conflictos en KanbanBoard.tsx ni api-generated.d.ts, y con todos los paths OpenAPI vigentes	Corregido: 0 commits detrás de origin/develop; KanbanBoard.tsx integrado con H25/H33/H40/H62; api-generated.d.ts incluye 100% de rutas de origin/develop más /api/eventos-atp/{id}/resumen	CORREGIDO	05/12/2026 21:24	08/12/2026 00:09	fix(web): corregir observaciones QA de H62
BUG-H62-WEB-02	Retorno válido desde AccesoDenegadoState en EventosAtpPage sin HTTP 404	Navegación / RBAC	Página / App Router	Crítica	Usuario sin eventos_atp:leer ni rol Administrador en /gestion/admin/eventos-atp	pathname = '/gestion/admin/eventos-atp', enlace "Volver al Panel de Administración" (botonVolverHref)	Enlace apunta a ruta existente RUTA_INICIO_GESTION (/gestion) sin producir 404	Corregido: EventosAtpPage usa RUTA_INICIO_GESTION (/gestion) y EventosAtpPage.test.tsx verifica href="/gestion"	CORREGIDO	05/12/2026 21:24	08/12/2026 00:09	fix(web): corregir observaciones QA de H62
BUG-H62-WEB-03	Manejo exclusivo de error HTTP/red con botón Reintentar y control de página fuera de rango	Resiliencia / UX	Página / Hook	Alta	Error HTTP 500/400 o de red en listarEventosAtp, o URL ?page=2 con total=1 (totalPages=1)	Respuesta { exito: false, codigoError: 500 } o ?page=2&limit=20 con totalPages: 1	Aviso de error con botón Reintentar (refrescar) sin EmptyState falso; ajuste automático si pagina > totalPages	Corregido: ante 500 solo renderiza InlineNotice con botón Reintentar (probado en EventosAtpPage.test.tsx); useEventosAtpListado reajusta pagina de 2 a 1	CORREGIDO	05/12/2026 21:24	08/12/2026 00:09	fix(web): corregir observaciones QA de H62
BUG-H62-WEB-04	Coherencia de limpiarFiltros/tieneFiltros, normalización horaria local en fechas y debounce en búsqueda	Lógica / Filtros H34	Hook / Filtros	Alta	Listado montado con filtros iniciales o en zona horaria America/Santiago	Estado inicial 'TODOS', fechaDesde: '2026-05-01', fechaHasta: '2026-05-31', búsqueda 'frontal' (300ms) y chip FINALIZADO	Al limpiar, no quedan chips activos ni ?estado=TODOS; fechas se convierten con toIsoBoundary; búsqueda aplica debounce (300ms) y chip usa Sentence Case	Corregido: estado inicial/limpio unificado en 'TODOS'; toIsoBoundary envía límites ISO locales; FilterSearchInput debounceMs=300 operativo; chip renderiza Estado: Finalizado	CORREGIDO	05/12/2026 21:24	08/12/2026 00:09	fix(web): corregir observaciones QA de H62
BUG-H62-WEB-05	Aislamiento de estado de EventoAtpResumenDrawer al alternar eventos, estabilidad de efectos y pruebas sin act(...)	Concurrencia / UI	Componente / Pruebas	Alta	Drawer abierto previamente para Evento A (total: 14), actualizado a Evento B con respuesta diferida	Cambio de prop evento de ATP-2026-0001 a ATP-2026-0002 con promesa pendiente	En la apertura de Evento B se muestra estado de carga limpio sin contadores del Evento A; suite sin warnings act(...)	Corregido: resumenActual y errorActual validan evento.id; el test A->B verifica ausencia inmediata de contador-total previo y la suite corre con 0 warnings act(...)	CORREGIDO	05/12/2026 21:24	08/12/2026 00:09	fix(web): corregir observaciones QA de H62
BUG-H62-WEB-06	Coherencia RBAC en menús y detalle H60, semántica ARIA en tabla y cumplimiento de Heading / CSS Modules	Seguridad / Accesibilidad / UI	Navegación / UI	Media	Usuario sin eventos_atp:leer, usuario con leer sin vincular, e inspección DOM/CSS	navItems.ts, GestionModulosGrid.tsx, [id]/page.tsx, EventosAtpTabla.tsx, EventoAtpResumenDrawer.tsx	Menús restringidos a eventos_atp:leer; detalle solo lectura sin peticiones ni controles de vinculación; tr sin role="button"; uso de Heading y CSS Modules	Corregido: menús exigen eventos_atp:leer; [id]/page.tsx omite candidatos/botones sin vincular, maneja 403 y usa CSS Modules; tr sin role="button"; 0 h3 ni estilos inline	CORREGIDO	05/12/2026 21:24	08/12/2026 00:09	fix(web): corregir observaciones QA de H62
BUG-H62-WEB-07	Alineación de manual H62-listado-eventos-atp.md con UI real y cobertura unitaria de casos borde	Documentación / Calidad	Manual / Suites Vitest	Media	Revisión documental de docs/manuals/H62-listado-eventos-atp.md y suites de HU-62	Manual, assets/, EventosAtpPage.test.tsx, [id]/__tests__/page.test.tsx, Filtros, Tabla, Drawer, eventosAtpService.test.ts	Manual refleja 7 columnas, Sentence Case y carpeta assets/; suites cubren error 500, botonVolverHref, chips, cambio A->B, backdrop/Espacio y errores de resumen	Corregido: manual y arquitectura alineados; carpeta assets/H62-listado-eventos-atp/.gitkeep creada; suite del módulo ampliada de 64 a 75/75 pruebas aprobadas	CORREGIDO	05/12/2026 21:24	08/12/2026 00:09	fix(web): corregir observaciones QA de H62
CP-H62-WEB-01	Renderizado del listado de Eventos ATP en /gestion/admin/eventos-atp y ruta espejo /admin/eventos-atp para rol Administrador (CA-1, CA-7)	Funcional	Página / RBAC	Crítica	Sesión hidratada con rol: 'Administrador', esAdmin: true, isMounted: true	Navegación a /gestion/admin/eventos-atp y /admin/eventos-atp con GET /api/eventos-atp mockeado 200 OK	Despliega breadcrumbs, PageTitleCard ("Eventos de Alerta Temprana Preventiva"), botón + Nuevo Evento ATP, filtros y tabla	Verificado en EventosAtpPage.test.tsx (10/10 pass) y npm run build (rutas /gestion/admin/eventos-atp y /admin/eventos-atp compiladas)	APROBADO	05/12/2026 21:24	08/12/2026 00:09	feat(web): implementar listado y drawer H62 de Eventos ATP
CP-H62-WEB-02	Habilitación de acceso mediante permiso granular eventos_atp:leer desde AuthContext y SimulatedSessionContext con política Fail-Closed (CA-7)	Seguridad / RBAC	Hook / Página	Crítica	Sesión hidratada con eventos_atp:leer o estado pre-hidratación (isMounted: false, cargando: true, cargandoPermisos: true)	usePuedeLeerEventoAtp.test.tsx (7 casos) y EventosAtpPage.test.tsx	Mientras la sesión o permisos cargan, retorna false sin disparar listarEventosAtp; con eventos_atp:leer habilita el listado	Verificado en usePuedeLeerEventoAtp.test.tsx (7/7 pass) y EventosAtpPage.test.tsx	APROBADO	05/12/2026 21:24	08/12/2026 00:09	feat(web): implementar listado y drawer H62 de Eventos ATP
CP-H62-WEB-03	Bloqueo de acceso en cliente para perfiles sin eventos_atp:leer ni rol Administrador y ante respuesta 403 del servidor (CA-7)	Seguridad / RBAC	Página / Servicio	Crítica	Sesión de usuario Informante sin permisos o respuesta { exito: false, codigoError: 403 }	usuarioActivo: usuarioInformante, permisos: new Set() y respuesta 403 en listado y detalle	No dispara GET /api/eventos-atp en cliente sin permiso y renderiza AccesoDenegadoState ("Acceso Restringido") mencionando eventos_atp:leer	Verificado en EventosAtpPage.test.tsx, [id]/__tests__/page.test.tsx y eventosAtpService.test.ts	APROBADO	05/12/2026 21:24	08/12/2026 00:09	test(web): cubrir filtros, drawer y estados H62
CP-H62-WEB-04	Despliegue de columnas, badge temático de nivel de alerta, vigencia, estado, delegaciones o "Comunal centralizado" y total de entidades (CA-2)	Funcional / UI	Componente / Tabla	Crítica	Listado con eventos con delegaciones y con delegaciones: []	codigo: 'ATP-2026-0001', nivelAlerta: 'ROJA', delegaciones: [DEL_NORTE] y delegaciones: [], totalVinculados: 14	Muestra Evento, Clasificación con EventoAtpNivelBadge, Vigencia, Estado, Delegaciones o "Comunal centralizado", Entidades 14 y Acciones	Verificado en EventosAtpTabla.test.tsx (4/4 pass) y EventoAtpNivelBadge.tsx	APROBADO	05/12/2026 21:24	08/12/2026 00:09	fix(web): restaurar alineación de columnas en tabla de Eventos ATP
CP-H62-WEB-05	Separación del botón + Nuevo Evento ATP y acceso rápido condicional "Eventos ATP" desde cabecera del Centro de Mando (CA-7)	Funcional / RBAC	Componente / Mando	Alta	Usuario en listado o cabecera de Centro de Mando (/gestion/centro-incidentes) con eventos_atp:leer y con/sin eventos_atp:crear	EventosAtpPage.test.tsx y KanbanHeader.test.tsx (puedeVerEventosAtp, puedeCrearEventoAtp)	Con eventos_atp:leer sin crear, oculta + Nuevo Evento ATP y "Nuevo Evento ATP" del menú; con leer muestra botón "Eventos ATP" hacia /gestion/admin/eventos-atp	Verificado en EventosAtpPage.test.tsx y KanbanHeader.test.tsx (10/10 pass)	APROBADO	05/12/2026 21:24	08/12/2026 00:09	fix(web): abrir catálogo de Eventos ATP desde Centro de Mando
CP-H62-WEB-06	Renderizado, chips removibles y notificación de controles de filtro por estado, tipo de amenaza, fechas y buscador con debounce (CA-3)	Funcional	Componente / Filtros	Alta	Barra EventosAtpFiltros montada	Selección de TODOS, INUNDACION, 2026-05-01, 2026-05-31, 'frontal' (350ms) y remoción individual de cada chip	Renderiza los 5 controles, aplica debounce en búsqueda, remueve cada filtro por chip y dispara onLimpiar	Verificado en EventosAtpFiltros.test.tsx (4/4 pass)	APROBADO	05/12/2026 21:24	08/12/2026 00:09	fix(web): corregir observaciones QA de H62
CP-H62-WEB-07	Hidratación inicial y sincronización de filtros y paginación en URLSearchParams con validación de enums (CA-1, CA-3)	Funcional / Estado	Hook	Alta	Navegación con query params válidos e inválidos en window.location.search	?estado=TODOS&tipoAmenaza=ROJA&fechaDesde=2026-05-01&fechaHasta=2026-05-31&busqueda=frontal&page=2&limit=20, actualizarFiltro y limpiarFiltros	Lee parámetros válidos desde URL, descarta enum inválido, sincroniza vía replaceState y deja estado limpio sin query param	Verificado en useEventosAtpListado.test.ts (3/3 pass)	APROBADO	05/12/2026 21:24	08/12/2026 00:09	fix(web): corregir observaciones QA de H62
CP-H62-WEB-08	Paginación bajo contrato H34 (page, limit, total, totalPages) en servicio, hook y componente Pagination (CA-1)	Integración / Contrato	Hook / Servicio / UI	Alta	Respuesta GET /api/eventos-atp con meta H34 y controles de página/límite	meta: { total: 1, page: 1, limit: 100, totalPages: 1, hasNext: false, hasPrev: false } y límites [10, 20, 50]	eventosAtpService envía query tipado con openapi-fetch, propaga meta y Pagination habilita cambio de página y límite	Verificado en eventosAtpService.test.ts (21/21 pass), useEventosAtpListado.ts y Pagination.tsx	APROBADO	05/12/2026 21:24	08/12/2026 00:09	feat(web): implementar listado y drawer H62 de Eventos ATP
CP-H62-WEB-09	Apertura de EventoAtpResumenDrawer al hacer clic o pulsar Enter/Espacio en fila y despliegue de los 4 contadores agregados más total (CA-4)	Funcional / Integración	Página / Drawer	Crítica	Listado con fila ATP-2026-0001 y respuesta 200 OK de GET /api/eventos-atp/{id}/resumen	contadores: { incidentes: 8, eventosPrevencion: 3, recuperaciones: 2, eventosAsistenciaSocial: 1, total: 14 }	Abre el drawer lateral por clic, Enter o Espacio, consulta /api/eventos-atp/{id}/resumen y renderiza 8, 3, 2, 1 y total 14	Verificado en EventosAtpPage.test.tsx, EventosAtpTabla.test.tsx (4/4) y EventoAtpResumenDrawer.test.tsx (6/6)	APROBADO	05/12/2026 21:24	08/12/2026 00:09	fix(web): corregir observaciones QA de H62
CP-H62-WEB-10	Cierre del drawer con Escape/backdrop, reintento ante error de resumen y navegación a detalle H60 sin propagación de clic (CA-4)	Usabilidad / Navegación	Drawer / Tabla	Media	Drawer abierto o tabla con enlace Ver detalle completo	Tecla Escape, clic en backdrop, error seguido de Reintentar (contadores: 0) y clic en Ver detalle	Escape y backdrop invocan onClose; Reintentar vuelve a consultar el resumen mostrando contadores 0; Ver detalle apunta a H60 sin disparar onSeleccionar	Verificado en EventoAtpResumenDrawer.test.tsx (6/6 pass) y EventosAtpTabla.test.tsx (4/4 pass)	APROBADO	05/12/2026 21:24	08/12/2026 00:09	fix(web): corregir observaciones QA de H62
CP-H62-WEB-11	Despliegue del componente institucional EmptyState sin registros y con filtros de búsqueda sin coincidencias (CA-5)	Funcional / UI	Página / Componente	Alta	Respuesta 200 OK con eventos: [] y total: 0	Estado inicial sin datos (estado: 'TODOS') y escritura de 'sin-coincidencias' en buscador	Muestra "Aún no hay Eventos ATP registrados" sin filtros y "Sin eventos coincidentes" con botón "Limpiar filtros" cuando hay filtros activos	Verificado en EventosAtpPage.test.tsx y EventosAtpEmptyState.tsx	APROBADO	05/12/2026 21:24	08/12/2026 00:09	feat(web): implementar listado y drawer H62 de Eventos ATP
CP-H62-WEB-12	Manejo de respuesta 200 OK vacía (data: [], total: 0) sin error 404 en servicio y API (CA-6)	Contrato / Integración	API / Service DAL	Crítica	Servidor sgrai-api en http://localhost:3001 (auditoría inicial) y DAL eventosAtpService	GET /api/eventos-atp?busqueda=NO_EXISTE_QA_H62 con JWT de Administrador	Responde HTTP 200 OK con data: [], total: 0, meta.total: 0, totalPages: 0 (nunca 404) y servicio retorna exito: true	Verificado en vivo el 05/12 vía cURL (200 OK, total: 0) y en eventosAtpService.test.ts (servidor :3001 fuera de línea durante Re-Test)	APROBADO	05/12/2026 21:24	-	feat(web): implementar listado y drawer H62 de Eventos ATP
CP-H62-WEB-13	Validación en vivo de seguridad y contratos GET /api/eventos-atp y GET /api/eventos-atp/{id}/resumen (401, 403, 400, 404, 200) (CA-1, CA-4, CA-6, CA-7)	Integración API	cURL / Backend	Crítica	API activa en http://localhost:3001 durante ciclo inicial	Peticiones sin token, callcenter@valdivia.cl, admin@valdivia.cl, fechas invertidas, UUID inexistente e ID no UUID	401 sin token; 403 Call Center; 200 Administrador en listado y resumen; 400 en fechaDesde > fechaHasta e ID no UUID; 404 en UUID inexistente (Nota: encargado@valdivia.cl devolvió 403 el 05/12 por migración pendiente en BD local)	Verificado en vivo el 05/12 vía cURL (401, 403, 200 listado con total: 5, 200 resumen con contadores, 400, 404) y cubierto en eventosAtpService.test.ts en Re-Test (servidor :3001 fuera de línea el 08/12)	APROBADO	05/12/2026 21:24	-	feat(web): implementar listado y drawer H62 de Eventos ATP
CP-H62-WEB-14	Verificación de fuentes locales (next/font/local), ESLint, compilación Next.js, TypeScript y suite completa Vitest	Calidad / Build	Sistema	Alta	Rama feature/h62-listado-eventos-atp con fixes integrados	grep -rn "next/font/google" src, npm run lint, npm run build, npx tsc --noEmit, npm test -- --run	Sin next/font/google, 0 errores ESLint, compilación Webpack exitosa, 0 errores tsc y 100% de tests en verde	OK: sin Google Fonts, ESLint 0 errores (5 warnings en archivos ajenos a HU-62), build 51/51 páginas estáticas OK, tsc OK, Vitest 182/182 archivos (1424/1424 pass; 75/75 en HU-62)	APROBADO	05/12/2026 21:24	08/12/2026 00:09	fix(web): corregir observaciones QA de H62
```

---

## 5. Guía de Ejecución y Replicabilidad Paso a Paso

### 5.1 Verificación de Sincronización con `origin/develop` y Contratos OpenAPI (`BUG-H62-WEB-01`)

```bash
MB=$(git merge-base origin/develop HEAD)
git log --oneline "$MB..origin/develop"
git show origin/develop:src/types/api-generated.d.ts > /tmp/dev_api.d.ts
node -e "
const fs = require('fs');
const dev = fs.readFileSync('/tmp/dev_api.d.ts', 'utf8');
const head = fs.readFileSync('src/types/api-generated.d.ts', 'utf8');
const devPaths = [...dev.matchAll(/^    \"(\/api\/[^\"]+)\":/gm)].map(m => m[1]);
const headPaths = [...head.matchAll(/^    \"(\/api\/[^\"]+)\":/gm)].map(m => m[1]);
console.log('In origin/develop but NOT in HEAD:', devPaths.filter(p => !headPaths.includes(p)));
console.log('In HEAD but NOT in origin/develop:', headPaths.filter(p => !devPaths.includes(p)));
"
rm -f /tmp/dev_api.d.ts
```

**Evidencia real obtenida en Re-Test:**
```text
In origin/develop but NOT in HEAD: []
In HEAD but NOT in origin/develop: [ '/api/eventos-atp/{id}/resumen' ]
```

### 5.2 Pruebas Automatizadas del Módulo HU-62 y Suite Global (Vitest)

**Ejecución completa de los 9 archivos de prueba asociados a HU-62 (Re-Test):**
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

**Evidencia real obtenida en Re-Test:**
```text
 ✓ src/services/__tests__/eventosAtpService.test.ts (21 tests) 18ms
 ✓ src/hooks/__tests__/useEventosAtpListado.test.ts (3 tests) 106ms
 ✓ src/hooks/__tests__/usePuedeLeerEventoAtp.test.tsx (7 tests) 34ms
 ✓ src/components/admin/eventos-atp/__tests__/EventosAtpTabla.test.tsx (4 tests) 323ms
 ✓ src/components/admin/eventos-atp/__tests__/EventoAtpResumenDrawer.test.tsx (6 tests) 470ms
 ✓ src/app/(admin)/admin/eventos-atp/[id]/__tests__/page.test.tsx (10 tests) 383ms
 ✓ src/components/mando/__tests__/KanbanHeader.test.tsx (10 tests) 477ms
 ✓ src/components/admin/eventos-atp/__tests__/EventosAtpFiltros.test.tsx (4 tests) 680ms
 ✓ src/app/(admin)/admin/eventos-atp/__tests__/EventosAtpPage.test.tsx (10 tests) 863ms

 Test Files  9 passed (9)
      Tests  75 passed (75)
   Duration  2.71s
```

**Ejecuciones filtradas por caso (`npm test -- -t "..."`):**
```bash
npm test -- 'src/app/(admin)/admin/eventos-atp/__tests__/EventosAtpPage.test.tsx' -t "EmptyState falso|ruta existente"
```

**Evidencia real obtenida en Re-Test:**
```text
 ✓ src/app/(admin)/admin/eventos-atp/__tests__/EventosAtpPage.test.tsx (10 tests | 8 skipped) 441ms
   ✓ Página de Eventos ATP (H62) > muestra solo el error con Reintentar y no un EmptyState falso ante 500  389ms
   ✓ Página de Eventos ATP (H62) > usa la ruta existente del panel de gestión en el acceso denegado 49ms

 Test Files  1 passed (1)
      Tests  2 passed | 8 skipped (10)
   Duration  2.77s
```

```bash
npm test -- src/components/admin/eventos-atp/__tests__/EventoAtpResumenDrawer.test.tsx -t "evento anterior"
```

**Evidencia real obtenida en Re-Test:**
```text
 ✓ src/components/admin/eventos-atp/__tests__/EventoAtpResumenDrawer.test.tsx (6 tests | 5 skipped) 112ms
   ✓ EventoAtpResumenDrawer (H62) > no muestra contadores del evento anterior al abrir un evento distinto 110ms

 Test Files  1 passed (1)
      Tests  1 passed | 5 skipped (6)
   Duration  1.31s
```

**Ejecución de la suite completa del repositorio `sgrai-web` (Re-Test):**
```bash
npm test -- --run
```

**Evidencia real obtenida en Re-Test:**
```text
 Test Files  182 passed (182)
      Tests  1424 passed (1424)
   Duration  33.95s
```

### 5.3 Análisis Estático, Chequeo de Tipos, Fuentes y Compilación Next.js (Re-Test)

```bash
grep -rn "next/font/google" src || echo "OK: sin Google Fonts"
grep -n "style={{" src/app/\(admin\)/admin/eventos-atp/page.tsx src/app/\(admin\)/admin/eventos-atp/\[id\]/page.tsx src/components/admin/eventos-atp/EventosAtp*.tsx src/components/admin/eventos-atp/EventoAtpResumenDrawer.tsx src/components/admin/eventos-atp/EventoAtpNivelBadge.tsx || echo "OK: sin estilos inline"
grep -rn "<h[1-6]" src/components/admin/eventos-atp/ src/app/\(admin\)/admin/eventos-atp/ || echo "OK: sin encabezados nativos"
npm run lint
npm run build
npx tsc --noEmit
```

**Evidencia real obtenida en Re-Test:**
```text
OK: sin Google Fonts
OK: sin estilos inline
OK: sin encabezados nativos

# npm run lint:
/home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/components/mando/drawer/IncidenteMisionesSection.tsx
   17:3  warning  'Hourglass' is defined but never used                       @typescript-eslint/no-unused-vars
  131:9  warning  'tieneMisionDespachada' is assigned a value but never used  @typescript-eslint/no-unused-vars

/home/ds2fery/Documentos/Proyecto/sgrai-uach/web/src/hooks/__tests__/useIncidentesKanban.test.ts
   9:8  warning  'IncidenteCreadoPayload' is defined but never used       @typescript-eslint/no-unused-vars
  10:8  warning  'IncidenteActualizadoPayload' is defined but never used  @typescript-eslint/no-unused-vars
  11:8  warning  'MisionRechazadaPayload' is defined but never used       @typescript-eslint/no-unused-vars

✖ 5 problems (0 errors, 5 warnings)

# npm run build:
✓ Compiled successfully in 9.5s
✓ Finished TypeScript in 11.7s
✓ Generating static pages using 15 workers (51/51) in 1297ms
├ ○ /admin/eventos-atp
├ ƒ /admin/eventos-atp/[id]
├ ○ /admin/eventos-atp/nuevo
├ ○ /gestion/admin/eventos-atp
├ ƒ /gestion/admin/eventos-atp/[id]
├ ○ /gestion/admin/eventos-atp/nuevo

# npx tsc --noEmit:
Exit code 0
```

### 5.4 Pruebas de Contrato HTTP/JSON con cURL (`GET /api/eventos-atp` y `GET /api/eventos-atp/{id}/resumen`)

> **Nota de ejecución:** Las pruebas HTTP en vivo contra `http://localhost:3001` fueron capturadas durante la auditoría inicial del `05/12/2026`. Durante el Re-Test del `08/12/2026`, la instancia local de `sgrai-api` estuvo fuera de línea, validándose la paridad del contrato mediante `src/types/api-generated.d.ts` y `src/services/__tests__/eventosAtpService.test.ts` (`21/21` pass).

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

#### Escenario G: Verificación de rol Encargado en entorno local (auditoría inicial)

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
*(En la instancia local del 05/12 aún no se había ejecutado la migración de permiso `eventos_atp:leer`; en el código fuente actualizado de `sgrai-api`, la migración fue renumerada a `089_evento_atp_lectura.ts` asignando `eventos_atp:leer` a `ADMIN`, `ENCARGADO` y `SUPERVISOR`).*

---

## 6. Matriz de Trazabilidad de Criterios de Aceptación

| Criterio de Aceptación (CA) | Descripción | Casos y Defectos Asociados | Estado QA |
|---|---|---|:---:|
| **CA-1** | El sistema debe proveer una tabla de listado en `/gestion/admin/eventos-atp` bajo el estándar de contratos H34 (`page`, `limit`, `total`, `totalPages`). | `CP-H62-WEB-01`, `CP-H62-WEB-07`, `CP-H62-WEB-08`, `CP-H62-WEB-13`, `BUG-H62-WEB-01`, `BUG-H62-WEB-03` | **CUMPLIDO** |
| **CA-2** | La tabla debe mostrar: Código, Nombre del evento, Tipo de amenaza, Nivel de alerta (con badge temático institucional), Fechas de inicio/término, Estado (`ACTIVO` o `FINALIZADO`) y Delegaciones afectadas. | `CP-H62-WEB-04`, `BUG-H62-WEB-06`, `BUG-H62-WEB-07` | **CUMPLIDO** |
| **CA-3** | Debe incluir filtros por estado del evento (`ACTIVO`, `FINALIZADO` o `TODOS`), tipo de amenaza, rango de fechas y buscador textual por código o nombre. | `CP-H62-WEB-06`, `CP-H62-WEB-07`, `BUG-H62-WEB-04` | **CUMPLIDO** |
| **CA-4** | Al hacer clic sobre una fila, se debe desplegar un drawer lateral o panel de resumen detallando la información del evento y contadores de entidades agrupadas: número de incidentes vinculados, eventos de prevención, recuperaciones y asistencias sociales. | `CP-H62-WEB-09`, `CP-H62-WEB-10`, `CP-H62-WEB-13`, `BUG-H62-WEB-05`, `BUG-H62-WEB-06`, `BUG-H62-WEB-07` | **CUMPLIDO** |
| **CA-5** | Si no existen eventos coincidentes con los filtros aplicados, la tabla debe desplegar el componente institucional `EmptyState`. | `CP-H62-WEB-11`, `BUG-H62-WEB-03`, `BUG-H62-WEB-04` | **CUMPLIDO** |
| **CA-6** | El endpoint `GET /api/eventos-atp` debe responder `200 OK` con `data: []` y `total: 0` cuando no haya registros (nunca `404`). | `CP-H62-WEB-12`, `CP-H62-WEB-13` | **CUMPLIDO** |
| **CA-7** | El acceso debe estar restringido a usuarios con el permiso RBAC `eventos_atp:leer` o rol Administrador. | `CP-H62-WEB-01`, `CP-H62-WEB-02`, `CP-H62-WEB-03`, `CP-H62-WEB-05`, `CP-H62-WEB-13`, `BUG-H62-WEB-02`, `BUG-H62-WEB-06` | **CUMPLIDO** |
