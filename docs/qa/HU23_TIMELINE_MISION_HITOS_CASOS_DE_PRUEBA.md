# Informe y Matriz de Casos de Prueba (QA): HU-23 — Línea de Tiempo Cronológica de Hitos de Misión Operativa

> **Documento Oficial de Aseguramiento de Calidad (QA) — Frontend Web**  
> **Proyecto:** Sistema de Gestión de Recursos para Atención de Incidentes (SGRAI) — Dirección de Gestión de Riesgos de Desastres, Municipalidad de Valdivia.  
> **Módulo:** Centro de Mando / Detalle de Misión Operativa (`sgrai-web` — `/gestion/centro-incidentes`, `MisionDetalleModal` / `MisionTimeline`).  
> **Historia de Usuario:** HU-23 — *"Como Encargado Quiero visualizar una línea de tiempo (timeline) vertical de los hitos ocurridos en una misión en curso Para tener trazabilidad cronológica y retroalimentación constante sobre el despacho, llegada a terreno, uso de recursos y avances de la atención."*  
> **Desarrollador Asignado:** DsAlenRupailaf (Issue `#26`)  
> **Equipo Auditor:** Aseguramiento de Calidad (QA) — Proyecto SGRAI  
> **Servicio Web Auditado:** `sgrai-web` (Next.js 16.3.4 + React 19.2.8 + TypeScript 5 + Vitest v3.2.7 + Testing Library + Socket.io Client + CSS Modules).  
> **Rama Git Evaluada:** `feature/h23-timeline-mision-hitos` (último commit evaluado: `docs(manuals): documentar línea de tiempo operativa de misiones (HU-23)`)  
> **Commits Clave Evaluados:**  
> * `chore(api): sincronizar tipos OpenAPI para hitos de misión (HU-23)`  
> * `feat(misiones): agregar servicio y utilidades para timeline de hitos`  
> * `feat(mando): implementar MisionTimeline con Socket.io y centrado en mapa`  
> * `test(mando): cubrir timeline cronológico, GPS y Socket.io en Vitest`  
> * `docs(manuals): documentar línea de tiempo operativa de misiones (HU-23)`  
>  
> **Fecha de Auditoría Inicial QA:** 06 de Diciembre de 2026 23:25 (`America/Santiago`).  
> **Estado de Certificación:** 🔴 **RECHAZADO EN CODE REVIEW (`CHANGES REQUESTED`) — 4 DEFECTOS ABIERTOS (1 CRÍTICO, 1 ALTO, 1 MEDIO, 1 BAJO)**.

---

## 1. Resumen Ejecutivo de Pruebas (Auditoría Inicial QA)

| Métrica | Resultado | Observaciones Técnicas |
|---|:---:|---|
| **Total de Casos de Prueba Evaluados** | **19** | 15 Casos Funcionales/API/Socket/UI/Regresión + 4 Defectos Activos Registrados |
| **Casos Aprobados (`APROBADO`)** | **15** | Cubre renderizado vertical, ordenamiento `(creadoEn, id)`, horario chileno, GPS/mapa, manejo de errores, Socket feliz y regresión Vitest |
| **Defectos Abiertos (`ABIERTO`)** | **4** | `BUG-H23-WEB-01` (Crítico), `BUG-H23-WEB-02` (Alto), `BUG-H23-WEB-03` (Medio), `BUG-H23-WEB-04` (Bajo) |
| **Casos Bloqueados (`BLOQUEADO`)** | **0** | Entorno local de API (`:3001`), MySQL (`:3306`), OpenAPI `0.13.0` y Socket.io operativos |
| **Tasa de Aprobación Global (% Pass)** | **78.9%** | Bloqueado para merge hasta subsanar conflictos Gitflow con `origin/develop`, falla ACK WebSocket y documentación faltante |
| **Análisis Estático de Código (`npm run lint`)** | 🟢 **0 errores** | Pipeline ESLint limpio (`exit code 0`) y cumplimiento `no-restricted-imports` (`OK: sin Google Fonts`) |
| **Chequeo de Tipos Estáticos (`npx tsc --noEmit`)** | 🟡 **Observado** | 0 errores en `src/`; 14 errores en `.next/types/` residuales de rutas de `develop` (`eventos-atp`, `supervisor/incidentes`). No se ejecutó `npm run build` para no interferir con la instancia `next-server` activa en `:3000` |
| **Suite Focalizada HU-23 / Mando (Vitest)** | 🟢 **97/97 tests pass** | 7 archivos ejecutados (`MisionTimeline.test.tsx` 7/7, `MisionDetalleModal.test.tsx` 26/26, `misionesService.test.ts` 16/16, `IncidenteDetalleDrawer.test.tsx` 30/30, `MapaOperativoMandoInner.test.tsx` 8/8, `MapaOperativoMando.telemetria.test.tsx` 6/6, `MisionesModal.test.tsx` 4/4) |
| **Suite Global del Proyecto (Vitest)** | 🟢 **1172/1172 tests pass** | 159 archivos ejecutados sin regresiones en `feature/h23-timeline-mision-hitos` |
| **Contrato Backend en Vivo (`http://localhost:3001`)** | 🟢 **CONFORME** | OpenAPI `0.13.0` activo; respuestas `200` (Encargado/Supervisor/Admin y `data: []`), `400`, `401` y `403` verificadas vía cURL |
| **Integración Gitflow contra `origin/develop`** | 🔴 **CONFLICTIVA** | Rama **116 commits** atrás de `develop`; `git merge-tree --write-tree develop HEAD` detecta **4 conflictos de fusión reales** |

---

## 2. Registro Técnico de Defectos Detectados

| ID Defecto | Descripción Técnica del Defecto | Severidad | Módulo / Archivo Afectado | Fecha Detección | Estado | Commit del Fix | Fecha Re-Test | Dictamen QA |
|---|---|:---:|---|:---:|:---:|---|:---:|:---:|
| `BUG-H23-WEB-01` | **Desfase severo contra `origin/develop` (116 commits atrás) con 4 conflictos reales de fusión (`KanbanBoard.tsx`, `api-generated.d.ts`, `MisionesModal.test.tsx`, `H17-detalle-mision.md`) y ausencia de contratos/refactors recientes de `develop`.** | Crítica | `src/components/mando/KanbanBoard.tsx`, `src/types/api-generated.d.ts`, `src/components/mando/misiones/__tests__/MisionesModal.test.tsx`, `docs/manuals/H17-detalle-mision.md`, `src/services/misionesService.ts`, `src/lib/socket/roomManager.ts` | 06/12/2026 23:25 | `ABIERTO` | Pendiente (Rechazado en Code Review) | (Pendiente) | 🔴 **BLOQUEANTE:** `git merge-tree --write-tree develop HEAD` falla (`exit 1`) con 4 conflictos; faltan rutas OpenAPI y `roomManager.ts` de `develop`. |
| `BUG-H23-WEB-02` | **Falso positivo en indicador `"En vivo"` de `MisionTimeline` sin verificación ACK al unirse a la sala restringida `mision:{misionId}`, persistencia visual durante estados de error REST y omisión de `suscribirSalasSocket`.** | Alta | `src/hooks/useMisionHitosTimeline.ts` (líneas 157-191 y 216-223) y `src/components/mando/mision/MisionTimeline.tsx` (líneas 106-116) | 06/12/2026 23:25 | `ABIERTO` | Pendiente (Rechazado en Code Review) | (Pendiente) | 🔴 **ABIERTO:** Un socket sin JWT válido conecta con `connected: true`, recibe `{ ok: false }` desde `sgrai-api` y la UI sigue mostrando `"En vivo"` (incluso ante error REST). |
| `BUG-H23-WEB-03` | **Manual de usuario HU-23 sin capturas de pantalla obligatorias en `/docs/manuals/assets/h23-timeline-mision-hitos/` (`GEMINI.md § 7`) y emoji residual `[ 👁 Ver Detalles ]` en `docs/manuals/H17-detalle-mision.md:43`.** | Media | `docs/manuals/H23-timeline-mision-hitos.md`, `docs/manuals/assets/h23-timeline-mision-hitos/` (inexistente) y `docs/manuals/H17-detalle-mision.md` (línea 43) | 06/12/2026 23:25 | `ABIERTO` | Pendiente (Rechazado en Code Review) | (Pendiente) | 🔴 **ABIERTO:** Incumple el estándar de documentación con evidencias visuales e infringe la prohibición de emojis (`GEMINI.md § 3` y `§ 7`). |
| `BUG-H23-WEB-04` | **Código de hito real `PATRULLA_EN_TRANSITO` emitido por `sgrai-api` no mapeado en `obtenerVarianteChipHito`, cayendo en variante gris `neutral` en lugar de `warning`.** | Baja | `src/lib/utils/misionHitosUtils.ts` (líneas 185-231) | 06/12/2026 23:25 | `ABIERTO` | Pendiente (Rechazado en Code Review) | (Pendiente) | 🟡 **ABIERTO:** Verificado en respuestas reales de `MIS-H38-0001` y `MIS-EST-0001`; requiere mapeo explícito a variante semántica activa (`warning`). |

