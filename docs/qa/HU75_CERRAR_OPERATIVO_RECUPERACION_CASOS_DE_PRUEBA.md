# Informe y Matriz de Casos de Prueba (QA): HU-75 — Declarar Conclusión Formal de Operativo de Recuperación

> **Documento Oficial de Aseguramiento de Calidad (QA) — Frontend Web**  
> **Proyecto:** Sistema de Gestión de Recursos para Atención de Incidentes (SGRAI) — Dirección de Gestión de Riesgos de Desastres, Municipalidad de Valdivia.  
> **Módulo:** Centro de Mando / Eventos ATP — Operativos de Recuperación Post-Desastre (`sgrai-web` - `/gestion/centro-incidentes?vista=recuperacion` y alias `/centro-incidentes?vista=recuperacion`).  
> **Historia de Usuario:** HU-75 — *"Como Encargado Quiero decretar la conclusión formal de un operativo de recuperación una vez entregadas las ayudas o rehabilitado el sector Para cerrar el evento en el sistema, liberar los recursos y devolver al inventario los insumos remanentes no consumidos."*  
> **Desarrollador Asignado:** zetastormy  
> **Servicio Web Auditado:** `sgrai-web` (Next.js 16.3.4 App Router + React 19 + TypeScript + Vitest v3.2.7 + Testing Library + CSS Modules + Socket.io Client).  
> **Rama Git Evaluada:** `feature/H75-cerrar-operativo-recuperacion` (sincronizada con `develop` y `origin/feature/H75-cerrar-operativo-recuperacion`).  
> **Commits Evaluados (Conventional Commits):**  
> * `feat(types): sincronizar contrato OpenAPI y tipos de cierre de recuperacion (HU-75)`  
> * `feat(recuperacion): agregar permiso recuperacion:cerrar, validacion y servicio de cierre (HU-75)`  
> * `feat(recuperacion): implementar modal y drawer de cierre formal con actualizacion en tiempo real (HU-75)`  
> * `test(recuperacion): agregar pruebas unitarias y de integracion para cierre de operativos (HU-75)`  
> * `docs(manuals): agregar manual de usuario para cierre de operativo de recuperacion (HU-75)`  
> * `fix(recuperacion): cargar patrullas reales, evitar preseleccion invalida y remover emojis en creacion y edicion`  
> * `fix(patrullas): mapear estado EN_RECUPERACION y sincronizar eventos socket de recuperacion`  
> * `test(recuperacion): cubrir carga dinamica de patrullas y eventos socket EN_RECUPERACION`  
> * `feat(recuperacion): precargar reporte de cierre desde patrulla y notificar con toasts en tiempo real`  
> * `test(recuperacion): verificar precarga automatica de reportePatrulla en modal de cierre`  
> * `fix(recuperacion): evitar cierre por burbujeo en modales del drawer y deduplicar toasts de socket`  
> * `docs(qa): documentar casos de prueba`  
> * `Merge branch 'develop' into feature/H75-cerrar-operativo-recuperacion`  
> * `fix(h75): resolver observaciones QA en cierre de operativo de recuperación`  
>  
> **Fecha de Auditoría Inicial QA:** 30 de Noviembre de 2026 13:20.  
> **Fecha de Re-Test y Certificación Final:** 02 de Diciembre de 2026 18:19.  
> **Estado de Certificación:** 🟢 **APROBADO EN RE-TEST — APPROVED (20/20 CASOS APROBADOS O CORREGIDOS, 0 DEFECTOS ABIERTOS)**.

---

## 1. Resumen Ejecutivo de Pruebas de Frontend

| Métrica | Ciclo Inicial (30/11/2026) | Re-Test Final (02/12/2026) | Observaciones Verificadas |
|---|:---:|:---:|---|
| **Total de Casos Evaluados en Matriz** | **20** | **20** | 5 Defectos Formales (`BUG-H75-WEB-01` a `BUG-H75-WEB-05`) + 15 Casos Funcionales/Técnicos (`CP-H75-WEB-01` a `CP-H75-WEB-15`) |
| **Casos Aprobados / Corregidos** | **15** | **20** | **5/5 defectos `CORREGIDO` + 15/15 casos funcionales `APROBADO`** |
| **Defectos Abiertos / Fallidos** | **5** | **0** | 0 bloqueantes abiertos tras verificación del commit `fix(h75): resolver observaciones QA en cierre de operativo de recuperación` |
| **Casos Bloqueados (Blocked)** | **0** | **0** | Sin bloqueos técnicos para certificación de rama |
| **Tasa de Aprobación Global (% Pass)** | **75.0%** | **100.0%** | Rama apta para integración en `develop` mediante Fast-Forward / Merge sin conflictos |
| **Suites HU-75 / Recuperación (Vitest)** | **7/7 (56 tests)** | **9/9 (93 tests)** | 100% en verde en `3.65s`; eliminados los warnings `act(...)` en `OperativosRecuperacionView.test.tsx` |
| **Regresión Completa `sgrai-web` (`npm test`)** | No ejecutada | **169/169 (1270 tests)** | 100% de la suite web aprobada en `35.04s` sin regresiones tras merge con `develop` |
| **Suites Contrato `sgrai-api` (HU-75)** | Validado por lectura | **3/3 (32 tests)** | `recuperacion.cerrar.service.test.ts` (19), `cerrar/__tests__/route.test.ts` (9) y `mision-reportar-cierre-recuperacion.test.ts` (4) en `3.40s` |
| **Análisis Estático ESLint (`npx eslint` / `npm run lint`)** | 0 errores (HU-75) | **0 errores** | 0 errores y 0 advertencias en los 11 archivos fuente de HU-75; `npm run lint` global con 0 errores (3 warnings preexistentes en `useIncidentesKanban.test.ts`) |
| **Chequeo de Tipos (`npx tsc --noEmit`)** | 0 errores en `src/` | **0 errores totales** | Exit code 0 tras `npx next typegen` y regeneración de `src/types/api-generated.d.ts` |
| **Build de Producción (`npm run build`)** | No ejecutado | 🟢 **Exit code 0** | Compilación webpack (`4.3s`), chequeo TypeScript (`17.1s`) y generación estática de `51/51` páginas |
| **Verificación de Merge con `origin/develop`** | No ejecutada | 🟢 **0 conflictos** | Validado con `git merge-tree --write-tree HEAD origin/develop` (exit code 0) |
| **Cumplimiento Guía Visual Municipal (`GEMINI.md`)** | 🟢 **100%** | 🟢 **100%** | Tokens institucionales, `border-radius: 0px`, componentes `Heading`/`Button`/`InlineNotice`, `lucide-react`, 0 emojis y sin imports de `next/font/google` |

> **Nota de documentación de usuario:** El manual [`docs/manuals/H75-cerrar-operativo-recuperacion.md`](../manuals/H75-cerrar-operativo-recuperacion.md) fue actualizado en la ruta operativa (`/gestion/centro-incidentes?vista=recuperacion`) y en el comportamiento ante `409 Conflict`. Como observación menor no bloqueante, la carpeta `docs/manuals/assets/H75-cerrar-operativo-recuperacion/` aún contiene únicamente `.gitkeep` con las 3 capturas PNG marcadas como pendientes dentro del manual.

---

## 2. Registro Técnico de Defectos Detectados y Verificación en Re-Test

Durante la auditoría forense inicial del 30/11/2026 se documentaron **5 defectos reales** (**1 Crítico**, **3 Altos** y **1 Medio**). En el ciclo de Re-Test del 02/12/2026 se inspeccionó el código fuente y se ejecutaron las pruebas automatizadas sobre la rama actualizada, confirmando la corrección íntegra de los **5 defectos**:

