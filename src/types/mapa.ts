/**
 * Contratos tipados para el Mapa Interactivo del Encargado (H19).
 * Derivados directamente del spec OpenAPI generado en src/types/api-generated.d.ts.
 */

import type { paths } from '@/types/api-generated';

type IncidentesMapaGetOp = paths['/api/incidentes/mapa']['get'];
type RecursosTerrenoMapaGetOp = paths['/api/recursos/terreno/mapa']['get'];

export type IncidentesMapaQuery = NonNullable<
  IncidentesMapaGetOp['parameters']['query']
>;

export type IncidentesMapaResponse =
  IncidentesMapaGetOp['responses'][200]['content']['application/json'];

export type IncidenteMapaFeature = IncidentesMapaResponse['features'][number];
export type IncidenteMapaProperties = IncidenteMapaFeature['properties'];

export type RecursosTerrenoMapaQuery = NonNullable<
  RecursosTerrenoMapaGetOp['parameters']['query']
>;

export type RecursosTerrenoMapaResponse =
  RecursosTerrenoMapaGetOp['responses'][200]['content']['application/json'];

export type RecursoTerrenoMapaFeature =
  RecursosTerrenoMapaResponse['features'][number];
export type RecursoTerrenoMapaProperties =
  RecursoTerrenoMapaFeature['properties'];

export type TipoUnidadTerreno = RecursoTerrenoMapaProperties['tipoUnidad'];

/** Coordenadas base de la comuna de Valdivia (DGRD, SRID 4326) */
export const VALDIVIA_CENTER: [number, number] = [-39.8142, -73.2459];
export const VALDIVIA_DEFAULT_ZOOM = 13;

/**
 * Convierte coordenadas GeoJSON estándar [longitud, latitud] a formato Leaflet [latitud, longitud].
 */
export function geoJsonCoordsToLatLng(
  coordinates?: number[] | null
): [number, number] | null {
  if (!Array.isArray(coordinates) || coordinates.length < 2) {
    return null;
  }
  const [lng, lat] = coordinates;
  if (
    typeof lat !== 'number' ||
    typeof lng !== 'number' ||
    !Number.isFinite(lat) ||
    !Number.isFinite(lng) ||
    lat < -90 ||
    lat > 90 ||
    lng < -180 ||
    lng > 180
  ) {
    return null;
  }
  return [lat, lng];
}
