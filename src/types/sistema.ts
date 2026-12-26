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

export type ModuloAuditoria =
  | 'AUTENTICACION'
  | 'ROLES_PERMISOS'
  | 'CONFIGURACION'
  | 'PERSONAL'
  | 'RECURSOS'
  | 'UNIDADES'
  | 'OPERACIONES'
  | 'REPORTES'
  | 'SEGURIDAD';

export type AccionAuditoria =
  | 'LOGIN'
  | 'LOGOUT'
  | 'CREAR'
  | 'ACTUALIZAR'
  | 'ELIMINAR'
  | 'DESACTIVAR'
  | 'CAMBIAR_PERMISOS'
  | 'BLOQUEO'
  | 'DENEGADO'
  | 'RESTABLECER_PASSWORD'
  | 'EXPORTAR'
  | 'ALERTA'
  | 'EVENTO';

export type SeveridadAuditoria = 'INFO' | 'WARN' | 'HIGH' | 'CRITICAL';

export interface AuditoriaUsuarioItem {
  id: string;
  nombre: string;
  email: string;
  rolNombre: string | null;
}

export interface AuditoriaEventoItem {
  id: string;
  evento: string;
  modulo: string;
  accion: string;
  severidad: string;
  entidadTipo: string | null;
  entidadId: string | null;
  entidadNombre: string | null;
  resumen: string | null;
  usuario: AuditoriaUsuarioItem | null;
  ip: string | null;
  userAgent: string | null;
  ruta: string | null;
  metodo: string | null;
  codigoHttp: number | null;
  detalle: Record<string, unknown> | null;
  creadoEn: string;
}

export interface AuditoriaResumen {
  totalEventos: number;
  eventosCriticosOAltos: number;
  eventosAdvertencia: number;
  eventosUltimas24h: number;
}

export interface AuditoriaPaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface AuditoriaListadoResponse {
  data: AuditoriaEventoItem[];
  meta: AuditoriaPaginationMeta;
  resumen: AuditoriaResumen;
}

export interface AuditoriaFiltrosQuery {
  page?: number;
  limit?: number;
  modulo?: string;
  accion?: string;
  severidad?: string;
  evento?: string;
  usuarioId?: string;
  fechaDesde?: string;
  fechaHasta?: string;
  busqueda?: string;
  ordenarPor?: 'creadoEn' | 'severidad' | 'modulo' | 'evento';
  orden?: 'asc' | 'desc';
}

export interface AuditoriaOpcionEtiqueta {
  valor: string;
  etiqueta: string;
}

export interface AuditoriaOpcionesFiltros {
  modulos: AuditoriaOpcionEtiqueta[];
  acciones: AuditoriaOpcionEtiqueta[];
  severidades: AuditoriaOpcionEtiqueta[];
  eventos: string[];
  usuarios: AuditoriaUsuarioItem[];
}
