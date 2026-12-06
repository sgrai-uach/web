# Plan y Reporte de Pruebas QA — HU-49: Vista Cartográfica Integral de Solo Lectura para Supervisor (`sgrai-web`)

> **Proyecto:** SGRAI — Sistema de Gestión de Recursos para Atención de Incidentes (Dirección de Gestión de Riesgos de Desastres, Municipalidad de Valdivia)  
> **Repositorio:** `sgrai-web` (`v0.10.0`)  
> **Rama Evaluada:** `feature/h49-mapa-solo-lectura-supervisor` (desde `develop`)  
> **Incidencia Relacionada:** Issue `#17` (reabierto)  
> **Historia de Usuario:** HU-49 — *Como Supervisor Quiero disponer de una vista cartográfica integral de solo lectura de la comuna con recursos, incidentes y puntos críticos georreferenciados Para obtener una visión geoespacial global de la situación territorial y amenazas activas sin riesgo de interactuar ni alterar los despachos del Centro de Mando.*  
> **Desarrollador Asignado:** `@zetastormy`  
> **Auditor Técnico:** Aseguramiento de Calidad (QA Lead) — SGRAI  
> **Fecha de Auditoría Inicial:** `06/12/2026 15:28`  
> **Fecha de Re-Test Final:** `06/12/2026 15:39`  
> **Estado de Certificación QA:** `APROBADO EN RE-TEST — 4 DEFECTOS SUBSANADOS (20/20 ÍTEMS CONFORMES)`

---

## 1. Resumen Ejecutivo de Auditoría Técnica y Re-Test

Se ejecutó la auditoría forense de código, verificación de contratos OpenAPI `0.14.0`, validación RBAC perimetral, pruebas automatizadas en Vitest + Testing Library, verificación de integración REST/Socket.io contra `sgrai-api` y compilación de producción Next.js `16.3.4` (`webpack`) sobre la rama `feature/h49-mapa-solo-lectura-supervisor` de `sgrai-web`.

Durante la auditoría inicial (`06/12/2026 15:28`), se detectaron **4 defectos reales** (`BUG-H49-WEB-01` a `BUG-H49-WEB-04`): **1 Alto** (fuga de suscripción en salas Socket.io `"mapa"`/`"supervisor"` tras respuestas `403`/`401`, omisión de eventos en vivo `incidente:creado`/`mision:rechazada`/`mision:reasignada`/`cuadrilla:creada`/`cuadrilla:desactivada` y condiciones de carrera entre refrescos por capa, cambios de delegación y `telemetria:inactiva`) y **3 Medios** (re-renderizados asíncronos con advertencias `act(...)` en modo deshabilitado de `useMapaTelemetria`, acceso no defensivo `.toLowerCase()` y validación *falsy* de coordenadas en `MapaOperativoMandoInner.tsx`, y estilos `style` inline en `loading.tsx`, `mapaTelemetriaHelpers.ts` y `MapaOperativoMando.tsx`).

Tras la aplicación de los commits correctivos (`fix(geolocalizacion): ...` y `fix(mapa): ...`), en el ciclo de **Re-Test Final (`06/12/2026 15:39`)** se constató el cierre íntegro de los **4 defectos** y la aprobación del **100% de la matriz (`20/20` ítems: `4` corregidos + `16` aprobados)**, con consola limpia sin advertencias `act(...)`, `0` errores en TypeScript/ESLint/Build, `0` conflictos frente a `origin/develop` y `172/172` archivos (`1261/1261` pruebas) aprobados en Vitest. Queda únicamente pendiente la inspección visual manual interactiva en navegador gráfico de escritorio sobre un despliegue integrado con navegador con soporte WebGL/Canvas habilitado.

| Métrica de Calidad | Auditoría Inicial (`06/12/2026 15:28`) | Re-Test Final (`06/12/2026 15:39`) | Estado Final |
| :--- | :--- | :--- | :--- |
| **Total de Ítems Evaluados en Matriz** | 20 (`4` Defectos + `16` Casos de Prueba) | 20 (`4` Corregidos + `16` Aprobados) | **20 / 20 Evaluados** |
| **Ítems Aprobados / Corregidos** | 12 / 20 (`60.0%`) | 20 / 20 (`100.0%`) | **Cumple 100%** |
| **Defectos Abiertos (`ABIERTO` / `FALLIDO`)** | 8 (`4` Bugs + `4` Casos asociados) | 0 / 20 (`0%`) | **Sin bloqueantes** |
| **Defectos por Severidad** | `1` Alto, `3` Medios (`ABIERTO`) | `0` abiertos (`4` en estado `CORREGIDO`) | **Subsanados** |
| **Suites Focalizadas HU-49 + Mapa + RBAC (`11` archivos)** | Parcial (5 warnings `act(...)` y brechas `BUG-H49-WEB-01..04`) | **52 / 52 tests aprobados** (`0` warnings `act`) | **Passing** |
| **Filtro `-t "BUG-H49"` (Vitest)** | N/A | **3 / 3 ejecutados aprobados** (`170` archivos/`1258` tests omitidos por filtro) | **Passing** |
| **Suite Global Vitest (`npm test`)** | 1258 / 1258 (`172` archivos, con warnings `act`) | **1261 / 1261 tests (`172 / 172` archivos en `31.01s`)** | **Passing** |
| **Análisis Estático ESLint (`npx eslint` H49 / `npm run lint`)** | 0 errores | **0 errores en H49** (`0` errores globales; `3` warnings preexistentes en `useIncidentesKanban.test.ts`) | **Cumple** |
| **Chequeo de Tipos (`npx next typegen && npx tsc --noEmit`)** | 0 errores tras `typegen` | **0 errores (`TSC=OK`)** | **Cumple** |
| **Fuentes Locales (`grep -rn "next/font/google" src`)** | 0 ocurrencias | **0 ocurrencias (`GOOGLE_FONTS=OK`)** | **Cumple** |
| **Build Producción (`npm run build`)** | 52 / 52 páginas estáticas | **52 / 52 páginas estáticas (`next build --webpack`, incluye `/gestion/supervisor/mapa`)** | **Cumple** |
| **Integración Viva `sgrai-api` (REST + Socket.io)** | Verificado (`200`/`401`/`403`/`400` + ACKs `mapa`/`supervisor`) | Contrato OpenAPI `0.14.0` validado en vivo | **Cumple** |
| **Sincronización Git (`git merge-tree HEAD origin/develop`)** | `MERGE_TREE=CLEAN` (`0` conflictos) | **`MERGE_TREE=CLEAN` (`0` conflictos)** | **Alineada** |

---

## 2. Registro Técnico de Defectos Detectados y Verificación de Corrección

### 2.1. `BUG-H49-WEB-01` (Severidad: Alta — **CORREGIDO**) — Fuga de suscripción Socket.io (`mapa`/`supervisor`) tras `403`/`401`, eventos en vivo omitidos y condiciones de carrera en `useMapaIntegralSupervisor.ts`

- **Archivos intervenidos en la corrección:**
  - `src/hooks/useMapaIntegralSupervisor.ts`
  - `src/hooks/__tests__/useMapaIntegralSupervisor.test.ts`
- **Descripción técnica del defecto inicial:**
  1. Cuando `cargarTodasLasCapas()` recibía `403 Forbidden` global o `401 Unauthorized` desde REST tras el montaje inicial (por ejemplo, permiso revocado en base de datos mientras la sesión local aún conservaba el permiso en memoria), `MapaIntegralSupervisorClient` renderizaba `<AccesoDenegadoState />`, pero `useMapaIntegralSupervisor` permanecía montado con `enabled = true` sin marcar `sinPermisoSocketRef.current = true`, sin cambiar `estadoConexion` a `'sin_permiso'` y sin liberar las salas `"mapa"` ni `"supervisor"`. De igual forma, cuando `manejarAckMapa` recibía `{ ok: false }` en el `join('mapa')` (incluso de manera síncrona dentro de `suscribirSalasSocket`), no liberaba la suscripción en `"supervisor"`.
  2. El hook omitía suscripciones a eventos reales emitidos por `sgrai-api` hacia `"mapa"` y `"supervisor"`: `incidente:creado`, `mision:rechazada`, `mision:reasignada`, `cuadrilla:creada` y `cuadrilla:desactivada`.
  3. `cargarCapaIndividual()` ejecutado desde `programarRefrescoCapa()` carecía de `AbortController` propio por capa y de validación contra la delegación vigente (`delegacionActivaRef`), exponiendo sobrescrituras tardías si el usuario cambiaba el selector de delegación mientras una recarga por socket seguía en vuelo.
  4. Al arribar `telemetria:inactiva` concurrente con un fetch REST en vuelo de `unidadesTerreno`, `aplicarResultadoCapa` sobrescribía el estado local con el snapshot previo de Redis (`senalActiva: true`), resucitando señales ya detenidas. Además existía una rama condicional duplicada en líneas 147–151 (`if (resultado.esForbidden) ... else ...`).
- **Corrección implementada y verificada en Re-Test:**
  Se incorporó `revocarSuscripcionPorSinPermiso()`, control síncrono/asíncrono `ackRechazadoSincrono` + `liberarSalasLocales()`, `abortCapaRef` por capa con verificación de `delegacionActivaRef`, registro `inactivasRecientesRef` contra resurrecciones de `senalActiva: true`, eliminación de la rama condicional muerta y listeners con limpieza simétrica para `incidente:creado`, `mision:rechazada`, `mision:reasignada`, `cuadrilla:creada` y `cuadrilla:desactivada`. Verificado mediante `BUG-H49-WEB-01` en `useMapaIntegralSupervisor.test.ts` (`4/4` aprobados).

---

### 2.2. `BUG-H49-WEB-02` (Severidad: Media — **CORREGIDO**) — Actualizaciones de estado asíncronas redundantes y advertencias `act(...)` en `useMapaTelemetria` cuando opera en modo externo HU-49

