# Informe y Matriz de Casos de Prueba (QA): HU-75 — Declarar Conclusión Formal de Operativo de Recuperación

> **Documento Oficial de Aseguramiento de Calidad (QA) — Frontend Web**  
> **Proyecto:** Sistema de Gestión de Recursos para Atención de Incidentes (SGRAI) — Dirección de Gestión de Riesgos de Desastres, Municipalidad de Valdivia.  
> **Módulo:** Centro de Mando / Eventos ATP — Operativos de Recuperación Post-Desastre (`sgrai-web` - `/centro-incidentes?vista=recuperacion`).  
> **Historia de Usuario:** HU-75 — *"Como Encargado Quiero decretar la conclusión formal de un operativo de recuperación una vez entregadas las ayudas o rehabilitado el sector Para cerrar el evento en el sistema, liberar los recursos y devolver al inventario los insumos remanentes no consumidos."*  
> **Desarrollador Asignado:** zetastormy  
> **Servicio Web Auditado:** `sgrai-web` (Next.js 16 App Router + React 19 + TypeScript + Vitest v3.2.7 + Testing Library + CSS Modules + Socket.io Client).  
> **Rama Git Evaluada:** `feature/H75-cerrar-operativo-recuperacion`  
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
>  
> **Fecha de Auditoría Inicial QA:** 30 de Noviembre de 2026 13:20.  
> **Fecha de Re-Test y Certificación Final:** (Pendiente).  
> **Estado de Certificación:** 🔴 **RECHAZADO EN AUDITORÍA INICIAL (CHANGES REQUESTED — 5 DEFECTOS ABIERTOS / 15 CASOS APROBADOS)**.

---

## 1. Resumen Ejecutivo de Pruebas de Frontend

| Métrica | Resultado | Observaciones |
|---|:---:|---|
| **Total de Casos Evaluados en Matriz** | **20** | 5 Defectos Reales Detectados (`BUG-H75-WEB-01` a `BUG-H75-WEB-05`) + 15 Casos Funcionales/Técnicos |
| **Casos Aprobados (Passed)** | **15** | 15 escenarios funcionales, unitarios, de integración y visuales verificados conformes |
| **Defectos Abiertos / Fallidos (Bugs)** | **5** | 1 Crítico (`BUG-H75-WEB-01`), 3 Altos (`BUG-H75-WEB-02` a `BUG-H75-WEB-04`), 1 Medio (`BUG-H75-WEB-05`) |
| **Casos Bloqueados (Blocked)** | **0** | Sin bloqueos de infraestructura local |
| **Tasa de Aprobación Global (% Pass)** | **75.0%** | Requiere subsanación de los 5 defectos abiertos y ejecución de ciclo de Re-Test antes de integrar en `develop` |
| **Análisis Estático de Código (`npx eslint ...`)** | 🟢 **0 errores** | 0 errores y 0 advertencias de ESLint en los 10 archivos fuente modificados de HU-75 |
| **Chequeo de Tipos Estáticos (`npx tsc --noEmit`)** | 🟢 **0 errores en `src/`** | Compilación limpia sobre `src/` (solo 3 errores residuales en caché `.next/types` ajena a esta rama) |
| **Suite Automatizada del Módulo (Vitest)** | 🟡 **56/56 tests pass** | `recuperacionService.test.ts` (19), `ModalCerrarOperativoRecuperacion.test.tsx` (5), `OperativosRecuperacionView.test.tsx` (5, con warning `act(...)`), `useRecuperacionSocket.test.ts` (5), `usePatrullas.test.ts` (8), `ModalCrearEventoRecuperacion.test.tsx` (8), `ModalEditarOperativoRecuperacion.test.tsx` (6) |
| **Cumplimiento Guía Visual Municipal (`GEMINI.md`)** | 🟢 **100%** | Uso de `Heading`, `Button`, `InlineNotice`, tokens institucionales, `border-radius: 0px`, iconografía `lucide-react` y 0 emojis |

---

## 2. Registro Técnico de Defectos Detectados

Durante la auditoría forense de código y verificación contra el contrato real de `sgrai-api` efectuada el 30/11/2026 se identificaron **5 defectos reales** (**1 Crítico**, **3 Altos** y **1 Medio**) que impiden certificar la rama para integración en `develop`:

