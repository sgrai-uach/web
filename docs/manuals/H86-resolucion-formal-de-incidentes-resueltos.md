# Manual de Usuario: H86 — Resolución Formal de Incidentes como Resueltos

**Código Historia de Usuario:** HU-86  
**Módulo:** Centro de Mando / Tablero Kanban de Incidentes  
**Roles Destinatarios:** Encargado de Centro de Mando / Operaciones (DGRD), Administrador Municipal  
**Permiso RBAC Requerido:** `incidentes:kanban`  
**Ruta del Módulo:** `/gestion/centro-incidentes`

---

## 1. Propósito

Permitir que el **Encargado del Centro de Mando** declare formalmente un incidente como **Resuelto**, cerrando su ciclo operativo una vez atendida la emergencia y confirmado el retorno de los equipos de terreno.

La resolución formal:

- Cierra el ciclo ICS `EN_ATENCION → RESUELTO`.
- Registra la fecha y hora de cierre del incidente.
- Archiva el caso en las estadísticas comunales y en los contadores del dashboard.
- Notifica en tiempo real a todas las sesiones del Centro de Mando.
- Deja el incidente inmutable desde el tablero, salvo consulta histórica.

> Importante: el cierre de la misión de cuadrilla (HU-68) **no** resuelve automáticamente el incidente. El caso permanece en **En Atención** hasta que el Encargado ejecute la acción formal descrita en este manual.

---

## 2. Requisitos Previos y Permisos

### 2.1 Permiso RBAC

El usuario debe contar con el permiso específico `incidentes:kanban`. No basta con `misiones:asignar` para ejecutar la resolución.

### 2.2 Estado del incidente

El incidente debe encontrarse en la columna **En Atención** (`EN_ATENCION`).

### 2.3 Estado de las misiones tácticas

El incidente debe tener **al menos una misión táctica registrada**. Un incidente sin misiones no ha sido atendido: la interfaz no muestra la acción de resolución y la API responde `409 Conflict` con `INCIDENTE_SIN_MISIONES`.

Además, el incidente debe contar con al menos una misión efectiva en estado `COMPLETADA` o `CANCELADA`, y no puede mantener misiones activas en `PLANIFICADA`, `DESPACHADA` o `EN_CURSO`.

Las misiones históricas en estado terminal `RECHAZADA` no bloquean la resolución cuando ya existe una misión de reemplazo efectiva (`COMPLETADA` o `CANCELADA`). Si todas las misiones del incidente fueron rechazadas, la API rechaza la resolución con `409 Conflict` (`INCIDENTE_SIN_MISIONES_EFECTIVAS`).

### 2.4 Retorno de equipos

Antes de confirmar, verifique que:

- La cuadrilla haya enviado su Informe Técnico Final (HU-68).
- La patrulla verificadora haya cerrado su misión (HU-39).
- No existan equipos desplegados en terreno para este incidente.
- El estado final del terreno haya sido revisado en el panel lateral.

---

## 3. Paso a Paso en el Centro de Mando

### Paso 1: Localizar el incidente

1. Ingrese a `/gestion/centro-incidentes`.
2. Ubique la tarjeta del incidente en la columna **En Atención**.
3. Verifique el distintivo **Faenas finalizadas** cuando la cuadrilla ya completó su informe.

### Paso 2: Revisar el detalle del incidente

1. Haga clic sobre la tarjeta para abrir el panel lateral.
2. Revise:
   - **Resumen del Incidente:** código, tipología y descripción.
   - **Último Reporte de Terreno:** resumen de faenas, horas hombre, estado final del terreno y materiales consumidos.
   - **Misiones y Equipos en Terreno:** todas las misiones deben aparecer como `Completada` o `Cancelada`.
   - **Evidencias Multimedia:** fotografías, videos o documentos de respaldo.
3. Si alguna misión sigue activa, el sistema mostrará la barra de resolución deshabilitada y el listado de misiones abiertas.

### Paso 3: Iniciar la resolución

Puede hacerlo de dos formas:

- **Acción rápida en la tarjeta:** pulse **Resolver incidente** en la tarjeta de la columna En Atención.
- **Acción desde el panel lateral:** pulse **Resolver incidente** en la barra **Resolución formal del incidente**.

Ambas acciones abren el mismo modal de confirmación.

### Paso 4: Confirmar en el modal

El modal **Declarar incidente como Resuelto** muestra:

- Código y dirección del incidente.
- Advertencia de cierre definitivo.
- Validación previa que ejecutará el sistema.
- Listado de misiones cerradas.
- Listado de misiones abiertas, si las hubiera.

Pulse **Confirmar y Resolver**.

### Paso 5: Verificar el resultado

Si la operación es exitosa:

1. Aparece la notificación **Incidente Resuelto** con el código y la fecha de cierre.
2. La tarjeta se mueve automáticamente a la columna **Resuelto**.
3. El contador de **En Atención** disminuye y el contador de **Resuelto** aumenta.
4. El incidente queda disponible para consulta histórica.

### Evidencia visual del flujo

![Botón Resolver incidente en la tarjeta Kanban](assets/H86-resolucion-formal-de-incidentes-resueltos/01-boton-resolver-tarjeta.png)

![Modal de confirmación de resolución formal](assets/H86-resolucion-formal-de-incidentes-resueltos/02-modal-confirmar-resolucion.png)

![Alerta 409 Conflict con misiones abiertas](assets/H86-resolucion-formal-de-incidentes-resueltos/03-conflicto-409-misiones-abiertas.png)

![Incidente en columna Resuelto con fecha de cierre visible](assets/H86-resolucion-formal-de-incidentes-resueltos/04-incidente-resuelto-fecha-cierre.png)

