/**
 * Contratos de datos, presets de estado y utilitarios puros de URLSearchParams
 * para la barra homogénea de filtros del módulo de Supervisión (H51).
 */

export interface FiltrosSupervisorState {
  delegacionId: string;
  estado: string;
  fechaDesde: string;
  fechaHasta: string;
  eventoAtpId: string;
  busqueda: string;
}

export type VistaSupervisor = 'dashboard' | 'incidentes' | 'misiones' | 'mapa' | 'reportes';

export interface OpcionEstadoSupervisor {
  valor: string;
  etiqueta: string;
}

export const FILTROS_SUPERVISOR_VACIOS: FiltrosSupervisorState = {
  delegacionId: '',
  estado: '',
  fechaDesde: '',
  fechaHasta: '',
  eventoAtpId: '',
  busqueda: '',
};

export const CLAVES_FILTROS_SUPERVISOR = [
  'delegacionId',
  'estado',
  'fechaDesde',
  'fechaHasta',
  'eventoAtpId',
  'busqueda',
] as const;

export const CLAVES_FILTROS_SUPERVISOR_TRANSVERSALES = [
  'delegacionId',
  'fechaDesde',
  'fechaHasta',
  'eventoAtpId',
  'busqueda',
] as const;

export const MAX_DIAS_RANGO_FECHAS_SUPERVISOR = 366;

export const OPCIONES_ESTADO_MISIONES_SUPERVISOR: readonly OpcionEstadoSupervisor[] = [
  { valor: 'PLANIFICADA', etiqueta: 'Planificada' },
  { valor: 'DESPACHADA', etiqueta: 'Despachada' },
  { valor: 'EN_CURSO', etiqueta: 'En Curso' },
  { valor: 'COMPLETADA', etiqueta: 'Completada' },
  { valor: 'CANCELADA', etiqueta: 'Cancelada' },
  { valor: 'RECHAZADA', etiqueta: 'Rechazada' },
] as const;

export const OPCIONES_ESTADO_INCIDENTES_SUPERVISOR: readonly OpcionEstadoSupervisor[] = [
  { valor: 'REPORTADO', etiqueta: 'Reportado' },
  { valor: 'VERIFICANDO', etiqueta: 'Verificando' },
  { valor: 'EN_ATENCION', etiqueta: 'En Atención' },
  { valor: 'RESUELTO', etiqueta: 'Resuelto' },
  { valor: 'NO_ABORDABLE', etiqueta: 'No Abordable' },
] as const;

export const OPCIONES_ESTADO_MAPA_SUPERVISOR: readonly OpcionEstadoSupervisor[] = [
  { valor: 'REPORTADO', etiqueta: 'Reportado' },
  { valor: 'VERIFICANDO', etiqueta: 'Verificando' },
  { valor: 'EN_ATENCION', etiqueta: 'En Atención' },
] as const;

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const FECHA_CORTA_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export function esFechaCalendarioIsoValida(valor: string): boolean {
  if (!FECHA_CORTA_REGEX.test(valor)) {
    return false;
  }

  const [anioStr, mesStr, diaStr] = valor.split('-');
  const anio = Number(anioStr);
  const mes = Number(mesStr);
  const dia = Number(diaStr);

  const fecha = new Date(Date.UTC(anio, mes - 1, dia));
  return (
    fecha.getUTCFullYear() === anio &&
    fecha.getUTCMonth() === mes - 1 &&
    fecha.getUTCDate() === dia
  );
}

/**
 * Valida en cliente la consistencia del rango de fechas de supervisión.
 * Retorna mensaje de error legible o null si es válido.
 */
export function validarRangoFechasFiltrosSupervisor(
  fechaDesde: string,
  fechaHasta: string
): string | null {
  const desde = fechaDesde.trim();
  const hasta = fechaHasta.trim();

  if (desde && !esFechaCalendarioIsoValida(desde)) {
    return 'La fecha "Desde" no corresponde a una fecha válida (YYYY-MM-DD).';
  }

  if (hasta && !esFechaCalendarioIsoValida(hasta)) {
    return 'La fecha "Hasta" no corresponde a una fecha válida (YYYY-MM-DD).';
  }

  if (desde && hasta) {
    const desdeMs = Date.parse(`${desde}T00:00:00Z`);
    const hastaMs = Date.parse(`${hasta}T00:00:00Z`);

    if (desdeMs > hastaMs) {
      return 'La fecha "Desde" no puede ser posterior a la fecha "Hasta".';
    }

    const diferenciaDias = (hastaMs - desdeMs) / 86_400_000;
    if (diferenciaDias > MAX_DIAS_RANGO_FECHAS_SUPERVISOR) {
      return `El rango de fechas no puede superar los ${MAX_DIAS_RANGO_FECHAS_SUPERVISOR} días.`;
    }
  }

  return null;
}

/**
 * Indica si una ruta pertenece al módulo de Supervisión (Dashboard, Incidentes, Misiones o Mapa).
 */
export function esRutaModuloSupervision(ruta: string): boolean {
  const rutaLimpia = ruta.split('?')[0].split('#')[0];
  return (
    rutaLimpia === '/gestion/supervisor' ||
    rutaLimpia.startsWith('/gestion/supervisor/') ||
    rutaLimpia === '/gestion/dashboard' ||
    rutaLimpia.startsWith('/gestion/dashboard/') ||
    rutaLimpia === '/gestion/reportes' ||
    rutaLimpia.startsWith('/gestion/reportes/')
  );
}