| ID Defecto | Título y Descripción Técnica del Defecto | Severidad | Archivo(s) Afectado(s) | Fecha Hallazgo | Estado | Fecha Re-Test | Solución / Commit | Dictamen QA |
|---|---|:---:|---|:---:|:---:|:---:|---|---|
| `BUG-H75-WEB-01` | **Política RBAC *Fail-Open* en `usePuedeCerrarRecuperacion` y omisión de consulta directa a `AuthContext`:** En `src/hooks/usePuedeCerrarRecuperacion.ts` (líneas 10–14), cuando `SimulatedSessionContext` es `null` (fuera del provider o antes de hidratar), el hook retorna `true` por defecto (`if (!context) return true;`), exponiendo la acción destructiva/irreversible de conclusión formal de operativos sin verificar identidad ni el permiso `recuperacion:cerrar`. Además, no consulta `AuthContext` como fuente primaria de sesión JWT autenticada. | Crítica | `src/hooks/usePuedeCerrarRecuperacion.ts` | 30/11/2026 13:20 | `ABIERTO` | (Pendiente) | Pendiente (Rechazado en Code Review) | 🔴 **BLOQUEANTE:** Aplicar política *Fail-Closed* (`return false;` por defecto) consultando `AuthContext` primero y `SimulatedSessionContext` como respaldo. |
| `BUG-H75-WEB-02` | **Incompatibilidad bloqueante con activos individuales (`esIndividual: true`) en `ModalCerrarOperativoRecuperacion` y desincronización parcial de `api-generated.d.ts`:** En `ModalCerrarOperativoRecuperacion.tsx` (líneas 32–46 y 119–133), `construirConsumosIniciales()` inicializa todos los recursos con `cantidadConsumida = rec.cantidadAsignada` y los envía en `payload.consumos`. En `sgrai-api` (`calcularReintegroInventario`), todo activo individual (`esIndividual: true`, ej. motobomba, generador) es no consumible y exige `cantidadConsumida === 0`; enviar `1` provoca un rechazo garantizado `HTTP 400 Bad Request` (`ConsumoInvalidoError`). Adicionalmente, `src/types/api-generated.d.ts` (líneas 5576–5596) omite `reportePatrulla` en la respuesta `200` de `POST /api/eventos-atp/recuperacion/{id}/cerrar` respecto al esquema real OpenAPI de `sgrai-api`. | Alta | `src/components/mando/recuperacion/ModalCerrarOperativoRecuperacion.tsx`, `src/types/api-generated.d.ts` | 30/11/2026 13:20 | `ABIERTO` | (Pendiente) | Pendiente (Rechazado en Code Review) | 🔴 **BLOQUEANTE:** Diferenciar activos individuales (`esIndividual: true`) fijando su consumo en `0` en modo solo lectura con reintegro íntegro y regenerar `api-generated.d.ts` desde `/openapi.json`. |
| `BUG-H75-WEB-03` | **Ausencia de bloqueo reactivo del botón confirmar ante `409 Conflict` / `404 Not Found` concurrentes y retención de estado de modal en `OperativoRecuperacionDrawer`:** En `ModalCerrarOperativoRecuperacion.tsx` (líneas 186–200 y 225–236), el botón `"Confirmar y Declarar Concluido"` solo evalúa `disabled={isSubmitting}`, permitiendo reenvíos reiterados tras recibir `409 Conflict` (operativo cerrado concurrentemente) o `404 Not Found` sin refrescar el estado del Drawer. Además, `OperativoRecuperacionDrawer.tsx` (líneas 53–54) no cierra ni reinicia `modalCerrarAbierto` cuando cambia `operativoId` o el operativo deja el estado `EN_EJECUCION` vía WebSocket. | Alta | `src/components/mando/recuperacion/ModalCerrarOperativoRecuperacion.tsx`, `src/components/mando/recuperacion/OperativoRecuperacionDrawer.tsx` | 30/11/2026 13:20 | `ABIERTO` | (Pendiente) | Pendiente (Rechazado en Code Review) | 🔴 **BLOQUEANTE:** Agregar banderas `esConflictoEstado` y `esNotFound` para deshabilitar confirmación, refrescar el Drawer tras `409` y cerrar el modal si cambia `operativoId` o `estado !== 'EN_EJECUCION'`. |
| `BUG-H75-WEB-04` | **Liberación incondicional de patrulla a `DISPONIBLE` en `usePatrullas` al recibir `recuperacion:actualizada` (`CERRADA`), violando la integridad operativa ICS:** En `src/hooks/usePatrullas.ts` (líneas 298–310), ante `evento.accion === 'CERRADA' \|\| evento.estado === 'COMPLETADA'`, el hook fuerza `estado: 'DISPONIBLE'` y `misionActiva: null` ignorando `evento.patrulla?.estado`. Sin embargo, `sgrai-api` mantiene ocupada la patrulla cuando posee otras misiones activas (`contarOtrasMisionesActivasPatrulla > 0`), generando una desincronización ICS que muestra como disponible una unidad desplegada en terreno. | Alta | `src/hooks/usePatrullas.ts` | 30/11/2026 13:20 | `ABIERTO` | (Pendiente) | Pendiente (Rechazado en Code Review) | 🔴 **BLOQUEANTE:** Validar `evento.patrulla?.estado === 'DISPONIBLE'` antes de liberar optimísticamente; en caso contrario, respetar el estado recibido o invocar `consultarRef.current(filtrosRef.current)`. |
| `BUG-H75-WEB-05` | **Tormenta de peticiones `GET /api/eventos-atp/recuperacion/{id}` por dependencia inestable `onCerrar`, pérdida visual de errores `400` en `consumos.*` y descarte de `errorData.message` en `403`:** `OperativosRecuperacionView.tsx` (línea 189) pasa `onCerrar` inline y `OperativoRecuperacionDrawer.tsx` (línea 111) la incluye en las dependencias del `useEffect` de fetch, provocando múltiples recargas HTTP redundantes en cada re-render y warnings `act(...)` en tests. Además, `ModalCerrarOperativoRecuperacion.tsx` (líneas 188–190 y 329) no mapea claves Zod `consumos.<idx>.*` hacia `consumo_${recursoId}`, y `recuperacionService.ts` (líneas 439–455 y 506–514) descarta `errorData.message` en `403` y no valida `id.trim()` vacío. | Media | `src/components/mando/recuperacion/OperativosRecuperacionView.tsx`, `src/components/mando/recuperacion/OperativoRecuperacionDrawer.tsx`, `src/components/mando/recuperacion/ModalCerrarOperativoRecuperacion.tsx`, `src/services/recuperacionService.ts` | 30/11/2026 13:20 | `ABIERTO` | (Pendiente) | Pendiente (Rechazado en Code Review) | 🟠 **CORRECTIVO:** Estabilizar `onCerrar`/`toast` mediante `useCallback`/`useRef`, mapear errores `consumos.*` a su fila correspondiente, preservar `errorData.message` en `403` y validar `id.trim()`. |

---

## 3. Matriz Consolidada de Casos de Prueba (13 Columnas)