| ID Defecto | Título y Descripción Técnica del Defecto | Severidad | Archivo(s) Afectado(s) | Fecha Hallazgo | Estado | Fecha Re-Test | Solución / Commit | Dictamen QA Re-Test |
|---|---|:---:|---|:---:|:---:|:---:|---|---|
| `BUG-H75-WEB-01` | **Política RBAC *Fail-Open* en `usePuedeCerrarRecuperacion` y omisión de consulta directa a `AuthContext`:** Cuando `SimulatedSessionContext` era `null`, el hook retornaba `true` por defecto y no evaluaba `AuthContext` como fuente primaria de autenticación JWT. | Crítica | `src/hooks/usePuedeCerrarRecuperacion.ts`, `src/hooks/__tests__/usePuedeCerrarRecuperacion.test.ts` | 30/11/2026 13:20 | `CORREGIDO` | 02/12/2026 18:19 | `fix(h75): resolver observaciones QA en cierre de operativo de recuperación` | 🟢 **VERIFICADO:** `usePuedeCerrarRecuperacion.ts` (líneas 10–32) consulta primero `AuthContext` (retorna `false` durante `cargando`, verifica `tienePermiso('recuperacion:cerrar') \|\| usuario.rolCodigo === 'ADMIN'`), luego `SimulatedSessionContext`, y retorna `false` por defecto (*Fail-Closed*). Cubierto por 5/5 pruebas unitarias. |
| `BUG-H75-WEB-02` | **Incompatibilidad bloqueante con activos individuales (`esIndividual: true`) en `ModalCerrarOperativoRecuperacion` y desincronización parcial de `api-generated.d.ts`:** El modal enviaba `cantidadConsumida > 0` para activos individuales (provocando `400 ConsumoInvalidoError` en API) y `api-generated.d.ts` omitía `reportePatrulla` en la respuesta `200` de cierre. | Alta | `src/components/mando/recuperacion/ModalCerrarOperativoRecuperacion.tsx`, `src/types/recuperacion.ts`, `src/types/api-generated.d.ts` | 30/11/2026 13:20 | `CORREGIDO` | 02/12/2026 18:19 | `fix(h75): resolver observaciones QA en cierre de operativo de recuperación` | 🟢 **VERIFICADO:** Cuando `rec.esIndividual` es `true`, el modal (líneas 44–50, 105, 140, 374–407) fija `cantidadConsumida = 0`, deshabilita la edición (`max={0}`) y muestra `"Activo individual (se reintegra íntegro)"`. `api-generated.d.ts` (líneas 6318–6503) incluye `esIndividual?: boolean` y `reportePatrulla` sin cabecera legacy `x-user-id`. |
| `BUG-H75-WEB-03` | **Ausencia de bloqueo reactivo del botón confirmar ante `409 Conflict` / `404 Not Found` concurrentes y retención de estado de modal en `OperativoRecuperacionDrawer`:** El modal permitía reenvíos reiterados tras `409`/`404`, no notificaba recarga del Drawer y permanecía abierto ante cambio de `operativoId` o transición de estado por WebSocket. | Alta | `src/components/mando/recuperacion/ModalCerrarOperativoRecuperacion.tsx`, `src/components/mando/recuperacion/OperativoRecuperacionDrawer.tsx` | 30/11/2026 13:20 | `CORREGIDO` | 02/12/2026 18:19 | `fix(h75): resolver observaciones QA en cierre de operativo de recuperación` | 🟢 **VERIFICADO:** `ModalCerrarOperativoRecuperacion.tsx` introduce `esConflictoEstado` y `esNotFound`, bloquea inputs y botón confirmar (`disabled={isSubmitting \|\| esConflictoEstado \|\| esNotFound}`) e invoca `onConflictoEstado` / `onNotFound`. `OperativoRecuperacionDrawer.tsx` reinicia modales al cambiar `operativoId`, cierra automáticamente `modalCerrarAbierto` si `detalle.estado !== 'EN_EJECUCION'`, usa `key={\`cerrar-${operativoId}\`}` y refresca detalle y listado padre. |
| `BUG-H75-WEB-04` | **Liberación incondicional de patrulla a `DISPONIBLE` en `usePatrullas` al recibir `recuperacion:actualizada` (`CERRADA`), violando la integridad operativa ICS:** El hook forzaba `{ estado: 'DISPONIBLE', misionActiva: null }` aunque `sgrai-api` mantuviera la unidad ocupada por otras misiones activas. | Alta | `src/hooks/usePatrullas.ts`, `src/hooks/__tests__/usePatrullas.test.ts` | 30/11/2026 13:20 | `CORREGIDO` | 02/12/2026 18:19 | `fix(h75): resolver observaciones QA en cierre de operativo de recuperación` | 🟢 **VERIFICADO:** `usePatrullas.ts` (líneas 322–336) solo transiciona a `DISPONIBLE` en memoria cuando `patrullaId && evento.patrulla?.estado === 'DISPONIBLE'`; en caso contrario llama a `consultarRef.current(filtrosRef.current)`. Verificado mediante prueba dedicada en `usePatrullas.test.ts`. |
| `BUG-H75-WEB-05` | **Tormenta de peticiones `GET` en Drawer por referencia inestable de `onCerrar`, pérdida visual de errores `400` en `consumos.*` y descarte de `errorData.message` en `403`:** `onCerrar` inline re-disparaba el `useEffect` de fetch, los errores `consumos.<idx>.*` no mapeaban a filas y `recuperacionService` ignoraba `errorData.message` en `403` y no validaba `id.trim()`. | Media | `src/components/mando/recuperacion/OperativosRecuperacionView.tsx`, `src/components/mando/recuperacion/OperativoRecuperacionDrawer.tsx`, `src/components/mando/recuperacion/ModalCerrarOperativoRecuperacion.tsx`, `src/services/recuperacionService.ts` | 30/11/2026 13:20 | `CORREGIDO` | 02/12/2026 18:19 | `fix(h75): resolver observaciones QA en cierre de operativo de recuperación` | 🟢 **VERIFICADO:** `OperativosRecuperacionView` estabiliza `handleCerrarDrawer` con `useCallback` y el Drawer encapsula `onCerrarRef`/`toastRef` con dependencias `[operativoId, reloadNonce]` (0 warnings `act(...)` en Vitest). El modal mapea `consumos.<idx>.*` a `consumo_${recursoId}` (Zod y API `400`) y `recuperacionService.cerrarOperativoRecuperacion` rechaza `id` en blanco sin petición HTTP y preserva `errorData.message` en `403`. |

---

## 3. Matriz Consolidada de Casos de Prueba (13 Columnas)