export interface ParsearFiltrosSupervisorOpciones {
  estadosPermitidos?: readonly string[];
}

/**
 * Parsea y sanea los parámetros de filtros homogéneos desde URLSearchParams o query string.
 * Ignora valores corruptos o inválidos sin lanzar excepciones.
 */
export function parsearFiltrosSupervisorDesdeSearchParams(
  origen: Pick<URLSearchParams, 'get'> | string,
  opciones?: ParsearFiltrosSupervisorOpciones
): FiltrosSupervisorState {
  const sp =
    typeof origen === 'string'
      ? new URLSearchParams(origen.startsWith('?') ? origen.slice(1) : origen)
      : origen;

  const delegacionRaw = (sp.get('delegacionId') || '').trim();
  const eventoAtpRaw = (sp.get('eventoAtpId') || '').trim();
  const estadoRaw = (sp.get('estado') || '').trim().toUpperCase();
  const fechaDesdeRaw = (sp.get('fechaDesde') || '').trim();
  const fechaHastaRaw = (sp.get('fechaHasta') || '').trim();
  const busquedaRaw = (sp.get('busqueda') || '').trim().slice(0, 120);

  const estadosPermitidosSet =
    opciones?.estadosPermitidos && opciones.estadosPermitidos.length > 0
      ? new Set(opciones.estadosPermitidos.map((e) => e.toUpperCase()))
      : null;

  const estadoValido =
    estadoRaw &&
    (!estadosPermitidosSet || estadosPermitidosSet.has(estadoRaw))
      ? estadoRaw
      : '';

  return {
    delegacionId: UUID_REGEX.test(delegacionRaw) ? delegacionRaw : '',
    estado: estadoValido,
    fechaDesde: esFechaCalendarioIsoValida(fechaDesdeRaw) ? fechaDesdeRaw : '',
    fechaHasta: esFechaCalendarioIsoValida(fechaHastaRaw) ? fechaHastaRaw : '',
    eventoAtpId: UUID_REGEX.test(eventoAtpRaw) ? eventoAtpRaw : '',
    busqueda: busquedaRaw,
  };
}

export interface SerializarFiltrosSupervisorOpciones {
  reiniciarPagina?: boolean;
}

/**
 * Serializa los filtros del Supervisor en una nueva instancia de URLSearchParams,
 * preservando otros parámetros ajenos de la vista (ej. tipoMision, limit).
 */
export function serializarFiltrosSupervisorASearchParams(
  filtros: FiltrosSupervisorState,
  baseParams?: Pick<URLSearchParams, 'toString'> | string,
  opciones?: SerializarFiltrosSupervisorOpciones
): URLSearchParams {
  const params = new URLSearchParams(
    typeof baseParams === 'string'
      ? baseParams.startsWith('?')
        ? baseParams.slice(1)
        : baseParams
      : baseParams?.toString() ?? ''
  );

  for (const clave of CLAVES_FILTROS_SUPERVISOR) {
    const valor = filtros[clave]?.trim();
    if (valor) {
      params.set(clave, valor);
    } else {
      params.delete(clave);
    }
  }

  if (opciones?.reiniciarPagina) {
    params.delete('page');
  }

  return params;
}

export interface ConstruirUrlSupervisorOpciones {
  preservarEstado?: boolean;
}

/**
 * Construye una URL destino dentro del módulo de Supervisión preservando los filtros
 * transversales activos (delegacionId, fechaDesde, fechaHasta, eventoAtpId, busqueda).
 * Por defecto omite `estado` al cambiar de entidad (ej. Misiones -> Incidentes).
 */
export function construirUrlSupervisorConFiltros(
  rutaDestino: string,
  origen: FiltrosSupervisorState | Pick<URLSearchParams, 'get'> | string,
  opciones?: ConstruirUrlSupervisorOpciones
): string {
  const filtros: FiltrosSupervisorState =
    typeof origen === 'string' || ('get' in origen && typeof origen.get === 'function')
      ? parsearFiltrosSupervisorDesdeSearchParams(origen)
      : (origen as FiltrosSupervisorState);

  const [rutaBase, queryExistente = ''] = rutaDestino.split('?');
  const params = new URLSearchParams(queryExistente);

  for (const clave of CLAVES_FILTROS_SUPERVISOR_TRANSVERSALES) {
    const valor = filtros[clave]?.trim();
    if (valor) {
      params.set(clave, valor);
    }
  }

  if (opciones?.preservarEstado && filtros.estado?.trim()) {
    params.set('estado', filtros.estado.trim());
  }

  const queryFinal = params.toString();
  return queryFinal ? `${rutaBase}?${queryFinal}` : rutaBase;
}

export function contarFiltrosSupervisorActivos(
  filtros: FiltrosSupervisorState,
  opciones?: { incluirEstado?: boolean }
): number {
  let total = 0;
  if (filtros.delegacionId.trim()) total += 1;
  if (opciones?.incluirEstado !== false && filtros.estado.trim()) total += 1;
  if (filtros.fechaDesde.trim() || filtros.fechaHasta.trim()) total += 1;
  if (filtros.eventoAtpId.trim()) total += 1;
  if (filtros.busqueda.trim()) total += 1;
  return total;
}