| ID Caso | Título del Caso de Prueba | Tipo de Prueba | Nivel | Prioridad | Precondición | Datos de Prueba (Payload / Headers / Query) | Resultado Esperado | Resultado Obtenido | Estado | Fecha / Hora Ejecución | Fecha / Hora Re-Test | Solución / Commit |
|---|---|---|---|---|---|---|---|---|:---:|:---:|:---:|---|
| `BUG-H75-WEB-01` | Control RBAC Fail-Closed en `usePuedeCerrarRecuperacion` sin contexto hidratado y consulta directa a `AuthContext` | Seguridad / RBAC | Hook / Permisos | Crítica | Componente renderizado fuera de `<SimulatedSessionProvider>` o con sesión no autenticada (`context === null`) | `SimulatedSessionContext = null`, `AuthContext = null` | `usePuedeCerrarRecuperacion()` debe retornar `false` (Fail-Closed) y ocultar el botón "Declarar Concluido" | `usePuedeCerrarRecuperacion()` retorna `true` (`if (!context) return true;`) exponiendo la acción sin validar sesión ni permiso `recuperacion:cerrar` | **ABIERTO** | 30/11/2026 13:20 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H75-WEB-02` | Manejo de activos individuales no consumibles (`esIndividual: true`) en modal de cierre y sincronización de `api-generated.d.ts` | Integración / Contrato API | UI / Modal y Types | Alta | Operativo en estado `EN_EJECUCION` con un activo individual asignado (`esIndividual: true`, `cantidadAsignada: 1`) | Recurso `{ recursoId: '80000000-...-0009', nombre: 'Motobomba 3"', cantidadAsignada: 1, esIndividual: true }` enviado a `POST /api/eventos-atp/recuperacion/{id}/cerrar` | Modal fija `cantidadConsumida = 0` en modo solo lectura para activos individuales y `api-generated.d.ts` refleja el esquema completo de `EventoRecuperacionResponseSchema` incluyendo `reportePatrulla` | Modal inicializa `cantidadConsumida = 1` y lo envía en `consumos`, provocando rechazo `HTTP 400 ConsumoInvalidoError` en `sgrai-api`; `api-generated.d.ts` omite `reportePatrulla` en la respuesta `200` de cierre | **ABIERTO** | 30/11/2026 13:20 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H75-WEB-03` | Bloqueo reactivo del botón confirmar ante `409 Conflict` / `404 Not Found` concurrentes y cierre de modal ante cambio de estado/operativo | Concurrencia / Estado | UI / Modal y Drawer | Alta | Modal abierto sobre operativo `EN_EJECUCION` que fue cerrado concurrentemente (`409`) o eliminado (`404`), o recepción de evento Socket con `estado: 'COMPLETADA'` | Respuesta HTTP `409 Conflict` o `404 Not Found` en `POST /api/eventos-atp/recuperacion/{id}/cerrar`; evento Socket `recuperacion:actualizada` con `estado: 'COMPLETADA'` | El botón "Confirmar y Declarar Concluido" queda deshabilitado tras `409`/`404`, el Drawer recarga el estado vigente y el modal se cierra si cambia `operativoId` o el estado deja de ser `EN_EJECUCION` | El botón confirmar permanece habilitado tras `409`/`404` (`disabled={isSubmitting}`), no refresca el Drawer y `modalCerrarAbierto` no se reinicia ante cambio de `operativoId` o transición por WebSocket | **ABIERTO** | 30/11/2026 13:20 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H75-WEB-04` | Preservación del estado operativo real de la patrulla en `usePatrullas` cuando conserva otras misiones activas al cerrar recuperación | Integridad ICS / Tiempo Real | Hook / Socket.io | Alta | Patrulla asignada al operativo concluido y simultáneamente a otra misión activa (`otrasMisiones > 0`) | Evento Socket `recuperacion:actualizada` con `{ accion: 'CERRADA', estado: 'COMPLETADA', patrulla: { id: 'p-1', nombre: 'Patrulla Alfa', estado: 'EN_VERIFICACION' } }` | La patrulla conserva su estado real `EN_VERIFICACION` (o recarga desde API) y no se marca `DISPONIBLE` mientras `evento.patrulla.estado !== 'DISPONIBLE'` | `usePatrullas.ts` ignora `evento.patrulla.estado` y sobreescribe incondicionalmente `{ estado: 'DISPONIBLE', misionActiva: null }` | **ABIERTO** | 30/11/2026 13:20 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `BUG-H75-WEB-05` | Deduplicación de fetch `GET /api/eventos-atp/recuperacion/{id}` en Drawer, mapeo visual de `400` en `consumos.*` y preservación de mensaje `403` | Rendimiento / Errores | UI / Drawer y Service | Media | Drawer abierto mientras `OperativosRecuperacionView` re-renderiza; respuesta `400` con `campo: 'consumos.0.cantidadConsumida'`; respuesta `403` con mensaje específico; `id = '   '` | Re-render padre en `OperativosRecuperacionView`; HTTP `400` `{ errors: [{ campo: 'consumos.0.cantidadConsumida', mensaje: '...' }] }`; HTTP `403` `{ message: 'No cuenta con el permiso...' }` | Sin llamadas `GET` redundantes ni warnings `act(...)`; error `400` resaltado en la fila del insumo; mensaje `403` del servidor preservado; rechazo inmediato ante `id` vacío | `onCerrar` inline dispara múltiples `GET` redundantes y warning `act(...)`; errores `consumos.*` no coinciden con `consumo_${recursoId}`; `403` descarta `errorData.message`; no valida `id.trim()` | **ABIERTO** | 30/11/2026 13:20 | (Pendiente) | Pendiente (Rechazado en Code Review) |
| `CP-H75-WEB-01` | Visualización del botón "Declarar Concluido" en `OperativoRecuperacionDrawer` para operativo en estado `EN_EJECUCION` con permiso `recuperacion:cerrar` | Funcional / RBAC | UI / Drawer | Crítica | Usuario Encargado o Administrador con permiso `recuperacion:cerrar` abre el detalle de un operativo en estado `EN_EJECUCION` | Operativo `REC-2026-0001` (`estado: 'EN_EJECUCION'`, `reportePatrulla: null`) | La barra de acciones del Drawer muestra el botón primario `"Declarar Concluido"` junto a `"Editar Planificación"` | Botón `"Declarar Concluido"` visible y habilitado en la barra de acciones del Drawer | **APROBADO** | 30/11/2026 13:20 | (No aplica) | feat(recuperacion): implementar modal y drawer de cierre formal con actualizacion en tiempo real (HU-75) |
| `CP-H75-WEB-02` | Ocultamiento del botón "Declarar Concluido" en estados `PLANIFICADA`, `COMPLETADA` y `CANCELADA` | Regla de Negocio | UI / Drawer | Crítica | Usuario con permiso `recuperacion:cerrar` abre detalle de operativo en estado distinto a `EN_EJECUCION` | Operativo `REC-2026-0001` con `estado: 'COMPLETADA'`, `'PLANIFICADA'` o `'CANCELADA'` | El botón `"Declarar Concluido"` no se renderiza en el DOM; en `COMPLETADA` se despliega la tarjeta de conclusión formal y la tabla de balance | Botón oculto fuera de `EN_EJECUCION`; para `COMPLETADA` se muestran fecha de cierre, `observacionesCierre` y columnas `Consumido / Devuelto a bodega / Reintegro` | **APROBADO** | 30/11/2026 13:20 | (No aplica) | feat(recuperacion): implementar modal y drawer de cierre formal con actualizacion en tiempo real (HU-75) |
| `CP-H75-WEB-03` | Ocultamiento del botón "Declarar Concluido" para perfiles autenticados sin permiso `recuperacion:cerrar` (ej. Supervisor) | Seguridad / RBAC | UI / Drawer | Crítica | Usuario autenticado en contexto de sesión sin permiso `recuperacion:cerrar` y `esAdmin: false` | `usePuedeCerrarRecuperacion() === false` sobre operativo `EN_EJECUCION` | El botón `"Declarar Concluido"` no se renderiza en el panel lateral de detalle | Botón completamente ausente del DOM cuando el usuario carece de `recuperacion:cerrar` | **APROBADO** | 30/11/2026 13:20 | (No aplica) | feat(recuperacion): agregar permiso recuperacion:cerrar, validacion y servicio de cierre (HU-75) |
| `CP-H75-WEB-04` | Cálculo dinámico en tiempo real del balance `Asignado / Consumido / A devolver` en `ModalCerrarOperativoRecuperacion` | Funcional / UX | UI / Modal | Crítica | Modal abierto sobre operativo con `Frazadas Térmicas` (10 un.) y `Sacos de Arena 25kg` (5 un.) | Cambio de consumo de Frazadas de `10` a `7` | La fila muestra `3 un.` a devolver y la barra resumen actualiza `Total asignado: 15`, `Consumido: 12`, `A reintegrar a bodega: 3` | Remanente por fila y totales consolidados actualizados reactivamente sin errores | **APROBADO** | 30/11/2026 13:20 | (No aplica) | feat(recuperacion): implementar modal y drawer de cierre formal con actualizacion en tiempo real (HU-75) |
| `CP-H75-WEB-05` | Validación local con Zod impidiendo resumen menor a 10 caracteres o consumo superior a la cantidad asignada | Validación / Negocio | UI / Modal | Crítica | Modal de cierre abierto sobre operativo con 10 frazadas asignadas | `resumenCierre: 'Corto'`; luego `resumenCierre` válido + `cantidadConsumida: 12` | Se bloquea el envío sin llamar a la API mostrando errores claros en el campo `resumenCierre` y en la fila del recurso excedido | Ambas validaciones interceptan el submit, despliegan mensajes de error y `cerrarOperativoRecuperacion` no es invocado | **APROBADO** | 30/11/2026 13:20 | (No aplica) | feat(recuperacion): agregar permiso recuperacion:cerrar, validacion y servicio de cierre (HU-75) |
| `CP-H75-WEB-06` | Flujo exitoso de conclusión formal (`POST /api/eventos-atp/recuperacion/{id}/cerrar` -> `200 OK`), notificación Toast y actualización del Drawer | Integración / Flujo | UI / Modal y Service | Crítica | Operativo `EN_EJECUCION`, resumen válido (>= 10 caracteres) y consumos dentro de rango | `{ resumenCierre: 'Se entregaron 7 frazadas y 5 sacos; sector despejado.', consumos: [{ recursoId: '8000...0001', cantidadConsumida: 7 }, { recursoId: '8000...0002', cantidadConsumida: 5 }] }` | Se invoca `POST .../cerrar`, se emite Toast de éxito con total reintegrado y patrulla liberada, se ejecuta `onSuccess` y se cierra el modal | Flujo completo ejecutado exitosamente; Toast informa `3 unidades` reintegradas y liberación de `Patrulla Alfa` a `DISPONIBLE` | **APROBADO** | 30/11/2026 13:20 | (No aplica) | feat(recuperacion): implementar modal y drawer de cierre formal con actualizacion en tiempo real (HU-75) |
| `CP-H75-WEB-07` | Precarga automática del resumen y consumos desde `reportePatrulla` enviado en terreno y etiqueta `"Confirmar Cierre"` | Funcional / Terreno | UI / Modal y Drawer | Alta | Operativo `EN_EJECUCION` con `reportePatrulla` recibido desde `sgrai-pwa` | `reportePatrulla: { resumen: 'Entrega completa...', consumos: [{ recursoId: '...0001', cantidadConsumida: 6 }, { recursoId: '...0002', cantidadConsumida: 3 }] }` | Drawer muestra aviso de reporte de terreno y botón `"Confirmar Cierre"`; modal precarga el texto, las cantidades reportadas y banner verde informativo | Precarga automática de resumen, consumos y banner de confirmación verificada en Vitest | **APROBADO** | 30/11/2026 13:20 | (No aplica) | feat(recuperacion): precargar reporte de cierre desde patrulla y notificar con toasts en tiempo real |
| `CP-H75-WEB-08` | Aislamiento de eventos click dentro de modales hijos del Drawer evitando cierre accidental por burbujeo | Usabilidad / UX | UI / Drawer y Modal | Alta | `OperativoRecuperacionDrawer` abierto con `ModalCerrarOperativoRecuperacion` desplegado | Clic dentro del `textarea` de resumen formal de cierre dentro del modal | El clic dentro del modal no propaga al backdrop del Drawer; tanto el modal como el Drawer permanecen abiertos | Modales renderizados como hermanos del backdrop en un Fragment React; el clic no cierra el Drawer ni el modal | **APROBADO** | 30/11/2026 13:20 | (No aplica) | fix(recuperacion): evitar cierre por burbujeo en modales del drawer y deduplicar toasts de socket |
| `CP-H75-WEB-09` | Mapeo de respuestas HTTP (`200`, `400`, `401`, `403`, `404`, `409`) en `recuperacionService.cerrarOperativoRecuperacion` | Pruebas Unitarias | Service / DAL | Alta | Suite `src/services/__tests__/recuperacionService.test.ts` en Vitest | `npx vitest run src/services/__tests__/recuperacionService.test.ts -t "HU-75"` | 5/5 pruebas de `cerrarOperativoRecuperacion` aprueban validando ruta, payload, `fieldErrors` 400, 403, 404 y 409 `ESTADO_BLOQUEADO` | 19/19 pruebas del archivo (incluidas 5/5 de HU-75) aprobadas en 23ms | **APROBADO** | 30/11/2026 13:20 | (No aplica) | test(recuperacion): agregar pruebas unitarias y de integracion para cierre de operativos (HU-75) |
| `CP-H75-WEB-10` | Suscripción WebSocket a salas `sala:encargados`, `encargado` y `mapa` y manejo de `recuperacion:actualizada` (`accion: 'CERRADA'`) | Tiempo Real / Socket | Hook / Socket.io | Crítica | Suite `src/hooks/__tests__/useRecuperacionSocket.test.ts` en Vitest | Payload Socket `{ id: 'rec-123', codigo: 'REC-2026-0001', sector: 'Collico', estado: 'COMPLETADA', accion: 'CERRADA' }` | El hook se une a las salas operativas, procesa `recuperacion:actualizada`, actualiza `ultimoEvento` a `"Recuperación concluida..."` y limpia listeners al desmontar | 5/5 pruebas de `useRecuperacionSocket.test.ts` aprobadas verificando join, recepción `CERRADA` y cleanup | **APROBADO** | 30/11/2026 13:20 | (No aplica) | test(recuperacion): agregar pruebas unitarias y de integracion para cierre de operativos (HU-75) |
| `CP-H75-WEB-11` | Remoción en vivo del marcador de recuperación en `KanbanBoard` / `MapaOperativoMando` y deduplicación de toasts Socket | Tiempo Real / Mapa | UI / Kanban y Mapa | Alta | `KanbanBoard` suscrito a `useRecuperacionSocket` con evento activo en `eventosRecuperacion` | Emisión duplicada de `recuperacion:actualizada` con `accion: 'CERRADA'` dentro de ventana de 3000ms | El evento finalizado se remueve de `eventosRecuperacion` (retirándolo del mapa) y `debeMostrarToastRecuperacion` evita notificaciones Toast repetidas | Lógica de filtrado `esFinalizado` y deduplicación temporal con ventana de 3s verificada en `KanbanBoard.tsx` | **APROBADO** | 30/11/2026 13:20 | (No aplica) | fix(recuperacion): evitar cierre por burbujeo en modales del drawer y deduplicar toasts de socket |
| `CP-H75-WEB-12` | Carga dinámica de patrullas reales sin emojis y bloqueo de preselección de patrullas ocupadas en `ModalCrearEventoRecuperacion` | Regresión / UI | UI / Modal Creación | Media | Suite `src/components/mando/__tests__/ModalCrearEventoRecuperacion.test.tsx` en Vitest | Respuesta `patrullasService.listar` con patrullas en estados `DISPONIBLE` y `EN_RECUPERACION` | Opciones renderizadas con etiquetas textuales sin emojis, patrullas ocupadas deshabilitadas y nunca preseleccionadas | 8/8 pruebas aprobadas verificando carga real, ausencia de emojis y selección válida | **APROBADO** | 30/11/2026 13:20 | (No aplica) | test(recuperacion): cubrir carga dinamica de patrullas y eventos socket EN_RECUPERACION |
| `CP-H75-WEB-13` | Registro del permiso `recuperacion:cerrar` en `PERMISOS_SISTEMA`, `PERMISOS_DEFAULT_SISTEMA` y fallbacks de roles Encargado y Administrador | Configuración RBAC | Context / Seguridad | Alta | Inspección de `src/types/seguridad.ts`, `src/services/seguridadService.ts` y `src/context/SimulatedSessionContext.tsx` | Roles `Administrador`, `Encargado`, `Supervisor`, `Call Center` y `Asistente Social` | `recuperacion:cerrar` figura en catálogo de permisos y solo se asigna por defecto a `Administrador` y `Encargado` (excluido de `Supervisor`, `Call Center` y `Asistente Social`) | Permiso correctamente declarado e incluido únicamente en los perfiles autorizados | **APROBADO** | 30/11/2026 13:20 | (No aplica) | feat(recuperacion): agregar permiso recuperacion:cerrar, validacion y servicio de cierre (HU-75) |
| `CP-H75-WEB-14` | Bloqueo de cierre accidental del modal (Escape, backdrop, botón Cancelar) durante el envío asíncrono (`isSubmitting === true`) | Robustez / A11y | UI / Modal | Media | Solicitud `POST /api/eventos-atp/recuperacion/{id}/cerrar` en progreso | Pulsación de `Escape`, clic en backdrop o clic en botón "Cancelar" con `isSubmitting = true` | `onClose` ignora el cierre mientras `isSubmitting` es `true`, botones e inputs quedan `disabled` y el CTA muestra `"Concluyendo..."` | Guardia `if (!isSubmitting) onClose()` y estados `disabled={isSubmitting}` verificados en `ModalCerrarOperativoRecuperacion.tsx` | **APROBADO** | 30/11/2026 13:20 | (No aplica) | feat(recuperacion): implementar modal y drawer de cierre formal con actualizacion en tiempo real (HU-75) |
| `CP-H75-WEB-15` | Cumplimiento de guía visual municipal (`GEMINI.md`) y entrega de manual de usuario `docs/manuals/H75-cerrar-operativo-recuperacion.md` | Estándar / Docs | UI / Documentación | Media | Inspección de `ModalCerrarOperativoRecuperacion.module.css`, `OperativoRecuperacionDrawer.module.css` y `docs/manuals/H75-cerrar-operativo-recuperacion.md` | Verificación de tokens CSS (`--color-primary-teal`, `--color-bg-light`, `border-radius: 0px`), `lucide-react`, 0 emojis y estructura de manual H75 | Diseño plano institucional sin emojis y manual H75 presente (nota: las 3 capturas de pantalla en `docs/manuals/assets/H75-cerrar-operativo-recuperacion/` permanecen marcadas como pendientes) | Guía visual 100% conforme y manual estructurado incluido en la rama (observación menor por capturas pendientes) | **APROBADO** | 30/11/2026 13:20 | (No aplica) | docs(manuals): agregar manual de usuario para cierre de operativo de recuperacion (HU-75) |

---

## 4. Bloque TSV para Hoja de Cálculo

```tsv
ID Caso	Título del Caso de Prueba	Tipo de Prueba	Nivel	Prioridad	Precondición	Datos de Prueba (Payload / Headers / Query)	Resultado Esperado	Resultado Obtenido	Estado	Fecha / Hora Ejecución	Fecha / Hora Re-Test	Solución / Commit
BUG-H75-WEB-01	Control RBAC Fail-Closed en usePuedeCerrarRecuperacion sin contexto hidratado y consulta directa a AuthContext	Seguridad / RBAC	Hook / Permisos	Crítica	Componente renderizado fuera de SimulatedSessionProvider o con sesión no autenticada (context === null)	SimulatedSessionContext = null, AuthContext = null	usePuedeCerrarRecuperacion() debe retornar false (Fail-Closed) y ocultar el botón "Declarar Concluido"	usePuedeCerrarRecuperacion() retorna true (if (!context) return true;) exponiendo la acción sin validar sesión ni permiso recuperacion:cerrar	ABIERTO	30/11/2026 13:20	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H75-WEB-02	Manejo de activos individuales no consumibles (esIndividual: true) en modal de cierre y sincronización de api-generated.d.ts	Integración / Contrato API	UI / Modal y Types	Alta	Operativo en estado EN_EJECUCION con un activo individual asignado (esIndividual: true, cantidadAsignada: 1)	Recurso { recursoId: '80000000-...-0009', nombre: 'Motobomba 3"', cantidadAsignada: 1, esIndividual: true } enviado a POST /api/eventos-atp/recuperacion/{id}/cerrar	Modal fija cantidadConsumida = 0 en modo solo lectura para activos individuales y api-generated.d.ts refleja el esquema completo de EventoRecuperacionResponseSchema incluyendo reportePatrulla	Modal inicializa cantidadConsumida = 1 y lo envía en consumos, provocando rechazo HTTP 400 ConsumoInvalidoError en sgrai-api; api-generated.d.ts omite reportePatrulla en la respuesta 200 de cierre	ABIERTO	30/11/2026 13:20	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H75-WEB-03	Bloqueo reactivo del botón confirmar ante 409 Conflict / 404 Not Found concurrentes y cierre de modal ante cambio de estado/operativo	Concurrencia / Estado	UI / Modal y Drawer	Alta	Modal abierto sobre operativo EN_EJECUCION que fue cerrado concurrentemente (409) o eliminado (404), o recepción de evento Socket con estado: COMPLETADA	Respuesta HTTP 409 Conflict o 404 Not Found en POST /api/eventos-atp/recuperacion/{id}/cerrar; evento Socket recuperacion:actualizada con estado: COMPLETADA	El botón "Confirmar y Declarar Concluido" queda deshabilitado tras 409/404, el Drawer recarga el estado vigente y el modal se cierra si cambia operativoId o el estado deja de ser EN_EJECUCION	El botón confirmar permanece habilitado tras 409/404 (disabled={isSubmitting}), no refresca el Drawer y modalCerrarAbierto no se reinicia ante cambio de operativoId o transición por WebSocket	ABIERTO	30/11/2026 13:20	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H75-WEB-04	Preservación del estado operativo real de la patrulla en usePatrullas cuando conserva otras misiones activas al cerrar recuperación	Integridad ICS / Tiempo Real	Hook / Socket.io	Alta	Patrulla asignada al operativo concluido y simultáneamente a otra misión activa (otrasMisiones > 0)	Evento Socket recuperacion:actualizada con { accion: 'CERRADA', estado: 'COMPLETADA', patrulla: { id: 'p-1', nombre: 'Patrulla Alfa', estado: 'EN_VERIFICACION' } }	La patrulla conserva su estado real EN_VERIFICACION (o recarga desde API) y no se marca DISPONIBLE mientras evento.patrulla.estado !== 'DISPONIBLE'	usePatrullas.ts ignora evento.patrulla.estado y sobreescribe incondicionalmente { estado: 'DISPONIBLE', misionActiva: null }	ABIERTO	30/11/2026 13:20	(Pendiente)	Pendiente (Rechazado en Code Review)
BUG-H75-WEB-05	Deduplicación de fetch GET /api/eventos-atp/recuperacion/{id} en Drawer, mapeo visual de 400 en consumos.* y preservación de mensaje 403	Rendimiento / Errores	UI / Drawer y Service	Media	Drawer abierto mientras OperativosRecuperacionView re-renderiza; respuesta 400 con campo consumos.0.cantidadConsumida; respuesta 403 con mensaje específico; id vacío	Re-render padre en OperativosRecuperacionView; HTTP 400 { errors: [{ campo: 'consumos.0.cantidadConsumida', mensaje: '...' }] }; HTTP 403 { message: 'No cuenta con el permiso...' }	Sin llamadas GET redundantes ni warnings act(...); error 400 resaltado en la fila del insumo; mensaje 403 del servidor preservado; rechazo inmediato ante id vacío	onCerrar inline dispara múltiples GET redundantes y warning act(...); errores consumos.* no coinciden con consumo_${recursoId}; 403 descarta errorData.message; no valida id.trim()	ABIERTO	30/11/2026 13:20	(Pendiente)	Pendiente (Rechazado en Code Review)
CP-H75-WEB-01	Visualización del botón "Declarar Concluido" en OperativoRecuperacionDrawer para operativo en estado EN_EJECUCION con permiso recuperacion:cerrar	Funcional / RBAC	UI / Drawer	Crítica	Usuario Encargado o Administrador con permiso recuperacion:cerrar abre el detalle de un operativo en estado EN_EJECUCION	Operativo REC-2026-0001 (estado: EN_EJECUCION, reportePatrulla: null)	La barra de acciones del Drawer muestra el botón primario "Declarar Concluido" junto a "Editar Planificación"	Botón "Declarar Concluido" visible y habilitado en la barra de acciones del Drawer	APROBADO	30/11/2026 13:20	(No aplica)	feat(recuperacion): implementar modal y drawer de cierre formal con actualizacion en tiempo real (HU-75)
CP-H75-WEB-02	Ocultamiento del botón "Declarar Concluido" en estados PLANIFICADA, COMPLETADA y CANCELADA	Regla de Negocio	UI / Drawer	Crítica	Usuario con permiso recuperacion:cerrar abre detalle de operativo en estado distinto a EN_EJECUCION	Operativo REC-2026-0001 con estado COMPLETADA, PLANIFICADA o CANCELADA	El botón "Declarar Concluido" no se renderiza en el DOM; en COMPLETADA se despliega la tarjeta de conclusión formal y la tabla de balance	Botón oculto fuera de EN_EJECUCION; para COMPLETADA se muestran fecha de cierre, observacionesCierre y columnas Consumido / Devuelto a bodega / Reintegro	APROBADO	30/11/2026 13:20	(No aplica)	feat(recuperacion): implementar modal y drawer de cierre formal con actualizacion en tiempo real (HU-75)
CP-H75-WEB-03	Ocultamiento del botón "Declarar Concluido" para perfiles autenticados sin permiso recuperacion:cerrar (ej. Supervisor)	Seguridad / RBAC	UI / Drawer	Crítica	Usuario autenticado en contexto de sesión sin permiso recuperacion:cerrar y esAdmin: false	usePuedeCerrarRecuperacion() === false sobre operativo EN_EJECUCION	El botón "Declarar Concluido" no se renderiza en el panel lateral de detalle	Botón completamente ausente del DOM cuando el usuario carece de recuperacion:cerrar	APROBADO	30/11/2026 13:20	(No aplica)	feat(recuperacion): agregar permiso recuperacion:cerrar, validacion y servicio de cierre (HU-75)
CP-H75-WEB-04	Cálculo dinámico en tiempo real del balance Asignado / Consumido / A devolver en ModalCerrarOperativoRecuperacion	Funcional / UX	UI / Modal	Crítica	Modal abierto sobre operativo con Frazadas Térmicas (10 un.) y Sacos de Arena 25kg (5 un.)	Cambio de consumo de Frazadas de 10 a 7	La fila muestra 3 un. a devolver y la barra resumen actualiza Total asignado: 15, Consumido: 12, A reintegrar a bodega: 3	Remanente por fila y totales consolidados actualizados reactivamente sin errores	APROBADO	30/11/2026 13:20	(No aplica)	feat(recuperacion): implementar modal y drawer de cierre formal con actualizacion en tiempo real (HU-75)
CP-H75-WEB-05	Validación local con Zod impidiendo resumen menor a 10 caracteres o consumo superior a la cantidad asignada	Validación / Negocio	UI / Modal	Crítica	Modal de cierre abierto sobre operativo con 10 frazadas asignadas	resumenCierre: 'Corto'; luego resumenCierre válido + cantidadConsumida: 12	Se bloquea el envío sin llamar a la API mostrando errores claros en el campo resumenCierre y en la fila del recurso excedido	Ambas validaciones interceptan el submit, despliegan mensajes de error y cerrarOperativoRecuperacion no es invocado	APROBADO	30/11/2026 13:20	(No aplica)	feat(recuperacion): agregar permiso recuperacion:cerrar, validacion y servicio de cierre (HU-75)
CP-H75-WEB-06	Flujo exitoso de conclusión formal (POST /api/eventos-atp/recuperacion/{id}/cerrar -> 200 OK), notificación Toast y actualización del Drawer	Integración / Flujo	UI / Modal y Service	Crítica	Operativo EN_EJECUCION, resumen válido (>= 10 caracteres) y consumos dentro de rango	{ resumenCierre: 'Se entregaron 7 frazadas y 5 sacos; sector despejado.', consumos: [{ recursoId: '8000...0001', cantidadConsumida: 7 }, { recursoId: '8000...0002', cantidadConsumida: 5 }] }	Se invoca POST .../cerrar, se emite Toast de éxito con total reintegrado y patrulla liberada, se ejecuta onSuccess y se cierra el modal	Flujo completo ejecutado exitosamente; Toast informa 3 unidades reintegradas y liberación de Patrulla Alfa a DISPONIBLE	APROBADO	30/11/2026 13:20	(No aplica)	feat(recuperacion): implementar modal y drawer de cierre formal con actualizacion en tiempo real (HU-75)
CP-H75-WEB-07	Precarga automática del resumen y consumos desde reportePatrulla enviado en terreno y etiqueta "Confirmar Cierre"	Funcional / Terreno	UI / Modal y Drawer	Alta	Operativo EN_EJECUCION con reportePatrulla recibido desde sgrai-pwa	reportePatrulla: { resumen: 'Entrega completa...', consumos: [{ recursoId: '...0001', cantidadConsumida: 6 }, { recursoId: '...0002', cantidadConsumida: 3 }] }	Drawer muestra aviso de reporte de terreno y botón "Confirmar Cierre"; modal precarga el texto, las cantidades reportadas y banner verde informativo	Precarga automática de resumen, consumos y banner de confirmación verificada en Vitest	APROBADO	30/11/2026 13:20	(No aplica)	feat(recuperacion): precargar reporte de cierre desde patrulla y notificar con toasts en tiempo real
CP-H75-WEB-08	Aislamiento de eventos click dentro de modales hijos del Drawer evitando cierre accidental por burbujeo	Usabilidad / UX	UI / Drawer y Modal	Alta	OperativoRecuperacionDrawer abierto con ModalCerrarOperativoRecuperacion desplegado	Clic dentro del textarea de resumen formal de cierre dentro del modal	El clic dentro del modal no propaga al backdrop del Drawer; tanto el modal como el Drawer permanecen abiertos	Modales renderizados como hermanos del backdrop en un Fragment React; el clic no cierra el Drawer ni el modal	APROBADO	30/11/2026 13:20	(No aplica)	fix(recuperacion): evitar cierre por burbujeo en modales del drawer y deduplicar toasts de socket
CP-H75-WEB-09	Mapeo de respuestas HTTP (200, 400, 401, 403, 404, 409) en recuperacionService.cerrarOperativoRecuperacion	Pruebas Unitarias	Service / DAL	Alta	Suite src/services/__tests__/recuperacionService.test.ts en Vitest	npx vitest run src/services/__tests__/recuperacionService.test.ts -t "HU-75"	5/5 pruebas de cerrarOperativoRecuperacion aprueban validando ruta, payload, fieldErrors 400, 403, 404 y 409 ESTADO_BLOQUEADO	19/19 pruebas del archivo (incluidas 5/5 de HU-75) aprobadas en 23ms	APROBADO	30/11/2026 13:20	(No aplica)	test(recuperacion): agregar pruebas unitarias y de integracion para cierre de operativos (HU-75)
CP-H75-WEB-10	Suscripción WebSocket a salas sala:encargados, encargado y mapa y manejo de recuperacion:actualizada (accion: CERRADA)	Tiempo Real / Socket	Hook / Socket.io	Crítica	Suite src/hooks/__tests__/useRecuperacionSocket.test.ts en Vitest	Payload Socket { id: 'rec-123', codigo: 'REC-2026-0001', sector: 'Collico', estado: 'COMPLETADA', accion: 'CERRADA' }	El hook se une a las salas operativas, procesa recuperacion:actualizada, actualiza ultimoEvento a "Recuperación concluida..." y limpia listeners al desmontar	5/5 pruebas de useRecuperacionSocket.test.ts aprobadas verificando join, recepción CERRADA y cleanup	APROBADO	30/11/2026 13:20	(No aplica)	test(recuperacion): agregar pruebas unitarias y de integracion para cierre de operativos (HU-75)
CP-H75-WEB-11	Remoción en vivo del marcador de recuperación en KanbanBoard / MapaOperativoMando y deduplicación de toasts Socket	Tiempo Real / Mapa	UI / Kanban y Mapa	Alta	KanbanBoard suscrito a useRecuperacionSocket con evento activo en eventosRecuperacion	Emisión duplicada de recuperacion:actualizada con accion: CERRADA dentro de ventana de 3000ms	El evento finalizado se remueve de eventosRecuperacion (retirándolo del mapa) y debeMostrarToastRecuperacion evita notificaciones Toast repetidas	Lógica de filtrado esFinalizado y deduplicación temporal con ventana de 3s verificada en KanbanBoard.tsx	APROBADO	30/11/2026 13:20	(No aplica)	fix(recuperacion): evitar cierre por burbujeo en modales del drawer y deduplicar toasts de socket
CP-H75-WEB-12	Carga dinámica de patrullas reales sin emojis y bloqueo de preselección de patrullas ocupadas en ModalCrearEventoRecuperacion	Regresión / UI	UI / Modal Creación	Media	Suite src/components/mando/__tests__/ModalCrearEventoRecuperacion.test.tsx en Vitest	Respuesta patrullasService.listar con patrullas en estados DISPONIBLE y EN_RECUPERACION	Opciones renderizadas con etiquetas textuales sin emojis, patrullas ocupadas deshabilitadas y nunca preseleccionadas	8/8 pruebas aprobadas verificando carga real, ausencia de emojis y selección válida	APROBADO	30/11/2026 13:20	(No aplica)	test(recuperacion): cubrir carga dinamica de patrullas y eventos socket EN_RECUPERACION
CP-H75-WEB-13	Registro del permiso recuperacion:cerrar en PERMISOS_SISTEMA, PERMISOS_DEFAULT_SISTEMA y fallbacks de roles Encargado y Administrador	Configuración RBAC	Context / Seguridad	Alta	Inspección de src/types/seguridad.ts, src/services/seguridadService.ts y src/context/SimulatedSessionContext.tsx	Roles Administrador, Encargado, Supervisor, Call Center y Asistente Social	recuperacion:cerrar figura en catálogo de permisos y solo se asigna por defecto a Administrador y Encargado (excluido de Supervisor, Call Center y Asistente Social)	Permiso correctamente declarado e incluido únicamente en los perfiles autorizados	APROBADO	30/11/2026 13:20	(No aplica)	feat(recuperacion): agregar permiso recuperacion:cerrar, validacion y servicio de cierre (HU-75)
CP-H75-WEB-14	Bloqueo de cierre accidental del modal (Escape, backdrop, botón Cancelar) durante el envío asíncrono (isSubmitting === true)	Robustez / A11y	UI / Modal	Media	Solicitud POST /api/eventos-atp/recuperacion/{id}/cerrar en progreso	Pulsación de Escape, clic en backdrop o clic en botón "Cancelar" con isSubmitting = true	onClose ignora el cierre mientras isSubmitting es true, botones e inputs quedan disabled y el CTA muestra "Concluyendo..."	Guardia if (!isSubmitting) onClose() y estados disabled={isSubmitting} verificados en ModalCerrarOperativoRecuperacion.tsx	APROBADO	30/11/2026 13:20	(No aplica)	feat(recuperacion): implementar modal y drawer de cierre formal con actualizacion en tiempo real (HU-75)
CP-H75-WEB-15	Cumplimiento de guía visual municipal (GEMINI.md) y entrega de manual de usuario docs/manuals/H75-cerrar-operativo-recuperacion.md	Estándar / Docs	UI / Documentación	Media	Inspección de ModalCerrarOperativoRecuperacion.module.css, OperativoRecuperacionDrawer.module.css y docs/manuals/H75-cerrar-operativo-recuperacion.md	Verificación de tokens CSS (--color-primary-teal, --color-bg-light, border-radius: 0px), lucide-react, 0 emojis y estructura de manual H75	Diseño plano institucional sin emojis y manual H75 presente (nota: las 3 capturas de pantalla en docs/manuals/assets/H75-cerrar-operativo-recuperacion/ permanecen marcadas como pendientes)	Guía visual 100% conforme y manual estructurado incluido en la rama (observación menor por capturas pendientes)	APROBADO	30/11/2026 13:20	(No aplica)	docs(manuals): agregar manual de usuario para cierre de operativo de recuperacion (HU-75)
```

---

## 5. Guía de Ejecución y Replicabilidad Paso a Paso

### 5.1 Ejecución de Pruebas Unitarias y de Integración con Vitest

**Comando general para todas las suites del módulo de recuperación (HU-75 y regresiones):**
```bash
npx vitest run \
  src/services/__tests__/recuperacionService.test.ts \
  src/components/mando/recuperacion/__tests__/ModalCerrarOperativoRecuperacion.test.tsx \
  src/components/mando/recuperacion/__tests__/OperativosRecuperacionView.test.tsx \
  src/components/mando/recuperacion/__tests__/ModalEditarOperativoRecuperacion.test.tsx \
  src/hooks/__tests__/useRecuperacionSocket.test.ts \
  src/hooks/__tests__/usePatrullas.test.ts \
  src/components/mando/__tests__/ModalCrearEventoRecuperacion.test.tsx
