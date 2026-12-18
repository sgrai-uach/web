# Manual de Usuario: Vinculación de Entidades a Eventos ATP (H60)

> **Módulo:** Administración y Gestión Territorial / Eventos ATP  
> **Historia de Usuario:** H60 — Vincular y desvincular incidentes, eventos de prevención, operativos de recuperación y casos de asistencia social a Eventos ATP  
> **Roles Destinatarios:** Administrador y Encargado (o usuario con permiso `eventos_atp:vincular`)  
> **Sistema:** SGRAI — Dirección de Gestión de Riesgos de Desastres, Municipalidad de Valdivia  
> **Rutas del Módulo:** `/admin/eventos-atp` y `/gestion/admin/eventos-atp` (listado, detalle y creación)

---

## 1. Objetivo de la Funcionalidad

Permitir que los equipos operativos agrupen bajo un mismo **Evento de Alerta Temprana Preventiva (ATP)** todas las entidades que se originan o se ejecutan en el contexto de un mismo fenómeno:

- **Incidentes** reportados por la ciudadanía o funcionarios.
- **Eventos de prevención** con patrulla verificadora o cuadrilla.
- **Operativos de recuperación** con familias e insumos asignados.
- **Casos de asistencia social** excepcional.

La vinculación es una relación **opcional** y **reversible**: una entidad puede vincularse, reasignarse a otro Evento ATP o desvincularse sin que se elimine su registro.

---

## 2. Acceso y Control de Seguridad (RBAC)

1. **Permiso principal:** `eventos_atp:vincular`.
2. **Permiso de creación:** `eventos_atp:crear` habilita el botón **“+ Nuevo Evento ATP”**. La creación se documenta en [H61 — Crear Evento ATP](./H61-crear-evento-atp.md).
3. **Permiso de lectura:** desde H62, el listado y el resumen requieren `eventos_atp:leer` o el rol Administrador. El detalle acepta `eventos_atp:leer` o `eventos_atp:vincular` por compatibilidad con H60. La migración `089_evento_atp_lectura.ts` asigna lectura al Administrador, Encargado del Centro de Mando y Supervisor. Ver [H62 — Listado de Eventos ATP](./H62-listado-eventos-atp.md).
4. **Asignación:** la migración `075_evento_atp_vinculacion.ts` crea `eventos_atp:vincular` y lo asigna a los roles **Administrador** y **Encargado**. Desde **Roles y Permisos** puede concederse a otros roles sin modificar código.
5. **Política *fail-closed*:** mientras la sesión o los permisos no estén resueltos, el sistema oculta los controles de vinculación. Fuera de un proveedor de sesión, el panel opera en modo solo lectura.
6. **Acceso al catálogo:** un usuario puede consultar el listado si cuenta con `eventos_atp:leer` o si es Administrador. Las acciones de escritura siguen exigiendo `eventos_atp:vincular`.
7. **Acceso denegado:** los endpoints responden `401` sin autenticación y `403` cuando falta el permiso requerido.

---

## 3. Catálogo y Detalle de Eventos ATP

### 3.1 Listado (`/gestion/admin/eventos-atp`)

La entrada **Eventos ATP** del panel de administración y de la barra lateral abre el catálogo con:

- Filtro por **Estado** (`ACTIVO`, `FINALIZADO`, `CANCELADO`). Por defecto se muestran los activos.
- Búsqueda por **código** o **nombre**.
- Columnas: código, nombre, amenaza, nivel de alerta, estado y **cantidad de entidades vinculadas**.
- Paginación y acción **Ver detalle**.

El botón **“+ Nuevo Evento ATP”** solo se muestra a usuarios con `eventos_atp:crear`.

### 3.2 Detalle (`/gestion/admin/eventos-atp/{id}`)

El detalle agrupa las entidades en cuatro secciones:

| Grupo | Entidades candidatas |
|---|---|
| Incidentes | Todos los incidentes registrados |
| Eventos de prevención | Todos los eventos de prevención |
| Operativos de recuperación | Todos los operativos de recuperación |
| Casos de asistencia social | Todos los casos sociales |

