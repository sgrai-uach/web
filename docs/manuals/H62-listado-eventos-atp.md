# Manual de Usuario: Listado de Eventos ATP (H62)

> **Módulo:** Administración y Gestión Territorial / Eventos ATP  
> **Historia de Usuario:** H62 — Listado de Eventos ATP con resumen de entidades  
> **Roles Destinatarios:** Administrador y Encargado del Centro de Mando  
> **Sistema:** SGRAI — Dirección de Gestión de Riesgos de Desastres, Municipalidad de Valdivia  
> **Rutas:** `/gestion/admin/eventos-atp` y `/admin/eventos-atp`

---

## 1. Objetivo

Permitir que el Administrador y el Encargado del Centro de Mando consulten el catálogo de **Eventos de Alerta Temprana Preventiva (ATP)**, monitoreen su vigencia y revisen, sin salir del listado, el volumen de entidades asociadas a cada evento:

- Incidentes.
- Eventos de prevención.
- Operativos de recuperación.
- Eventos de asistencia social.

El listado es de consulta general. La vinculación y desvinculación de entidades se realiza en la página de detalle de H60. Desde H63, el Administrador puede dar de baja lógicamente un Evento ATP desde la columna **Acciones** del listado o desde el detalle.

---

## 2. Acceso y seguridad

### Permiso requerido

H62 incorpora el permiso **`eventos_atp:leer`**. La migración `089_evento_atp_lectura.ts` lo crea y lo asigna a:

- Rol **Administrador**.
- Rol **Encargado del Centro de Mando** (`ENCARGADO`).
- Rol **Supervisor** (`SUPERVISOR`).

Esta asignación es parte de los criterios de aceptación de H62 y no una configuración opcional.

El rol Administrador accede automáticamente. Los demás perfiles requieren el permiso explícito. Desde **Roles y Permisos** puede asignarse `eventos_atp:leer` a otros roles sin modificar código.

### Comportamiento ante acceso denegado

Si un usuario navega directamente a la ruta sin permiso, el sistema muestra la pantalla **“Acceso Restringido”** con el mensaje:

> “Se requiere el permiso 'eventos_atp:leer', el permiso 'eventos_atp:vincular' o el rol Administrador para consultar el catálogo y el resumen de Eventos ATP.”

La API responde `401` sin autenticación y `403` sin permiso.

### Ingreso desde el Centro de Mando

En la cabecera del Centro de Mando, el botón **Eventos ATP** abre directamente este catálogo. La creación se realiza desde el botón **+ Nuevo Evento ATP** del listado o desde **Nuevo Evento → Nuevo Evento ATP** cuando el usuario posee `eventos_atp:crear`.

### Separación de permisos

| Acción | Permiso |
|---|---|
| Ver listado, detalle y resumen | `eventos_atp:leer`, `eventos_atp:vincular` o Administrador |
| Crear Evento ATP | `eventos_atp:crear` |
| Vincular o desvincular entidades | `eventos_atp:vincular` |
| Dar de baja un Evento ATP | `eventos_atp:eliminar` o Administrador |

---

## 3. Listado de Eventos ATP

Al ingresar a `/gestion/admin/eventos-atp` se muestra una tabla con:

| Columna | Contenido |
|---|---|
| Evento | Código oficial `ATP-AAAA-####` y nombre del fenómeno |
| Clasificación | Tipo de amenaza y badge de nivel de alerta |
| Vigencia | Fecha y hora de inicio y término |
| Estado | Activo, Finalizado o Cancelado |
| Delegaciones | Delegaciones afectadas o “Comunal centralizado” |
| Entidades | Total de entidades vinculadas |
| Acciones | Enlaces “Ver detalle” y “Editar” (este último para eventos activos y usuarios con `eventos_atp:editar`) |

La tabla se ordena por fecha de inicio descendente.

---

## 4. Filtros

### Estado

Permite seleccionar:

- Activo.
- Finalizado.
- Todos.

Por defecto se muestran todos los eventos. La opción Activo permite restringir a las alertas vigentes.

### Tipo de amenaza

Filtra por una de las amenazas homologadas de H61: meteorológica, marejadas, remoción en masa, inundación, incendio forestal, sísmica u otro.