```

**Comandos individuales focalizados por escenario (`npm test -- -t "..."`):**
```bash
# CP-H75-WEB-04: Cálculo dinámico de remanentes a reintegrar
npm test -- src/components/mando/recuperacion/__tests__/ModalCerrarOperativoRecuperacion.test.tsx -t "calcula dinámicamente el remanente"

# CP-H75-WEB-05: Validación local Zod (resumen < 10 chars y consumo > asignado)
npm test -- src/components/mando/recuperacion/__tests__/ModalCerrarOperativoRecuperacion.test.tsx -t "impide enviar si el resumen"

# CP-H75-WEB-06: Cierre exitoso con consumos, Toast, onSuccess y onClose
npm test -- src/components/mando/recuperacion/__tests__/ModalCerrarOperativoRecuperacion.test.tsx -t "envía el cierre con consumos"

# CP-H75-WEB-07: Precarga automática desde reportePatrulla en terreno
npm test -- src/components/mando/recuperacion/__tests__/ModalCerrarOperativoRecuperacion.test.tsx -t "precarga automáticamente el resumen"

# CP-H75-WEB-01 / CP-H75-WEB-02 / CP-H75-WEB-03: Visibilidad RBAC y estados en Drawer
npm test -- src/components/mando/recuperacion/__tests__/OperativosRecuperacionView.test.tsx -t "debe mostrar el botón Declarar Concluido"

