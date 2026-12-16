# Manual de Usuario: Vista Cartográfica Integral de Solo Lectura para Supervisor (HU-49)

> **Módulo:** Monitoreo Estratégico y Territorial  
> **Historia de Usuario:** HU-49 — Vista cartográfica integral de solo lectura para Supervisor  
> **Roles Destinatarios:** Supervisor Estratégico (y cualquier perfil autorizado con el permiso RBAC `geolocalizacion:mapa:leer`, como Encargado de Operaciones y Administrador)  
> **Sistema:** SGRAI — Dirección de Gestión de Riesgos de Desastres, Municipalidad de Valdivia  
> **Ruta de la Vista:** `/gestion/supervisor/mapa`

---

## 1. Objetivo de la Funcionalidad

Permitir al **Supervisor Estratégico** visualizar en un único mapa interactivo de la comuna de Valdivia los **incidentes activos**, **puntos críticos comunales**, **recursos logísticos disponibles**, **unidades desplegadas en terreno** (patrullas verificadoras y cuadrillas operativas) y los **límites de las cuatro Delegaciones Municipales** en modalidad estricta de **solo lectura**, obteniendo conciencia situacional global sin riesgo de alterar ni despachar operaciones del Centro de Mando.

---

## 2. Control de Acceso y Garantía de Solo Lectura (RBAC)

1. **Permiso requerido (`geolocalizacion:mapa:leer`):**
   - El acceso a la ruta `/gestion/supervisor/mapa`, a su enlace en la barra lateral (**Estratégico → Mapa Integral**) y a su tarjeta en `/gestion` está controlado exclusivamente por el permiso `geolocalizacion:mapa:leer`.
   - Cuenta institucional de referencia: `supervisor@valdivia.cl` (RUT `44.444.444-4`).
   - Si un usuario autenticado no posee `geolocalizacion:mapa:leer`, la interfaz aplica política *Fail-Closed* y despliega la pantalla institucional de **Acceso Restringido**.
2. **Solo lectura integral:**
   - La vista opera con el componente cartográfico compartido `MapaOperativoMando` en modo `readOnly={true}`: **no existen botones de creación, edición, asignación de patrullas ni despacho de cuadrillas** ni en la barra superior ni dentro de los popups.
   - Los marcadores no son arrastrables y cualquier intento de mutación directa contra la API con credenciales de Supervisor es rechazado por el backend con `403 Forbidden`.

---

## 3. Pasos para Operar el Mapa Integral

### Paso 1: Ingresar al Mapa Integral
1. Inicie sesión en SGRAI con una cuenta que posea el permiso `geolocalizacion:mapa:leer`.
2. En la barra lateral izquierda, diríjase al grupo **Estratégico** y haga clic en **Mapa Integral** (o seleccione la tarjeta **Mapa Integral Comunal** en `/gestion`).
3. Mientras se hidratan las 5 capas desde la API, el mapa muestra un indicador superpuesto **"Cargando capas geoespaciales..."**.

### Paso 2: Conmutar las 5 Capas Cartográficas
En la barra superior **Capas Cartográficas** puede activar o desactivar de forma independiente cada capa con su contador en vivo:

| Capa | Simbología en el Mapa | Qué Muestra |
|---|---|---|
| **1. Incidentes activos** | Pin gota coloreado por prioridad (`Crítica` rojo, `Alta` naranjo, `Media` teal, `Baja` gris) | Emergencias en estado `Reportado`, `En verificación` o `En atención`, con misión activa resumida y alerta FIBE si aplica (**sin datos personales del informante**). |
| **2. Puntos críticos** | Rombo con triángulo de alerta diferenciado por prioridad (`Baja` verde, `Media` teal, `Alta` naranjo, `Crítica` rojo) | Puntos críticos comunales catastrados y activos, indicando tipo de riesgo y cantidad de misiones preventivas activas. |
| **3. Recursos logísticos** | Cuadrado plano municipal (verde menta `Disponible`, naranjo `Bajo stock`, gris `En mantención`) | Activos físicos individuales disponibles u operativos en base (excluye recursos dados de baja o asignados a cuadrillas activas). |
| **4. Patrullas y cuadrillas** | Marcador circular (`Teal oscuro` Patrulla / `Gris carbón` Cuadrilla) con diferenciación de señal | Unidades desplegadas en terreno: borde continuo con punto verde para **Señal en vivo** (`senalActiva: true`, con rumbo y velocidad) vs borde discontinuo atenuado con indicador naranja para **Última posición persistida** (`senalActiva: false`). |
| **5. Límites delegaciones** | Polígonos GeoJSON traslúcidos con borde segmentado por delegación | Jurisdicción territorial de las cuatro Delegaciones Municipales de Valdivia (Norte, Sur, Costa y Calle Calle). |

