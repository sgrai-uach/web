/**
 * Utilidades para formateo de tiempos y duraciones en el SGRAI.
 */

/**
 * Convierte la cantidad de minutos de espera de un aviso en una representación
 * humana legible según el tiempo transcurrido:
 * - 0 min o menor: "Ahora"
 * - 1 a 59 min: "{X} min"
 * - 60 a 1439 min: "{H} h" o "{H} h {M} min"
 * - >= 1440 min (1 día o más): "{D} d" o "{D} d {H} h"
 *
 * @param minutos Cantidad de minutos transcurridos en espera
 * @returns Cadena formateada para visualización en tablas y modales
 */
export function formatearTiempoEspera(minutos: number): string {
  if (typeof minutos !== 'number' || isNaN(minutos) || minutos <= 0) {
    return 'Ahora';
  }

  const mins = Math.floor(minutos);

  if (mins < 60) {
    return `${mins} min`;
  }

  const horas = Math.floor(mins / 60);
  const minsRestantes = mins % 60;

  if (mins < 1440) {
    if (minsRestantes === 0) {
      return `${horas} h`;
    }
    return `${horas} h ${minsRestantes} min`;
  }

  const dias = Math.floor(mins / 1440);
  const horasRestantes = Math.floor((mins % 1440) / 60);

  if (horasRestantes === 0) {
    return `${dias} d`;
  }
  return `${dias} d ${horasRestantes} h`;
}

/**
 * Formatea una marca de tiempo ISO 8601 a una etiqueta relativa legible para
 * telemetría en tiempo real (ej. "Ahora", "Hace 15 s", "Hace 2 min").
 *
 * @param isoString Fecha/hora en formato ISO 8601
 * @param ahoraMs Timestamp actual en ms (inyectable para pruebas deterministas)
 */
export function formatearTiempoRelativo(
  isoString?: string | null,
  ahoraMs: number = Date.now()
): string {
  if (!isoString) return 'Sin registro';

  const fechaMs = Date.parse(isoString);
  if (Number.isNaN(fechaMs)) return 'Sin registro';

  const diffSeg = Math.max(0, Math.floor((ahoraMs - fechaMs) / 1000));

  if (diffSeg < 5) {
    return 'Ahora';
  }
  if (diffSeg < 60) {
    return `Hace ${diffSeg} s`;
  }

  const diffMin = Math.floor(diffSeg / 60);
  if (diffMin < 60) {
    return `Hace ${diffMin} min`;
  }

  const diffHoras = Math.floor(diffMin / 60);
  return `Hace ${diffHoras} h`;
}

export const ZONA_HORARIA_CHILE = 'America/Santiago';

const ESTADOS_INCIDENTE_CERRADOS = new Set(['RESUELTO', 'NO_ABORDABLE']);
const FECHA_ISO_CORTA_REGEX = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Determina si el estado canónico de un incidente corresponde a un estado cerrado.
 */
export function esEstadoIncidenteCerrado(estado?: string | null): boolean {
  if (!estado) return false;
  return ESTADOS_INCIDENTE_CERRADOS.has(estado.trim().toUpperCase());
}

/**
 * Formatea una fecha ISO 8601 en formato chileno (dd-mm-aaaa HH:mm) usando America/Santiago.
 */
export function formatearFechaHoraChile(
  isoString?: string | null,
  fallback = 'Sin registro'
): string {
  if (!isoString) return fallback;
  const fecha = new Date(isoString);
  if (Number.isNaN(fecha.getTime())) return fallback;

  return fecha.toLocaleString('es-CL', {
    timeZone: ZONA_HORARIA_CHILE,
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    hourCycle: 'h23',
  });
}

/**
 * Formatea una fecha ISO 8601 a hora de 24 horas (HH:mm) usando America/Santiago.
 */
export function formatearHoraChile(
  isoString?: string | null,
  fallback = ''
): string {
  if (!isoString) return fallback;
  const fecha = new Date(isoString);
  if (Number.isNaN(fecha.getTime())) return fallback;

  return new Intl.DateTimeFormat('es-CL', {
    timeZone: ZONA_HORARIA_CHILE,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    hourCycle: 'h23',
  }).format(fecha);
}

