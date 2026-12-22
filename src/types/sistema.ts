import type { TexturaCuadrante } from '@/lib/maps/cuadrantePatterns';

export interface SistemaInfo {
  sistema: {
    nombre: string;
    version: string;
    entorno: string;
    nodeVersion: string;
    uptimeSegundos: number;
    timestamp: string;
  };
  servicios: {
    baseDatos: {
      estado: 'OK' | 'ERROR';
      motor: string;
    };
    redis: {
      estado: 'OK' | 'ERROR' | 'NO_CONFIGURADO';
    };
  };
  resumen: {
    totalRoles: number;
    totalPermisos: number;
    tiposAfectacionActivos: number;
    tiposAfectacionTotales: number;
    cuadrantesActivos?: number;
    cuadrantesTotales?: number;
  };
}

export interface TipoAfectacionConfigItem {
  id: string;
  nombre: string;
  descripcion: string | null;
  activo: boolean;
  creadoEn: string;
}

export interface CrearTipoAfectacionPayload {
  nombre: string;
  descripcion?: string | null;
  activo?: boolean;
}

export interface ActualizarTipoAfectacionPayload {
  nombre?: string;
  descripcion?: string | null;
  activo?: boolean;
}

export interface CoordenadaPinCuadrante {
  latitud: number;
  longitud: number;
}

export interface CuadranteConfigItem {
  id: string;
  codigo: string;
  nombre: string;
  direccion: string | null;
  descripcion: string | null;
  color: string;
  textura: TexturaCuadrante;
  activo: boolean;
  coordenadas: CoordenadaPinCuadrante[];
  geometry: GeoJSON.Polygon | GeoJSON.MultiPolygon | null;
  totalReferencias: number;
  incidentesActivosCount: number;
  creadoEn: string;
  actualizadoEn: string;
}

export interface CrearCuadrantePayload {
  codigo: string;
  nombre: string;
  direccion?: string | null;
  descripcion?: string | null;
  color: string;
  textura: TexturaCuadrante;
  activo?: boolean;
  coordenadas: CoordenadaPinCuadrante[];
}

export interface ActualizarCuadrantePayload {
  codigo?: string;
  nombre?: string;
  direccion?: string | null;
  descripcion?: string | null;
  color?: string;
  textura?: TexturaCuadrante;
  activo?: boolean;
  coordenadas?: CoordenadaPinCuadrante[] | null;
}
