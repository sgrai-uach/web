/**
 * Rutas canónicas del sistema SGRAI.
 *
 * Centraliza los destinos de navegación institutional para evitar rutas
 * inexistentes (HTTP 404) y duplicación de literales en los módulos.
 */

/** Panel de gestión (oficina). Destino por defecto tras autenticarse. */
export const RUTA_INICIO_GESTION = '/gestion';

/** Portal de terreno (PWA móvil). */
export const RUTA_INICIO_TERRENO = '/terreno';

/** Listado de misiones de patrulla en terreno. */
export const RUTA_TERRENO_PATRULLA = '/terreno/patrulla/misiones';

/** Listado de misiones de cuadrilla en terreno. */
export const RUTA_TERRENO_CUADRILLA = '/terreno/cuadrilla/misiones';

/** Catálogo de Eventos de Alerta Temprana Preventiva (H62). */
export const RUTA_EVENTOS_ATP = '/gestion/admin/eventos-atp';

/** Alta de Evento de Alerta Temprana Preventiva (H61). */
export const RUTA_NUEVO_EVENTO_ATP = '/gestion/admin/eventos-atp/nuevo';

/** Listado comunal de incidentes en modo solo lectura para Supervisor (H47). */
export const RUTA_SUPERVISOR_INCIDENTES = '/gestion/supervisor/incidentes';

/** Vista cartográfica integral de solo lectura para Supervisor (H49). */
export const RUTA_MAPA_SUPERVISOR = '/gestion/supervisor/mapa';

/** Vista cartográfica táctica del Centro de Mando (H19). */
export const RUTA_MAPA_OPERATIVO = '/gestion/centro-incidentes?vista=mapa';