Cada sección distingue las entidades **ya vinculadas** de las disponibles y marca con `(otro evento ATP)` aquellas que pertenecen a un evento distinto.

**Selección en lote:**

1. Marque una o más entidades en cualquier grupo.
2. Pulse **Vincular seleccionados (N)** para vincularlas a este Evento ATP.
3. Pulse **Desvincular seleccionados** para quitar la relación.

El resultado informa cuántas entidades fueron reasignadas, no encontradas o no desvinculadas.

> **Eventos no activos:** cuando el Evento ATP está `FINALIZADO` o `CANCELADO`, el botón **Vincular seleccionados** queda deshabilitado y se muestra un aviso. La desvinculación sigue disponible para corregir asociaciones históricas.

---

## 4. Vinculación desde cada módulo

### 4.1 Drawer de incidente (Centro de Mando)

En el detalle de un incidente aparece el panel **Evento ATP** con:

- Selector de Eventos ATP **activos** para vincular o reasignar.
- El Evento ATP actualmente vinculado aparece **preseleccionado** en el selector con el formato `ATP-AAAA-#### · Nombre`.
- La opción vacía **“Sin Evento ATP vinculado”** se oculta mientras exista un vínculo; para quitarlo se usa **Desvincular**.
- Botón **Vincular Evento ATP** o **Reasignar Evento ATP** si ya tiene uno. La reasignación se habilita solo al elegir un Evento ATP distinto y activo.
- Botón **Desvincular** cuando existe una vinculación.
- Código ATP resuelto (`ATP-AAAA-####`) y avisos de éxito o error.

Si el Evento ATP actual ya no está `ACTIVO` o no aparece en el catálogo cargado, se muestra igualmente como opción actual con su estado (`FINALIZADO` o `CANCELADO`). Nunca se muestra el UUID como etiqueta.

Al cambiar el vínculo se refrescan el detalle del incidente, el tablero Kanban y sus indicadores cuando existe un filtro por Evento ATP activo.

### 4.2 Detalle de asistencia social

La ficha del caso de asistencia social incorpora el mismo panel, permitiendo vincular o desvincular el caso desde su ficha técnica (no en la vista previa de creación). Al confirmar, se actualiza la ficha y se recarga la bandeja social.

### 4.3 Drawer de evento de prevención

El detalle de un evento de prevención incorpora el panel de vinculación. Al cambiar el vínculo se refresca el listado y el evento seleccionado.

### 4.4 Drawer de operativo de recuperación

El detalle de un operativo de recuperación incorpora el panel de vinculación. Al confirmar, se recarga el detalle y el listado de operativos.

### 4.5 Creación de prevención y recuperación

Los formularios de **nuevo evento de prevención** y **nuevo operativo de recuperación** incluyen el selector opcional **Evento ATP**. Si se deja vacío, la entidad se crea sin vinculación. Al finalizar el registro o cerrar el modal, la selección se reinicia automáticamente para el siguiente ingreso.

---

## 5. Reglas de Negocio

1. Solo pueden vincularse entidades a un Evento ATP en estado **ACTIVO**. Si el evento está `FINALIZADO` o `CANCELADO`, la API responde `409` y la interfaz deshabilita la acción de vinculación.
2. El selector solo ofrece Eventos ATP `ACTIVO` como nuevos destinos. El evento actualmente vinculado se muestra aunque esté fuera del catálogo o no esté `ACTIVO`, para preservar la trazabilidad.
3. La **reasignación** entre eventos está permitida y se informa en la respuesta (`reasignadas`). Mientras el evento actual siga seleccionado, el botón **Reasignar** permanece deshabilitado.
4. **Desvincular** significa establecer `evento_atp_id = NULL`; nunca elimina el registro.
5. Solo se desvinculan entidades que pertenecen al Evento ATP indicado; el resto se reporta en `noDesvinculadas`.
6. Los identificadores inexistentes se reportan en `noEncontradas` sin abortar la operación.
7. Cada operación emite el evento WebSocket **`evento_atp:vinculado`** con la acción `VINCULADO` o `DESVINCULADO`, solo si hubo filas modificadas.
8. La operación es transaccional: o se actualizan todas las entidades seleccionadas o no se aplica ningún cambio.

