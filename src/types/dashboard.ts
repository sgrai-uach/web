import type { paths } from '@/types/api-generated';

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

export type PeriodoDashboard = 'mes_actual' | 'trimestre' | 'anio' | 'personalizado';

export interface OpcionPeriodoDashboard {
  valor: PeriodoDashboard;
  etiqueta: string;
}

export const OPCIONES_PERIODO_DASHBOARD: readonly OpcionPeriodoDashboard[] = [
  { valor: 'mes_actual', etiqueta: 'Mes actual' },
  { valor: 'trimestre', etiqueta: 'Trimestre' },
  { valor: 'anio', etiqueta: 'Año' },
  { valor: 'personalizado', etiqueta: 'Personalizado' },
] as const;

export interface FiltrosDashboardConsulta {
  periodo?: PeriodoDashboard;
  delegacionId?: string;
  estado?: string;
  fechaDesde?: string;
  fechaHasta?: string;
  eventoAtpId?: string;
  busqueda?: string;
}

/**
 * Retorna la fecha calendario actual (YYYY-MM-DD) en zona horaria America/Santiago.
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
  preset: Exclude<PeriodoDashboard, 'personalizado'>,
  hoyYmd: string = obtenerFechaHoyChile()
): { fechaDesde: string; fechaHasta: string } {
  const [anioStr, mesStr] = hoyYmd.split('-');
  const anio = Number(anioStr);
  const mes = Number(mesStr);

  if (preset === 'mes_actual') {
    return {
      fechaDesde: `${anioStr}-${mesStr}-01`,
      fechaHasta: hoyYmd,
    };
  }

  if (preset === 'trimestre') {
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
): PeriodoDashboard {
  const desde = fechaDesde.trim();
  const hasta = fechaHasta.trim();

  if (!desde && !hasta) {
    return 'mes_actual';
  }

  for (const preset of ['mes_actual', 'trimestre', 'anio'] as const) {
    const rango = calcularRangoPresetDashboard(preset, hoyYmd);
    if (rango.fechaDesde === desde && rango.fechaHasta === hasta) {
      return preset;
    }
  }

  return 'personalizado';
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