---

## 3. Matriz Consolidada de Casos de Prueba (13 Columnas Institucionales)

| ID Caso | Título del Caso de Prueba | Tipo de Prueba | Nivel | Prioridad | Precondición | Datos de Prueba (Payload / Headers / Query) | Resultado Esperado | Resultado Obtenido | Estado | Fecha / Hora Ejecución | Fecha / Hora Re-Test | Solución / Commit |
|---|---|---|---|---|---|---|---|---|:---:|:---:|:---:|---|
| `BUG-H23-WEB-01` | Sincronización Gitflow con `origin/develop` sin conflictos de fusión y alineación OpenAPI / refactors recientes (`roomManager.ts`, `misionesService.ts`, H60/H68/H25) | Integración / Gitflow | Repositorio / CI | Crítica | Rama `feature/h23-timeline-mision-hitos` comparada contra `develop` / `origin/develop` | `git rev-list --left-right --count develop...HEAD` y `git merge-tree --write-tree develop HEAD` | Fusión limpia (`exit 0`, 0 conflictos) preservando `MisionTimeline` (HU-23), endpoints recientes en `api-generated.d.ts` y `suscribirSalasSocket` | **116 commits de desfase**; `merge-tree` falla con `exit 1` y **4 conflictos de contenido** en `KanbanBoard.tsx`, `api-generated.d.ts`, `MisionesModal.test.tsx` y `H17-detalle-mision.md` | **ABIERTO** | 06/12/2026 23:25 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H23-WEB-02` | Validación ACK de suscripción a sala restringida `mision:{misionId}`, consistencia del badge `En vivo` ante fallo REST/JWT y gestión con `suscribirSalasSocket` | Tiempo Real / Seguridad WS | Hook / Componente | Alta | Servidor Socket.io activo en `:3001` con `esSalaRestringida('mision:...')`; hook `useMisionHitosTimeline` y componente `MisionTimeline` | Handshake Socket sin token JWT válido o respuesta HTTP `403` / `500` en `GET /api/misiones/{id}/hitos` mientras `socket.connected === true` | Solo mostrar `En vivo` cuando la suscripción a `mision:{id}` retorne ACK `{ ok: true }` y no exista error REST activo; administrar salas sin duplicar ni omitir cleanup | Socket anónimo responde `{ ok: false }` desde servidor pero el hook fija `conectado = true` sin ACK; el chip verde `En vivo` permanece visible junto al recuadro rojo de error REST | **ABIERTO** | 06/12/2026 23:25 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H23-WEB-03` | Cumplimiento de manual de usuario `GEMINI.md § 7` (capturas reales en `/docs/manuals/assets/h23-timeline-mision-hitos/`) y erradicación de emojis en `H17-detalle-mision.md` | Documentación / UI Estándar | Documentación | Media | Archivos `docs/manuals/H23-timeline-mision-hitos.md`, `docs/manuals/H17-detalle-mision.md` y carpeta `docs/manuals/assets/` | Inspección de enlaces de imagen en `H23-timeline-mision-hitos.md`, listado de `docs/manuals/assets/` y búsqueda de emojis en `H17-detalle-mision.md` | Manual HU-23 con capturas reales alojadas en `/docs/manuals/assets/h23-timeline-mision-hitos/` y cero emojis en manuales relacionados | Carpeta `/docs/manuals/assets/h23-timeline-mision-hitos/` inexistente (`SIN_CAPTURAS_H23`), manual sin imágenes y línea 43 de `H17-detalle-mision.md` mantiene `[ 👁 Ver Detalles ]` | **ABIERTO** | 06/12/2026 23:25 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H23-WEB-04` | Mapeo semántico de variante `<Chip />` para código de hito operativo `PATRULLA_EN_TRANSITO` emitido por `sgrai-api` | Funcional / UI | Utilidad / Chip | Baja | Respuesta real `GET /api/misiones/{id}/hitos` para `MIS-H38-0001` y `MIS-EST-0001` con hito `PATRULLA_EN_TRANSITO` | `obtenerVarianteChipHito('PATRULLA_EN_TRANSITO')` en `src/lib/utils/misionHitosUtils.ts` | Clasificar `PATRULLA_EN_TRANSITO` en variante operativa activa `'warning'` (equivalente a `EN_RUTA`) | Al no estar listado en el `switch`, `obtenerVarianteChipHito` retorna `'neutral'` (apariencia gris de planificación) | **ABIERTO** | 06/12/2026 23:25 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `CP-H23-WEB-01` | Visualización de esqueleto de carga (`mision-timeline-loading`) mientras responde `GET /api/misiones/{id}/hitos` | Funcional / UI | Componente | Media | `MisionTimeline` montado con `misionId="mision-hu23-1"` y promesa pendiente en `obtenerHitosMision` | Render de `<MisionTimeline misionId="mision-hu23-1" />` con `obtenerHitosMision` pendiente | Renderizar contenedor `data-testid="mision-timeline-loading"` con `role="status"` y 3 esqueletos hasta completar la consulta | `expect(screen.getByTestId('mision-timeline-loading')).toBeInTheDocument()` aprobado en `MisionTimeline.test.tsx` (test 1/7) | **APROBADO** | 06/12/2026 23:25 | - | test(mando): cubrir timeline cronológico, GPS y Socket.io en Vitest |
| `CP-H23-WEB-02` | Ordenamiento cronológico ascendente determinista `(creadoEn ASC, id ASC)` y desempate estable cuando coinciden marcas temporales | Funcional / Lógica | Servicio / Componente | Crítica | Arreglo de hitos desordenados incluyendo empate en `creadoEn = '2026-11-30T23:45:00.000Z'` y duplicado por `id` | `[hitoTardio, hitoEmpateB('hito-2b'), hitoInicial, hitoEmpateA('hito-2a')]` en `MisionTimeline.test.tsx` y `[h-2, h-1, h-2]` en `misionesService.test.ts` | Renderizar y retornar lista ascendente `[hito-1, hito-2a, hito-2b, hito-3]` eliminando duplicados por `id` | Orden y deduplicación verificados en `MisionTimeline.test.tsx` (test 2/7) y `misionesService.test.ts` (`obtenerHitosMision` test 1/6) | **APROBADO** | 06/12/2026 23:25 | - | feat(misiones): agregar servicio y utilidades para timeline de hitos |
| `CP-H23-WEB-03` | Presentación de fecha y hora local chilena (`America/Santiago`, formato `DD-MM-YYYY HH:mm:ss`) con fallback `Intl.DateTimeFormat` | Funcional / I18n | Utilidad / Componente | Alta | Hitos con campos `fechaLocal`/`horaLocal`/`fechaHoraChile` y respaldo ISO UTC | `creadoEn: '2026-11-30T23:40:00.000Z'`, `fechaHoraChile: '30-11-2026 20:40:00'` | Exhibir formato `DD-MM-YYYY HH:mm:ss` y leyenda `Hora local Chile (America/Santiago)` en cabecera de la línea de tiempo | Verificado en `timeline-hito-fecha-hito-1` (`30-11-2026 20:40:00`) y `timeline-hito-fecha-hito-3` (`30-11-2026 20:55:00`) dentro de `MisionTimeline.test.tsx` | **APROBADO** | 06/12/2026 23:25 | - | feat(mando): implementar MisionTimeline con Socket.io y centrado en mapa |
| `CP-H23-WEB-04` | Renderizado de etiqueta legible en español (`etiqueta` o fallback `formatearHitoBitacora`) y detalle descriptivo del hito | Funcional / UI | Componente | Alta | Hitos con `etiqueta` entregada por API y detalle técnico en `descripcion` | `hito: 'DESPACHADA'`, `etiqueta: 'Despacho'`, `descripcion: 'Misión despachada desde Centro de Mando.'` | Desplegar `<Chip variant={variante} size="sm">{etiqueta}</Chip>` y párrafo descriptivo por cada ítem del timeline | Etiquetas en español y descripciones validadas en `MisionTimeline.test.tsx` y `MisionDetalleModal.test.tsx` | **APROBADO** | 06/12/2026 23:25 | - | feat(mando): implementar MisionTimeline con Socket.io y centrado en mapa |
| `CP-H23-WEB-05` | Identificación de funcionario responsable (`nombre` y `rolNombre`) y fallback institucional cuando `registradoPor === null` | Funcional / Dominio | Utilidad / Componente | Alta | Hito humano con `registradoPor` poblado e hito de sistema con `registradoPor: null` | `registradoPor: { nombre: 'Carlos Muñoz', rolNombre: 'Patrulla' }` vs `registradoPor: null` | Mostrar `Carlos Muñoz (Patrulla)` con ícono `User` y `Sistema / Registro automático` con ícono `Cpu` cuando es nulo | Verificado en `timeline-hito-responsable-hito-3` y `timeline-hito-responsable-hito-1` en `MisionTimeline.test.tsx` (test 2/7) | **APROBADO** | 06/12/2026 23:25 | - | feat(misiones): agregar servicio y utilidades para timeline de hitos |
| `CP-H23-WEB-06` | Visibilidad condicional de coordenadas GPS y botón `"Ver en mapa"` con navegación desde `KanbanBoard` hacia `MapaOperativoMando` | Funcional / GIS | Integración Componentes | Alta | Hito con `tieneCoordenadas: true` (`-39.819588, -73.245209`) e hito administrativo (`tieneCoordenadas: false`) | Clic en `timeline-hito-mapa-btn-hito-gps` dentro de `MisionTimeline` / `MisionDetalleModal` / `MapaOperativoMando` | Mostrar coordenadas formateadas (5 decimales) y botón solo cuando `tieneCoordenadas === true`; cerrar modales/drawer, cambiar vista a `'mapa'`, ejecutar `flyTo` y mostrar marcador + banner `banner-hito-centrado-mapa` | Validado en `MisionTimeline.test.tsx` (test 3/7), `MisionDetalleModal.test.tsx` (HU-23), `MapaOperativoMandoInner.test.tsx` y `MapaOperativoMando.telemetria.test.tsx` | **APROBADO** | 06/12/2026 23:25 | - | feat(mando): implementar MisionTimeline con Socket.io y centrado en mapa |
| `CP-H23-WEB-07` | Despliegue de mini-mapa inline de respaldo (`DynamicHitoMiniMapa`) cuando no se provee `onVerEnMapa` | Funcional / UI | Componente | Media | `MisionTimeline` montado sin prop `onVerEnMapa` y con hito con coordenadas válidas | Render `<MisionTimeline misionId="mision-hu23-1" />` + clic en `timeline-hito-mapa-btn-hito-inline-gps` | Desplegar contenedor `timeline-hito-minimapa-hito-inline-gps` debajo del hito y conmutar etiqueta a `"Ocultar mapa"` | Verificado en `MisionTimeline.test.tsx` (test 4/7) | **APROBADO** | 06/12/2026 23:25 | - | feat(mando): implementar MisionTimeline con Socket.io y centrado en mapa |
| `CP-H23-WEB-08` | Manejo de estado vacío (`data: []`) para misiones existentes sin hitos registrados aún | Funcional / Resiliencia | Servicio / Componente | Alta | Respuesta `200 OK` con `data: []` desde `GET /api/misiones/{id}/hitos` | `{ message: 'Sin hitos', data: [] }` en `misionesService.test.ts` y `MisionTimeline.test.tsx` | Retornar `exito: true, data: []` y mostrar tarjeta `mision-timeline-empty` con mensaje `"Sin hitos registrados aún"` | Verificado en `misionesService.test.ts` (test 2/6 HU-23) y `MisionTimeline.test.tsx` (test 5/7) | **APROBADO** | 06/12/2026 23:25 | - | feat(mando): implementar MisionTimeline con Socket.io y centrado en mapa |
| `CP-H23-WEB-09` | Manejo tipado de errores HTTP (`400`, `401`, `403`, `404`, `500`) y recuperación con botón `"Reintentar"` en `MisionTimeline` | Seguridad / Resiliencia | Servicio / Componente | Alta | Respuestas HTTP de error simuladas en `apiClient.GET` y reintento posterior exitoso | `obtenerHitosMision('   ')` (400), `status: 403`, `status: 404`, rechazo de red (`500`) y reintento manual en `MisionTimeline` | Mapear mensajes claros en español según código HTTP sin caer en mocks locales y permitir recarga sin recargar la página al pulsar `"Reintentar"` | Verificado en `misionesService.test.ts` (tests 3-6 HU-23) y `MisionTimeline.test.tsx` (test 6/7) | **APROBADO** | 06/12/2026 23:25 | - | feat(misiones): agregar servicio y utilidades para timeline de hitos |
| `CP-H23-WEB-10` | Actualización reactiva vía WebSocket `mision:hito_registrado` (filtrado por `misionId`, deduplicación por `id`, orden ante concurrencia y limpieza `leave`/`salir`) | Tiempo Real / Concurrencia | Hook / Componente | Crítica | `MisionTimeline` montado en `mision-hu23-1` con `socket` mock conectado | Emisión concurrente de hito de otra misión (`otra-mision-999`), hito tardío (`h-30`), hito intermedio (`h-20`) y duplicados de `h-30` / `h-20`; luego `unmount()` | Filtrar `hitoOtraMision`, insertar `[h-10, h-20, h-30]` en orden exacto sin duplicados y emitir `leave`/`salir` sobre `mision:mision-hu23-1` al desmontar sin salir de `sala:encargados` | Verificado en `MisionTimeline.test.tsx` (test 7/7) | **APROBADO** | 06/12/2026 23:25 | - | test(mando): cubrir timeline cronológico, GPS y Socket.io en Vitest |
| `CP-H23-WEB-11` | Integración de `MisionTimeline` en `MisionDetalleModal` y apertura contextual desde `IncidenteDetalleDrawer`, `MisionesModal` y `PanelPatrullasModal` | Integración / UX | Modal / Drawer / Tabla | Crítica | `MisionDetalleModal` abierto sobre tablero/drawer o modal de Misiones | Props `misionId`, `onVerEnMapa` en `MisionDetalleModal`; columna de acción `"Ver Detalles"` en `MisionesTabla` / `MisionesModal` | Reemplazar bitácora antigua por `<MisionTimeline />` sin pérdida de contexto y permitir apertura directa desde el listado de misiones | Validado en `MisionDetalleModal.test.tsx` (26/26), `MisionesModal.test.tsx` (4/4) e `IncidenteDetalleDrawer.test.tsx` (30/30) | **APROBADO** | 06/12/2026 23:25 | - | feat(mando): implementar MisionTimeline con Socket.io y centrado en mapa |
| `CP-H23-WEB-12` | Conformidad visual del código UI con `GEMINI.md § 3` y `AGENTS.md § 1` (componentes base, bordes `0px`, Lucide sin emojis en TSX y sin `next/font/google`) | Calidad Visual / Arquitectura | Componente TSX / CSS | Alta | Archivos `MisionTimeline.tsx`, `MisionTimeline.module.css` y `src/` | Inspección de TSX/CSS, aserción regex `\p{Extended_Pictographic}` en test y comando `grep -rn "next/font/google" src` | Uso exclusivo de `<Heading>`, `<Chip>`, `<Button>`, `border-radius: 0px` (`9999px` solo en `.liveDot`), cero emojis en TSX y cero imports `next/font/google` | Regex sin emojis aprobado en `MisionTimeline.test.tsx`, estilos `0px` verificados y `grep` retornó `OK: sin Google Fonts` | **APROBADO** | 06/12/2026 23:25 | - | feat(mando): implementar MisionTimeline con Socket.io y centrado en mapa |
| `CP-H23-WEB-13` | Contrato real `GET /api/misiones/{id}/hitos` y esquema OpenAPI `0.13.0` contra `sgrai-api` (`200`, `200 data:[]`, `400`, `401`, `403`, `404`) | Integración E2E / Seguridad | API REST / OpenAPI | Crítica | `sgrai-api` activa en `:3001` y MySQL `:3306` con usuarios semilla | Peticiones `curl` con JWT Encargado (`MIS-H38-0001` y `MIS-2026-9005`), Supervisor, Admin, Brigadista (`403`), sin token (`401`), UUID inválido (`400`) e inexistente (`404`) | Códigos HTTP exactos según RBAC (`misiones:leer`) y payload `MisionHitoTimelineItem[]` ordenado con zona `America/Santiago` | Todas las respuestas (`200`, `200 []`, `400`, `401`, `403`, `404`) y existencia del endpoint en `/openapi.json` (`0.13.0`) confirmadas en vivo | **APROBADO** | 06/12/2026 23:25 | - | chore(api): sincronizar tipos OpenAPI para hitos de misión (HU-23) |
| `CP-H23-WEB-14` | Comprobación en vivo de autenticación JWT para sala Socket.io `mision:{misionId}` contra servidor `http://localhost:3001` | Integración E2E / Seguridad WS | WebSocket | Alta | `sgrai-api` Socket.io escuchando en `http://localhost:3001/socket.io/` | Cliente Node `socket.io-client` anónimo vs cliente autenticado con JWT Encargado ejecutando `join` a `mision:f3800000-0000-4000-8000-000000000001` | Servidor rechaza unión anónima con `{ ok: false }` y autoriza unión autenticada con `{ ok: true }` | Confirmado en vivo: anónimo `{ ok: false, error: "Se requiere autenticación JWT..." }` y Encargado `{ ok: true }` | **APROBADO** | 06/12/2026 23:25 | - | feat(mando): implementar MisionTimeline con Socket.io y centrado en mapa |
| `CP-H23-WEB-15` | Regresión completa Vitest (`npm test`, `npm test -- -t "HU-23"`), `npm run lint` y verificación TypeScript de `src/` | Regresión / Estático | Suite / Proyecto | Crítica | Repositorio en `feature/h23-timeline-mision-hitos` | `npm test`, `npm test -- -t "HU-23"`, `npm run lint`, `npx tsc --noEmit` | Cero fallos en suite Vitest, cero errores ESLint y cero errores TS en código fuente `src/` | `npm test`: **159 archivos / 1172 tests passed** (`36.54s`); `-t "HU-23"`: **13 passed** (`5` archivos); `lint`: `exit 0`; `tsc`: 0 errores en `src/` (14 errores solo en `.next/types/` obsoletos) | **APROBADO** | 06/12/2026 23:25 | - | test(mando): cubrir timeline cronológico, GPS y Socket.io en Vitest |

