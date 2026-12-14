# Manual de Usuario: Listado Comunal de Incidentes para Supervisor (H47)

> **Módulo:** Monitoreo Estratégico y Supervisión de Emergencias Comunales  
> **Historia de Usuario:** H47 (Issue #63) — Listado Completo de Incidentes Comunales en Solo Lectura  
> **Rol Destinatario:** Supervisor Estratégico (usuarios autenticados con permiso `incidentes:leer`; también accesible para perfiles con `incidentes:kanban` o `ADMIN`)  
> **Sistema:** SGRAI — Dirección de Gestión de Riesgos de Desastres, Municipalidad de Valdivia  
> **Ruta del Módulo:** `/gestion/supervisor/incidentes`

---

## 1. Objetivo de la Funcionalidad

Permitir al **Supervisor Estratégico** consultar el listado completo y actualizado de los incidentes comunales en una vista estrictamente de **solo lectura**, obteniendo información fidedigna sobre el estado canónico, prioridad, tiempos de atención, ubicación geográfica, bitácora operativa y reportes técnicos de cierre **sin riesgo de realizar alteraciones operativas accidentales** sobre el ciclo de atención de emergencias.

---

## 2. Control de Acceso RBAC y Protección de Datos (PII)

1. **Permiso de Lectura (`incidentes:leer`):**
   - El acceso a la ruta `/gestion/supervisor/incidentes` y al ítem **Incidentes Comunales** del menú lateral (**Estratégico**) requiere el permiso `incidentes:leer` (o `incidentes:kanban` / perfil `ADMIN`).
   - Si una cuenta sin privilegios intenta ingresar directamente por URL o recibe `403 Forbidden` desde `sgrai-api`, la interfaz despliega la pantalla institucional de **Acceso Restringido** (`AccesoDenegadoState`) sin interrumpir la navegación.
2. **Modo Solo Lectura Estricto:**
   - La vista no utiliza tablero Kanban ni acciones de arrastrar y soltar (*drag-and-drop*).
   - No existen controles de creación manual, reclasificación de tipología, modificación de prioridad, despacho de patrullas/cuadrillas, reasignación de recursos ni derivación operativa, ni en la tabla ni en el panel lateral de detalle.
3. **Resguardo de Datos Personales del Informante:**
   - Cuando el usuario cuenta únicamente con el permiso `incidentes:leer` (perfil `SUPERVISOR`), el backend entrega el RUT y el teléfono del informante en formato enmascarado (por ejemplo `12.***.***-K` y `+56 9 **** 3344`) y omite metadatos telefónicos internos de la central Asterisk.

---

## 3. Pasos para Consultar el Listado Comunal de Incidentes

### Paso 1: Ingreso al Módulo
1. Inicie sesión en el portal de gestión SGRAI con su cuenta de **Supervisor**.
2. En la barra lateral izquierda (`AppSidebar`), seleccione **Estratégico → Incidentes Comunales**, o bien haga clic en la tarjeta **Incidentes Comunales (Supervisión)** en el inicio (`/gestion`).
3. También puede acceder directamente mediante la URL `/gestion/supervisor/incidentes`.

### Paso 2: Lectura de la Tabla y Ordenamiento Institucional
La vista consulta `GET /api/incidentes?vista=supervision`, entregando alcance comunal completo (todas las delegaciones territoriales) ordenado automáticamente por prioridad operativa:
1. Primero los incidentes **activos** (`En atención` → `En verificación` → `Reportado`).
2. Luego los incidentes **cerrados** (`Resuelto`, `No abordable`), desempatados por fecha de creación descendente.

Cada fila despliega **7 columnas estandarizadas**:

| Columna | Descripción |
|---|---|
| **Código / Folio** | Código interno oficial del incidente (ej. `INC-2026-0101`) acompañado del código de seguimiento ciudadano como referencia secundaria. |
| **Tipología** | Tipo de afectación categorizada (ej. *Inundación*, *Caída de Árbol*) y dirección de referencia. |
| **Prioridad** | Chip semántico institucional (`Crítica`, `Alta`, `Media`, `Baja`). |
| **Delegación territorial** | Delegación municipal correspondiente (*Norte*, *Sur*, *Costa*, *Calle Calle*). |
| **Estado canónico** | Chip semántico del ciclo de vida (`Reportado`, `En verificación`, `En atención`, `Resuelto`, `No abordable`). |
| **Fecha y hora de creación** | Marca temporal formateada en `es-CL` (zona horaria `America/Santiago`). |
| **Tiempo transcurrido** | Para incidentes **activos**: tiempo en curso desde la creación hasta el momento actual (*En curso*). Para incidentes **cerrados**: duración total desde la creación hasta la fecha de cierre (*Al cierre*; si un registro histórico no posee `fechaCierre`, se utiliza su última fecha de actualización como respaldo). |

### Paso 3: Filtrado y Sincronización con la URL
Utilice la barra colapsable **Filtros de Incidentes Comunales** para acotar la consulta directamente en el servidor:
1. **Búsqueda libre:** busque por folio, código de seguimiento, dirección o descripción (con *debounce* automático).
2. **Delegación municipal:** filtre por una delegación territorial específica.
3. **Estado canónico:** filtre por cualquiera de los 5 estados oficiales.
4. **Prioridad:** filtre por `Crítica`, `Alta`, `Media` o `Baja`.
5. **Tipología:** filtre por el catálogo oficial de tipos de afectación.
6. **Rango de fechas (`Desde` / `Hasta`):**
   - **Sin fechas seleccionadas:** se muestran **todos los incidentes activos** y los incidentes cerrados de los **últimos 30 días** (horario de Chile), lo cual se indica mediante el aviso informativo en la barra de filtros.
   - **Con fechas seleccionadas:** prevalece el período especificado (`Desde <= Hasta`, rango máximo de **366 días**).
7. Todos los filtros y parámetros de paginación (`page`, `limit`) se sincronizan con la URL del navegador para permitir compartir enlaces exactos o recargar sin perder contexto. Al cambiar cualquier filtro, la paginación vuelve automáticamente a la página `1`.
8. Haga clic en **Limpiar filtros** (o remueva chips individuales) para restablecer la vista comunal completa.

### Paso 4: Paginación
En el pie de la tabla encontrará el control estándar de paginación (H34) con:
- Rango visible y total comunal de registros coincidentes.
- Selector de cantidad por página (`10`, `20`, `50`, `100`; valor por defecto `20`).
- Botones **Anterior** y **Siguiente** con indicador de página actual.

---

## 4. Consulta del Drawer Lateral Informativo (Solo Lectura)

1. Haga clic sobre cualquier fila de la tabla (o navegue con `Tab` y presione `Enter` o `Espacio`).
2. Se abrirá un **panel lateral informativo** que carga el detalle completo desde `GET /api/incidentes/{id}` con las siguientes secciones:
   - **Cabecera:** folio, badge *Solo lectura*, estado canónico, prioridad e indicador FIBE si corresponde.
   - **Resumen del Incidente:** tipología, delegación, canal de ingreso, fecha de creación, tiempo transcurrido / duración al cierre y descripción inicial.
   - **Ubicación Geográfica (Solo Lectura):** dirección, delegación, coordenadas GPS y **mapa Leaflet de solo lectura** (sin marcadores arrastrables ni edición de coordenadas).
   - **Resumen Técnico y Cierre:** cuando el incidente está resuelto, cerrado o cuenta con evaluaciones en terreno, muestra fecha de cierre, estado final del terreno, horas hombre registradas, dictamen técnico, motivo de *No abordable* (si aplica), detalle del último reporte (incluyendo materiales consumidos) e historial de reportes de terreno.
   - **Bitácora Operativa del Incidente:** hitos registrados en orden cronológico.
   - **Misiones Asociadas, Recursos Logísticos, Asistencia Social (FIBE) y Evidencias:** contexto operativo completo en modo estrictamente informativo (incluyendo justificación de rechazo si alguna misión fue rechazada).
   - **Informante y Responsables:** nombre, RUT y teléfono respetando el enmascaramiento del servidor, junto al operador registrador y encargado asignado.
3. Para cerrar el panel, presione la tecla `Esc`, haga clic en el botón **Cerrar detalle** (`X`) o haga clic fuera del panel.

---

## 5. Casos Especiales y Mensajes Esperables

| Situación | Comportamiento de la Interfaz |
|---|---|
| **Sin resultados** | Despliega el componente institucional `EmptyState` indicando la ausencia de registros y ofreciendo **Limpiar filtros** si existen criterios activos. |
| **Rango de fechas inválido** | Si `Desde > Hasta` o la diferencia supera 366 días, se muestra una alerta inline y se evita enviar una consulta inválida al servidor hasta corregir las fechas. |
| **Permisos insuficientes (`403`)** | Se despliega `AccesoDenegadoState` con enlace de retorno al portal de gestión (`/gestion`). |
| **Error al cargar detalle en el drawer** | Se muestra una notificación de error dentro del drawer con un botón **Reintentar** sin perder el estado del listado principal. |

---

## 6. Relación con Otros Repositorios

- **Backend (`sgrai-api`):** Consume los endpoints `GET /api/incidentes?vista=supervision`, `GET /api/incidentes/{id}`, `GET /api/catalogos` y `GET /api/incidentes/tipos`, gobernados por el permiso `incidentes:leer` (migración `063`), ordenamiento priorizado de activos y enmascaramiento PII en el servidor.
- **PWA de Terreno (`sgrai-pwa`):** Los informes técnicos de evaluación, reclasificación, horas hombre, materiales consumidos y cierre registrados por Patrullas Verificadoras y Delegados de Cuadrilla en terreno se reflejan automáticamente en la bitácora y en el resumen técnico del drawer de solo lectura del Supervisor.
