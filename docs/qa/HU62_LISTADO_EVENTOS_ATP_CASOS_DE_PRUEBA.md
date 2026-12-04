# Casos de Prueba Web — HU-62 Listado de Eventos ATP

> **Historia:** H62 — Listado de Eventos ATP con resumen de entidades  
> **Repositorio:** `sgrai-web`  
> **Rama:** `feature/h62-listado-eventos-atp`

## Alcance del issue

H62 incorpora el permiso `eventos_atp:leer` y lo asigna formalmente al rol **Administrador** y al **Encargado del Centro de Mando**. Esta asignación es parte de los criterios de aceptación de la historia, no una configuración opcional.

La lectura queda separada de la creación (`eventos_atp:crear`). Se acepta `eventos_atp:leer` o `eventos_atp:vincular`, este último por compatibilidad con los selectores y paneles del contrato H60.

## Preparación

1. Iniciar sesión como Administrador.
2. Verificar que exista al menos un Evento ATP activo con entidades vinculadas y otro sin entidades.
3. Verificar el rol Encargado con `eventos_atp:leer`.
4. Tener disponible un usuario sin `eventos_atp:leer` ni `eventos_atp:vincular`.

## Casos de prueba

### CP-WEB-H62-01 — Acceso del Administrador

- **Dado** un Administrador autenticado,
- **cuando** navega a `/gestion/admin/eventos-atp`,
- **entonces** ve el listado y no ve “Acceso Restringido”.

### CP-WEB-H62-02 — Acceso del Encargado

- **Dado** un Encargado con `eventos_atp:leer`,
- **cuando** navega al listado,
- **entonces** ve la tabla de Eventos ATP.

### CP-WEB-H62-03 — Acceso denegado

- **Dado** un usuario sin `eventos_atp:leer` ni `eventos_atp:vincular`,
- **cuando** navega directamente al listado,
- **entonces** ve la pantalla “Acceso Restringido”,
- **y** el mensaje menciona ambos permisos,
- **y** no se dispara la consulta al listado.

### CP-WEB-H62-04 — Columnas de la tabla

- **Cuando** se carga el listado,
- **entonces** se muestran las columnas Código, Nombre, Tipo de amenaza, Nivel de alerta, Inicio, Término, Estado, Delegaciones afectadas y Entidades.
- **Y** el nivel de alerta se muestra como badge temático: Alerta Verde, Alerta Amarilla o Alerta Roja.
- **Y** un evento sin delegaciones muestra “Comunal centralizado”.

### CP-WEB-H62-05 — Filtro por estado

- **Cuando** se selecciona Activo, Finalizado o Todos,
- **entonces** la tabla se actualiza y la página vuelve a 1.
- **Y** el filtro queda reflejado en la URL.

### CP-WEB-H62-06 — Filtro por amenaza

- **Cuando** se selecciona un tipo de amenaza,
- **entonces** la tabla solo muestra eventos de ese tipo.

### CP-WEB-H62-07 — Filtro por vigencia

- **Cuando** se selecciona “Vigencia desde” y “Vigencia hasta”,
- **entonces** se muestran los eventos cuya vigencia se superpone con el rango.
- **Y** un evento que comenzó antes del rango pero sigue vigente aparece.
- **Y** el filtro queda reflejado en la URL.

### CP-WEB-H62-08 — Búsqueda

- **Cuando** se escribe un código o nombre en el buscador,
- **entonces** la tabla se filtra sin distinguir mayúsculas.

### CP-WEB-H62-09 — Chips de filtros

- **Dado** filtros activos,
- **entonces** se muestran chips removibles.
- **Y** al quitar un chip se actualiza el listado.
- **Y** “Limpiar filtros” restablece estado “Todos” y elimina los demás criterios.

### CP-WEB-H62-10 — Persistencia en URL

- **Dado** un conjunto de filtros aplicados,
- **cuando** se recarga la página,
- **entonces** los filtros y la página se conservan desde `URLSearchParams`.

### CP-WEB-H62-11 — Drawer de resumen

- **Cuando** se hace clic sobre una fila,
- **entonces** se abre el drawer lateral.
- **Y** muestra los datos del evento.
- **Y** muestra los contadores de incidentes, prevención, recuperaciones y asistencia social.
- **Y** muestra el total de entidades.
- **Y** el enlace “Ver detalle completo” apunta a `/gestion/admin/eventos-atp/{id}`.

### CP-WEB-H62-12 — Accesibilidad del drawer

- **Cuando** el drawer está abierto,
- **entonces** se cierra con `Escape`, con el botón Cerrar y con clic en el backdrop.
- **Y** la fila se puede activar con `Enter` o `Espacio`.

### CP-WEB-H62-13 — Drawer sin entidades

- **Dado** un evento sin entidades,
- **entonces** los cuatro contadores y el total muestran `0`.

### CP-WEB-H62-14 — Error del resumen

- **Dado** un fallo al cargar el resumen,
- **entonces** el drawer muestra un aviso de error.
- **Y** el botón “Reintentar” vuelve a consultar el endpoint.

### CP-WEB-H62-15 — Estado vacío con filtros

- **Dado** un conjunto de filtros sin coincidencias,
- **entonces** se muestra el `EmptyState` institucional con “Sin eventos coincidentes”.
- **Y** la acción “Limpiar filtros” restablece el listado.

### CP-WEB-H62-16 — Estado vacío sin registros

- **Dado** un catálogo sin Eventos ATP,
- **entonces** se muestra “Aún no hay Eventos ATP registrados”.
- **Y** el botón “+ Nuevo Evento ATP” solo aparece con `eventos_atp:crear`.

### CP-WEB-H62-17 — Paginación

- **Cuando** se cambia de página o de límite,
- **entonces** la tabla se actualiza.
- **Y** `page` y `limit` se reflejan en la URL.

### CP-WEB-H62-18 — Enlace al detalle completo

- **Cuando** se hace clic en “Ver detalle completo” en la tabla o en el drawer,
- **entonces** se navega a la página H60 correspondiente,
- **y** no se abre el drawer por propagación del clic.

### CP-WEB-H62-19 — Separación de permisos

- **Dado** un usuario con `eventos_atp:leer` pero sin `eventos_atp:crear`,
- **entonces** no ve el botón “+ Nuevo Evento ATP”.
- **Dado** un usuario con `eventos_atp:leer` pero sin `eventos_atp:vincular`,
- **entonces** puede consultar el detalle, pero no ve acciones de vinculación.

### CP-WEB-H62-20 — Navegación y menú

- **Cuando** el usuario tiene `eventos_atp:leer`,
- **entonces** la entrada “Eventos ATP” aparece en la navegación y en el panel de administración.

## Pruebas automatizadas

```bash
npm run test
npx tsc --noEmit
npm run lint
npm run build
```

Casos cubiertos con Vitest y Testing Library:

- Render de filtros y tabla.
- Badge de nivel de alerta.
- `EmptyState`.
- Apertura del drawer y render de contadores.
- Enlace al detalle completo.
- Persistencia de filtros en URL.
- Política fail-closed de permisos.
- Servicio de resumen.

No se agrega Playwright. La validación E2E se ejecuta manualmente en staging con esta checklist.