---

## 4. Matriz en Formato TSV

```tsv
ID Caso	Título del Caso de Prueba	Tipo de Prueba	Nivel	Prioridad	Precondición	Datos de Prueba (Payload / Headers / Query)	Resultado Esperado	Resultado Obtenido	Estado	Fecha / Hora Ejecución	Fecha / Hora Re-Test	Solución / Commit
BUG-H23-WEB-01	Sincronización Gitflow con origin/develop sin conflictos de fusión y alineación OpenAPI / refactors recientes (roomManager.ts, misionesService.ts, H60/H68/H25)	Integración / Gitflow	Repositorio / CI	Crítica	Rama feature/h23-timeline-mision-hitos comparada contra develop / origin/develop	git rev-list --left-right --count develop...HEAD y git merge-tree --write-tree develop HEAD	Fusión limpia (exit 0, 0 conflictos) preservando MisionTimeline (HU-23), endpoints recientes en api-generated.d.ts y suscribirSalasSocket	116 commits de desfase; merge-tree falla con exit 1 y 4 conflictos de contenido en KanbanBoard.tsx, api-generated.d.ts, MisionesModal.test.tsx y H17-detalle-mision.md	ABIERTO	06/12/2026 23:25	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H23-WEB-02	Validación ACK de suscripción a sala restringida mision:{misionId}, consistencia del badge En vivo ante fallo REST/JWT y gestión con suscribirSalasSocket	Tiempo Real / Seguridad WS	Hook / Componente	Alta	Servidor Socket.io activo en :3001 con esSalaRestringida('mision:...'); hook useMisionHitosTimeline y componente MisionTimeline	Handshake Socket sin token JWT válido o respuesta HTTP 403 / 500 en GET /api/misiones/{id}/hitos mientras socket.connected === true	Solo mostrar En vivo cuando la suscripción a mision:{id} retorne ACK { ok: true } y no exista error REST activo; administrar salas sin duplicar ni omitir cleanup	Socket anónimo responde { ok: false } desde servidor pero el hook fija conectado = true sin ACK; el chip verde En vivo permanece visible junto al recuadro rojo de error REST	ABIERTO	06/12/2026 23:25	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H23-WEB-03	Cumplimiento de manual de usuario GEMINI.md § 7 (capturas reales en /docs/manuals/assets/h23-timeline-mision-hitos/) y erradicación de emojis en H17-detalle-mision.md	Documentación / UI Estándar	Documentación	Media	Archivos docs/manuals/H23-timeline-mision-hitos.md, docs/manuals/H17-detalle-mision.md y carpeta docs/manuals/assets/	Inspección de enlaces de imagen en H23-timeline-mision-hitos.md, listado de docs/manuals/assets/ y búsqueda de emojis en H17-detalle-mision.md	Manual HU-23 con capturas reales alojadas en /docs/manuals/assets/h23-timeline-mision-hitos/ y cero emojis en manuales relacionados	Carpeta /docs/manuals/assets/h23-timeline-mision-hitos/ inexistente (SIN_CAPTURAS_H23), manual sin imágenes y línea 43 de H17-detalle-mision.md mantiene [ 👁 Ver Detalles ]	ABIERTO	06/12/2026 23:25	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H23-WEB-04	Mapeo semántico de variante <Chip /> para código de hito operativo PATRULLA_EN_TRANSITO emitido por sgrai-api	Funcional / UI	Utilidad / Chip	Baja	Respuesta real GET /api/misiones/{id}/hitos para MIS-H38-0001 y MIS-EST-0001 con hito PATRULLA_EN_TRANSITO	obtenerVarianteChipHito('PATRULLA_EN_TRANSITO') en src/lib/utils/misionHitosUtils.ts	Clasificar PATRULLA_EN_TRANSITO en variante operativa activa 'warning' (equivalente a EN_RUTA)	Al no estar listado en el switch, obtenerVarianteChipHito retorna 'neutral' (apariencia gris de planificación)	ABIERTO	06/12/2026 23:25	(Pendiente)	Pendiente (Rechazado en Code Review)
CP-H23-WEB-01	Visualización de esqueleto de carga (mision-timeline-loading) mientras responde GET /api/misiones/{id}/hitos	Funcional / UI	Componente	Media	MisionTimeline montado con misionId="mision-hu23-1" y promesa pendiente en obtenerHitosMision	Render de <MisionTimeline misionId="mision-hu23-1" /> con obtenerHitosMision pendiente	Renderizar contenedor data-testid="mision-timeline-loading" con role="status" y 3 esqueletos hasta completar la consulta	expect(screen.getByTestId('mision-timeline-loading')).toBeInTheDocument() aprobado en MisionTimeline.test.tsx (test 1/7)	APROBADO	06/12/2026 23:25	-	test(mando): cubrir timeline cronológico, GPS y Socket.io en Vitest
CP-H23-WEB-02	Ordenamiento cronológico ascendente determinista (creadoEn ASC, id ASC) y desempate estable cuando coinciden marcas temporales	Funcional / Lógica	Servicio / Componente	Crítica	Arreglo de hitos desordenados incluyendo empate en creadoEn = '2026-11-30T23:45:00.000Z' y duplicado por id	[hitoTardio, hitoEmpateB('hito-2b'), hitoInicial, hitoEmpateA('hito-2a')] en MisionTimeline.test.tsx y [h-2, h-1, h-2] en misionesService.test.ts	Renderizar y retornar lista ascendente [hito-1, hito-2a, hito-2b, hito-3] eliminando duplicados por id	Orden y deduplicación verificados en MisionTimeline.test.tsx (test 2/7) y misionesService.test.ts (obtenerHitosMision test 1/6)	APROBADO	06/12/2026 23:25	-	feat(misiones): agregar servicio y utilidades para timeline de hitos
CP-H23-WEB-03	Presentación de fecha y hora local chilena (America/Santiago, formato DD-MM-YYYY HH:mm:ss) con fallback Intl.DateTimeFormat	Funcional / I18n	Utilidad / Componente	Alta	Hitos con campos fechaLocal/horaLocal/fechaHoraChile y respaldo ISO UTC	creadoEn: '2026-11-30T23:40:00.000Z', fechaHoraChile: '30-11-2026 20:40:00'	Exhibir formato DD-MM-YYYY HH:mm:ss y leyenda Hora local Chile (America/Santiago) en cabecera de la línea de tiempo	Verificado en timeline-hito-fecha-hito-1 (30-11-2026 20:40:00) y timeline-hito-fecha-hito-3 (30-11-2026 20:55:00) dentro de MisionTimeline.test.tsx	APROBADO	06/12/2026 23:25	-	feat(mando): implementar MisionTimeline con Socket.io y centrado en mapa
CP-H23-WEB-04	Renderizado de etiqueta legible en español (etiqueta o fallback formatearHitoBitacora) y detalle descriptivo del hito	Funcional / UI	Componente	Alta	Hitos con etiqueta entregada por API y detalle técnico en descripcion	hito: 'DESPACHADA', etiqueta: 'Despacho', descripcion: 'Misión despachada desde Centro de Mando.'	Desplegar <Chip variant={variante} size="sm">{etiqueta}</Chip> y párrafo descriptivo por cada ítem del timeline	Etiquetas en español y descripciones validadas en MisionTimeline.test.tsx y MisionDetalleModal.test.tsx	APROBADO	06/12/2026 23:25	-	feat(mando): implementar MisionTimeline con Socket.io y centrado en mapa
CP-H23-WEB-05	Identificación de funcionario responsable (nombre y rolNombre) y fallback institucional cuando registradoPor === null	Funcional / Dominio	Utilidad / Componente	Alta	Hito humano con registradoPor poblado e hito de sistema con registradoPor: null	registradoPor: { nombre: 'Carlos Muñoz', rolNombre: 'Patrulla' } vs registradoPor: null	Mostrar Carlos Muñoz (Patrulla) con ícono User y Sistema / Registro automático con ícono Cpu cuando es nulo	Verificado en timeline-hito-responsable-hito-3 y timeline-hito-responsable-hito-1 en MisionTimeline.test.tsx (test 2/7)	APROBADO	06/12/2026 23:25	-	feat(misiones): agregar servicio y utilidades para timeline de hitos
CP-H23-WEB-06	Visibilidad condicional de coordenadas GPS y botón "Ver en mapa" con navegación desde KanbanBoard hacia MapaOperativoMando	Funcional / GIS	Integración Componentes	Alta	Hito con tieneCoordenadas: true (-39.819588, -73.245209) e hito administrativo (tieneCoordenadas: false)	Clic en timeline-hito-mapa-btn-hito-gps dentro de MisionTimeline / MisionDetalleModal / MapaOperativoMando	Mostrar coordenadas formateadas (5 decimales) y botón solo cuando tieneCoordenadas === true; cerrar modales/drawer, cambiar vista a 'mapa', ejecutar flyTo y mostrar marcador + banner banner-hito-centrado-mapa	Validado en MisionTimeline.test.tsx (test 3/7), MisionDetalleModal.test.tsx (HU-23), MapaOperativoMandoInner.test.tsx y MapaOperativoMando.telemetria.test.tsx	APROBADO	06/12/2026 23:25	-	feat(mando): implementar MisionTimeline con Socket.io y centrado en mapa
CP-H23-WEB-07	Despliegue de mini-mapa inline de respaldo (DynamicHitoMiniMapa) cuando no se provee onVerEnMapa	Funcional / UI	Componente	Media	MisionTimeline montado sin prop onVerEnMapa y con hito con coordenadas válidas	Render <MisionTimeline misionId="mision-hu23-1" /> + clic en timeline-hito-mapa-btn-hito-inline-gps	Desplegar contenedor timeline-hito-minimapa-hito-inline-gps debajo del hito y conmutar etiqueta a "Ocultar mapa"	Verificado en MisionTimeline.test.tsx (test 4/7)	APROBADO	06/12/2026 23:25	-	feat(mando): implementar MisionTimeline con Socket.io y centrado en mapa
CP-H23-WEB-08	Manejo de estado vacío (data: []) para misiones existentes sin hitos registrados aún	Funcional / Resiliencia	Servicio / Componente	Alta	Respuesta 200 OK con data: [] desde GET /api/misiones/{id}/hitos	{ message: 'Sin hitos', data: [] } en misionesService.test.ts y MisionTimeline.test.tsx	Retornar exito: true, data: [] y mostrar tarjeta mision-timeline-empty con mensaje "Sin hitos registrados aún"	Verificado en misionesService.test.ts (test 2/6 HU-23) y MisionTimeline.test.tsx (test 5/7)	APROBADO	06/12/2026 23:25	-	feat(mando): implementar MisionTimeline con Socket.io y centrado en mapa
CP-H23-WEB-09	Manejo tipado de errores HTTP (400, 401, 403, 404, 500) y recuperación con botón "Reintentar" en MisionTimeline	Seguridad / Resiliencia	Servicio / Componente	Alta	Respuestas HTTP de error simuladas en apiClient.GET y reintento posterior exitoso	obtenerHitosMision('   ') (400), status: 403, status: 404, rechazo de red (500) y reintento manual en MisionTimeline	Mapear mensajes claros en español según código HTTP sin caer en mocks locales y permitir recarga sin recargar la página al pulsar "Reintentar"	Verificado en misionesService.test.ts (tests 3-6 HU-23) y MisionTimeline.test.tsx (test 6/7)	APROBADO	06/12/2026 23:25	-	feat(misiones): agregar servicio y utilidades para timeline de hitos
CP-H23-WEB-10	Actualización reactiva vía WebSocket mision:hito_registrado (filtrado por misionId, deduplicación por id, orden ante concurrencia y limpieza leave/salir)	Tiempo Real / Concurrencia	Hook / Componente	Crítica	MisionTimeline montado en mision-hu23-1 con socket mock conectado	Emisión concurrente de hito de otra misión (otra-mision-999), hito tardío (h-30), hito intermedio (h-20) y duplicados de h-30 / h-20; luego unmount()	Filtrar hitoOtraMision, insertar [h-10, h-20, h-30] en orden exacto sin duplicados y emitir leave/salir sobre mision:mision-hu23-1 al desmontar sin salir de sala:encargados	Verificado en MisionTimeline.test.tsx (test 7/7)	APROBADO	06/12/2026 23:25	-	test(mando): cubrir timeline cronológico, GPS y Socket.io en Vitest
CP-H23-WEB-11	Integración de MisionTimeline en MisionDetalleModal y apertura contextual desde IncidenteDetalleDrawer, MisionesModal y PanelPatrullasModal	Integración / UX	Modal / Drawer / Tabla	Crítica	MisionDetalleModal abierto sobre tablero/drawer o modal de Misiones	Props misionId, onVerEnMapa en MisionDetalleModal; columna de acción "Ver Detalles" en MisionesTabla / MisionesModal	Reemplazar bitácora antigua por <MisionTimeline /> sin pérdida de contexto y permitir apertura directa desde el listado de misiones	Validado en MisionDetalleModal.test.tsx (26/26), MisionesModal.test.tsx (4/4) e IncidenteDetalleDrawer.test.tsx (30/30)	APROBADO	06/12/2026 23:25	-	feat(mando): implementar MisionTimeline con Socket.io y centrado en mapa
CP-H23-WEB-12	Conformidad visual del código UI con GEMINI.md § 3 y AGENTS.md § 1 (componentes base, bordes 0px, Lucide sin emojis en TSX y sin next/font/google)	Calidad Visual / Arquitectura	Componente TSX / CSS	Alta	Archivos MisionTimeline.tsx, MisionTimeline.module.css y src/	Inspección de TSX/CSS, aserción regex Extended_Pictographic en test y comando grep -rn "next/font/google" src	Uso exclusivo de <Heading>, <Chip>, <Button>, border-radius: 0px (9999px solo en .liveDot), cero emojis en TSX y cero imports next/font/google	Regex sin emojis aprobado en MisionTimeline.test.tsx, estilos 0px verificados y grep retornó OK: sin Google Fonts	APROBADO	06/12/2026 23:25	-	feat(mando): implementar MisionTimeline con Socket.io y centrado en mapa
CP-H23-WEB-13	Contrato real GET /api/misiones/{id}/hitos y esquema OpenAPI 0.13.0 contra sgrai-api (200, 200 data:[], 400, 401, 403, 404)	Integración E2E / Seguridad	API REST / OpenAPI	Crítica	sgrai-api activa en :3001 y MySQL :3306 con usuarios semilla	Peticiones curl con JWT Encargado (MIS-H38-0001 y MIS-2026-9005), Supervisor, Admin, Brigadista (403), sin token (401), UUID inválido (400) e inexistente (404)	Códigos HTTP exactos según RBAC (misiones:leer) y payload MisionHitoTimelineItem[] ordenado con zona America/Santiago	Todas las respuestas (200, 200 [], 400, 401, 403, 404) y existencia del endpoint en /openapi.json (0.13.0) confirmadas en vivo	APROBADO	06/12/2026 23:25	-	chore(api): sincronizar tipos OpenAPI para hitos de misión (HU-23)
CP-H23-WEB-14	Comprobación en vivo de autenticación JWT para sala Socket.io mision:{misionId} contra servidor http://localhost:3001	Integración E2E / Seguridad WS	WebSocket	Alta	sgrai-api Socket.io escuchando en http://localhost:3001/socket.io/	Cliente Node socket.io-client anónimo vs cliente autenticado con JWT Encargado ejecutando join a mision:f3800000-0000-4000-8000-000000000001	Servidor rechaza unión anónima con { ok: false } y autoriza unión autenticada con { ok: true }	Confirmado en vivo: anónimo { ok: false, error: "Se requiere autenticación JWT..." } y Encargado { ok: true }	APROBADO	06/12/2026 23:25	-	feat(mando): implementar MisionTimeline con Socket.io y centrado en mapa
CP-H23-WEB-15	Regresión completa Vitest (npm test, npm test -- -t "HU-23"), npm run lint y verificación TypeScript de src/	Regresión / Estático	Suite / Proyecto	Crítica	Repositorio en feature/h23-timeline-mision-hitos	npm test, npm test -- -t "HU-23", npm run lint, npx tsc --noEmit	Cero fallos en suite Vitest, cero errores ESLint y cero errores TS en código fuente src/	npm test: 159 archivos / 1172 tests passed (36.54s); -t "HU-23": 13 passed (5 archivos); lint: exit 0; tsc: 0 errores en src/ (14 errores solo en .next/types/ obsoletos)	APROBADO	06/12/2026 23:25	-	test(mando): cubrir timeline cronológico, GPS y Socket.io en Vitest
```

