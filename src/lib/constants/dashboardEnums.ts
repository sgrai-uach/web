/**
 * Enums tipados y diccionarios de presentación para el Dashboard Estadístico (H45).
 * Evita literales crudos y centraliza etiquetas humanas, paleta Valdivia y orden visual.
 */

export enum PeriodoDashboardEnum {
  MES_ACTUAL = 'mes_actual',
  TRIMESTRE = 'trimestre',
  ANIO = 'anio',
  PERSONALIZADO = 'personalizado',
}

export enum EstadoIncidenteEnum {
  REPORTADO = 'REPORTADO',
  VERIFICANDO = 'VERIFICANDO',
  EN_ATENCION = 'EN_ATENCION',
  RESUELTO = 'RESUELTO',
  NO_ABORDABLE = 'NO_ABORDABLE',
}

export enum EstadoRecursoEnum {
  DISPONIBLE = 'DISPONIBLE',
  ASIGNADO = 'ASIGNADO',
  BAJO_STOCK = 'BAJO_STOCK',
  EN_MANTENCION = 'EN_MANTENCION',
  NO_DISPONIBLE = 'NO_DISPONIBLE',
}

export enum ModoGraficoMensualEnum {
  ESTADO = 'estado',
  TIPOLOGIA = 'tipologia',
}

export enum ModoPanelInventarioEnum {
  ALERTAS = 'alertas',
  DELEGACION = 'delegacion',
}

export interface ConfigSerieEstado<T extends string> {
  key: T;
  label: string;
  color: string;
}

export const ORDEN_ESTADOS_INCIDENTE: readonly EstadoIncidenteEnum[] = [
  EstadoIncidenteEnum.RESUELTO,
  EstadoIncidenteEnum.EN_ATENCION,
  EstadoIncidenteEnum.VERIFICANDO,
  EstadoIncidenteEnum.REPORTADO,
  EstadoIncidenteEnum.NO_ABORDABLE,
] as const;

export const CONFIG_ESTADOS_INCIDENTE: Record<
  EstadoIncidenteEnum,
  ConfigSerieEstado<EstadoIncidenteEnum>
> = {
  [EstadoIncidenteEnum.RESUELTO]: {
    key: EstadoIncidenteEnum.RESUELTO,
    label: 'Resuelto',
    color: '#2E7D32',
  },
  [EstadoIncidenteEnum.EN_ATENCION]: {
    key: EstadoIncidenteEnum.EN_ATENCION,
    label: 'En Atención',
    color: '#4FAE9B',
  },
  [EstadoIncidenteEnum.VERIFICANDO]: {
    key: EstadoIncidenteEnum.VERIFICANDO,
    label: 'Verificando',
    color: '#1B6F7D',
  },
  [EstadoIncidenteEnum.REPORTADO]: {
    key: EstadoIncidenteEnum.REPORTADO,
    label: 'Reportado',
    color: '#E65100',
  },
  [EstadoIncidenteEnum.NO_ABORDABLE]: {
    key: EstadoIncidenteEnum.NO_ABORDABLE,
    label: 'No Abordable',
    color: '#D32F2F',
  },
};

export const ORDEN_ESTADOS_RECURSO: readonly EstadoRecursoEnum[] = [
  EstadoRecursoEnum.DISPONIBLE,
  EstadoRecursoEnum.ASIGNADO,
  EstadoRecursoEnum.BAJO_STOCK,
  EstadoRecursoEnum.EN_MANTENCION,
  EstadoRecursoEnum.NO_DISPONIBLE,
] as const;

export const CONFIG_ESTADOS_RECURSO: Record<
  EstadoRecursoEnum,
  ConfigSerieEstado<EstadoRecursoEnum>
> = {
  [EstadoRecursoEnum.DISPONIBLE]: {
    key: EstadoRecursoEnum.DISPONIBLE,
    label: 'Disponible',
    color: '#2E7D32',
  },
  [EstadoRecursoEnum.ASIGNADO]: {
    key: EstadoRecursoEnum.ASIGNADO,
    label: 'Asignado',
    color: '#1B6F7D',
  },
  [EstadoRecursoEnum.BAJO_STOCK]: {
    key: EstadoRecursoEnum.BAJO_STOCK,
    label: 'Bajo Stock',
    color: '#E65100',
  },
  [EstadoRecursoEnum.EN_MANTENCION]: {
    key: EstadoRecursoEnum.EN_MANTENCION,
    label: 'Mantención',
    color: '#4FAE9B',
  },
  [EstadoRecursoEnum.NO_DISPONIBLE]: {
    key: EstadoRecursoEnum.NO_DISPONIBLE,
    label: 'No Disponible',
    color: '#D32F2F',
  },
};

export interface OpcionPeriodoDashboard {
  valor: PeriodoDashboardEnum;
  etiqueta: string;
}

export const OPCIONES_PERIODO_DASHBOARD_ENUM: readonly OpcionPeriodoDashboard[] = [
  { valor: PeriodoDashboardEnum.MES_ACTUAL, etiqueta: 'Mes actual' },
  { valor: PeriodoDashboardEnum.TRIMESTRE, etiqueta: 'Trimestre' },
  { valor: PeriodoDashboardEnum.ANIO, etiqueta: 'Año' },
  { valor: PeriodoDashboardEnum.PERSONALIZADO, etiqueta: 'Personalizado' },
] as const;

export const PALETA_INSTITUCIONAL_SERIES = [
  '#1B6F7D',
  '#14505A',
  '#4FAE9B',
  '#2E7D32',
  '#A9CBA4',
  '#3B3F45',
] as const;
