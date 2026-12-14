import type { paths } from '@/types/api-generated';
import {
  MAX_DIAS_RANGO_FECHAS_SUPERVISOR,
  validarRangoFechasFiltrosSupervisor,
} from '@/types/supervisorFiltros';
import {
  EstadoIncidenteEnum,
  EstadoRecursoEnum,
  ModoGraficoMensualEnum,
  ModoPanelInventarioEnum,
  OPCIONES_PERIODO_DASHBOARD_ENUM,
  PeriodoDashboardEnum,
  type OpcionPeriodoDashboard,
} from '@/lib/constants/dashboardEnums';

export {
  EstadoIncidenteEnum,
  EstadoRecursoEnum,
  ModoGraficoMensualEnum,
  ModoPanelInventarioEnum,
  PeriodoDashboardEnum,
};
export type { OpcionPeriodoDashboard };

export type DashboardEstadisticasQuery = NonNullable<
  paths['/api/dashboard/estadisticas']['get']['parameters']['query']
>;

export type DashboardEstadisticasResponseBody =
  paths['/api/dashboard/estadisticas']['get']['responses']['200']['content']['application/json'];

export type DashboardEstadisticasData = DashboardEstadisticasResponseBody['data'];
export type DashboardKpis = DashboardEstadisticasData['kpis'];
export type ResumenInventarioDashboard = DashboardEstadisticasData['inventario'];
export type AlertaBajoStockItem = ResumenInventarioDashboard['alertasBajoStock'][number];
export type ConsumoInventarioDelegacionItem =
  ResumenInventarioDashboard['consumoPorDelegacion'][number];
export type IncidenteMensualItem = DashboardEstadisticasData['incidentesMensuales'][number];
export type IncidenteTipologiaItem = DashboardEstadisticasData['incidentesPorTipologia'][number];
export type TiempoDelegacionItem = DashboardEstadisticasData['tiemposPorDelegacion'][number];
export type ConteoEstadosIncidente = DashboardEstadisticasData['incidentesPorEstado'];

export type PeriodoDashboard = PeriodoDashboardEnum;

export const OPCIONES_PERIODO_DASHBOARD: readonly OpcionPeriodoDashboard[] =
  OPCIONES_PERIODO_DASHBOARD_ENUM;

export interface FiltrosDashboardConsulta {
  periodo?: PeriodoDashboardEnum;
  delegacionId?: string;
  estado?: string;
  fechaDesde?: string;
  fechaHasta?: string;
  eventoAtpId?: string;
  busqueda?: string;
}

const MESES_CORTOS_ES = [
  'ene',
  'feb',
  'mar',
  'abr',
  'may',
  'jun',
  'jul',
  'ago',
  'sep',
  'oct',
  'nov',
  'dic',
] as const;

/**
 * Retorna la fecha calendario actual (YYYY-MM-DD) en zona horaria de Chile.
 */
export function obtenerFechaHoyChile(ahora: Date = new Date()): string {
  const formateador = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Santiago',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return formateador.format(ahora);
}

/**
 * Calcula fechaDesde y fechaHasta (YYYY-MM-DD) para un preset temporal rápido.
 */
export function calcularRangoPresetDashboard(
  preset: Exclude<PeriodoDashboardEnum, PeriodoDashboardEnum.PERSONALIZADO>,
  hoyYmd: string = obtenerFechaHoyChile()
): { fechaDesde: string; fechaHasta: string } {
  const [anioStr, mesStr] = hoyYmd.split('-');
  const anio = Number(anioStr);
  const mes = Number(mesStr);

  if (preset === PeriodoDashboardEnum.MES_ACTUAL) {
    return {
      fechaDesde: `${anioStr}-${mesStr}-01`,
      fechaHasta: hoyYmd,
    };
  }

  if (preset === PeriodoDashboardEnum.TRIMESTRE) {
    let mesInicio = mes - 2;
    let anioInicio = anio;
    if (mesInicio <= 0) {
      mesInicio += 12;
      anioInicio -= 1;
    }
    const mesInicioStr = String(mesInicio).padStart(2, '0');
    return {
      fechaDesde: `${anioInicio}-${mesInicioStr}-01`,
      fechaHasta: hoyYmd,
    };
  }

  return {
    fechaDesde: `${anioStr}-01-01`,
    fechaHasta: hoyYmd,
  };
}

/**
 * Determina qué preset corresponde al rango de fechas presente en la URL.
 */