| ID Caso | Título del Caso de Prueba | Tipo de Prueba | Nivel | Prioridad | Precondición | Datos de Prueba (Payload / Headers / Query) | Resultado Esperado | Resultado Obtenido | Estado | Fecha / Hora Ejecución | Fecha / Hora Re-Test | Solución / Commit |
|---|---|---|---|---|---|---|---|---|:---:|:---:|:---:|---|
| `BUG-H75-WEB-01` | Control RBAC Fail-Closed en `usePuedeCerrarRecuperacion` sin contexto hidratado y consulta directa a `AuthContext` | Seguridad / RBAC | Hook / Permisos | Crítica | Componente renderizado fuera de providers o con `AuthContext` en carga / no autenticado | `AuthContext = null` / `SimulatedSessionContext = null`; luego `AuthContext` con `cargando: true`, luego con `recuperacion:cerrar` o `ADMIN` | Retorna `false` (Fail-Closed) fuera de providers o durante carga; retorna `true` solo si el usuario autenticado posee `recuperacion:cerrar` o rol Administrador | Verificado en `usePuedeCerrarRecuperacion.ts` (líneas 10–32) y `usePuedeCerrarRecuperacion.test.ts` (`5/5` tests aprobados en `34ms`) | **CORREGIDO** | 30/11/2026 13:20 | 02/12/2026 18:19 | fix(h75): resolver observaciones QA en cierre de operativo de recuperación |
| `BUG-H75-WEB-02` | Manejo de activos individuales no consumibles (`esIndividual: true`) en modal de cierre y sincronización de `api-generated.d.ts` | Integración / Contrato API | UI / Modal y Types | Alta | Operativo en estado `EN_EJECUCION` con un activo individual asignado (`esIndividual: true`, `cantidadAsignada: 1`) | Recurso `{ recursoId: 'rec-ind-1', nombre: 'Motobomba 3"', cantidadAsignada: 1, esIndividual: true }` y esquema `200` de `/api/eventos-atp/recuperacion/{id}/cerrar` | Modal fija `cantidadConsumida = 0` en campo deshabilitado (`max={0}`) con texto de reintegro íntegro y `api-generated.d.ts` incluye `esIndividual` y `reportePatrulla` | Verificado en `ModalCerrarOperativoRecuperacion.tsx` y `api-generated.d.ts`; envío envía `cantidadConsumida: 0` para activos individuales y `BUG-H75-WEB-02` pasa en Vitest | **CORREGIDO** | 30/11/2026 13:20 | 02/12/2026 18:19 | fix(h75): resolver observaciones QA en cierre de operativo de recuperación |
| `BUG-H75-WEB-03` | Bloqueo reactivo del botón confirmar ante `409 Conflict` / `404 Not Found` concurrentes y cierre de modal ante cambio de estado/operativo | Concurrencia / Estado | UI / Modal y Drawer | Alta | Modal abierto sobre operativo `EN_EJECUCION` que recibe `409`/`404` al confirmar o cambia de estado/ID en Drawer | Respuesta `409 Conflict` o `404 Not Found` en `POST .../cerrar`; recarga de `detalle.estado = 'COMPLETADA'` | Inputs y CTA `"Confirmar y Declarar Concluido"` quedan `disabled`, se disparan `onConflictoEstado`/`onNotFound` y el Drawer cierra el modal si `estado !== 'EN_EJECUCION'` o cambia `operativoId` | Confirmación e inputs quedan `disabled` tras `409`/`404`, `onConflictoEstado` refresca Drawer y tabla, y `OperativoRecuperacionDrawer.test.tsx` confirma autocierre al salir de `EN_EJECUCION` | **CORREGIDO** | 30/11/2026 13:20 | 02/12/2026 18:19 | fix(h75): resolver observaciones QA en cierre de operativo de recuperación |
| `BUG-H75-WEB-04` | Preservación del estado operativo real de la patrulla en `usePatrullas` cuando conserva otras misiones activas al cerrar recuperación | Integridad ICS / Tiempo Real | Hook / Socket.io | Alta | Patrulla asignada al operativo concluido y simultáneamente a otra misión activa (`otrasMisiones > 0`) | Evento Socket `recuperacion:actualizada` con `{ accion: 'CERRADA', estado: 'COMPLETADA', patrulla: { id: 'p-1', nombre: 'Patrulla Alfa', estado: 'EN_VERIFICACION' } }` | La patrulla no se marca `DISPONIBLE` en memoria cuando `evento.patrulla.estado !== 'DISPONIBLE'` y recarga la dotación vía `consultarRef` | Verificado en `usePatrullas.ts` (líneas 322–336) y en prueba `BUG-H75-WEB-04` de `usePatrullas.test.ts`; patrulla conserva estado real y dispara consulta actualizada | **CORREGIDO** | 30/11/2026 13:20 | 02/12/2026 18:19 | fix(h75): resolver observaciones QA en cierre de operativo de recuperación |
| `BUG-H75-WEB-05` | Deduplicación de fetch `GET /api/eventos-atp/recuperacion/{id}` en Drawer, mapeo visual de `400` en `consumos.*` y preservación de mensaje `403` | Rendimiento / Errores | UI / Drawer y Service | Media | Drawer abierto durante re-render padre; error `400` en `consumos.0.cantidadConsumida`; respuesta `403` del servidor; `id = '   '` | Re-render padre cambiando referencia de `onCerrar`; `fieldErrors: { 'consumos.0.cantidadConsumida': '...' }`; `403 { message: '...' }`; `id = '   '` | Un solo `GET` por `operativoId` y 0 warnings `act(...)`; error `consumos.0` mostrado en la fila del insumo; mensaje `403` preservado; `id` vacío rechazado localmente | Verificado en `OperativoRecuperacionDrawer.test.tsx`, `OperativosRecuperacionView.test.tsx` (0 warnings `act`), `ModalCerrarOperativoRecuperacion.test.tsx` (`BUG-H75-WEB-03 y 05`) y `recuperacionService.test.ts` (`BUG-H75-WEB-05`) | **CORREGIDO** | 30/11/2026 13:20 | 02/12/2026 18:19 | fix(h75): resolver observaciones QA en cierre de operativo de recuperación |
| `CP-H75-WEB-01` | Visualización del botón "Declarar Concluido" en `OperativoRecuperacionDrawer` para operativo en estado `EN_EJECUCION` con permiso `recuperacion:cerrar` | Funcional / RBAC | UI / Drawer | Crítica | Usuario Encargado o Administrador con permiso `recuperacion:cerrar` abre el detalle de un operativo en estado `EN_EJECUCION` | Operativo `REC-2026-0001` (`estado: 'EN_EJECUCION'`, `reportePatrulla: null`) | La barra de acciones del Drawer muestra el botón primario `"Declarar Concluido"` junto a `"Editar Planificación"` | Botón `"Declarar Concluido"` visible y habilitado en la barra de acciones del Drawer; regresión aprobada en Re-Test | **APROBADO** | 30/11/2026 13:20 | 02/12/2026 18:19 | feat(recuperacion): implementar modal y drawer de cierre formal con actualizacion en tiempo real (HU-75) |
| `CP-H75-WEB-02` | Ocultamiento del botón "Declarar Concluido" en estados `PLANIFICADA`, `COMPLETADA` y `CANCELADA` | Regla de Negocio | UI / Drawer | Crítica | Usuario con permiso `recuperacion:cerrar` abre detalle de operativo en estado distinto a `EN_EJECUCION` | Operativo `REC-2026-0001` con `estado: 'COMPLETADA'`, `'PLANIFICADA'` o `'CANCELADA'` | El botón `"Declarar Concluido"` no se renderiza en el DOM; en `COMPLETADA` se despliega la tarjeta de conclusión formal y la tabla de balance | Botón oculto fuera de `EN_EJECUCION`; para `COMPLETADA` se muestran fecha de cierre, `observacionesCierre` y columnas `Consumido / Devuelto a bodega / Reintegro` | **APROBADO** | 30/11/2026 13:20 | 02/12/2026 18:19 | feat(recuperacion): implementar modal y drawer de cierre formal con actualizacion en tiempo real (HU-75) |
| `CP-H75-WEB-03` | Ocultamiento del botón "Declarar Concluido" para perfiles autenticados sin permiso `recuperacion:cerrar` (ej. Supervisor) | Seguridad / RBAC | UI / Drawer | Crítica | Usuario autenticado en contexto de sesión sin permiso `recuperacion:cerrar` y `esAdmin: false` | `usePuedeCerrarRecuperacion() === false` sobre operativo `EN_EJECUCION` | El botón `"Declarar Concluido"` no se renderiza en el panel lateral de detalle | Botón completamente ausente del DOM cuando el usuario carece de `recuperacion:cerrar` | **APROBADO** | 30/11/2026 13:20 | 02/12/2026 18:19 | feat(recuperacion): agregar permiso recuperacion:cerrar, validacion y servicio de cierre (HU-75) |
| `CP-H75-WEB-04` | Cálculo dinámico en tiempo real del balance `Asignado / Consumido / A devolver` en `ModalCerrarOperativoRecuperacion` | Funcional / UX | UI / Modal | Crítica | Modal abierto sobre operativo con `Frazadas Térmicas` (10 un.) y `Sacos de Arena 25kg` (5 un.) | Cambio de consumo de Frazadas de `10` a `7` | La fila muestra `3 un.` a devolver y la barra resumen actualiza `Total asignado: 15`, `Consumido: 12`, `A reintegrar a bodega: 3` | Remanente por fila y totales consolidados actualizados reactivamente sin errores | **APROBADO** | 30/11/2026 13:20 | 02/12/2026 18:19 | feat(recuperacion): implementar modal y drawer de cierre formal con actualizacion en tiempo real (HU-75) |
| `CP-H75-WEB-05` | Validación local con Zod impidiendo resumen menor a 10 caracteres o consumo superior a la cantidad asignada | Validación / Negocio | UI / Modal | Crítica | Modal de cierre abierto sobre operativo con 10 frazadas asignadas | `resumenCierre: 'Corto'`; luego `resumenCierre` válido + `cantidadConsumida: 12` | Se bloquea el envío sin llamar a la API mostrando errores claros en el campo `resumenCierre` y en la fila del recurso excedido | Ambas validaciones interceptan el submit, despliegan mensajes de error y `cerrarOperativoRecuperacion` no es invocado | **APROBADO** | 30/11/2026 13:20 | 02/12/2026 18:19 | feat(recuperacion): agregar permiso recuperacion:cerrar, validacion y servicio de cierre (HU-75) |
| `CP-H75-WEB-06` | Flujo exitoso de conclusión formal (`POST /api/eventos-atp/recuperacion/{id}/cerrar` -> `200 OK`), notificación Toast y actualización del Drawer | Integración / Flujo | UI / Modal y Service | Crítica | Operativo `EN_EJECUCION`, resumen válido (>= 10 caracteres) y consumos dentro de rango | `{ resumenCierre: 'Se entregaron 7 frazadas y 5 sacos; sector despejado.', consumos: [{ recursoId: '8000...0001', cantidadConsumida: 7 }, { recursoId: '8000...0002', cantidadConsumida: 5 }] }` | Se invoca `POST .../cerrar`, se emite Toast de éxito con total reintegrado y patrulla liberada, se ejecuta `onSuccess` y se cierra el modal | Flujo completo ejecutado exitosamente; Toast informa `3 unidades` reintegradas y liberación de `Patrulla Alfa` a `DISPONIBLE` | **APROBADO** | 30/11/2026 13:20 | 02/12/2026 18:19 | feat(recuperacion): implementar modal y drawer de cierre formal con actualizacion en tiempo real (HU-75) |
| `CP-H75-WEB-07` | Precarga automática del resumen y consumos desde `reportePatrulla` enviado en terreno y etiqueta `"Confirmar Cierre"` | Funcional / Terreno | UI / Modal y Drawer | Alta | Operativo `EN_EJECUCION` con `reportePatrulla` recibido desde `sgrai-pwa` | `reportePatrulla: { resumen: 'Entrega completa...', consumos: [{ recursoId: '...0001', cantidadConsumida: 6 }, { recursoId: '...0002', cantidadConsumida: 3 }] }` | Drawer muestra aviso de reporte de terreno y botón `"Confirmar Cierre"`; modal precarga el texto, las cantidades reportadas y banner verde informativo | Precarga automática de resumen, consumos y banner de confirmación verificada en Vitest | **APROBADO** | 30/11/2026 13:20 | 02/12/2026 18:19 | feat(recuperacion): precargar reporte de cierre desde patrulla y notificar con toasts en tiempo real |
| `CP-H75-WEB-08` | Aislamiento de eventos click dentro de modales hijos del Drawer evitando cierre accidental por burbujeo | Usabilidad / UX | UI / Drawer y Modal | Alta | `OperativoRecuperacionDrawer` abierto con `ModalCerrarOperativoRecuperacion` desplegado | Clic dentro del `textarea` de resumen formal de cierre dentro del modal | El clic dentro del modal no propaga al backdrop del Drawer; tanto el modal como el Drawer permanecen abiertos | Modales renderizados como hermanos del backdrop en un Fragment React; el clic no cierra el Drawer ni el modal (`8/8` tests en `OperativosRecuperacionView.test.tsx`) | **APROBADO** | 30/11/2026 13:20 | 02/12/2026 18:19 | fix(recuperacion): evitar cierre por burbujeo en modales del drawer y deduplicar toasts de socket |
| `CP-H75-WEB-09` | Mapeo de respuestas HTTP (`200`, `400`, `401`, `403`, `404`, `409`) y validación de `id` en `recuperacionService.cerrarOperativoRecuperacion` | Pruebas Unitarias | Service / DAL | Alta | Suite `src/services/__tests__/recuperacionService.test.ts` en Vitest | `npx vitest run src/services/__tests__/recuperacionService.test.ts -t "cerrarOperativoRecuperacion"` | Todas las pruebas de `cerrarOperativoRecuperacion` aprueban validando ruta, payload, `fieldErrors` 400, 403, 404, 409 `ESTADO_BLOQUEADO` e `id` vacío | `30/30` pruebas del archivo (incluidas `6/6` del bloque HU-75) aprobadas en `20ms` | **APROBADO** | 30/11/2026 13:20 | 02/12/2026 18:19 | test(recuperacion): agregar pruebas unitarias y de integracion para cierre de operativos (HU-75) |
| `CP-H75-WEB-10` | Suscripción WebSocket a salas `sala:encargados`, `encargado` y `mapa` y manejo de `recuperacion:actualizada` (`accion: 'CERRADA'`) | Tiempo Real / Socket | Hook / Socket.io | Crítica | Suite `src/hooks/__tests__/useRecuperacionSocket.test.ts` en Vitest | Payload Socket `{ id: 'rec-123', codigo: 'REC-2026-0001', sector: 'Collico', estado: 'COMPLETADA', accion: 'CERRADA' }` | El hook se une a las salas operativas, procesa `recuperacion:actualizada`, actualiza `ultimoEvento` a `"Recuperación concluida..."` y limpia listeners al desmontar | `12/12` pruebas de `useRecuperacionSocket.test.ts` aprobadas en `65ms` verificando join, recepción `CERRADA`, H60 y cleanup | **APROBADO** | 30/11/2026 13:20 | 02/12/2026 18:19 | test(recuperacion): agregar pruebas unitarias y de integracion para cierre de operativos (HU-75) |
| `CP-H75-WEB-11` | Remoción en vivo del marcador de recuperación en `KanbanBoard` / `MapaOperativoMando` y deduplicación de toasts Socket | Tiempo Real / Mapa | UI / Kanban y Mapa | Alta | `KanbanBoard` suscrito a `useRecuperacionSocket` con evento activo en `eventosRecuperacion` | Emisión duplicada de `recuperacion:actualizada` con `accion: 'CERRADA'` dentro de ventana de 3000ms | El evento finalizado se remueve de `eventosRecuperacion` (retirándolo del mapa) y `debeMostrarToastRecuperacion` evita notificaciones Toast repetidas | Lógica de filtrado `esFinalizado` y deduplicación temporal con ventana de 3s verificada en `KanbanBoard.tsx` | **APROBADO** | 30/11/2026 13:20 | 02/12/2026 18:19 | fix(recuperacion): evitar cierre por burbujeo en modales del drawer y deduplicar toasts de socket |
| `CP-H75-WEB-12` | Carga dinámica de patrullas reales sin emojis y bloqueo de preselección de patrullas ocupadas en `ModalCrearEventoRecuperacion` | Regresión / UI | UI / Modal Creación | Media | Suite `src/components/mando/__tests__/ModalCrearEventoRecuperacion.test.tsx` en Vitest | Respuesta `patrullasService.listar` con patrullas en estados `DISPONIBLE` y `EN_RECUPERACION` | Opciones renderizadas con etiquetas textuales sin emojis, patrullas ocupadas deshabilitadas y nunca preseleccionadas | `8/8` pruebas aprobadas en `945ms` verificando carga real, ausencia de emojis y selección válida | **APROBADO** | 30/11/2026 13:20 | 02/12/2026 18:19 | test(recuperacion): cubrir carga dinamica de patrullas y eventos socket EN_RECUPERACION |
| `CP-H75-WEB-13` | Registro del permiso `recuperacion:cerrar` en `PERMISOS_SISTEMA`, `PERMISOS_DEFAULT_SISTEMA` y fallbacks de roles Encargado y Administrador | Configuración RBAC | Context / Seguridad | Alta | Inspección de `src/types/seguridad.ts`, `src/services/seguridadService.ts` y `src/context/SimulatedSessionContext.tsx` | Roles `Administrador`, `Encargado`, `Supervisor`, `Call Center` y `Asistente Social` | `recuperacion:cerrar` figura en catálogo de permisos y solo se asigna por defecto a `Administrador` y `Encargado` (excluido de `Supervisor`, `Call Center` y `Asistente Social`) | Permiso correctamente declarado e incluido únicamente en los perfiles autorizados | **APROBADO** | 30/11/2026 13:20 | 02/12/2026 18:19 | feat(recuperacion): agregar permiso recuperacion:cerrar, validacion y servicio de cierre (HU-75) |
| `CP-H75-WEB-14` | Bloqueo de cierre accidental del modal (Escape, backdrop, botón Cancelar) durante el envío asíncrono (`isSubmitting === true`) | Robustez / A11y | UI / Modal | Media | Solicitud `POST /api/eventos-atp/recuperacion/{id}/cerrar` en progreso | Pulsación de `Escape`, clic en backdrop o clic en botón "Cancelar" con `isSubmitting = true` | `onClose` ignora el cierre mientras `isSubmitting` es `true`, botones e inputs quedan `disabled` y el CTA muestra `"Concluyendo..."` | Guardia `if (!isSubmitting) onClose()` y estados `disabled={isSubmitting \|\| esConflictoEstado \|\| esNotFound}` verificados en `ModalCerrarOperativoRecuperacion.tsx` | **APROBADO** | 30/11/2026 13:20 | 02/12/2026 18:19 | feat(recuperacion): implementar modal y drawer de cierre formal con actualizacion en tiempo real (HU-75) |
| `CP-H75-WEB-15` | Cumplimiento de guía visual municipal (`GEMINI.md`) y actualización de manual `docs/manuals/H75-cerrar-operativo-recuperacion.md` | Estándar / Docs | UI / Documentación | Media | Inspección de estilos CSS Modules, regla de fuentes locales y manual H75 | Verificación de tokens CSS (`--color-primary-teal`, `--color-bg-light`, `border-radius: 0px`), `lucide-react`, 0 emojis, ruta `/gestion/centro-incidentes?vista=recuperacion` y nota `409` | Diseño plano institucional sin emojis ni `next/font/google` y manual H75 actualizado con ruta real y manejo de `409` | Guía visual 100% conforme y manual actualizado en commit de fixes (observación menor por 3 capturas PNG aún en `.gitkeep`) | **APROBADO** | 30/11/2026 13:20 | 02/12/2026 18:19 | docs(manuals): agregar manual de usuario para cierre de operativo de recuperacion (HU-75) |