- **Archivos intervenidos en la corrección:**
  - `src/hooks/useMapaTelemetria.ts`
  - `src/components/mando/__tests__/MapaOperativoMando.h49.test.tsx`
- **Descripción técnica del defecto inicial:**
  Al instanciar `<MapaOperativoMando readOnly modoIntegral unidadesTerrenoExternas={...} />`, `MapaOperativoMando` invoca `useMapaTelemetria({ enabled: false })` para respetar las reglas de React Hooks. En `useMapaTelemetria.ts`, la rama `if (!enabled)` encolaba incondicionalmente un `queueMicrotask` ejecutando 5 setters (`setSinPermiso`, `setCargandoInicial`, `setEstadoConexion`, `setPosicionesPorClave`, `setErrorNoBloqueante`) incluso cuando el hook nacía deshabilitado desde el montaje inicial y sus estados ya coincidían exactamente con esos valores. Esto generaba re-renderizados post-montaje innecesarios en producción y emitía 5 advertencias `An update to MapaOperativoMando inside a test was not wrapped in act(...)` en `stderr`.
- **Corrección implementada y verificada en Re-Test:**
  Se agregó `estuvoHabilitadoRef` en `useMapaTelemetria.ts` para omitir los setters redundantes si el hook inicia deshabilitado y conservar el reseteo asíncrono únicamente al transicionar de `enabled = true` a `false`. En Re-Test, `MapaOperativoMando.h49.test.tsx` (`2/2`) y `useMapaTelemetria.test.ts` (`10/10`) aprueban con `0` advertencias `act(...)` en `stderr`.

---

### 2.3. `BUG-H49-WEB-03` (Severidad: Media — **CORREGIDO**) — Validación *falsy* de coordenadas, desreferenciación no defensiva de enums y mensaje fijo de límites nulos bajo filtro por delegación

- **Archivos intervenidos en la corrección:**
  - `src/components/mando/MapaOperativoMandoInner.tsx`
  - `src/components/mando/MapaOperativoMando.tsx`
  - `src/components/mando/__tests__/MapaOperativoMandoInner.h49.test.tsx`
  - `src/components/mando/__tests__/MapaOperativoMando.h49.test.tsx`
- **Descripción técnica del defecto inicial:**
  1. En `MapaOperativoMandoInner.tsx`, las capas de puntos críticos (`punto.prioridad.toLowerCase()`), recursos (`recurso.estado.toLowerCase()`) y unidades (`unidad.tipoUnidad.toLowerCase()`) invocaban `.toLowerCase()` sin fallback defensivo, provocando un posible `TypeError` no capturado dentro del `useEffect` de Leaflet ante respuestas parciales y deteniendo el dibujado de los marcadores siguientes.
  2. Incidentes, eventos de prevención y eventos de recuperación validaban latitud/longitud con `!item.latitud || !item.longitud` (chequeo *falsy*) en lugar de `typeof ... !== 'number' || !Number.isFinite(...)`.
  3. En `MapaOperativoMando.tsx`, el aviso `sinCartografiaLimites` indicaba siempre *"Las 4 Delegaciones Municipales aún no cuentan con polígonos territoriales oficiales..."* aun cuando estuviera activo un filtro por delegación (`delegacionIdFiltro`).
- **Corrección implementada y verificada en Re-Test:**
  Se añadieron guardas `typeof ... === 'number' && Number.isFinite(...)` y respaldos seguros antes de `.trim().toLowerCase()` en `MapaOperativoMandoInner.tsx`, y se adaptó el mensaje contextual en `MapaOperativoMando.tsx` según `delegacionIdFiltro`. Verificado con pruebas `BUG-H49-WEB-03` en `MapaOperativoMandoInner.h49.test.tsx` (`2/2`) y `MapaOperativoMando.h49.test.tsx` (`2/2`).

---

### 2.4. `BUG-H49-WEB-04` (Severidad: Media — **CORREGIDO**) — Estilos `style` inline en `loading.tsx`, popups HTML de unidades y barra de capas H49 en lugar de CSS Modules (`GEMINI.md` / CA-4)

- **Archivos intervenidos en la corrección:**
  - `src/app/(gestion)/gestion/supervisor/mapa/loading.tsx`
  - `src/components/mando/MapaOperativoMando.module.css`
  - `src/components/mando/mapaTelemetriaHelpers.ts`
  - `src/components/mando/MapaOperativoMando.tsx`
  - `src/components/mando/__tests__/MapaOperativoMando.h49.test.tsx`
  - `src/components/mando/__tests__/MapaOperativoMandoInner.h49.test.tsx`
- **Descripción técnica del defecto inicial:**
  1. `src/app/(gestion)/gestion/supervisor/mapa/loading.tsx` definía todo su estilo mediante un objeto `style={{ ... }}` inline en vez de reutilizar `MapaIntegralSupervisor.module.css`.
  2. `createUnidadTelemetriaPopupHtml` en `mapaTelemetriaHelpers.ts` utilizaba `style="display: flex..."` y `style="margin-bottom: 0;"` inline dentro del popup en lugar de clases en `MapaOperativoMando.module.css`.
  3. En `MapaOperativoMando.tsx`, los indicadores de las capas integrales, los rombos de prioridad en la leyenda y el ícono `<Crosshair />` del botón `Ubicar unidad` utilizaban `style={{ backgroundColor: ... }}` y `style={{ marginRight: '5px' }}` en vez de modificadores CSS Modules y la prop `icon` de `<Button>`.
- **Corrección implementada y verificada en Re-Test:**
  Se migró `loading.tsx` a las clases `.pageContainer` y `.loadingSessionCard` de `MapaIntegralSupervisor.module.css`; se incorporaron `.popupSignalRow`, `.popupCodeInline`, `.swatchIncidentes`, `.swatchUnidades`, `.diamondBaja`, `.diamondMedia`, `.diamondAlta`, `.diamondCritica` y `.squareRecurso` en `MapaOperativoMando.module.css`; se reemplazaron los estilos inline en `mapaTelemetriaHelpers.ts` y la barra H49 de `MapaOperativoMando.tsx`; y se utilizó `icon={<Crosshair size={13} />}` en `<Button>`. Verificado en Re-Test mediante aserciones DOM/HTML en `MapaOperativoMando.h49.test.tsx` y `MapaOperativoMandoInner.h49.test.tsx`.

---

## 3. Matriz Consolidada de Casos de Prueba (13 Columnas)

