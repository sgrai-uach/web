import { obtenerFechaHoyChile } from './dashboard';
import type { components } from './api-generated';

export type FormatoReporteSenapred = 'pdf' | 'csv';

export type TipoEventoSenapred =
  components['schemas']['TipoEventoSenapred'];

export type CategoriaAfectacionSenapred =
  components['schemas']['ClasificacionAfectacionPersonaSenapred'];

export type FilaAfectacionPersonas =
  components['schemas']['FilaAfectacionPersonas'];

export type MatrizAfectacionPersonas =
  components['schemas']['MatrizAfectacionPersonas'];

export type DanoViviendasSenapred =
  components['schemas']['DanoViviendasSenapred'];

export type ReferenciaSgraiBorrador =
  components['schemas']['ReferenciaSgraiBorrador'];

export type BorradorInformeAlfa =
  components['schemas']['BorradorInformeAlfaData'];

export type PayloadEmitirInformeAlfa =
  components['schemas']['EmitirInformeAlfaBody'];

export const TIPOS_EVENTO_SENAPRED_COL1: ReadonlyArray<{
  valor: TipoEventoSenapred;
  etiqueta: string;
}> = [
  { valor: 'ACCIDENTE_MINERO', etiqueta: 'Accidente Minero' },
  { valor: 'ACCIDENTE_MEDIO_DE_TRANSPORTE', etiqueta: 'Accidente Medio de Transporte' },
  {
    valor: 'ACCIDENTE_CON_MATERIALES_PELIGROSOS',
    etiqueta: 'Accidente con Materiales Peligrosos',
  },
  { valor: 'ACCIDENTE_RECREACIONAL', etiqueta: 'Accidente Recreacional' },
  {
    valor: 'ACCIDENTE_DE_INFRAESTRUCTURA_POR_COLAPSO',
    etiqueta: 'Accidente de Infraestructura por Colapso',
  },
  { valor: 'ACTIVIDAD_VOLCANICA', etiqueta: 'Actividad Volcánica' },
  { valor: 'BIOLOGICO', etiqueta: 'Biológico' },
  { valor: 'DEFICIT_HIDRICO', etiqueta: 'Déficit Hídrico' },
  { valor: 'INCENDIO_ESTRUCTURAL', etiqueta: 'Incendio Estructural' },
  { valor: 'INCENDIO_FORESTAL', etiqueta: 'Incendio Forestal' },
  { valor: 'OTRO', etiqueta: 'Otro' },
];

export const TIPOS_EVENTO_SENAPRED_COL2: ReadonlyArray<{
  valor: TipoEventoSenapred;
  etiqueta: string;
}> = [
  {
    valor: 'INACCESIBILIDAD_AL_AGUA_POTABLE',
    etiqueta: 'Inaccesibilidad al Agua Potable',
  },
  {
    valor: 'INTERRUPCION_DE_SERVICIO_DE_AGUA_POTABLE',
    etiqueta: 'Interrupción de Servicio de Agua Potable',
  },
  {
    valor: 'INTERRUPCION_DE_SERVICIO_BASICO',
    etiqueta: 'Interrupción de Servicio Básico',
  },
  {
    valor: 'INTERRUPCION_DE_CONECTIVIDAD',
    etiqueta: 'Interrupción de Conectividad',
  },
  { valor: 'METEOROLOGICO', etiqueta: 'Meteorológico' },
  { valor: 'REMOCION_EN_MASA', etiqueta: 'Remoción en Masa' },
  { valor: 'SISMO', etiqueta: 'Sismo' },
  { valor: 'TSUNAMI', etiqueta: 'Tsunami' },
  { valor: 'VACIAMIENTO_DE_LAGO', etiqueta: 'Vaciamiento de Lago' },
];