# CP-H75-WEB-08: Aislamiento contra cierre por burbujeo en modales del Drawer
npm test -- src/components/mando/recuperacion/__tests__/OperativosRecuperacionView.test.tsx -t "no debe cerrar el drawer ni el modal"

# CP-H75-WEB-09: Servicio cerrarOperativoRecuperacion (200, 400, 403, 404, 409)
npm test -- src/services/__tests__/recuperacionService.test.ts -t "HU-75"

# CP-H75-WEB-10: Recepción WebSocket recuperacion:actualizada con accion CERRADA
npm test -- src/hooks/__tests__/useRecuperacionSocket.test.ts -t "accion CERRADA y estado COMPLETADA"

# Verificación estado patrulla ante recuperacion:actualizada en usePatrullas
npm test -- src/hooks/__tests__/usePatrullas.test.ts -t "recuperacion:actualizada CERRADA"
```

**Evidencia real de ejecución en consola (Auditoría Inicial — 30/11/2026 13:20):**
```text
 RUN  v3.2.7 /home/ds2fery/Documentos/Proyecto/sgrai-uach/web

 ✓ src/services/__tests__/recuperacionService.test.ts (19 tests) 23ms
 ✓ src/hooks/__tests__/useRecuperacionSocket.test.ts (5 tests) 48ms
 ✓ src/hooks/__tests__/usePatrullas.test.ts (8 tests) 137ms
 ✓ src/components/mando/recuperacion/__tests__/ModalCerrarOperativoRecuperacion.test.tsx (5 tests) 570ms
 ✓ src/components/mando/__tests__/ModalCrearEventoRecuperacion.test.tsx (8 tests) 1058ms
 ✓ src/components/mando/recuperacion/__tests__/OperativosRecuperacionView.test.tsx (5 tests) 1280ms
   stderr | OperativosRecuperacionView.test.tsx > no debe cerrar el drawer ni el modal al hacer clic dentro del modal de conclusión
   An update to OperativoRecuperacionDrawer inside a test was not wrapped in act(...).
 ✓ src/components/mando/recuperacion/__tests__/ModalEditarOperativoRecuperacion.test.tsx (6 tests) 715ms

 Test Files  7 passed (7)
      Tests  56 passed (56)