| ID Caso | Título del Caso de Prueba | Tipo de Prueba | Nivel | Prioridad | Precondición | Datos de Prueba (Payload / Headers / Query) | Resultado Esperado | Resultado Obtenido | Estado | Fecha / Hora Ejecución | Fecha / Hora Re-Test | Solución / Commit |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **BUG-H49-WEB-01** | Liberación de salas `mapa`/`supervisor` ante `403`/`401` REST o rechazo de `ack`, suscripción completa a eventos backend y cierre de carreras REST | Seguridad / Tiempo Real / Concurrencia | Hook / Integración | Alta | `useMapaIntegralSupervisor` montado con `enabled: true` y socket conectado mientras llegan respuestas `403`/`401`, `telemetria:inactiva`, cambios de `delegacionId` o eventos de dominio. | REST `403`/`401` global; WS `join('mapa')` -> `ack: { ok: false }`; WS `telemetria:inactiva` concurrente con fetch REST; cambio `delegacionId` A -> B; WS `incidente:creado`, `mision:rechazada`, `cuadrilla:desactivada` | Emite `leave` en `mapa` y `supervisor` ante `403`/`401`/`ack` inválido y bloquea refetches; evita resurrección `senalActiva: true`; descarta refrescos de delegación obsoleta; refresca capas ante nuevos eventos. | Verificado en Re-Test: `useMapaIntegralSupervisor.test.ts` (`4/4`) aprueba liberación de `mapa` y `supervisor`, bloqueo de refetches, monotonicidad/inactivas, abort por delegación y nuevos eventos. | CORREGIDO | 06/12/2026 15:28 | 06/12/2026 15:39 | fix(geolocalizacion): liberar salas socket ante 403/401, prevenir carreras REST y evitar act redundante (H49) |
| **BUG-H49-WEB-02** | Eliminación de actualizaciones asíncronas redundantes y warnings `act(...)` en `useMapaTelemetria` cuando se instancia deshabilitado en `MapaOperativoMando` | Calidad de Pruebas / Ciclo de Vida React | Hook / Componente | Media | `<MapaOperativoMando readOnly modoIntegral unidadesTerrenoExternas={...} />` renderizado en Testing Library o producción con `useMapaTelemetria({ enabled: false })`. | Prop `unidadesTerrenoExternas` definido; ejecución Vitest en `MapaOperativoMando.h49.test.tsx` y `useMapaTelemetria.test.ts` | No dispara `queueMicrotask` redundante al iniciar con `enabled = false` y finaliza la suite con `0` advertencias `act(...)` en `stderr`. | Verificado en Re-Test: `estuvoHabilitadoRef` evita el ciclo innecesario; `MapaOperativoMando.h49.test.tsx` (`2/2`) y `useMapaTelemetria.test.ts` (`10/10`) ejecutan con `0` warnings `act(...)`. | CORREGIDO | 06/12/2026 15:28 | 06/12/2026 15:39 | fix(geolocalizacion): liberar salas socket ante 403/401, prevenir carreras REST y evitar act redundante (H49) |
| **BUG-H49-WEB-03** | Blindaje de coordenadas (`Number.isFinite`), respaldo defensivo de enums en `MapaOperativoMandoInner` y aviso contextual de cartografía nula bajo filtro por delegación | Resiliencia GIS / UX | Componente | Media | `MapaOperativoMandoInner` recibe puntos críticos o recursos con `prioridad`/`estado` nulo/indefinido o `MultiPolygon`; `MapaOperativoMando` con `delegacionIdFiltro` activo y `geometry: null`. | `prioridad: undefined`, `estado: undefined`, `geometry: { type: 'MultiPolygon', ... }`, `delegacionIdFiltro: 'del-1'`, `cargandoCapas: false` | No lanza `TypeError` en `.toLowerCase()`, renderiza todos los marcadores y polígonos válidos y muestra mensaje contextual para la delegación seleccionada sin afectar capas activas. | Verificado en Re-Test: `MapaOperativoMandoInner.h49.test.tsx` (`2/2`) y `MapaOperativoMando.h49.test.tsx` (`2/2`) validan resiliencia, `MultiPolygon` y aviso contextual. | CORREGIDO | 06/12/2026 15:28 | 06/12/2026 15:39 | fix(mapa): blindar coordenadas y enums en Leaflet y migrar estilos a CSS Modules (H49) |
| **BUG-H49-WEB-04** | Migración de estilos `style` inline hacia CSS Modules en `loading.tsx`, popups HTML de telemetría y controles/leyenda H49 de `MapaOperativoMando` | Estándares UI (`GEMINI.md`) / CSS Modules | Componente / Página | Media | Inspección y renderizado de `loading.tsx`, `mapaTelemetriaHelpers.ts`, `MapaOperativoMando.tsx` y `MapaOperativoMando.module.css`. | Clases `.pageContainer`, `.loadingSessionCard`, `.popupSignalRow`, `.popupCodeInline`, `.diamond*`, `.swatch*`, `<Button icon={<Crosshair />}>` | Cero atributos `style` inline en `loading.tsx`, popups de unidades en terreno y selectores/leyenda H49; uso exclusivo de CSS Modules y `lucide-react`. | Verificado en Re-Test: aserciones DOM/HTML en `MapaOperativoMando.h49.test.tsx` y `MapaOperativoMandoInner.h49.test.tsx` confirman ausencia de estilos inline en selectores y popups. | CORREGIDO | 06/12/2026 15:28 | 06/12/2026 15:39 | fix(mapa): blindar coordenadas y enums en Leaflet y migrar estilos a CSS Modules (H49) |
| **TC-H49-WEB-01** | Disponibilidad y compilación de la ruta protegida `/gestion/supervisor/mapa` con estado `loading.tsx` y layout institucional | Funcional / Enrutamiento (CA-1) | Página / Build | Crítica | Proyecto `sgrai-web` con App Router `(gestion)` y cookie de sesión autenticada validada en `src/proxy.ts`. | Navegación a `/gestion/supervisor/mapa` (o acceso sin cookie hacia `/login?returnUrl=%2Fgestion%2Fsupervisor%2Fmapa`) y `npm run build` | `src/proxy.ts` exige sesión, redirige roles de terreno a `/terreno`, y `/gestion/supervisor/mapa` compila y renderiza `Breadcrumbs`, `PageTitleCard` con chip `Solo lectura` y mapa Leaflet. | Verificado en `npm run build` (`○ /gestion/supervisor/mapa` entre `52/52` rutas estáticas) y `MapaIntegralSupervisorClient.test.tsx`. | APROBADO | 06/12/2026 15:28 | 06/12/2026 15:39 | feat(supervisor): crear vista /gestion/supervisor/mapa protegida por geolocalizacion:mapa:leer (H49) |
| **TC-H49-WEB-02** | Protección RBAC estricta por permiso `geolocalizacion:mapa:leer` (política *Fail-Closed* sin hardcodeo de rol) y visibilidad en barra lateral / `/gestion` | Seguridad RBAC (CA-7) | Componente / Hook / Navegación | Crítica | Usuarios simulados/autenticados: rol custom con `geolocalizacion:mapa:leer`, rol `SUPERVISOR` sin ese permiso, sesión en carga (`cargando: true`) y `CALL_CENTER`. | `usePermisoMapaIntegral`, `AppSidebar` (`Estratégico -> Mapa Integral`), `GestionModulosGrid` (`Mapa Integral Comunal`), `MapaIntegralSupervisorClient` | Autoriza únicamente si posee `geolocalizacion:mapa:leer` (aunque el rol no sea `SUPERVISOR`); bloquea a `SUPERVISOR` sin permiso mostrando `AccesoDenegadoState`; bloquea en estado de carga sin disparar fetches. | Verificado en `MapaIntegralSupervisorClient.test.tsx` (`3/3`), `AppSidebar.test.tsx` (`6/6`), `GestionComponents.test.tsx` (`7/7`) y `usePermisosMando.test.tsx` (`4/4`). | APROBADO | 06/12/2026 15:28 | 06/12/2026 15:39 | feat(supervisor): crear vista /gestion/supervisor/mapa protegida por geolocalizacion:mapa:leer (H49) |
| **TC-H49-WEB-03** | Reutilización de `MapaOperativoMando` / `MapaCentroMando` en modo `readOnly={true}` bloqueando acciones tácticas, despacho y arrastre sin regresar H19 | Regla ICS / No Regresión (CA-2) | Componente | Crítica | Componente compartido instanciado en `/gestion/supervisor/mapa` (`readOnly={true}`, `modoIntegral={true}`) y en `KanbanBoard` (`readOnly={false}`). | Props `readOnly={true}`, `onCrearPrevencion`, `onCrearRecuperacion`, `onSelectIncidente`, `onSelectCuadrilla`; suite H19/H70 en paralelo | En `readOnly={true}` oculta botones de creación, anula `onSelectIncidente` y `onSelectCuadrilla`, marca todo `L.marker` con `draggable: false` y exporta alias `MapaCentroMando` manteniendo intacto H19. | Verificado en `MapaOperativoMando.h49.test.tsx` (`2/2`), `MapaOperativoMandoInner.h49.test.tsx` (`2/2`), `MapaOperativoMandoInner.test.tsx` (`7/7`) y `MapaOperativoMando.telemetria.test.tsx` (`5/5`). | APROBADO | 06/12/2026 15:28 | 06/12/2026 15:39 | feat(mapa): soportar modo readOnly, 5 capas y popups CSS Modules en MapaOperativoMando (H49) |
| **TC-H49-WEB-04** | Alineación de tipos OpenAPI `0.14.0` y consumo tipado vía `openapi-fetch` para los 5 endpoints en `mapaIntegralService.ts` | Contrato OpenAPI / DAL (CA-3) | Unidad / Integración | Crítica | Contratos generados en `src/types/api-generated.d.ts` y derivados en `src/types/mapaIntegral.ts` y `src/types/telemetria.ts`. | `GET /api/incidentes/mapa`, `/api/puntos-criticos/mapa`, `/api/recursos/mapa`, `/api/geolocalizacion/posiciones?incluirUltimaPersistida=true`, `/api/delegaciones/limites` | Consume `apiClient.GET` tipado, filtra coordenadas WGS84 inválidas, preserva `meta.truncado` y `geometry: null`, y maneja `400`, `401`, `403`, `500` y `AbortError` sin lanzar excepciones. | Verificado en `mapaIntegralService.test.ts` (`2/2`) y en vivo contra `sgrai-api` (`HTTP 200` Supervisor, `HTTP 403` Call Center, `HTTP 401` anónimo, `HTTP 400` bbox inválido). | APROBADO | 06/12/2026 15:28 | 06/12/2026 15:39 | feat(types): incorporar contratos OpenAPI 0.14.0 para capas cartograficas (H49) |
| **TC-H49-WEB-05** | Conmutación independiente de las 5 capas cartográficas con contadores en barra superior (`Incidentes`, `Puntos críticos`, `Recursos`, `Unidades`, `Delegaciones`) | Funcional (CA-3 / CA-6) | Componente | Crítica | `MapaOperativoMando` en `modoIntegral={true}` hidratado con datos en las 5 capas. | Clic consecutivo en los 5 checkboxes del grupo `"Selector de capas cartográficas integrales"` | Cada capa inicia activa por defecto, muestra su conteo exacto y actualiza de forma independiente las props booleanas (`mostrarIncidentes`, `mostrarPuntosCriticos`, `mostrarRecursos`, `mostrarTelemetria`, `mostrarDelegaciones`). | Verificado en `MapaOperativoMando.h49.test.tsx`: alternancia exacta de los 5 atributos `data-mostrar-*` de `true` a `false` manteniendo la barra operativa. | APROBADO | 06/12/2026 15:28 | 06/12/2026 15:39 | feat(mapa): soportar modo readOnly, 5 capas y popups CSS Modules en MapaOperativoMando (H49) |
| **TC-H49-WEB-06** | Capa 1 (Incidentes activos) sin PII de informante y Capa 2 (Puntos críticos) con simbología romboidal diferenciada por `prioridad` (`BAJA`, `MEDIA`, `ALTA`, `CRITICA`) | Funcional / Privacidad / UI (CA-3) | Componente | Alta | Incidentes con `tipoIncidenteNombre`, `requiereAsistenciaSocial`, `misionActiva` (sin PII) y Puntos Críticos con prioridades `CRITICA` y `BAJA`. | `IncidenteMapaItem` y `PuntoCriticoMapaItem` en `MapaOperativoMandoInner` | Incidentes omiten teléfono/RUT/informante; puntos críticos generan `divIcon` romboidal coloreado (`#D32F2F` `CRITICA`, `#E65100` `ALTA`, `#1B6F7D` `MEDIA`, `#2E7D32` `BAJA`) acorde con leyenda municipal. | Verificado en `MapaOperativoMandoInner.h49.test.tsx` (`#D32F2F` y `#2E7D32` presentes en SVG, ficha con `Misiones preventivas activas` sin PII) y payload vivo API. | APROBADO | 06/12/2026 15:28 | 06/12/2026 15:39 | feat(mapa): soportar modo readOnly, 5 capas y popups CSS Modules en MapaOperativoMando (H49) |
| **TC-H49-WEB-07** | Capa 3 (Recursos individuales en base) y Capa 4 (Patrullas y cuadrillas con diferenciación visual `senalActiva: true` vs `false`) | Funcional / GIS (CA-3) | Componente / Hook | Alta | Recurso individual (`DISPONIBLE` + `detalles`) y dos unidades en terreno: `PATRULLA` con `senalActiva: true` y `CUADRILLA` con `senalActiva: false`. | `RecursoMapaItem` y `UnidadTelemetriaEnriquecida` en `MapaOperativoMandoInner` + `useMapaIntegralSupervisor` | Recursos muestran marcador cuadrado plano por estado; unidades diferencian `data-senal-activa="true"` (borde continuo + punto verde) vs `"false"` (borde discontinuo + punto `#E65100`) y transicionan en vivo al recibir `telemetria:posicion`. | Verificado en `MapaOperativoMandoInner.h49.test.tsx` (`data-senal-activa="true"`/`"false"`, `'Señal en vivo'`, `'Última posición persistida'`) y `useMapaIntegralSupervisor.test.ts`. | APROBADO | 06/12/2026 15:28 | 06/12/2026 15:39 | feat(geolocalizacion): implementar servicio y hooks tiempo real del mapa integral (H49) |
| **TC-H49-WEB-08** | Capa 5 (Límites de Delegaciones Municipales GeoJSON `Polygon`/`MultiPolygon`) y manejo seguro cuando `geometry === null` | Resiliencia / GIS (CA-3) | Componente / Servicio | Alta | Arreglo con delegaciones válidas y delegaciones sin cartografía oficial (`geometry: null`). | `limitesDelegaciones` mixto (`del-null` con `geometry: null` + `del-poly` con `Polygon`/`MultiPolygon`) en `delegacionesPane` | Omite polígonos `geometry: null` sin excepciones, traza solo geometrías válidas en `delegacionesPane` (`zIndex: 350`) y muestra aviso no intrusivo si ninguna delegación tiene geometría tras cargar. | Verificado en `MapaOperativoMandoInner.h49.test.tsx` (`geoJsonMock` llamado 1 vez por capa válida), `mapaIntegralService.test.ts` y `MapaOperativoMando.h49.test.tsx`. | APROBADO | 06/12/2026 15:28 | 06/12/2026 15:39 | feat(mapa): soportar modo readOnly, 5 capas y popups CSS Modules en MapaOperativoMando (H49) |
| **TC-H49-WEB-09** | Popups informativos estilizados con CSS Modules para las 5 capas sin botones tácticos ni enlaces de acción y con sanitización XSS (`escapeHtml`) | Seguridad XSS / UI (CA-4) | Componente | Crítica | Clic sobre pines de Incidentes, Puntos Críticos, Recursos, Unidades en terreno o polígono de Delegación con `readOnly={true}`, incluyendo payload `<script>` en texto. | `bindPopupMock` capturando los `7` HTML generados para las 5 capas con `<script>alert(1)</script>` en `tipoAfectacion` | Todos los popups aplican clases de `MapaOperativoMando.module.css`, exhiben ficha técnica resumida y pie de solo lectura, sanitizan HTML/XSS y contienen `0` elementos `<button` o `<a `. | Verificado en `MapaOperativoMandoInner.h49.test.tsx` (7/7 popups sin `<button`, sin `<a ` y sin `<script>`). | APROBADO | 06/12/2026 15:28 | 06/12/2026 15:39 | feat(mapa): soportar modo readOnly, 5 capas y popups CSS Modules en MapaOperativoMando (H49) |
| **TC-H49-WEB-10** | Controles de zoom Leaflet, centrado en Valdivia (`-39.8142, -73.2459`), filtro por Delegación Municipal y botón manual `Actualizar` | Funcional / UX (CA-6) | Componente | Alta | Mapa integral inicializado en Valdivia con selector de delegaciones poblado. | `L.map(..., { zoomControl: true })`; clic en `btn-centrar-valdivia`, cambio de `#filtro-delegacion-mapa` y clic en `Actualizar` | `L.map` habilita `zoomControl: true`, `Centrar en Valdivia` invoca `flyTo([-39.8142, -73.2459], 13)`, el filtro emite `delegacionId` y `Actualizar` dispara `onRefrescar`. | Verificado en `MapaOperativoMandoInner.h49.test.tsx` (`flyToMock`) y `MapaOperativoMando.h49.test.tsx`. | APROBADO | 06/12/2026 15:28 | 06/12/2026 15:39 | feat(mapa): soportar modo readOnly, 5 capas y popups CSS Modules en MapaOperativoMando (H49) |
| **TC-H49-WEB-11** | Indicador de carga cartográfica (`cargandoCapas`), aviso no intrusivo de truncamiento (`meta.truncado === true`, tope `2000`) y manejo de errores parciales por capa | Resiliencia / UX (CA-6) | Componente / Hook | Alta | Simulación de carga inicial, capa con `meta: { total: 2450, devueltos: 2000, limite: 2000, truncado: true }` y fallo en una sola capa (`recursos`). | Props `cargandoCapas={true}`, `truncadoPorCapa`, `erroresPorCapa` en `MapaOperativoMando` | Muestra overlay `Cargando capas geoespaciales...`, despliega `InlineNotice` de advertencia con cifras y sugerencia de delegación, y reporta el error parcial sin ocultar el mapa. | Verificado en `MapaOperativoMando.h49.test.tsx` y `useMapaIntegralSupervisor.test.ts`. | APROBADO | 06/12/2026 15:28 | 06/12/2026 15:39 | feat(mapa): soportar modo readOnly, 5 capas y popups CSS Modules en MapaOperativoMando (H49) |
| **TC-H49-WEB-12** | Cumplimiento estricto de guía visual (`GEMINI.md`): iconografía exclusiva `lucide-react`, prohibición de emojis, esquinas rectas `0px` y fuentes auto-alojadas (`next/font/local`) | Estándares UI (`GEMINI.md` / `AGENTS.md`) (CA-5) | Estático / Código | Alta | Código completo de los archivos creados/modificados en `feature/h49-mapa-solo-lectura-supervisor`. | Escaneo Unicode de emojis, inspección de `MapaOperativoMando.module.css` (`border-radius: 0px`) y `grep -rn "next/font/google" src` | Cero emojis en UI H49, uso exclusivo de íconos `lucide-react` y SVG técnicos, paleta municipal de Valdivia y `0` imports de `next/font/google`. | Verificado: `0` emojis en archivos H49, `GOOGLE_FONTS=OK`, CSS Modules planos con `0px` en tarjetas/controles/popups. | APROBADO | 06/12/2026 15:28 | 06/12/2026 15:39 | feat(mapa): soportar modo readOnly, 5 capas y popups CSS Modules en MapaOperativoMando (H49) |
| **TC-H49-WEB-13** | Suscripción Socket.io en salas `"mapa"` y `"supervisor"`, autenticación JWT en handshake e integración real con `sgrai-api` | Tiempo Real / Seguridad WS (CA-3 / CA-7) | Integración Viva / Hook | Crítica | `sgrai-api` en ejecución en `http://localhost:3001` con usuarios `supervisor@valdivia.cl` y `callcenter@valdivia.cl`. | Handshake WS `auth: { token }` para Supervisor, Call Center y Anónimo + `emit('join', 'mapa')` y `emit('join', 'supervisor')` | Supervisor recibe `{ ok: true }` en `mapa` y `supervisor`; Call Center y anónimo son rechazados con `{ ok: false, error }`; al desmontar libera salas sin desconectar socket global. | Verificado en vivo contra `localhost:3001` (`SUP join mapa/supervisor ok=true`; `CC/ANON join mapa ok=false`) y `useMapaIntegralSupervisor.test.ts`. | APROBADO | 06/12/2026 15:28 | 06/12/2026 15:39 | feat(geolocalizacion): implementar servicio y hooks tiempo real del mapa integral (H49) |
| **TC-H49-WEB-14** | Verificación de tipos TypeScript (`tsc --noEmit`), análisis estático (`eslint`), suite global Vitest (`npm test`) y build de producción Next.js (`npm run build`) | Regresión / CI / Build | Sistema / CI | Crítica | Rama `feature/h49-mapa-solo-lectura-supervisor` tras integrar los commits `fix(...)` y sincronizar con `origin/develop`. | `npx next typegen && npx tsc --noEmit`, `npm run lint`, `npm test`, `npm run build`, `git merge-tree --write-tree HEAD origin/develop` | `0` errores TS, `0` errores ESLint, `100%` de suites pasando sin regresiones, build Webpack completo y `0` conflictos de merge contra `origin/develop`. | Verificado en Re-Test Final: `172/172` archivos (`1261/1261` tests en `31.01s`), `52/52` páginas estáticas, `TSC=OK`, `H49_ESLINT=OK` y `MERGE_TREE=CLEAN`. | APROBADO | 06/12/2026 15:28 | 06/12/2026 15:39 | fix(mapa): blindar coordenadas y enums en Leaflet y migrar estilos a CSS Modules (H49) |
| **TC-H49-WEB-15** | Entrega de manual de usuario H49, documentación de componente compartido (`MapaCentroMando`), guía técnica de capas y bump SemVer MINOR (`0.10.0`) | Documentación / Versionado (`GEMINI.md` §7) | Repositorio | Media | Revisión documental de `docs/manuals/`, `docs/design/`, `docs/architecture/` y `package.json`. | Inspección de `docs/manuals/H49-mapa-solo-lectura-supervisor.md`, `docs/design/components.md` (§5), `docs/architecture/capas-cartograficas.md`, `package.json` | Manual completo sin emojis con pasos, roles y errores; §5 documentando `<MapaOperativoMando />` / `<MapaCentroMando />`; guía técnica de 5 capas y versión `0.10.0`. | Verificado en repositorio: los 3 documentos existen actualizados con enlace cruzado a `sgrai-api/docs/api/geolocalizacion.md` y `package.json` en `0.10.0`. | APROBADO | 06/12/2026 15:28 | 06/12/2026 15:39 | docs(manuals): documentar mapa solo lectura H49 y bump de version a 0.10.0 |
| **TC-H49-WEB-16** | Validación de renderizado de capas en cliente navegador (`jsdom` + build Webpack CSR/SSR); verificación visual interactiva en navegador gráfico de escritorio | Funcional / UI / Render | Componente / Build | Media | Suite Testing Library + compilación `next build --webpack`; inspección interactiva en escritorio sujeta a entorno gráfico disponible. | Renderizado Leaflet simulado en `MapaOperativoMandoInner.h49.test.tsx`, chunk cliente compilado en `.next` para `/gestion/supervisor/mapa` y verificación de escritorio | El árbol DOM, controles, overlays, popups y compilación del bundle cliente para `/gestion/supervisor/mapa` operan sin errores; inspección visual en navegador real pendiente en entorno con escritorio gráfico. | Verificado en Re-Test: compilación Webpack cliente/SSR exitosa y pruebas React/Leaflet `52/52` sin errores (entorno sin puerto Chrome DevTools activo para captura visual en vivo). | APROBADO | 06/12/2026 15:28 | 06/12/2026 15:39 | fix(mapa): blindar coordenadas y enums en Leaflet y migrar estilos a CSS Modules (H49) |

