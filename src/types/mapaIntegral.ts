/**
 * Contratos tipados para la Vista Cartográfica Integral (HU-49).
 * Todos los tipos REST provienen directamente del contrato OpenAPI generado en
 * `src/types/api-generated.d.ts` (v0.14.0), sin duplicación manual.
 */

import type { components, paths } from '@/types/api-generated';

export type MapaCapaMeta = components['schemas']['MapaCapaMeta'];
export type DelegacionResumenMapa = components['schemas']['DelegacionResumenMapa'];
export type MisionActivaMapa = components['schemas']['MisionActivaMapa'];

type IncidentesMapaGetOp = paths['/api/incidentes/mapa']['get'];
export type ListarIncidentesMapaQuery = NonNullable<
  IncidentesMapaGetOp['parameters']['query']
>;
export type ListarIncidentesMapaResponse = components['schemas']['ListarIncidentesMapaResponse'];
export type IncidenteMapaItem = components['schemas']['IncidenteMapaItem'];
export type EstadoIncidenteMapa = IncidenteMapaItem['estado'];
export type PrioridadIncidenteMapa = IncidenteMapaItem['prioridad'];

type PuntosCriticosMapaGetOp = paths['/api/puntos-criticos/mapa']['get'];
export type ListarPuntosCriticosMapaQuery = NonNullable<
  PuntosCriticosMapaGetOp['parameters']['query']
>;
export type ListarPuntosCriticosMapaResponse =
  components['schemas']['ListarPuntosCriticosMapaResponse'];
export type PuntoCriticoMapaItem = components['schemas']['PuntoCriticoMapaItem'];
export type PrioridadPuntoCriticoMapa = PuntoCriticoMapaItem['prioridad'];

type RecursosMapaGetOp = paths['/api/recursos/mapa']['get'];
export type ListarRecursosMapaQuery = NonNullable<
  RecursosMapaGetOp['parameters']['query']
>;
export type ListarRecursosMapaResponse = components['schemas']['ListarRecursosMapaResponse'];
export type RecursoMapaItem = components['schemas']['RecursoMapaItem'];
export type EstadoRecursoMapa = RecursoMapaItem['estado'];

type DelegacionesLimitesGetOp = paths['/api/delegaciones/limites']['get'];
export type ListarLimitesDelegacionesQuery = NonNullable<
  DelegacionesLimitesGetOp['parameters']['query']
>;
export type ListarLimitesDelegacionesResponse =
  components['schemas']['ListarLimitesDelegacionesResponse'];
export type DelegacionLimiteItem = components['schemas']['DelegacionLimiteItem'];
export type DelegacionLimiteGeometry = NonNullable<DelegacionLimiteItem['geometry']>;

export type CapaMapaIntegralId =
  | 'incidentes'
  | 'puntosCriticos'
  | 'recursos'
  | 'unidadesTerreno'
  | 'delegaciones';

export type CapasVisiblesMapaIntegral = Record<CapaMapaIntegralId, boolean>;

export type TruncamientoPorCapa = Partial<Record<CapaMapaIntegralId, MapaCapaMeta>>;

export type ErroresPorCapa = Partial<Record<CapaMapaIntegralId, string>>;

export const CAPAS_MAPA_INTEGRAL_DEFAULT: CapasVisiblesMapaIntegral = {
  incidentes: true,
  puntosCriticos: true,
  recursos: true,
  unidadesTerreno: true,
  delegaciones: true,
};

export const VALDIVIA_CENTER: [number, number] = [-39.8142, -73.2459];
export const VALDIVIA_DEFAULT_ZOOM = 13;

export const PERMISO_MAPA_INTEGRAL = 'geolocalizacion:mapa:leer' as const;