```

---

### 5.2 Análisis Estático de Código (ESLint), Chequeo de Tipos (TypeScript) y Escaneo de Emojis

**Comandos ejecutados:**
```bash
npx eslint \
  src/hooks/usePuedeCerrarRecuperacion.ts \
  src/hooks/useRecuperacionSocket.ts \
  src/hooks/usePatrullas.ts \
  src/services/recuperacionService.ts \
  src/lib/validations/recuperacion.ts \
  src/components/mando/recuperacion/ModalCerrarOperativoRecuperacion.tsx \
  src/components/mando/recuperacion/OperativoRecuperacionDrawer.tsx \
  src/components/mando/KanbanBoard.tsx \
  src/components/mando/ModalCrearEventoRecuperacion.tsx \
  src/components/mando/recuperacion/ModalEditarOperativoRecuperacion.tsx

npx tsc --noEmit --project tsconfig.json
```

**Evidencia real obtenida:**
```text
ESLint (archivos HU-75): Exit code 0 (0 errores, 0 advertencias)
TypeScript (src/): 0 errores en src/ (3 errores aislados en caché .next/types/app/(mando)/eventos-atp/prevencion/[id]/page.ts de rama externa)
Escaneo de pictogramas Unicode (emojis) en archivos modificados de HU-75: 0 coincidencias
```

---

### 5.3 Pruebas de Contrato HTTP/JSON con cURL (`POST /api/eventos-atp/recuperacion/{id}/cerrar`)

> Los comandos y respuestas siguientes corresponden al contrato real implementado en `sgrai-api` (`POST /api/eventos-atp/recuperacion/[id]/cerrar`) y consumido por `cerrarOperativoRecuperacion()` en `src/services/recuperacionService.ts`.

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
          "cantidadAsignada": 10,
          "cantidadConsumida": 7,
          "cantidadDevuelta": 3,
          "devueltoEn": "2026-11-30T16:15:00.000Z"
        }
      ],
      "fechaCierre": "2026-11-30T16:15:00.000Z",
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

#### Escenario B: Rechazo por Consumo Reportado sobre Activo Individual No Consumible (`400 Bad Request` — reproduce `BUG-H75-WEB-02`)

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

**Respuesta HTTP/JSON (`400 Bad Request`):**
```json
{
  "message": "El activo individual \"Motobomba 3 pulgadas\" no es consumible y debe reintegrarse completo (cantidadConsumida debe ser 0)."
}
```

#### Escenario C: Rechazo por Operativo Fuera de Estado `EN_EJECUCION` (`409 Conflict` — reproduce `BUG-H75-WEB-03`)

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
| **CA-1:** En el detalle del operativo en estado `EN_EJECUCION`, debe estar disponible la acción 'Declarar Concluido'. | `CP-H75-WEB-01`, `CP-H75-WEB-02`, `CP-H75-WEB-03`, `CP-H75-WEB-07`, `CP-H75-WEB-13`, `BUG-H75-WEB-01` | 🟡 **PARCIAL (BLOQUEADO POR `BUG-H75-WEB-01`)** | El botón se renderiza únicamente para `EN_EJECUCION` (y cambia a `"Confirmar Cierre"` cuando existe `reportePatrulla`), pero `usePuedeCerrarRecuperacion` aplica política *Fail-Open* (`return true` sin contexto) en lugar de *Fail-Closed*. |
| **CA-2:** Se debe solicitar confirmación explícita mediante un modal requiriendo un resumen de cierre. | `CP-H75-WEB-04`, `CP-H75-WEB-05`, `CP-H75-WEB-08`, `CP-H75-WEB-14`, `BUG-H75-WEB-03`, `BUG-H75-WEB-05` | 🟡 **PARCIAL (BLOQUEADO POR `BUG-H75-WEB-03`, `BUG-H75-WEB-05`)** | `ModalCerrarOperativoRecuperacion` exige resumen formal (`10..2000` caracteres) y balance de consumos, pero no deshabilita confirmación tras `409`/`404` concurrentes, no cierra el modal si el estado cambia por Socket y no refleja errores `400` en claves `consumos.*`. |
| **CA-3:** La API debe actualizar atómicamente: (1) `recuperacion.estado = 'COMPLETADA'`, (2) Reintegrar recursos no serializados no utilizados al inventario, y (3) Transicionar patrullas asignadas a `DISPONIBLE`. | `CP-H75-WEB-06`, `CP-H75-WEB-09`, `BUG-H75-WEB-02`, `BUG-H75-WEB-04` | 🟡 **PARCIAL (BLOQUEADO POR `BUG-H75-WEB-02`, `BUG-H75-WEB-04`)** | El flujo de insumos a granel funciona correctamente con `POST /api/eventos-atp/recuperacion/{id}/cerrar`, pero el modal falla con `HTTP 400` cuando el operativo incluye activos individuales (`esIndividual: true`) y `usePatrullas` libera patrullas incondicionalmente sin validar `evento.patrulla.estado`. |
| **CA-4:** El sistema debe emitir la notificación WebSocket `recuperacion:actualizada` a las salas `encargado` y `mapa`. | `CP-H75-WEB-10`, `CP-H75-WEB-11`, `BUG-H75-WEB-04`, `BUG-H75-WEB-05` | 🟡 **PARCIAL (BLOQUEADO POR `BUG-H75-WEB-04`, `BUG-H75-WEB-05`)** | `useRecuperacionSocket` se suscribe a `sala:encargados`, `encargado` y `mapa` y `KanbanBoard` deduplica toasts y retira operativos concluidos del mapa; sin embargo, `usePatrullas` procesa el evento sin verificar el estado final de la patrulla y `OperativoRecuperacionDrawer` genera recargas HTTP redundantes. |
