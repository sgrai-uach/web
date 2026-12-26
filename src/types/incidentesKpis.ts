/**
 * Tipos de datos para KPIs y Vista Rápida de Incidentes (HU-18).
 * Contrato sincronizado con sgrai-api (GET /api/incidentes/kpis).
 */

export interface IncidentesKpisContadores {
  reportado: number;
  derivadoCuadrante?: number;
  verificando: number;
  enAtencion: number;
  noAbordables: number;
  resueltos: number;
}

export interface IncidentesKpisData {
  fecha: string;
  zonaHoraria: string;
  cuadranteId: string | null;
  total: number;
  contadores: IncidentesKpisContadores;
  actualizadoEn: string;
}

export interface IncidentesKpisResponse {
  message: string;
  data: IncidentesKpisData;
}

export interface CuadranteOpcion {
  id: string;
  codigo: string;
  nombre: string;
}

/** Cuadrantes municipales de Valdivia (valores base para fallback o selección rápida) */
export const CUADRANTES_VALDIVIA_DEFAULT: CuadranteOpcion[] = [
  { id: '30000000-0000-4000-8000-000000000001', codigo: 'CUA_NORTE', nombre: 'Cuadrante Norte' },
  { id: '30000000-0000-4000-8000-000000000002', codigo: 'CUA_SUR', nombre: 'Cuadrante Sur' },
  { id: '30000000-0000-4000-8000-000000000003', codigo: 'CUA_COSTA', nombre: 'Cuadrante Costa' },
  { id: '30000000-0000-4000-8000-000000000004', codigo: 'CUA_CALLE_CALLE', nombre: 'Cuadrante Calle Calle' },
];

export type CategoriaKpiEstado =
  | 'reportado'
  | 'derivadoCuadrante'
  | 'verificando'
  | 'enAtencion'
  | 'noAbordables'
  | 'resueltos';
