# Manual de Usuario: Editar Evento ATP (H64)

> **Módulo:** Administración y Gestión Territorial / Eventos ATP  
> **Historia de Usuario:** H64 — Editar datos, nivel de alerta y estado de un Evento ATP  
> **Rol Destinatario:** Administrador Municipal o usuario con permiso `eventos_atp:editar`  
> **Sistema:** SGRAI — Dirección de Gestión de Riesgos de Desastres, Municipalidad de Valdivia  
> **Ruta:** `/gestion/admin/eventos-atp/{id}/editar` (canónica `/admin/eventos-atp/{id}/editar`)

---

## 1. Objetivo

Permitir que el Administrador mantenga actualizado un **Evento de Alerta Temprana Preventiva (ATP)** cuando cambian las condiciones climáticas, la intensidad de la alerta o el alcance territorial, y decretar su **cierre oficial** cuando el evento comunal finaliza.

La edición permite modificar:

- Nombre y descripción.
- Tipo de amenaza.
- Nivel de alerta comunal.
- Fechas de inicio y término estimado.
- Delegaciones municipales involucradas.
- Estado: `ACTIVO` o transición explícita a `FINALIZADO`.

El código oficial `ATP-AAAA-####` es **inmutable**.

---

## 2. Acceso y permisos

| Acción | Permiso |
|---|---|
| Ver el catálogo y el detalle | `eventos_atp:leer` o Administrador |
| Editar un Evento ATP | `eventos_atp:editar` o Administrador |
| Vincular o desvincular entidades | `eventos_atp:vincular` |

La migración `104_evento_atp_edicion.ts` crea `eventos_atp:editar` y lo asigna al rol Administrador. Desde **Roles y Permisos** puede concederse a otros perfiles. La acción **Eliminar Evento ATP** (baja lógica H63, permiso `eventos_atp:eliminar`) convive en el listado y el detalle con **Editar Evento ATP** y solo está disponible para usuarios con ese permiso.

Si el usuario no posee el permiso, la pantalla muestra **“Acceso Restringido”**. La API responde `401` sin sesión y `403` sin permiso.

---

## 3. Cómo ingresar al formulario

1. Inicie sesión como Administrador o con el permiso `eventos_atp:editar`.
2. Ingrese a `/gestion/admin/eventos-atp`.
3. Localice el Evento ATP en la tabla.
4. En **Acciones**, pulse **Editar**.
   - También puede abrir el detalle y pulsar **Editar Evento ATP**.
5. El formulario se abre precargado con los datos actuales.

La ruta directa es:

```text
/gestion/admin/eventos-atp/{id}/editar
```

---

## 4. Campos editables

### 4.1 Identificación y clasificación

- **Código identificador:** visible y deshabilitado. Es inmutable.
- **Nombre del evento:** obligatorio, 3 a 150 caracteres.
- **Descripción:** obligatoria, 10 a 2.000 caracteres.
- **Tipo de amenaza:** meteorológica, marejadas, remoción en masa, inundación, incendio forestal, sísmica u otro.
- **Nivel de alerta:** Verde, Amarilla o Roja.

### 4.2 Vigencia

- **Fecha y hora de inicio:** obligatoria.
- **Fecha y hora estimada de término:** obligatoria y debe ser igual o posterior al inicio.
- La fecha de término es estimada mientras el evento está `ACTIVO`.

### 4.3 Alcance territorial

- Seleccione una o varias delegaciones.
- Si no selecciona ninguna, el evento queda con **alcance comunal centralizado**.
- Puede usar **Seleccionar todas** o **Limpiar selección**.

---

## 5. Guardar cambios sin cerrar el evento

1. Modifique los campos necesarios.
2. Verifique que el estado esté en **Activo**.
3. Pulse **Guardar cambios**.
4. El sistema muestra un toast de éxito y vuelve al detalle del evento.
5. Los cambios quedan auditados con:
   - `actualizado_en = CURRENT_TIMESTAMP`;
   - `actualizado_por_id = usuario.id`.

---

## 6. Cerrar oficialmente el evento

El cierre es una transición explícita e irreversible desde este formulario.

1. En **Estado del evento**, seleccione **Finalizar Evento ATP**.
2. Se abre el modal **Finalizar Evento ATP** con:
   - código y nombre del evento;
   - advertencia de que no admitirá nuevas vinculaciones;
   - confirmación de que las asociaciones históricas se conservan;
   - campo obligatorio **Fecha y hora real de término**.
3. Ingrese la fecha y hora real. Debe ser igual o posterior a la fecha de inicio.
4. Pulse **Confirmar cierre**.
5. El evento pasa a `FINALIZADO`, se muestra la notificación de éxito y el sistema redirige automáticamente al **detalle del evento** (`/gestion/admin/eventos-atp/{id}`), donde queda en modo solo lectura.

### Si cancela el modal

El estado vuelve a **Activo** y no se guarda ningún cambio.

### Después del cierre

- El evento deja de aparecer como opción para nuevas vinculaciones en H60.
- Las entidades ya vinculadas mantienen su `evento_atp_id`.
- El evento sigue visible en el listado y detalle con estado `FINALIZADO`.
- No se permite reabrirlo desde este formulario.

### Capturas de referencia

Las capturas del flujo se almacenan en `./assets/H64-editar-evento-atp/`:

- Acción **Editar** en el listado de Eventos ATP.
- Formulario precargado con los datos vigentes.
- Modal **Finalizar Evento ATP** con fecha real de término.
- Detalle del evento en estado `FINALIZADO` tras la redirección.

---

## 7. Evento en solo lectura

Si el evento ya está `FINALIZADO` o `CANCELADO`:

- El formulario muestra una advertencia.
- Los campos quedan deshabilitados.
- No aparece el botón de guardar.
- Solo se ofrece **Volver al detalle**.

---

## 8. Tiempo real

Después de una edición exitosa, el backend emite `evento_atp:actualizado` a las salas:

- `admin`
- `encargado`
- `supervisor`
- `mapa`

El listado, el detalle y los selectores de Eventos ATP se actualizan sin recargar la página. Si el evento se finaliza, desaparece de los selectores de vinculación activa.

---

## 9. Mensajes de error

| Situación | Comportamiento |
|---|---|
| Sin sesión | `401` o redirección al inicio de sesión |
| Sin `eventos_atp:editar` | Acceso Restringido / `403` |
| Evento inexistente | `404` |
| Evento ya finalizado o cancelado | `409` con código `EVENTO_ATP_NO_EDITABLE` |
| Cierre sin fecha real | Error de validación en el modal |
| Fecha de término anterior al inicio | Error de validación en el formulario |
| Delegación inexistente o inactiva | `400` con mensaje del servidor |
| Código enviado en la edición | `400`; el código es inmutable |
| Error de red o servidor | Toast y aviso en el formulario |

---

## 10. Documentos relacionados

- [H60 — Vincular entidades a Eventos ATP](./H60-vincular-evento-atp.md)
- [H61 — Crear Evento ATP](./H61-crear-evento-atp.md)
- [H62 — Listado de Eventos ATP](./H62-listado-eventos-atp.md)
- H63 — Eliminar Evento ATP (se integrará en una rama independiente)
- [Casos de prueba QA H64](../qa/HU64_EDITAR_EVENTO_ATP_CASOS_DE_PRUEBA.md)
- Contrato de API: `api/docs/api/eventos-atp.md`
