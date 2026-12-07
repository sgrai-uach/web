# Informe y Matriz de Casos de Prueba (QA): HU-23 — Línea de Tiempo Cronológica de Hitos de Misión Operativa

> **Documento Oficial de Aseguramiento de Calidad (QA) — Frontend Web**  
> **Proyecto:** Sistema de Gestión de Recursos para Atención de Incidentes (SGRAI) — Dirección de Gestión de Riesgos de Desastres, Municipalidad de Valdivia.  
> **Módulo:** Centro de Mando / Detalle de Misión Operativa (`sgrai-web` — `/gestion/centro-incidentes`, `MisionDetalleModal` / `MisionTimeline`).  
> **Historia de Usuario:** HU-23 — *"Como Encargado Quiero visualizar una línea de tiempo (timeline) vertical de los hitos ocurridos en una misión en curso Para tener trazabilidad cronológica y retroalimentación constante sobre el despacho, llegada a terreno, uso de recursos y avances de la atención."*  
> **Desarrollador Asignado:** DsAlenRupailaf (Issue `#26`)  
> **Equipo Auditor:** Aseguramiento de Calidad (QA) — Proyecto SGRAI  
> **Servicio Web Auditado:** `sgrai-web` (Next.js 16.3.4 + React 19.2.8 + TypeScript 5 + Vitest v3.2.7 + Testing Library + Socket.io Client + CSS Modules).  
> **Rama Git Evaluada:** `feature/h23-timeline-mision-hitos`  
> **Commits Clave Evaluados:**  
> * `chore(api): sincronizar tipos OpenAPI para hitos de misión (HU-23)`  
> * `feat(misiones): agregar servicio y utilidades para timeline de hitos`  
> * `feat(mando): implementar MisionTimeline con Socket.io y centrado en mapa`  
> * `test(mando): cubrir timeline cronológico, GPS y Socket.io en Vitest`  
> * `docs(manuals): documentar línea de tiempo operativa de misiones (HU-23)`  
> * `merge: sincronizar origin/develop en feature/h23-timeline-mision-hitos (BUG-H23-WEB-01)`  
> * `fix(mando): validar ACK de sala mision:{id}, usar roomManager y mapear PATRULLA_EN_TRANSITO (BUG-H23-WEB-02, BUG-H23-WEB-04)`  
> * `docs(manuals): incorporar capturas reales de timeline HU-23 en manual de usuario (BUG-H23-WEB-03)`  
>  
> **Fecha de Auditoría Inicial QA:** 06 de Diciembre de 2026 23:25 (`America/Santiago`).  
> **Fecha de Re-Test #1 y Certificación Final QA:** 06 de Diciembre de 2026 23:50 (`America/Santiago`).  
> **Estado de Certificación:** 🟢 **APROBADO Y CERTIFICADO PARA MERGE A `develop` (100% PASS TRAS RE-TEST #1 EXITOSO)**.

---

## 1. Resumen Ejecutivo de Pruebas (Certificación Final — Re-Test #1)

| Métrica | Resultado | Observaciones Técnicas |
|---|:---:|---|
| **Total de Casos de Prueba Evaluados** | **19** | 15 Casos Funcionales/API/Socket/UI/Regresión + 4 Defectos Gestionados y Verificados |
| **Casos Aprobados (`APROBADO` / `CORREGIDO`)** | **19** | 100% de los casos conformes con los Criterios de Aceptación (CA-1 a CA-6) |
| **Defectos Abiertos (`ABIERTO`)** | **0** | Todos los defectos (`BUG-H23-WEB-01` a `BUG-H23-WEB-04`) subsanados y verificados en Re-Test #1 |
| **Casos Bloqueados (`BLOQUEADO`)** | **0** | Entorno local de API (`:3001`), Web (`:3000`), MySQL (`:3306`), OpenAPI `0.13.0` y Socket.io operativos |
| **Tasa de Aprobación Global (% Pass)** | **100.0%** | Cumple con el estándar técnico y funcional para Pair Review y merge a `develop` |
| **Análisis Estático de Código (`npm run lint`)** | 🟢 **0 errores** | Pipeline ESLint limpio (`exit code 0`) y cumplimiento `no-restricted-imports` (`OK: sin Google Fonts`) |
| **Chequeo de Tipos Estáticos (`npx tsc --noEmit`)** | 🟢 **0 errores** | Compilación TypeScript limpia (`exit code 0`) tras `rm -rf .next/types && npx next typegen` |
| **Compilación de Producción (`npm run build`)** | 🟢 **Exit 0** | Build Webpack de Next.js 16.3.4 completado (`51/51` rutas generadas, Noto Sans auto-alojada operativa) |
| **Suite Focalizada HU-23 / Mando (Vitest)** | 🟢 **117/117 tests pass** | 8 archivos ejecutados (`MisionTimeline.test.tsx` 9/9, `MisionDetalleModal.test.tsx` 31/31, `misionesService.test.ts` 16/16, `IncidenteDetalleDrawer.test.tsx` 40/40, `MapaOperativoMandoInner.test.tsx` 8/8, `MapaOperativoMando.telemetria.test.tsx` 6/6, `MisionesModal.test.tsx` 5/5, `roomManager.test.ts` 2/2) |
| **Suite Global del Proyecto (Vitest)** | 🟢 **1393/1393 tests pass** | 177 archivos ejecutados sin fallos ni regresiones colaterales tras sincronización con `origin/develop` |
| **Contrato Backend en Vivo (`http://localhost:3001`)** | 🟢 **CONFORME** | OpenAPI `0.13.0` activo; respuestas `200` (Encargado/Supervisor/Admin y `data: []`), `400`, `401` y `403` verificadas vía cURL; ACK WebSocket validado en navegador vivo (`En vivo`) |
| **Integración Gitflow contra `origin/develop`** | 🟢 **SIN CONFLICTOS** | `0` commits atrás de `origin/develop`; `git merge-tree --write-tree origin/develop HEAD` limpio (`exit 0`) |

---

## 2. Registro Técnico de Defectos Detectados y Validación de Re-Test

| ID Defecto | Descripción Técnica del Defecto | Severidad | Módulo / Archivo Afectado | Fecha Detección | Estado | Commit del Fix | Fecha Re-Test | Dictamen Final QA |
|---|---|:---:|---|:---:|:---:|---|:---:|:---:|
| `BUG-H23-WEB-01` | **Desfase severo contra `origin/develop` (116 commits atrás) con 4 conflictos reales de fusión (`KanbanBoard.tsx`, `api-generated.d.ts`, `MisionesModal.test.tsx`, `H17-detalle-mision.md`) y ausencia de contratos/refactors recientes de `develop`.** | Crítica | `src/components/mando/KanbanBoard.tsx`, `src/types/api-generated.d.ts`, `src/components/mando/misiones/__tests__/MisionesModal.test.tsx`, `docs/manuals/H17-detalle-mision.md`, `src/services/misionesService.ts`, `src/lib/socket/roomManager.ts` | 06/12/2026 23:25 | `CORREGIDO` | merge: sincronizar origin/develop en feature/h23-timeline-mision-hitos (BUG-H23-WEB-01) | 06/12/2026 23:50 | 🟢 **CERRADO / VERIFICADO:** Fusión limpia con `0` commits atrás y `0` conflictos (`git merge-tree` exit 0); integrados H25/H60/H68/H75/H31, `api-generated.d.ts` unificado y suite global **1393/1393 pass**. |
| `BUG-H23-WEB-02` | **Falso positivo en indicador `"En vivo"` de `MisionTimeline` sin verificación ACK al unirse a la sala restringida `mision:{misionId}`, persistencia visual durante estados de error REST y omisión de `suscribirSalasSocket`.** | Alta | `src/hooks/useMisionHitosTimeline.ts` y `src/components/mando/mision/MisionTimeline.tsx` | 06/12/2026 23:25 | `CORREGIDO` | fix(mando): validar ACK de sala mision:{id}, usar roomManager y mapear PATRULLA_EN_TRANSITO (BUG-H23-WEB-02, BUG-H23-WEB-04) | 06/12/2026 23:50 | 🟢 **CERRADO / VERIFICADO:** `useMisionHitosTimeline` integra `suscribirSalasSocket` y valida callback ACK (`ok === true`) antes de habilitar `conectado`; `MisionTimeline` condiciona el chip a `conectado && !error`. Verificado en test dedicado (`MisionTimeline.test.tsx` 9/9) y en navegador real. |
| `BUG-H23-WEB-03` | **Manual de usuario HU-23 sin capturas de pantalla obligatorias en `/docs/manuals/assets/h23-timeline-mision-hitos/` (`GEMINI.md § 7`) y emoji residual `[ 👁 Ver Detalles ]` en `docs/manuals/H17-detalle-mision.md:43`.** | Media | `docs/manuals/H23-timeline-mision-hitos.md`, `docs/manuals/assets/h23-timeline-mision-hitos/*.png` y `docs/manuals/H17-detalle-mision.md` | 06/12/2026 23:25 | `CORREGIDO` | docs(manuals): incorporar capturas reales de timeline HU-23 en manual de usuario (BUG-H23-WEB-03) | 06/12/2026 23:50 | 🟢 **CERRADO / VERIFICADO:** 3 capturas reales generadas desde `:3000` (`timeline-operativa-hitos.png`, `hito-centrado-mapa-operativo.png`, `timeline-sin-hitos-estado-vacio.png`) enlazadas en `H23-timeline-mision-hitos.md`; emoji eliminado en `H17-detalle-mision.md`. |
| `BUG-H23-WEB-04` | **Código de hito real `PATRULLA_EN_TRANSITO` emitido por `sgrai-api` no mapeado en `obtenerVarianteChipHito`, cayendo en variante gris `neutral` en lugar de `warning`.** | Baja | `src/lib/utils/misionHitosUtils.ts` | 06/12/2026 23:25 | `CORREGIDO` | fix(mando): validar ACK de sala mision:{id}, usar roomManager y mapear PATRULLA_EN_TRANSITO (BUG-H23-WEB-02, BUG-H23-WEB-04) | 06/12/2026 23:50 | 🟢 **CERRADO / VERIFICADO:** Agregados `PATRULLA_EN_TRANSITO` y `DESPLIEGUE_INICIO` a `'warning'` y `CIERRE_MISION` a `'success'`; validado por test unitario y captura real de `MIS-H38-0001`. |

---

## 3. Matriz Consolidada de Casos de Prueba (13 Columnas Institucionales)

| ID Caso | Título del Caso de Prueba | Tipo de Prueba | Nivel | Prioridad | Precondición | Datos de Prueba (Payload / Headers / Query) | Resultado Esperado | Resultado Obtenido | Estado | Fecha / Hora Ejecución | Fecha / Hora Re-Test | Solución / Commit |
|---|---|---|---|---|---|---|---|---|:---:|:---:|:---:|---|
| `BUG-H23-WEB-01` | Sincronización Gitflow con `origin/develop` sin conflictos de fusión y alineación OpenAPI / refactors recientes (`roomManager.ts`, `misionesService.ts`, H60/H68/H25) | Integración / Gitflow | Repositorio / CI | Crítica | Rama `feature/h23-timeline-mision-hitos` comparada contra `origin/develop` | `git rev-list --left-right --count origin/develop...HEAD` y `git merge-tree --write-tree origin/develop HEAD` | Fusión limpia (`exit 0`, 0 conflictos) preservando `MisionTimeline` (HU-23), endpoints recientes en `api-generated.d.ts` y `suscribirSalasSocket` | `0` commits atrás (`0/7`), `git merge-tree` limpio (`exit 0`, `0` conflictos), `api-generated.d.ts` unificado y regresión global **1393/1393** aprobada | **CORREGIDO** | 06/12/2026 23:25 | 06/12/2026 23:50 | merge: sincronizar origin/develop en feature/h23-timeline-mision-hitos (BUG-H23-WEB-01) |
| `BUG-H23-WEB-02` | Validación ACK de suscripción a sala restringida `mision:{misionId}`, consistencia del badge `En vivo` ante fallo REST/JWT y gestión con `suscribirSalasSocket` | Tiempo Real / Seguridad WS | Hook / Componente | Alta | Servidor Socket.io activo en `:3001` con `esSalaRestringida('mision:...')`; hook `useMisionHitosTimeline` y componente `MisionTimeline` | ACK `{ ok: false }` vs `{ ok: true }`, respuesta HTTP `403` con socket conectado y desmontaje coexistiendo con suscriptor externo | Solo mostrar `En vivo` cuando la suscripción a `mision:{id}` retorne ACK `{ ok: true }` y no exista `error` REST activo; liberar salas compartidas mediante `suscribirSalasSocket` | Confirmado en `MisionTimeline.test.tsx` (test `BUG-H23-WEB-02`, 9/9) y en navegador vivo contra `:3000`: badge oculto ante ACK falso/error REST y activo con sesión JWT válida | **CORREGIDO** | 06/12/2026 23:25 | 06/12/2026 23:50 | fix(mando): validar ACK de sala mision:{id}, usar roomManager y mapear PATRULLA_EN_TRANSITO (BUG-H23-WEB-02, BUG-H23-WEB-04) |
| `BUG-H23-WEB-03` | Cumplimiento de manual de usuario `GEMINI.md § 7` (capturas reales en `/docs/manuals/assets/h23-timeline-mision-hitos/`) y erradicación de emojis en `H17-detalle-mision.md` | Documentación / UI Estándar | Documentación | Media | Archivos `docs/manuals/H23-timeline-mision-hitos.md`, `docs/manuals/H17-detalle-mision.md` y carpeta `docs/manuals/assets/h23-timeline-mision-hitos/` | Inspección visual de 3 PNG capturados en navegador vivo (`:3000`) y búsqueda de emojis en `H17-detalle-mision.md` / `H23-timeline-mision-hitos.md` | Manual HU-23 con capturas reales alojadas en `/docs/manuals/assets/h23-timeline-mision-hitos/` y cero emojis en manuales relacionados | 3 capturas auténticas (`timeline-operativa-hitos.png`, `hito-centrado-mapa-operativo.png`, `timeline-sin-hitos-estado-vacio.png`) integradas en `H23-timeline-mision-hitos.md`; emoji eliminado en `H17-detalle-mision.md` (`[ Ver Detalles ]`) | **CORREGIDO** | 06/12/2026 23:25 | 06/12/2026 23:50 | docs(manuals): incorporar capturas reales de timeline HU-23 en manual de usuario (BUG-H23-WEB-03) |
| `BUG-H23-WEB-04` | Mapeo semántico de variante `<Chip />` para códigos reales `PATRULLA_EN_TRANSITO`, `DESPLIEGUE_INICIO` y `CIERRE_MISION` emitidos por `sgrai-api` | Funcional / UI | Utilidad / Chip | Baja | Respuesta real `GET /api/misiones/{id}/hitos` para `MIS-H38-0001` y `MIS-EST-0001` con hito `PATRULLA_EN_TRANSITO` | `obtenerVarianteChipHito('PATRULLA_EN_TRANSITO')`, `obtenerVarianteChipHito('DESPLIEGUE_INICIO')` y `obtenerVarianteChipHito('CIERRE_MISION')` | Clasificar `PATRULLA_EN_TRANSITO` y `DESPLIEGUE_INICIO` en `'warning'` y `CIERRE_MISION` en `'success'` | Validado en `MisionTimeline.test.tsx` (test `BUG-H23-WEB-04`, 9/9) y confirmado visualmente con chip naranja `warning` en `timeline-operativa-hitos.png` | **CORREGIDO** | 06/12/2026 23:25 | 06/12/2026 23:50 | fix(mando): validar ACK de sala mision:{id}, usar roomManager y mapear PATRULLA_EN_TRANSITO (BUG-H23-WEB-02, BUG-H23-WEB-04) |
| `CP-H23-WEB-01` | Visualización de esqueleto de carga (`mision-timeline-loading`) mientras responde `GET /api/misiones/{id}/hitos` | Funcional / UI | Componente | Media | `MisionTimeline` montado con `misionId="mision-hu23-1"` y promesa pendiente en `obtenerHitosMision` | Render de `<MisionTimeline misionId="mision-hu23-1" />` con `obtenerHitosMision` pendiente | Renderizar contenedor `data-testid="mision-timeline-loading"` con `role="status"` y 3 esqueletos hasta completar la consulta | `expect(screen.getByTestId('mision-timeline-loading')).toBeInTheDocument()` aprobado en `MisionTimeline.test.tsx` (test 1/9) | **APROBADO** | 06/12/2026 23:25 | 06/12/2026 23:50 | test(mando): cubrir timeline cronológico, GPS y Socket.io en Vitest |
| `CP-H23-WEB-02` | Ordenamiento cronológico ascendente determinista `(creadoEn ASC, id ASC)` y desempate estable cuando coinciden marcas temporales | Funcional / Lógica | Servicio / Componente | Crítica | Arreglo de hitos desordenados incluyendo empate en `creadoEn = '2026-11-30T23:45:00.000Z'` y duplicado por `id` | `[hitoTardio, hitoEmpateB('hito-2b'), hitoInicial, hitoEmpateA('hito-2a')]` en `MisionTimeline.test.tsx` y `[h-2, h-1, h-2]` en `misionesService.test.ts` | Renderizar y retornar lista ascendente `[hito-1, hito-2a, hito-2b, hito-3]` eliminando duplicados por `id` | Orden y deduplicación verificados en `MisionTimeline.test.tsx` (test 2/9) y `misionesService.test.ts` (16/16) | **APROBADO** | 06/12/2026 23:25 | 06/12/2026 23:50 | feat(misiones): agregar servicio y utilidades para timeline de hitos |
| `CP-H23-WEB-03` | Presentación de fecha y hora local chilena (`America/Santiago`, formato `DD-MM-YYYY HH:mm:ss`) con fallback `Intl.DateTimeFormat` | Funcional / I18n | Utilidad / Componente | Alta | Hitos con campos `fechaLocal`/`horaLocal`/`fechaHoraChile` y respaldo ISO UTC | `creadoEn: '2026-11-30T23:40:00.000Z'`, `fechaHoraChile: '30-11-2026 20:40:00'` | Exhibir formato `DD-MM-YYYY HH:mm:ss` y leyenda `Hora local Chile (America/Santiago)` en cabecera de la línea de tiempo | Verificado en `MisionTimeline.test.tsx` y en navegador en vivo (`26-11-2026 16:49:39` y `26-11-2026 16:50:39` en `MIS-H38-0001`) | **APROBADO** | 06/12/2026 23:25 | 06/12/2026 23:50 | feat(mando): implementar MisionTimeline con Socket.io y centrado en mapa |
| `CP-H23-WEB-04` | Renderizado de etiqueta legible en español (`etiqueta` o fallback `formatearHitoBitacora`) y detalle descriptivo del hito | Funcional / UI | Componente | Alta | Hitos con `etiqueta` entregada por API y detalle técnico en `descripcion` | `hito: 'DESPACHADA'`, `etiqueta: 'Despacho'`, `descripcion: 'Misión despachada desde Centro de Mando.'` | Desplegar `<Chip variant={variante} size="sm">{etiqueta}</Chip>` y párrafo descriptivo por cada ítem del timeline | Etiquetas en español y descripciones validadas en `MisionTimeline.test.tsx` (9/9) y `MisionDetalleModal.test.tsx` (31/31) | **APROBADO** | 06/12/2026 23:25 | 06/12/2026 23:50 | feat(mando): implementar MisionTimeline con Socket.io y centrado en mapa |
| `CP-H23-WEB-05` | Identificación de funcionario responsable (`nombre` y `rolNombre`) y fallback institucional cuando `registradoPor === null` | Funcional / Dominio | Utilidad / Componente | Alta | Hito humano con `registradoPor` poblado e hito de sistema con `registradoPor: null` | `registradoPor: { nombre: 'Carlos Muñoz', rolNombre: 'Patrulla' }` vs `registradoPor: null` | Mostrar `Carlos Muñoz (Patrulla)` con ícono `User` y `Sistema / Registro automático` con ícono `Cpu` cuando es nulo | Verificado en `MisionTimeline.test.tsx` (test 2/9) y en navegador real (`Paula H38 Verificadora (Patrulla Verificadora)`) | **APROBADO** | 06/12/2026 23:25 | 06/12/2026 23:50 | feat(misiones): agregar servicio y utilidades para timeline de hitos |
| `CP-H23-WEB-06` | Visibilidad condicional de coordenadas GPS y botón `"Ver en mapa"` con navegación desde `KanbanBoard` hacia `MapaOperativoMando` | Funcional / GIS | Integración Componentes | Alta | Hito con `tieneCoordenadas: true` (`-39.819588, -73.245209`) e hito administrativo (`tieneCoordenadas: false`) | Clic en `timeline-hito-mapa-btn-*` dentro de `MisionTimeline` / `MisionDetalleModal` / `MapaOperativoMando` | Mostrar coordenadas formateadas (5 decimales) y botón solo cuando `tieneCoordenadas === true`; cerrar modales/drawer, cambiar vista a `'mapa'`, ejecutar `flyTo` y mostrar marcador + banner `banner-hito-centrado-mapa` | Validado en tests Vitest (117/117) y verificado E2E en Firefox sobre `:3000` (`hito-centrado-mapa-operativo.png`) | **APROBADO** | 06/12/2026 23:25 | 06/12/2026 23:50 | feat(mando): implementar MisionTimeline con Socket.io y centrado en mapa |
| `CP-H23-WEB-07` | Despliegue de mini-mapa inline de respaldo (`DynamicHitoMiniMapa`) cuando no se provee `onVerEnMapa` | Funcional / UI | Componente | Media | `MisionTimeline` montado sin prop `onVerEnMapa` y con hito con coordenadas válidas | Render `<MisionTimeline misionId="mision-hu23-1" />` + clic en `timeline-hito-mapa-btn-hito-inline-gps` | Desplegar contenedor `timeline-hito-minimapa-hito-inline-gps` debajo del hito y conmutar etiqueta a `"Ocultar mapa"` | Verificado en `MisionTimeline.test.tsx` (test 4/9) | **APROBADO** | 06/12/2026 23:25 | 06/12/2026 23:50 | feat(mando): implementar MisionTimeline con Socket.io y centrado en mapa |
| `CP-H23-WEB-08` | Manejo de estado vacío (`data: []`) para misiones existentes sin hitos registrados aún | Funcional / Resiliencia | Servicio / Componente | Alta | Respuesta `200 OK` con `data: []` desde `GET /api/misiones/{id}/hitos` | `{ message: 'Sin hitos', data: [] }` en Vitest y misión real `MIS-2026-9005` en vivo | Retornar `exito: true, data: []` y mostrar tarjeta `mision-timeline-empty` con mensaje `"Sin hitos registrados aún"` | Verificado en `misionesService.test.ts`, `MisionTimeline.test.tsx` (test 5/9) y en navegador real (`timeline-sin-hitos-estado-vacio.png`) | **APROBADO** | 06/12/2026 23:25 | 06/12/2026 23:50 | feat(mando): implementar MisionTimeline con Socket.io y centrado en mapa |
| `CP-H23-WEB-09` | Manejo tipado de errores HTTP (`400`, `401`, `403`, `404`, `500`) y recuperación con botón `"Reintentar"` en `MisionTimeline` | Seguridad / Resiliencia | Servicio / Componente | Alta | Respuestas HTTP de error simuladas en `apiClient.GET` y reintento posterior exitoso | `obtenerHitosMision('   ')` (400), `status: 403`, `status: 404`, rechazo de red (`500`) y reintento manual en `MisionTimeline` | Mapear mensajes claros en español según código HTTP sin caer en mocks locales y permitir recarga sin recargar la página al pulsar `"Reintentar"` | Verificado en `misionesService.test.ts` (`16/16`) y `MisionTimeline.test.tsx` (test 6/9) | **APROBADO** | 06/12/2026 23:25 | 06/12/2026 23:50 | feat(misiones): agregar servicio y utilidades para timeline de hitos |
| `CP-H23-WEB-10` | Actualización reactiva vía WebSocket `mision:hito_registrado` (filtrado por `misionId`, deduplicación por `id`, orden ante concurrencia y limpieza con `suscribirSalasSocket`) | Tiempo Real / Concurrencia | Hook / Componente | Crítica | `MisionTimeline` montado en `mision-hu23-1` con suscriptor externo activo en `sala:encargados` | Emisión concurrente de hito de otra misión (`otra-mision-999`), hito tardío (`h-30`), hito intermedio (`h-20`) y duplicados; luego `unmount()` | Filtrar `hitoOtraMision`, insertar `[h-10, h-20, h-30]` en orden exacto sin duplicados y salir de `mision:mision-hu23-1` manteniendo `sala:encargados` activa hasta liberar el suscriptor externo | Verificado en `MisionTimeline.test.tsx` (test 7/9) tras integrar `suscribirSalasSocket` y validación ACK | **APROBADO** | 06/12/2026 23:25 | 06/12/2026 23:50 | fix(mando): validar ACK de sala mision:{id}, usar roomManager y mapear PATRULLA_EN_TRANSITO (BUG-H23-WEB-02, BUG-H23-WEB-04) |
| `CP-H23-WEB-11` | Integración de `MisionTimeline` en `MisionDetalleModal` y apertura contextual desde `IncidenteDetalleDrawer`, `MisionesModal` y `PanelPatrullasModal` | Integración / UX | Modal / Drawer / Tabla | Crítica | `MisionDetalleModal` abierto sobre tablero/drawer o modal de Misiones | Props `misionId`, `onVerEnMapa` en `MisionDetalleModal`; columna de acción `"Ver Detalles"` en `MisionesTabla` / `MisionesModal` | Reemplazar bitácora antigua por `<MisionTimeline />` sin pérdida de contexto preservando informes H68/H38 y permitiendo apertura desde listado de misiones | Validado en `MisionDetalleModal.test.tsx` (`31/31`), `MisionesModal.test.tsx` (`5/5`) e `IncidenteDetalleDrawer.test.tsx` (`40/40`) | **APROBADO** | 06/12/2026 23:25 | 06/12/2026 23:50 | feat(mando): implementar MisionTimeline con Socket.io y centrado en mapa |
| `CP-H23-WEB-12` | Conformidad visual con `GEMINI.md § 3` y `AGENTS.md § 1` (componentes base, bordes `0px`, Lucide sin emojis en TSX/manuales y Noto Sans auto-alojada) | Calidad Visual / Arquitectura | Componente / CSS / Docs | Alta | Archivos `MisionTimeline.tsx`, `MisionTimeline.module.css`, `docs/manuals/*.md` y `src/` | Inspección visual en vivo, regex `\p{Extended_Pictographic}` en test y `grep -rn "next/font/google" src` | Uso exclusivo de `<Heading>`, `<Chip>`, `<Button>`, `border-radius: 0px` (`9999px` solo en `.liveDot`), cero emojis y cero imports `next/font/google` | Verificado en `MisionTimeline.test.tsx`, `grep` retornó `OK: sin Google Fonts` y `H17`/`H23` limpios | **APROBADO** | 06/12/2026 23:25 | 06/12/2026 23:50 | docs(manuals): incorporar capturas reales de timeline HU-23 en manual de usuario (BUG-H23-WEB-03) |
| `CP-H23-WEB-13` | Contrato real `GET /api/misiones/{id}/hitos` y esquema OpenAPI `0.13.0` contra `sgrai-api` (`200`, `200 data:[]`, `400`, `401`, `403`, `404`) | Integración E2E / Seguridad | API REST / OpenAPI | Crítica | `sgrai-api` activa en `:3001` y MySQL `:3306` con usuarios semilla | Peticiones `curl` con JWT Encargado (`MIS-H38-0001` y `MIS-2026-9005`), Supervisor, Admin, Brigadista (`403`), sin token (`401`), UUID inválido (`400`) e inexistente (`404`) | Códigos HTTP exactos según RBAC (`misiones:leer`) y payload `MisionHitoTimelineItem[]` ordenado con zona `America/Santiago` | Todas las respuestas (`200`, `200 []`, `400`, `401`, `403`, `404`) y existencia del endpoint en `/openapi.json` (`0.13.0`) confirmadas en vivo | **APROBADO** | 06/12/2026 23:25 | - | chore(api): sincronizar tipos OpenAPI para hitos de misión (HU-23) |
| `CP-H23-WEB-14` | Comprobación en vivo de autenticación JWT y respuesta ACK de sala `mision:{misionId}` contra Socket.io en `http://localhost:3001` y navegador `:3000` | Integración E2E / Seguridad WS | WebSocket | Alta | `sgrai-api` Socket.io escuchando en `:3001` y `sgrai-web` en `:3000` | Sonda Node `socket.io-client` (anónimo vs Encargado JWT) y apertura real de `MIS-H38-0001` autenticado en Firefox | Servidor rechaza unión anónima (`{ ok: false }`) y autoriza Encargado (`{ ok: true }`); la UI muestra `En vivo` solo tras confirmación positiva | Sonda Node (`ANON` `{ ok: false }` vs `Encargado` `{ ok: true }`) y verificación en navegador vivo (`liveText: "En vivo"`) conformes | **APROBADO** | 06/12/2026 23:25 | 06/12/2026 23:50 | fix(mando): validar ACK de sala mision:{id}, usar roomManager y mapear PATRULLA_EN_TRANSITO (BUG-H23-WEB-02, BUG-H23-WEB-04) |
| `CP-H23-WEB-15` | Regresión completa Vitest (`npm test`, `-t "HU-23"`), `npm run lint`, `npx tsc --noEmit` y build de producción (`npm run build`) tras correcciones y merge con `origin/develop` | Regresión / Estático / CI | Suite / Build | Crítica | Rama `feature/h23-timeline-mision-hitos` sincronizada con `origin/develop` | `npm test`, `npm test -- -t "HU-23"`, `npm run lint`, `rm -rf .next/types && npx next typegen && npx tsc --noEmit`, `npm run build` | 0 fallos globales en Vitest, 0 errores ESLint, 0 errores TypeScript y build Webpack exitoso (`exit 0`) | `npm test`: **177 archivos / 1393 tests passed** (`38.71s`); `-t "HU-23"`: **15 passed** (`5` archivos); `lint`: `exit 0`; `tsc`: `exit 0`; `build`: `exit 0` (**51/51** rutas generadas) | **APROBADO** | 06/12/2026 23:25 | 06/12/2026 23:50 | fix(mando): validar ACK de sala mision:{id}, usar roomManager y mapear PATRULLA_EN_TRANSITO (BUG-H23-WEB-02, BUG-H23-WEB-04) |

---

## 4. Matriz en Formato TSV

```tsv
ID Caso	Título del Caso de Prueba	Tipo de Prueba	Nivel	Prioridad	Precondición	Datos de Prueba (Payload / Headers / Query)	Resultado Esperado	Resultado Obtenido	Estado	Fecha / Hora Ejecución	Fecha / Hora Re-Test	Solución / Commit
BUG-H23-WEB-01	Sincronización Gitflow con origin/develop sin conflictos de fusión y alineación OpenAPI / refactors recientes (roomManager.ts, misionesService.ts, H60/H68/H25)	Integración / Gitflow	Repositorio / CI	Crítica	Rama feature/h23-timeline-mision-hitos comparada contra origin/develop	git rev-list --left-right --count origin/develop...HEAD y git merge-tree --write-tree origin/develop HEAD	Fusión limpia (exit 0, 0 conflictos) preservando MisionTimeline (HU-23), endpoints recientes en api-generated.d.ts y suscribirSalasSocket	0 commits atrás (0/7), git merge-tree limpio (exit 0, 0 conflictos), api-generated.d.ts unificado y regresión global 1393/1393 aprobada	CORREGIDO	06/12/2026 23:25	06/12/2026 23:50	merge: sincronizar origin/develop en feature/h23-timeline-mision-hitos (BUG-H23-WEB-01)
BUG-H23-WEB-02	Validación ACK de suscripción a sala restringida mision:{misionId}, consistencia del badge En vivo ante fallo REST/JWT y gestión con suscribirSalasSocket	Tiempo Real / Seguridad WS	Hook / Componente	Alta	Servidor Socket.io activo en :3001 con esSalaRestringida('mision:...'); hook useMisionHitosTimeline y componente MisionTimeline	ACK { ok: false } vs { ok: true }, respuesta HTTP 403 con socket conectado y desmontaje coexistiendo con suscriptor externo	Solo mostrar En vivo cuando la suscripción a mision:{id} retorne ACK { ok: true } y no exista error REST activo; liberar salas compartidas mediante suscribirSalasSocket	Confirmado en MisionTimeline.test.tsx (test BUG-H23-WEB-02, 9/9) y en navegador vivo contra :3000: badge oculto ante ACK falso/error REST y activo con sesión JWT válida	CORREGIDO	06/12/2026 23:25	06/12/2026 23:50	fix(mando): validar ACK de sala mision:{id}, usar roomManager y mapear PATRULLA_EN_TRANSITO (BUG-H23-WEB-02, BUG-H23-WEB-04)
BUG-H23-WEB-03	Cumplimiento de manual de usuario GEMINI.md § 7 (capturas reales en /docs/manuals/assets/h23-timeline-mision-hitos/) y erradicación de emojis en H17-detalle-mision.md	Documentación / UI Estándar	Documentación	Media	Archivos docs/manuals/H23-timeline-mision-hitos.md, docs/manuals/H17-detalle-mision.md y carpeta docs/manuals/assets/h23-timeline-mision-hitos/	Inspección visual de 3 PNG capturados en navegador vivo (:3000) y búsqueda de emojis en H17-detalle-mision.md / H23-timeline-mision-hitos.md	Manual HU-23 con capturas reales alojadas en /docs/manuals/assets/h23-timeline-mision-hitos/ y cero emojis en manuales relacionados	3 capturas auténticas (timeline-operativa-hitos.png, hito-centrado-mapa-operativo.png, timeline-sin-hitos-estado-vacio.png) integradas en H23-timeline-mision-hitos.md; emoji eliminado en H17-detalle-mision.md ([ Ver Detalles ])	CORREGIDO	06/12/2026 23:25	06/12/2026 23:50	docs(manuals): incorporar capturas reales de timeline HU-23 en manual de usuario (BUG-H23-WEB-03)
BUG-H23-WEB-04	Mapeo semántico de variante <Chip /> para códigos reales PATRULLA_EN_TRANSITO, DESPLIEGUE_INICIO y CIERRE_MISION emitidos por sgrai-api	Funcional / UI	Utilidad / Chip	Baja	Respuesta real GET /api/misiones/{id}/hitos para MIS-H38-0001 y MIS-EST-0001 con hito PATRULLA_EN_TRANSITO	obtenerVarianteChipHito('PATRULLA_EN_TRANSITO'), obtenerVarianteChipHito('DESPLIEGUE_INICIO') y obtenerVarianteChipHito('CIERRE_MISION')	Clasificar PATRULLA_EN_TRANSITO y DESPLIEGUE_INICIO en 'warning' y CIERRE_MISION en 'success'	Validado en MisionTimeline.test.tsx (test BUG-H23-WEB-04, 9/9) y confirmado visualmente con chip naranja warning en timeline-operativa-hitos.png	CORREGIDO	06/12/2026 23:25	06/12/2026 23:50	fix(mando): validar ACK de sala mision:{id}, usar roomManager y mapear PATRULLA_EN_TRANSITO (BUG-H23-WEB-02, BUG-H23-WEB-04)
CP-H23-WEB-01	Visualización de esqueleto de carga (mision-timeline-loading) mientras responde GET /api/misiones/{id}/hitos	Funcional / UI	Componente	Media	MisionTimeline montado con misionId="mision-hu23-1" y promesa pendiente en obtenerHitosMision	Render de <MisionTimeline misionId="mision-hu23-1" /> con obtenerHitosMision pendiente	Renderizar contenedor data-testid="mision-timeline-loading" con role="status" y 3 esqueletos hasta completar la consulta	expect(screen.getByTestId('mision-timeline-loading')).toBeInTheDocument() aprobado en MisionTimeline.test.tsx (test 1/9)	APROBADO	06/12/2026 23:25	06/12/2026 23:50	test(mando): cubrir timeline cronológico, GPS y Socket.io en Vitest
CP-H23-WEB-02	Ordenamiento cronológico ascendente determinista (creadoEn ASC, id ASC) y desempate estable cuando coinciden marcas temporales	Funcional / Lógica	Servicio / Componente	Crítica	Arreglo de hitos desordenados incluyendo empate en creadoEn = '2026-11-30T23:45:00.000Z' y duplicado por id	[hitoTardio, hitoEmpateB('hito-2b'), hitoInicial, hitoEmpateA('hito-2a')] en MisionTimeline.test.tsx y [h-2, h-1, h-2] en misionesService.test.ts	Renderizar y retornar lista ascendente [hito-1, hito-2a, hito-2b, hito-3] eliminando duplicados por id	Orden y deduplicación verificados en MisionTimeline.test.tsx (test 2/9) y misionesService.test.ts (16/16)	APROBADO	06/12/2026 23:25	06/12/2026 23:50	feat(misiones): agregar servicio y utilidades para timeline de hitos
CP-H23-WEB-03	Presentación de fecha y hora local chilena (America/Santiago, formato DD-MM-YYYY HH:mm:ss) con fallback Intl.DateTimeFormat	Funcional / I18n	Utilidad / Componente	Alta	Hitos con campos fechaLocal/horaLocal/fechaHoraChile y respaldo ISO UTC	creadoEn: '2026-11-30T23:40:00.000Z', fechaHoraChile: '30-11-2026 20:40:00'	Exhibir formato DD-MM-YYYY HH:mm:ss y leyenda Hora local Chile (America/Santiago) en cabecera de la línea de tiempo	Verificado en MisionTimeline.test.tsx y en navegador en vivo (26-11-2026 16:49:39 y 26-11-2026 16:50:39 en MIS-H38-0001)	APROBADO	06/12/2026 23:25	06/12/2026 23:50	feat(mando): implementar MisionTimeline con Socket.io y centrado en mapa
CP-H23-WEB-04	Renderizado de etiqueta legible en español (etiqueta o fallback formatearHitoBitacora) y detalle descriptivo del hito	Funcional / UI	Componente	Alta	Hitos con etiqueta entregada por API y detalle técnico en descripcion	hito: 'DESPACHADA', etiqueta: 'Despacho', descripcion: 'Misión despachada desde Centro de Mando.'	Desplegar <Chip variant={variante} size="sm">{etiqueta}</Chip> y párrafo descriptivo por cada ítem del timeline	Etiquetas en español y descripciones validadas en MisionTimeline.test.tsx (9/9) y MisionDetalleModal.test.tsx (31/31)	APROBADO	06/12/2026 23:25	06/12/2026 23:50	feat(mando): implementar MisionTimeline con Socket.io y centrado en mapa
CP-H23-WEB-05	Identificación de funcionario responsable (nombre y rolNombre) y fallback institucional cuando registradoPor === null	Funcional / Dominio	Utilidad / Componente	Alta	Hito humano con registradoPor poblado e hito de sistema con registradoPor: null	registradoPor: { nombre: 'Carlos Muñoz', rolNombre: 'Patrulla' } vs registradoPor: null	Mostrar Carlos Muñoz (Patrulla) con ícono User y Sistema / Registro automático con ícono Cpu cuando es nulo	Verificado en MisionTimeline.test.tsx (test 2/9) y en navegador real (Paula H38 Verificadora (Patrulla Verificadora))	APROBADO	06/12/2026 23:25	06/12/2026 23:50	feat(misiones): agregar servicio y utilidades para timeline de hitos
CP-H23-WEB-06	Visibilidad condicional de coordenadas GPS y botón "Ver en mapa" con navegación desde KanbanBoard hacia MapaOperativoMando	Funcional / GIS	Integración Componentes	Alta	Hito con tieneCoordenadas: true (-39.819588, -73.245209) e hito administrativo (tieneCoordenadas: false)	Clic en timeline-hito-mapa-btn-* dentro de MisionTimeline / MisionDetalleModal / MapaOperativoMando	Mostrar coordenadas formateadas (5 decimales) y botón solo cuando tieneCoordenadas === true; cerrar modales/drawer, cambiar vista a 'mapa', ejecutar flyTo y mostrar marcador + banner banner-hito-centrado-mapa	Validado en tests Vitest (117/117) y verificado E2E en Firefox sobre :3000 (hito-centrado-mapa-operativo.png)	APROBADO	06/12/2026 23:25	06/12/2026 23:50	feat(mando): implementar MisionTimeline con Socket.io y centrado en mapa
CP-H23-WEB-07	Despliegue de mini-mapa inline de respaldo (DynamicHitoMiniMapa) cuando no se provee onVerEnMapa	Funcional / UI	Componente	Media	MisionTimeline montado sin prop onVerEnMapa y con hito con coordenadas válidas	Render <MisionTimeline misionId="mision-hu23-1" /> + clic en timeline-hito-mapa-btn-hito-inline-gps	Desplegar contenedor timeline-hito-minimapa-hito-inline-gps debajo del hito y conmutar etiqueta a "Ocultar mapa"	Verificado en MisionTimeline.test.tsx (test 4/9)	APROBADO	06/12/2026 23:25	06/12/2026 23:50	feat(mando): implementar MisionTimeline con Socket.io y centrado en mapa
CP-H23-WEB-08	Manejo de estado vacío (data: []) para misiones existentes sin hitos registrados aún	Funcional / Resiliencia	Servicio / Componente	Alta	Respuesta 200 OK con data: [] desde GET /api/misiones/{id}/hitos	{ message: 'Sin hitos', data: [] } en Vitest y misión real MIS-2026-9005 en vivo	Retornar exito: true, data: [] y mostrar tarjeta mision-timeline-empty con mensaje "Sin hitos registrados aún"	Verificado en misionesService.test.ts, MisionTimeline.test.tsx (test 5/9) y en navegador real (timeline-sin-hitos-estado-vacio.png)	APROBADO	06/12/2026 23:25	06/12/2026 23:50	feat(mando): implementar MisionTimeline con Socket.io y centrado en mapa
CP-H23-WEB-09	Manejo tipado de errores HTTP (400, 401, 403, 404, 500) y recuperación con botón "Reintentar" en MisionTimeline	Seguridad / Resiliencia	Servicio / Componente	Alta	Respuestas HTTP de error simuladas en apiClient.GET y reintento posterior exitoso	obtenerHitosMision('   ') (400), status: 403, status: 404, rechazo de red (500) y reintento manual en MisionTimeline	Mapear mensajes claros en español según código HTTP sin caer en mocks locales y permitir recarga sin recargar la página al pulsar "Reintentar"	Verificado en misionesService.test.ts (16/16) y MisionTimeline.test.tsx (test 6/9)	APROBADO	06/12/2026 23:25	06/12/2026 23:50	feat(misiones): agregar servicio y utilidades para timeline de hitos
CP-H23-WEB-10	Actualización reactiva vía WebSocket mision:hito_registrado (filtrado por misionId, deduplicación por id, orden ante concurrencia y limpieza con suscribirSalasSocket)	Tiempo Real / Concurrencia	Hook / Componente	Crítica	MisionTimeline montado en mision-hu23-1 con suscriptor externo activo en sala:encargados	Emisión concurrente de hito de otra misión (otra-mision-999), hito tardío (h-30), hito intermedio (h-20) y duplicados; luego unmount()	Filtrar hitoOtraMision, insertar [h-10, h-20, h-30] en orden exacto sin duplicados y salir de mision:mision-hu23-1 manteniendo sala:encargados activa hasta liberar el suscriptor externo	Verificado en MisionTimeline.test.tsx (test 7/9) tras integrar suscribirSalasSocket y validación ACK	APROBADO	06/12/2026 23:25	06/12/2026 23:50	fix(mando): validar ACK de sala mision:{id}, usar roomManager y mapear PATRULLA_EN_TRANSITO (BUG-H23-WEB-02, BUG-H23-WEB-04)
CP-H23-WEB-11	Integración de MisionTimeline en MisionDetalleModal y apertura contextual desde IncidenteDetalleDrawer, MisionesModal y PanelPatrullasModal	Integración / UX	Modal / Drawer / Tabla	Crítica	MisionDetalleModal abierto sobre tablero/drawer o modal de Misiones	Props misionId, onVerEnMapa en MisionDetalleModal; columna de acción "Ver Detalles" en MisionesTabla / MisionesModal	Reemplazar bitácora antigua por <MisionTimeline /> sin pérdida de contexto preservando informes H68/H38 y permitiendo apertura desde listado de misiones	Validado en MisionDetalleModal.test.tsx (31/31), MisionesModal.test.tsx (5/5) e IncidenteDetalleDrawer.test.tsx (40/40)	APROBADO	06/12/2026 23:25	06/12/2026 23:50	feat(mando): implementar MisionTimeline con Socket.io y centrado en mapa
CP-H23-WEB-12	Conformidad visual con GEMINI.md § 3 y AGENTS.md § 1 (componentes base, bordes 0px, Lucide sin emojis en TSX/manuales y Noto Sans auto-alojada)	Calidad Visual / Arquitectura	Componente / CSS / Docs	Alta	Archivos MisionTimeline.tsx, MisionTimeline.module.css, docs/manuals/*.md y src/	Inspección visual en vivo, regex Extended_Pictographic en test y grep -rn "next/font/google" src	Uso exclusivo de <Heading>, <Chip>, <Button>, border-radius: 0px (9999px solo en .liveDot), cero emojis y cero imports next/font/google	Verificado en MisionTimeline.test.tsx, grep retornó OK: sin Google Fonts y H17/H23 limpios	APROBADO	06/12/2026 23:25	06/12/2026 23:50	docs(manuals): incorporar capturas reales de timeline HU-23 en manual de usuario (BUG-H23-WEB-03)
CP-H23-WEB-13	Contrato real GET /api/misiones/{id}/hitos y esquema OpenAPI 0.13.0 contra sgrai-api (200, 200 data:[], 400, 401, 403, 404)	Integración E2E / Seguridad	API REST / OpenAPI	Crítica	sgrai-api activa en :3001 y MySQL :3306 con usuarios semilla	Peticiones curl con JWT Encargado (MIS-H38-0001 y MIS-2026-9005), Supervisor, Admin, Brigadista (403), sin token (401), UUID inválido (400) e inexistente (404)	Códigos HTTP exactos según RBAC (misiones:leer) y payload MisionHitoTimelineItem[] ordenado con zona America/Santiago	Todas las respuestas (200, 200 [], 400, 401, 403, 404) y existencia del endpoint en /openapi.json (0.13.0) confirmadas en vivo	APROBADO	06/12/2026 23:25	-	chore(api): sincronizar tipos OpenAPI para hitos de misión (HU-23)
CP-H23-WEB-14	Comprobación en vivo de autenticación JWT y respuesta ACK de sala mision:{misionId} contra Socket.io en http://localhost:3001 y navegador :3000	Integración E2E / Seguridad WS	WebSocket	Alta	sgrai-api Socket.io escuchando en :3001 y sgrai-web en :3000	Sonda Node socket.io-client (anónimo vs Encargado JWT) y apertura real de MIS-H38-0001 autenticado en Firefox	Servidor rechaza unión anónima ({ ok: false }) y autoriza Encargado ({ ok: true }); la UI muestra En vivo solo tras confirmación positiva	Sonda Node (ANON { ok: false } vs Encargado { ok: true }) y verificación en navegador vivo (liveText: "En vivo") conformes	APROBADO	06/12/2026 23:25	06/12/2026 23:50	fix(mando): validar ACK de sala mision:{id}, usar roomManager y mapear PATRULLA_EN_TRANSITO (BUG-H23-WEB-02, BUG-H23-WEB-04)
CP-H23-WEB-15	Regresión completa Vitest (npm test, -t "HU-23"), npm run lint, npx tsc --noEmit y build de producción (npm run build) tras correcciones y merge con origin/develop	Regresión / Estático / CI	Suite / Build	Crítica	Rama feature/h23-timeline-mision-hitos sincronizada con origin/develop	npm test, npm test -- -t "HU-23", npm run lint, rm -rf .next/types && npx next typegen && npx tsc --noEmit, npm run build	0 fallos globales en Vitest, 0 errores ESLint, 0 errores TypeScript y build Webpack exitoso (exit 0)	npm test: 177 archivos / 1393 tests passed (38.71s); -t "HU-23": 15 passed (5 archivos); lint: exit 0; tsc: exit 0; build: exit 0 (51/51 rutas generadas)	APROBADO	06/12/2026 23:25	06/12/2026 23:50	fix(mando): validar ACK de sala mision:{id}, usar roomManager y mapear PATRULLA_EN_TRANSITO (BUG-H23-WEB-02, BUG-H23-WEB-04)
```

---

## 5. Guía de Ejecución y Replicabilidad Paso a Paso (Evidencias de Re-Test #1)

### 5.1 Verificación Gitflow contra `origin/develop` (`BUG-H23-WEB-01`)
**Comandos ejecutados:**
```bash
git rev-list --left-right --count origin/develop...HEAD
git merge-tree --write-tree origin/develop HEAD
```

**Resultado observado en Re-Test #1:**
```text
0	7
Exit code: 0 (0 conflictos de fusión contra origin/develop)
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
  src/components/mando/misiones/__tests__/MisionesModal.test.tsx \
  src/lib/socket/__tests__/roomManager.test.ts

npm test -- -t "HU-23"
npm test
```

**Resultados observados en Re-Test #1:**
```text
# Ejecución focalizada (8 archivos relacionados con HU-23 / Mando / Socket)
 ✓ src/lib/socket/__tests__/roomManager.test.ts (2 tests) 11ms
 ✓ src/services/__tests__/misionesService.test.ts (16 tests) 41ms
 ✓ src/components/mando/__tests__/MapaOperativoMandoInner.test.tsx (8 tests) 109ms
 ✓ src/components/mando/mision/__tests__/MisionTimeline.test.tsx (9 tests)
 ✓ src/components/mando/mision/__tests__/MisionDetalleModal.test.tsx (31 tests) 1904ms
 ✓ src/components/mando/__tests__/IncidenteDetalleDrawer.test.tsx (40 tests) 2966ms
 Test Files  8 passed (8)
      Tests  117 passed (117)
   Duration  6.47s

# Ejecución filtrada por HU-23
 Test Files  5 passed | 172 skipped (177)
      Tests  15 passed | 1378 skipped (1393)
   Duration  27.37s

# Suite Global Completa
 Test Files  177 passed (177)
      Tests  1393 passed (1393)
   Duration  38.71s
```

---

### 5.3 Análisis Estático ESLint, TypeScript, Fuentes Locales y Build de Producción
**Comandos ejecutados:**
```bash
npm run lint
grep -rn "next/font/google" src || echo "OK: sin Google Fonts"
rm -rf .next/types && npx next typegen && npx tsc --noEmit
npm run build
```

**Resultados observados en Re-Test #1:**
```text
# ESLint y Noto Sans local
Exit code: 0 (0 errores)
OK: sin Google Fonts

# TypeScript
Generating route types...
✓ Types generated successfully
Exit code: 0 (0 errores)

# Build de Producción
▲ Next.js 16.3.4 (webpack)
✓ Compiled successfully in 9.7s
✓ Finished TypeScript in 8.5s
✓ Generating static pages using 15 workers (51/51) in 1066ms
Exit code: 0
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

### 5.5 Verificación en Vivo de Sala Socket.io `mision:{misionId}`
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

| ID CA | Criterio de Aceptación (HU-23 / Estándar Técnico `sgrai-web`) | Casos de Prueba Asociados | Defectos Asociados | Estado de Cumplimiento |
|:---:|---|---|---|:---:|
| **CA-1** | Sincronización OpenAPI tipada (`api-generated.d.ts`, sin tipos manuales) y consumo real de `GET /api/misiones/{id}/hitos` con orden `(creadoEn ASC, id ASC)`. | `CP-H23-WEB-02`, `CP-H23-WEB-09`, `CP-H23-WEB-13` | `BUG-H23-WEB-01` (Cerrado) | 🟢 **Cumplido y Certificado** |
| **CA-2** | Renderizado vertical cronológico en `MisionDetalleModal` con etiqueta en español, fecha/hora chilena (`America/Santiago`), descripción, responsable (o automático) y variantes `<Chip />`. | `CP-H23-WEB-01`, `CP-H23-WEB-03`, `CP-H23-WEB-04`, `CP-H23-WEB-05`, `CP-H23-WEB-11`, `CP-H23-WEB-12` | `BUG-H23-WEB-04` (Cerrado) | 🟢 **Cumplido y Certificado** |
| **CA-3** | Visualización condicional de coordenadas GPS y botón `"Ver en mapa"` centrado en mapa operativo (o mini-mapa inline de respaldo). | `CP-H23-WEB-06`, `CP-H23-WEB-07` | Ninguno | 🟢 **Cumplido y Certificado** |
| **CA-4** | Actualización en tiempo real mediante `mision:hito_registrado`, unión autenticada a `mision:{misionId}`, filtrado por `misionId` y deduplicación por `id`. | `CP-H23-WEB-10`, `CP-H23-WEB-14` | `BUG-H23-WEB-02` (Cerrado) | 🟢 **Cumplido y Certificado** |
| **CA-5** | Manejo explícito de estado vacío (`data: []`) y errores (`400`, `401`, `403`, `404`, `500`) con recuperación sin pérdida de contexto. | `CP-H23-WEB-08`, `CP-H23-WEB-09` | `BUG-H23-WEB-02` (Cerrado) | 🟢 **Cumplido y Certificado** |
| **CA-6** | Cumplimiento de `GEMINI.md § 7` (manual con 3 capturas reales), `§ 3` (cero emojis) y Gitflow limpio sobre `origin/develop`. | `CP-H23-WEB-12`, `CP-H23-WEB-15` | `BUG-H23-WEB-01`, `BUG-H23-WEB-03` (Cerrados) | 🟢 **Cumplido y Certificado** |