### Vigencia desde / hasta

Filtra eventos cuya **vigencia se superpone** con el rango seleccionado. Es decir, aparecen los eventos que estuvieron vigentes en algún momento del período, aunque hayan comenzado antes o finalizado después.

Esta semántica es la adecuada para monitorear alertas comunales vigentes.

### Búsqueda

Busca por código o nombre del evento sin distinguir mayúsculas.

### Chips y limpieza

Los filtros activos se muestran como chips removibles. El botón **Limpiar filtros** restablece el estado a “Todos” y elimina amenaza, fechas y búsqueda.

### Persistencia en la URL

Los filtros y la paginación se reflejan en la URL:

```text
/gestion/admin/eventos-atp?estado=TODOS&tipoAmenaza=METEOROLOGICA&fechaDesde=2026-05-01&busqueda=frontal&page=1&limit=10
```

Al recargar o compartir el enlace se conservan los criterios aplicados.

---

## 5. Drawer de resumen

Al hacer clic sobre una fila, o al presionar `Enter` o `Espacio` con la fila enfocada, se abre un drawer lateral con:

- Código y nombre del evento.
- Estado y nivel de alerta.
- Tipo de amenaza.
- Fechas de inicio y término.
- Delegaciones afectadas o alcance comunal.
- Descripción.
- Contadores de entidades asociadas:
  - Incidentes.
  - Eventos de prevención.
  - Operativos de recuperación.
  - Eventos de asistencia social.
  - Total de entidades.

El drawer se cierra con el botón **Cerrar**, con la tecla `Escape` o haciendo clic fuera del panel.

### Ver detalle completo

El botón **Ver detalle** de la tabla y el enlace **Ver detalle completo** del drawer navegan a la página de detalle H60, donde se pueden vincular o desvincular entidades según los permisos del usuario. Este enlace también está disponible en la columna **Acciones** de la tabla.

---

## 6. Estado vacío

Si no existen eventos para los filtros aplicados, se muestra el componente institucional **EmptyState** con el mensaje **“Sin eventos coincidentes”** y la acción **Limpiar filtros**.

Si el catálogo está completamente vacío, se muestra **“Aún no hay Eventos ATP registrados”**. Los usuarios con `eventos_atp:crear` ven además el botón **+ Nuevo Evento ATP**.

La API responde `200` con `data: []` y `total: 0`; nunca `404`.

---

## 7. Paginación

El listado usa el contrato H34:

- `page`.
- `limit`.
- `total`.
- `totalPages`.

El pie de tabla permite cambiar de página y la cantidad de eventos por página (10, 20 o 50).

---

## 8. Mensajes de error

| Situación | Comportamiento |
|---|---|
| Sin sesión | Redirección a inicio de sesión o `401` en la API |
| Sin `eventos_atp:leer` ni `eventos_atp:vincular` | Pantalla “Acceso Restringido” / `403` |
| Error de red o servidor | Aviso de error en el listado |
| Evento inexistente en el resumen | `404` en la API |
| UUID inválido | `400` en la API |

---

## 9. Reglas de los contadores

Los contadores se calculan desde la columna `evento_atp_id` de:

- `incidente`.
- `evento_prevencion`.
- `recuperacion`.
- `evento_asistencia_social`.

Se excluyen registros de prevención inactivos o eliminados lógicamente, así como recuperaciones y asistencias sociales eliminadas lógicamente. El total es la suma de los cuatro contadores.

El endpoint de resumen usa consultas de agregación fijas, sin una consulta por entidad.

---

## 10. Documentos relacionados

- [H60 — Vincular entidades a Eventos ATP](./H60-vincular-evento-atp.md)
- [H61 — Crear Evento ATP](./H61-crear-evento-atp.md)
- [H63 — Eliminar Evento ATP](./H63-eliminar-evento-atp.md)
- [H64 — Editar Evento ATP](./H64-editar-evento-atp.md)
- [Casos de prueba QA H62](../qa/HU62_LISTADO_EVENTOS_ATP_CASOS_DE_PRUEBA.md)
- Contrato de API: `api/docs/api/eventos-atp.md`
- Arquitectura: `web/docs/architecture/eventos-atp.md`