---

## 4. Bloque TSV para Hoja de Cálculo

```tsv
ID Caso	Título del Caso de Prueba	Tipo de Prueba	Nivel	Prioridad	Precondición	Datos de Prueba (Payload / Headers / Query)	Resultado Esperado	Resultado Obtenido	Estado	Fecha / Hora Ejecución	Fecha / Hora Re-Test	Solución / Commit
BUG-H75-WEB-01	Control RBAC Fail-Closed en usePuedeCerrarRecuperacion sin contexto hidratado y consulta directa a AuthContext	Seguridad / RBAC	Hook / Permisos	Crítica	Componente renderizado fuera de providers o con AuthContext en carga / no autenticado	AuthContext = null / SimulatedSessionContext = null; luego AuthContext con cargando: true, luego con recuperacion:cerrar o ADMIN	Retorna false (Fail-Closed) fuera de providers o durante carga; retorna true solo si el usuario autenticado posee recuperacion:cerrar o rol Administrador	Verificado en usePuedeCerrarRecuperacion.ts (líneas 10-32) y usePuedeCerrarRecuperacion.test.ts (5/5 tests aprobados en 34ms)	CORREGIDO	30/11/2026 13:20	02/12/2026 18:19	fix(h75): resolver observaciones QA en cierre de operativo de recuperación
BUG-H75-WEB-02	Manejo de activos individuales no consumibles (esIndividual: true) en modal de cierre y sincronización de api-generated.d.ts	Integración / Contrato API	UI / Modal y Types	Alta	Operativo en estado EN_EJECUCION con un activo individual asignado (esIndividual: true, cantidadAsignada: 1)	Recurso { recursoId: 'rec-ind-1', nombre: 'Motobomba 3"', cantidadAsignada: 1, esIndividual: true } y esquema 200 de /api/eventos-atp/recuperacion/{id}/cerrar	Modal fija cantidadConsumida = 0 en campo deshabilitado (max=0) con texto de reintegro íntegro y api-generated.d.ts incluye esIndividual y reportePatrulla	Verificado en ModalCerrarOperativoRecuperacion.tsx y api-generated.d.ts; envío envía cantidadConsumida: 0 para activos individuales y BUG-H75-WEB-02 pasa en Vitest	CORREGIDO	30/11/2026 13:20	02/12/2026 18:19	fix(h75): resolver observaciones QA en cierre de operativo de recuperación
BUG-H75-WEB-03	Bloqueo reactivo del botón confirmar ante 409 Conflict / 404 Not Found concurrentes y cierre de modal ante cambio de estado/operativo	Concurrencia / Estado	UI / Modal y Drawer	Alta	Modal abierto sobre operativo EN_EJECUCION que recibe 409/404 al confirmar o cambia de estado/ID en Drawer	Respuesta 409 Conflict o 404 Not Found en POST .../cerrar; recarga de detalle.estado = 'COMPLETADA'	Inputs y CTA "Confirmar y Declarar Concluido" quedan disabled, se disparan onConflictoEstado/onNotFound y el Drawer cierra el modal si estado !== 'EN_EJECUCION' o cambia operativoId	Confirmación e inputs quedan disabled tras 409/404, onConflictoEstado refresca Drawer y tabla, y OperativoRecuperacionDrawer.test.tsx confirma autocierre al salir de EN_EJECUCION	CORREGIDO	30/11/2026 13:20	02/12/2026 18:19	fix(h75): resolver observaciones QA en cierre de operativo de recuperación
BUG-H75-WEB-04	Preservación del estado operativo real de la patrulla en usePatrullas cuando conserva otras misiones activas al cerrar recuperación	Integridad ICS / Tiempo Real	Hook / Socket.io	Alta	Patrulla asignada al operativo concluido y simultáneamente a otra misión activa (otrasMisiones > 0)	Evento Socket recuperacion:actualizada con { accion: 'CERRADA', estado: 'COMPLETADA', patrulla: { id: 'p-1', nombre: 'Patrulla Alfa', estado: 'EN_VERIFICACION' } }	La patrulla no se marca DISPONIBLE en memoria cuando evento.patrulla.estado !== 'DISPONIBLE' y recarga la dotación vía consultarRef	Verificado en usePatrullas.ts (líneas 322-336) y en prueba BUG-H75-WEB-04 de usePatrullas.test.ts; patrulla conserva estado real y dispara consulta actualizada	CORREGIDO	30/11/2026 13:20	02/12/2026 18:19	fix(h75): resolver observaciones QA en cierre de operativo de recuperación
BUG-H75-WEB-05	Deduplicación de fetch GET /api/eventos-atp/recuperacion/{id} en Drawer, mapeo visual de 400 en consumos.* y preservación de mensaje 403	Rendimiento / Errores	UI / Drawer y Service	Media	Drawer abierto durante re-render padre; error 400 en consumos.0.cantidadConsumida; respuesta 403 del servidor; id = '   '	Re-render padre cambiando referencia de onCerrar; fieldErrors: { 'consumos.0.cantidadConsumida': '...' }; 403 { message: '...' }; id = '   '	Un solo GET por operativoId y 0 warnings act(...); error consumos.0 mostrado en la fila del insumo; mensaje 403 preservado; id vacío rechazado localmente	Verificado en OperativoRecuperacionDrawer.test.tsx, OperativosRecuperacionView.test.tsx (0 warnings act), ModalCerrarOperativoRecuperacion.test.tsx (BUG-H75-WEB-03 y 05) y recuperacionService.test.ts (BUG-H75-WEB-05)	CORREGIDO	30/11/2026 13:20	02/12/2026 18:19	fix(h75): resolver observaciones QA en cierre de operativo de recuperación
CP-H75-WEB-01	Visualización del botón "Declarar Concluido" en OperativoRecuperacionDrawer para operativo en estado EN_EJECUCION con permiso recuperacion:cerrar	Funcional / RBAC	UI / Drawer	Crítica	Usuario Encargado o Administrador con permiso recuperacion:cerrar abre el detalle de un operativo en estado EN_EJECUCION	Operativo REC-2026-0001 (estado: EN_EJECUCION, reportePatrulla: null)	La barra de acciones del Drawer muestra el botón primario "Declarar Concluido" junto a "Editar Planificación"	Botón "Declarar Concluido" visible y habilitado en la barra de acciones del Drawer; regresión aprobada en Re-Test	APROBADO	30/11/2026 13:20	02/12/2026 18:19	feat(recuperacion): implementar modal y drawer de cierre formal con actualizacion en tiempo real (HU-75)
CP-H75-WEB-02	Ocultamiento del botón "Declarar Concluido" en estados PLANIFICADA, COMPLETADA y CANCELADA	Regla de Negocio	UI / Drawer	Crítica	Usuario con permiso recuperacion:cerrar abre detalle de operativo en estado distinto a EN_EJECUCION	Operativo REC-2026-0001 con estado COMPLETADA, PLANIFICADA o CANCELADA	El botón "Declarar Concluido" no se renderiza en el DOM; en COMPLETADA se despliega la tarjeta de conclusión formal y la tabla de balance	Botón oculto fuera de EN_EJECUCION; para COMPLETADA se muestran fecha de cierre, observacionesCierre y columnas Consumido / Devuelto a bodega / Reintegro	APROBADO	30/11/2026 13:20	02/12/2026 18:19	feat(recuperacion): implementar modal y drawer de cierre formal con actualizacion en tiempo real (HU-75)
CP-H75-WEB-03	Ocultamiento del botón "Declarar Concluido" para perfiles autenticados sin permiso recuperacion:cerrar (ej. Supervisor)	Seguridad / RBAC	UI / Drawer	Crítica	Usuario autenticado en contexto de sesión sin permiso recuperacion:cerrar y esAdmin: false	usePuedeCerrarRecuperacion() === false sobre operativo EN_EJECUCION	El botón "Declarar Concluido" no se renderiza en el panel lateral de detalle	Botón completamente ausente del DOM cuando el usuario carece de recuperacion:cerrar	APROBADO	30/11/2026 13:20	02/12/2026 18:19	feat(recuperacion): agregar permiso recuperacion:cerrar, validacion y servicio de cierre (HU-75)
CP-H75-WEB-04	Cálculo dinámico en tiempo real del balance Asignado / Consumido / A devolver en ModalCerrarOperativoRecuperacion	Funcional / UX	UI / Modal	Crítica	Modal abierto sobre operativo con Frazadas Térmicas (10 un.) y Sacos de Arena 25kg (5 un.)	Cambio de consumo de Frazadas de 10 a 7	La fila muestra 3 un. a devolver y la barra resumen actualiza Total asignado: 15, Consumido: 12, A reintegrar a bodega: 3	Remanente por fila y totales consolidados actualizados reactivamente sin errores	APROBADO	30/11/2026 13:20	02/12/2026 18:19	feat(recuperacion): implementar modal y drawer de cierre formal con actualizacion en tiempo real (HU-75)
CP-H75-WEB-05	Validación local con Zod impidiendo resumen menor a 10 caracteres o consumo superior a la cantidad asignada	Validación / Negocio	UI / Modal	Crítica	Modal de cierre abierto sobre operativo con 10 frazadas asignadas	resumenCierre: 'Corto'; luego resumenCierre válido + cantidadConsumida: 12	Se bloquea el envío sin llamar a la API mostrando errores claros en el campo resumenCierre y en la fila del recurso excedido	Ambas validaciones interceptan el submit, despliegan mensajes de error y cerrarOperativoRecuperacion no es invocado	APROBADO	30/11/2026 13:20	02/12/2026 18:19	feat(recuperacion): agregar permiso recuperacion:cerrar, validacion y servicio de cierre (HU-75)
CP-H75-WEB-06	Flujo exitoso de conclusión formal (POST /api/eventos-atp/recuperacion/{id}/cerrar -> 200 OK), notificación Toast y actualización del Drawer	Integración / Flujo	UI / Modal y Service	Crítica	Operativo EN_EJECUCION, resumen válido (>= 10 caracteres) y consumos dentro de rango	{ resumenCierre: 'Se entregaron 7 frazadas y 5 sacos; sector despejado.', consumos: [{ recursoId: '8000...0001', cantidadConsumida: 7 }, { recursoId: '8000...0002', cantidadConsumida: 5 }] }	Se invoca POST .../cerrar, se emite Toast de éxito con total reintegrado y patrulla liberada, se ejecuta onSuccess y se cierra el modal	Flujo completo ejecutado exitosamente; Toast informa 3 unidades reintegradas y liberación de Patrulla Alfa a DISPONIBLE	APROBADO	30/11/2026 13:20	02/12/2026 18:19	feat(recuperacion): implementar modal y drawer de cierre formal con actualizacion en tiempo real (HU-75)
CP-H75-WEB-07	Precarga automática del resumen y consumos desde reportePatrulla enviado en terreno y etiqueta "Confirmar Cierre"	Funcional / Terreno	UI / Modal y Drawer	Alta	Operativo EN_EJECUCION con reportePatrulla recibido desde sgrai-pwa	reportePatrulla: { resumen: 'Entrega completa...', consumos: [{ recursoId: '...0001', cantidadConsumida: 6 }, { recursoId: '...0002', cantidadConsumida: 3 }] }	Drawer muestra aviso de reporte de terreno y botón "Confirmar Cierre"; modal precarga el texto, las cantidades reportadas y banner verde informativo	Precarga automática de resumen, consumos y banner de confirmación verificada en Vitest	APROBADO	30/11/2026 13:20	02/12/2026 18:19	feat(recuperacion): precargar reporte de cierre desde patrulla y notificar con toasts en tiempo real
CP-H75-WEB-08	Aislamiento de eventos click dentro de modales hijos del Drawer evitando cierre accidental por burbujeo	Usabilidad / UX	UI / Drawer y Modal	Alta	OperativoRecuperacionDrawer abierto con ModalCerrarOperativoRecuperacion desplegado	Clic dentro del textarea de resumen formal de cierre dentro del modal	El clic dentro del modal no propaga al backdrop del Drawer; tanto el modal como el Drawer permanecen abiertos	Modales renderizados como hermanos del backdrop en un Fragment React; el clic no cierra el Drawer ni el modal (8/8 tests en OperativosRecuperacionView.test.tsx)	APROBADO	30/11/2026 13:20	02/12/2026 18:19	fix(recuperacion): evitar cierre por burbujeo en modales del drawer y deduplicar toasts de socket
CP-H75-WEB-09	Mapeo de respuestas HTTP (200, 400, 401, 403, 404, 409) y validación de id en recuperacionService.cerrarOperativoRecuperacion	Pruebas Unitarias	Service / DAL	Alta	Suite src/services/__tests__/recuperacionService.test.ts en Vitest	npx vitest run src/services/__tests__/recuperacionService.test.ts -t "cerrarOperativoRecuperacion"	Todas las pruebas de cerrarOperativoRecuperacion aprueban validando ruta, payload, fieldErrors 400, 403, 404, 409 ESTADO_BLOQUEADO e id vacío	30/30 pruebas del archivo (incluidas 6/6 del bloque HU-75) aprobadas en 20ms	APROBADO	30/11/2026 13:20	02/12/2026 18:19	test(recuperacion): agregar pruebas unitarias y de integracion para cierre de operativos (HU-75)
CP-H75-WEB-10	Suscripción WebSocket a salas sala:encargados, encargado y mapa y manejo de recuperacion:actualizada (accion: CERRADA)	Tiempo Real / Socket	Hook / Socket.io	Crítica	Suite src/hooks/__tests__/useRecuperacionSocket.test.ts en Vitest	Payload Socket { id: 'rec-123', codigo: 'REC-2026-0001', sector: 'Collico', estado: 'COMPLETADA', accion: 'CERRADA' }	El hook se une a las salas operativas, procesa recuperacion:actualizada, actualiza ultimoEvento a "Recuperación concluida..." y limpia listeners al desmontar	12/12 pruebas de useRecuperacionSocket.test.ts aprobadas en 65ms verificando join, recepción CERRADA, H60 y cleanup	APROBADO	30/11/2026 13:20	02/12/2026 18:19	test(recuperacion): agregar pruebas unitarias y de integracion para cierre de operativos (HU-75)
CP-H75-WEB-11	Remoción en vivo del marcador de recuperación en KanbanBoard / MapaOperativoMando y deduplicación de toasts Socket	Tiempo Real / Mapa	UI / Kanban y Mapa	Alta	KanbanBoard suscrito a useRecuperacionSocket con evento activo en eventosRecuperacion	Emisión duplicada de recuperacion:actualizada con accion: CERRADA dentro de ventana de 3000ms	El evento finalizado se remueve de eventosRecuperacion (retirándolo del mapa) y debeMostrarToastRecuperacion evita notificaciones Toast repetidas	Lógica de filtrado esFinalizado y deduplicación temporal con ventana de 3s verificada en KanbanBoard.tsx	APROBADO	30/11/2026 13:20	02/12/2026 18:19	fix(recuperacion): evitar cierre por burbujeo en modales del drawer y deduplicar toasts de socket
CP-H75-WEB-12	Carga dinámica de patrullas reales sin emojis y bloqueo de preselección de patrullas ocupadas en ModalCrearEventoRecuperacion	Regresión / UI	UI / Modal Creación	Media	Suite src/components/mando/__tests__/ModalCrearEventoRecuperacion.test.tsx en Vitest	Respuesta patrullasService.listar con patrullas en estados DISPONIBLE y EN_RECUPERACION	Opciones renderizadas con etiquetas textuales sin emojis, patrullas ocupadas deshabilitadas y nunca preseleccionadas	8/8 pruebas aprobadas en 945ms verificando carga real, ausencia de emojis y selección válida	APROBADO	30/11/2026 13:20	02/12/2026 18:19	test(recuperacion): cubrir carga dinamica de patrullas y eventos socket EN_RECUPERACION
CP-H75-WEB-13	Registro del permiso recuperacion:cerrar en PERMISOS_SISTEMA, PERMISOS_DEFAULT_SISTEMA y fallbacks de roles Encargado y Administrador	Configuración RBAC	Context / Seguridad	Alta	Inspección de src/types/seguridad.ts, src/services/seguridadService.ts y src/context/SimulatedSessionContext.tsx	Roles Administrador, Encargado, Supervisor, Call Center y Asistente Social	recuperacion:cerrar figura en catálogo de permisos y solo se asigna por defecto a Administrador y Encargado (excluido de Supervisor, Call Center y Asistente Social)	Permiso correctamente declarado e incluido únicamente en los perfiles autorizados	APROBADO	30/11/2026 13:20	02/12/2026 18:19	feat(recuperacion): agregar permiso recuperacion:cerrar, validacion y servicio de cierre (HU-75)
CP-H75-WEB-14	Bloqueo de cierre accidental del modal (Escape, backdrop, botón Cancelar) durante el envío asíncrono (isSubmitting === true)	Robustez / A11y	UI / Modal	Media	Solicitud POST /api/eventos-atp/recuperacion/{id}/cerrar en progreso	Pulsación de Escape, clic en backdrop o clic en botón "Cancelar" con isSubmitting = true	onClose ignora el cierre mientras isSubmitting es true, botones e inputs quedan disabled y el CTA muestra "Concluyendo..."	Guardia if (!isSubmitting) onClose() y estados disabled={isSubmitting || esConflictoEstado || esNotFound} verificados en ModalCerrarOperativoRecuperacion.tsx	APROBADO	30/11/2026 13:20	02/12/2026 18:19	feat(recuperacion): implementar modal y drawer de cierre formal con actualizacion en tiempo real (HU-75)
CP-H75-WEB-15	Cumplimiento de guía visual municipal (GEMINI.md) y actualización de manual docs/manuals/H75-cerrar-operativo-recuperacion.md	Estándar / Docs	UI / Documentación	Media	Inspección de estilos CSS Modules, regla de fuentes locales y manual H75	Verificación de tokens CSS (--color-primary-teal, --color-bg-light, border-radius: 0px), lucide-react, 0 emojis, ruta /gestion/centro-incidentes?vista=recuperacion y nota 409	Diseño plano institucional sin emojis ni next/font/google y manual H75 actualizado con ruta real y manejo de 409	Guía visual 100% conforme y manual actualizado en commit de fixes (observación menor por 3 capturas PNG aún en .gitkeep)	APROBADO	30/11/2026 13:20	02/12/2026 18:19	docs(manuals): agregar manual de usuario para cierre de operativo de recuperacion (HU-75)
```

