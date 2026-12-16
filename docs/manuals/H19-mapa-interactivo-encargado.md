# Manual de Usuario: Mapa Interactivo Territorial del Encargado (H19)

- **Código de Historia:** H19
- **Rol Destinatario:** Encargado de Gestión del Riesgo de Desastres y Operaciones (Centro de Mando)
- **Permiso RBAC Requerido:** `incidentes:kanban` (o rol Administrador)
- **Ruta del Módulo:** `/gestion/centro-incidentes?tab=mapa` (también compatible con `?vista=mapa`)
- **Versión:** 1.0.0 (SGRAI)

---

## 1. Objetivo de la Funcionalidad

Proveer al Encargado una vista cartográfica interactiva en tiempo real sobre la comuna de Valdivia, con capas conmutables de incidentes activos, patrullas verificadoras, cuadrillas operativas, asistentes sociales en terreno y filtro destacado de casos con requerimiento de Ficha FIBE, permitiendo evaluar proximidad geográfica y ejecutar acciones rápidas de despacho desde el mismo mapa.

---

## 2. Pasos para Operar el Mapa Interactivo

1. **Acceder a la Vista de Mapa Operativo:**
   - Ingrese a **Centro de Incidentes** (`/gestion/centro-incidentes`) y seleccione la pestaña **"Mapa Operativo"** en el selector superior.

   ![Vista general del Mapa Operativo con capas cartográficas](./assets/H19-mapa-interactivo-encargado/01-vista-mapa-capas.png)

2. **Conmutar Capas Cartográficas:**
   - En la barra superior de **Capas Cartográficas**, active o desactive de forma independiente:
     - **Incidentes activos:** Muestra emergencias en estado `REPORTADO`, `VERIFICANDO` o `EN_ATENCION` (colores diferenciados por prioridad: Crítica `#D32F2F`, Alta `#E65100`, Media `#1B6F7D`, Baja `#5F676E`, con ícono de alerta y etiqueta textual).
     - **Patrullas:** Unidades verificadoras en terreno (color Teal Oscuro `#14505A`, ícono de escudo).
     - **Cuadrillas:** Cuadrillas operativas en terreno (color Carbón `#3B3F45`, ícono de casco).
     - **Asistentes Sociales:** Personal social en terreno (color Teal `#1B6F7D`, ícono de usuario).
     - **Solo Ficha FIBE:** Filtra y resalta únicamente los incidentes marcados con requerimiento de asistencia social (`requiere_asistencia_social = true`).

   ![Filtro destacado Solo Ficha FIBE activo en el mapa](./assets/H19-mapa-interactivo-encargado/02-filtro-fibe.png)

     - **Eventos de Prevención / Recuperación:** Capas operativas de seguimiento preventivo y post-desastre.

3. **Filtrar por Delegación y Centrar en Valdivia:**
   - Utilice el selector **"Delegación"** para acotar tanto incidentes como unidades a una delegación territorial específica.
   - Presione **"Centrar en Valdivia"** para restablecer la vista en las coordenadas base comunales DGRD (`-39.8142, -73.2459`).
   - Use los controles de zoom (`+` / `-`) o la rueda del mouse para acercar sectores específicos.

4. **Consultar Detalle y Despachar desde los Pines:**
   - **Al hacer clic en un pin de Incidente:** Se despliega un resumen con código, prioridad, dirección, estado y distintivo FIBE (si aplica), junto a los botones **"Ver detalle"** (abre el panel lateral completo del incidente) y **"Asignar patrulla"** (abre el modal de despacho cuando el incidente está pendiente de asignación).

   ![Popup de incidente con acciones rápidas en el mapa](./assets/H19-mapa-interactivo-encargado/03-incidente-popup.png)

   - **Al hacer clic en un pin de Unidad en Terreno:** Se abre el **panel lateral de unidad** con su estado operativo, delegación, última actualización GPS, vigencia de señal y botones de acción rápida (**"Centrar en mapa"**, **"Ver ficha de cuadrilla"** o **"Ver ficha del asistente"**).

---

## 3. Interpretación de Estados y Mensajes Esperables

| Situación | Comportamiento en Pantalla | Acción Recomendada |
|---|---|---|
| **Unidad con señal > 30 minutos** | El marcador se atenúa (`opacity: 0.58`) con borde discontinuo y el popup/drawer muestran `Señal > 30 min`. | Verifique comunicación radial o estado de la misión antes de despachar por proximidad. |
| **Desconexión temporal de Socket.io** | El indicador superior cambia a `Mapa sin conexión en vivo`. | Presione **"Actualizar"** para sincronizar manualmente mientras se restablece la sala `mapa`. |
| **Sin permiso `incidentes:kanban` (`403`)** | La pestaña "Mapa Operativo" no se habilita para el usuario. | Solicite al Administrador la asignación del permiso `incidentes:kanban`. |

---

## 4. Relación con Otros Módulos

- Las posiciones de patrullas, cuadrillas y asistentes sociales se alimentan desde `personal.ultima_ubicacion` y la telemetría emitida por `sgrai-pwa` en la sala WebSocket `mapa`.
- Esta base cartográfica es reutilizada posteriormente en modo solo lectura para el Dashboard Estratégico del Supervisor (H49).