---

## 5. Guía de Ejecución y Replicabilidad Paso a Paso

### 5.1 Auditoría Gitflow contra `origin/develop` (`BUG-H23-WEB-01`)
**Comandos ejecutados:**
```bash
git rev-list --left-right --count develop...HEAD
git merge-tree --write-tree develop HEAD
```

**Resultado observado:**
```text
116	5
92da636d951dd26c16aff78bd0b61fbd522ed6ed
Auto-fusionando docs/manuals/H17-detalle-mision.md
CONFLICTO (contenido): Conflicto de fusión en docs/manuals/H17-detalle-mision.md
Auto-fusionando src/components/mando/KanbanBoard.tsx
CONFLICTO (contenido): Conflicto de fusión en src/components/mando/KanbanBoard.tsx
Auto-fusionando src/components/mando/misiones/__tests__/MisionesModal.test.tsx
CONFLICTO (contenido): Conflicto de fusión en src/components/mando/misiones/__tests__/MisionesModal.test.tsx
Auto-fusionando src/types/api-generated.d.ts
CONFLICTO (contenido): Conflicto de fusión en src/types/api-generated.d.ts
merge-tree exit: 1
```

---

### 5.2 Suite Automatizada Vitest (Focalizada, Filtrada `HU-23` y Regresión Global)
**Comandos ejecutados:**
```bash
npx vitest run \
  src/components/mando/mision/__tests__/MisionTimeline.test.tsx \
  src/components/mando/mision/__tests__/MisionDetalleModal.test.tsx \
  src/services/__tests__/misionesService.test.ts \
  src/components/mando/__tests__/IncidenteDetalleDrawer.test.tsx \
  src/components/mando/__tests__/MapaOperativoMandoInner.test.tsx \
  src/components/mando/__tests__/MapaOperativoMando.telemetria.test.tsx \
  src/components/mando/misiones/__tests__/MisionesModal.test.tsx

npm test -- -t "HU-23"
npm test
```