---

## 5. Guía de Ejecución y Replicabilidad Paso a Paso

### 5.1 Ejecución de Pruebas Unitarias y de Integración con Vitest

**Comando para todas las suites vinculadas a HU-75 y módulo de recuperación en `sgrai-web`:**
```bash
npx vitest run \
  src/hooks/__tests__/useRecuperacionSocket.test.ts \
  src/services/__tests__/recuperacionService.test.ts \
  src/hooks/__tests__/usePatrullas.test.ts \
  src/hooks/__tests__/usePuedeCerrarRecuperacion.test.ts \
  src/components/mando/recuperacion/__tests__/ModalCerrarOperativoRecuperacion.test.tsx \
  src/components/mando/recuperacion/__tests__/OperativoRecuperacionDrawer.test.tsx \
  src/components/mando/recuperacion/__tests__/ModalEditarOperativoRecuperacion.test.tsx \
  src/components/mando/__tests__/ModalCrearEventoRecuperacion.test.tsx \
  src/components/mando/recuperacion/__tests__/OperativosRecuperacionView.test.tsx
```

**Evidencia real de ejecución en consola (Re-Test Final — 02/12/2026 18:19):**
```text
 RUN  v3.2.7 /home/ds2fery/Documentos/Proyecto/sgrai-uach/web

 ✓ src/hooks/__tests__/useRecuperacionSocket.test.ts (12 tests) 65ms
 ✓ src/services/__tests__/recuperacionService.test.ts (30 tests) 20ms
 ✓ src/hooks/__tests__/usePatrullas.test.ts (10 tests) 182ms
 ✓ src/hooks/__tests__/usePuedeCerrarRecuperacion.test.ts (5 tests) 34ms
 ✓ src/components/mando/recuperacion/__tests__/ModalCerrarOperativoRecuperacion.test.tsx (7 tests) 528ms
 ✓ src/components/mando/recuperacion/__tests__/OperativoRecuperacionDrawer.test.tsx (4 tests) 638ms
 ✓ src/components/mando/recuperacion/__tests__/ModalEditarOperativoRecuperacion.test.tsx (9 tests) 739ms
 ✓ src/components/mando/__tests__/ModalCrearEventoRecuperacion.test.tsx (8 tests) 945ms
 ✓ src/components/mando/recuperacion/__tests__/OperativosRecuperacionView.test.tsx (8 tests) 1085ms

 Test Files  9 passed (9)
      Tests  93 passed (93)
   Duration  3.65s
```

