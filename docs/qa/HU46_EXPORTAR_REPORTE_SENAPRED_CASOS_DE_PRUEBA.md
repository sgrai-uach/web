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
> * `chore(git): integrar origin/develop y regenerar api-generated.d.ts en feature/h46`  
> * `fix(supervisor): resolver observaciones QA H46 (RBAC ADMIN, precarga URL, erroresCampo, Heading y tests)`  
>  
> **Fecha de Auditoría Inicial QA:** 14 de Diciembre de 2026 11:10 (`America/Santiago`).  
> **Fecha de Re-Test QA:** 14 de Diciembre de 2026 14:11 (`America/Santiago`).  
> **Estado de Certificación:** **APROBADO EN RE-TEST — 5/5 DEFECTOS CORREGIDOS | 20/20 ÍTEMS VERIFICADOS (`0` BLOQUEANTES)**.

---

## 1. Resumen Ejecutivo de Auditoría Técnica

La presente auditoría consolida la evaluación inicial y el ciclo formal de **Re-Test** de la historia de usuario **HU-46** en el cliente web institucional (`sgrai-web`), abarcando la ruta protegida `/gestion/reportes`, el hook dedicado `usePuedeExportarSenapred`, el componente `FormularioInformeAlfa`, los helpers `resolverRangoInicialReporteSenapred`, la capa de acceso tipada `reportesService` (`GET /api/reportes/senapred/alfa37g` vía `openapi-fetch` con `parseAs: 'blob'`), la integración con filtros transversales H51 (`URLSearchParams`), los controles RBAC (`reportes:senapred:exportar` y autorización explícita a `ADMIN`/`ADMINISTRADOR`), la navegación en `AppSidebar` / `GestionModulosGrid` / `/gestion/dashboard`, la alineación con el contrato OpenAPI `0.13.0` en vivo (`http://localhost:3001/openapi.json`) y la conformidad con `AGENTS.md` y `GEMINI.md`.

Tras el rechazo inicial (`14/12/2026 11:10`) por `5` defectos abiertos (`BUG-H46-WEB-01` a `BUG-H46-WEB-05`), el desarrollador integró `origin/develop` en `feature/h46-exportar-reporte-senapred` sin conflictos y aplicó los fixes correspondientes en `fix(supervisor): resolver observaciones QA H46 (RBAC ADMIN, precarga URL, erroresCampo, Heading y tests)`. El **Re-Test integral (`14/12/2026 14:11`)** confirma la corrección completa de los `5/5` defectos y la aprobación de `20/20` ítems en matriz.

| Métrica de Calidad | Auditoría Inicial (`14/12/2026 11:10`) | Resultado Re-Test (`14/12/2026 14:11`) | Observaciones Técnicas Re-Test |
|---|---:|---:|---|
| **Total de Ítems Evaluados en Matriz** | **19** | **20** | **5** Defectos Reales (`BUG-H46-WEB-01` a `05`) + **15** Casos Funcionales, Contractuales, RBAC, UI y Cobertura |
| **Ítems Aprobados / Corregidos** | **14 / 19 (`73.7%`)** | **20 / 20 (`100%`)** | **5/5** defectos pasaron a `CORREGIDO` y **15/15** casos en estado `APROBADO` |
| **Defectos Abiertos (`ABIERTO`)** | **5 / 19 (`26.3%`)** | **0 / 20 (`0%`)** | `0` críticos, `0` altos, `0` medios pendientes |
| **Casos Bloqueados (`BLOQUEADO`)** | **0** | **0** | Entorno de pruebas, compilación Next.js y servidor `sgrai-api` (`http://localhost:3001`) operativos |
| **Pruebas Filtradas HU-46 (`-t "H46"` / `-t "BUG-H46-WEB"`)** | `7/7` pass (`2` archivos; `2` warnings `act`) | **`17/17` (`-t "H46"`) y `9/9` (`-t "BUG-H46-WEB"`)** | `5` archivos en `-t "H46"` y `4` archivos en `-t "BUG-H46-WEB"`; `0` warnings `act(...)` en `/gestion/reportes` |
| **Suites Focalizadas H46** | `23/23` pass (`4` archivos) | **`44/44` pass (`7` archivos, `2.17 s`)** | Incluye `reportesSenapred.test.ts` (`3`), `usePuedeExportarSenapred.test.tsx` (`3`), `ReportesSenapredPage.test.tsx` (`7`), `DashboardPage.test.tsx` (`5`), `reportesService.test.ts` (`3`), `GestionComponents.test.tsx` (`10`) y `AppSidebar.test.tsx` (`13`) |
| **Suite Global Vitest (`npm test -- --run`)** | `187/187` pass solo con `--maxWorkers=2` | **`207/207` archivos (`1623/1623` tests) en `39.34 s`** | Ejecución paralela estándar sin fallos, sin timeouts ni omisiones |
| **Análisis Estático ESLint (`eslint` H46 / `npm run lint`)** | `0` errores H46 (`5` warnings previos globales) | **`0` errores / `0` warnings (focalizado y global)** | Exit code `0` en archivos H46 y en `npm run lint` completo |
| **Chequeo de Tipos y Build (`tsc --noEmit` + `npm run build`)** | `54/54` rutas tras limpiar `.next` | **`0` errores TS y `56/56` rutas compiladas (`13.5 s`)** | `rm -rf .next && npx next typegen --webpack && npx tsc --noEmit && npm run build` limpio |
| **Fuentes Locales (`AGENTS.md § 1`)** | `OK: sin Google Fonts` | **`OK: sin Google Fonts` (`0` ocurrencias)** | Confirmado con `grep -rn "next/font/google" src` |
| **Contrato OpenAPI en Vivo (`http://localhost:3001/openapi.json`)** | `0` diffs en rama aislada API H46 | **`0` diffs (`Exit code: 0`) tras merge con `develop`** | `diff -u src/types/api-generated.d.ts /tmp/openapi-live.d.ts` limpio |
| **Sincronización Gitflow (`origin/develop`)** | `110` atrás / `8` conflictos (`EXIT:1`) | **`0` atrás / `35` adelante (`MERGE_TREE=CLEAN`, `0` conflictos)** | H47, H49, `src/proxy.ts` y contratos de `develop` plenamente integrados |

> **Nota documental (observación menor no bloqueante):** `docs/manuals/H46-exportar-reporte-senapred.md` corrigió el enlace roto hacia `sgrai-api`, mantiene `0` emojis y documenta el flujo completo del rol `SUPERVISOR`. La incorporación de capturas PNG en `docs/manuals/assets/H46-exportar-reporte-senapred/` permanece registrada como complemento documental opcional post-despliegue en entorno de *staging*, sin carácter bloqueante para el merge a `develop`.

---

## 2. Registro Técnico de Defectos Detectados

