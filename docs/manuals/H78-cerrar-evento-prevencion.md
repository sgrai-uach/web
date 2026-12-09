# Manual de Usuario: Finalizar la Mitigación de un Evento de Prevención (H78)

- **Código de Historia:** H78
- **Rol Destinatario:** Encargado de Gestión del Riesgo de Desastres y Operaciones (Centro de Mando) / Administrador General
- **Permisos RBAC Requeridos:** `prevencion:eventos:cerrar`
- **Rutas del Módulo:**
  - `/gestion/centro-incidentes?tab=prevencion` → panel lateral (Drawer) de detalle del evento preventivo.
  - `/eventos-atp/prevencion/[id]` → ficha completa del evento preventivo.
- **Versión:** 1.0.0

---

## 1. Objetivo de la Funcionalidad

Permitir al Encargado declarar formalmente **concluida** una misión preventiva al terminar las faenas de mitigación en un punto crítico (limpieza de sumideros, dragado de canales, mantención de fajas cortafuego, inspección de colectores). El cierre:

1. Transiciona el evento preventivo a **Completada**.
2. Libera las **cuadrillas operativas** y **patrullas verificadoras** a **Disponible**.
3. Restituye al **inventario disponible** las herramientas e insumos no consumidos.
4. Notifica en tiempo real al **Centro de Mando** (`prevencion:actualizada` y `punto_critico:actualizado`).

---

## 2. Control de Acceso y Requisitos Previos

| Condición | Comportamiento en la Interfaz |
|---|---|
| Usuario con permiso `prevencion:eventos:cerrar` y evento en estado `EN_EJECUCION` | Se muestra el botón **Finalizar Mitigación** en la barra de acciones del Drawer y en la cabecera de la ficha completa. |
| Evento en estado `PLANIFICADA`, `COMPLETADA` o `CANCELADA` | El botón **Finalizar Mitigación** no está disponible. |
| Usuario sin permiso `prevencion:eventos:cerrar` (ej. Supervisor, Informante, Call Center) | El botón permanece oculto (política fail-closed). |
| Sesión expirada (`401`) | El sistema redirige al inicio de sesión. |

> El permiso `prevencion:eventos:cerrar` se crea en la migración `101_evento_prevencion_cierre.ts` de `sgrai-api` y se asigna a **Encargado** y **Administrador**.

---

## 3. Pasos para Finalizar la Mitigación

1. **Abrir el evento preventivo.**
   - Ingrese al **Centro de Incidentes** (`/gestion/centro-incidentes`).
   - Seleccione la pestaña **Eventos Preventivos** (`?tab=prevencion`).
   - Haga clic sobre un evento en estado **En Ejecución** (o abra la ficha completa desde `/eventos-atp/prevencion/[id]`).

2. **Presionar "Finalizar Mitigación".**
   - En el Drawer, el botón aparece junto a **Editar Preventivo** y **Asignar Patrulla y Recursos**.
   - En la ficha completa, aparece en la esquina superior derecha de la cabecera.

3. **Completar el modal de resumen de obras concluidas.**
   - **Resumen de obras concluidas (obligatorio):** describa las faenas terminadas, el estado del punto crítico y cualquier observación operativa (10 a 2000 caracteres).
   - **Balance de consumo y restitución de recursos:** por cada herramienta o insumo asignado, indique cuántas unidades se consumieron o quedaron en terreno.
     - **Activos individuales** (camionetas, motobombas, motosierras): se muestran bloqueados en `0` porque **se restituyen íntegros**.
     - **Recursos a granel** (sacos de arena, kits, insumos): puede declarar consumo parcial; el remanente se calcula y muestra en tiempo real en la columna **A restituir**.
   - La barra inferior resume **Total asignado / Consumido / A restituir a bodega**.

4. **Confirmar el cierre.**
   - Presione **Confirmar y Finalizar Mitigación**.
   - El sistema muestra una notificación de éxito indicando las unidades restituidas y las unidades operativas liberadas.
   - El evento pasa a **Completada** y aparece el bloque **Conclusión Formal de la Mitigación** con la fecha de cierre y el resumen registrado.

---

## 4. Casos Especiales y Mensajes de Error

| Situación | Código | Mensaje / Comportamiento |
|---|---|---|
| Resumen con menos de 10 o más de 2000 caracteres | `400` / validación local | El campo se marca en rojo y no se envía la solicitud. |
| Cantidad consumida negativa, no entera o superior a la asignada | `400` / validación local | Se muestra el error bajo el recurso y se bloquea el envío. |
| Consumo declarado en un activo individual | `400` | La API rechaza el cierre; en la interfaz el campo está bloqueado en 0. |
| Evento fuera de estado `EN_EJECUCION` | `409 Conflict` | El modal se bloquea, muestra el mensaje y el panel se sincroniza con el estado vigente. |
| Evento inexistente o eliminado | `404 Not Found` | Mensaje informativo y cierre del panel. |
| Usuario sin permiso `prevencion:eventos:cerrar` | `403 Forbidden` | Mensaje de permisos insuficientes; el botón no se muestra. |
| Falla de conexión | `500` / red | Se muestra el error con opción de reintentar sin recargar la página. |

---

## 5. Actualización en Tiempo Real

Al confirmar el cierre, la API emite después del commit:

- `prevencion:actualizada` con `accion: "CERRADA"` → refresca el tablero de prevención.
- `punto_critico:actualizado` → refresca la capa cartográfica del Centro de Mando.
- `recurso:actualizado` → actualiza la disponibilidad de inventario.
- `patrulla:actualizada` y `cuadrilla:actualizada` → reflejan las unidades liberadas.
- `mision:actualizada` → cierra la misión táctica en el Centro de Mando y en la PWA de terreno.

---

## 6. Relación con Otros Módulos y Repositorios

- **`sgrai-api` — `POST /api/eventos-atp/prevencion/{id}/cerrar`:** ejecuta la transacción atómica de cierre (estado `COMPLETADA`, restitución de recursos, cierre de misiones con hito `MITIGACION_CONCLUIDA` y liberación de unidades). Contrato técnico: [`api/docs/api/eventos-atp.md`](../../../api/docs/api/eventos-atp.md).
- **`sgrai-pwa` (Patrulla / Cuadrilla en terreno):** recibe `mision:actualizada` y `patrulla:actualizada`, visualiza la misión preventiva como **Completada** y vuelve a quedar **Disponible** para nuevas asignaciones.
- **Manuales relacionados:**
  - [H76 — Listar eventos de prevención](./H76-listar-eventos-prevencion.md).
  - [H75 — Cerrar operativo de recuperación](./H75-cerrar-operativo-recuperacion.md) (mismo patrón de balance de consumo).
  - [H33 — Asignar recursos a prevención](./H33-asignar-recursos-prevencion.md).
