# Manual de Usuario: Finalización Oficial de un Caso Social (FIBE)

**Código Historia de Usuario:** HU-72  
**Módulo:** Asistencia Social / Operaciones  
**Roles Permitidos:** Asistente Social, Encargado de Operaciones, Administrador General y cualquier perfil con el permiso `asistencia_social:fibe:gestionar`  
**Versión:** 1.0.0  

---

## 1. Objetivo

Permitir al profesional de Asistencia Social **decretar el cierre oficial de un caso** que se encuentra en estado **EN_EVALUACION_FIBE**, una vez completada la evaluación de terreno. El cierre:

- Consolida el expediente social con fecha y dictamen final.
- Deja el caso archivado como lectura en el módulo.
- Notifica en tiempo real al Centro de Mando.
- **No modifica** el estado de los incidentes operativos vinculados, que mantienen su ciclo independiente (HU-86).

---

## 2. Requisitos Previos

1. El caso debe existir en estado **En Evaluación FIBE**.
2. El usuario debe contar con el permiso **`asistencia_social:fibe:gestionar`** o pertenecer a los roles Asistente Social, Encargado o Administrador.
3. La evaluación de terreno debe estar completada.

> Un caso en estado `PENDIENTE`, `ASIGNADO`, `FINALIZADO` o `DESCARTADO` no muestra la acción de cierre.

---

## 3. Flujo Paso a Paso

### Paso 1: Acceder al módulo
1. Iniciar sesión en `sgrai-web`.
2. Ir a **Asistencia Social** (`/gestion/asistente-social`).
3. Filtrar por estado **En evaluación FIBE**.

### Paso 2: Iniciar el cierre
Existen dos puntos de acceso:

1. **Acción rápida en la tabla:** en la fila del caso aparece el botón **Finalizar**.
2. **Acción desde la ficha:** abrir **Ver Ficha** y pulsar **Finalizar Caso Social** en el pie del modal.

Ambos abren el mismo modal de confirmación.

### Paso 3: Confirmar el cierre
El modal **Finalizar Caso Social** muestra:

- Código del caso y dirección.
- Cantidad de personas y familias afectadas.
- Aviso de confirmación irreversible.
- Campo opcional **Resumen de dictamen final** (máximo 2000 caracteres).

Al pulsar **Finalizar Caso Social**:

1. La interfaz invoca `PATCH /api/eventos-atp/asistencia-social/{id}`.
2. El backend valida el estado y registra `fecha_cierre` y el dictamen.
3. Se muestra el toast **Caso social finalizado**.
4. La tabla se actualiza y el caso queda como **FINALIZADO**.
5. El evento `asistencia_social:actualizada` sincroniza las demás sesiones abiertas.

### Paso 4: Consultar el expediente cerrado
1. Filtrar por estado **Finalizados**.
2. Abrir **Ver Ficha**.
3. Verificar la sección **4. Cierre del Caso Social** con fecha y dictamen.

---

## 4. Reglas de Negocio

| Regla | Comportamiento |
|---|---|
| Transición permitida | Solo `EN_EVALUACION_FIBE` → `FINALIZADO`. |
| Estado inválido | `409 Conflict` con código `ESTADO_NO_FINALIZABLE`. |
| Caso inexistente o eliminado | `404 Not Found`. |
| Sin permiso | `403 Forbidden`. |
| Sin autenticación | `401 Unauthorized`. |
| Dictamen mayor a 2000 caracteres | `400 Bad Request`. |
| Incidentes vinculados | No se modifican. |
| Reapertura | No disponible en esta versión; el cierre es definitivo. |

---

## 5. Mensajes y Errores Frecuentes

| Situación | Mensaje | Acción Correctiva |
|---|---|---|
| El caso ya fue cerrado en otra sesión | “El caso social se encuentra en estado FINALIZADO y no puede finalizarse.” | Recargar la tabla y verificar el estado. |
| El caso fue reasignado o descartado | “El caso social se encuentra en estado … y no puede finalizarse.” | Revisar el estado actual con el Encargado. |
| Usuario sin permiso | “No cuenta con los permisos requeridos para finalizar casos de asistencia social.” | Solicitar `asistencia_social:fibe:gestionar`. |
| Caso inexistente | “El caso de asistencia social no existe o fue archivado.” | Verificar el identificador. |

---

## 6. Relación con Otros Componentes

* **`sgrai-api`:** `PATCH /api/eventos-atp/asistencia-social/{id}`, migración `077_cierre_caso_social.ts`, permiso `asistencia_social:fibe:gestionar` y evento `asistencia_social:actualizada`.
* **`sgrai-web`:** `ModalFinalizarCasoSocial`, acción en `AsistenciaSocialTabla` y `EventoAsistenciaSocialDetalleModal`, servicio `finalizarCasoSocial` y hook `useEventosAsistenciaSocial`.
* **HU-86:** el cierre del caso social es independiente de la resolución formal del incidente. Un incidente vinculado conserva su estado y sus misiones.