| ID Defecto | Descripción Técnica del Defecto y Verificación de Fix | Severidad | Archivo(s) Afectado(s) | Fecha Detección | Estado | Solución / Commit | Fecha Re-Test |
|---|---|:---:|---|:---:|:---:|---|:---:|
| `BUG-H46-WEB-01` | **Desfase Gitflow respecto a `origin/develop` con `8` conflictos reales de fusión:** Inicialmente la rama partía de H45 (`110` commits atrás, `8` conflictos en `merge-tree`). **Verificación Re-Test:** La rama integró `origin/develop`, regeneró `src/types/api-generated.d.ts` e incorporó H47, H49 y `src/proxy.ts`. `git rev-list --left-right --count origin/develop...HEAD` arroja `0` atrás / `35` adelante y `git merge-tree --write-tree origin/develop HEAD` resulta `CLEAN` (`0` conflictos). | Crítica | `docs/design/components.md`, `src/components/common/AccesoDenegadoState.tsx`, `src/components/gestion/GestionModulosGrid.tsx`, `src/components/layout/__tests__/AppSidebar.test.tsx`, `src/components/layout/navItems.ts`, `src/services/__tests__/misionesService.test.ts`, `src/services/incidentesService.ts`, `src/types/api-generated.d.ts` | 14/12/2026 11:10 | `CORREGIDO` | chore(git): integrar origin/develop y regenerar api-generated.d.ts en feature/h46 | 14/12/2026 14:11 |
| `BUG-H46-WEB-02` | **Bloqueo RBAC indebido al perfil `Administrador` (`ADMIN`) y omisión en fallbacks/catálogos:** El permiso `reportes:senapred:exportar` faltaba en validaciones explícitas `ADMIN` y en fallbacks/constantes del sistema. **Verificación Re-Test:** Se creó `usePuedeExportarSenapred.ts` (Fail-Closed en carga, habilitación explícita a `ADMIN`/`ADMINISTRADOR`/`esAdmin` o permiso `'reportes:senapred:exportar'`), integrado en `reportes/page.tsx` y `dashboard/page.tsx`; `GestionModulosGrid.tsx` evalúa `esAdmin`; `SimulatedSessionContext.tsx`, `seguridad.ts` y `seguridadService.ts` declaran `'reportes:senapred:exportar'`; y los mocks de test (`GestionComponents.test.tsx`, `ReportesSenapredPage.test.tsx`, `DashboardPage.test.tsx`) ya no enmascaran bypass en `tienePermiso`. En vivo, `GET /api/seguridad/roles/20000000-0000-4000-8000-000000000001` entrega `39` permisos con `senapred: true` y `ADMIN` exporta con HTTP `200 OK`. | Alta | `src/hooks/usePuedeExportarSenapred.ts`, `src/app/(gestion)/gestion/reportes/page.tsx`, `src/app/(gestion)/gestion/dashboard/page.tsx`, `src/components/gestion/GestionModulosGrid.tsx`, `src/context/SimulatedSessionContext.tsx`, `src/types/seguridad.ts`, `src/services/seguridadService.ts`, `src/hooks/__tests__/usePuedeExportarSenapred.test.tsx`, `src/components/supervisor/reportes/__tests__/ReportesSenapredPage.test.tsx`, `src/components/supervisor/dashboard/__tests__/DashboardPage.test.tsx`, `src/components/gestion/__tests__/GestionComponents.test.tsx` | 14/12/2026 11:10 | `CORREGIDO` | fix(supervisor): resolver observaciones QA H46 (RBAC ADMIN, precarga URL, erroresCampo, Heading y tests) | 14/12/2026 14:11 |
| `BUG-H46-WEB-03` | **Precarga inválida con `fechaHasta` aislado, falta de resincronización por `searchParams` y desincronización de `eventoAtpId` fuera de catálogo/fallo:** `?fechaHasta=2026-11-15` producía rango invertido y cambios posteriores de URL o fallos de catálogo quedaban ocultos. **Verificación Re-Test:** `resolverRangoInicialReporteSenapred` (`reportesSenapred.ts`) deriva `${anio}-${mes}-01` cuando falta `fechaDesde`; `reportes/page.tsx` remonta `FormularioInformeAlfa` con `key={formKey}` ligado a `searchParams`, consulta respaldo `obtenerEventoAtp(atpUrlId)` cuando el ATP no está en los 100 iniciales y propaga `errorCatalogoAtp`; y `FormularioInformeAlfa.tsx` exhibe opción seleccionada temporal + alerta + acción `Quitar filtro ATP`. Validado en `reportesSenapred.test.ts` (`3/3`) y `ReportesSenapredPage.test.tsx` (tests 4 y 5). | Alta | `src/types/reportesSenapred.ts`, `src/types/__tests__/reportesSenapred.test.ts`, `src/app/(gestion)/gestion/reportes/page.tsx`, `src/components/supervisor/reportes/FormularioInformeAlfa.tsx`, `src/components/supervisor/reportes/__tests__/ReportesSenapredPage.test.tsx` | 14/12/2026 11:10 | `CORREGIDO` | fix(supervisor): resolver observaciones QA H46 (RBAC ADMIN, precarga URL, erroresCampo, Heading y tests) | 14/12/2026 14:11 |
| `BUG-H46-WEB-04` | **Descarte de `erroresCampo` en HTTP `400`, ausencia de `try/finally`, cabecera legacy `x-user-id` y silencio ante falla del catálogo ATP:** **Verificación Re-Test:** `reportesService.ts` elimina `userId` y la cabecera no contractual `'x-user-id'`, enviando solo `Authorization: Bearer ...`; `FormularioInformeAlfa.tsx` envuelve el envío en `try/catch/finally` (desbloqueando `exportando` incluso ante rechazo inesperado) y renderiza `erroresCampo` en `<ul className={styles.errorFieldList}>` bajo `role="alert"`; y `reportes/page.tsx` informa fallos de carga ATP vía `errorCatalogoAtp`. Cubierto en `reportesService.test.ts` (test 1/3) y `ReportesSenapredPage.test.tsx` (test 7/7). | Media | `src/services/reportesService.ts`, `src/services/__tests__/reportesService.test.ts`, `src/components/supervisor/reportes/FormularioInformeAlfa.tsx`, `src/components/supervisor/reportes/FormularioInformeAlfa.module.css`, `src/app/(gestion)/gestion/reportes/page.tsx`, `src/components/supervisor/reportes/__tests__/ReportesSenapredPage.test.tsx` | 14/12/2026 11:10 | `CORREGIDO` | fix(supervisor): resolver observaciones QA H46 (RBAC ADMIN, precarga URL, erroresCampo, Heading y tests) | 14/12/2026 14:11 |
| `BUG-H46-WEB-05` | **Incumplimiento de `<Heading>`, warnings `act(...)`, brecha unitaria y enlace roto en manual H46:** **Verificación Re-Test:** `FormularioInformeAlfa.tsx` reemplaza los 4 `<h3>` nativos por `<Heading as="h3" variant="h5" color="charcoal-dark" noMargin>` (`0` `<h3>` nativos en el archivo); `ReportesSenapredPage.test.tsx` espera efectos asíncronos eliminando completamente los warnings `act(...)` (`0` warnings en 7/7 tests); se añadieron `usePuedeExportarSenapred.test.tsx` (`3/3`), `reportesSenapred.test.ts` (`3/3`) y test H46 en `DashboardPage.test.tsx`; y `docs/manuals/H46-exportar-reporte-senapred.md` reemplaza la ruta relativa rota `../../../api/...` por referencia textual a `docs/api/reporteria-y-analitica.md` (`0` emojis). Capturas visuales en `docs/manuals/assets/H46-exportar-reporte-senapred/` quedan como observación menor no bloqueante. | Media | `src/components/supervisor/reportes/FormularioInformeAlfa.tsx`, `src/components/supervisor/reportes/__tests__/ReportesSenapredPage.test.tsx`, `src/components/supervisor/dashboard/__tests__/DashboardPage.test.tsx`, `src/hooks/__tests__/usePuedeExportarSenapred.test.tsx`, `src/types/__tests__/reportesSenapred.test.ts`, `docs/manuals/H46-exportar-reporte-senapred.md` | 14/12/2026 11:10 | `CORREGIDO` | fix(supervisor): resolver observaciones QA H46 (RBAC ADMIN, precarga URL, erroresCampo, Heading y tests) | 14/12/2026 14:11 |

---

## 3. Matriz Consolidada de Casos de Prueba (13 Columnas)

