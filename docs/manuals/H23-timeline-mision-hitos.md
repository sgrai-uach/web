# Manual de Usuario: H23 - Línea de Tiempo Cronológica de Hitos de Misión Operativa

Este manual explica cómo interpretar y utilizar la **Línea de Tiempo Operativa** dentro del detalle de una misión en el Centro de Mando (`/gestion/centro-incidentes`) de la plataforma web (`sgrai-web`) de la Dirección de Gestión de Riesgos de Desastres (DGRD) de la Municipalidad de Valdivia.

---

## 1. Información General

- **Roles a los que está dirigido:**
  - **Encargado de Operaciones (`ENCARGADO`):** Supervisa en tiempo real la secuencia cronológica de hitos desde el despacho hasta el cierre de cada misión.
  - **Supervisor Estratégico (`SUPERVISOR`):** Audita la trazabilidad temporal, responsables y puntos georreferenciados de atención.
  - **Administrador (`ADMIN`):** Acceso completo de lectura y auditoría sobre todas las misiones.
- **Objetivo de la funcionalidad:** Brindar al Encargado trazabilidad cronológica continua y retroalimentación en tiempo real sobre el despacho, aceptación en terreno, llegada al punto, evaluación técnica, reportes parciales y cierre de una misión operativa.
- **Ruta de acceso en la plataforma web:** `/gestion/centro-incidentes` (Centro de Mando) → Detalle de Misión (`MisionDetalleModal`).
- **Permiso RBAC requerido:** `misiones:leer`.

---

## 2. Flujo Paso a Paso para Interpretar la Línea de Tiempo

### Paso 1: Abrir el Detalle de una Misión
1. Ingrese a **Operaciones → Centro de Mando** (`/gestion/centro-incidentes`).
2. Puede abrir el detalle de la misión desde cualquiera de los siguientes puntos:
   - Haciendo clic en una tarjeta de incidente en el Tablero Kanban (o marcador en el Mapa Operativo) y presionando **"Ver Detalles"** en la sección *Misiones y Equipos en Terreno*.
   - Abriendo el panel **Patrullas** desde la cabecera y seleccionando una misión activa.
   - Abriendo el listado **Misiones** desde la cabecera y presionando **"Ver Detalles"** en la fila correspondiente.

### Paso 2: Ubicar la Sección "Línea de Tiempo Operativa"
Dentro del modal de detalle de la misión, bajo la sección de *Unidad y Recursos Asignados*, se encuentra el bloque **Línea de Tiempo Operativa (N)** con los siguientes elementos en cabecera:
- **Contador de hitos:** Indica la cantidad total de hitos cronológicos persistidos.
- **Referencia horaria oficial:** Indica que todas las marcas temporales se presentan en **Hora local Chile (`America/Santiago`)**.
- **Indicador `En vivo`:** Confirma que el detalle está conectado mediante WebSocket a la sala de la misión (`mision:{misionId}`) con confirmación positiva del servidor para recibir hitos en tiempo real sin recargar la página.

![Línea de Tiempo Operativa con hitos cronológicos en Detalle de Misión](./assets/h23-timeline-mision-hitos/timeline-operativa-hitos.png)

### Paso 3: Leer Cada Hito Cronológico
Los hitos se muestran en orden cronológico ascendente (del evento inicial más antiguo al más reciente en la parte inferior), facilitando la lectura secuencial de la atención:

1. **Tipo de Hito (Chip semántico):** Nombre legible en español del evento operativo, por ejemplo:
   - *Misión Planificada* / *Despacho* / *Cuadrilla Despachada* (neutro o celeste institucional).
   - *Misión Aceptada* / *Llegada a Terreno* / *Reporte Parcial* / *Prioridad Rectificada* (naranja de operación activa).
   - *Tipología Reclasificada* / *Tipología Confirmada* / *Prioridad Asignada* (teal técnico).
   - *Verificación Completada* / *Verificación Finalizada* / *Cierre de Misión* (verde de confirmación).
   - *Rechazada* / *Cancelada* (rojo de alerta).
2. **Fecha y Hora Local Chilena (`America/Santiago`):** Mostrada en formato `DD-MM-YYYY HH:mm:ss` (por ejemplo, `30-11-2026 20:45:00`).
3. **Detalle Descriptivo:** Relato técnico o de gestión asociado al evento (por ejemplo, confirmación de llegada, cambio de prioridad, motivo de rechazo o resumen de cierre).
4. **Funcionario Responsable:**
   - Cuando el hito fue generado por una persona autenticada, muestra su **nombre completo** y, si está disponible, su **rol institucional** (ej. `Carlos Muñoz (Patrulla)` o `María González (Encargado)`).
   - Cuando el evento fue generado por una automatización o usuario no disponible, exhibe la etiqueta **`Sistema / Registro automático`**.