**Comandos focalizados de verificación para los defectos corregidos (`BUG-H75-WEB-01` a `BUG-H75-WEB-05`) y escenarios clave:**
```bash
# BUG-H75-WEB-01, 02, 03, 04 y 05: pruebas específicas etiquetadas con BUG-H75-WEB
npx vitest run \
  src/hooks/__tests__/usePuedeCerrarRecuperacion.test.ts \
  src/components/mando/recuperacion/__tests__/ModalCerrarOperativoRecuperacion.test.tsx \
  src/components/mando/recuperacion/__tests__/OperativoRecuperacionDrawer.test.tsx \
  src/hooks/__tests__/usePatrullas.test.ts \
  src/services/__tests__/recuperacionService.test.ts \
  -t "BUG-H75-WEB"

# BUG-H75-WEB-03 y 05 en Drawer: estabilidad de onCerrar y autocierre fuera de EN_EJECUCION
npx vitest run src/components/mando/recuperacion/__tests__/OperativoRecuperacionDrawer.test.tsx -t "no debe repetir fetch|debe cerrar automáticamente"

# CP-H75-WEB-09 y BUG-H75-WEB-05 en Servicio DAL
npx vitest run src/services/__tests__/recuperacionService.test.ts -t "cerrarOperativoRecuperacion"

# CP-H75-WEB-04 / 05 / 06 / 07 en Modal de Cierre
npm test -- src/components/mando/recuperacion/__tests__/ModalCerrarOperativoRecuperacion.test.tsx -t "calcula dinámicamente el remanente|impide enviar|envía el cierre|precarga automáticamente"

# CP-H75-WEB-01 / 02 / 03 / 08 en OperativosRecuperacionView
npm test -- src/components/mando/recuperacion/__tests__/OperativosRecuperacionView.test.tsx -t "Declarar Concluido|no debe cerrar el drawer"

# Suite completa de regresión del repositorio web
npm test -- --run

# Suites de contrato y servicio en backend (sgrai-api)
cd ../api && npx vitest run \
  src/modules/eventos-atp/__tests__/recuperacion.cerrar.service.test.ts \
  "src/app/api/eventos-atp/recuperacion/[id]/cerrar/__tests__/route.test.ts" \
  src/modules/misiones/__tests__/mision-reportar-cierre-recuperacion.test.ts
```