### Paso 3: Filtrar por Delegación, Hacer Zoom y Centrar en Valdivia
1. **Filtrar por Delegación Municipal:** Use el selector **Delegación** en la barra superior para acotar las 5 capas simultáneamente a una jurisdicción específica o volver a **Todas las delegaciones**.
2. **Controles de Zoom y Centrado:**
   - Utilice los botones `+` / `−` del control de zoom de Leaflet (esquina superior izquierda del mapa) o la rueda del mouse.
   - Haga clic en **Centrar en Valdivia** para retornar suavemente a la vista comunal por defecto (`-39.8142, -73.2459`).
3. **Ubicar una unidad en terreno:** Cuando la capa **Patrullas y cuadrillas** está activa y existen unidades desplegadas, utilice la barra **Unidades en Terreno** para filtrar entre `Todas`, `Patrullas` y `Cuadrillas`, activar **Radio de precisión** GPS o elegir una unidad del selector y presionar **Ubicar unidad**.

### Paso 4: Consultar Fichas Informativas (Popups de Solo Lectura)
- Haga clic sobre cualquier marcador puntual (incidente, punto crítico, recurso, patrulla o cuadrilla) o sobre el polígono de una delegación municipal.
- Se abrirá una ficha técnica resumida con su código, estado actual, delegación y metadatos operativos, sin botones de acción táctica ni de despacho.

---

## 4. Actualización en Tiempo Real (Socket.io)

Al ingresar a la vista, el navegador autentica su conexión WebSocket con el token JWT y se suscribe a las salas `"mapa"` y `"supervisor"`:
- Los pulsos GPS (`telemetria:posicion`) actualizan la ubicación, rumbo y estado **Señal en vivo** de patrullas y cuadrillas al instante.
- Cuando una unidad detiene su telemetría (`telemetria:inactiva`), cambia a **Última posición persistida** o se retira si regresó a estado `Disponible`.
- Cambios en incidentes, misiones, puntos críticos, prevención, recuperación, eventos ATP, recursos, patrullas o cuadrillas refrescan automáticamente la capa correspondiente.
- También puede forzar una recarga manual de las 5 capas con el botón **Actualizar**.

---

## 5. Casos Especiales y Mensajes del Sistema

| Situación | Comportamiento en Pantalla | Qué Hacer |
|---|---|---|
| **Usuario sin permiso `geolocalizacion:mapa:leer`** | Se despliega **Acceso Restringido** (`Permisos insuficientes para el Mapa Integral Comunal`) y no se consultan los endpoints del mapa. | Solicite al Administrador la asignación del permiso `geolocalizacion:mapa:leer` en Roles y Permisos. |
| **Sin cartografía oficial de delegaciones (`geometry: null`)** | Se muestra un aviso informativo indicando que las delegaciones aún no cuentan con polígonos cargados; se omiten los trazados sin interrumpir las demás capas. | El mapa sigue plenamente operativo. Un administrador técnico puede cargar los polígonos oficiales en `sgrai-api` mediante `npm run db:limites`. |
| **Capa excede el límite de 2.000 registros (`meta.truncado === true`)** | Aparece un aviso no intrusivo indicando cuántos registros se muestran sobre el total activo (tope `2000`). | Utilice el selector **Delegación** para acotar el área territorial consultada. |
| **Error parcial en una capa o desconexión temporal** | Se informa el error de esa capa específica o el chip **Reconectando...** sin bloquear el mapa ni ocultar las demás capas. | Espere la reconexión automática o presione **Actualizar** tras restablecer conectividad. |

---

## 6. Relación con Otros Repositorios

- **`sgrai-api` (`v0.14.0`):** Provee las 5 capas de solo lectura (`GET /api/incidentes/mapa`, `GET /api/puntos-criticos/mapa`, `GET /api/recursos/mapa`, `GET /api/geolocalizacion/posiciones?incluirUltimaPersistida=true`, `GET /api/delegaciones/limites`), protege la sala Socket.io `"mapa"` con `geolocalizacion:mapa:leer` y garantiza `403 Forbidden` ante mutaciones del Supervisor. Ver documentación técnica en `sgrai-api/docs/api/geolocalizacion.md`.
- **`sgrai-pwa` (`web-app`):** Envía los pulsos de telemetría GPS desde las patrullas y cuadrillas en terreno que se reflejan en tiempo real en la Capa 4 de esta vista.