### Paso 4: Ubicar un Hito Georreferenciado en el Mapa del Centro de Mando
Cuando la unidad en terreno registra un hito con coordenadas GPS válidas (`tieneCoordenadas === true`, por ejemplo al aceptar la misión o reportar llegada a terreno):
1. En el pie de la tarjeta del hito aparece el indicador de coordenadas (`latitud, longitud`) junto al botón **"Ver en mapa"**.
2. Al hacer clic en **"Ver en mapa"**:
   - El sistema cierra el modal de detalle, cambia automáticamente a la pestaña **Mapa Operativo** del Centro de Mando y centra el mapa (`flyTo`) en las coordenadas exactas del hito.
   - Se dibuja un marcador destacado con el nombre del hito, su fecha/hora chilena y descripción, junto con una barra superior informativa donde puede presionar **"Ocultar marcador"** cuando termine de inspeccionarlo.
   - *Nota:* Si el componente se consulta en un contexto aislado sin el Mapa Operativo principal, el botón despliega un mini-mapa embebido directamente bajo el hito.
3. Si un hito no cuenta con coordenadas GPS (por ejemplo, un despacho administrativo desde oficina), el botón no se muestra.

![Hito georreferenciado centrado en el Mapa Operativo del Centro de Mando](./assets/h23-timeline-mision-hitos/hito-centrado-mapa-operativo.png)

### Paso 5: Monitoreo Reactivo en Tiempo Real
- Mientras mantenga abierto el detalle de la misión, cualquier nuevo avance ejecutado desde terreno o por otro operador dispara automáticamente el evento `mision:hito_registrado`.
- El nuevo hito se inserta en su posición cronológica exacta (sin duplicados aunque lleguen notificaciones simultáneas) y actualiza el contador en cabecera de inmediato.

---

## 3. Casos Especiales y Manejo de Errores

| Situación | Qué muestra la interfaz | Qué hacer |
|---|---|---|
| **Misión sin hitos aún (`data: []`)** | Tarjeta vacía sobria con el mensaje **"Sin hitos registrados aún"** y explicación de actualización en vivo. | Mantener el modal abierto o volver más tarde; los hitos aparecerán apenas se registren avances. |
| **Hito sin responsable asociado (`registradoPor: null`)** | Muestra el ícono de sistema y el texto **`Sistema / Registro automático`**. | Comportamiento normal para transiciones automáticas (como cierre por relevo o eventos de sistema). |
| **Sin permiso `misiones:leer` (`403`) o sesión expirada (`401`)** | Si falla el detalle completo de la misión se muestra *Acceso Restringido*; si falla solo la consulta de hitos se muestra alerta roja con el motivo específico y botón **"Reintentar"**. | Verifique sus permisos con el Administrador o vuelva a iniciar sesión si su token expiró. |
| **Error de red o falla temporal del servidor (`500`)** | Recuadro de alerta indicando *"No fue posible cargar la línea de tiempo"* y botón **"Reintentar"**. | Presione **"Reintentar"** para volver a consultar `GET /api/misiones/{id}/hitos` sin perder el contexto del modal. |

![Estado vacío de Línea de Tiempo Operativa en misión sin hitos registrados](./assets/h23-timeline-mision-hitos/timeline-sin-hitos-estado-vacio.png)

---

## 4. Relación con Otros Repositorios del Sistema

- **`sgrai-api` (rama `feature/h23-timeline-mision-hitos`):** Expone el endpoint REST `GET /api/misiones/{id}/hitos` (protegido con JWT Bearer y permiso `misiones:leer`), ordena los registros de `mision_hito` por `(creado_en ASC, id ASC)`, calcula la hora local en zona `America/Santiago`, resuelve el funcionario responsable (`registradoPor`) y emite en tiempo real el evento Socket.io `mision:hito_registrado` hacia las salas `encargado`, `sala:encargados`, `supervisor`, `administrador` y `mision:{misionId}`.
- **`sgrai-pwa` (`web-app`):** Las acciones realizadas en terreno por Patrullas Verificadoras y Delegados de Cuadrilla (aceptar misión, registrar llegada, reclasificar tipología, asignar prioridad, enviar reportes parciales o de cierre y rechazar asignaciones) generan los hitos y coordenadas GPS que alimentan esta línea de tiempo en el Centro de Mando.