---

## 4. Reglas de Validación y Errores

### 4.1 Resolución exitosa (`200 OK`)

Condiciones:

- Incidente en `EN_ATENCION`.
- Al menos una misión táctica registrada.
- Al menos una misión efectiva en `COMPLETADA` o `CANCELADA`.
- Ninguna misión activa en `PLANIFICADA`, `DESPACHADA` o `EN_CURSO` (las misiones históricas `RECHAZADA` no bloquean).
- Usuario con `incidentes:kanban` o rol `ADMIN`/`ADMINISTRADOR`.

Efectos:

- `incidente.estado = 'RESUELTO'`.
- `incidente.fecha_cierre = CURRENT_TIMESTAMP`.
- Evento WebSocket `incidente:actualizado` con `nuevoEstado: 'RESUELTO'`.

### 4.2 Incidente sin misiones tácticas (`409 Conflict`)

Si el incidente no tiene misiones registradas:

- La tarjeta Kanban no muestra el botón **Resolver incidente**.
- El drawer muestra el aviso **Sin misiones tácticas registradas**, sin botón de resolución.
- La API responde `409 Conflict` con `codigo: 'INCIDENTE_SIN_MISIONES'`.

Acción recomendada: despachar y cerrar al menos una misión táctica antes de intentar la resolución.

### 4.3 Misiones abiertas (`409 Conflict`)

El backend responde con el mensaje y el detalle de las misiones abiertas. El modal muestra el error y el panel lateral se refresca.

Acciones recomendadas:

- Si la misión está `EN_CURSO`, espere el cierre desde la PWA de terreno.
- Si la misión está `DESPACHADA` o `PLANIFICADA`, coordine su ejecución o cancelación.
- Las misiones históricas en estado `RECHAZADA` son terminales y no requieren intervención adicional; si todas las misiones fueron rechazadas, despache y complete una misión de reemplazo.

Si el incidente no registra ninguna misión `COMPLETADA` o `CANCELADA`, la API responde `409 Conflict` con `codigo: 'INCIDENTE_SIN_MISIONES_EFECTIVAS'`.

### 4.4 Incidente ya resuelto o cerrado

Si el incidente ya está `RESUELTO` o `NO_ABORDABLE`, la API responde `409 Conflict`. El incidente no puede reabrirse desde esta acción.

### 4.5 Sin permiso

Si el usuario no posee `incidentes:kanban`, la API responde `403 Forbidden` y la acción no se muestra en la interfaz.

---

## 5. Comportamiento en Tiempo Real

La resolución se propaga por WebSocket a las salas operativas:

- `sala:encargados`
- `encargado`
- `mapa`
- Salas de las unidades asociadas (`patrulla:{id}` y/o `cuadrilla:{id}`) para reflejar en terreno el estado `RESUELTO` en modo solo lectura.

Otras sesiones del Centro de Mando verán la tarjeta moverse a **Resuelto** sin recargar la página y el panel lateral mostrará la fecha de cierre. El dashboard de KPIs también se actualiza automáticamente.

---

## 6. Relación con Otras Historias

| Historia | Relación |
|---|---|
| **HU-68** | El cierre de la misión de cuadrilla deja el incidente en `EN_ATENCION`. No lo resuelve automáticamente. |
| **HU-39** | El informe de verificación y cierre puede declarar el caso `NO_ABORDABLE` o solicitar cuadrilla. Si solicita cuadrilla, el caso avanza a `EN_ATENCION`. |
| **HU-41** | El rechazo de una misión devuelve el incidente a `VERIFICANDO` o `REPORTADO`, por lo que no debe estar en `EN_ATENCION` al momento de resolver. |
| **HU-18** | Los contadores de KPIs reflejan el paso de `EN_ATENCION` a `RESUELTO`. |
| **HU-15** | El tablero Kanban muestra la tarjeta en la columna **Resuelto** tras la confirmación. |

---

## 7. Problemas Frecuentes

| Situación | Causa probable | Acción |
|---|---|---|
| El botón **Resolver incidente** está deshabilitado | Existen misiones abiertas | Revise el listado de misiones abiertas en la barra de resolución. |
| No aparece el botón y se muestra un aviso | El incidente no tiene misiones tácticas registradas | Despache y cierre al menos una misión antes de resolver. |
| La API responde `409` al confirmar | Una misión cambió de estado entre la revisión y la confirmación, o el incidente no tiene misiones | Actualice el panel y vuelva a intentar cuando exista al menos una misión y todas estén cerradas. |
| No aparece la acción | El usuario no tiene `incidentes:kanban` o el incidente no está en `EN_ATENCION` | Verifique el permiso y la columna del incidente. |
| La tarjeta no se mueve en otra sesión | Problema de conexión WebSocket | Use **Actualizar** o recargue la página. |
| El incidente ya no aparece en En Atención | Fue resuelto por otro usuario | Consulte la columna **Resuelto**. |

---

## 8. Criterios de Aceptación Cubiertos

- Acción o mecanismo habilitado desde la columna **En Atención** hacia **Resuelto**.
- Validación estricta en backend: solo se resuelve si existe al menos una misión efectiva `COMPLETADA` o `CANCELADA` y ninguna misión activa; las misiones históricas `RECHAZADA` no bloquean y en caso contrario responde `409 Conflict`.
- Persistencia de `estado = 'RESUELTO'` y `fecha_cierre = CURRENT_TIMESTAMP`, visible en el detalle del incidente.
- Emisión de `incidente:actualizado` con `nuevoEstado: 'RESUELTO'` a las salas operativas de mando y a las salas de las unidades asociadas.
- Endpoint `PATCH /api/incidentes/{id}` protegido por `incidentes:kanban`.