**Resultados observados:**
```text
# Ejecución focalizada (7 archivos relacionados con HU-23)
 ✓ src/services/__tests__/misionesService.test.ts (16 tests) 27ms
 ✓ src/components/mando/__tests__/MapaOperativoMandoInner.test.tsx (8 tests) 82ms
 ✓ src/components/mando/mision/__tests__/MisionTimeline.test.tsx (7 tests) 334ms
 ✓ src/components/mando/__tests__/MapaOperativoMando.telemetria.test.tsx (6 tests) 431ms
 ✓ src/components/mando/misiones/__tests__/MisionesModal.test.tsx (4 tests) 342ms
 ✓ src/components/mando/mision/__tests__/MisionDetalleModal.test.tsx (26 tests) 1104ms
 ✓ src/components/mando/__tests__/IncidenteDetalleDrawer.test.tsx (30 tests) 1604ms
 Test Files  7 passed (7)
      Tests  97 passed (97)
   Duration  3.70s

# Ejecución filtrada por HU-23
 Test Files  5 passed | 154 skipped (159)
      Tests  13 passed | 1159 skipped (1172)
   Duration  26.15s

# Suite Global Completa
 Test Files  159 passed (159)
      Tests  1172 passed (1172)
   Duration  36.54s
```

---

### 5.3 Análisis Estático ESLint, Verificación de Fuentes y TypeScript
**Comandos ejecutados:**
```bash
npm run lint
grep -rn "next/font/google" src || echo "OK: sin Google Fonts"
npx tsc --noEmit
```

