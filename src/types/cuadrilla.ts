/**
 * Tipos y DTOs para el módulo de Cuadrillas Operativas (H79).
 * Basado en el contrato OpenAPI de sgrai-api (POST /api/cuadrillas).
 */

export type EstadoCuadrilla =
  | 'DISPONIBLE'
  | 'EN_MISION'
  | 'NO_DISPONIBLE'
  | 'EN_TRANSITO'
  | 'EN_OPERACION'
  | 'DESCANSO';

export interface CrearCuadrillaDTO {
  nombre: string;
  cuadranteId: string;
  usuarioDelegadoId: string;
}

export interface ItemRecursoCuadrillaInput {
  recursoId: string;
  cantidad: number;
}

export interface ItemTrabajadorCuadrillaInput {
  personalId: string;
}

export interface EditarCuadrillaDTO {
  nombre: string;
  cuadranteId: string;
  usuarioDelegadoId: string;
  recursos: ItemRecursoCuadrillaInput[];
  trabajadores: ItemTrabajadorCuadrillaInput[];
}

export interface CuadranteResumen {
  id: string;
  nombre: string;
  codigo?: string | null;
}

export interface DelegadoResumen {
  id: string;
  nombre: string;
  email: string;
  rut?: string | null;
  telefono?: string | null;
  rolActual?: string;
}

export interface CuadrillaRecursoDetalle {
  id: string;
  recursoId: string;
  nombre: string;
  cantidadAsignada: number;
  esIndividual: boolean;
  descripcion?: string | null;
  especificaciones?: Record<string, unknown> | null;
}

export interface CuadrillaTrabajadorDetalle {
  id: string;
  personalId: string;
  usuarioId: string;
  nombre: string;
  rut?: string | null;
  cargo?: string | null;
  especialidad?: string | null;
  telefono?: string | null;
  asignadoEn: string;
}

export interface IncidenteMisionActivaResumen {
  id: string;
  codigo: string;
  tipo: string | null;
  direccion: string | null;
  latitud: number | null;
  longitud: number | null;
}

export interface MisionActivaCuadrilla {
  id: string;
  codigo: string;
  titulo: string;
  tipoMision: string;
  estado: string;
  fechaDespacho: string | null;
  tiempoTranscurridoMinutos: number | null;
  incidente: IncidenteMisionActivaResumen | null;
}

export interface CuadrillaItem {
  id: string;
  nombre: string;
  estado: EstadoCuadrilla;
  cuadrante: CuadranteResumen | null;
  delegado: DelegadoResumen | null;
  recursos: CuadrillaRecursoDetalle[];
  trabajadores: CuadrillaTrabajadorDetalle[];
  totalRecursos?: number;
  totalTrabajadores?: number;
  activo?: boolean;
  misionActiva?: MisionActivaCuadrilla | null;
  eliminadoEn?: string | null;
  eliminadoPorId?: string | null;
  creadoEn: string;
  actualizadoEn?: string | null;
  actualizadoPorId?: string | null;
  creadoPorId?: string | null;
}

export type CuadrillaDetalle = CuadrillaItem;
export type CuadrillaCreada = CuadrillaItem;

export interface DesactivarCuadrillaData {
  id: string;
  nombre: string;
  activo: boolean;
  estado: EstadoCuadrilla;
  recursosDesvinculados: number;
  trabajadoresDesvinculados: number;
  delegadoLiberado: boolean;
  eliminadoEn: string;
  eliminadoPorId: string;
}

export interface DesactivarCuadrillaApiResponse {
  message: string;
  data: DesactivarCuadrillaData;
}

export interface MetaPaginacionCuadrillas {
  total: number;
  pagina: number;
  limite: number;
  paginasTotales: number;
}

export interface ListarCuadrillasApiResponse {
  message: string;
  data: CuadrillaItem[];
  meta: MetaPaginacionCuadrillas;
}

export interface DetalleCuadrillaApiResponse {
  message: string;
  data: CuadrillaDetalle;
}

export interface CrearCuadrillaApiResponse {
  message: string;
  data: CuadrillaCreada;
}

export interface EditarCuadrillaApiResponse {
  message: string;
  data: CuadrillaDetalle;
}

export interface PersonalCandidatoDelegado {
  id: string;
  nombreCompleto: string;
  rut: string;
  email: string;
  rolNombre: string;
  rolCodigo: string;
  cuadranteNombre?: string;
  estadoOperativo?: string;
}

export interface PersonalOperativoDisponible {
  id: string;
  usuarioId?: string;
  nombre: string;
  rut?: string | null;
  cargo?: string | null;
  especialidad?: string | null;
  cuadranteNombre?: string | null;
  estadoOperativo?: string;
  disponibleTerreno?: boolean;
}

export interface RecursoInventarioDisponible {
  id: string;
  nombre: string;
  tipo?: string;
  clase?: string | null;
  tipoRecurso?: string | null;
  descripcion?: string | null;
  detalles?: {
    patente?: string;
    numeroSerie?: string;
    marca?: string;
    modelo?: string;
    [key: string]: unknown;
  } | null;
  esIndividual: boolean;
  cantidadInventario: number;
  cantidadDisponible?: number;
  unidadMedida?: string;
  cuadranteNombre?: string;
}

export type CampoOrdenCuadrillas = 'nombre' | 'estado' | 'creadoEn';

export interface FiltrosCuadrillasState {
  pagina: number;
  limite: number;
  busqueda?: string;
  cuadranteId?: string;
  estado?: string;
  ordenarPor?: CampoOrdenCuadrillas;
  orden?: 'asc' | 'desc';
}

export interface FormErrorCuadrilla {
  nombre?: string;
  cuadranteId?: string;
  usuarioDelegadoId?: string;
  recursos?: string;
  trabajadores?: string;
  general?: string;
}