---

## 6. Filtros por Evento ATP

El filtro se envía como `eventoAtpId` a la API y se combina con el resto de criterios:

| Vista | Ubicación | Comportamiento |
|---|---|---|
| **Kanban de incidentes** | Centro de Incidentes | Restringe las columnas a los incidentes vinculados al evento seleccionado. |
| **Asistencia social** | Bandeja social | Filtro con chip removible; recarga la bandeja al cambiar y en tiempo real. |
| **Misiones** | Modal/listado de misiones del Centro de Mando | Filtra misiones cuyo incidente, prevención o recuperación de origen pertenece al ATP; se actualiza al recibir `evento_atp:vinculado`. |
| **Eventos de prevención** | Pestaña de prevención | Filtra por Evento ATP además de delegación y estado; el chip muestra `ATP-AAAA-#### · Nombre` y sincroniza `eventoAtpId` en la URL. |
| **Operativos de recuperación** | Pestaña de recuperación | Filtra por Evento ATP además de delegación, estado y fechas; incluye chip removible y **Limpiar filtros**. |

Los filtros activos se muestran como chips removibles, permiten limpiar cada criterio o restablecer todos, y las vistas se refrescan cuando el backend emite `evento_atp:vinculado`.

---

## 7. Tiempo Real

- El backend emite `evento_atp:vinculado` a las salas `encargado`, `sala:encargados`, `supervisor` y `mapa` mediante una única emisión multi-sala, evitando notificaciones duplicadas.
- El tablero Kanban, la bandeja de asistencia social, la vista de prevención y la vista de recuperación escuchan el evento y refrescan sus datos.
- Si el Kanban tiene un filtro por Evento ATP activo, un incidente creado por WebSocket no se inserta localmente: se recarga el tablero filtrado desde la API.
- El detalle del Evento ATP también puede recargarse al recibir cambios de vinculación.

---

## 8. Mensajes de Error Frecuentes

| Situación | Mensaje / Código |
|---|---|
| Sin sesión | `401` — Sesión no válida o no autenticada |
| Sin permiso | `403` — Se requiere el permiso `eventos_atp:vincular` |
| Evento ATP inexistente | `404` — El Evento ATP indicado no existe |
| Evento ATP no activo | `409` — El Evento ATP no está ACTIVO |
| Sin entidades seleccionadas | `400` — Debe indicar al menos una entidad |
| UUID inválido | `400` — Parámetros de consulta o cuerpo inválidos |
| Servidor no disponible | `500` — Error interno al procesar la vinculación |

---

## 9. Consideraciones Operativas

- La desvinculación está permitida incluso para Eventos ATP finalizados o cancelados, para corregir asociaciones históricas.
- Las vistas de listado, detalle y creación están replicadas bajo `/admin/...` y `/gestion/admin/...` para ambos paneles.
- El código ATP se muestra como `ATP-AAAA-####`; si el panel no lo recibe en el payload, lo resuelve consultando el detalle del evento.
- Los cambios de vínculo se reflejan en el catálogo, el detalle y los listados operativos sin recargar la página.

---

## 10. Documentos Relacionados

- [H61 — Crear Evento ATP](./H61-crear-evento-atp.md)
- [H62 — Listado de Eventos ATP](./H62-listado-eventos-atp.md)
- [H64 — Editar Evento ATP](./H64-editar-evento-atp.md)
- [Casos de prueba QA H60](../qa/HU60_VINCULAR_EVENTO_ATP_CASOS_DE_PRUEBA.md)
- Contrato de API: `api/docs/api/eventos-atp.md`
- Migraciones: `072_evento_atp_base.ts`, `075_evento_atp_vinculacion.ts` y `089_evento_atp_lectura.ts`
