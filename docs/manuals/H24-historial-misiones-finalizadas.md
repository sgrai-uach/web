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
4. Si su perfil no posee el permiso `misiones:leer`, la pestaña no se muestra y, si accede por URL directa (`?vista=historial`), verá la pantalla **Acceso Restringido**.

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
| **Funcionario evaluador** | Funcionario que emitió el último informe técnico de terreno. |
| **Acciones** | Botón **Ver informe** para abrir el detalle completo. |

Los registros se ordenan por fecha de cierre descendente y se paginan de 10, 20 o 50 elementos por página.

---

## 4. Filtros disponibles

1. **Búsqueda textual:** código, título o detalle de la misión.
2. **Tipo de misión:** filtra por tipo táctico.
3. **Fecha de cierre desde / hasta:** rango inclusivo en hora local Chile. El rango máximo permitido es de 366 días.
4. **Actualizar:** vuelve a consultar el historial.
5. **Limpiar filtros:** restablece búsqueda y fechas, manteniendo siempre el filtro `COMPLETADA`.

---

## 5. Detalle del informe técnico final

Al presionar **Ver informe**, se abre el detalle de la misión. El bloque **Informes Técnicos y Reportes de Terreno** despliega el informe final con:

- **Resumen técnico** del siniestro o de las faenas ejecutadas.
- **Acciones realizadas** en terreno.
- **Personas afectadas / damnificadas**.
- **Daños estimados**.
- **Observaciones generales**.
- **Estado final del terreno** (`Controlado`, `Estable`, `Finalizado`, `Requiere seguimiento`, `Crítico` o `Inaccesible`).
- **Funcionario evaluador** y fecha de emisión.
- **Ficha FIBE** cuando el informe lo declare.
- **Materiales e insumos consumidos**, si corresponde a un cierre de cuadrilla (H68).

El detalle conserva la línea de tiempo de hitos (H23), la unidad ejecutora y los recursos asignados.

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

El banner indica los motivos constatados y ofrece el botón **Ver incidente y derivar (H25)**, que cierra el detalle de la misión y abre el drawer del incidente asociado, donde puede ejecutar la derivación a Asistencia Social (DGRD) según el manual [H25 — Derivar Asistencia Social](./H25-derivar-asistencia-social-post-incidente.md).

> **Nota institucional:** la derivación formal se realiza exclusivamente mediante Ficha FIBE / DGRD. El sistema no contempla módulos de albergues ni derivaciones a DIDECO.

---

## 8. Casos especiales y mensajes esperados

| Situación | Comportamiento en pantalla | Acción recomendada |
|---|---|---|
| **Sin misiones finalizadas** | Estado vacío: *"No se encontraron misiones finalizadas"*. | Verificar que existan misiones cerradas o limpiar filtros. |
| **Filtros sin coincidencias** | Estado vacío con botón **Limpiar filtros**. | Ajustar búsqueda, tipo o rango de fechas. |
| **Rango de fechas inválido** | La API responde `400` y se muestra el mensaje de error. | Corregir el rango (desde ≤ hasta, máximo 366 días). |
| **Sin permiso `misiones:leer` (`403`)** | Pantalla **Acceso Restringido**. | Solicitar al Administrador la asignación del permiso. |
| **Misión sin informe de terreno** | El detalle muestra *"Sin reportes aún"*. | Revisar la bitácora de la misión o la evidencia directa del incidente. |
| **Informe sin adjuntos** | Galería con mensaje *"Sin evidencias multimedia adjuntas"*. | Revisar si la unidad cargó evidencia durante la misión (HU-43). |
| **Error de red o servidor (`500`)** | Aviso de error con opción **Actualizar**. | Reintentar la consulta. |

---

## 9. Relación con otros módulos y repositorios

- **`sgrai-api`:** `GET /api/misiones?estado=COMPLETADA` con filtros `fechaDesde`/`fechaHasta` sobre `mision.fecha_cierre`, orden `fechaCierre` y proyección del evaluador del último `reporte_terreno`. `GET /api/misiones/{id}` entrega el informe completo y sus `adjuntos[]`. Requiere `misiones:leer`.
- **`sgrai-pwa`:** La sincronización de misiones de patrulla/cuadrilla se mantiene mediante consultas filtradas por unidad y permisos `misiones:terreno:verificar` / `misiones:terreno:ejecutar`.
- **Manuales relacionados:**
  - [H17 — Detalle de Misión](./H17-detalle-mision.md)
  - [H23 — Timeline de Hitos de Misión](./H23-timeline-mision-hitos.md)
  - [H25 — Derivar Asistencia Social post-incidente](./H25-derivar-asistencia-social-post-incidente.md)
  - [H39 — Informe de Verificación y Cierre (Mando)](./H39-informe-verificacion-cierre-mando.md)
  - [H68 — Cierre de Misión de Cuadrilla en Mando](./H68-cierre-mision-cuadrilla-mando.md)
