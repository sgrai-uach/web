# Manual de Usuario: Eliminar Evento ATP (Baja Lógica)

> **Módulo:** Administración y Gestión Territorial / Eventos ATP  
> **Historia de Usuario:** H63 — Eliminar mediante baja lógica un Evento ATP  
> **Rol Destinatario:** Administrador Municipal (o usuario con permiso `eventos_atp:eliminar`)  
> **Sistema:** SGRAI — Dirección de Gestión de Riesgos de Desastres, Municipalidad de Valdivia  
> **Rutas:** `/gestion/admin/eventos-atp` y `/admin/eventos-atp`

---

## 1. Objetivo

Permitir al Administrador dar de baja un **Evento de Alerta Temprana Preventiva (ATP)** registrado por error o que ya no sea requerido, manteniendo el catálogo depurado sin destruir la trazabilidad histórica.

La baja es **lógica**: el evento deja de estar disponible para consultas operativas y nuevas vinculaciones, pero el registro y sus relaciones históricas se conservan para auditoría y reportería SENAPRED.

---

## 2. Acceso y seguridad

### Permiso requerido

H63 incorpora el permiso **`eventos_atp:eliminar`**. La migración `077_evento_atp_baja_logica.ts` lo crea y lo asigna al rol **Administrador**.

El rol Administrador accede automáticamente. Los demás perfiles no ven la acción de eliminación salvo que se les asigne explícitamente el permiso desde **Roles y Permisos**.

| Acción | Permiso |
|---|---|
| Ver listado, detalle y resumen | `eventos_atp:leer` o Administrador |
| Crear Evento ATP | `eventos_atp:crear` |
| Vincular o desvincular entidades | `eventos_atp:vincular` |
| Dar de baja un Evento ATP | `eventos_atp:eliminar` o Administrador |

La API responde `401` sin autenticación y `403` sin permiso.

---

## 3. Requisitos previos para dar de baja un Evento ATP

El sistema rechaza la baja con **HTTP 409 Conflict** si el Evento ATP mantiene cualquier entidad vinculada:

- **Incidentes:** cualquier incidente vinculado, sin importar su estado. Esto incluye `RESUELTO` y `NO_ABORDABLE`.
- **Eventos de prevención:** eventos activos y no eliminados lógicamente, sin importar si están `PLANIFICADA`, `EN_EJECUCION`, `COMPLETADA` o `CANCELADA`.
- **Operaciones de recuperación:** operativos no eliminados lógicamente, sin importar su estado.
- **Eventos de asistencia social:** casos no eliminados lógicamente, sin importar su estado.
- **Misiones:** misiones en estado `PLANIFICADA`, `DESPACHADA` o `EN_CURSO`, vinculadas a través de su incidente, evento de prevención u operación de recuperación.

No existe una excepción para entidades resueltas o completadas. Antes de eliminar, desvincule las entidades desde el detalle del Evento ATP (H60).

---

## 4. Pasos para dar de baja un Evento ATP

### Desde el listado

1. Ingrese a `/gestion/admin/eventos-atp` o `/admin/eventos-atp`.
2. Localice el Evento ATP en la tabla.
3. En la columna **Acciones**, pulse **Eliminar**.
4. Revise el modal de confirmación:
   - Código y nombre del evento.
   - Estado actual.
   - Advertencia de baja lógica y preservación histórica.
5. Pulse **“Sí, dar de baja”**.
6. El sistema muestra un toast de éxito y actualiza el listado sin recargar la página.

### Desde el detalle

1. Abra el detalle del Evento ATP.
2. Pulse **Eliminar Evento ATP** en la cabecera.
3. Confirme la acción en el modal.
4. El sistema redirige al listado y muestra la notificación de éxito.

### Si existen entidades vinculadas

El modal muestra el título **“Entidades vinculadas impiden la baja (HTTP 409)”** y lista, agrupadas por tipo:

- Incidentes vinculados.
- Eventos de prevención vinculados.
- Operaciones de recuperación vinculadas.
- Eventos de asistencia social vinculados.
- Misiones vinculadas.

Cada elemento muestra código, nombre y estado. El botón de confirmación queda deshabilitado hasta cerrar el modal y resolver los bloqueos desde el detalle del Evento ATP.

---

## 5. Comportamiento después de la baja

- `evento_atp.activo` queda en `false`.
- `evento_atp.eliminado_en` registra la fecha y hora de la baja.
- `evento_atp.eliminado_por_id` registra al usuario responsable.
- El Evento ATP deja de aparecer en el listado, detalle, resumen y selectores.
- No se permite vincular nuevas entidades al evento eliminado.
- La baja solo se aplica cuando no quedan entidades vinculadas, por lo que no se generan referencias huérfanas.
- El código del evento eliminado no se reutiliza.

La API emite `evento_atp:eliminado` a las salas `admin`, `encargado` y `mapa` para que las interfaces abiertas se actualicen sin recargar.

---

## 6. Mensajes de error

| Situación | Comportamiento |
|---|---|
| Sin sesión | Redirección a inicio de sesión o `401` en la API |
| Sin permiso | `403` / mensaje que cita `eventos_atp:eliminar` |
| Evento inexistente o ya eliminado | `404` / “El Evento ATP no existe o ya fue dado de baja.” |
| Entidades vinculadas | `409` con listado de entidades bloqueantes |
| Error de red o servidor | Aviso de error en el modal o toast |

---

## 7. Documentos relacionados

- [H60 — Vincular entidades a Eventos ATP](./H60-vincular-evento-atp.md)
- [H61 — Crear Evento ATP](./H61-crear-evento-atp.md)
- [H62 — Listado de Eventos ATP](./H62-listado-eventos-atp.md)
- [Casos de prueba QA H63](../qa/HU63_ELIMINAR_EVENTO_ATP_CASOS_DE_PRUEBA.md)
- Contrato de API: `api/docs/api/eventos-atp.md`