| ID Caso | Título del Caso de Prueba | Tipo de Prueba | Nivel | Prioridad | Precondición | Datos de Prueba (Payload / Headers / Query) | Resultado Esperado | Resultado Obtenido | Estado | Fecha / Hora Ejecución | Fecha / Hora Re-Test | Solución / Commit |
|---|---|---|---|---|---|---|---|---|:---:|:---:|:---:|---|
| `BUG-H46-WEB-01` | Sincronización Gitflow de `feature/h46-exportar-reporte-senapred` contra `origin/develop` sin conflictos de fusión | Integración / Gitflow | Repositorio / CI | Crítica | Rama `feature/h46-exportar-reporte-senapred` actualizada frente a `origin/develop` | `git rev-list --left-right --count origin/develop...HEAD` y `git merge-tree --write-tree origin/develop HEAD` | Fusión limpia (`exit 0`, `0` conflictos) integrando H47, H49, `src/proxy.ts` y contratos recientes de `develop` junto a `/gestion/reportes` | `rev-list` retorna `0` atrás / `35` adelante y `merge-tree` resulta `CLEAN` sin conflictos | **CORREGIDO** | 14/12/2026 11:10 | 14/12/2026 14:11 | chore(git): integrar origin/develop y regenerar api-generated.d.ts en feature/h46 |
| `BUG-H46-WEB-02` | Autorización consistente de perfil `Administrador` (`ADMIN`) y disponibilidad de `reportes:senapred:exportar` en sesión simulada y catálogo de seguridad | Seguridad / RBAC | Página / Hook / Contexto | Alta | Usuario `ADMIN` autenticado vía `AuthContext`, entorno con `SimulatedSessionContext` y suite de pruebas unitarias sin bypass en `tienePermiso` | Sesión `admin@valdivia.cl` (`rolCodigo: 'ADMIN'`) en `/gestion`, `/gestion/dashboard` y `/gestion/reportes`; `GET /api/seguridad/roles/20000000-0000-4000-8000-000000000001`; tests con `permisos: []` | El `ADMIN` accede sin bloqueo a `/gestion/reportes`, ve la tarjeta en `GestionModulosGrid` y el botón en Dashboard; fallbacks y catálogos declaran `reportes:senapred:exportar` | `usePuedeExportarSenapred`, `reportes/page.tsx`, `dashboard/page.tsx` y `GestionModulosGrid.tsx` autorizan `ADMIN`; catálogos y fallbacks incluyen el permiso; rol en vivo entrega `39` permisos (`senapred: true`) y `ADMIN` exporta con HTTP `200 OK` | **CORREGIDO** | 14/12/2026 11:10 | 14/12/2026 14:11 | fix(supervisor): resolver observaciones QA H46 (RBAC ADMIN, precarga URL, erroresCampo, Heading y tests) |
| `BUG-H46-WEB-03` | Precarga coherente de fechas desde URL con `fechaHasta` aislado, resincronización por `searchParams` y manejo de `eventoAtpId` fuera de catálogo/fallo | Funcional / Estado | Página / Formulario | Alta | Navegación a `/gestion/reportes` con `?fechaHasta=2026-11-15` (sin `fechaDesde`), mutación dinámica de `searchParams` o `listarEventosAtp` fallido/paginado con `eventoAtpId` en URL | Query `?fechaHasta=2026-11-15`; rerender con `?fechaDesde=2026-09-01&fechaHasta=2026-09-15&delegacionId=...`; rechazo de `listarEventosAtp` con `eventoAtpId` activo | Derivar inicio de mes relativo a `fechaHasta` (`2026-11-01`), sincronizar estado por `formKey`, respaldar ATP fuera de los primeros 100 con `obtenerEventoAtp` y mostrar alerta + botón `Quitar filtro ATP` ante fallo | `resolverRangoInicialReporteSenapred`, `formKey`, fallback `obtenerEventoAtp`, `errorCatalogoAtp` y botón `Quitar filtro ATP` verificados en `reportesSenapred.test.ts` (`3/3`) y `ReportesSenapredPage.test.tsx` (`7/7`) | **CORREGIDO** | 14/12/2026 11:10 | 14/12/2026 14:11 | fix(supervisor): resolver observaciones QA H46 (RBAC ADMIN, precarga URL, erroresCampo, Heading y tests) |
| `BUG-H46-WEB-04` | Despliegue de `erroresCampo` ante HTTP `400`, protección `try/finally` al exportar, eliminación de cabecera legacy `x-user-id` y aviso ante falla de catálogo ATP | Resiliencia / DAL | Servicio / Componente | Media | Error HTTP `400` con arreglo `errors`, rechazo de promesa en servicio o fallo en `listarEventosAtp` | `errorResponse: { message: 'Parámetros de exportación inválidos.', errors: [{ campo: 'fechaHasta', mensaje: 'El rango no puede superar 366 días.' }] }`; aserción de headers en `reportesService.ts` | Renderizar lista de `erroresCampo` bajo `role="alert"`, desbloquear botón en `finally`, omitir cabecera `'x-user-id'` y notificar errores de catálogo ATP | `reportesService.ts` omite `'x-user-id'`, `FormularioInformeAlfa` renderiza `errorFieldList` y protege con `try/catch/finally` verificados en `reportesService.test.ts` (`3/3`) y `ReportesSenapredPage.test.tsx` (test 7/7) | **CORREGIDO** | 14/12/2026 11:10 | 14/12/2026 14:11 | fix(supervisor): resolver observaciones QA H46 (RBAC ADMIN, precarga URL, erroresCampo, Heading y tests) |
| `BUG-H46-WEB-05` | Cumplimiento de `<Heading>` (`GEMINI.md § 3`), eliminación de warnings `act(...)` en Vitest, cobertura unitaria H46 y enlace válido en manual | Estándares / Pruebas / Docs | UI / Tests / Docs | Media | Revisión estática de `FormularioInformeAlfa.tsx`, ejecución de `ReportesSenapredPage.test.tsx`, `usePuedeExportarSenapred.test.tsx`, `reportesSenapred.test.ts`, `DashboardPage.test.tsx` y `H46-exportar-reporte-senapred.md` | `grep -n "<h3" src/components/supervisor/reportes/FormularioInformeAlfa.tsx`; ejecución Vitest H46; auditoría de manual | Uso exclusivo de `<Heading>`, `0` warnings `act(...)` en `/gestion/reportes`, cobertura completa H46 y enlaces válidos en manual (capturas opcionales post-staging) | `0` `<h3>` nativos (`4` `<Heading as="h3">`), `0` warnings `act(...)` en `ReportesSenapredPage.test.tsx` (`7/7`), nuevas suites en verde y enlace roto corregido en manual H46 (`0` emojis) | **CORREGIDO** | 14/12/2026 11:10 | 14/12/2026 14:11 | fix(supervisor): resolver observaciones QA H46 (RBAC ADMIN, precarga URL, erroresCampo, Heading y tests) |
| `CP-H46-WEB-01` | Renderizado del módulo `/gestion/reportes` para `SUPERVISOR` con permiso `reportes:senapred:exportar`, formulario Alfa 37G y estructura oficial (CA-1) | Funcional / UI | Página / Componente | Crítica | Sesión activa de `Supervisor Estratégico` con `reportes:senapred:exportar` | Navegar a `/gestion/reportes` | Muestra breadcrumb `Gestión > Supervisión > Reportes SENAPRED`, título con chip `Informe Alfa 37G`, formulario de exportación y panel lateral de estructura oficial (Secciones II–V + aviso de auditoría) | Renderiza correctamente la página completa, formulario y panel oficial usando `<Heading>` sin errores ni warnings `act` (`ReportesSenapredPage.test.tsx`) | **APROBADO** | 14/12/2026 11:10 | 14/12/2026 14:11 | feat(supervisor): implementar modulo /gestion/reportes para exportar Informe Alfa 37G SENAPRED con openapi-fetch (H46) |
| `CP-H46-WEB-02` | Bloqueo perimetral en cliente mediante `AccesoDenegadoState` cuando el usuario carece de `reportes:senapred:exportar` (CA-1, CA-6) | Seguridad / RBAC | Página | Crítica | Usuario `SUPERVISOR` u otro rol no autorizado sin `reportes:senapred:exportar` | Render de `SupervisorReportesPage` con `permisos: ['dashboard:estadisticas:leer']` | Despliega `AccesoDenegadoState` indicando permiso requerido (`Exportación de Reportes Oficiales SENAPRED (Informe Alfa 37G)`), omite el botón `Exportar SENAPRED` y evita consultar `listarEventosAtp` | Pantalla `Acceso Restringido` visible, botón ausente en DOM y cero llamadas a `listarEventosAtp` (`ReportesSenapredPage.test.tsx` test 1/7) | **APROBADO** | 14/12/2026 11:10 | 14/12/2026 14:11 | feat(supervisor): implementar modulo /gestion/reportes para exportar Informe Alfa 37G SENAPRED con openapi-fetch (H46) |
| `CP-H46-WEB-03` | Visibilidad condicional de accesos H46 en `AppSidebar`, `GestionModulosGrid` y botón `Exportar Alfa 37G` en `/gestion/dashboard` (CA-1, CA-6) | Navegación / RBAC | Layout / Portal | Alta | Usuario `SUPERVISOR` con `reportes:senapred:exportar`, usuario `ADMIN` y usuario sin el permiso | Inspección de `navItems.ts`, `GestionModulosGrid.tsx`, `dashboard/page.tsx`, `AppSidebar.test.tsx`, `GestionComponents.test.tsx` y `DashboardPage.test.tsx` | `AppSidebar` muestra `Reportes SENAPRED` en grupo `Estratégico` (preservando filtros H51); `GestionModulosGrid` despliega tarjeta y acción secundaria; `/gestion/dashboard` muestra botón `Exportar Alfa 37G` | Visibilidad y preservación de query H51 aprobadas en `AppSidebar.test.tsx` (`13/13`), `GestionComponents.test.tsx` (`10/10`) y `DashboardPage.test.tsx` (`5/5`) | **APROBADO** | 14/12/2026 11:10 | 14/12/2026 14:11 | feat(supervisor): implementar modulo /gestion/reportes para exportar Informe Alfa 37G SENAPRED con openapi-fetch (H46) |
| `CP-H46-WEB-04` | Selección de período obligatorio con atajos rápidos (`Hoy`, `Últimos 7 días`, `Mes actual`, `Trimestre`, `Personalizado`) y filtros opcionales Delegación/ATP (CA-2) | Funcional / Formularios | Componente | Crítica | Usuario autorizado en `/gestion/reportes` con catálogos cargados | Selección de atajos temporales, `Delegación Norte` (`30000000-0000-4000-8000-000000000001`), `ATP-2026-01` y radio `PDF`/`CSV` | Atajos calculan rango calendario en zona Chile; Delegación y Evento ATP permiten selección opcional o valor vacío (`Todas las delegaciones comunales` / `Consolidado general`) | Inputs, selectores opcionales, `SegmentedButtonGroup` y `radiogroup` verificados en `FormularioInformeAlfa.tsx` y `reportesSenapred.test.ts` (`3/3`) | **APROBADO** | 14/12/2026 11:10 | 14/12/2026 14:11 | feat(supervisor): implementar modulo /gestion/reportes para exportar Informe Alfa 37G SENAPRED con openapi-fetch (H46) |
| `CP-H46-WEB-05` | Precarga automática de rango completo, delegación y Evento ATP desde `URLSearchParams` (integración H51) (CA-2) | Integración / Navegación | Página / Filtros | Alta | Navegación hacia `/gestion/reportes` con query string transversal completa desde Misiones o Dashboard | `?fechaDesde=2026-10-01&fechaHasta=2026-10-31&delegacionId=30000000-0000-4000-8000-000000000001&eventoAtpId=50000000-0000-4000-8000-000000000001` | Los campos `Fecha desde`, `Fecha hasta`, `Delegación municipal` y `Evento ATP` se precargan con los valores válidos de la URL y los envían al exportar | Precarga y envío exacto hacia `exportarInformeAlfa37g` verificados en `ReportesSenapredPage.test.tsx` (test 3/7) | **APROBADO** | 14/12/2026 11:10 | 14/12/2026 14:11 | feat(supervisor): implementar modulo /gestion/reportes para exportar Informe Alfa 37G SENAPRED con openapi-fetch (H46) |
| `CP-H46-WEB-06` | Validación en cliente de período obligatorio, fechas calendario reales, inversión `Desde > Hasta` y límite máximo de `366` días (CA-2) | Validación / Negocio | Componente / Utilidad | Crítica | Formulario montado en `/gestion/reportes` | `fechaDesde=2025-01-01&fechaHasta=2026-06-01` (> 366 días); validación de fechas vacías o `Desde > Hasta` | Muestra alerta accesible `role="alert"` (`El rango de fechas no puede superar los 366 días.`) y deshabilita botón `Exportar SENAPRED` impidiendo llamadas a la API | Alerta renderizada, botón `disabled` y cero llamadas a `exportarInformeAlfa37g` verificados en `ReportesSenapredPage.test.tsx` (test 6/7) | **APROBADO** | 14/12/2026 11:10 | 14/12/2026 14:11 | feat(supervisor): implementar modulo /gestion/reportes para exportar Informe Alfa 37G SENAPRED con openapi-fetch (H46) |
| `CP-H46-WEB-07` | Restablecimiento de filtros y formato mediante el botón `Restablecer filtros` (CA-2) | Usabilidad / Flujo | Componente | Media | Formulario con filtros modificados, formato `csv` o tarjeta de resultado previo visible | Clic en botón `Restablecer filtros` | Restaura fechas a `mes_actual`, limpia `delegacionId` y `eventoAtpId`, selecciona formato `pdf` y oculta la tarjeta de resultado previo | Lógica `manejarRestablecer` verificada en `FormularioInformeAlfa.tsx` | **APROBADO** | 14/12/2026 11:10 | 14/12/2026 14:11 | feat(supervisor): implementar modulo /gestion/reportes para exportar Informe Alfa 37G SENAPRED con openapi-fetch (H46) |
| `CP-H46-WEB-08` | Exportación en formato `PDF Formal` (`GET /api/reportes/senapred/alfa37g`), descarga de Blob en navegador y exhibición de Folio de Auditoría (CA-3, CA-5) | Funcional / Integración | DAL / UI | Crítica | Sesión autenticada con JWT válido y rango válido | `{ fechaDesde: '2026-10-01', fechaHasta: '2026-10-31', formato: 'pdf' }` con `Content-Disposition` y `X-Reporte-Auditoria-Id: aud-uuid-123` | `apiClient.GET` invoca `/api/reportes/senapred/alfa37g` con `parseAs: 'blob'`, sin `'x-user-id'`, dispara enlace `<a download>` oficial y retorna `auditoriaId` | Descarga disparada (`clickSpy` 1 vez), ausencia de `'x-user-id'` y `auditoriaId: 'aud-uuid-123'` verificados en `reportesService.test.ts` (test 1-2/3) | **APROBADO** | 14/12/2026 11:10 | 14/12/2026 14:11 | feat(supervisor): implementar modulo /gestion/reportes para exportar Informe Alfa 37G SENAPRED con openapi-fetch (H46) |
| `CP-H46-WEB-09` | Exportación en formato `CSV / Excel UTF-8` (`formato=csv`), parseo de cabeceras `filename*` / `filename` y despliegue de confirmación (CA-3, CA-5) | Funcional / Integración | DAL / UI | Crítica | Formulario en `/gestion/reportes` con formato `CSV / Excel UTF-8` seleccionado | `attachment; filename*=UTF-8''informe%20alfa.csv` y `formato: 'csv'` | Parseo RFC 5987 (`UTF-8''...`), descarga `.csv` y despliegue en `successCard` del nombre de archivo, folio `aud-9999-8888`, período y formato `CSV` | Parseo y flujo completo verificados en `reportesService.test.ts` (test 1/3) y `ReportesSenapredPage.test.tsx` (test 3/7) | **APROBADO** | 14/12/2026 11:10 | 14/12/2026 14:11 | feat(supervisor): implementar modulo /gestion/reportes para exportar Informe Alfa 37G SENAPRED con openapi-fetch (H46) |
| `CP-H46-WEB-10` | Captura y despliegue de errores HTTP (`400` con `erroresCampo`, `401`, `403`, `404`) y fallos de red en `reportesService` y `FormularioInformeAlfa` (CA-3) | Resiliencia / Errores | DAL / Componente | Alta | Respuesta de error HTTP o rechazo inesperado al invocar `exportarInformeAlfa37g` | Mocks `403`, `400 { message, errors }` y `Network down` en `reportesService.test.ts`; rechazo con `erroresCampo` y promesa rechazada en `ReportesSenapredPage.test.tsx` | Retorna `{ exito: false, codigoError, mensaje, erroresCampo }`, despliega banner `role="alert"` con detalle de campos y re-habilita el botón en `finally` | Manejo integral verificado en `reportesService.test.ts` (test 3/3) y `ReportesSenapredPage.test.tsx` (test 7/7) | **APROBADO** | 14/12/2026 11:10 | 14/12/2026 14:11 | fix(supervisor): resolver observaciones QA H46 (RBAC ADMIN, precarga URL, erroresCampo, Heading y tests) |
| `CP-H46-WEB-11` | Alineación tipada entre `src/types/api-generated.d.ts` y el contrato OpenAPI `0.13.0` en vivo (`http://localhost:3001/openapi.json`) (CA-3) | Contrato OpenAPI | Tipos / DAL | Crítica | Servidor `sgrai-api` activo en `http://localhost:3001/openapi.json` post-merge con `develop` | `npx openapi-typescript http://localhost:3001/openapi.json -o /tmp/openapi-live.d.ts && diff -u src/types/api-generated.d.ts /tmp/openapi-live.d.ts` | Cero diferencias entre el contrato publicado y los tipos locales para `/api/reportes/senapred/alfa37g`, `FormatoSenapred` y `ExportarSenapredAlfa37gQuery` | `diff -u` finaliza en Re-Test con `Exit code: 0` y `0` líneas divergentes frente al spec en `:3001` | **APROBADO** | 14/12/2026 11:10 | 14/12/2026 14:11 | chore(git): integrar origin/develop y regenerar api-generated.d.ts en feature/h46 |
| `CP-H46-WEB-12` | Validación en vivo de generación PDF/CSV con las 6 secciones oficiales Alfa 37G, filtros territoriales/ATP, acceso `ADMIN` y auditoría persistente (`X-Reporte-Auditoria-Id`) (CA-3, CA-4, CA-5) | Integración E2E / API | API HTTP | Crítica | `sgrai-api` y PostgreSQL en ejecución con usuarios `supervisor@valdivia.cl` y `admin@valdivia.cl` | `GET /api/reportes/senapred/alfa37g` en `:3001` para `SUPERVISOR` (`pdf`, `csv`, `delegacionId`, `eventoAtpId`) y `ADMIN` (`pdf`) | HTTP `200 OK`, headers `Content-Disposition`, `X-Reporte-Auditoria-Id` (UUID), `Access-Control-Expose-Headers` y salida oficial Secciones I–VI | Verificado en vivo en Re-Test: `SUPERVISOR` PDF (`17083` B, `260d4089-...`), CSV (`2740` B, `0f16a9c7-...`), `del-norte` (`3905` B, `2cdf6f05-...`), `atp-2026-mayo` (`2636` B, `d1045031-...`) y `ADMIN` PDF (`17068` B, `cda93cd0-...`) | **APROBADO** | 14/12/2026 11:10 | 14/12/2026 14:11 | feat(supervisor): implementar modulo /gestion/reportes para exportar Informe Alfa 37G SENAPRED con openapi-fetch (H46) |
| `CP-H46-WEB-13` | Verificación en vivo de control RBAC (`401` / `403`) y validaciones de entrada (`400` / `404`) en `GET /api/reportes/senapred/alfa37g` (CA-6) | Seguridad / API | API HTTP | Crítica | `sgrai-api` activo en `:3001` con usuario `callcenter@valdivia.cl` y `supervisor@valdivia.cl` | Peticiones `curl` sin token (`401`), con JWT `Call Center` (`403`), rango >366 días / `fechaDesde > fechaHasta` / `formato=xlsx` (`400`) y UUIDs inexistentes (`404`) | API responde `401`, `403` (`reportes:senapred:exportar`), `400` con arreglo `errors` y `404` según contrato | Todas las respuestas (`401`, `403`, `400` y `404`) re-validadas en vivo contra `:3001` en Re-Test | **APROBADO** | 14/12/2026 11:10 | 14/12/2026 14:11 | feat(supervisor): implementar modulo /gestion/reportes para exportar Informe Alfa 37G SENAPRED con openapi-fetch (H46) |
| `CP-H46-WEB-14` | Verificación estática integral (`eslint`, `typecheck`, `next/font/google`), build de producción (`56/56` rutas) y regresión Vitest (`207/207` archivos) | Calidad / Build / Regresión | Repositorio | Crítica | Repositorio `sgrai-web` en rama `feature/h46-exportar-reporte-senapred` tras correcciones e integración con `develop` | `grep -rn "next/font/google" src`, `npm run lint`, `rm -rf .next && npx next typegen --webpack && npx tsc --noEmit && npm run build`, `npm test -- --run` | `0` imports Google Fonts, `0` errores/warnings ESLint, `0` errores TS, `56/56` rutas compiladas y `207/207` archivos (`1623/1623` tests) aprobados en corrida estándar | Confirmado en Re-Test: `OK: sin Google Fonts`, `eslint` (`0`/`0`), `tsc` (`0`), `next build` (`56/56` en `13.5 s`) y `207/207` archivos (`1623/1623` tests) en `39.34 s` | **APROBADO** | 14/12/2026 11:10 | 14/12/2026 14:11 | fix(supervisor): resolver observaciones QA H46 (RBAC ADMIN, precarga URL, erroresCampo, Heading y tests) |
| `CP-H46-WEB-15` | Cobertura unitaria dedicada de `usePuedeExportarSenapred` (Fail-Closed / `ADMIN`), helpers `resolverRangoInicialReporteSenapred` y botón `Exportar Alfa 37G` en `/gestion/dashboard` | Pruebas Unitarias / RBAC | Hook / Tipos / Página | Alta | Suites unitarias agregadas/ampliadas tras el rechazo inicial | `usePuedeExportarSenapred.test.tsx` (`3`), `reportesSenapred.test.ts` (`3`) y `DashboardPage.test.tsx` (`BUG-H46-WEB-02` / `BUG-H46-WEB-05`) | Bloqueo estricto durante carga o ausencia de sesión, acceso `ADMIN` con `permisos: []`, normalización de `fechaHasta` aislado y preservación de filtros H51 en botón del Dashboard | `usePuedeExportarSenapred.test.tsx` (`3/3`), `reportesSenapred.test.ts` (`3/3`) y `DashboardPage.test.tsx` (`5/5`) ejecutados y aprobados en Re-Test | **APROBADO** | 14/12/2026 14:11 | - | fix(supervisor): resolver observaciones QA H46 (RBAC ADMIN, precarga URL, erroresCampo, Heading y tests) |

