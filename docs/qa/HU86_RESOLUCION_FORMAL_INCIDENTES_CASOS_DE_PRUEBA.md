# Matriz de Casos de Prueba (QA): HU-86 — Resolución Formal de Incidentes como RESUELTO (Frontend Web)

> **Proyecto:** Sistema de Gestión de Recursos para Atención de Incidentes (SGRAI) — Municipalidad de Valdivia.  
> **Módulo:** Centro de Mando / Tablero Kanban (`sgrai-web` — `/gestion/centro-incidentes`).  
> **Historia de Usuario:** HU-86 — Declarar formalmente un incidente como resuelto una vez atendida la emergencia.  
> **Rama Git Evaluada:** `feature/H86-resolucion-formal-de-incidentes-resueltos`.  
> **Permiso RBAC:** `incidentes:kanban`.  
> **Stack:** Next.js 16, React 19, TypeScript, Vitest, React Testing Library, Socket.io Client.

---

## 1. Resumen Ejecutivo

La interfaz incorpora la acción **Resolver incidente** en la tarjeta Kanban y en el drawer de detalle. Ambos puntos abren el modal compartido `ModalResolverIncidente`, que confirma la operación, muestra el detalle de misiones cerradas o abiertas y maneja el `409 Conflict` del backend. Al confirmar, la tarjeta se mueve a **Resuelto**, se actualizan los KPIs y se refresca la disponibilidad de cuadrillas. Si el incidente no tiene misiones tácticas registradas, la acción no se muestra y el drawer despliega un aviso informativo.

| Métrica | Resultado |
|---|---|
| Pruebas de servicio | 15/15 aprobadas |
| Pruebas de tarjeta Kanban | 23/23 aprobadas |
| Pruebas de drawer | 37/37 aprobadas |
| Pruebas de hook Kanban | 23/23 aprobadas |
| Estado | APROBADO en suite local |

---

## 2. Matriz de Casos de Prueba

| ID | Caso | Tipo | Precondición | Acción | Resultado Esperado | Estado |
|---|---|---|---|---|---|---|
| `CP-H86-WEB-01` | Acción visible en tarjeta | UI | Incidente `EN_ATENCION`, sin misiones activas, usuario con permiso | Renderizar tarjeta | Botón **Resolver incidente** visible y habilitado | APROBADO |
| `CP-H86-WEB-02` | Acción oculta sin permiso | RBAC UI | Usuario sin `incidentes:kanban` | Renderizar tarjeta | Botón no visible | APROBADO |
| `CP-H86-WEB-03` | Acción oculta con misión activa | UI | Incidente `EN_ATENCION` con `tieneMisionEnCurso` | Renderizar tarjeta | Botón no visible | APROBADO |
| `CP-H86-WEB-04` | Clic en tarjeta no abre drawer al resolver | UX | Botón visible | Clic en **Resolver incidente** | Se invoca `onResolver` y no `onClick` de la tarjeta | APROBADO |
| `CP-H86-WEB-05` | Barra de resolución en drawer | UI | Incidente `EN_ATENCION`, todas las misiones cerradas | Abrir drawer | Barra **Resolución formal del incidente** y botón habilitado | APROBADO |
| `CP-H86-WEB-06` | Drawer con misiones abiertas | UI | Misión `EN_CURSO` | Abrir drawer | Botón deshabilitado y listado de misiones abiertas | APROBADO |
| `CP-H86-WEB-07` | Modal de confirmación | UI | Botón habilitado | Clic en **Resolver incidente** | Modal **Declarar incidente como Resuelto** con resumen y acciones | APROBADO |
| `CP-H86-WEB-08` | Confirmación exitosa | Integración | Backend responde `200` | Confirmar modal | `onIncidenteActualizado(id, 'RESUELTO')`, barra desaparece y toast de éxito | APROBADO |
| `CP-H86-WEB-09` | Rechazo 409 | Integración | Backend responde `409` con `misionesAbiertas` | Confirmar modal | Mensaje del backend, listado de misiones y refresco del detalle | APROBADO |
| `CP-H86-WEB-10` | Servicio envía body correcto | Servicio | ID válido | `resolverIncidente(id)` | `PATCH /api/incidentes/{id}` con `{ estado: 'RESUELTO' }` | APROBADO |
| `CP-H86-WEB-11` | Servicio normaliza 409 | Servicio | Respuesta `409` | `resolverIncidente(id)` | `codigoError: 409` y `misionesAbiertas` normalizadas a mayúsculas | APROBADO |
| `CP-H86-WEB-12` | Evento WebSocket mueve tarjeta | Tiempo real | Tarjeta en `EN_ATENCION` | Recibir `incidente:actualizado` con `nuevoEstado: 'RESUELTO'` | Tarjeta en columna `RESUELTO`, `fechaCierre` actualizada y contadores ajustados | APROBADO |
| `CP-H86-WEB-13` | KPIs actualizados | Integración | Resolución exitosa | Confirmar modal | Se invoca `refrescarKpis()` y se recarga el Kanban | APROBADO |
| `CP-H86-WEB-14` | Regresión H68 | Regresión | Cierre de cuadrilla con `REPORTE_CUADRILLA` | Evento `incidente:actualizado` | El incidente permanece en `EN_ATENCION` | APROBADO |
| `CP-H86-WEB-15` | Incidente sin misiones tácticas | UI / Regla de negocio | Incidente `EN_ATENCION` con `misiones = []` | Abrir tarjeta y drawer | Sin botón **Resolver incidente**; aviso **Sin misiones tácticas registradas** en el drawer | APROBADO |

---

## 3. Comandos de Ejecución

```bash
cd web

# Pruebas directas de HU-86
npx vitest run \
  src/services/__tests__/incidentesService.test.ts \
  src/components/mando/__tests__/IncidenteCard.test.tsx \
  src/components/mando/__tests__/IncidenteDetalleDrawer.test.tsx \
  src/hooks/__tests__/useIncidentesKanban.test.ts

# Suite completa
npm test

# Análisis estático y build
npm run lint
npx tsc --noEmit
npm run build
```

---

## 4. Guion de Prueba Manual

1. Iniciar sesión con un usuario **Encargado** (`incidentes:kanban`).
2. Abrir `/gestion/centro-incidentes`.
3. Verificar que un incidente en **En Atención** con misiones cerradas muestre **Resolver incidente** en la tarjeta.
4. Abrir el drawer y comprobar la barra **Resolución formal del incidente**.
5. Pulsar **Resolver incidente** y revisar el modal de confirmación.
6. Confirmar y verificar:
   - Toast **Incidente Resuelto**.
   - Traslado de la tarjeta a **Resuelto**.
   - Actualización del KPI **Resuelto**.
   - Registro de `fecha_cierre` en PostgreSQL.
7. Repetir con un incidente que tenga una misión `EN_CURSO` y verificar el `409` y el listado de misiones abiertas.
8. Abrir otra sesión del Centro de Mando y comprobar la propagación por WebSocket.

---

## 5. Criterios de Aceptación Frontend

- [x] Acción habilitada desde la columna **En Atención** hacia **Resuelto**.
- [x] Acción disponible en tarjeta y drawer solo si existe al menos una misión táctica.
- [x] Incidente sin misiones muestra aviso y no habilita la resolución.
- [x] Modal de confirmación con validación previa.
- [x] Manejo de `409 Conflict` con feedback visual.
- [x] Movimiento optimista de la tarjeta y refresco de KPIs.
- [x] Actualización reactiva por WebSocket.
- [x] Regresión H68 preservada.