**Evidencia adicional verificada en consola (02/12/2026 18:19):**
```text
# Filtro -t "BUG-H75-WEB" en 5 archivos:
 Test Files  4 passed | 1 skipped (5)
      Tests  5 passed | 51 skipped (56)
   Duration  1.44s

# Filtro Drawer ("no debe repetir fetch|debe cerrar automáticamente"):
 Test Files  1 passed (1)
      Tests  2 passed | 2 skipped (4)
   Duration  5.26s

# Filtro Servicio ("cerrarOperativoRecuperacion"):
 Test Files  1 passed (1)
      Tests  6 passed | 24 skipped (30)
   Duration  968ms

# Suite completa sgrai-web (npm test -- --run):
 Test Files  169 passed (169)
      Tests  1270 passed (1270)
   Duration  35.04s

# Suites sgrai-api HU-75:
 ✓ src/modules/eventos-atp/__tests__/recuperacion.cerrar.service.test.ts (19 tests) 72ms
 ✓ src/app/api/eventos-atp/recuperacion/[id]/cerrar/__tests__/route.test.ts (9 tests) 118ms
 ✓ src/modules/misiones/__tests__/mision-reportar-cierre-recuperacion.test.ts (4 tests) 25ms
 Test Files  3 passed (3)
      Tests  32 passed (32)
   Duration  3.40s
```

---

### 5.2 Análisis Estático (ESLint), TypeScript, Build de Producción y Mergeability

**Comandos ejecutados:**
```bash
npx eslint \
  src/hooks/usePuedeCerrarRecuperacion.ts \
  src/hooks/useRecuperacionSocket.ts \
  src/hooks/usePatrullas.ts \
  src/services/recuperacionService.ts \
  src/lib/validations/recuperacion.ts \
  src/types/recuperacion.ts \
  src/components/mando/recuperacion/ModalCerrarOperativoRecuperacion.tsx \
  src/components/mando/recuperacion/OperativoRecuperacionDrawer.tsx \
  src/components/mando/recuperacion/OperativosRecuperacionView.tsx \
  src/components/mando/KanbanBoard.tsx \
  src/components/mando/ModalCrearEventoRecuperacion.tsx

npm run lint
npx tsc --noEmit --project tsconfig.json
npm run build
git merge-tree --write-tree HEAD origin/develop >/dev/null && echo "MERGE_TREE_OK"
grep -rn "next/font/google" src || echo "OK: sin Google Fonts"
```

**Evidencia real obtenida (02/12/2026 18:19):**
```text
ESLint (11 archivos HU-75): Exit code 0 (0 errores, 0 advertencias)
npm run lint (repositorio completo): Exit code 0 (0 errores, 3 advertencias preexistentes en src/hooks/__tests__/useIncidentesKanban.test.ts)
TypeScript (npx tsc --noEmit): Exit code 0 (0 errores)
Build de producción (npm run build): Exit code 0 — Compiled successfully in 4.3s, Finished TypeScript in 17.1s, Generating static pages using 15 workers (51/51) in 3.8s
Simulación de merge con origin/develop: MERGE_TREE_OK (0 conflictos)
Fuentes locales (next/font/google): OK: sin Google Fonts
Escaneo de pictogramas Unicode (emojis) en archivos fuente de HU-75: 0 coincidencias
```

---

### 5.3 Referencia de Contrato HTTP/JSON (`POST /api/eventos-atp/recuperacion/{id}/cerrar`)

> Los comandos y respuestas siguientes documentan el contrato HTTP/JSON implementado en `sgrai-api` (`POST /api/eventos-atp/recuperacion/[id]/cerrar`) y consumido por `cerrarOperativoRecuperacion()` en `src/services/recuperacionService.ts`, verificado mediante `32/32` pruebas de contrato y servicio en `sgrai-api` y la regeneración de tipos en `src/types/api-generated.d.ts` (en el entorno local de QA no se ejecutó una base de datos poblada para pruebas HTTP directas contra el puerto del backend).

#### Escenario A: Conclusión Formal Exitosa con Reintegro Parcial de Insumos y Liberación de Patrulla (`200 OK`)

