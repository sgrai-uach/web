# Manual de Usuario: H70 - Visualización en Tiempo Real de Telemetría GPS de Unidades en el Mapa del Centro de Mando

Este manual describe el monitoreo en tiempo real de las **Patrullas Verificadoras** y **Cuadrillas Operativas** que se encuentran en misión activa (`EN_CURSO`) sobre el **Mapa Operativo** del Centro de Mando en la plataforma web (`sgrai-web`) de la Dirección de Gestión de Riesgos de Desastres (DGRD) de la Municipalidad de Valdivia.

---

## 1. Información General

- **Roles a los que está dirigido:**
  - **Encargado de Operaciones (`ENCARGADO`):** Monitorea el despliegue en terreno de patrullas y cuadrillas para coordinar tiempos de respuesta y despacho.
  - **Supervisor Estratégico (`SUPERVISOR`):** Supervisa la cobertura geográfica en vivo de las unidades operativas desplegadas en la comuna (requiere permiso `misiones:leer`).
  - **Administrador (`ADMIN`):** Acceso completo a la capa de telemetría en tiempo real y controles cartográficos.
- **Objetivo de la funcionalidad:** Visualizar de manera continua y no bloqueante la posición GPS, orientación (rumbo), velocidad y radio de precisión de cada patrulla verificadora y cuadrilla operativa en misión activa, retirando automáticamente su marcador cuando finaliza la misión o retorna a estado `DISPONIBLE`.
- **Ruta de acceso en la plataforma web:** `/gestion/centro-incidentes` (pestaña **Mapa Operativo**; también accesible vía `/centro-incidentes?vista=mapa`).
- **Permiso RBAC requerido:** `misiones:leer` o perfil `ADMIN`.

---

## 2. Flujo Operativo Paso a Paso

### Paso 1: Ingresar al Mapa Operativo del Centro de Mando
1. Inicie sesión con una cuenta que cuente con permiso `misiones:leer` (Encargado o Supervisor) o perfil `ADMIN`.
2. En el menú lateral izquierdo seleccione **Operaciones → Centro de Mando**.
3. En el selector de vistas bajo la cabecera, haga clic en **Mapa Operativo**.
   - Si el perfil corresponde a un **Supervisor** sin permisos de edición sobre el Tablero Kanban, la vista abrirá directamente en **Mapa Operativo** en modo monitoreo.
4. Al montar el mapa, la plataforma ejecuta automáticamente dos acciones sin bloquear la navegación:
   - **Hidratación inicial REST:** Consulta las posiciones activas vigentes almacenadas en Redis (`GET /api/geolocalizacion/posiciones`) para mostrar de inmediato las unidades desplegadas sin esperar el siguiente pulso GPS.
   - **Suscripción en vivo:** Establece conexión autenticada con JWT hacia la sala operativa `mapa` para recibir actualizaciones incrementales (`telemetria:posicion`) y retiros automáticos (`telemetria:inactiva`).

### Paso 2: Interpretar la Barra de Telemetría y Diferenciar Unidades
Bajo la barra de capas cartográficas (Incidentes, Prevención y Recuperación) se despliega la barra **Unidades en Terreno**, que presenta:
1. **Indicador de estado de conexión:**
   - **`En vivo`** (verde): canal WebSocket autenticado y suscrito a la sala `mapa`.
   - **`Conectando...`** (celeste): estableciendo enlace inicial con el servidor.
   - **`Reconectando...`** (naranja): desconexión temporal detectada; el mapa sigue siendo totalmente interactivo y se re-hidratará automáticamente al recuperar conexión.
2. **Contador en vivo:** Muestra el número total de unidades transmitiendo actualmente (ej. `3 unidades transmitiendo`).
3. **Diferenciación visual en el mapa:**
   - **Patrulla Verificadora (`PATRULLA`):** Marcador circular en **Teal Oscuro municipal (`#14505A`)** con borde **Menta (`#4FAE9B`)** e ícono vectorial de escudo.
   - **Cuadrilla Operativa (`CUADRILLA`):** Marcador circular en **Gris Carbón (`#3B3F45`)** con borde **Naranja operativo (`#E65100`)** e ícono vectorial de casco operativo.
   - **Indicador de Rumbo (`rumbo`):** Cuando la unidad reporta un rumbo válido (`0°` a `360°`, donde `0°` es Norte), una flecha direccional externa gira alrededor del marcador indicando su sentido de desplazamiento.

### Paso 3: Filtrar, Activar Radio de Precisión y Centrar en una Unidad
1. **Filtros rápidos por tipo de unidad:** Use los botones **`Todas`**, **`Patrullas`** o **`Cuadrillas`** para aislar las unidades visibles en el mapa según su función operativa.
2. **Radio de precisión GPS:**
   - Al hacer clic sobre cualquier unidad, el mapa dibuja automáticamente su **círculo translúcido de precisión** proporcional al valor `precision` en metros.
   - Si desea visualizar simultáneamente el radio de exactitud de todas las unidades activas filtradas, marque la casilla **`Radio de precisión`**.