export const CATEGORIAS_AFECTACION_SENAPRED: ReadonlyArray<{
  clave: CategoriaAfectacionSenapred;
  etiqueta: string;
}> = [
  { clave: 'AFECTADAS', etiqueta: 'Afectadas' },
  { clave: 'AISLADAS', etiqueta: 'Aisladas' },
  { clave: 'ALBERGADAS', etiqueta: 'Albergadas' },
  { clave: 'DAMNIFICADAS', etiqueta: 'Damnificadas' },
  { clave: 'DAMNIFICADAS_LABORALES', etiqueta: 'Damnificadas Laborales' },
  { clave: 'DESAPARECIDAS', etiqueta: 'Desaparecidas' },
  { clave: 'EVACUADAS', etiqueta: 'Evacuadas' },
  { clave: 'EXTRAVIADAS', etiqueta: 'Extraviadas' },
  { clave: 'FALLECIDAS', etiqueta: 'Fallecidas' },
  { clave: 'LESIONADAS', etiqueta: 'Lesionadas' },
];

export function calcularTotalFilaAfectacion(fila: {
  adultasH?: number | null;
  adultasM?: number | null;
  nnaH?: number | null;
  nnaM?: number | null;
}): number {
  return (
    Math.max(0, Math.trunc(fila.adultasH ?? 0)) +
    Math.max(0, Math.trunc(fila.adultasM ?? 0)) +
    Math.max(0, Math.trunc(fila.nnaH ?? 0)) +
    Math.max(0, Math.trunc(fila.nnaM ?? 0))
  );
}

export function crearMatrizAfectacionVacia(): MatrizAfectacionPersonas {
  const fila = (): FilaAfectacionPersonas => ({
    adultasH: 0,
    adultasM: 0,
    nnaH: 0,
    nnaM: 0,
    total: 0,
  });

  return {
    AFECTADAS: fila(),
    AISLADAS: fila(),
    ALBERGADAS: fila(),
    DAMNIFICADAS: fila(),
    DAMNIFICADAS_LABORALES: fila(),
    DESAPARECIDAS: fila(),
    EVACUADAS: fila(),
    EXTRAVIADAS: fila(),
    FALLECIDAS: fila(),
    LESIONADAS: fila(),
  };
}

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
    etiqueta: 'PDF Oficial (Informe ALFA)',
    descripcion: 'Planilla oficial horizontal de 1 página con logo SENAPRED.',
  },
  {
    valor: 'csv',
    etiqueta: 'CSV / Excel UTF-8',
    descripcion: 'Tabla estructurada con las 10 secciones delimitada por punto y coma.',
  },
];

export interface FiltrosBorradorInformeAlfa {
  eventoAtpId: string;
  fechaDesde?: string;
  fechaHasta?: string;
  delegacionId?: string;
}

export interface FiltrosExportacionSenapred {
  eventoAtpId: string;
  fechaDesde?: string;
  fechaHasta?: string;
  delegacionId?: string;
  formato: FormatoReporteSenapred;
}

export interface ResultadoBorradorInformeAlfa {
  exito: boolean;
  data?: BorradorInformeAlfa;
  mensaje: string;
  codigoError?: number;
}

export interface ResultadoExportacionSenapred {
  exito: boolean;
  nombreArchivo?: string;
  auditoriaId?: string | null;
  numeroInforme?: string | null;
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

export function resolverRangoInicialReporteSenapred({
  fechaDesdeUrl,
  fechaHastaUrl,
}: {
  fechaDesdeUrl?: string;
  fechaHastaUrl?: string;
  ahora?: Date;
}): { fechaDesde: string; fechaHasta: string } {
  const desdeValida =
    typeof fechaDesdeUrl === 'string' && REGEX_FECHA_ISO_CORTA.test(fechaDesdeUrl.trim())
      ? fechaDesdeUrl.trim()
      : '';
  const hastaValida =
    typeof fechaHastaUrl === 'string' && REGEX_FECHA_ISO_CORTA.test(fechaHastaUrl.trim())
      ? fechaHastaUrl.trim()
      : '';

  if (desdeValida && hastaValida) {
    return { fechaDesde: desdeValida, fechaHasta: hastaValida };
  }

  return {
    fechaDesde: desdeValida,
    fechaHasta: hastaValida,
  };
}