export interface TiempoTranscurridoIncidenteInput {
  estado?: string | null;
  creadoEn?: string | null;
  fechaCierre?: string | null;
  actualizadoEn?: string | null;
}

export interface ResultadoTiempoTranscurrido {
  texto: string;
  minutos: number;
  esCerrado: boolean;
}

/**
 * Calcula el tiempo transcurrido de un incidente:
 * - Activo (REPORTADO, VERIFICANDO, EN_ATENCION): desde creadoEn hasta ahora.
 * - Cerrado (RESUELTO, NO_ABORDABLE): desde creadoEn hasta fechaCierre
 *   (usando actualizadoEn como respaldo si fechaCierre viene null en registros históricos).
 */
export function calcularTiempoTranscurridoIncidente(
  incidente: TiempoTranscurridoIncidenteInput,
  ahoraMs: number = Date.now()
): ResultadoTiempoTranscurrido {
  const esCerrado = esEstadoIncidenteCerrado(incidente.estado);

  if (!incidente.creadoEn) {
    return { texto: 'Sin registro', minutos: 0, esCerrado };
  }

  const inicioMs = Date.parse(incidente.creadoEn);
  if (Number.isNaN(inicioMs)) {
    return { texto: 'Sin registro', minutos: 0, esCerrado };
  }

  let finMs = ahoraMs;
  if (esCerrado) {
    const cierreMs = incidente.fechaCierre ? Date.parse(incidente.fechaCierre) : Number.NaN;
    const actualizadoMs = incidente.actualizadoEn ? Date.parse(incidente.actualizadoEn) : Number.NaN;
    if (!Number.isNaN(cierreMs)) {
      finMs = cierreMs;
    } else if (!Number.isNaN(actualizadoMs)) {
      finMs = actualizadoMs;
    } else {
      finMs = inicioMs;
    }
  }

  const diffMin = Math.max(0, Math.floor((finMs - inicioMs) / 60000));
  const texto = diffMin < 1 ? '< 1 min' : formatearTiempoEspera(diffMin);

  return {
    texto,
    minutos: diffMin,
    esCerrado,
  };
}

function parseFechaUtcMs(fechaStr: string): number | null {
  if (!FECHA_ISO_CORTA_REGEX.test(fechaStr)) return null;
  const [anio, mes, dia] = fechaStr.split('-').map(Number);
  const utc = Date.UTC(anio, mes - 1, dia);
  const verificacion = new Date(utc);
  if (
    verificacion.getUTCFullYear() !== anio ||
    verificacion.getUTCMonth() !== mes - 1 ||
    verificacion.getUTCDate() !== dia
  ) {
    return null;
  }
  return utc;
}

/**
 * Valida el rango de fechas de consulta (YYYY-MM-DD) para la vista de supervisión (H47):
 * - fechaDesde <= fechaHasta
 * - Diferencia máxima de 366 días
 */
export function validarRangoFechasSupervision(
  fechaDesde?: string,
  fechaHasta?: string
): string | null {
  const desde = fechaDesde?.trim() || '';
  const hasta = fechaHasta?.trim() || '';

  let desdeMs: number | null = null;
  let hastaMs: number | null = null;

  if (desde) {
    desdeMs = parseFechaUtcMs(desde);
    if (desdeMs === null) {
      return 'La fecha "Desde" no tiene un formato válido (AAAA-MM-DD).';
    }
  }

  if (hasta) {
    hastaMs = parseFechaUtcMs(hasta);
    if (hastaMs === null) {
      return 'La fecha "Hasta" no tiene un formato válido (AAAA-MM-DD).';
    }
  }

  if (desdeMs !== null && hastaMs !== null) {
    if (desdeMs > hastaMs) {
      return 'La fecha "Desde" no puede ser posterior a la fecha "Hasta".';
    }
    const diffDias = Math.round((hastaMs - desdeMs) / 86400000);
    if (diffDias > 366) {
      return 'El rango máximo permitido es de 366 días.';
    }
  }

  return null;
}