**Resultados observados:**
```text
# ESLint y verificación Noto Sans local
Exit code: 0
OK: sin Google Fonts

# TypeScript (npx tsc --noEmit)
Found 14 errors in 5 files.
- 0 errores en src/
- 14 errores TS2307 ubicados exclusivamente en .next/types/ (rutas residuales de compilación previa en develop:
  (gestion)/gestion/admin/eventos-atp, (gestion)/gestion/supervisor/incidentes, (mando)/eventos-atp/prevencion/[id]).
Nota: No se ejecutó npm run build en esta auditoría inicial para preservar intacto el directorio .next del proceso next-server en ejecución sobre el puerto :3000; dicha verificación se ejecutará tras la resolución del PR en la fase de Re-Test.
```

---

### 5.4 Pruebas de Integración Reales cURL sobre `GET /api/misiones/{id}/hitos` (`http://localhost:3001`)

#### Obtención de Tokens JWT Institucionales (`POST /api/seguridad/login`)
```bash
ENC_TOKEN=$(curl -s -X POST "http://localhost:3001/api/seguridad/login" \
  -H "Content-Type: application/json" \
  -d '{"identificador":"encargado@valdivia.cl","password":"Valdivia2026!"}' \
  | node -e "const d=JSON.parse(require('fs').readFileSync(0,'utf8')); console.log(d.data?.token || '');")

SUP_TOKEN=$(curl -s -X POST "http://localhost:3001/api/seguridad/login" \
  -H "Content-Type: application/json" \
  -d '{"identificador":"supervisor@valdivia.cl","password":"Valdivia2026!"}' \
  | node -e "const d=JSON.parse(require('fs').readFileSync(0,'utf8')); console.log(d.data?.token || '');")

ADM_TOKEN=$(curl -s -X POST "http://localhost:3001/api/seguridad/login" \
  -H "Content-Type: application/json" \
  -d '{"identificador":"admin@valdivia.cl","password":"Valdivia2026!"}' \
  | node -e "const d=JSON.parse(require('fs').readFileSync(0,'utf8')); console.log(d.data?.token || '');")

BRIG_TOKEN=$(curl -s -X POST "http://localhost:3001/api/seguridad/login" \
  -H "Content-Type: application/json" \
  -d '{"identificador":"brigadista.est1a@valdivia.cl","password":"Valdivia2026!"}' \
  | node -e "const d=JSON.parse(require('fs').readFileSync(0,'utf8')); console.log(d.data?.token || '');")
```

