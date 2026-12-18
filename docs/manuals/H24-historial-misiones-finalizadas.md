# Manual de Usuario: H24 — Historial de Misiones Finalizadas e Informes Técnicos de Terreno

**Historia de Usuario:** H24 (Issue #60)  
**Rol destinatario:** Encargado de Centro de Mando / Operaciones (DGRD)  
**Roles con acceso:** Encargado, Supervisor y Administrador (permiso `misiones:leer`)  
**Módulo:** Centro de Mando Operativo (`/gestion/centro-incidentes`)  
**Permiso RBAC requerido:** `misiones:leer`

---

## 1. Objetivo

Permitir al Encargado consultar el historial de misiones finalizadas (`COMPLETADA`) y revisar el informe técnico de terreno completo de cada intervención, junto con su evidencia multimedia, para evaluar el resultado de la operación, verificar los daños constatados y definir acciones de seguimiento o derivación a Asistencia Social (H25 / Ficha FIBE).

---

## 2. Acceso a la vista

1. Ingrese a **Operaciones → Centro de Mando** (`/gestion/centro-incidentes`).
2. En el selector de vistas superior, presione **Historial / Misiones Finalizadas**.
3. La vista consulta exclusivamente misiones en estado `COMPLETADA`.
4. Si su perfil no posee el permiso `misiones:leer`, la pestaña no se muestra y, si accede por URL directa (`?vista=historial`), verá la pantalla **Acceso Restringido** sin redirección automática a otra vista.

![Pantalla de Acceso Restringido al intentar abrir el historial sin misiones:leer](./assets/h24-historial-misiones-finalizadas/05-acceso-restringido.png)

---

## 3. Tabla del historial

La tabla muestra una fila por misión finalizada con las siguientes columnas:

| Columna | Contenido |
|---|---|
| **Código de misión** | Código oficial (`MIS-AAAA-NNNN`) y título de la misión. |
| **Tipo de misión** | Verificación en terreno, Atención de cuadrilla, Operación preventiva, Recuperación de infraestructura o Asistencia social (FIBE). |
| **Incidente asociado** | Código del incidente (`INC-...`) cuando la misión proviene de un incidente formal. |
| **Unidad ejecutora** | Patrulla verificadora o cuadrilla operativa que ejecutó la misión. |
| **Fecha de inicio** | Inicio de operaciones en terreno, en hora local Chile (`America/Santiago`). |
| **Fecha de cierre** | Cierre formal de la misión, en hora local Chile. |
| **Funcionario evaluador** | Funcionario que emitió el último informe técnico de terreno (mayor versión del reporte). |
| **Acciones** | Botón **Ver informe** para abrir el detalle completo. |

Los registros se ordenan por fecha de cierre descendente, con desempate determinista, y se paginan de 10, 20 o 50 elementos por página.

![Tabla del historial de misiones finalizadas con filtros y columna de evaluador](./assets/h24-historial-misiones-finalizadas/01-historial-tabla.png)

---

## 4. Filtros disponibles

1. **Búsqueda textual:** código, título o descripción de la misión, incidente, evento de prevención, punto crítico, recuperación, Evento ATP y unidad ejecutora (patrulla o cuadrilla).
2. **Tipo de misión:** filtra por tipo táctico.
3. **Delegación:** selector por delegación territorial efectiva de la misión.
4. **Fecha de cierre desde / hasta:** rango inclusivo en hora local Chile. El rango máximo permitido es de 366 días. La interfaz valida el rango antes de consultar: si la fecha “Desde” es posterior a “Hasta”, se muestra el error, no se envía la petición y se ocultan la tabla y la paginación de la consulta anterior.
5. **Actualizar:** único botón de recarga del historial, ubicado en la barra de filtros.
6. **Limpiar filtros:** restablece búsqueda, tipo, delegación y fechas, manteniendo siempre el filtro `COMPLETADA`.

![Validación local de un rango de fechas inválido con la tabla oculta](./assets/h24-historial-misiones-finalizadas/02-validacion-rango-fechas.png)

---

## 5. Detalle del informe técnico final

Al presionar **Ver informe**, se abre el detalle de la misión. El bloque **Informes Técnicos y Reportes de Terreno** despliega el informe final con:

- **Resumen técnico** del siniestro o de las faenas ejecutadas.
- **Acciones realizadas** en terreno (si no existen, se muestra *"Sin acciones registradas."*).
- **Personas afectadas / damnificadas** (visible también en cierres de cuadrilla, incluso con valor `0`).
- **Daños estimados**.
- **Observaciones generales**.
- **Estado final del terreno** (`Controlado`, `Estable`, `Finalizado`, `Requiere seguimiento`, `Crítico` o `Inaccesible`).
- **Funcionario evaluador** y fecha de emisión.
- **Ficha FIBE** cuando el informe lo declare.
- **Materiales e insumos consumidos**, si corresponde a un cierre de cuadrilla (H68).

El detalle conserva la línea de tiempo de hitos (H23), la unidad ejecutora y los recursos asignados.

![Detalle del informe técnico final de cuadrilla con personas afectadas y acciones realizadas](./assets/h24-historial-misiones-finalizadas/04-detalle-informe-cuadrilla.png)

---

## 6. Galería de archivos y fotos adjuntas

Dentro del informe final, la sección **Evidencias y Documentación en Terreno** muestra las fotografías, videos y documentos PDF vinculados al `reporte_terreno`.

1. Haga clic en una miniatura para abrir el **visor previo (lightbox)**.
2. Las imágenes se amplían en pantalla completa.
3. Los videos se reproducen con controles y permiten descarga.
4. Los PDFs se visualizan en un visor embebido y permiten descarga.
5. Presione `Esc` o el botón **Cerrar visor de evidencia** para volver al informe.

---

## 7. Alerta de seguimiento social y derivación H25

Cuando el informe final de una misión `COMPLETADA` cumple alguna de estas condiciones:

- `requiereApoyoAdicional = true`, o
- registra `personasAfectadas > 0` (damnificados), o
- declara `requiereAsistenciaSocial = true` (Ficha FIBE),

se muestra un **banner destacado de seguimiento social** en la parte superior del detalle.

El banner indica los motivos constatados. El botón **Ver incidente y derivar (H25)** solo se muestra cuando el usuario cuenta simultáneamente con permiso para consultar el incidente (`incidentes:kanban` o `incidentes:leer`) y para derivar a Asistencia Social (`asistencia_social:crear`). Al usarlo, se cierra el detalle de la misión y se abre el drawer del incidente asociado, donde puede ejecutar la derivación según el manual [H25 — Derivar Asistencia Social](./H25-derivar-asistencia-social-post-incidente.md). Si el usuario puede ver el incidente pero no derivar, el banner informativo permanece visible sin ofrecer el CTA de derivación.

![Alerta de seguimiento social H25 en el detalle de una misión finalizada](./assets/h24-historial-misiones-finalizadas/03-alerta-social-h25.png)

> **Nota institucional:** la derivación formal se realiza exclusivamente mediante Ficha FIBE / DGRD. El sistema no contempla módulos de albergues ni derivaciones a DIDECO.

---

## 8. Casos especiales y mensajes esperados

| Situación | Comportamiento en pantalla | Acción recomendada |
|---|---|---|
| **Sin misiones finalizadas** | Estado vacío: *"No se encontraron misiones finalizadas"*. | Verificar que existan misiones cerradas o limpiar filtros. |
| **Filtros sin coincidencias** | Estado vacío con botón **Limpiar filtros**. | Ajustar búsqueda, tipo, delegación o rango de fechas. |
| **Rango de fechas inválido** | Mensaje de validación en español, sin nueva consulta y con tabla/paginación ocultas. Si se omitiera la UI, la API también rechaza el rango con `400`. | Corregir el rango (desde ≤ hasta, máximo 366 días). |
| **Sin permiso `misiones:leer` (`403`)** | Pantalla **Acceso Restringido**. | Solicitar al Administrador la asignación del permiso. |
| **Misión sin informe de terreno** | El detalle muestra *"Sin reportes aún"*. | Revisar la bitácora de la misión o la evidencia directa del incidente. |
| **Informe sin adjuntos** | Galería con mensaje *"Sin evidencias multimedia adjuntas"*. | Revisar si la unidad cargó evidencia durante la misión (HU-43). |
| **Error de red o servidor (`400`/`500`)** | Aviso con el mensaje informado por el servidor; la tabla y paginación anteriores se ocultan. | Corregir los filtros o reintentar mediante **Actualizar**. |

---

## 9. Relación con otros módulos y repositorios

- **`sgrai-api`:** `GET /api/misiones?estado=COMPLETADA` filtra `fechaDesde`/`fechaHasta` sobre `mision.fecha_cierre` en `America/Santiago` y ordena por `fechaCierre`; en listados activos o generales las mismas fechas filtran sobre `mision.creado_en`. La búsqueda sanitiza comodines SQL y el evaluador corresponde al informe de mayor `version_reporte`. `GET /api/misiones/{id}` entrega el informe completo y sus `adjuntos[]`. El listado general e historial requieren `misiones:leer`; la compatibilidad PWA solo permite misiones activas de la propia unidad y excluye `COMPLETADA`.
- **`sgrai-pwa`:** La sincronización de misiones de patrulla/cuadrilla se mantiene mediante consultas filtradas por su propia unidad y permisos `misiones:terreno:verificar` / `misiones:terreno:ejecutar`, sin acceso al historial.
- **Manuales relacionados:**
  - [H17 — Detalle de Misión](./H17-detalle-mision.md)
  - [H23 — Timeline de Hitos de Misión](./H23-timeline-mision-hitos.md)
  - [H25 — Derivar Asistencia Social post-incidente](./H25-derivar-asistencia-social-post-incidente.md)
  - [H39 — Informe de Verificación y Cierre (Mando)](./H39-informe-verificacion-cierre-mando.md)
  - [H68 — Cierre de Misión de Cuadrilla en Mando](./H68-cierre-mision-cuadrilla-mando.md)
