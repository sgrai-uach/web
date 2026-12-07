# Manual de Usuario: Dashboard Estadístico de Gestión (H45)

> **Módulo:** Dashboard Estratégico y Supervisión Operativa  
> **Historia de Usuario:** H45 — Dashboard estadístico (Supervisor)  
> **Rol Destinatario:** Supervisor Estratégico (y Administrador)  
> **Sistema:** SGRAI — Dirección de Gestión de Riesgos de Desastres, Municipalidad de Valdivia  
> **Ruta Web:** `/gestion/dashboard`

---

## 1. Objetivo de la Funcionalidad

Proveer al **Supervisor Estratégico** un tablero analítico de solo lectura que consolide en tiempo real el consumo de inventario municipal, las alertas de bajo stock (`BAJO_STOCK`), las tendencias mensuales de incidentes por estado y tipología, y los tiempos promedio de respuesta y resolución por delegación territorial.

---

## 2. Guía de Interpretación de Indicadores y Gráficos

1. **Tarjetas KPI Superiores:**
   - **Total Incidentes:** Cantidad total de incidentes registrados en el período seleccionado, junto al desglose de activos, resueltos y tasa de resolución (`%`).
   - **Consumo Inventario:** Porcentaje global de unidades actualmente asignadas o en uso en terreno respecto al total inventariado.
   - **Alertas Bajo Stock:** Cantidad de recursos activos cuyo stock disponible es menor o igual al umbral mínimo configurado.
   - **Tiempo Respuesta Prom.:** Tiempo promedio (en minutos u horas) desde el reporte del incidente hasta el despacho/inicio de su primera misión no cancelada.
   - **Tiempo Resolución Prom.:** Tiempo promedio desde el reporte hasta el cierre formal (`Resuelto`) del incidente.
2. **Incidentes Mensuales (Por estado / Por tipología):** Gráfico de barras apiladas por mes calendario con selector de agrupación y vista de desglose cuando se consulta un único mes. Permite hacer clic en un estado de la leyenda para filtrar el dashboard (*cross-filtering*).
3. **Incidentes por Tipología:** Ranking horizontal proporcional de categorías de afectación con indicador de tipología predominante y cobertura del top 3.
4. **Tiempos Promedio por Delegación:** Comparativa gráfica y tabla resumen exacta entre tiempo de respuesta inicial y resolución por delegación territorial (`Norte`, `Sur`, `Costa`, `Calle Calle`). Al hacer clic en una delegación, filtra el dashboard por ese territorio.
5. **Consumo de Inventario y Alertas (Alertas / Por delegación):** Barra proporcional por estado operativo del equipamiento con pestañas para inspeccionar tanto las alertas de reposición como el porcentaje de consumo por delegación.

---

## 3. Pasos para Consultar y Filtrar el Dashboard

1. **Ingresar al módulo:** Desde el menú lateral en la sección **Estratégico → Dashboard y Reportes**, o desde el Portal de Gestión en la tarjeta **Dashboard Estratégico**.
2. **Seleccionar período rápido:** Use los botones **Mes actual**, **Trimestre**, **Año** o **Personalizado** en la cabecera superior de filtros. El rango por defecto al ingresar sin parámetros es **Mes actual**.
3. **Segmentar y explorar:** Combine el período con **Delegación Municipal**, **Estado**, **Evento ATP**, **Búsqueda libre** o haga clic directamente en una delegación o estado dentro de los gráficos. Todos los filtros se sincronizan con la URL del navegador para compartir enlaces o navegar hacia **Ver misiones del período** preservando el contexto.
4. **Actualizar o limpiar filtros:** Pulse **Actualizar** para refrescar los cálculos desde el servidor o **Limpiar Filtros** para volver al estado inicial.

---

## 4. Casos Especiales y Mensajes del Sistema

- **Acceso Restringido (`403 Forbidden`):** Si su cuenta no posee el permiso `dashboard:estadisticas:leer`, el sistema mostrará la pantalla de acceso restringido solicitando la asignación al Administrador.
- **Rango de fechas inválido:** Si `fechaDesde` es posterior a `fechaHasta` o el intervalo supera **366 días**, se mostrará una alerta en pantalla antes de consultar al servidor.
- **Sin datos (`EmptyState`):** Si no hay incidentes o recursos para la combinación de filtros aplicada, se mostrará el estado vacío institucional con acceso directo a **Limpiar Filtros**.

---

## 5. Relación con Otros Repositorios

- **API Backend (`sgrai-api`):** Consume el endpoint `GET /api/dashboard/estadisticas` protegido por `dashboard:estadisticas:leer` y documentado en [`reporteria-y-analitica.md`](../../../api/docs/api/reporteria-y-analitica.md).
- **Filtros transversales (H51):** Al navegar desde el Dashboard hacia **Supervisión de Misiones** (`/gestion/supervisor/misiones`) en la barra lateral, los filtros transversales activos (`delegacionId`, `fechaDesde`, `fechaHasta`, `eventoAtpId`, `busqueda`) se preservan automáticamente.
