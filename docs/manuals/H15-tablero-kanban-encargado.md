# Manual de Usuario: H15 - Tablero Kanban de Incidentes para Encargado (Centro de Incidentes)

Este manual documenta el funcionamiento y uso de la pantalla **Centro de Incidentes** (`/gestion/centro-incidentes`) en la plataforma web del Sistema de Gestión de Recursos para Atención de Incidentes (SGRAI) de la Municipalidad de Valdivia.

---

## 1. Información General

- **Rol al que está dirigido:** Encargado de Operaciones / Jefe de Centro de Mando (Dirección de Gestión de Riesgos de Desastres).
- **Objetivo de la funcionalidad:** Permitir al Encargado monitorear de forma consolidada todos los incidentes comunales agrupados según su estado operativo en el ciclo de vida ICS, recibir alertas reactivas en tiempo real ante nuevos reportes o cambios de estado, y consultar en profundidad la información táctica de cada caso (denunciante, ubicación, misiones operativas, cuadrillas y recursos desplegados).
- **Ruta de acceso en la plataforma web:** `/gestion/centro-incidentes` (también accesible vía `/centro-incidentes` o `/mando`).

---

## 2. Acceso y Control de Permisos (RBAC)

Para ingresar a esta pantalla se valida la autorización del usuario:

1. **Usuario con rol Encargado:** El sistema autentica la identidad y otorga acceso pleno a las 5 columnas del tablero y las herramientas de filtrado.
2. **Usuario no autorizado (otro rol o sin permisos):** Si un usuario sin rol de Encargado intenta ingresar a `/gestion/centro-incidentes`, el sistema desplegará la pantalla de advertencia:
   - **"Acceso Restringido — 403 Forbidden"** indicando que la vista requiere el permiso táctico `incidentes:kanban`.

> En entorno de desarrollo y pruebas, el encabezado superior incluye un selector de sesión que permite alternar entre el usuario **Encargado (Con Permisos)** y un **Usuario No Autorizado (403)** para verificar este comportamiento.

---

## 3. Estructura del Tablero Kanban

El tablero organiza los casos en **5 columnas** que reflejan fielmente el ciclo de vida de atención de emergencias:

| Columna | Estado en Sistema | Significado Operativo | Distintivo Visual |
|---|---|---|---|
| **Reportado** | `REPORTADO` | Avisos ingresados desde chatbot o call center. Al despachar una patrulla, el botón pasa a *"Confirmación Pendiente"* hasta que la patrulla confirme en terreno. Si la patrulla rechaza, el incidente permanece en esta columna y se reactiva el botón *"Asignar Patrulla"*. | Franja Ámbar |
| **En Verificación** | `VERIFICANDO` | Patrulla verificadora ha aceptado la misión en terreno (`EN_CURSO`) y se encuentra evaluando presencialmente la emergencia. | Franja Azul |
| **En Atención** | `EN_ATENCION` | Cuadrillas operativas y recursos asignados trabajando activamente en la mitigación. | Franja Naranja |
| **Resuelto** | `RESUELTO` | Emergencia controlada y finalizada exitosamente por personal municipal. | Franja Verde |
| **No Abordable** | `NO_ABORDABLE` | Caso descartado, duplicado o fuera de competencia municipal (ej. alta tensión). | Franja Gris Pizarra |

Cada columna posee un ancho mínimo reforzado de **310px** para brindar holgura visual y muestra en su cabecera un contador en formato `Visibles / Total Registrados`.

---

## 4. Consulta de Detalle del Incidente (Panel Lateral Deslizante)

Al hacer clic (o presionar `Enter`) sobre cualquier tarjeta del tablero:

1. Se despliega automáticamente un panel lateral deslizante (**Drawer**) desde el borde derecho de la pantalla sin perder el contexto visual del tablero.
2. El panel consulta a la API (`GET /api/incidentes/:id`) y despliega los siguientes bloques:
   - **Resumen del Incidente:** Código interno (ej. `INC-58291045`), código de seguimiento al ciudadano, tipo de afectación, origen del aviso y relato descriptivo.
   - **Ubicación Territorial:** Dirección exacta, sector o delegación asignada y coordenadas geográficas GPS.
   - **Informante y Operador:** Nombre y teléfono del informante (resguardando privacidad interna), operador que registró el caso y encargado asignado.
   - **Misiones y Equipos en Terreno:** Desglose de misiones operativas despachadas, cuadrillas y patrullas asignadas, y justificación detallada en caso de que una cuadrilla haya rechazado una misión.
   - **Recursos Logísticos Desplegados:** Tabla con vehículos, herramientas y maquinaria asignados a través de las cuadrillas (ej. camionetas 4x4, motobombas, motosierras).
3. Para cerrar el panel, haz clic en la **"×"** superior o presiona fuera del recuadro.

---

