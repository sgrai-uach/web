# Manual de Usuario: Filtros Homogéneos en Vistas del Supervisor (H51)

> **Módulo:** Dashboard Estratégico y Supervisión Operativa  
> **Historia de Usuario:** H51 — Filtros en vistas del Supervisor  
> **Rol Destinatario:** Supervisor Estratégico  
> **Sistema:** SGRAI — Dirección de Gestión de Riesgos de Desastres, Municipalidad de Valdivia  
> **Vistas Integradas en esta Rama:** Misiones (`/gestion/supervisor/misiones`) y Mapa Integral (`/gestion/supervisor/mapa`)  
> **Vistas Transversales en Convergencia:** Dashboard (`/gestion/dashboard`, rama hija `H45` PR `#77`/`#79` ya construida sobre `H51`) e Incidentes (`/gestion/supervisor/incidentes`, `H47` PR `#73`/`#75` pendiente de merge a `develop`).

---

## 1. Objetivo de la Funcionalidad

Proveer al **Supervisor Estratégico** una barra de filtros uniforme, predecible y compartible mediante URL para el módulo de supervisión. En esta rama (`H51`), la barra unificada y la sincronización bidireccional con `URLSearchParams` quedan operativas en `/gestion/supervisor/misiones` y `/gestion/supervisor/mapa` (con navegación real entre ambas preservando filtros transversales), mientras que el contrato compartido (`useFiltrosSupervisor` y `BarraFiltrosSupervisor`) ya es consumido por Dashboard (`H45`, PR `#77`/`#79` sobre `H51`) y queda listo para Incidentes (`H47`, PR `#73`/`#75`) al converger en `develop`.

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

- **API Backend (`sgrai-api`):** Los parámetros estandarizados están respaldados por el esquema `FiltrosSupervisorQuerySchema` (`src/lib/shared/supervisor-filters.schema.ts`) y los endpoints `GET /api/misiones`, `GET /api/incidentes` y `GET /api/incidentes/mapa` (estándar H34 + H49 + H51).
