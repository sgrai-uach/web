# Manual de Usuario: Supervisión de Misiones Tácticas (H48)

> **Módulo:** Dashboard Estratégico y Supervisión Operativa  
> **Historia de Usuario:** H48 — Vista de lista de misiones (Supervisor)  
> **Rol Destinatario:** Supervisor Estratégico (usuarios autenticados con permiso `misiones:leer`)  
> **Sistema:** SGRAI — Dirección de Gestión de Riesgos de Desastres, Municipalidad de Valdivia  
> **Ruta del Módulo:** `/gestion/supervisor/misiones`  

---

## 1. Objetivo de la Funcionalidad

Permitir al **Supervisor Estratégico** consultar de forma consolidada y en modalidad estricta de **solo lectura** todas las misiones tácticas desplegadas en la comuna (verificación, atención con cuadrilla, prevención, recuperación y asistencia social), su estado de ejecución, unidad asignada e informes técnicos emitidos en terreno, sin intervenir en el mando táctico.

---

## 2. Control de Acceso RBAC y Modo Solo Lectura

1. **Permiso requerido (`misiones:leer`):**
   - El acceso a `/gestion/supervisor/misiones` y a los endpoints `GET /api/misiones` y `GET /api/misiones/{id}` está protegido mediante RBAC por el permiso `misiones:leer`.
   - Si una cuenta sin este permiso intenta abrir la vista, el sistema bloquea el acceso mostrando la pantalla institucional **Acceso Restringido**.
2. **Solo lectura estricta:**
   - La interfaz no incluye botones ni controles para despachar, reasignar, editar, cancelar o cerrar misiones.

---

## 3. Pasos para Consultar e Inspeccionar Misiones

### Paso 1: Ingresar al Listado de Supervisión
1. Inicie sesión en SGRAI con una cuenta autorizada (ej. `supervisor@valdivia.cl`).
2. En la barra lateral, ubique el grupo **Estratégico** y seleccione **Supervisión de Misiones** (o acceda desde la tarjeta **Supervisión de Misiones** en `/gestion`).

### Paso 2: Filtrar y Buscar Misiones (Estándar H34 + H51)
1. Utilice la barra homogénea de filtros (`BarraFiltrosSupervisor`, estándar H51) sincronizada con la URL:
   - **Búsqueda libre:** busque por código de misión (`MIS-...`), código de incidente, nombre de evento, unidad asignada o descripción (con *debounce* automático).
   - **Delegación Municipal:** filtre por delegación territorial (`delegacionId`).
   - **Estado:** `Planificada`, `Despachada`, `En Curso`, `Completada`, `Cancelada` o `Rechazada`.
   - **Rango de fechas (`Desde` / `Hasta`):** acote las misiones por fecha de creación en zona horaria de Chile (`America/Santiago`).
   - **Evento ATP:** filtre por una contingencia de Alerta Temprana Preventiva activa.
   - **Tipo de Misión:** `Verificación en Terreno`, `Atención con Cuadrilla`, `Mitigación y Prevención`, `Recuperación y Despeje` o `Asistencia Social (FIBE)`.
2. Para restablecer todos los criterios con un clic, utilice el botón **Limpiar Filtros**. Puede copiar la URL del navegador para compartir la vista exactamente con los filtros aplicados.
3. Utilice los controles de paginación al pie de la tabla para navegar entre páginas o cambiar la cantidad de registros por página (`10`, `20`, `50`).

### Paso 3: Inspeccionar el Detalle Completo en el Drawer Lateral
1. Haga clic sobre cualquier fila de la tabla (o en el botón **Ver detalle**).
2. Se desplegará el panel lateral derecho (**Solo lectura**) con:
   - **Cabecera:** código oficial, tipo, estado, prioridad y fechas de creación, inicio y cierre.
   - **Justificación de rechazo** (cuando la misión esté en estado `Rechazada`).
   - **Contexto operativo:** incidente, punto crítico preventivo u operativo de recuperación asociado.
   - **Unidad y recursos asignados:** cuadrilla o patrulla verificadora y su dotación/recursos.
   - **Bitácora cronológica de hitos (`mision_hito`):** historial de eventos desde el despacho hasta el cierre.
   - **Informes técnicos (`reporte_terreno`) y evidencias:** reportes de evaluación, verificación y cierre de cuadrilla con sus archivos adjuntos.
3. Para cerrar el panel, presione **Cerrar detalle**, el botón `X` o la tecla `Esc`.

---

## 4. Casos Especiales y Mensajes del Sistema

- **Sin misiones coincidentes (`EmptyState`):** Si los filtros aplicados no arrojan resultados, se mostrará el estado vacío institucional con la opción **Limpiar filtros**.
- **Misión sin reportes aún:** Si la misión recién fue despachada o sigue en curso sin informes emitidos, la sección de informes técnicos mostrará *"Sin reportes aún"*.
- **Acceso Restringido (`403`):** Si el permiso `misiones:leer` fue revocado, la vista mostrará el aviso de acceso denegado con enlace de regreso a `/gestion`.

---

## 5. Relación con Otros Repositorios

- **API Backend (`sgrai-api`):** Consume `GET /api/misiones` y `GET /api/misiones/{id}` (con validación RBAC `misiones:leer`) y recibe eventos en tiempo real vía Socket.io en la sala `supervisor`.
- **Terreno (`sgrai-pwa`):** Los hitos (`mision_hito`), rechazos con justificación e informes técnicos (`reporte_terreno`) registrados por patrullas y cuadrillas desde la PWA quedan visibles automáticamente en el drawer de supervisión.