#### Escenario A: Misión con Hitos Cronológicos y Coordenadas GPS (`200 OK` — Encargado / Supervisor / Admin)
```bash
curl -i -s "http://localhost:3001/api/misiones/f3800000-0000-4000-8000-000000000001/hitos" \
  -H "Authorization: Bearer $ENC_TOKEN"
```
```json
{
  "message": "Hitos cronológicos de la misión obtenidos exitosamente.",
  "data": [
    {
      "id": "b3800000-0000-4000-8000-000000000001",
      "misionId": "f3800000-0000-4000-8000-000000000001",
      "hito": "MISION_ACEPTADA",
      "etiqueta": "Misión Aceptada",
      "descripcion": "Patrulla Verificadora H38 aceptó la misión de verificación.",
      "registradoPorId": "d3800000-0000-4000-8000-000000000001",
      "registradoPor": {
        "id": "d3800000-0000-4000-8000-000000000001",
        "nombre": "Paula H38 Verificadora",
        "email": "patrulla.h38@valdivia.cl",
        "rolNombre": "Patrulla Verificadora"
      },
      "latitud": -39.862,
      "longitud": -73.231,
      "tieneCoordenadas": true,
      "metadatos": null,
      "creadoEn": "2026-11-26T19:49:39.697Z",
      "fechaLocal": "26-11-2026",
      "horaLocal": "16:49:39",
      "fechaHoraChile": "26-11-2026 16:49:39",
      "zonaHoraria": "America/Santiago"
    },
    {
      "id": "b3800000-0000-4000-8000-000000000002",
      "misionId": "f3800000-0000-4000-8000-000000000001",
      "hito": "PATRULLA_EN_TRANSITO",
      "etiqueta": "Patrulla En Transito",
      "descripcion": "Patrulla en desplazamiento hacia Pasaje Los Canelos 145.",
      "registradoPorId": "d3800000-0000-4000-8000-000000000001",
      "registradoPor": {
        "id": "d3800000-0000-4000-8000-000000000001",
        "nombre": "Paula H38 Verificadora",
        "email": "patrulla.h38@valdivia.cl",
        "rolNombre": "Patrulla Verificadora"
      },
      "latitud": -39.862,
      "longitud": -73.231,
      "tieneCoordenadas": true,
      "metadatos": null,
      "creadoEn": "2026-11-26T19:50:39.697Z",
      "fechaLocal": "26-11-2026",
      "horaLocal": "16:50:39",
      "fechaHoraChile": "26-11-2026 16:50:39",
      "zonaHoraria": "America/Santiago"
    }
  ]
}
```
*(Respuestas `200 OK` verificadas de igual forma con `$SUP_TOKEN` y `$ADM_TOKEN`.)*