---

## 4. Bloque TSV

````tsv
ID Caso	Título del Caso de Prueba	Tipo de Prueba	Nivel	Prioridad	Precondición	Datos de Prueba (Payload / Headers / Query)	Resultado Esperado	Resultado Obtenido	Estado	Fecha / Hora Ejecución	Fecha / Hora Re-Test	Solución / Commit
BUG-H46-WEB-01	Sincronización Gitflow de feature/h46-exportar-reporte-senapred contra origin/develop sin conflictos de fusión	Integración / Gitflow	Repositorio / CI	Crítica	Rama feature/h46-exportar-reporte-senapred actualizada frente a origin/develop	git rev-list --left-right --count origin/develop...HEAD y git merge-tree --write-tree origin/develop HEAD	Fusión limpia (exit 0, 0 conflictos) integrando H47, H49, src/proxy.ts y contratos recientes de develop junto a /gestion/reportes	rev-list retorna 0 atrás / 35 adelante y merge-tree resulta CLEAN sin conflictos	CORREGIDO	14/12/2026 11:10	14/12/2026 14:11	chore(git): integrar origin/develop y regenerar api-generated.d.ts en feature/h46
BUG-H46-WEB-02	Autorización consistente de perfil Administrador (ADMIN) y disponibilidad de reportes:senapred:exportar en sesión simulada y catálogo de seguridad	Seguridad / RBAC	Página / Hook / Contexto	Alta	Usuario ADMIN autenticado vía AuthContext, entorno con SimulatedSessionContext y suite de pruebas unitarias sin bypass en tienePermiso	Sesión admin@valdivia.cl (rolCodigo: 'ADMIN') en /gestion, /gestion/dashboard y /gestion/reportes; GET /api/seguridad/roles/20000000-0000-4000-8000-000000000001; tests con permisos: []	El ADMIN accede sin bloqueo a /gestion/reportes, ve la tarjeta en GestionModulosGrid y el botón en Dashboard; fallbacks y catálogos declaran reportes:senapred:exportar	usePuedeExportarSenapred, reportes/page.tsx, dashboard/page.tsx y GestionModulosGrid.tsx autorizan ADMIN; catálogos y fallbacks incluyen el permiso; rol en vivo entrega 39 permisos (senapred: true) y ADMIN exporta con HTTP 200 OK	CORREGIDO	14/12/2026 11:10	14/12/2026 14:11	fix(supervisor): resolver observaciones QA H46 (RBAC ADMIN, precarga URL, erroresCampo, Heading y tests)
BUG-H46-WEB-03	Precarga coherente de fechas desde URL con fechaHasta aislado, resincronización por searchParams y manejo de eventoAtpId fuera de catálogo/fallo	Funcional / Estado	Página / Formulario	Alta	Navegación a /gestion/reportes con ?fechaHasta=2026-11-15 (sin fechaDesde), mutación dinámica de searchParams o listarEventosAtp fallido/paginado con eventoAtpId en URL	Query ?fechaHasta=2026-11-15; rerender con ?fechaDesde=2026-09-01&fechaHasta=2026-09-15&delegacionId=...; rechazo de listarEventosAtp con eventoAtpId activo	Derivar inicio de mes relativo a fechaHasta (2026-11-01), sincronizar estado por formKey, respaldar ATP fuera de los primeros 100 con obtenerEventoAtp y mostrar alerta + botón Quitar filtro ATP ante fallo	resolverRangoInicialReporteSenapred, formKey, fallback obtenerEventoAtp, errorCatalogoAtp y botón Quitar filtro ATP verificados en reportesSenapred.test.ts (3/3) y ReportesSenapredPage.test.tsx (7/7)	CORREGIDO	14/12/2026 11:10	14/12/2026 14:11	fix(supervisor): resolver observaciones QA H46 (RBAC ADMIN, precarga URL, erroresCampo, Heading y tests)
BUG-H46-WEB-04	Despliegue de erroresCampo ante HTTP 400, protección try/finally al exportar, eliminación de cabecera legacy x-user-id y aviso ante falla de catálogo ATP	Resiliencia / DAL	Servicio / Componente	Media	Error HTTP 400 con arreglo errors, rechazo de promesa en servicio o fallo en listarEventosAtp	errorResponse: { message: 'Parámetros de exportación inválidos.', errors: [{ campo: 'fechaHasta', mensaje: 'El rango no puede superar 366 días.' }] }; aserción de headers en reportesService.ts	Renderizar lista de erroresCampo bajo role="alert", desbloquear botón en finally, omitir cabecera 'x-user-id' y notificar errores de catálogo ATP	reportesService.ts omite 'x-user-id', FormularioInformeAlfa renderiza errorFieldList y protege con try/catch/finally verificados en reportesService.test.ts (3/3) y ReportesSenapredPage.test.tsx (test 7/7)	CORREGIDO	14/12/2026 11:10	14/12/2026 14:11	fix(supervisor): resolver observaciones QA H46 (RBAC ADMIN, precarga URL, erroresCampo, Heading y tests)
BUG-H46-WEB-05	Cumplimiento de <Heading> (GEMINI.md § 3), eliminación de warnings act(...) en Vitest, cobertura unitaria H46 y enlace válido en manual	Estándares / Pruebas / Docs	UI / Tests / Docs	Media	Revisión estática de FormularioInformeAlfa.tsx, ejecución de ReportesSenapredPage.test.tsx, usePuedeExportarSenapred.test.tsx, reportesSenapred.test.ts, DashboardPage.test.tsx y H46-exportar-reporte-senapred.md	grep -n "<h3" src/components/supervisor/reportes/FormularioInformeAlfa.tsx; ejecución Vitest H46; auditoría de manual	Uso exclusivo de <Heading>, 0 warnings act(...) en /gestion/reportes, cobertura completa H46 y enlaces válidos en manual (capturas opcionales post-staging)	0 <h3> nativos (4 <Heading as="h3">), 0 warnings act(...) en ReportesSenapredPage.test.tsx (7/7), nuevas suites en verde y enlace roto corregido en manual H46 (0 emojis)	CORREGIDO	14/12/2026 11:10	14/12/2026 14:11	fix(supervisor): resolver observaciones QA H46 (RBAC ADMIN, precarga URL, erroresCampo, Heading y tests)
CP-H46-WEB-01	Renderizado del módulo /gestion/reportes para SUPERVISOR con permiso reportes:senapred:exportar, formulario Alfa 37G y estructura oficial (CA-1)	Funcional / UI	Página / Componente	Crítica	Sesión activa de Supervisor Estratégico con reportes:senapred:exportar	Navegar a /gestion/reportes	Muestra breadcrumb Gestión > Supervisión > Reportes SENAPRED, título con chip Informe Alfa 37G, formulario de exportación y panel lateral de estructura oficial (Secciones II-V + aviso de auditoría)	Renderiza correctamente la página completa, formulario y panel oficial usando <Heading> sin errores ni warnings act (ReportesSenapredPage.test.tsx)	APROBADO	14/12/2026 11:10	14/12/2026 14:11	feat(supervisor): implementar modulo /gestion/reportes para exportar Informe Alfa 37G SENAPRED con openapi-fetch (H46)
CP-H46-WEB-02	Bloqueo perimetral en cliente mediante AccesoDenegadoState cuando el usuario carece de reportes:senapred:exportar (CA-1, CA-6)	Seguridad / RBAC	Página	Crítica	Usuario SUPERVISOR u otro rol no autorizado sin reportes:senapred:exportar	Render de SupervisorReportesPage con permisos: ['dashboard:estadisticas:leer']	Despliega AccesoDenegadoState indicando permiso requerido (Exportación de Reportes Oficiales SENAPRED (Informe Alfa 37G)), omite el botón Exportar SENAPRED y evita consultar listarEventosAtp	Pantalla Acceso Restringido visible, botón ausente en DOM y cero llamadas a listarEventosAtp (ReportesSenapredPage.test.tsx test 1/7)	APROBADO	14/12/2026 11:10	14/12/2026 14:11	feat(supervisor): implementar modulo /gestion/reportes para exportar Informe Alfa 37G SENAPRED con openapi-fetch (H46)
CP-H46-WEB-03	Visibilidad condicional de accesos H46 en AppSidebar, GestionModulosGrid y botón Exportar Alfa 37G en /gestion/dashboard (CA-1, CA-6)	Navegación / RBAC	Layout / Portal	Alta	Usuario SUPERVISOR con reportes:senapred:exportar, usuario ADMIN y usuario sin el permiso	Inspección de navItems.ts, GestionModulosGrid.tsx, dashboard/page.tsx, AppSidebar.test.tsx, GestionComponents.test.tsx y DashboardPage.test.tsx	AppSidebar muestra Reportes SENAPRED en grupo Estratégico (preservando filtros H51); GestionModulosGrid despliega tarjeta y acción secundaria; /gestion/dashboard muestra botón Exportar Alfa 37G	Visibilidad y preservación de query H51 aprobadas en AppSidebar.test.tsx (13/13), GestionComponents.test.tsx (10/10) y DashboardPage.test.tsx (5/5)	APROBADO	14/12/2026 11:10	14/12/2026 14:11	feat(supervisor): implementar modulo /gestion/reportes para exportar Informe Alfa 37G SENAPRED con openapi-fetch (H46)
CP-H46-WEB-04	Selección de período obligatorio con atajos rápidos (Hoy, Últimos 7 días, Mes actual, Trimestre, Personalizado) y filtros opcionales Delegación/ATP (CA-2)	Funcional / Formularios	Componente	Crítica	Usuario autorizado en /gestion/reportes con catálogos cargados	Selección de atajos temporales, Delegación Norte (30000000-0000-4000-8000-000000000001), ATP-2026-01 y radio PDF/CSV	Atajos calculan rango calendario en zona Chile; Delegación y Evento ATP permiten selección opcional o valor vacío (Todas las delegaciones comunales / Consolidado general)	Inputs, selectores opcionales, SegmentedButtonGroup y radiogroup verificados en FormularioInformeAlfa.tsx y reportesSenapred.test.ts (3/3)	APROBADO	14/12/2026 11:10	14/12/2026 14:11	feat(supervisor): implementar modulo /gestion/reportes para exportar Informe Alfa 37G SENAPRED con openapi-fetch (H46)
CP-H46-WEB-05	Precarga automática de rango completo, delegación y Evento ATP desde URLSearchParams (integración H51) (CA-2)	Integración / Navegación	Página / Filtros	Alta	Navegación hacia /gestion/reportes con query string transversal completa desde Misiones o Dashboard	?fechaDesde=2026-10-01&fechaHasta=2026-10-31&delegacionId=30000000-0000-4000-8000-000000000001&eventoAtpId=50000000-0000-4000-8000-000000000001	Los campos Fecha desde, Fecha hasta, Delegación municipal y Evento ATP se precargan con los valores válidos de la URL y los envían al exportar	Precarga y envío exacto hacia exportarInformeAlfa37g verificados en ReportesSenapredPage.test.tsx (test 3/7)	APROBADO	14/12/2026 11:10	14/12/2026 14:11	feat(supervisor): implementar modulo /gestion/reportes para exportar Informe Alfa 37G SENAPRED con openapi-fetch (H46)
CP-H46-WEB-06	Validación en cliente de período obligatorio, fechas calendario reales, inversión Desde > Hasta y límite máximo de 366 días (CA-2)	Validación / Negocio	Componente / Utilidad	Crítica	Formulario montado en /gestion/reportes	fechaDesde=2025-01-01&fechaHasta=2026-06-01 (> 366 días); validación de fechas vacías o Desde > Hasta	Muestra alerta accesible role="alert" (El rango de fechas no puede superar los 366 días.) y deshabilita botón Exportar SENAPRED impidiendo llamadas a la API	Alerta renderizada, botón disabled y cero llamadas a exportarInformeAlfa37g verificados en ReportesSenapredPage.test.tsx (test 6/7)	APROBADO	14/12/2026 11:10	14/12/2026 14:11	feat(supervisor): implementar modulo /gestion/reportes para exportar Informe Alfa 37G SENAPRED con openapi-fetch (H46)
CP-H46-WEB-07	Restablecimiento de filtros y formato mediante el botón Restablecer filtros (CA-2)	Usabilidad / Flujo	Componente	Media	Formulario con filtros modificados, formato csv o tarjeta de resultado previo visible	Clic en botón Restablecer filtros	Restaura fechas a mes_actual, limpia delegacionId y eventoAtpId, selecciona formato pdf y oculta la tarjeta de resultado previo	Lógica manejarRestablecer verificada en FormularioInformeAlfa.tsx	APROBADO	14/12/2026 11:10	14/12/2026 14:11	feat(supervisor): implementar modulo /gestion/reportes para exportar Informe Alfa 37G SENAPRED con openapi-fetch (H46)
CP-H46-WEB-08	Exportación en formato PDF Formal (GET /api/reportes/senapred/alfa37g), descarga de Blob en navegador y exhibición de Folio de Auditoría (CA-3, CA-5)	Funcional / Integración	DAL / UI	Crítica	Sesión autenticada con JWT válido y rango válido	{ fechaDesde: '2026-10-01', fechaHasta: '2026-10-31', formato: 'pdf' } con Content-Disposition y X-Reporte-Auditoria-Id: aud-uuid-123	apiClient.GET invoca /api/reportes/senapred/alfa37g con parseAs: 'blob', sin 'x-user-id', dispara enlace <a download> oficial y retorna auditoriaId	Descarga disparada (clickSpy 1 vez), ausencia de 'x-user-id' y auditoriaId: 'aud-uuid-123' verificados en reportesService.test.ts (test 1-2/3)	APROBADO	14/12/2026 11:10	14/12/2026 14:11	feat(supervisor): implementar modulo /gestion/reportes para exportar Informe Alfa 37G SENAPRED con openapi-fetch (H46)
CP-H46-WEB-09	Exportación en formato CSV / Excel UTF-8 (formato=csv), parseo de cabeceras filename* / filename y despliegue de confirmación (CA-3, CA-5)	Funcional / Integración	DAL / UI	Crítica	Formulario en /gestion/reportes con formato CSV / Excel UTF-8 seleccionado	attachment; filename*=UTF-8''informe%20alfa.csv y formato: 'csv'	Parseo RFC 5987 (UTF-8''...), descarga .csv y despliegue en successCard del nombre de archivo, folio aud-9999-8888, período y formato CSV	Parseo y flujo completo verificados en reportesService.test.ts (test 1/3) y ReportesSenapredPage.test.tsx (test 3/7)	APROBADO	14/12/2026 11:10	14/12/2026 14:11	feat(supervisor): implementar modulo /gestion/reportes para exportar Informe Alfa 37G SENAPRED con openapi-fetch (H46)
CP-H46-WEB-10	Captura y despliegue de errores HTTP (400 con erroresCampo, 401, 403, 404) y fallos de red en reportesService y FormularioInformeAlfa (CA-3)	Resiliencia / Errores	DAL / Componente	Alta	Respuesta de error HTTP o rechazo inesperado al invocar exportarInformeAlfa37g	Mocks 403, 400 { message, errors } y Network down en reportesService.test.ts; rechazo con erroresCampo y promesa rechazada en ReportesSenapredPage.test.tsx	Retorna { exito: false, codigoError, mensaje, erroresCampo }, despliega banner role="alert" con detalle de campos y re-habilita el botón en finally	Manejo integral verificado en reportesService.test.ts (test 3/3) y ReportesSenapredPage.test.tsx (test 7/7)	APROBADO	14/12/2026 11:10	14/12/2026 14:11	fix(supervisor): resolver observaciones QA H46 (RBAC ADMIN, precarga URL, erroresCampo, Heading y tests)
CP-H46-WEB-11	Alineación tipada entre src/types/api-generated.d.ts y el contrato OpenAPI 0.13.0 en vivo (http://localhost:3001/openapi.json) (CA-3)	Contrato OpenAPI	Tipos / DAL	Crítica	Servidor sgrai-api activo en http://localhost:3001/openapi.json post-merge con develop	npx openapi-typescript http://localhost:3001/openapi.json -o /tmp/openapi-live.d.ts && diff -u src/types/api-generated.d.ts /tmp/openapi-live.d.ts	Cero diferencias entre el contrato publicado y los tipos locales para /api/reportes/senapred/alfa37g, FormatoSenapred y ExportarSenapredAlfa37gQuery	diff -u finaliza en Re-Test con Exit code: 0 y 0 líneas divergentes frente al spec en :3001	APROBADO	14/12/2026 11:10	14/12/2026 14:11	chore(git): integrar origin/develop y regenerar api-generated.d.ts en feature/h46
CP-H46-WEB-12	Validación en vivo de generación PDF/CSV con las 6 secciones oficiales Alfa 37G, filtros territoriales/ATP, acceso ADMIN y auditoría persistente (X-Reporte-Auditoria-Id) (CA-3, CA-4, CA-5)	Integración E2E / API	API HTTP	Crítica	sgrai-api y PostgreSQL en ejecución con usuarios supervisor@valdivia.cl y admin@valdivia.cl	GET /api/reportes/senapred/alfa37g en :3001 para SUPERVISOR (pdf, csv, delegacionId, eventoAtpId) y ADMIN (pdf)	HTTP 200 OK, headers Content-Disposition, X-Reporte-Auditoria-Id (UUID), Access-Control-Expose-Headers y salida oficial Secciones I-VI	Verificado en vivo en Re-Test: SUPERVISOR PDF (17083 B, 260d4089-...), CSV (2740 B, 0f16a9c7-...), del-norte (3905 B, 2cdf6f05-...), atp-2026-mayo (2636 B, d1045031-...) y ADMIN PDF (17068 B, cda93cd0-...)	APROBADO	14/12/2026 11:10	14/12/2026 14:11	feat(supervisor): implementar modulo /gestion/reportes para exportar Informe Alfa 37G SENAPRED con openapi-fetch (H46)
CP-H46-WEB-13	Verificación en vivo de control RBAC (401 / 403) y validaciones de entrada (400 / 404) en GET /api/reportes/senapred/alfa37g (CA-6)	Seguridad / API	API HTTP	Crítica	sgrai-api activo en :3001 con usuario callcenter@valdivia.cl y supervisor@valdivia.cl	Peticiones curl sin token (401), con JWT Call Center (403), rango >366 días / fechaDesde > fechaHasta / formato=xlsx (400) y UUIDs inexistentes (404)	API responde 401, 403 (reportes:senapred:exportar), 400 con arreglo errors y 404 según contrato	Todas las respuestas (401, 403, 400 y 404) re-validadas en vivo contra :3001 en Re-Test	APROBADO	14/12/2026 11:10	14/12/2026 14:11	feat(supervisor): implementar modulo /gestion/reportes para exportar Informe Alfa 37G SENAPRED con openapi-fetch (H46)
CP-H46-WEB-14	Verificación estática integral (eslint, typecheck, next/font/google), build de producción (56/56 rutas) y regresión Vitest (207/207 archivos)	Calidad / Build / Regresión	Repositorio	Crítica	Repositorio sgrai-web en rama feature/h46-exportar-reporte-senapred tras correcciones e integración con develop	grep -rn "next/font/google" src, npm run lint, rm -rf .next && npx next typegen --webpack && npx tsc --noEmit && npm run build, npm test -- --run	0 imports Google Fonts, 0 errores/warnings ESLint, 0 errores TS, 56/56 rutas compiladas y 207/207 archivos (1623/1623 tests) aprobados en corrida estándar	Confirmado en Re-Test: OK: sin Google Fonts, eslint (0/0), tsc (0), next build (56/56 en 13.5 s) y 207/207 archivos (1623/1623 tests) en 39.34 s	APROBADO	14/12/2026 11:10	14/12/2026 14:11	fix(supervisor): resolver observaciones QA H46 (RBAC ADMIN, precarga URL, erroresCampo, Heading y tests)
CP-H46-WEB-15	Cobertura unitaria dedicada de usePuedeExportarSenapred (Fail-Closed / ADMIN), helpers resolverRangoInicialReporteSenapred y botón Exportar Alfa 37G en /gestion/dashboard	Pruebas Unitarias / RBAC	Hook / Tipos / Página	Alta	Suites unitarias agregadas/ampliadas tras el rechazo inicial	usePuedeExportarSenapred.test.tsx (3), reportesSenapred.test.ts (3) y DashboardPage.test.tsx (BUG-H46-WEB-02 / BUG-H46-WEB-05)	Bloqueo estricto durante carga o ausencia de sesión, acceso ADMIN con permisos: [], normalización de fechaHasta aislado y preservación de filtros H51 en botón del Dashboard	usePuedeExportarSenapred.test.tsx (3/3), reportesSenapred.test.ts (3/3) y DashboardPage.test.tsx (5/5) ejecutados y aprobados en Re-Test	APROBADO	14/12/2026 14:11	-	fix(supervisor): resolver observaciones QA H46 (RBAC ADMIN, precarga URL, erroresCampo, Heading y tests)
````

---

## 5. Guía de Ejecución Paso a Paso (Casos 100% Replicables — Re-Test)

### 5.1. Auditoría Gitflow contra `origin/develop` (`BUG-H46-WEB-01`)

```bash
git rev-list --left-right --count origin/develop...HEAD
git merge-tree --write-tree origin/develop HEAD
```

**Salida real obtenida en Auditoría Inicial (`14/12/2026 11:10`):**
```text
110	10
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

**Salida real obtenida en Re-Test (`14/12/2026 14:11`):**
```text
0	35
MERGE_TREE=CLEAN
```

---

### 5.2. Pruebas Automatizadas en Vitest (`HU-46`, `BUG-H46-WEB` y Regresión Global)

#### Comando 1: Ejecución focalizada con filtros `-t "H46"` y `-t "BUG-H46-WEB"`
```bash
npm test -- --run -t "H46"
npm test -- --run -t "BUG-H46-WEB"
```

**Evidencia real obtenida en Re-Test (`14/12/2026 14:11`):**
```text
# -t "H46"
 Test Files  5 passed | 202 skipped (207)
      Tests  17 passed | 1606 skipped (1623)

# -t "BUG-H46-WEB"
 Test Files  4 passed | 203 skipped (207)
      Tests  9 passed | 1614 skipped (1623)
   Duration  26.76s
```

#### Comando 2: Ejecución de las 7 suites asociadas a HU-46
```bash
npm test -- --run \
  src/services/__tests__/reportesService.test.ts \
  src/types/__tests__/reportesSenapred.test.ts \
  src/hooks/__tests__/usePuedeExportarSenapred.test.tsx \
  src/components/supervisor/reportes/__tests__/ReportesSenapredPage.test.tsx \
  src/components/supervisor/dashboard/__tests__/DashboardPage.test.tsx \
  src/components/gestion/__tests__/GestionComponents.test.tsx \
  src/components/layout/__tests__/AppSidebar.test.tsx
```

**Evidencia real obtenida en Re-Test (`14/12/2026 14:11`):**
```text
 ✓ src/services/__tests__/reportesService.test.ts (3 tests) 15ms
 ✓ src/types/__tests__/reportesSenapred.test.ts (3 tests) 16ms
 ✓ src/hooks/__tests__/usePuedeExportarSenapred.test.tsx (3 tests) 28ms
 ✓ src/components/gestion/__tests__/GestionComponents.test.tsx (10 tests) 367ms
 ✓ src/components/layout/__tests__/AppSidebar.test.tsx (13 tests) 573ms
 ✓ src/components/supervisor/reportes/__tests__/ReportesSenapredPage.test.tsx (7 tests) 598ms
 ✓ src/components/supervisor/dashboard/__tests__/DashboardPage.test.tsx (5 tests) 688ms

 Test Files  7 passed (7)
      Tests  44 passed (44)
   Duration  2.17s
```
*(Nota: `ReportesSenapredPage.test.tsx` finalizó con `0` warnings `act(...)`. Los warnings `act(...)` observados en consola corresponden únicamente a la prueba preexistente de H45 en `DashboardPage.test.tsx > sincroniza URLSearchParams al seleccionar el preset Trimestre y al limpiar filtros`.)*

#### Comando 3: Regresión completa de Vitest (`207` archivos)
```bash
npm test -- --run
```

**Evidencia real obtenida en Re-Test (`14/12/2026 14:11`):**
```text
 Test Files  207 passed (207)
      Tests  1623 passed (1623)
   Duration  39.34s
```

---

### 5.3. Análisis Estático, Validación de Fuentes y Estándares, Build y Contrato OpenAPI

```bash
grep -rn "next/font/google" src || echo "OK: sin Google Fonts"
grep -n "<h3" src/components/supervisor/reportes/FormularioInformeAlfa.tsx || echo "OK: sin h3 nativos"

npx eslint \
  src/app/\(gestion\)/gestion/reportes/page.tsx \
  src/app/\(gestion\)/gestion/dashboard/page.tsx \
  src/components/supervisor/reportes/ \
  src/components/supervisor/dashboard/__tests__/DashboardPage.test.tsx \
  src/components/gestion/GestionModulosGrid.tsx \
  src/components/gestion/__tests__/GestionComponents.test.tsx \
  src/context/SimulatedSessionContext.tsx \
  src/hooks/usePuedeExportarSenapred.ts \
  src/hooks/__tests__/usePuedeExportarSenapred.test.tsx \
  src/services/reportesService.ts \
  src/services/__tests__/reportesService.test.ts \
  src/services/seguridadService.ts \
  src/types/reportesSenapred.ts \
  src/types/__tests__/reportesSenapred.test.ts \
  src/types/seguridad.ts

npm run lint
rm -rf .next && npx next typegen --webpack && npx tsc --noEmit && npm run build

npx openapi-typescript http://localhost:3001/openapi.json -o /tmp/openapi-live.d.ts && \
  diff -u src/types/api-generated.d.ts /tmp/openapi-live.d.ts && \
  rm -f /tmp/openapi-live.d.ts
```

**Resultados reales observados en Re-Test (`14/12/2026 14:11`):**
- `grep -rn "next/font/google" src`: `OK: sin Google Fonts`.
- `grep -n "<h3" src/components/supervisor/reportes/FormularioInformeAlfa.tsx`: `OK: sin h3 nativos` (`4` instancias sustituidas por `<Heading as="h3" variant="h5" color="charcoal-dark" noMargin>`).
- Verificación Unicode de emojis en componentes, hooks, servicios, tipos y manual H46: `[]` (`0` ocurrencias).
- `npx eslint <módulos H46>` y `npm run lint`: `Exit code: 0` (`0` errores, `0` warnings).
- `rm -rf .next && npx next typegen --webpack && npx tsc --noEmit`: `Exit code: 0` (`0` errores de tipos).
- `npm run build`: `✓ Compiled successfully in 13.5s`, `✓ Finished TypeScript in 8.8s`, `✓ Generating static pages using 15 workers (56/56)` incluyendo `/gestion/reportes`, `/gestion/dashboard`, `/gestion/supervisor/incidentes`, `/gestion/supervisor/mapa` y `/gestion/supervisor/misiones`.
- `openapi-typescript` + `diff -u`: `Exit code: 0` (`0` diferencias frente a `http://localhost:3001/openapi.json`).

---

### 5.4. Validación Contractual en Vivo con cURL (`http://localhost:3001`)

#### Obtención de tokens JWT (`SUPERVISOR`, `ADMIN` y `CALL_CENTER`) y detalle de rol `ADMIN` (`BUG-H46-WEB-02`)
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
**Respuesta real observada en Re-Test (`14/12/2026`):**
```text
{ total: 39, senapred: true, dashboard: false }
```

#### Escenario A: Exportación oficial para `SUPERVISOR` y `ADMIN` (`200 OK`) + filtros por Delegación y Evento ATP
```bash
curl -sS -D - -o /dev/null \
  "http://localhost:3001/api/reportes/senapred/alfa37g?fechaDesde=2026-10-01&fechaHasta=2026-10-31&formato=pdf" \
  -H "Authorization: Bearer $TOKEN_SUP"

curl -sS -D - -o /dev/null \
  "http://localhost:3001/api/reportes/senapred/alfa37g?fechaDesde=2026-10-01&fechaHasta=2026-10-31&formato=csv" \
  -H "Authorization: Bearer $TOKEN_SUP"

curl -sS -D - -o /dev/null \
  "http://localhost:3001/api/reportes/senapred/alfa37g?fechaDesde=2026-10-01&fechaHasta=2026-10-31&formato=pdf" \
  -H "Authorization: Bearer $TOKEN_ADM"

curl -sS -D - -o /dev/null \
  "http://localhost:3001/api/reportes/senapred/alfa37g?fechaDesde=2026-10-01&fechaHasta=2026-12-14&delegacionId=30000000-0000-4000-8000-000000000001&formato=csv" \
  -H "Authorization: Bearer $TOKEN_SUP"

curl -sS -D - -o /dev/null \
  "http://localhost:3001/api/reportes/senapred/alfa37g?fechaDesde=2026-05-01&fechaHasta=2026-12-14&eventoAtpId=52d1ce84-1122-4f11-981d-2be3d0288493&formato=csv" \
  -H "Authorization: Bearer $TOKEN_SUP"
```
**Cabeceras reales obtenidas en Re-Test (`200 OK`):**
```http
# SUPERVISOR PDF
HTTP/1.1 200 OK
access-control-expose-headers: Content-Disposition, X-Reporte-Auditoria-Id
content-disposition: attachment; filename="informe-alfa-37g-comuna-valdivia-2026-10-01_a_2026-10-31.pdf"
content-length: 17083
content-type: application/pdf
x-reporte-auditoria-id: 260d4089-f761-4705-b39b-722825e8fa9b

# SUPERVISOR CSV
HTTP/1.1 200 OK
access-control-expose-headers: Content-Disposition, X-Reporte-Auditoria-Id
content-disposition: attachment; filename="informe-alfa-37g-comuna-valdivia-2026-10-01_a_2026-10-31.csv"
content-length: 2740
content-type: text/csv; charset=utf-8
x-reporte-auditoria-id: 0f16a9c7-6c3a-4a79-9c64-03ac4f578253

# ADMIN PDF
HTTP/1.1 200 OK
access-control-expose-headers: Content-Disposition, X-Reporte-Auditoria-Id
content-disposition: attachment; filename="informe-alfa-37g-comuna-valdivia-2026-10-01_a_2026-10-31.pdf"
content-length: 17068
x-reporte-auditoria-id: cda93cd0-9901-453b-8ead-ceda0d5a00ed
```
*(Con `delegacionId=30000000-0000-4000-8000-000000000001`: `filename="informe-alfa-37g-del-norte-2026-10-01_a_2026-12-14.csv"`, `content-length: 3905`, `x-reporte-auditoria-id: 2cdf6f05-ed2d-4a5a-bd40-eb584b2bcd63`. Con `eventoAtpId=52d1ce84-1122-4f11-981d-2be3d0288493`: `filename="informe-alfa-37g-atp-2026-mayo-2026-05-01_a_2026-12-14.csv"`, `content-length: 2636`, `x-reporte-auditoria-id: d1045031-aa5d-44db-94e4-2c755146e23a`.)*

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

**Respuestas HTTP/JSON reales obtenidas en Re-Test:**
```json
// 401 Unauthorized (HTTP:401)
{"message":"Se requiere cabecera de autenticación Authorization: Bearer <token>."}

// 403 Forbidden (HTTP:403)
{"message":"No cuenta con el permiso requerido: reportes:senapred:exportar"}

// 400 Bad Request - rango > 366 días (HTTP:400)
{"message":"Parámetros de exportación inválidos.","errors":[{"campo":"fechaHasta","mensaje":"El rango entre fechaDesde y fechaHasta no puede superar los 366 días."}]}

// 400 Bad Request - fechaDesde > fechaHasta (HTTP:400)
{"message":"Parámetros de exportación inválidos.","errors":[{"campo":"fechaDesde","mensaje":"fechaDesde no puede ser posterior a fechaHasta."}]}

// 400 Bad Request - formato inválido (HTTP:400)
{"message":"Parámetros de exportación inválidos.","errors":[{"campo":"formato","mensaje":"El formato de exportación debe ser 'pdf' o 'csv'."}]}

// 404 Not Found - delegación / ATP inexistente (HTTP:404)
{"message":"La delegación municipal '30000000-0000-4000-8000-000000000099' no existe en el sistema."}
{"message":"El Evento ATP '99999999-9999-4999-8999-999999999999' no existe en el sistema."}
```

---

## 6. Matriz de Trazabilidad de Criterios de Aceptación (CA)

| Criterio de Aceptación (CA) | Casos Asociados | Estado QA | Observaciones Técnicas Re-Test |
|---|---|:---:|---|
| **CA-1:** En el módulo de reportes del Supervisor (`/gestion/reportes`), debe existir un formulario para generar el 'Informe Alfa (SENAPRED)'. | `CP-H46-WEB-01`, `CP-H46-WEB-02`, `CP-H46-WEB-03`, `CP-H46-WEB-15`, `BUG-H46-WEB-01`, `BUG-H46-WEB-05` | **Cumple** | La ruta `/gestion/reportes` y `FormularioInformeAlfa` emplean `<Heading>`, quedaron integrados sin conflictos sobre `origin/develop` (`56/56` rutas compiladas) y cumplen los estándares visuales `GEMINI.md` / `AGENTS.md`. |
| **CA-2:** El formulario debe permitir seleccionar: Período (rango de fechas desde / hasta obligatorio), Delegación municipal (opcional) y Evento ATP asociado (opcional). | `CP-H46-WEB-04`, `CP-H46-WEB-05`, `CP-H46-WEB-06`, `CP-H46-WEB-07`, `CP-H46-WEB-15`, `BUG-H46-WEB-03` | **Cumple** | Selectores obligatorios y opcionales operativos; `resolverRangoInicialReporteSenapred`, resincronización por `formKey`, fallback `obtenerEventoAtp`, alerta de catálogo y `Quitar filtro ATP` validados sin regresiones. |
| **CA-3:** Al presionar 'Exportar SENAPRED', el sistema debe llamar a `GET /api/reportes/senapred/alfa37g` y descargar un archivo formateado según el estándar Alfa 37G (PDF o CSV/Excel). | `CP-H46-WEB-08`, `CP-H46-WEB-09`, `CP-H46-WEB-10`, `CP-H46-WEB-11`, `CP-H46-WEB-12`, `BUG-H46-WEB-04` | **Cumple** | Llamada tipada vía `openapi-fetch` con `0` diffs OpenAPI en `:3001`, sin cabecera legacy `'x-user-id'`, descarga Blob PDF/CSV validada, detalle de `erroresCampo` ante HTTP `400` y liberación segura de estado en `finally`. |
| **CA-4:** El documento generado debe consolidar: Resumen comunal de eventos, Catastro de personas y familias afectadas, Detalle de viviendas con daño mayor/menor, Despliegue de recursos tácticos y cuadrillas movilizadas. | `CP-H46-WEB-01`, `CP-H46-WEB-12` | **Cumple** | Re-validado en vivo contra `:3001` en salidas PDF y CSV (Secciones II–V) y descrito en el bloque informativo de `/gestion/reportes`. |
| **CA-5:** Debe registrar auditoría de cada exportación generada (usuario solicitante, fecha y hora, y filtros aplicados). | `CP-H46-WEB-08`, `CP-H46-WEB-09`, `CP-H46-WEB-12` | **Cumple** | La API persiste el registro y retorna `X-Reporte-Auditoria-Id` (UUID), desplegado en la tarjeta de confirmación de `FormularioInformeAlfa` y en la Sección VI del informe. |
| **CA-6:** El endpoint debe requerir el permiso RBAC `reportes:senapred:exportar` (asignado formalmente al rol `SUPERVISOR`). | `CP-H46-WEB-02`, `CP-H46-WEB-03`, `CP-H46-WEB-13`, `CP-H46-WEB-15`, `BUG-H46-WEB-02` | **Cumple** | Validado en vivo (`401`/`403` `CALL_CENTER`, `200 OK` `SUPERVISOR` y `ADMIN`) y en frontend con `usePuedeExportarSenapred` (Fail-Closed + `ADMIN` + `reportes:senapred:exportar`), fallbacks y catálogos completos. |
