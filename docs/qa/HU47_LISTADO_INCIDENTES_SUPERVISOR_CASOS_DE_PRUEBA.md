# Informe y Matriz de Casos de Prueba (QA): HU-47 — Listado Comunal de Incidentes para Supervisor (Solo Lectura)

> **Documento Oficial de Aseguramiento de Calidad (QA) — Frontend Web**  
> **Proyecto:** Sistema de Gestión de Recursos para Atención de Incidentes (SGRAI) — Dirección de Gestión de Riesgos de Desastres, Municipalidad de Valdivia.  
> **Módulo:** Monitoreo Estratégico / Supervisión de Incidentes Comunales (`sgrai-web` — `/gestion/supervisor/incidentes`).  
> **Historia de Usuario:** HU-47 (Issue #63) — *"Como Supervisor Quiero consultar el listado completo de incidentes comunales en una vista de solo lectura Para obtener información fidedigna sobre el estado y avance de las emergencias comunales sin riesgo de realizar alteraciones operativas accidentales."*  
> **Desarrollador Asignado:** DsAlenRupailaf  
> **Equipo Auditor:** Aseguramiento de Calidad (QA) — Proyecto SGRAI  
> **Servicio Web Auditado:** `sgrai-web` (Next.js 16.3.4 App Router + React 19.2.8 + TypeScript 5 + Vitest v3.2.7 + Testing Library + CSS Modules / Tokens Institucionales).  
> **Rama Git Evaluada:** `feature/H47-listado-incidentes-supervisor`  
> **Commits Evaluados (Ciclo Inicial + Re-Test):**  
> * `feat(api): regenerar tipos OpenAPI y soportar vista supervision en incidentesService`  
> * `feat(supervisor): implementar vista de listado comunal de incidentes en solo lectura (H47)`  
> * `feat(supervisor): agregar drawer lateral informativo de solo lectura para incidentes (H47)`  
> * `test(supervisor): agregar pruebas unitarias e integración para vista H47 y solo lectura`  
> * `docs(manuals): documentar vista de listado de incidentes para supervisor (H47)`  
> * `fix(supervisor): evitar setState síncrono en efectos de carga (react-hooks/set-state-in-effect)`  
> * `fix(seguridad): agregar incidentes:leer en sesion simulada y prevenir XSS en IncidenteMiniMapa`  
> * `fix(supervisor): resolver BUG-H47-WEB-03, 04 y 05 en vista, hook y drawer de incidentes`  
>  
> **Fecha de Ejecución Inicial QA:** 06/12/2026 22:55.  
> **Fecha de Re-Test Final:** 06/12/2026 23:00.  
> **Estado de Certificación:** **APROBADO EN RE-TEST (`APPROVED`) — 5 DEFECTOS CORREGIDOS, 0 DEFECTOS ABIERTOS**.

---

## 1. Resumen Ejecutivo de Pruebas (Re-Test Final)

| Métrica | Ciclo Inicial (06/12 22:55) | Re-Test Final (06/12 23:00) | Observaciones Técnicas |
|---|:---:|:---:|---|
| **Total de Casos de Prueba Evaluados** | **20** | **20** | 5 Defectos (`BUG-H47-WEB-01` a `BUG-H47-WEB-05`) + 15 Casos Funcionales, RBAC, Solo Lectura, UI, Contrato H34 y CI |
| **Casos Aprobados / Corregidos** | **15** | **20** | **15 `APROBADO` + 5 `CORREGIDO`** (`BUG-H47-WEB-01` a `BUG-H47-WEB-05` cerrados con pruebas de regresión en Vitest) |
| **Defectos Abiertos (`ABIERTO`)** | **5** | **0** | **0 Críticos, 0 Altos, 0 Medios** |
| **Casos Bloqueados (`BLOQUEADO`)** | **0** | **0** | Análisis estático, compilación y suites Vitest ejecutados sin bloqueos |
| **Tasa de Aprobación Global (% Pass)** | **75.0%** | **100.0%** | **Apto para merge a `develop`** cumpliendo los 7 Criterios de Aceptación, estándar H34 y guía visual `GEMINI.md` |
| **Análisis Estático (`npm run lint`)** | **0 errores** | **0 errores** | ESLint limpio en todos los archivos de HU-47; verificación de fuentes locales confirmada (`OK: sin Google Fonts`) |
| **Chequeo de Tipos (`npx tsc --noEmit`)** | **0 errores** | **0 errores** | Tipado estricto validado contra `src/types/api-generated.d.ts` regenerado desde OpenAPI |
| **Build de Producción (`npm run build`)** | **52 rutas** | **52 rutas** | `next build --webpack` genera `52/52` rutas estáticas/dinámicas incluyendo `/gestion/supervisor/incidentes` |
| **Suites Específicas HU-47 (Vitest)** | **32/32 pass** | **50/50 pass** | **7/7 archivos pass en `4.21s`** (`IncidentesSupervisorView` 10, `timeUtils` 13, `incidentesService` 10, `AppSidebar` 6, `GestionComponents` 6, `SimulatedSessionContext` 4, `IncidenteMiniMapa` 1) |
| **Suite Global del Proyecto (Vitest)** | **1392/1392 pass** | **1397/1397 pass** | **178/178 archivos ejecutados en `33.85s`** sin regresiones |
| **Validación Contrato OpenAPI (`sgrai-api`)** | **Verificado** | **Validación contractual** | `GET /openapi.json` en `:3001` respondió `200 OK` al regenerar tipos (`vista=supervision`, `fechaDesde`, `fechaHasta`); durante el Re-Test nocturno el servidor `:3001` estuvo fuera de línea, validándose contratos y mapeos vía Vitest |

---

## 2. Registro Técnico de Defectos Detectados

| ID Defecto | Descripción Técnica del Defecto | Severidad | Módulo / Archivo Afectado | Fecha Detección | Estado | Solución / Commit | Fecha Re-Test | Dictamen QA |
|---|---|:---:|---|:---:|:---:|---|:---:|:---:|
| `BUG-H47-WEB-01` | **Omisión de `incidentes:leer` en permisos fallback de sesión simulada para `Supervisor Estratégico` y `Administrador`:** `obtenerPermisosFallback` en `SimulatedSessionContext.tsx` no incluía `'incidentes:leer'`, causando que en modo de sesión simulada o antes de hidratar el perfil desde red, el perfil `Supervisor Estratégico` recibiera erróneamente `<AccesoDenegadoState />` al abrir `/gestion/supervisor/incidentes`. | Alta | `src/context/SimulatedSessionContext.tsx` | 06/12/2026 22:55 | `CORREGIDO` | fix(seguridad): agregar incidentes:leer en sesion simulada y prevenir XSS en IncidenteMiniMapa | 06/12/2026 23:00 | **APROBADO EN RE-TEST:** Se incorporó `'incidentes:leer'` en fallback para `Supervisor Estratégico` y `Administrador` manteniendo ausente `'incidentes:kanban'` para Supervisor; cubierto por prueba de regresión en `SimulatedSessionContext.test.tsx`. |
| `BUG-H47-WEB-02` | **Riesgo de XSS DOM en popup de `IncidenteMiniMapa` y ausencia de bloqueo explícito `draggable: false`:** `marker.bindPopup(\`<strong>${codigo}</strong><br/>${direccion}\`)` interpolaba texto de dirección ciudadana como HTML crudo sin saneamiento y no fijaba explícitamente `draggable: false` en `L.marker`. | Alta | `src/components/mando/drawer/IncidenteMiniMapa.tsx` | 06/12/2026 22:55 | `CORREGIDO` | fix(seguridad): agregar incidentes:leer en sesion simulada y prevenir XSS en IncidenteMiniMapa | 06/12/2026 23:00 | **APROBADO EN RE-TEST:** Popup construido mediante nodos DOM con `textContent` (eliminando interpretación HTML) y marcador bloqueado explícitamente con `{ icon, draggable: false }`; validado con payload XSS en `IncidenteMiniMapa.test.tsx`. |
| `BUG-H47-WEB-03` | **Despliegue simultáneo de error HTTP no-403 con falso `EmptyState` y sin botón Reintentar:** Ante error `500`/`400` o falla de red en `GET /api/incidentes?vista=supervision`, `IncidentesSupervisorView` mostraba `<InlineNotice variant="error">` junto a `<IncidentesSupervisorTabla incidentes={[]} />`, desplegando erróneamente el mensaje vacío *"No existen incidentes registrados en este período"* sin acción directa de reintento. | Alta | `src/components/supervisor/incidentes/IncidentesSupervisorView.tsx`, `src/components/supervisor/incidentes/IncidentesSupervisor.module.css` | 06/12/2026 22:55 | `CORREGIDO` | fix(supervisor): resolver BUG-H47-WEB-03, 04 y 05 en vista, hook y drawer de incidentes | 06/12/2026 23:00 | **APROBADO EN RE-TEST:** Separado bloque dedicado `errorStateBox` con botón `Reintentar` que reemplaza la tabla/EmptyState durante error HTTP; verificado con recuperación exitosa en `IncidentesSupervisorView.test.tsx`. |
| `BUG-H47-WEB-04` | **Falta de validación UUID/límite en `URLSearchParams`, ausencia de listener `popstate` y manejo de rechazo en `useIncidentesSupervisor`:** Parámetros manipulados como `?delegacionId=invalido&limit=15` se enviaban sin sanear produciendo `400 Bad Request` y desincronizando el selector de `Pagination`; la navegación Atrás/Adelante no rehidrataba filtros y un rechazo no capturado podía congelar `cargando=true`. | Media | `src/hooks/useIncidentesSupervisor.ts` | 06/12/2026 22:55 | `CORREGIDO` | fix(supervisor): resolver BUG-H47-WEB-03, 04 y 05 en vista, hook y drawer de incidentes | 06/12/2026 23:00 | **APROBADO EN RE-TEST:** Validación `UUID_REGEX` sobre `delegacionId`, restricción de `limit` a `OPCIONES_LIMITE_SUPERVISOR` (`10, 20, 50, 100`), sincronización en `popstate` y bloque `.catch()` defensivo; verificado en `IncidentesSupervisorView.test.tsx`. |
| `BUG-H47-WEB-05` | **Estilos inline en `SupervisorIncidenteDrawer`, chips de cabecera en tamaño `sm` (en lugar de `md`), falta de `.catch()` en carga de detalle y sobreescritura semántica `role="button"` en `<tr>`:** Incumplimiento menor del estándar de CSS Modules y jerarquía `<Chip size="md" />` de cabeceras definida en `GEMINI.md § 3`, además de degradación semántica ARIA de filas en tabla. | Media | `src/components/supervisor/incidentes/SupervisorIncidenteDrawer.tsx`, `src/components/supervisor/incidentes/IncidentesSupervisorTabla.tsx`, `src/components/supervisor/incidentes/IncidentesSupervisor.module.css` | 06/12/2026 22:55 | `CORREGIDO` | fix(supervisor): resolver BUG-H47-WEB-03, 04 y 05 en vista, hook y drawer de incidentes | 06/12/2026 23:00 | **APROBADO EN RE-TEST:** Migrados todos los estilos inline a `IncidentesSupervisor.module.css`, estandarizados chips de cabecera del drawer a `size="md"`, agregado `.catch()` con reintento en detalle y restaurado rol nativo `row` en `<tr>` manteniendo accesibilidad por teclado (`tabIndex={0}`, `Enter`/`Espacio`). |

---

## 3. Matriz Consolidada de Casos de Prueba (13 Columnas)

| ID Caso | Título del Caso de Prueba | Tipo de Prueba | Nivel | Prioridad | Precondición | Datos de Prueba (Payload / Headers / Query) | Resultado Esperado | Resultado Obtenido | Estado | Fecha / Hora Ejecución | Fecha / Hora Re-Test | Solución / Commit |
|---|---|---|---|---|---|---|---|---|:---:|:---:|:---:|---|
| `BUG-H47-WEB-01` | Inclusión del permiso `incidentes:leer` (y exclusión de `incidentes:kanban`) para Supervisor Estratégico en fallback de sesión simulada | Seguridad / RBAC | Contexto / Auth | Alta | `SimulatedSessionProvider` activo con falla de red en `obtenerUsuarioActivo` | Selección de perfil `Supervisor Estratégico` (`00000000-0000-4000-8000-000000000010`) | `hasPermission('incidentes:leer') === true` y `hasPermission('incidentes:kanban') === false` | Verificado en `SimulatedSessionContext.test.tsx` (`4/4` pass): Supervisor obtiene `incidentes:leer` sin privilegios de Kanban | **CORREGIDO** | 06/12/2026 22:55 | 06/12/2026 23:00 | fix(seguridad): agregar incidentes:leer en sesion simulada y prevenir XSS en IncidenteMiniMapa |
| `BUG-H47-WEB-02` | Prevención de XSS DOM en popup de `IncidenteMiniMapa` y bloqueo explícito `draggable: false` | Seguridad / GIS | Componente / Mapa | Alta | `IncidenteMiniMapa` montado dentro del drawer lateral de solo lectura | `direccion: '<img src=x onerror="window.__xss=1">Av. Picarte 100'`, `codigo: 'INC-2026-0999'`, `lat: -39.8142`, `lng: -73.2459` | `L.marker` invocado con `draggable: false` y popup DOM creado vía `textContent` sin renderizar etiqueta `<img>` | Verificado en `IncidenteMiniMapa.test.tsx` (`1/1` pass): `draggable: false` y `popupNode.querySelector('img') === null` | **CORREGIDO** | 06/12/2026 22:55 | 06/12/2026 23:00 | fix(seguridad): agregar incidentes:leer en sesion simulada y prevenir XSS en IncidenteMiniMapa |
| `BUG-H47-WEB-03` | Estado de error HTTP no-403 con botón Reintentar evitando despliegue simultáneo de `EmptyState` falso | Resiliencia / UX | Vista / Integración | Alta | `IncidentesSupervisorView` montada con sesión Supervisor autorizada | Respuesta `500` en `incidentesService.listar` (`mensaje: 'Fallo temporal de base de datos'`) y clic posterior en `Reintentar` | Muestra bloque `error-listado-supervisor` con botón `Reintentar`, oculta `EmptyState` y recupera el listado al reintentar | Verificado en `IncidentesSupervisorView.test.tsx`: alerta de error aislada sin `EmptyState` falso y recuperación exitosa tras clic en Reintentar | **CORREGIDO** | 06/12/2026 22:55 | 06/12/2026 23:00 | fix(supervisor): resolver BUG-H47-WEB-03, 04 y 05 en vista, hook y drawer de incidentes |
| `BUG-H47-WEB-04` | Saneamiento de `delegacionId` no UUID y `limit` fuera de catálogo en URL, más soporte de navegación `popstate` | Contrato H34 / Robustez | Hook / URL | Media | Usuario navega a URL manipulada y usa navegación del historial | URL inicial `?delegacionId=invalido&limit=15&page=1` seguida de `popstate` con `?estado=VERIFICANDO&limit=50` | Descarta `delegacionId` inválido, normaliza `limit` a `20` y rehidrata filtros ante evento `popstate` sin bloquear carga | Verificado en `IncidentesSupervisorView.test.tsx`: primera llamada envía `delegacionId: undefined, limit: 20`; tras `popstate` consulta `estado: 'VERIFICANDO', limit: 50` | **CORREGIDO** | 06/12/2026 22:55 | 06/12/2026 23:00 | fix(supervisor): resolver BUG-H47-WEB-03, 04 y 05 en vista, hook y drawer de incidentes |
| `BUG-H47-WEB-05` | Migración de estilos inline a CSS Modules, chips `size="md"` en cabecera de drawer, `.catch()` defensivo y semántica `<tr>` | Estándar UI / Accesibilidad | Componente / Drawer / Tabla | Media | Tabla y drawer de solo lectura montados; rechazo inesperado en `obtenerDetalle` | Inspección de `SupervisorIncidenteDrawer.tsx`, `IncidentesSupervisorTabla.tsx` y rechazo `new Error('Network down')` | Cero estilos `style={{}}` inline en drawer, chips de cabecera `size="md"`, `<tr>` sin `role="button"` y manejo de rechazo con Reintentar | Verificado en `IncidentesSupervisorView.test.tsx` y revisión de código: `fila.getAttribute('role') === null`, alerta `drawer-error` con reintento exitoso y CSS Modules aplicados | **CORREGIDO** | 06/12/2026 22:55 | 06/12/2026 23:00 | fix(supervisor): resolver BUG-H47-WEB-03, 04 y 05 en vista, hook y drawer de incidentes |
| `CP-H47-WEB-01` | Carga de vista `/gestion/supervisor/incidentes` consumiendo `GET /api/incidentes?vista=supervision` bajo contrato H34 (CA-1) | Funcional / Contrato | Vista / Servicio | Crítica | Sesión Supervisor activa con permiso `incidentes:leer` | Ruta `/gestion/supervisor/incidentes`, respuesta `200 OK` con `meta: { total: 42, page: 1, limit: 20, totalPages: 3, hasNext: true, hasPrev: false }` | Invoca `incidentesService.listar` con `vista: 'supervision'`, `page: 1`, `limit: 20` y renderiza paginación H34 (`Pág. 1 de 3`, `42 incidentes`) | Verificado en `IncidentesSupervisorView.test.tsx` (`10/10` pass) y `incidentesService.test.ts` (`10/10` pass) | **APROBADO** | 06/12/2026 22:55 | 06/12/2026 23:00 | feat(supervisor): implementar vista de listado comunal de incidentes en solo lectura (H47) |
| `CP-H47-WEB-02` | Visualización de las 7 columnas requeridas y chips semánticos en tabla comunal (CA-2) | Funcional / UI | Componente / Tabla | Crítica | Listado con incidentes en estados `EN_ATENCION`, `RESUELTO` y `NO_ABORDABLE` | Registros `INC-2026-0101`, `INC-2026-0102`, `INC-2026-0103` con `prioridad`, `delegacionNombre`, `estado` y `creadoEn` | Renderiza exactamente las 7 columnas: Código/Folio, Tipología, Prioridad, Delegación territorial, Estado canónico, Fecha y hora de creación y Tiempo transcurrido | Verificado en `IncidentesSupervisorView.test.tsx`: 7 cabeceras exactas, `<Chip />` canónicos y subtítulo `Seg.` de seguimiento | **APROBADO** | 06/12/2026 22:55 | 06/12/2026 23:00 | feat(supervisor): implementar vista de listado comunal de incidentes en solo lectura (H47) |
| `CP-H47-WEB-03` | Cálculo exacto de tiempo transcurrido en incidentes activos vs cerrados (`fechaCierre` y respaldo `actualizadoEn`) y zona horaria `America/Santiago` (CA-2) | Unitaria / Regla de Negocio | Utilidad / Tabla | Alta | Timestamp fijo `2026-11-10T18:00:00.000Z` | Activo `EN_ATENCION` (`15:30Z`), cerrado `RESUELTO` (`fechaCierre: +1h 45m`), cerrado histórico `NO_ABORDABLE` (`fechaCierre: null`, `actualizadoEn: +50m`) | Muestra `2 h 30 min` (*En curso*), `1 h 45 min` (*Al cierre*) y `50 min` (*Al cierre*) respectivamente; fechas en `es-CL` (`America/Santiago`) | Verificado en `timeUtils.test.ts` (`13/13` pass) e `IncidentesSupervisorView.test.tsx` | **APROBADO** | 06/12/2026 22:55 | 06/12/2026 23:00 | feat(api): regenerar tipos OpenAPI y soportar vista supervision en incidentesService |
| `CP-H47-WEB-04` | Garantía estricta de modo solo lectura: ausencia total de Kanban, drag-and-drop y acciones operativas en tabla y drawer (CA-3) | Seguridad / Regla de Negocio | Vista / Drawer | Crítica | Vista cargada con drawer lateral abierto sobre incidente `INC-2026-0102` | Inspección completa del DOM de tabla y drawer para `[draggable="true"]` y 13 patrones de acciones mutadoras/tácticas | `0` elementos `draggable="true"`, sin tablero Kanban y sin botones/enlaces de crear, editar, eliminar, reclasificar, cambiar prioridad, despachar o derivar | Verificado en prueba dedicada de solo lectura en `IncidentesSupervisorView.test.tsx` | **APROBADO** | 06/12/2026 22:55 | 06/12/2026 23:00 | test(supervisor): agregar pruebas unitarias e integración para vista H47 y solo lectura |
| `CP-H47-WEB-05` | Apertura del drawer lateral por clic y teclado (`Enter`/`Espacio`) y cierre accesible (`Escape`, botón y backdrop) (CA-4) | Funcional / Accesibilidad | Componente / Drawer | Alta | Tabla poblada con `INC-2026-0102` | Clic en fila, tecla `Escape` sobre `window` y tecla `Enter` sobre la fila enfocada | Abre `supervisor-incidente-drawer` invocando `GET /api/incidentes/{id}`, cierra con `Escape` y reabre con `Enter` | Verificado en `IncidentesSupervisorView.test.tsx` | **APROBADO** | 06/12/2026 22:55 | 06/12/2026 23:00 | feat(supervisor): agregar drawer lateral informativo de solo lectura para incidentes (H47) |
| `CP-H47-WEB-06` | Despliegue en drawer de mapa de solo lectura, bitácora cronológica de hitos, resumen técnico en `RESUELTO` e informante enmascarado (CA-4) | Funcional / Privacidad PII | Componente / Drawer | Crítica | `GET /api/incidentes/{id}` responde `200 OK` para incidente `RESUELTO` con 2 hitos desordenados y PII enmascarado | `ultimoReporte`, `horasHombreRegistradas: 4.5`, `materialesConsumidos`, `bitacoraHitos` (`11:45` y `10:10`), `informante.rut: '12.***.***-K'`, `telefono: '+56 9 **** 3344'` | Renderiza mapa con coordenadas exactas (`readonly`), ordena bitácora cronológicamente (`10:10` → `11:45`), exhibe reporte técnico/materiales y muestra PII enmascarado | Verificado en `IncidentesSupervisorView.test.tsx` (`drawer-reporte-tecnico-section`, `incidente-bitacora-item-*`, `drawer-informante-section`) | **APROBADO** | 06/12/2026 22:55 | 06/12/2026 23:00 | feat(supervisor): agregar drawer lateral informativo de solo lectura para incidentes (H47) |
| `CP-H47-WEB-07` | Sincronización bidireccional de filtros (delegación, estado, prioridad, tipología, búsqueda, fechas) y paginación en URL con reseteo a `page=1` (CA-5) | Funcional / Contrato H34 | Hook / Filtros | Crítica | URL inicial `?page=2&estado=RESUELTO&prioridad=ALTA&delegacionId=<uuid>` | Cambio de `fechaDesde: 2026-10-01`, `fechaHasta: 2026-10-31`, avance a `page=2` y clic en `Limpiar filtros` | Hidrata filtros desde URL, resetea `page=1` al cambiar filtros, actualiza `window.location.search` y limpia todos los criterios mostrando aviso de ventana de 30 días | Verificado en `IncidentesSupervisorView.test.tsx` | **APROBADO** | 06/12/2026 22:55 | 06/12/2026 23:00 | feat(supervisor): implementar vista de listado comunal de incidentes en solo lectura (H47) |
| `CP-H47-WEB-08` | Validación en UI de rango de fechas (`fechaDesde <= fechaHasta` y máximo 366 días) evitando llamadas inválidas al backend (CA-5) | Validación / UX | Utilidad / Filtros | Alta | Filtros activos con `fechaHasta: 2026-10-31` | Ingreso de `fechaDesde: 2026-12-01` y evaluación unitaria de `2025-01-01` a `2026-01-03` (367 días) | Despliega alerta inline `aviso-error-rango-fechas` sin disparar llamada adicional a `incidentesService.listar` | Verificado en `timeUtils.test.ts` y `IncidentesSupervisorView.test.tsx` | **APROBADO** | 06/12/2026 22:55 | 06/12/2026 23:00 | feat(supervisor): implementar vista de listado comunal de incidentes en solo lectura (H47) |
| `CP-H47-WEB-09` | Despliegue del componente institucional `EmptyState` cuando la consulta no retorna incidentes (CA-6) | Funcional / UX | Componente / Tabla | Alta | Respuesta `200 OK` con `incidentes: []` y `meta.total: 0` | Carga inicial sin resultados y variante con filtros activos | Renderiza `<EmptyState />` sin tabla vacía, ofreciendo botón `Limpiar filtros` si hay filtros aplicados y sin botones de creación | Verificado en `IncidentesSupervisorView.test.tsx` | **APROBADO** | 06/12/2026 22:55 | 06/12/2026 23:00 | feat(supervisor): implementar vista de listado comunal de incidentes en solo lectura (H47) |
| `CP-H47-WEB-10` | Control de acceso RBAC en vista por permiso `incidentes:leer` / `incidentes:kanban` y manejo resiliente de `403 Forbidden` (CA-7) | Seguridad / RBAC | Vista / Servicio | Crítica | Usuario `OBSERVADOR` sin `incidentes:leer`, y escenario de backend respondiendo `403` | Sesión con `permisos: ['recursos:leer']` y respuesta simulada `{ exito: false, codigoError: 403 }` | Bloquea consulta en cliente sin permiso y despliega `<AccesoDenegadoState />` tanto por falta de permiso como ante `403` del servidor | Verificado en `IncidentesSupervisorView.test.tsx` | **APROBADO** | 06/12/2026 22:55 | 06/12/2026 23:00 | feat(supervisor): implementar vista de listado comunal de incidentes en solo lectura (H47) |
| `CP-H47-WEB-11` | Registro y visibilidad condicional de `/gestion/supervisor/incidentes` en `AppSidebar` y `GestionModulosGrid` (CA-7) | Seguridad / Navegación | Layout / Menú | Alta | Sesiones `SUPERVISOR` (`incidentes:leer`), `ENCARGADO` (`incidentes:kanban`), `CALL_CENTER` y `ADMIN` | Renderizado de `AppSidebar` y `GestionModulosGrid` por rol | `SUPERVISOR` ve `Estratégico → Incidentes Comunales` (`/gestion/supervisor/incidentes`) sin ver `Centro de Mando`; `CALL_CENTER` no ve el grupo `Estratégico` | Verificado en `AppSidebar.test.tsx` (`6/6` pass) y `GestionComponents.test.tsx` (`6/6` pass) | **APROBADO** | 06/12/2026 22:55 | 06/12/2026 23:00 | test(supervisor): agregar pruebas unitarias e integración para vista H47 y solo lectura |
| `CP-H47-WEB-12` | Comportamiento responsivo de tabla (atributos `data-label` y scroll horizontal) y drawer a ancho completo en móvil (CA-2, CA-4) | Responsividad / UI | Componente / CSS | Media | Tabla y drawer renderizados con `IncidentesSupervisor.module.css` | Inspección de `tabla-incidentes-supervisor-wrapper`, atributos `data-label` en las 7 celdas y media queries `@media (max-width: 768px)` | Cada `<td>` expone `data-label` institucional para apilado móvil y `.drawerPanel` adapta su ancho a `100vw` | Verificado en `IncidentesSupervisorView.test.tsx` y `IncidentesSupervisor.module.css` | **APROBADO** | 06/12/2026 22:55 | 06/12/2026 23:00 | feat(supervisor): implementar vista de listado comunal de incidentes en solo lectura (H47) |
| `CP-H47-WEB-13` | Regeneración y consumo tipado del contrato OpenAPI (`api-generated.d.ts`) en `incidentesService` sin duplicar lógica de negocio (CA-1) | Integración / Contratos | DAL / OpenAPI | Crítica | Spec `GET /openapi.json` en `sgrai-api` y `npm run generate-api-types` | Inspección de `paths['/api/incidentes']['get']['parameters']['query']` y `incidentesService.test.ts` | Contrato incluye `vista`, `fechaDesde`, `fechaHasta` y `obtenerTiposAfectacion()` (`GET /api/incidentes/tipos`) sin casts inseguros | Verificado vía `openapi-typescript` (`200 OK`), `npx tsc --noEmit` (0 errores) e `incidentesService.test.ts` (`10/10` pass) | **APROBADO** | 06/12/2026 22:55 | 06/12/2026 23:00 | feat(api): regenerar tipos OpenAPI y soportar vista supervision en incidentesService |
| `CP-H47-WEB-14` | Entrega del Manual de Usuario del Supervisor en `docs/manuals/H47-listado-incidentes-supervisor.md` conforme a `GEMINI.md § 7` | Documentación | Repositorio | Media | Rama `feature/H47-listado-incidentes-supervisor` | Revisión de `docs/manuals/H47-listado-incidentes-supervisor.md` | Documenta rol destinatario, RBAC, protección PII, pasos numerados, 7 columnas, filtros, drawer, casos de error y relación con `sgrai-api`/`sgrai-pwa` | Verificado en `docs/manuals/H47-listado-incidentes-supervisor.md` (104 líneas) | **APROBADO** | 06/12/2026 22:55 | 06/12/2026 23:00 | docs(manuals): documentar vista de listado de incidentes para supervisor (H47) |
| `CP-H47-WEB-15` | Verificación estática integral (`tsc`, `eslint`, sin `next/font/google`), suite global Vitest y build de producción | Calidad / CI | Sistema | Alta | Rama finalizada tras cierre de `BUG-H47-WEB-01` a `BUG-H47-WEB-05` | `npx tsc --noEmit`, `npm run lint`, `grep -rn "next/font/google" src`, `npm test`, `npm run build` | Código de salida `0` en todos los checks, `0` errores ESLint, sin Google Fonts y 100% tests en verde | `tsc` (0 errores), `eslint` (0 errores), `OK: sin Google Fonts`, Vitest (`178/178` archivos, `1397/1397` tests pass) y `next build` (`52/52` rutas) | **APROBADO** | 06/12/2026 22:55 | 06/12/2026 23:00 | fix(supervisor): resolver BUG-H47-WEB-03, 04 y 05 en vista, hook y drawer de incidentes |

---

## 4. Bloque TSV para Google Sheets

```tsv
ID Caso	Título del Caso de Prueba	Tipo de Prueba	Nivel	Prioridad	Precondición	Datos de Prueba (Payload / Headers / Query)	Resultado Esperado	Resultado Obtenido	Estado	Fecha / Hora Ejecución	Fecha / Hora Re-Test	Solución / Commit
BUG-H47-WEB-01	Inclusión del permiso incidentes:leer (y exclusión de incidentes:kanban) para Supervisor Estratégico en fallback de sesión simulada	Seguridad / RBAC	Contexto / Auth	Alta	SimulatedSessionProvider activo con falla de red en obtenerUsuarioActivo	Selección de perfil Supervisor Estratégico (00000000-0000-4000-8000-000000000010)	hasPermission('incidentes:leer') === true y hasPermission('incidentes:kanban') === false	Verificado en SimulatedSessionContext.test.tsx (4/4 pass): Supervisor obtiene incidentes:leer sin privilegios de Kanban	CORREGIDO	06/12/2026 22:55	06/12/2026 23:00	fix(seguridad): agregar incidentes:leer en sesion simulada y prevenir XSS en IncidenteMiniMapa
BUG-H47-WEB-02	Prevención de XSS DOM en popup de IncidenteMiniMapa y bloqueo explícito draggable: false	Seguridad / GIS	Componente / Mapa	Alta	IncidenteMiniMapa montado dentro del drawer lateral de solo lectura	direccion: '<img src=x onerror="window.__xss=1">Av. Picarte 100', codigo: 'INC-2026-0999', lat: -39.8142, lng: -73.2459	L.marker invocado con draggable: false y popup DOM creado vía textContent sin renderizar etiqueta img	Verificado en IncidenteMiniMapa.test.tsx (1/1 pass): draggable: false y popupNode.querySelector('img') === null	CORREGIDO	06/12/2026 22:55	06/12/2026 23:00	fix(seguridad): agregar incidentes:leer en sesion simulada y prevenir XSS en IncidenteMiniMapa
BUG-H47-WEB-03	Estado de error HTTP no-403 con botón Reintentar evitando despliegue simultáneo de EmptyState falso	Resiliencia / UX	Vista / Integración	Alta	IncidentesSupervisorView montada con sesión Supervisor autorizada	Respuesta 500 en incidentesService.listar (mensaje: 'Fallo temporal de base de datos') y clic posterior en Reintentar	Muestra bloque error-listado-supervisor con botón Reintentar, oculta EmptyState y recupera el listado al reintentar	Verificado en IncidentesSupervisorView.test.tsx: alerta de error aislada sin EmptyState falso y recuperación exitosa tras clic en Reintentar	CORREGIDO	06/12/2026 22:55	06/12/2026 23:00	fix(supervisor): resolver BUG-H47-WEB-03, 04 y 05 en vista, hook y drawer de incidentes
BUG-H47-WEB-04	Saneamiento de delegacionId no UUID y limit fuera de catálogo en URL, más soporte de navegación popstate	Contrato H34 / Robustez	Hook / URL	Media	Usuario navega a URL manipulada y usa navegación del historial	URL inicial ?delegacionId=invalido&limit=15&page=1 seguida de popstate con ?estado=VERIFICANDO&limit=50	Descarta delegacionId inválido, normaliza limit a 20 y rehidrata filtros ante evento popstate sin bloquear carga	Verificado en IncidentesSupervisorView.test.tsx: primera llamada envía delegacionId: undefined, limit: 20; tras popstate consulta estado: 'VERIFICANDO', limit: 50	CORREGIDO	06/12/2026 22:55	06/12/2026 23:00	fix(supervisor): resolver BUG-H47-WEB-03, 04 y 05 en vista, hook y drawer de incidentes
BUG-H47-WEB-05	Migración de estilos inline a CSS Modules, chips size="md" en cabecera de drawer, .catch() defensivo y semántica tr	Estándar UI / Accesibilidad	Componente / Drawer / Tabla	Media	Tabla y drawer de solo lectura montados; rechazo inesperado en obtenerDetalle	Inspección de SupervisorIncidenteDrawer.tsx, IncidentesSupervisorTabla.tsx y rechazo new Error('Network down')	Cero estilos style inline en drawer, chips de cabecera size="md", tr sin role="button" y manejo de rechazo con Reintentar	Verificado en IncidentesSupervisorView.test.tsx y revisión de código: fila.getAttribute('role') === null, alerta drawer-error con reintento exitoso y CSS Modules aplicados	CORREGIDO	06/12/2026 22:55	06/12/2026 23:00	fix(supervisor): resolver BUG-H47-WEB-03, 04 y 05 en vista, hook y drawer de incidentes
CP-H47-WEB-01	Carga de vista /gestion/supervisor/incidentes consumiendo GET /api/incidentes?vista=supervision bajo contrato H34 (CA-1)	Funcional / Contrato	Vista / Servicio	Crítica	Sesión Supervisor activa con permiso incidentes:leer	Ruta /gestion/supervisor/incidentes, respuesta 200 OK con meta: { total: 42, page: 1, limit: 20, totalPages: 3, hasNext: true, hasPrev: false }	Invoca incidentesService.listar con vista: 'supervision', page: 1, limit: 20 y renderiza paginación H34 (Pág. 1 de 3, 42 incidentes)	Verificado en IncidentesSupervisorView.test.tsx (10/10 pass) e incidentesService.test.ts (10/10 pass)	APROBADO	06/12/2026 22:55	06/12/2026 23:00	feat(supervisor): implementar vista de listado comunal de incidentes en solo lectura (H47)
CP-H47-WEB-02	Visualización de las 7 columnas requeridas y chips semánticos en tabla comunal (CA-2)	Funcional / UI	Componente / Tabla	Crítica	Listado con incidentes en estados EN_ATENCION, RESUELTO y NO_ABORDABLE	Registros INC-2026-0101, INC-2026-0102, INC-2026-0103 con prioridad, delegacionNombre, estado y creadoEn	Renderiza exactamente las 7 columnas: Código/Folio, Tipología, Prioridad, Delegación territorial, Estado canónico, Fecha y hora de creación y Tiempo transcurrido	Verificado en IncidentesSupervisorView.test.tsx: 7 cabeceras exactas, Chip canónicos y subtítulo Seg. de seguimiento	APROBADO	06/12/2026 22:55	06/12/2026 23:00	feat(supervisor): implementar vista de listado comunal de incidentes en solo lectura (H47)
CP-H47-WEB-03	Cálculo exacto de tiempo transcurrido en incidentes activos vs cerrados (fechaCierre y respaldo actualizadoEn) y zona horaria America/Santiago (CA-2)	Unitaria / Regla de Negocio	Utilidad / Tabla	Alta	Timestamp fijo 2026-11-10T18:00:00.000Z	Activo EN_ATENCION (15:30Z), cerrado RESUELTO (fechaCierre: +1h 45m), cerrado histórico NO_ABORDABLE (fechaCierre: null, actualizadoEn: +50m)	Muestra 2 h 30 min (En curso), 1 h 45 min (Al cierre) y 50 min (Al cierre) respectivamente; fechas en es-CL (America/Santiago)	Verificado en timeUtils.test.ts (13/13 pass) e IncidentesSupervisorView.test.tsx	APROBADO	06/12/2026 22:55	06/12/2026 23:00	feat(api): regenerar tipos OpenAPI y soportar vista supervision en incidentesService
CP-H47-WEB-04	Garantía estricta de modo solo lectura: ausencia total de Kanban, drag-and-drop y acciones operativas en tabla y drawer (CA-3)	Seguridad / Regla de Negocio	Vista / Drawer	Crítica	Vista cargada con drawer lateral abierto sobre incidente INC-2026-0102	Inspección completa del DOM de tabla y drawer para [draggable="true"] y 13 patrones de acciones mutadoras/tácticas	0 elementos draggable="true", sin tablero Kanban y sin botones/enlaces de crear, editar, eliminar, reclasificar, cambiar prioridad, despachar o derivar	Verificado en prueba dedicada de solo lectura en IncidentesSupervisorView.test.tsx	APROBADO	06/12/2026 22:55	06/12/2026 23:00	test(supervisor): agregar pruebas unitarias e integración para vista H47 y solo lectura
CP-H47-WEB-05	Apertura del drawer lateral por clic y teclado (Enter/Espacio) y cierre accesible (Escape, botón y backdrop) (CA-4)	Funcional / Accesibilidad	Componente / Drawer	Alta	Tabla poblada con INC-2026-0102	Clic en fila, tecla Escape sobre window y tecla Enter sobre la fila enfocada	Abre supervisor-incidente-drawer invocando GET /api/incidentes/{id}, cierra con Escape y reabre con Enter	Verificado en IncidentesSupervisorView.test.tsx	APROBADO	06/12/2026 22:55	06/12/2026 23:00	feat(supervisor): agregar drawer lateral informativo de solo lectura para incidentes (H47)
CP-H47-WEB-06	Despliegue en drawer de mapa de solo lectura, bitácora cronológica de hitos, resumen técnico en RESUELTO e informante enmascarado (CA-4)	Funcional / Privacidad PII	Componente / Drawer	Crítica	GET /api/incidentes/{id} responde 200 OK para incidente RESUELTO con 2 hitos desordenados y PII enmascarado	ultimoReporte, horasHombreRegistradas: 4.5, materialesConsumidos, bitacoraHitos (11:45 y 10:10), informante.rut: '12.***.***-K', telefono: '+56 9 **** 3344'	Renderiza mapa con coordenadas exactas (readonly), ordena bitácora cronológicamente (10:10 -> 11:45), exhibe reporte técnico/materiales y muestra PII enmascarado	Verificado en IncidentesSupervisorView.test.tsx (drawer-reporte-tecnico-section, incidente-bitacora-item-*, drawer-informante-section)	APROBADO	06/12/2026 22:55	06/12/2026 23:00	feat(supervisor): agregar drawer lateral informativo de solo lectura para incidentes (H47)
CP-H47-WEB-07	Sincronización bidireccional de filtros (delegación, estado, prioridad, tipología, búsqueda, fechas) y paginación en URL con reseteo a page=1 (CA-5)	Funcional / Contrato H34	Hook / Filtros	Crítica	URL inicial ?page=2&estado=RESUELTO&prioridad=ALTA&delegacionId=<uuid>	Cambio de fechaDesde: 2026-10-01, fechaHasta: 2026-10-31, avance a page=2 y clic en Limpiar filtros	Hidrata filtros desde URL, resetea page=1 al cambiar filtros, actualiza window.location.search y limpia todos los criterios mostrando aviso de ventana de 30 días	Verificado en IncidentesSupervisorView.test.tsx	APROBADO	06/12/2026 22:55	06/12/2026 23:00	feat(supervisor): implementar vista de listado comunal de incidentes en solo lectura (H47)
CP-H47-WEB-08	Validación en UI de rango de fechas (fechaDesde <= fechaHasta y máximo 366 días) evitando llamadas inválidas al backend (CA-5)	Validación / UX	Utilidad / Filtros	Alta	Filtros activos con fechaHasta: 2026-10-31	Ingreso de fechaDesde: 2026-12-01 y evaluación unitaria de 2025-01-01 a 2026-01-03 (367 días)	Despliega alerta inline aviso-error-rango-fechas sin disparar llamada adicional a incidentesService.listar	Verificado en timeUtils.test.ts e IncidentesSupervisorView.test.tsx	APROBADO	06/12/2026 22:55	06/12/2026 23:00	feat(supervisor): implementar vista de listado comunal de incidentes en solo lectura (H47)
CP-H47-WEB-09	Despliegue del componente institucional EmptyState cuando la consulta no retorna incidentes (CA-6)	Funcional / UX	Componente / Tabla	Alta	Respuesta 200 OK con incidentes: [] y meta.total: 0	Carga inicial sin resultados y variante con filtros activos	Renderiza EmptyState sin tabla vacía, ofreciendo botón Limpiar filtros si hay filtros aplicados y sin botones de creación	Verificado en IncidentesSupervisorView.test.tsx	APROBADO	06/12/2026 22:55	06/12/2026 23:00	feat(supervisor): implementar vista de listado comunal de incidentes en solo lectura (H47)
CP-H47-WEB-10	Control de acceso RBAC en vista por permiso incidentes:leer / incidentes:kanban y manejo resiliente de 403 Forbidden (CA-7)	Seguridad / RBAC	Vista / Servicio	Crítica	Usuario OBSERVADOR sin incidentes:leer, y escenario de backend respondiendo 403	Sesión con permisos: ['recursos:leer'] y respuesta simulada { exito: false, codigoError: 403 }	Bloquea consulta en cliente sin permiso y despliega AccesoDenegadoState tanto por falta de permiso como ante 403 del servidor	Verificado en IncidentesSupervisorView.test.tsx	APROBADO	06/12/2026 22:55	06/12/2026 23:00	feat(supervisor): implementar vista de listado comunal de incidentes en solo lectura (H47)
CP-H47-WEB-11	Registro y visibilidad condicional de /gestion/supervisor/incidentes en AppSidebar y GestionModulosGrid (CA-7)	Seguridad / Navegación	Layout / Menú	Alta	Sesiones SUPERVISOR (incidentes:leer), ENCARGADO (incidentes:kanban), CALL_CENTER y ADMIN	Renderizado de AppSidebar y GestionModulosGrid por rol	SUPERVISOR ve Estratégico -> Incidentes Comunales (/gestion/supervisor/incidentes) sin ver Centro de Mando; CALL_CENTER no ve el grupo Estratégico	Verificado en AppSidebar.test.tsx (6/6 pass) y GestionComponents.test.tsx (6/6 pass)	APROBADO	06/12/2026 22:55	06/12/2026 23:00	test(supervisor): agregar pruebas unitarias e integración para vista H47 y solo lectura
CP-H47-WEB-12	Comportamiento responsivo de tabla (atributos data-label y scroll horizontal) y drawer a ancho completo en móvil (CA-2, CA-4)	Responsividad / UI	Componente / CSS	Media	Tabla y drawer renderizados con IncidentesSupervisor.module.css	Inspección de tabla-incidentes-supervisor-wrapper, atributos data-label en las 7 celdas y media queries max-width: 768px	Cada td expone data-label institucional para apilado móvil y .drawerPanel adapta su ancho a 100vw	Verificado en IncidentesSupervisorView.test.tsx e IncidentesSupervisor.module.css	APROBADO	06/12/2026 22:55	06/12/2026 23:00	feat(supervisor): implementar vista de listado comunal de incidentes en solo lectura (H47)
CP-H47-WEB-13	Regeneración y consumo tipado del contrato OpenAPI (api-generated.d.ts) en incidentesService sin duplicar lógica de negocio (CA-1)	Integración / Contratos	DAL / OpenAPI	Crítica	Spec GET /openapi.json en sgrai-api y npm run generate-api-types	Inspección de paths['/api/incidentes']['get']['parameters']['query'] e incidentesService.test.ts	Contrato incluye vista, fechaDesde, fechaHasta y obtenerTiposAfectacion() (GET /api/incidentes/tipos) sin casts inseguros	Verificado vía openapi-typescript (200 OK), npx tsc --noEmit (0 errores) e incidentesService.test.ts (10/10 pass)	APROBADO	06/12/2026 22:55	06/12/2026 23:00	feat(api): regenerar tipos OpenAPI y soportar vista supervision en incidentesService
CP-H47-WEB-14	Entrega del Manual de Usuario del Supervisor en docs/manuals/H47-listado-incidentes-supervisor.md conforme a GEMINI.md sección 7	Documentación	Repositorio	Media	Rama feature/H47-listado-incidentes-supervisor	Revisión de docs/manuals/H47-listado-incidentes-supervisor.md	Documenta rol destinatario, RBAC, protección PII, pasos numerados, 7 columnas, filtros, drawer, casos de error y relación con sgrai-api/sgrai-pwa	Verificado en docs/manuals/H47-listado-incidentes-supervisor.md (104 líneas)	APROBADO	06/12/2026 22:55	06/12/2026 23:00	docs(manuals): documentar vista de listado de incidentes para supervisor (H47)
CP-H47-WEB-15	Verificación estática integral (tsc, eslint, sin next/font/google), suite global Vitest y build de producción	Calidad / CI	Sistema	Alta	Rama finalizada tras cierre de BUG-H47-WEB-01 a BUG-H47-WEB-05	npx tsc --noEmit, npm run lint, grep -rn "next/font/google" src, npm test, npm run build	Código de salida 0 en todos los checks, 0 errores ESLint, sin Google Fonts y 100% tests en verde	tsc (0 errores), eslint (0 errores), OK: sin Google Fonts, Vitest (178/178 archivos, 1397/1397 tests pass) y next build (52/52 rutas)	APROBADO	06/12/2026 22:55	06/12/2026 23:00	fix(supervisor): resolver BUG-H47-WEB-03, 04 y 05 en vista, hook y drawer de incidentes
```

---

## 5. Guía de Ejecución Paso a Paso (Casos 100% Replicables)

### 5.1. Ejecución de Suites Específicas de HU-47 y Regresión en Vitest

* **Comando ejecutado:**
  ```bash
  npx vitest run \
    src/components/supervisor/incidentes/__tests__/IncidentesSupervisorView.test.tsx \
    src/lib/utils/__tests__/timeUtils.test.ts \
    src/services/__tests__/incidentesService.test.ts \
    src/components/layout/__tests__/AppSidebar.test.tsx \
    src/components/gestion/__tests__/GestionComponents.test.tsx \
    src/context/__tests__/SimulatedSessionContext.test.tsx \
    src/components/mando/__tests__/IncidenteMiniMapa.test.tsx
  ```
* **Salida real obtenida (06/12/2026 23:00):**
  ```text
  ✓ src/lib/utils/__tests__/timeUtils.test.ts (13 tests) 34ms
  ✓ src/services/__tests__/incidentesService.test.ts (10 tests) 16ms
  ✓ src/components/mando/__tests__/IncidenteMiniMapa.test.tsx (1 test) 88ms
  ✓ src/context/__tests__/SimulatedSessionContext.test.tsx (4 tests) 151ms
  ✓ src/components/gestion/__tests__/GestionComponents.test.tsx (6 tests) 324ms
  ✓ src/components/layout/__tests__/AppSidebar.test.tsx (6 tests) 590ms
  ✓ src/components/supervisor/incidentes/__tests__/IncidentesSupervisorView.test.tsx (10 tests) 1660ms

  Test Files  7 passed (7)
       Tests  50 passed (50)
    Duration  4.21s
  ```

* **Ejecución focalizada de pruebas individuales (`npm test -- -t "..."`):**
  ```bash
  npm test -- -t "PRUEBA OBLIGATORIA DE SOLO LECTURA"
  npm test -- -t "BUG-H47-WEB-01"
  npm test -- -t "BUG-H47-WEB-02"
  npm test -- -t "BUG-H47-WEB-03"
  npm test -- -t "BUG-H47-WEB-04"
  npm test -- -t "BUG-H47-WEB-05"
  ```

### 5.2. Verificación Estática, Política de Fuentes Locales, Suite Global y Build Productivo

* **Comandos ejecutados:**
  ```bash
  npx tsc --noEmit
  npm run lint
  grep -rn "next/font/google" src || echo "OK: sin Google Fonts"
  npm test
  npm run build
  ```
* **Salida real obtenida (06/12/2026 22:59 — 23:00):**
  ```text
  # npx tsc --noEmit -> exit code 0 (0 errores)
  # npm run lint     -> ✖ 5 problems (0 errors, 5 warnings preexistentes ajenos a HU-47)
  # grep next/font   -> OK: sin Google Fonts

  # npm test (vitest run)
  Test Files  178 passed (178)
       Tests  1397 passed (1397)
    Duration  33.85s

  # npm run build (next build --webpack)
  ✓ Compiled successfully in 7.5s
  ✓ Finished TypeScript in 8.6s
  ✓ Generating static pages using 15 workers (52/52) in 1006ms
  ├ ○ /gestion/supervisor/incidentes
  ```

### 5.3. Verificación Contractual cURL contra `sgrai-api` (`http://localhost:3001`)

> Durante la fase de regeneración OpenAPI (06/12/2026 14:52) el servidor `sgrai-api` en `:3001` respondió `200 OK` generando `src/types/api-generated.d.ts` con los parámetros `vista`, `fechaDesde` y `fechaHasta`. Durante el Re-Test nocturno (06/12/2026 23:00) el servicio `:3001` se encontraba apagado (`HTTP 000`), por lo que la validación de consumo se sostuvo mediante el contrato OpenAPI regenerado y las suites de servicio/vista en Vitest. A continuación se incluyen los comandos cURL replicables para validación en vivo cuando `sgrai-api` esté levantado:

1. **Verificación del contrato OpenAPI expuesto (`200 OK` — ejecutado en vivo el 06/12/2026 14:52):**
   ```bash
   curl -s http://localhost:3001/openapi.json | node -e "const fs=require('fs'); const s=JSON.parse(fs.readFileSync(0,'utf8')); console.log(JSON.stringify(s.paths['/api/incidentes'].get.parameters.filter(p=>['vista','fechaDesde','fechaHasta'].includes(p.name)),null,2));"
   ```
   **Respuesta obtenida:**
   ```json
   [
     {
       "name": "vista",
       "in": "query",
       "schema": { "type": "string", "enum": ["kanban", "supervision"] }
     },
     {
       "name": "fechaDesde",
       "in": "query",
       "schema": { "type": "string", "pattern": "^\\d{4}-\\d{2}-\\d{2}$" }
     },
     {
       "name": "fechaHasta",
       "in": "query",
       "schema": { "type": "string", "pattern": "^\\d{4}-\\d{2}-\\d{2}$" }
     }
   ]
   ```

2. **Listado de supervisión con token JWT de Supervisor (`200 OK` esperado):**
   ```bash
   TOKEN_SUP=$(curl -s -X POST http://localhost:3001/api/seguridad/login \
     -H "Content-Type: application/json" \
     -d '{"email":"supervisor@valdivia.cl","password":"Valdivia2026!"}' | node -e "const d=JSON.parse(require('fs').readFileSync(0,'utf8')); console.log(d.token || d.data?.token || '');")

   curl -i -s "http://localhost:3001/api/incidentes?vista=supervision&page=1&limit=20" \
     -H "Authorization: Bearer $TOKEN_SUP"
   ```
   **Estructura contractual esperada (`200 OK`):**
   ```json
   {
     "message": "Listado de incidentes obtenido exitosamente",
     "data": [
       {
         "id": "10000000-0000-4000-8000-000000000001",
         "codigo": "INC-2026-0101",
         "codigoSeguimiento": "90010101",
         "tipoAfectacion": "INUNDACION",
         "estado": "EN_ATENCION",
         "prioridad": "CRITICA",
         "delegacionNombre": "Sur",
         "creadoEn": "2026-11-10T15:30:00.000Z",
         "fechaCierre": null
       }
     ],
     "meta": {
       "total": 42,
       "page": 1,
       "limit": 20,
       "totalPages": 3,
       "hasNext": true,
       "hasPrev": false
     }
   }
   ```

3. **Detalle de incidente en modo solo lectura con enmascaramiento PII (`200 OK` esperado):**
   ```bash
   curl -i -s "http://localhost:3001/api/incidentes/<INCIDENTE_UUID>" \
     -H "Authorization: Bearer $TOKEN_SUP"
   ```
   **Validación contractual:** `informante.rut` (`12.***.***-K`), `informante.telefono` (`+56 9 **** 3344`), `asteriskCallId: null`, `asteriskCallerPhone: null`, `bitacoraHitos` y `ultimoReporte`.

4. **Validación de rango de fechas inválido (`400 Bad Request` esperado) y control RBAC (`403 Forbidden` esperado):**
   ```bash
   curl -i -s "http://localhost:3001/api/incidentes?vista=supervision&fechaDesde=2026-12-01&fechaHasta=2026-10-01" \
     -H "Authorization: Bearer $TOKEN_SUP"

   curl -i -s "http://localhost:3001/api/incidentes?vista=supervision" \
     -H "Authorization: Bearer $TOKEN_SIN_PERMISO"
   ```

---

## 6. Matriz de Trazabilidad de Criterios de Aceptación (CA)

| Criterio de Aceptación | Descripción | Casos de Prueba / Defectos Vinculados | Estado Final |
|:---:|---|---|:---:|
| **CA-1** | Vista de listado en `/gestion/supervisor/incidentes` consumiendo `GET /api/incidentes?vista=supervision` bajo estándar H34 (`page`, `limit`, `total`, `totalPages`). | `CP-H47-WEB-01`, `CP-H47-WEB-13`, `CP-H47-WEB-15`, `BUG-H47-WEB-03`, `BUG-H47-WEB-04` | **CUMPLIDO** |
| **CA-2** | Tabla con las 7 columnas requeridas: Código/Folio, Tipología, Prioridad, Delegación territorial, Estado canónico, Fecha/hora creación y Tiempo transcurrido (activo vs cerrado). | `CP-H47-WEB-02`, `CP-H47-WEB-03`, `CP-H47-WEB-12`, `BUG-H47-WEB-05` | **CUMPLIDO** |
| **CA-3** | Modo de solo lectura estricto sin tablero Kanban, sin drag-and-drop y sin controles para crear, editar, reclasificar, despachar misiones o reasignar recursos. | `CP-H47-WEB-04`, `BUG-H47-WEB-02` | **CUMPLIDO** |
| **CA-4** | Drawer lateral informativo al hacer clic o activar por teclado una fila, con mapa de solo lectura, bitácora cronológica de hitos, resumen técnico en resueltos/cerrados e informante enmascarado. | `CP-H47-WEB-05`, `CP-H47-WEB-06`, `CP-H47-WEB-12`, `BUG-H47-WEB-02`, `BUG-H47-WEB-05` | **CUMPLIDO** |
| **CA-5** | Filtros sincronizados con URL por delegación municipal, estado, prioridad, tipología, rango de fechas (con validación y aviso de 30 días) y buscador libre por folio o dirección. | `CP-H47-WEB-07`, `CP-H47-WEB-08`, `BUG-H47-WEB-04` | **CUMPLIDO** |
| **CA-6** | Despliegue del componente institucional `EmptyState` cuando no existen resultados coincidentes (sin confundirlo con errores HTTP). | `CP-H47-WEB-09`, `BUG-H47-WEB-03` | **CUMPLIDO** |
| **CA-7** | Acceso protegido por permiso de lectura de incidentes (`incidentes:leer` / `incidentes:kanban` / `ADMIN`), registro en menú lateral/portal y manejo limpio de `403 Forbidden`. | `CP-H47-WEB-10`, `CP-H47-WEB-11`, `CP-H47-WEB-14`, `BUG-H47-WEB-01` | **CUMPLIDO** |

