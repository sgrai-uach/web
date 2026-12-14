# Manual de Usuario: Filtros Homogéneos en Vistas del Supervisor (H51)

> **Módulo:** Dashboard Estratégico y Supervisión Operativa  
> **Historia de Usuario:** H51 — Filtros en vistas del Supervisor  
> **Rol Destinatario:** Supervisor Estratégico  
> **Sistema:** SGRAI — Dirección de Gestión de Riesgos de Desastres, Municipalidad de Valdivia  
> **Vistas Integradas en esta Rama (4/4 CA-1):** Dashboard (`/gestion/dashboard`), Incidentes (`/gestion/supervisor/incidentes`), Misiones (`/gestion/supervisor/misiones`) y Mapa Integral (`/gestion/supervisor/mapa`).

---

## 1. Objetivo de la Funcionalidad

Proveer al **Supervisor Estratégico** una barra de filtros uniforme, predecible y compartible mediante URL para todo el módulo de supervisión. En esta rama (`H51`), la barra unificada (`BarraFiltrosSupervisor`) y la sincronización bidireccional con `URLSearchParams` (`useFiltrosSupervisor`) quedan operativas en las **4 vistas del módulo** (`/gestion/dashboard`, `/gestion/supervisor/incidentes`, `/gestion/supervisor/misiones` y `/gestion/supervisor/mapa`), con navegación real entre todas ellas desde `AppSidebar` preservando los filtros transversales activos.

---

## 2. Criterios de Filtrado Estandarizados

1. **Búsqueda libre (`busqueda`):** Filtra por código, título, dirección, descripción o unidad asignada. Aplica un breve retardo automático (*debounce* de 300 ms) para evitar consultas innecesarias mientras escribe.
2. **Delegación Municipal (`delegacionId`):** Segmenta los registros según su delegación territorial (`Norte`, `Sur`, `Costa`, `Calle Calle`).
3. **Estado (`estado`):** Filtra por el estado operativo propio de la entidad consultada (ej. `EN_CURSO` en Misiones, `EN_ATENCION` en Incidentes).
4. **Rango de fechas (`fechaDesde` / `fechaHasta`):** Acota los registros por fecha de creación en zona horaria de Chile (`America/Santiago`).
5. **Evento ATP (`eventoAtpId`):** Restringe los resultados a una Alerta Temprana Preventiva específica.

---

## 3. Pasos para Utilizar y Compartir Filtros

1. **Aplicar filtros en la cabecera:** Seleccione uno o más criterios en la barra **Filtros de Supervisión**. Las tablas y listados se actualizarán automáticamente.
2. **Compartir o recargar manteniendo el contexto:** Cada cambio se sincroniza de forma inmediata con los parámetros de la URL del navegador (`?delegacionId=...&fechaDesde=...`). Puede copiar el enlace y enviarlo a otro usuario autorizado o recargar la página (`F5`) conservando exactamente la misma búsqueda.
3. **Navegar entre vistas del módulo:** Al cambiar entre vistas del módulo de supervisión desde la barra lateral, SGRAI preserva automáticamente los filtros transversales activos (`delegacionId`, `fechaDesde`, `fechaHasta`, `eventoAtpId` y `busqueda`).
4. **Limpiar filtros:** Haga clic en el botón **Limpiar Filtros** (en la cabecera de la barra) para restablecer todos los criterios y limpiar la URL en un solo paso, o cierre un chip individual desde la fila de *Filtros activos*.

---

## 4. Casos Especiales y Mensajes del Sistema

- **Rango de fechas inválido:** Si selecciona una fecha *Desde* posterior a *Hasta*, o un intervalo superior a **366 días**, la barra mostrará una alerta en rojo indicando la corrección necesaria antes de consultar al servidor.
- **Sin resultados coincidentes (`EmptyState`):** Si la combinación de filtros no arroja registros, se mostrará el estado vacío institucional con acceso directo para limpiar filtros.

---

## 5. Relación con Otros Repositorios

- **API Backend (`sgrai-api`):** Los parámetros estandarizados están respaldados por el esquema `FiltrosSupervisorQuerySchema` (`src/lib/shared/supervisor-filters.schema.ts`) y los endpoints `GET /api/dashboard/estadisticas`, `GET /api/incidentes`, `GET /api/misiones`, `GET /api/incidentes/mapa` y `GET /api/geolocalizacion/posiciones` (estándar H34 + H45 + H47 + H48 + H49 + H51).