export function detectarPresetDesdeFechas(
  fechaDesde: string,
  fechaHasta: string,
  hoyYmd: string = obtenerFechaHoyChile()
): PeriodoDashboardEnum {
  const desde = fechaDesde.trim();
  const hasta = fechaHasta.trim();

  if (!desde && !hasta) {
    return PeriodoDashboardEnum.MES_ACTUAL;
  }

  for (const preset of [
    PeriodoDashboardEnum.MES_ACTUAL,
    PeriodoDashboardEnum.TRIMESTRE,
    PeriodoDashboardEnum.ANIO,
  ] as const) {
    const rango = calcularRangoPresetDashboard(preset, hoyYmd);
    if (rango.fechaDesde === desde && rango.fechaHasta === hasta) {
      return preset;
    }
  }

  return PeriodoDashboardEnum.PERSONALIZADO;
}

/**
 * Formatea una duración en minutos a una etiqueta legible en español.
 */
export function formatearDuracionMinutos(minutos: number | null | undefined): string {
  if (minutos === null || minutos === undefined || !Number.isFinite(minutos)) {
    return 'Sin datos';
  }

  const totalMin = Math.max(0, Math.round(minutos));
  if (totalMin < 60) {
    return `${totalMin} min`;
  }

  const horas = Math.floor(totalMin / 60);
  const restoMin = totalMin % 60;
  return `${horas} h ${String(restoMin).padStart(2, '0')} min`;
}

/**
 * Formatea una duración en minutos para marcas de eje Y (ej. '0 min', '2 h 40 m', '5 h').
 */
export function formatearEjeDuracion(minutos: number): string {
  if (!Number.isFinite(minutos) || minutos <= 0) {
    return '0 min';
  }
  const totalMin = Math.round(minutos);
  if (totalMin < 60) {
    return `${totalMin} min`;
  }
  const horas = Math.floor(totalMin / 60);
  const resto = totalMin % 60;
  return resto === 0 ? `${horas} h` : `${horas} h ${resto} m`;
}

/**
 * Formatea una fecha YYYY-MM-DD a texto legible en español (ej. '1 dic 2026').
 */
export function formatearFechaCortaChile(fechaYmd: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(fechaYmd.trim());
  if (!match) {
    return fechaYmd;
  }
  const anio = match[1];
  const mesIdx = Number(match[2]) - 1;
  const dia = Number(match[3]);
  const mesCorto = MESES_CORTOS_ES[mesIdx] ?? match[2];
  return `${dia} ${mesCorto} ${anio}`;
}

/**
 * Abrevia el nombre oficial de una delegación territorial eliminando prefijos repetitivos.
 */
export function abreviarNombreDelegacion(nombre: string | null | undefined): string {
  const limpio = (nombre ?? '').trim();
  if (!limpio) {
    return 'Sin delegación';
  }
  return limpio.replace(/^Delegación\s+(Municipal\s+)?/i, '') || limpio;
}

/**
 * Retorna la forma singular o plural de un sustantivo según la cantidad.
 */
export function pluralizar(cantidad: number, singular: string, plural: string): string {
  return `${cantidad} ${cantidad === 1 ? singular : plural}`;
}

/**
 * Valida el rango de fechas del dashboard incluyendo el rango efectivo [fechaDesde, hoy]
 * cuando solo se especifica fechaDesde (evita fechas futuras o > 366 días).
 */
export function validarRangoFechasDashboard(
  fechaDesde: string,
  fechaHasta: string,
  hoyYmd: string = obtenerFechaHoyChile()
): string | null {
  const errorBase = validarRangoFechasFiltrosSupervisor(fechaDesde, fechaHasta);
  if (errorBase) {
    return errorBase;
  }

  const desde = fechaDesde.trim();
  const hasta = fechaHasta.trim();

  if (desde && !hasta) {
    const desdeMs = Date.parse(`${desde}T00:00:00Z`);
    const hoyMs = Date.parse(`${hoyYmd}T00:00:00Z`);

    if (desdeMs > hoyMs) {
      return 'La fecha "Desde" no puede ser posterior a la fecha actual cuando "Fecha hasta" está vacía.';
    }

    const diferenciaDias = (hoyMs - desdeMs) / 86_400_000;
    if (diferenciaDias > MAX_DIAS_RANGO_FECHAS_SUPERVISOR) {
      return `El rango efectivo entre "Fecha desde" y hoy no puede superar los ${MAX_DIAS_RANGO_FECHAS_SUPERVISOR} días.`;
    }
  }

  return null;
}
