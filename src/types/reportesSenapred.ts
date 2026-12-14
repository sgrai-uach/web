import { obtenerFechaHoyChile } from './dashboard';

export type FormatoReporteSenapred = 'pdf' | 'csv';

export type PresetPeriodoReporte =
  | 'hoy'
  | 'ultimos_7_dias'
  | 'mes_actual'
  | 'trimestre'
  | 'personalizado';

export const OPCIONES_PRESET_REPORTE_SENAPRED: ReadonlyArray<{
  valor: PresetPeriodoReporte;
  etiqueta: string;
}> = [
  { valor: 'hoy', etiqueta: 'Hoy' },
  { valor: 'ultimos_7_dias', etiqueta: 'Últimos 7 días' },
  { valor: 'mes_actual', etiqueta: 'Mes actual' },
  { valor: 'trimestre', etiqueta: 'Trimestre' },
  { valor: 'personalizado', etiqueta: 'Personalizado' },
];

export const OPCIONES_FORMATO_REPORTE_SENAPRED: ReadonlyArray<{
  valor: FormatoReporteSenapred;
  etiqueta: string;
  descripcion: string;
}> = [
  {
    valor: 'pdf',
    etiqueta: 'PDF Formal (Informe Alfa 37G)',
    descripcion: 'Documento oficial paginado para envío y firma institucional.',
  },
  {
    valor: 'csv',
    etiqueta: 'CSV / Excel UTF-8',
    descripcion: 'Tabla estructurada delimitada por punto y coma para análisis.',
  },
];

export interface FiltrosExportacionSenapred {
  fechaDesde: string;
  fechaHasta: string;
  delegacionId?: string;
  eventoAtpId?: string;
  formato: FormatoReporteSenapred;
}

export interface ResultadoExportacionSenapred {
  exito: boolean;
  nombreArchivo?: string;
  auditoriaId?: string | null;
  formato?: FormatoReporteSenapred;
  generadoEn?: string;
  mensaje: string;
  codigoError?: number;
  erroresCampo?: Array<{ campo: string; mensaje: string }>;
}

export function calcularRangoPresetReporteSenapred(
  preset: Exclude<PresetPeriodoReporte, 'personalizado'>,
  ahora: Date = new Date()
): { fechaDesde: string; fechaHasta: string } {
  const hoy = obtenerFechaHoyChile(ahora);
  const [anioStr, mesStr, diaStr] = hoy.split('-');
  const anio = Number(anioStr);
  const mes = Number(mesStr);
  const dia = Number(diaStr);

  if (preset === 'hoy') {
    return { fechaDesde: hoy, fechaHasta: hoy };
  }

  if (preset === 'ultimos_7_dias') {
    const fecha = new Date(Date.UTC(anio, mes - 1, dia - 6));
    const desde = `${fecha.getUTCFullYear()}-${String(fecha.getUTCMonth() + 1).padStart(
      2,
      '0'
    )}-${String(fecha.getUTCDate()).padStart(2, '0')}`;
    return { fechaDesde: desde, fechaHasta: hoy };
  }

  if (preset === 'trimestre') {
    let mesInicio = mes - 2;
    let anioInicio = anio;
    if (mesInicio <= 0) {
      mesInicio += 12;
      anioInicio -= 1;
    }
    return {
      fechaDesde: `${anioInicio}-${String(mesInicio).padStart(2, '0')}-01`,
      fechaHasta: hoy,
    };
  }

  return {
    fechaDesde: `${anioStr}-${mesStr}-01`,
    fechaHasta: hoy,
  };
}

export function detectarPresetReporteDesdeFechas(
  fechaDesde: string,
  fechaHasta: string,
  ahora: Date = new Date()
): PresetPeriodoReporte {
  const desde = fechaDesde.trim();
  const hasta = fechaHasta.trim();

  if (!desde || !hasta) {
    return 'personalizado';
  }

  for (const preset of ['hoy', 'ultimos_7_dias', 'mes_actual', 'trimestre'] as const) {
    const rango = calcularRangoPresetReporteSenapred(preset, ahora);
    if (rango.fechaDesde === desde && rango.fechaHasta === hasta) {
      return preset;
    }
  }

  return 'personalizado';
}

const REGEX_FECHA_ISO_CORTA = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Deriva un rango inicial consistente cuando la URL trae parámetros parciales
 * (ej. solo `fechaHasta` de un mes anterior), evitando que `fechaDesde > fechaHasta`.
 */
export function resolverRangoInicialReporteSenapred({
  fechaDesdeUrl,
  fechaHastaUrl,
  ahora = new Date(),
}: {
  fechaDesdeUrl?: string;
  fechaHastaUrl?: string;
  ahora?: Date;
}): { fechaDesde: string; fechaHasta: string } {
  const rangoDefecto = calcularRangoPresetReporteSenapred('mes_actual', ahora);
  const desdeValida =
    typeof fechaDesdeUrl === 'string' && REGEX_FECHA_ISO_CORTA.test(fechaDesdeUrl.trim())
      ? fechaDesdeUrl.trim()
      : undefined;
  const hastaValida =
    typeof fechaHastaUrl === 'string' && REGEX_FECHA_ISO_CORTA.test(fechaHastaUrl.trim())
      ? fechaHastaUrl.trim()
      : undefined;

  if (desdeValida && hastaValida) {
    return { fechaDesde: desdeValida, fechaHasta: hastaValida };
  }

  if (hastaValida && !desdeValida) {
    const [anio, mes] = hastaValida.split('-');
    return {
      fechaDesde: `${anio}-${mes}-01`,
      fechaHasta: hastaValida,
    };
  }

  if (desdeValida && !hastaValida) {
    return {
      fechaDesde: desdeValida,
      fechaHasta:
        desdeValida > rangoDefecto.fechaHasta
          ? desdeValida
          : rangoDefecto.fechaHasta,
    };
  }

  return rangoDefecto;
}