#### Escenario B: Misión Existente Sin Hitos (`200 OK` con `data: []`)
```bash
curl -s -w "\nHTTP_CODE:%{http_code}\n" \
  "http://localhost:3001/api/misiones/82000000-0000-4000-8000-000000000005/hitos" \
  -H "Authorization: Bearer $ENC_TOKEN"
# {"message":"Hitos cronológicos de la misión obtenidos exitosamente.","data":[]}
# HTTP_CODE:200
```

#### Escenario C: Errores de Autenticación (`401`), Autorización RBAC (`403`), Validación (`400`) y Recurso Inexistente (`404`)
```bash
# 401 Sin cabecera Authorization
curl -s -w "\nHTTP_CODE:%{http_code}\n" "http://localhost:3001/api/misiones/f3800000-0000-4000-8000-000000000001/hitos"
# {"message":"Se requiere cabecera de autenticación Authorization: Bearer <token>."} | HTTP_CODE:401

# 401 Token corrupto
curl -s -w "\nHTTP_CODE:%{http_code}\n" "http://localhost:3001/api/misiones/f3800000-0000-4000-8000-000000000001/hitos" \
  -H "Authorization: Bearer token.invalido.jwt"
# {"message":"Token de sesión inválido o expirado."} | HTTP_CODE:401

# 403 Usuario Brigadista sin permiso misiones:leer
curl -s -w "\nHTTP_CODE:%{http_code}\n" "http://localhost:3001/api/misiones/f3800000-0000-4000-8000-000000000001/hitos" \
  -H "Authorization: Bearer $BRIG_TOKEN"
# {"message":"No cuenta con el permiso requerido: misiones:leer"} | HTTP_CODE:403

# 400 UUID inválido
curl -s -w "\nHTTP_CODE:%{http_code}\n" "http://localhost:3001/api/misiones/mision-invalida/hitos" \
  -H "Authorization: Bearer $ENC_TOKEN"
# {"message":"El identificador de la misión proporcionado no es un UUID válido.","errors":[{"campo":"id","mensaje":"El identificador de la misión debe ser un UUID válido."}]} | HTTP_CODE:400

# 404 Misión inexistente
curl -s -w "\nHTTP_CODE:%{http_code}\n" "http://localhost:3001/api/misiones/99999999-9999-4999-8999-999999999999/hitos" \
  -H "Authorization: Bearer $ENC_TOKEN"
# {"message":"No se encontró ninguna misión con el identificador proporcionado."} | HTTP_CODE:404
```

---

### 5.5 Verificación en Vivo de Sala Socket.io `mision:{misionId}` (`BUG-H23-WEB-02`)
**Script de verificación ejecutado contra `http://localhost:3001`:**
```bash
node -e '
const { io } = require("socket.io-client");
const MISION_ID = "f3800000-0000-4000-8000-000000000001";

async function testAnon() {
  return new Promise((resolve) => {
    const s = io("http://localhost:3001", { path: "/socket.io/", transports: ["websocket"] });
    s.on("connect", () => {
      s.emit("join", "mision:" + MISION_ID, (ack1) => {
        s.emit("unirse", "mision:" + MISION_ID, (ack2) => {
          console.log("ANON connected:", s.connected, "join ACK:", JSON.stringify(ack1), "unirse ACK:", JSON.stringify(ack2));
          s.disconnect();
          resolve();
        });
      });
    });
  });
}

async function testAuth(token) {
  return new Promise((resolve) => {
    const s = io("http://localhost:3001", { path: "/socket.io/", transports: ["websocket"], auth: { token } });
    s.on("connect", () => {
      s.emit("join", "encargado", (ackEnc) => {
        s.emit("join", "mision:" + MISION_ID, (ackMis) => {
          console.log("AUTH connected:", s.connected, "encargado ACK:", JSON.stringify(ackEnc), "mision ACK:", JSON.stringify(ackMis));
          s.disconnect();
          resolve();
        });
      });
    });
  });
}
'
```

**Salida real obtenida:**
```text
ANON connected: true join ACK: {"ok":false,"error":"Se requiere autenticación JWT para suscribirse a la sala 'mision:f3800000-0000-4000-8000-000000000001'."} unirse ACK: {"ok":false,"error":"Se requiere autenticación JWT para suscribirse a la sala 'mision:f3800000-0000-4000-8000-000000000001'."}
AUTH connected: true encargado ACK: {"ok":true} mision ACK: {"ok":true}
```

---

## 6. Matriz de Trazabilidad de Criterios de Aceptación (CA)

| ID CA | Criterio de Aceptación (HU-23 / Estándar Técnico `sgrai-web`) | Casos de Prueba Asociados | Defectos Abiertos Asociados | Estado de Cumplimiento |
|:---:|---|---|---|:---:|
| **CA-1** | Sincronización OpenAPI tipada (`api-generated.d.ts`, sin tipos manuales) y consumo real de `GET /api/misiones/{id}/hitos` con orden `(creadoEn ASC, id ASC)`. | `CP-H23-WEB-02`, `CP-H23-WEB-09`, `CP-H23-WEB-13` | `BUG-H23-WEB-01` (conflicto en `api-generated.d.ts` frente a `develop`) | 🟡 **Parcial — Bloqueado por Gitflow** |
| **CA-2** | Renderizado vertical cronológico en `MisionDetalleModal` con etiqueta en español, fecha/hora chilena (`America/Santiago`), descripción, responsable (o automático) y variantes `<Chip />`. | `CP-H23-WEB-01`, `CP-H23-WEB-03`, `CP-H23-WEB-04`, `CP-H23-WEB-05`, `CP-H23-WEB-11`, `CP-H23-WEB-12` | `BUG-H23-WEB-04` (`PATRULLA_EN_TRANSITO` sin variante `'warning'`) | 🟡 **Cumplido con Observación Menor** |
| **CA-3** | Visualización condicional de coordenadas GPS y botón `"Ver en mapa"` centrado en mapa operativo (o mini-mapa inline de respaldo). | `CP-H23-WEB-06`, `CP-H23-WEB-07` | Ninguno | 🟢 **Cumplido en Auditoría Inicial** |
| **CA-4** | Actualización en tiempo real mediante `mision:hito_registrado`, unión a `mision:{misionId}`, filtrado por `misionId` y deduplicación por `id`. | `CP-H23-WEB-10`, `CP-H23-WEB-14` | `BUG-H23-WEB-02` (sin verificación ACK ni `suscribirSalasSocket`; falso positivo `En vivo`) | 🔴 **Incompleto (`BUG-H23-WEB-02`)** |
| **CA-5** | Manejo explícito de estado vacío (`data: []`) y errores (`400`, `401`, `403`, `404`, `500`) con recuperación sin pérdida de contexto. | `CP-H23-WEB-08`, `CP-H23-WEB-09` | `BUG-H23-WEB-02` (badge `En vivo` permanece visible en error REST si el socket está conectado) | 🟡 **Parcial (`BUG-H23-WEB-02`)** |
| **CA-6** | Cumplimiento de `GEMINI.md § 7` (manual con capturas reales), `§ 3` (cero emojis) y Gitflow limpio sobre `origin/develop`. | `CP-H23-WEB-12`, `CP-H23-WEB-15` | `BUG-H23-WEB-01`, `BUG-H23-WEB-03` | 🔴 **Rechazado hasta Subsanación** |