```bash
curl -i -X POST "http://localhost:4001/api/eventos-atp/recuperacion/70000000-0000-4000-8000-000000000001/cerrar" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN_JWT_ENCARGADO>" \
  -d '{
    "resumenCierre": "Se entregaron 7 frazadas térmicas a familias damnificadas en sector Collico; 3 remanentes reintegrados a bodega central.",
    "consumos": [
      {
        "recursoId": "80000000-0000-4000-8000-000000000001",
        "cantidadConsumida": 7
      }
    ]
  }'
```

**Respuesta HTTP/JSON (`200 OK`):**
```json
{
  "message": "Operativo de recuperación concluido exitosamente.",
  "data": {
    "evento": {
      "id": "70000000-0000-4000-8000-000000000001",
      "codigo": "REC-2026-0001",
      "nombre": "Entrega de kits de emergencia en Collico",
      "descripcion": "Operativo activo en terreno",
      "sector": "Collico",
      "direccionTexto": "Balmaceda 1245",
      "prioridad": "ALTA",
      "estado": "COMPLETADA",
      "familiasAfectadas": 5,
      "mision": {
        "id": "60000000-0000-4000-8000-000000000001",
        "codigo": "MIS-2026-0001",
        "titulo": "Entrega de kits de emergencia en Collico",
        "estado": "COMPLETADA",
        "tipoMision": "RECUPERACION"
      },
      "patrulla": {
        "id": "50000000-0000-4000-8000-000000000001",
        "nombre": "Patrulla Alfa",
        "estado": "DISPONIBLE"
      },
      "recursos": [
        {
          "recursoId": "80000000-0000-4000-8000-000000000001",
          "nombre": "Frazadas Térmicas",
          "esIndividual": false,
          "cantidadAsignada": 10,
          "cantidadConsumida": 7,
          "cantidadDevuelta": 3,
          "devueltoEn": "2026-12-02T21:00:00.000Z"
        }
      ],
      "reportePatrulla": null,
      "fechaCierre": "2026-12-02T21:00:00.000Z",
      "observacionesCierre": "Se entregaron 7 frazadas térmicas a familias damnificadas en sector Collico; 3 remanentes reintegrados a bodega central.",
      "cerradoPorId": "00000000-0000-4000-8000-000000000003"
    },
    "recursosReintegrados": [
      {
        "recursoId": "80000000-0000-4000-8000-000000000001",
        "nombre": "Frazadas Térmicas",
        "esIndividual": false,
        "cantidadAsignada": 10,
        "cantidadConsumida": 7,
        "cantidadDevuelta": 3,
        "cantidadInventario": 23,
        "cantidadEnUso": 0,
        "estadoRecurso": "DISPONIBLE"
      }
    ],
    "mision": {
      "id": "60000000-0000-4000-8000-000000000001",
      "codigo": "MIS-2026-0001",
      "estado": "COMPLETADA"
    },
    "patrullaLiberada": {
      "id": "50000000-0000-4000-8000-000000000001",
      "nombre": "Patrulla Alfa",
      "estado": "DISPONIBLE"
    }
  }
}
```

#### Escenario B: Validación Defensiva en Backend ante Consumo > 0 sobre Activo Individual (`400 Bad Request`)

```bash
curl -i -X POST "http://localhost:4001/api/eventos-atp/recuperacion/70000000-0000-4000-8000-000000000002/cerrar" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN_JWT_ENCARGADO>" \
  -d '{
    "resumenCierre": "Sector rehabilitado tras evacuación de aguas lluvia con motobomba institucional.",
    "consumos": [
      {
        "recursoId": "80000000-0000-4000-8000-000000000009",
        "cantidadConsumida": 1
      }
    ]
  }'
```

**Respuesta HTTP/JSON (`400 Bad Request` — desde UI queda prevenido por `BUG-H75-WEB-02` al fijar `0`):**
```json
{
  "message": "El activo individual \"Motobomba 3 pulgadas\" no es consumible y debe reintegrarse completo (cantidadConsumida debe ser 0)."
}
```

#### Escenario C: Rechazo por Operativo Fuera de Estado `EN_EJECUCION` (`409 Conflict` — manejo `BUG-H75-WEB-03`)

```bash
curl -i -X POST "http://localhost:4001/api/eventos-atp/recuperacion/70000000-0000-4000-8000-000000000001/cerrar" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN_JWT_ENCARGADO>" \
  -d '{
    "resumenCierre": "Segundo intento concurrente de concluir el mismo operativo ya finalizado.",
    "consumos": []
  }'
```

**Respuesta HTTP/JSON (`409 Conflict`):**
```json
{
  "message": "Solo es posible declarar concluido un operativo en estado EN_EJECUCION (estado actual: COMPLETADA)."
}
```

#### Escenario D: Rechazo por Falta de Permiso RBAC `recuperacion:cerrar` (`403 Forbidden`)

```bash
curl -i -X POST "http://localhost:4001/api/eventos-atp/recuperacion/70000000-0000-4000-8000-000000000001/cerrar" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN_JWT_SUPERVISOR>" \
  -d '{
    "resumenCierre": "Intento de cierre desde perfil Supervisor sin permiso de escritura.",
    "consumos": []
  }'
```

**Respuesta HTTP/JSON (`403 Forbidden`):**
```json
{
  "message": "No cuenta con el permiso requerido: recuperacion:cerrar"
}
```

#### Escenario E: Rechazo por Sesión Ausente o Token Inválido (`401 Unauthorized`)

```bash
curl -i -X POST "http://localhost:4001/api/eventos-atp/recuperacion/70000000-0000-4000-8000-000000000001/cerrar" \
  -H "Content-Type: application/json" \
  -d '{
    "resumenCierre": "Intento de cierre sin cabecera de autenticación.",
    "consumos": []
  }'
```

**Respuesta HTTP/JSON (`401 Unauthorized`):**
```json
{
  "message": "Se requiere cabecera de autenticación Authorization: Bearer <token>."
}
```

---

## 6. Matriz de Trazabilidad de Criterios de Aceptación (CA)

| Criterio de Aceptación (CA) | Casos Asociados | Estado QA | Observaciones Técnicas |
|---|---|:---:|---|
| **CA-1:** En el detalle del operativo en estado `EN_EJECUCION`, debe estar disponible la acción 'Declarar Concluido'. | `CP-H75-WEB-01`, `CP-H75-WEB-02`, `CP-H75-WEB-03`, `CP-H75-WEB-07`, `CP-H75-WEB-13`, `BUG-H75-WEB-01` | 🟢 **CUMPLIDO** | El botón `"Declarar Concluido"` (o `"Confirmar Cierre"` cuando existe `reportePatrulla`) se renderiza exclusivamente para operativos en estado `EN_EJECUCION` y bajo política *Fail-Closed* verificando `AuthContext` y `SimulatedSessionContext` con el permiso `recuperacion:cerrar`. |
| **CA-2:** Se debe solicitar confirmación explícita mediante un modal requiriendo un resumen de cierre. | `CP-H75-WEB-04`, `CP-H75-WEB-05`, `CP-H75-WEB-08`, `CP-H75-WEB-14`, `BUG-H75-WEB-03`, `BUG-H75-WEB-05` | 🟢 **CUMPLIDO** | `ModalCerrarOperativoRecuperacion` exige un resumen formal (`10..2000` caracteres), balance reactivo de consumos y devoluciones, bloqueo inmediato de reintentos ante `409`/`404`, autocierre si el estado cambia por WebSocket y mapeo de errores `consumos.<idx>.*` por fila sin peticiones redundantes. |
| **CA-3:** La API debe actualizar atómicamente: (1) `recuperacion.estado = 'COMPLETADA'`, (2) Reintegrar recursos no serializados no utilizados al inventario, y (3) Transicionar patrullas asignadas a `DISPONIBLE`. | `CP-H75-WEB-06`, `CP-H75-WEB-09`, `BUG-H75-WEB-02`, `BUG-H75-WEB-04` | 🟢 **CUMPLIDO** | Verificado en `sgrai-api` (`32/32` tests) y `sgrai-web`: activos individuales bloquean consumo en `0` con reintegro íntegro, insumos consumibles devuelven el remanente a inventario, `api-generated.d.ts` refleja el contrato completo y `usePatrullas` valida el estado real de la patrulla antes de liberarla. |
| **CA-4:** El sistema debe emitir la notificación WebSocket `recuperacion:actualizada` a las salas `encargado` y `mapa`. | `CP-H75-WEB-10`, `CP-H75-WEB-11`, `BUG-H75-WEB-04`, `BUG-H75-WEB-05` | 🟢 **CUMPLIDO** | `useRecuperacionSocket` se suscribe a `sala:encargados`, `encargado` y `mapa`, `KanbanBoard` deduplica notificaciones Toast y retira operativos finalizados del mapa, `usePatrullas` sincroniza misiones concurrentes y `OperativoRecuperacionDrawer` evita fugas y re-fetches duplicados. |