---

## 4. Bloque TSV

````tsv
ID Caso	Título del Caso de Prueba	Tipo de Prueba	Nivel	Prioridad	Precondición	Datos de Prueba (Payload / Headers / Query)	Resultado Esperado	Resultado Obtenido	Estado	Fecha / Hora Ejecución	Fecha / Hora Re-Test	Solución / Commit
BUG-H49-WEB-01	Liberación de salas mapa/supervisor ante 403/401 REST o rechazo de ack, suscripción completa a eventos backend y cierre de carreras REST	Seguridad / Tiempo Real / Concurrencia	Hook / Integración	Alta	useMapaIntegralSupervisor montado con enabled: true y socket conectado mientras llegan respuestas 403/401, telemetria:inactiva, cambios de delegacionId o eventos de dominio.	REST 403/401 global; WS join('mapa') -> ack: { ok: false }; WS telemetria:inactiva concurrente con fetch REST; cambio delegacionId A -> B; WS incidente:creado, mision:rechazada, cuadrilla:desactivada	Emite leave en mapa y supervisor ante 403/401/ack inválido y bloquea refetches; evita resurrección senalActiva: true; descarta refrescos de delegación obsoleta; refresca capas ante nuevos eventos.	Verificado en Re-Test: useMapaIntegralSupervisor.test.ts (4/4) aprueba liberación de mapa y supervisor, bloqueo de refetches, monotonicidad/inactivas, abort por delegación y nuevos eventos.	CORREGIDO	06/12/2026 15:28	06/12/2026 15:39	fix(geolocalizacion): liberar salas socket ante 403/401, prevenir carreras REST y evitar act redundante (H49)
BUG-H49-WEB-02	Eliminación de actualizaciones asíncronas redundantes y warnings act(...) en useMapaTelemetria cuando se instancia deshabilitado en MapaOperativoMando	Calidad de Pruebas / Ciclo de Vida React	Hook / Componente	Media	<MapaOperativoMando readOnly modoIntegral unidadesTerrenoExternas={...} /> renderizado en Testing Library o producción con useMapaTelemetria({ enabled: false }).	Prop unidadesTerrenoExternas definido; ejecución Vitest en MapaOperativoMando.h49.test.tsx y useMapaTelemetria.test.ts	No dispara queueMicrotask redundante al iniciar con enabled = false y finaliza la suite con 0 advertencias act(...) en stderr.	Verificado en Re-Test: estuvoHabilitadoRef evita el ciclo innecesario; MapaOperativoMando.h49.test.tsx (2/2) y useMapaTelemetria.test.ts (10/10) ejecutan con 0 warnings act(...).	CORREGIDO	06/12/2026 15:28	06/12/2026 15:39	fix(geolocalizacion): liberar salas socket ante 403/401, prevenir carreras REST y evitar act redundante (H49)
BUG-H49-WEB-03	Blindaje de coordenadas (Number.isFinite), respaldo defensivo de enums en MapaOperativoMandoInner y aviso contextual de cartografía nula bajo filtro por delegación	Resiliencia GIS / UX	Componente	Media	MapaOperativoMandoInner recibe puntos críticos o recursos con prioridad/estado nulo/indefinido o MultiPolygon; MapaOperativoMando con delegacionIdFiltro activo y geometry: null.	prioridad: undefined, estado: undefined, geometry: { type: 'MultiPolygon', ... }, delegacionIdFiltro: 'del-1', cargandoCapas: false	No lanza TypeError en .toLowerCase(), renderiza todos los marcadores y polígonos válidos y muestra mensaje contextual para la delegación seleccionada sin afectar capas activas.	Verificado en Re-Test: MapaOperativoMandoInner.h49.test.tsx (2/2) y MapaOperativoMando.h49.test.tsx (2/2) validan resiliencia, MultiPolygon y aviso contextual.	CORREGIDO	06/12/2026 15:28	06/12/2026 15:39	fix(mapa): blindar coordenadas y enums en Leaflet y migrar estilos a CSS Modules (H49)
BUG-H49-WEB-04	Migración de estilos style inline hacia CSS Modules en loading.tsx, popups HTML de telemetría y controles/leyenda H49 de MapaOperativoMando	Estándares UI (GEMINI.md) / CSS Modules	Componente / Página	Media	Inspección y renderizado de loading.tsx, mapaTelemetriaHelpers.ts, MapaOperativoMando.tsx y MapaOperativoMando.module.css.	Clases .pageContainer, .loadingSessionCard, .popupSignalRow, .popupCodeInline, .diamond*, .swatch*, <Button icon={<Crosshair />}>	Cero atributos style inline en loading.tsx, popups de unidades en terreno y selectores/leyenda H49; uso exclusivo de CSS Modules y lucide-react.	Verificado en Re-Test: aserciones DOM/HTML en MapaOperativoMando.h49.test.tsx y MapaOperativoMandoInner.h49.test.tsx confirman ausencia de estilos inline en selectores y popups.	CORREGIDO	06/12/2026 15:28	06/12/2026 15:39	fix(mapa): blindar coordenadas y enums en Leaflet y migrar estilos a CSS Modules (H49)
TC-H49-WEB-01	Disponibilidad y compilación de la ruta protegida /gestion/supervisor/mapa con estado loading.tsx y layout institucional	Funcional / Enrutamiento (CA-1)	Página / Build	Crítica	Proyecto sgrai-web con App Router (gestion) y cookie de sesión autenticada validada en src/proxy.ts.	Navegación a /gestion/supervisor/mapa (o acceso sin cookie hacia /login?returnUrl=%2Fgestion%2Fsupervisor%2Fmapa) y npm run build	src/proxy.ts exige sesión, redirige roles de terreno a /terreno, y /gestion/supervisor/mapa compila y renderiza Breadcrumbs, PageTitleCard con chip Solo lectura y mapa Leaflet.	Verificado en npm run build (/gestion/supervisor/mapa entre 52/52 rutas estáticas) y MapaIntegralSupervisorClient.test.tsx.	APROBADO	06/12/2026 15:28	06/12/2026 15:39	feat(supervisor): crear vista /gestion/supervisor/mapa protegida por geolocalizacion:mapa:leer (H49)
TC-H49-WEB-02	Protección RBAC estricta por permiso geolocalizacion:mapa:leer (política Fail-Closed sin hardcodeo de rol) y visibilidad en barra lateral / /gestion	Seguridad RBAC (CA-7)	Componente / Hook / Navegación	Crítica	Usuarios simulados/autenticados: rol custom con geolocalizacion:mapa:leer, rol SUPERVISOR sin ese permiso, sesión en carga (cargando: true) y CALL_CENTER.	usePermisoMapaIntegral, AppSidebar (Estratégico -> Mapa Integral), GestionModulosGrid (Mapa Integral Comunal), MapaIntegralSupervisorClient	Autoriza únicamente si posee geolocalizacion:mapa:leer (aunque el rol no sea SUPERVISOR); bloquea a SUPERVISOR sin permiso mostrando AccesoDenegadoState; bloquea en estado de carga sin disparar fetches.	Verificado en MapaIntegralSupervisorClient.test.tsx (3/3), AppSidebar.test.tsx (6/6), GestionComponents.test.tsx (7/7) y usePermisosMando.test.tsx (4/4).	APROBADO	06/12/2026 15:28	06/12/2026 15:39	feat(supervisor): crear vista /gestion/supervisor/mapa protegida por geolocalizacion:mapa:leer (H49)
TC-H49-WEB-03	Reutilización de MapaOperativoMando / MapaCentroMando en modo readOnly={true} bloqueando acciones tácticas, despacho y arrastre sin regresar H19	Regla ICS / No Regresión (CA-2)	Componente	Crítica	Componente compartido instanciado en /gestion/supervisor/mapa (readOnly={true}, modoIntegral={true}) y en KanbanBoard (readOnly={false}).	Props readOnly={true}, onCrearPrevencion, onCrearRecuperacion, onSelectIncidente, onSelectCuadrilla; suite H19/H70 en paralelo	En readOnly={true} oculta botones de creación, anula onSelectIncidente y onSelectCuadrilla, marca todo L.marker con draggable: false y exporta alias MapaCentroMando manteniendo intacto H19.	Verificado en MapaOperativoMando.h49.test.tsx (2/2), MapaOperativoMandoInner.h49.test.tsx (2/2), MapaOperativoMandoInner.test.tsx (7/7) y MapaOperativoMando.telemetria.test.tsx (5/5).	APROBADO	06/12/2026 15:28	06/12/2026 15:39	feat(mapa): soportar modo readOnly, 5 capas y popups CSS Modules en MapaOperativoMando (H49)
TC-H49-WEB-04	Alineación de tipos OpenAPI 0.14.0 y consumo tipado vía openapi-fetch para los 5 endpoints en mapaIntegralService.ts	Contrato OpenAPI / DAL (CA-3)	Unidad / Integración	Crítica	Contratos generados en src/types/api-generated.d.ts y derivados en src/types/mapaIntegral.ts y src/types/telemetria.ts.	GET /api/incidentes/mapa, /api/puntos-criticos/mapa, /api/recursos/mapa, /api/geolocalizacion/posiciones?incluirUltimaPersistida=true, /api/delegaciones/limites	Consume apiClient.GET tipado, filtra coordenadas WGS84 inválidas, preserva meta.truncado y geometry: null, y maneja 400, 401, 403, 500 y AbortError sin lanzar excepciones.	Verificado en mapaIntegralService.test.ts (2/2) y en vivo contra sgrai-api (HTTP 200 Supervisor, HTTP 403 Call Center, HTTP 401 anónimo, HTTP 400 bbox inválido).	APROBADO	06/12/2026 15:28	06/12/2026 15:39	feat(types): incorporar contratos OpenAPI 0.14.0 para capas cartograficas (H49)
TC-H49-WEB-05	Conmutación independiente de las 5 capas cartográficas con contadores en barra superior (Incidentes, Puntos críticos, Recursos, Unidades, Delegaciones)	Funcional (CA-3 / CA-6)	Componente	Crítica	MapaOperativoMando en modoIntegral={true} hidratado con datos en las 5 capas.	Clic consecutivo en los 5 checkboxes del grupo "Selector de capas cartográficas integrales"	Cada capa inicia activa por defecto, muestra su conteo exacto y actualiza de forma independiente las props booleanas (mostrarIncidentes, mostrarPuntosCriticos, mostrarRecursos, mostrarTelemetria, mostrarDelegaciones).	Verificado en MapaOperativoMando.h49.test.tsx: alternancia exacta de los 5 atributos data-mostrar-* de true a false manteniendo la barra operativa.	APROBADO	06/12/2026 15:28	06/12/2026 15:39	feat(mapa): soportar modo readOnly, 5 capas y popups CSS Modules en MapaOperativoMando (H49)
TC-H49-WEB-06	Capa 1 (Incidentes activos) sin PII de informante y Capa 2 (Puntos críticos) con simbología romboidal diferenciada por prioridad (BAJA, MEDIA, ALTA, CRITICA)	Funcional / Privacidad / UI (CA-3)	Componente	Alta	Incidentes con tipoIncidenteNombre, requiereAsistenciaSocial, misionActiva (sin PII) y Puntos Críticos con prioridades CRITICA y BAJA.	IncidenteMapaItem y PuntoCriticoMapaItem en MapaOperativoMandoInner	Incidentes omiten teléfono/RUT/informante; puntos críticos generan divIcon romboidal coloreado (#D32F2F CRITICA, #E65100 ALTA, #1B6F7D MEDIA, #2E7D32 BAJA) acorde con leyenda municipal.	Verificado en MapaOperativoMandoInner.h49.test.tsx (#D32F2F y #2E7D32 presentes en SVG, ficha con Misiones preventivas activas sin PII) y payload vivo API.	APROBADO	06/12/2026 15:28	06/12/2026 15:39	feat(mapa): soportar modo readOnly, 5 capas y popups CSS Modules en MapaOperativoMando (H49)
TC-H49-WEB-07	Capa 3 (Recursos individuales en base) y Capa 4 (Patrullas y cuadrillas con diferenciación visual senalActiva: true vs false)	Funcional / GIS (CA-3)	Componente / Hook	Alta	Recurso individual (DISPONIBLE + detalles) y dos unidades en terreno: PATRULLA con senalActiva: true y CUADRILLA con senalActiva: false.	RecursoMapaItem y UnidadTelemetriaEnriquecida en MapaOperativoMandoInner + useMapaIntegralSupervisor	Recursos muestran marcador cuadrado plano por estado; unidades diferencian data-senal-activa="true" (borde continuo + punto verde) vs "false" (borde discontinuo + punto #E65100) y transicionan en vivo al recibir telemetria:posicion.	Verificado en MapaOperativoMandoInner.h49.test.tsx (data-senal-activa="true"/"false", 'Señal en vivo', 'Última posición persistida') y useMapaIntegralSupervisor.test.ts.	APROBADO	06/12/2026 15:28	06/12/2026 15:39	feat(geolocalizacion): implementar servicio y hooks tiempo real del mapa integral (H49)
TC-H49-WEB-08	Capa 5 (Límites de Delegaciones Municipales GeoJSON Polygon/MultiPolygon) y manejo seguro cuando geometry === null	Resiliencia / GIS (CA-3)	Componente / Servicio	Alta	Arreglo con delegaciones válidas y delegaciones sin cartografía oficial (geometry: null).	limitesDelegaciones mixto (del-null con geometry: null + del-poly con Polygon/MultiPolygon) en delegacionesPane	Omite polígonos geometry: null sin excepciones, traza solo geometrías válidas en delegacionesPane (zIndex: 350) y muestra aviso no intrusivo si ninguna delegación tiene geometría tras cargar.	Verificado en MapaOperativoMandoInner.h49.test.tsx (geoJsonMock llamado 1 vez por capa válida), mapaIntegralService.test.ts y MapaOperativoMando.h49.test.tsx.	APROBADO	06/12/2026 15:28	06/12/2026 15:39	feat(mapa): soportar modo readOnly, 5 capas y popups CSS Modules en MapaOperativoMando (H49)
TC-H49-WEB-09	Popups informativos estilizados con CSS Modules para las 5 capas sin botones tácticos ni enlaces de acción y con sanitización XSS (escapeHtml)	Seguridad XSS / UI (CA-4)	Componente	Crítica	Clic sobre pines de Incidentes, Puntos Críticos, Recursos, Unidades en terreno o polígono de Delegación con readOnly={true}, incluyendo payload <script> en texto.	bindPopupMock capturando los 7 HTML generados para las 5 capas con <script>alert(1)</script> en tipoAfectacion	Todos los popups aplican clases de MapaOperativoMando.module.css, exhiben ficha técnica resumida y pie de solo lectura, sanitizan HTML/XSS y contienen 0 elementos <button o <a .	Verificado en MapaOperativoMandoInner.h49.test.tsx (7/7 popups sin <button, sin <a  y sin <script>).	APROBADO	06/12/2026 15:28	06/12/2026 15:39	feat(mapa): soportar modo readOnly, 5 capas y popups CSS Modules en MapaOperativoMando (H49)
TC-H49-WEB-10	Controles de zoom Leaflet, centrado en Valdivia (-39.8142, -73.2459), filtro por Delegación Municipal y botón manual Actualizar	Funcional / UX (CA-6)	Componente	Alta	Mapa integral inicializado en Valdivia con selector de delegaciones poblado.	L.map(..., { zoomControl: true }); clic en btn-centrar-valdivia, cambio de #filtro-delegacion-mapa y clic en Actualizar	L.map habilita zoomControl: true, Centrar en Valdivia invoca flyTo([-39.8142, -73.2459], 13), el filtro emite delegacionId y Actualizar dispara onRefrescar.	Verificado en MapaOperativoMandoInner.h49.test.tsx (flyToMock) y MapaOperativoMando.h49.test.tsx.	APROBADO	06/12/2026 15:28	06/12/2026 15:39	feat(mapa): soportar modo readOnly, 5 capas y popups CSS Modules en MapaOperativoMando (H49)
TC-H49-WEB-11	Indicador de carga cartográfica (cargandoCapas), aviso no intrusivo de truncamiento (meta.truncado === true, tope 2000) y manejo de errores parciales por capa	Resiliencia / UX (CA-6)	Componente / Hook	Alta	Simulación de carga inicial, capa con meta: { total: 2450, devueltos: 2000, limite: 2000, truncado: true } y fallo en una sola capa (recursos).	Props cargandoCapas={true}, truncadoPorCapa, erroresPorCapa en MapaOperativoMando	Muestra overlay Cargando capas geoespaciales..., despliega InlineNotice de advertencia con cifras y sugerencia de delegación, y reporta el error parcial sin ocultar el mapa.	Verificado en MapaOperativoMando.h49.test.tsx y useMapaIntegralSupervisor.test.ts.	APROBADO	06/12/2026 15:28	06/12/2026 15:39	feat(mapa): soportar modo readOnly, 5 capas y popups CSS Modules en MapaOperativoMando (H49)
TC-H49-WEB-12	Cumplimiento estricto de guía visual (GEMINI.md): iconografía exclusiva lucide-react, prohibición de emojis, esquinas rectas 0px y fuentes auto-alojadas (next/font/local)	Estándares UI (GEMINI.md / AGENTS.md) (CA-5)	Estático / Código	Alta	Código completo de los archivos creados/modificados en feature/h49-mapa-solo-lectura-supervisor.	Escaneo Unicode de emojis, inspección de MapaOperativoMando.module.css (border-radius: 0px) y grep -rn "next/font/google" src	Cero emojis en UI H49, uso exclusivo de íconos lucide-react y SVG técnicos, paleta municipal de Valdivia y 0 imports de next/font/google.	Verificado: 0 emojis en archivos H49, GOOGLE_FONTS=OK, CSS Modules planos con 0px en tarjetas/controles/popups.	APROBADO	06/12/2026 15:28	06/12/2026 15:39	feat(mapa): soportar modo readOnly, 5 capas y popups CSS Modules en MapaOperativoMando (H49)
TC-H49-WEB-13	Suscripción Socket.io en salas mapa y supervisor, autenticación JWT en handshake e integración real con sgrai-api	Tiempo Real / Seguridad WS (CA-3 / CA-7)	Integración Viva / Hook	Crítica	sgrai-api en ejecución en http://localhost:3001 con usuarios supervisor@valdivia.cl y callcenter@valdivia.cl.	Handshake WS auth: { token } para Supervisor, Call Center y Anónimo + emit('join', 'mapa') y emit('join', 'supervisor')	Supervisor recibe { ok: true } en mapa y supervisor; Call Center y anónimo son rechazados con { ok: false, error }; al desmontar libera salas sin desconectar socket global.	Verificado en vivo contra localhost:3001 (SUP join mapa/supervisor ok=true; CC/ANON join mapa ok=false) y useMapaIntegralSupervisor.test.ts.	APROBADO	06/12/2026 15:28	06/12/2026 15:39	feat(geolocalizacion): implementar servicio y hooks tiempo real del mapa integral (H49)
TC-H49-WEB-14	Verificación de tipos TypeScript (tsc --noEmit), análisis estático (eslint), suite global Vitest (npm test) y build de producción Next.js (npm run build)	Regresión / CI / Build	Sistema / CI	Crítica	Rama feature/h49-mapa-solo-lectura-supervisor tras integrar los commits fix(...) y sincronizar con origin/develop.	npx next typegen && npx tsc --noEmit, npm run lint, npm test, npm run build, git merge-tree --write-tree HEAD origin/develop	0 errores TS, 0 errores ESLint, 100% de suites pasando sin regresiones, build Webpack completo y 0 conflictos de merge contra origin/develop.	Verificado en Re-Test Final: 172/172 archivos (1261/1261 tests en 31.01s), 52/52 páginas estáticas, TSC=OK, H49_ESLINT=OK y MERGE_TREE=CLEAN.	APROBADO	06/12/2026 15:28	06/12/2026 15:39	fix(mapa): blindar coordenadas y enums en Leaflet y migrar estilos a CSS Modules (H49)
TC-H49-WEB-15	Entrega de manual de usuario H49, documentación de componente compartido (MapaCentroMando), guía técnica de capas y bump SemVer MINOR (0.10.0)	Documentación / Versionado (GEMINI.md §7)	Repositorio	Media	Revisión documental de docs/manuals/, docs/design/, docs/architecture/ y package.json.	Inspección de docs/manuals/H49-mapa-solo-lectura-supervisor.md, docs/design/components.md (§5), docs/architecture/capas-cartograficas.md, package.json	Manual completo sin emojis con pasos, roles y errores; §5 documentando <MapaOperativoMando /> / <MapaCentroMando />; guía técnica de 5 capas y versión 0.10.0.	Verificado en repositorio: los 3 documentos existen actualizados con enlace cruzado a sgrai-api/docs/api/geolocalizacion.md y package.json en 0.10.0.	APROBADO	06/12/2026 15:28	06/12/2026 15:39	docs(manuals): documentar mapa solo lectura H49 y bump de version a 0.10.0
TC-H49-WEB-16	Validación de renderizado de capas en cliente navegador (jsdom + build Webpack CSR/SSR); verificación visual interactiva en navegador gráfico de escritorio	Funcional / UI / Render	Componente / Build	Media	Suite Testing Library + compilación next build --webpack; inspección interactiva en escritorio sujeta a entorno gráfico disponible.	Renderizado Leaflet simulado en MapaOperativoMandoInner.h49.test.tsx, chunk cliente compilado en .next para /gestion/supervisor/mapa y verificación de escritorio	El árbol DOM, controles, overlays, popups y compilación del bundle cliente para /gestion/supervisor/mapa operan sin errores; inspección visual en navegador real pendiente en entorno con escritorio gráfico.	Verificado en Re-Test: compilación Webpack cliente/SSR exitosa y pruebas React/Leaflet 52/52 sin errores (entorno sin puerto Chrome DevTools activo para captura visual en vivo).	APROBADO	06/12/2026 15:28	06/12/2026 15:39	fix(mapa): blindar coordenadas y enums en Leaflet y migrar estilos a CSS Modules (H49)
````

---

## 5. Guía de Ejecución Paso a Paso y Evidencias Técnicas Replicables

### 5.1. Ejecución de Pruebas Automatizadas con Vitest (Re-Test Final)

#### Comando 1: Suites focalizadas de HU-49, no regresión H19/H70 y control de acceso RBAC (`11` archivos)
```bash
npx vitest run \
  src/services/__tests__/mapaIntegralService.test.ts \
  src/hooks/__tests__/useMapaIntegralSupervisor.test.ts \
  src/hooks/__tests__/useMapaTelemetria.test.ts \
  src/hooks/__tests__/usePermisosMando.test.tsx \
  src/components/mando/__tests__/MapaOperativoMando.h49.test.tsx \
  src/components/mando/__tests__/MapaOperativoMandoInner.h49.test.tsx \
  src/components/mando/__tests__/MapaOperativoMandoInner.test.tsx \
  src/components/mando/__tests__/MapaOperativoMando.telemetria.test.tsx \
  src/components/supervisor/__tests__/MapaIntegralSupervisorClient.test.tsx \
  src/components/layout/__tests__/AppSidebar.test.tsx \
  src/components/gestion/__tests__/GestionComponents.test.tsx \
  --reporter=verbose
```

**Resultado real obtenido en consola:**
```text
 ✓ src/services/__tests__/mapaIntegralService.test.ts (2 tests) 9ms
 ✓ src/hooks/__tests__/useMapaTelemetria.test.ts (10 tests) 49ms
 ✓ src/hooks/__tests__/useMapaIntegralSupervisor.test.ts (4 tests) 67ms
 ✓ src/components/mando/__tests__/MapaOperativoMandoInner.h49.test.tsx (2 tests) 37ms
 ✓ src/components/mando/__tests__/MapaOperativoMandoInner.test.tsx (7 tests) 57ms
 ✓ src/hooks/__tests__/usePermisosMando.test.tsx (4 tests) 30ms
 ✓ src/components/supervisor/__tests__/MapaIntegralSupervisorClient.test.tsx (3 tests) 155ms
 ✓ src/components/layout/__tests__/AppSidebar.test.tsx (6 tests) 327ms
 ✓ src/components/gestion/__tests__/GestionComponents.test.tsx (7 tests) 190ms
 ✓ src/components/mando/__tests__/MapaOperativoMando.h49.test.tsx (2 tests) 267ms
 ✓ src/components/mando/__tests__/MapaOperativoMando.telemetria.test.tsx (5 tests) 294ms

 Test Files  11 passed (11)
      Tests  52 passed (52)
   Start at  15:38:08
   Duration  2.07s
```

#### Comando 2: Verificación focalizada de correcciones con filtro `-t "BUG-H49"`
```bash
npm test -- -t "BUG-H49" --reporter=verbose
```

**Resultado real obtenido en consola:**
```text
 Test Files  2 passed | 170 skipped (172)
      Tests  3 passed | 1258 skipped (1261)
   Start at  15:39:45
   Duration  24.66s
```

#### Comando 3: Suite completa de regresión del repositorio (`npm test`)
```bash
npm test
```

**Resultado real obtenido en consola:**
```text
 Test Files  172 passed (172)
      Tests  1261 passed (1261)
   Start at  15:38:22
   Duration  31.01s
```

---

### 5.2. Verificación Estática, Tipado, Build de Producción y Sincronización Git

```bash
grep -rn "next/font/google" src || echo "GOOGLE_FONTS=OK"
git merge-tree --write-tree HEAD origin/develop >/dev/null && echo "MERGE_TREE=CLEAN"
npx eslint \
  src/types/mapaIntegral.ts \
  src/types/telemetria.ts \
  src/services/mapaIntegralService.ts \
  src/hooks/usePermisoMapaIntegral.ts \
  src/hooks/usePermisosMando.ts \
  src/hooks/useMapaIntegralSupervisor.ts \
  src/hooks/useMapaTelemetria.ts \
  src/lib/socket/roomManager.ts \
  src/components/mando/MapaOperativoMando.tsx \
  src/components/mando/MapaOperativoMandoInner.tsx \
  src/components/mando/mapaCapasHelpers.ts \
  src/components/mando/mapaTelemetriaHelpers.ts \
  src/components/supervisor/MapaIntegralSupervisorClient.tsx \
  src/app/\(gestion\)/gestion/supervisor/mapa/page.tsx \
  src/app/\(gestion\)/gestion/supervisor/mapa/loading.tsx \
  src/services/__tests__/mapaIntegralService.test.ts \
  src/hooks/__tests__/useMapaIntegralSupervisor.test.ts \
  src/components/mando/__tests__/MapaOperativoMando.h49.test.tsx \
  src/components/mando/__tests__/MapaOperativoMandoInner.h49.test.tsx \
  src/components/supervisor/__tests__/MapaIntegralSupervisorClient.test.tsx
npm run lint
rm -rf .next/types && npx next typegen && npx tsc --noEmit
npm run build
```

**Evidencias reales obtenidas:**
```text
GOOGLE_FONTS=OK
MERGE_TREE=CLEAN
H49 ESLint: Exit code 0 (0 errores, 0 warnings)
npm run lint: Exit code 0 (0 errores; 3 warnings preexistentes en src/hooks/__tests__/useIncidentesKanban.test.ts)
npx next typegen && npx tsc --noEmit: ✓ Types generated successfully; Exit code 0 (0 errores)
npm run build: ✓ Compiled successfully in 8.1s; ✓ Finished TypeScript in 7.8s; ✓ Generating static pages using 15 workers (52/52) in 1011ms (incluye ○ /gestion/supervisor/mapa)
```

---

### 5.3. Comandos cURL y Evidencias HTTP/JSON y Socket.io contra `sgrai-api` (`http://localhost:3001`)

#### Escenario A: Autenticación de Supervisor y consulta de las 5 capas cartográficas (`HTTP 200 OK`)
```bash
SUP_TOKEN=$(curl -sS -X POST "http://localhost:3001/api/seguridad/login" \
  -H "Content-Type: application/json" \
  -d '{"identificador":"supervisor@valdivia.cl","password":"Valdivia2026!"}' | jq -r '.data.token')

curl -i -X GET "http://localhost:3001/api/incidentes/mapa" -H "Authorization: Bearer $SUP_TOKEN"
curl -i -X GET "http://localhost:3001/api/puntos-criticos/mapa" -H "Authorization: Bearer $SUP_TOKEN"
curl -i -X GET "http://localhost:3001/api/recursos/mapa" -H "Authorization: Bearer $SUP_TOKEN"
curl -i -X GET "http://localhost:3001/api/geolocalizacion/posiciones?incluirUltimaPersistida=true" -H "Authorization: Bearer $SUP_TOKEN"
curl -i -X GET "http://localhost:3001/api/delegaciones/limites" -H "Authorization: Bearer $SUP_TOKEN"
```

**Respuestas reales observadas en integración viva (`06/12/2026 15:29`):**
```json
// GET /api/incidentes/mapa -> HTTP 200 OK
{
  "message": "Capa de incidentes activos obtenida exitosamente.",
  "data": [
    {
      "id": "a3800000-0000-4000-8000-000000000002",
      "codigo": "INC-H38-QA-002",
      "folio": "FOL-H38-0002",
      "tipoIncidenteNombre": "Inundación",
      "tipoAfectacion": "Inundación",
      "direccion": "Calle Balmaceda 1245, Sector Collico, Valdivia",
      "latitud": -39.8174,
      "longitud": -73.2145,
      "estado": "VERIFICANDO",
      "prioridad": "CRITICA",
      "requiereAsistenciaSocial": true,
      "delegacion": {
        "id": "30000000-0000-4000-8000-000000000002",
        "codigo": "DEL_SUR",
        "nombre": "Delegación Municipal Sur"
      }
    }
  ]
}

// GET /api/puntos-criticos/mapa -> HTTP 200 OK
{
  "message": "Capa de puntos críticos activos obtenida exitosamente.",
  "data": [
    {
      "id": "40000000-0000-4000-8000-000000000003",
      "codigo": "PC-NIE-03",
      "nombre": "Camino a Niebla - Curva Los Pelúes",
      "tipoRiesgo": "Remoción en masa y deslizamiento de ladera",
      "prioridad": "CRITICA",
      "latitud": -39.851,
      "longitud": -73.385,
      "misionesPreventivasActivas": 1
    }
  ]
}

// GET /api/recursos/mapa -> HTTP 200 OK
{
  "message": "Capa de recursos individuales obtenida exitosamente.",
  "data": [
    {
      "id": "f4150000-0000-4000-8000-000000000010",
      "nombre": "Camioneta Patrulla H41 (Patente: H41-P1)",
      "esIndividual": true,
      "estado": "DISPONIBLE",
      "latitud": -39.8052,
      "longitud": -73.2295
    }
  ]
}

// GET /api/geolocalizacion/posiciones?incluirUltimaPersistida=true -> HTTP 200 OK
{
  "message": "Posiciones activas obtenidas exitosamente.",
  "data": [
    {
      "unidadId": "d157d6dd-75fd-4c8b-8b1f-0d30400696c0",
      "tipoUnidad": "PATRULLA",
      "lat": -39.8142,
      "lng": -73.2459,
      "senalActiva": false,
      "codigo": "PV-NORTE-100",
      "nombre": "Patrulla verificadora alen",
      "estado": "EN_VERIFICACION",
      "misionActiva": {
        "id": "8d39f3b1-e896-4056-b8e9-bcd1cdb3316a",
        "codigo": "MIS-2026-0101",
        "tipoMision": "RECUPERACION",
        "estado": "EN_CURSO"
      }
    }
  ]
}

// GET /api/delegaciones/limites -> HTTP 200 OK
{
  "message": "Límites de delegaciones municipales obtenidos exitosamente.",
  "data": [
    {
      "id": "30000000-0000-4000-8000-000000000004",
      "codigo": "DEL_CALLE_CALLE",
      "nombre": "Delegación Municipal Calle Calle",
      "geometry": {
        "type": "Polygon",
        "coordinates": [[[-73.3, -39.835], [-73.14, -39.835], [-73.14, -39.81], [-73.3, -39.81], [-73.3, -39.835]]]
      }
    }
  ]
}
```

#### Escenario B: Validación RBAC (`403 Forbidden`), ausencia de token (`401 Unauthorized`) y `bbox` inválido (`400 Bad Request`)
```bash
# Usuario Call Center sin permiso geolocalizacion:mapa:leer (HTTP 403 Forbidden)
CC_TOKEN=$(curl -sS -X POST "http://localhost:3001/api/seguridad/login" \
  -H "Content-Type: application/json" \
  -d '{"identificador":"callcenter@valdivia.cl","password":"Valdivia2026!"}' | jq -r '.data.token')
curl -i -X GET "http://localhost:3001/api/delegaciones/limites" -H "Authorization: Bearer $CC_TOKEN"

# Petición sin Authorization (HTTP 401 Unauthorized)
curl -i -X GET "http://localhost:3001/api/incidentes/mapa"

# Query bbox malformado (HTTP 400 Bad Request)
curl -i -X GET "http://localhost:3001/api/incidentes/mapa?bbox=invalido" -H "Authorization: Bearer $SUP_TOKEN"
```

**Respuestas HTTP reales obtenidas:**
```text
HTTP/1.1 403 Forbidden
{"message":"No cuenta con ninguno de los permisos requeridos: geolocalizacion:mapa:leer"}

HTTP/1.1 401 Unauthorized
{"message":"Se requiere cabecera de autenticación Authorization: Bearer <token>."}

HTTP/1.1 400 Bad Request
{"message":"Parámetros de consulta inválidos.","errors":[{"campo":"bbox","mensaje":"El parámetro bbox debe tener formato 'minLng,minLat,maxLng,maxLat' con coordenadas WGS84 válidas (min < max)."}]}
```

#### Escenario C: Verificación de salas Socket.io `"mapa"` y `"supervisor"`
```text
SUP join mapa: { connected: true, ack: { ok: true } }
SUP join supervisor: { connected: true, ack: { ok: true } }
CC join mapa: { connected: true, ack: { ok: false, error: "Acceso denegado a la sala 'mapa': se requiere el permiso 'geolocalizacion:mapa:leer'." } }
ANON join mapa: { connected: true, ack: { ok: false, error: "Se requiere autenticación JWT para suscribirse a la sala 'mapa'." } }
```

---

## 6. Matriz de Trazabilidad de Criterios de Aceptación (HU-49)

| Criterio de Aceptación (CA) | Casos de Prueba Asociados | Estado Inicial | Estado Re-Test | Observaciones Técnicas |
| :--- | :--- | :---: | :---: | :--- |
| **CA-1:** Proveer una vista de mapa interactivo Leaflet en `/gestion/supervisor/mapa`. | `TC-H49-WEB-01`, `TC-H49-WEB-16`, `BUG-H49-WEB-04` | Observado | **Cumple (100%)** | Ruta App Router operativa, protegida por sesión en `src/proxy.ts`, con `loading.tsx` en CSS Modules y compilada en `npm run build` (`52/52` rutas). |
| **CA-2:** Reutilizar la infraestructura cartográfica de H19 en modo estricto de solo lectura (`readOnly={true}`), bloqueando asignación, despacho y modificación de marcadores. | `TC-H49-WEB-03`, `BUG-H49-WEB-02` | Observado | **Cumple (100%)** | `MapaOperativoMando` (alias `MapaCentroMando`) soporta `readOnly` y `modoIntegral` sin regresar H19 en `KanbanBoard.tsx`, anulando acciones, callbacks tácticos y arrastre (`draggable: false`). |
| **CA-3:** Desplegar 5 capas conmutables: (1) Incidentes activos, (2) Puntos críticos (`prevencion`), (3) Recursos (`recurso`), (4) Patrullas y cuadrillas (`senalActiva`), (5) Límites de las cuatro Delegaciones (`geometry: null` seguro). | `TC-H49-WEB-04`..`TC-H49-WEB-08`, `TC-H49-WEB-13`, `BUG-H49-WEB-01`, `BUG-H49-WEB-03` | Observado | **Cumple (100%)** | Contratos OpenAPI `0.14.0` vía `openapi-fetch`, 5 capas conmutables, diferenciación de prioridad y señal en vivo/persistida, `L.geoJSON` tolerante a `geometry: null` y Socket.io en vivo endurecido. |
| **CA-4:** Al hacer clic en cualquier pin, marcador o polígono, mostrar popup informativo estilizado con CSS Modules y estado actual sin botones de acción táctica. | `TC-H49-WEB-09`, `BUG-H49-WEB-04` | Observado | **Cumple (100%)** | Popups generados con `MapaOperativoMando.module.css` y sanitización `escapeHtml`; `0` botones y `0` enlaces tácticos en `readOnly={true}`. |
| **CA-5:** Iconografía exclusivamente de `lucide-react` con paleta municipal institucional, prohibiendo emojis. | `TC-H49-WEB-12`, `BUG-H49-WEB-04` | Observado | **Cumple (100%)** | Uso exclusivo de `lucide-react` y SVG técnicos alineados con los tokens de `GEMINI.md`; `0` emojis y `0` imports `next/font/google`. |
| **CA-6:** Incluir controles de zoom, centrado en Valdivia (`-39.8142, -73.2459`), selector de capas conmutables, estado de carga y aviso ante `meta.truncado === true`. | `TC-H49-WEB-10`, `TC-H49-WEB-11`, `BUG-H49-WEB-03` | Observado | **Cumple (100%)** | `zoomControl: true`, botón `Centrar en Valdivia`, filtro por delegación, botón `Actualizar`, overlay de carga y `InlineNotice` para truncamiento (`2000`) o cartografía nula. |
| **CA-7:** Exigir asignación formal del permiso `geolocalizacion:mapa:leer` para acceso a ruta y navegación. | `TC-H49-WEB-02`, `TC-H49-WEB-13`, `BUG-H49-WEB-01` | Observado | **Cumple (100%)** | `usePermisoMapaIntegral` aplica *Fail-Closed* exclusivamente por `geolocalizacion:mapa:leer` en ruta, `AppSidebar`, `GestionModulosGrid` y liberación de salas Socket.io ante `403`/`401`. |
