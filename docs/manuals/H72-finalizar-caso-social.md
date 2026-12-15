# Manual de Usuario: Finalización Oficial de un Caso Social (FIBE)

**Código Historia de Usuario:** HU-72  
**Módulo:** Asistencia Social / Operaciones  
**Autorización:** permiso obligatorio `asistencia_social:fibe:gestionar`  
**Versión:** 1.1.0  

---

## 1. Objetivo

Permitir al profesional de Asistencia Social **decretar el cierre oficial de un caso** que se encuentra en estado **EN_EVALUACION_FIBE**, una vez completada la evaluación de terreno. El cierre:

- Consolida el expediente social con fecha y dictamen final.
- Deja el caso archivado como lectura en el módulo, incluida la vinculación con Eventos ATP.
- Notifica en tiempo real al Centro de Mando.
- **No modifica** el estado de los incidentes operativos vinculados, que mantienen su ciclo independiente (HU-86).

---

## 2. Requisitos Previos

1. El caso debe existir en estado **En evaluación FIBE**.
2. El usuario debe contar con el permiso vigente **`asistencia_social:fibe:gestionar`**. Los roles Administrador, Encargado y Asistente Social solo reciben este permiso por asignación inicial; si un administrador lo revoca, la acción deja de estar disponible aunque se conserve el rol.
3. La evaluación de terreno debe estar completada.

### Alcance por perfil

- **Asistente Social:** solo puede cerrar casos cuyo `asistente_social_id` corresponda a su propio usuario. Un caso asignado a otro profesional responde `403 Forbidden`.
- **Encargado y Administrador:** pueden cerrar cualquier caso que cumpla el estado y el permiso, incluidos los asignados a otro profesional.
- La barra de navegación y la bandeja se muestran según los permisos vigentes. Mientras la sesión o los permisos están cargando, la interfaz aplica una política Fail-Closed: no muestra datos ni acciones.

> Un caso en estado `PENDIENTE`, `ASIGNADO`, `FINALIZADO` o `DESCARTADO` no muestra la acción de cierre.

---

## 3. Flujo Paso a Paso

### Paso 1: Acceder al módulo
1. Iniciar sesión en `sgrai-web`.
2. Ir a **Asistencia Social** (`/gestion/asistente-social`).
3. Filtrar por estado **En evaluación FIBE**.

![Bandeja de Asistencia Social filtrada con la acción Finalizar](assets/H72-finalizar-caso-social/01-bandeja-finalizar.png)

### Paso 2: Iniciar el cierre
Existen dos puntos de acceso:

1. **Acción rápida en la tabla:** en la fila del caso aparece el botón **Finalizar**.
2. **Acción desde la ficha:** abrir **Ver Detalle** y pulsar **Finalizar Caso Social** en el pie del modal.

Ambos abren el mismo modal de confirmación.

### Paso 3: Confirmar el cierre
El modal **Finalizar Caso Social** muestra:

- Código del caso y dirección.
- Cantidad de personas y familias afectadas.
- Aviso de confirmación irreversible.
- Campo opcional **Resumen de dictamen final** (máximo 2000 caracteres).

![Modal de confirmación de cierre con dictamen final opcional](assets/H72-finalizar-caso-social/02-modal-confirmacion.png)

Al pulsar **Finalizar Caso Social**:

1. La interfaz invoca `PATCH /api/eventos-atp/asistencia-social/{id}` con autenticación `Authorization: Bearer <token>`.
2. El backend valida permiso, alcance, estado y registra `fecha_cierre`, el dictamen y la auditoría `actualizado_por_id`.
3. Si el caso era el único activo del asistente titular, este vuelve a `disponible`.
4. Se muestra el toast **Caso social finalizado**.
5. La tabla se actualiza: bajo el filtro **En evaluación FIBE** el caso se retira; bajo **Finalizados** aparece el registro.
6. El evento `asistencia_social:actualizada` sincroniza las demás sesiones abiertas, incluido un detalle que se encuentre abierto.

### Paso 4: Consultar el expediente cerrado
1. Filtrar por estado **Finalizados**.
2. Abrir **Ver Detalle**.
3. Verificar la sección **4. Cierre del Caso Social** con fecha y dictamen.

![Detalle de un caso finalizado en modo solo lectura](assets/H72-finalizar-caso-social/03-detalle-finalizado.png)

El expediente queda en modo solo lectura. En particular, el panel **Evento ATP** muestra únicamente el vínculo actual y no ofrece selector, vinculación, reasignación ni desvinculación, incluso si el usuario posee `eventos_atp:vincular`.

![Sección 4. Cierre del Caso Social con fecha y dictamen](assets/H72-finalizar-caso-social/04-cierre-dictamen.png)

---

## 4. Reglas de Negocio

| Regla | Comportamiento |
|---|---|
| Transición permitida | Solo `EN_EVALUACION_FIBE` → `FINALIZADO`. |
| Estado inválido | `409 Conflict` con código `ESTADO_NO_FINALIZABLE`. |
| Caso inexistente o eliminado | `404 Not Found`. |
| Sin permiso | `403 Forbidden`. |
| Asistente Social sobre caso ajeno | `403 Forbidden` sin revelar datos del titular. |
| Sin autenticación | `401 Unauthorized`; solo se admite Bearer JWT. |
| Dictamen mayor a 2000 caracteres | `400 Bad Request`. |
| Cuerpo ambiguo o sin intención | `400 Bad Request` si faltan ambos campos (`estado`/`asistenteSocialId`) o se envían juntos. |
| Expediente archivado | `FINALIZADO` y `DESCARTADO` son solo lectura, incluida la vinculación ATP. |
| Incidentes vinculados | No se modifican. |
| Reapertura | No disponible en esta versión; el cierre es definitivo. |

---

## 5. Mensajes y Errores Frecuentes

| Situación | Mensaje | Acción Correctiva |
|---|---|---|
| El caso ya fue cerrado en otra sesión | “El caso social '…' se encuentra en estado 'FINALIZADO' y no puede finalizarse…” | Recargar la tabla y verificar el estado. |
| El caso fue reasignado o descartado | “El caso social '…' se encuentra en estado '…' y no puede finalizarse…” | Revisar el estado actual con el Encargado. |
| Usuario sin permiso | “No cuenta con el permiso requerido: asistencia_social:fibe:gestionar” | Solicitar el permiso al Administrador. |
| Asistente Social sobre caso ajeno | “No está autorizado para finalizar un caso asignado a otro profesional.” | Solicitar reasignación al Encargado o continuar con el profesional titular. |
| Caso inexistente | “Caso de asistencia social con ID '…' no encontrado.” | Verificar el identificador. |

---

## 6. Relación con Otros Componentes

* **`sgrai-api`:** `PATCH /api/eventos-atp/asistencia-social/{id}`, migración `100_cierre_caso_social.ts`, permiso `asistencia_social:fibe:gestionar` y evento `asistencia_social:actualizada`.
* **`sgrai-web`:** `ModalFinalizarCasoSocial`, acción en `AsistenciaSocialTabla` y `EventoAsistenciaSocialDetalleModal`, servicio `finalizarCasoSocial` y hook `useEventosAsistenciaSocial`.
* **HU-86:** el cierre del caso social es independiente de la resolución formal del incidente. Un incidente vinculado conserva su estado y sus misiones.