3. **Centrar vista en una unidad activa:** Seleccione la unidad deseada en el selector desplegable de la derecha y haga clic en **`Centrar`**. El mapa se desplazará suavemente (`flyTo`) hacia la coordenada vigente y abrirá su ficha informativa.

### Paso 4: Consultar la Ficha de Detalle de una Unidad
Al hacer clic sobre un marcador de patrulla o cuadrilla, se despliega su ficha técnica con la siguiente información:
- **Nombre y código de la unidad** (cruzados automáticamente con el catálogo de patrullas y cuadrillas operativas), delegación y código de misión activa si se encuentran disponibles.
- **Tipo de unidad:** `Patrulla Verificadora` o `Cuadrilla Operativa`.
- **Actualización relativa:** Tiempo transcurrido desde la última captura GPS (ej. `Ahora`, `Hace 15 s`, `Hace 2 min`), actualizado periódicamente en vivo.
- **Coordenadas GPS:** Latitud y longitud con 5 decimales.
- **Precisión GPS:** Margen de error estimado en metros (ej. `±11 m`).
- **Rumbo:** Orientación en grados y punto cardinal (ej. `181° (S)`).
- **Velocidad:** Velocidad de desplazamiento convertida automáticamente a `km/h`.
- En el caso de **Cuadrillas Operativas**, se incluye un acceso directo **`Ver Ficha de Cuadrilla`** para abrir su panel lateral de composición y recursos.

### Paso 5: Retiro Automático de Unidades Inactivas
- Cuando una patrulla o cuadrilla finaliza su misión, la rechaza o retorna a estado `DISPONIBLE`, el servidor emite `telemetria:inactiva` y el marcador (junto con su círculo de precisión) se retira de inmediato del mapa para evitar marcadores fantasma.
- Adicionalmente, la interfaz aplica una expiración local sincronizada con el TTL de Redis (**300 segundos / 5 minutos**): si una unidad deja de transmitir sin cerrar sesión (por ejemplo, pérdida total de cobertura celular), su marcador se limpia automáticamente tras superar los 5 minutos sin renovación.

---

## 3. Casos Especiales y Manejo de Errores

| Situación | Comportamiento esperado en `sgrai-web` | Acción recomendada |
|---|---|---|
| **Usuario sin permiso `misiones:leer` (HTTP `403`) o sin token JWT (HTTP `401`)** | La capa de telemetría se desactiva de forma silenciosa y no bloqueante; no se muestran alertas intrusivas y el mapa conserva operativas las capas de incidentes, prevención y recuperación. | Si requiere monitoreo GPS en vivo, solicite al Administrador la asignación del permiso `misiones:leer` o inicie sesión nuevamente si su JWT expiró. |
| **Corte temporal de red o reinicio del servidor WebSocket** | El indicador pasa a **`Reconectando...`** sin bloquear el zoom, paneo ni el resto de capas. Al restablecerse la conexión, el cliente vuelve a unirse a la sala `mapa` y re-hidrata las posiciones desde REST. | No es necesario recargar la página; espere a que el indicador vuelva a **`En vivo`**. |
| **Unidad en zona sin señal GPS estable (`rumbo` o `velocidad` nulos)** | El marcador se muestra sin flecha direccional rotada y la ficha omite los campos no informados, conservando coordenadas, precisión y última actualización. | Verificar si el radio de precisión es elevado (`±m`) para interpretar la ubicación aproximada. |
| **Unidad deja de emitir por más de 5 minutos (TTL 300 s)** | El marcador y su círculo de precisión se retiran automáticamente para no mostrar posiciones obsoletas. | Confirmar comunicación por radio/teléfono con el líder de patrulla o delegado de cuadrilla si la misión sigue en curso. |

---

## 4. Relación con Otros Repositorios del Ecosistema SGRAI

- **`sgrai-api` (OpenAPI `0.13.0`, rama `feature/H70-telemetria-gps-terreno`):** Almacena las últimas posiciones activas en Redis con TTL de 300 s, expone el endpoint autenticado `GET /api/geolocalizacion/posiciones` (protegido con `BearerAuth` y permiso `misiones:leer` / `ADMIN`), valida el JWT en el handshake de Socket.io al ingresar a la sala restringida `mapa` y retransmite los eventos `telemetria:posicion` y `telemetria:inactiva`.
- **`sgrai-pwa` (`web-app`):** Captura la geolocalización periódica en terreno desde el dispositivo móvil de la Patrulla Verificadora o Delegado de Cuadrilla mientras la misión se encuentra `EN_CURSO` y envía los pulsos GPS hacia `sgrai-api`.