### 4.1 Resolución Formal de Incidentes (HU-86)

Cuando un incidente se encuentra en la columna **En Atención**, tiene al menos una misión táctica registrada y todas sus misiones están cerradas, el Encargado puede declararlo formalmente como **Resuelto**:

1. **Acción rápida en la tarjeta:** aparece el botón **Resolver incidente** cuando el incidente tiene al menos una misión registrada y no existen misiones `PLANIFICADA`, `DESPACHADA` o `EN_CURSO`.
2. **Acción desde el drawer:** la barra **Resolución formal del incidente** muestra el estado de las misiones y habilita **Resolver incidente** si existe al menos una misión y todas están `Completada` o `Cancelada`.
3. **Incidente sin misiones:** si no hay misiones tácticas registradas, el drawer muestra el aviso **Sin misiones tácticas registradas** y no habilita la resolución.
4. **Confirmación:** el modal **Declarar incidente como Resuelto** resume el código, la dirección y las misiones cerradas. Al confirmar, el backend valida la regla y registra la fecha de cierre.
5. **Resultado:** la tarjeta se mueve a **Resuelto**, se actualiza el KPI y el incidente queda archivado para consulta histórica.
6. **Rechazo `409 Conflict`:** si no existen misiones o existe una misión abierta, el sistema muestra el detalle y mantiene el incidente en **En Atención** hasta que se registre o cierre la misión correspondiente.

Para el procedimiento detallado, consulte el manual [H86 — Resolución Formal de Incidentes como Resueltos](./H86-resolucion-formal-de-incidentes-resueltos.md).

---

## 5. Filtros y Búsqueda Táctica

En la parte superior del tablero dispones de herramientas para acotar los incidentes visibles:

- **Búsqueda textual:** Permite buscar por código (ej. `INC-5829`), dirección o palabras clave de la descripción.
- **Filtro de Prioridad:** Selecciona entre `Crítica`, `Alta`, `Media` o `Baja`.
- **Filtro de Afectación:** Filtra por categorías de emergencia (ej. *Inundación*, *Caída de árbol*, *Derrumbe*).
- **Limpiar Filtros:** Restaura la visualización completa del tablero.
- **Actualizar Tablero:** Realiza una sincronización manual inmediata con la base de datos municipal.

---

## 6. Sincronización en Tiempo Real (Socket.io)

El tablero cuenta con reactividad automática mediante WebSockets:

- En el encabezado superior verás el indicador **"Tiempo Real Activo"** con un punto verde.
- **Nuevo incidente ingresado:** Cuando un informante reporta un caso por chatbot o un operador lo ingresa en Call Center, aparece instantáneamente en la columna *Pendiente / Reportado* sin recargar la página.
- **Cambio de estado:** Cuando una patrulla o cuadrilla actualiza el avance de una misión en terreno (a través de `sgrai-pwa`), la tarjeta se desplaza automáticamente a su nueva columna operativa en el tablero.
- **Solicitud de apoyo adicional (HU-44):** Cuando una cuadrilla solicita refuerzos desde terreno (`mision:apoyo_solicitado`), el tablero muestra una alerta prioritaria y un banner superior descartable, marca la tarjeta con el badge **"Apoyo Solicitado"** junto con el extracto del requerimiento y la prioriza en la parte superior de la columna *En Atención*. Ver [H44-solicitar-apoyo-adicional-terreno.md](H44-solicitar-apoyo-adicional-terreno.md).

---

## 7. Carga Histórica de Incidentes (Soporte Municipal y SENAPRED)

Para responder a los requerimientos de auditoría histórica de la Municipalidad de Valdivia y SENAPRED sin sobrecargar la memoria del navegador:

- Cada columna implementa carga bajo demanda (*lazy loading*).
- Si una columna contiene más registros que los primeros 20 cargados, se muestra al final el botón **"Cargar más casos"**.
- Al presionarlo, el sistema consulta la siguiente página y agrega los registros manteniendo el orden cronológico.

---

## 8. Relación con Otros Repositorios del Sistema

- **`sgrai-api`:** Provee los endpoints REST `/api/incidentes`, `/api/incidentes/:id` y `PATCH /api/incidentes/:id` (resolución formal HU-86), valida permisos mediante `Authorization: Bearer <token>` y emite los eventos de WebSocket `incidente:creado` e `incidente:actualizado`.
- **`sgrai-pwa`:** Es la aplicación móvil utilizada por las patrullas verificadoras y cuadrillas en terreno, cuyas acciones actualizan el estado de los incidentes que se reflejan en este tablero en tiempo real.
- **Derivación post-incidente (`HU-25`):** En la columna `RESUELTO`, los incidentes con personas damnificadas o marca FIBE habilitan la acción directa en [H25-derivar-asistencia-social-post-incidente.md](./H25-derivar-asistencia-social-post-incidente.md).
