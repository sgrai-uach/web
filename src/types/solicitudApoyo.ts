export type UrgenciaSolicitudApoyo = 'BAJA' | 'MEDIA' | 'ALTA' | 'CRITICA';

export type EstadoSolicitudApoyo =
  | 'PENDIENTE'
  | 'APROBADA'
  | 'RECHAZADA'
  | 'COMPLETADA'
  | 'CANCELADA';

export type EstadoAsignacionTemporal =
  | 'ACTIVA'
  | 'EN_CUADRILLA'
  | 'DEVUELTA'
  | 'DEVUELTA_PARCIAL'
  | 'CONSUMIDA';

export interface AsignacionTemporalDTO {
  id: string;
  solicitudApoyoId: string;
  recursoId: string;
  recursoNombre: string;
  recursoClase: string | null;
  recursoTipo: string | null;
  esIndividual: boolean;
  esConsumible: boolean;
  incidenteId: string;
  cuadranteOrigenId: string | null;
  cuadranteOrigenNombre: string;
  cuadranteDestinoId: string;
  cuadranteDestinoNombre: string;
  cantidadAsignada: number;
  cantidadEnCuadrilla: number;
  cantidadConsumida: number;
  cantidadDevuelta: number;
  saldoPendiente: number;
  cuadrillaId: string | null;
  cuadrillaNombre: string | null;
  misionId: string | null;
  estado: EstadoAsignacionTemporal;
  asignadoPorId: string;
  asignadoPorNombre: string | null;
  asignadoEn: string;
  fechaEstimadaRetorno: string | null;
  devueltoEn: string | null;
  observacionRetorno: string | null;
}

export interface SolicitudApoyoDTO {
  id: string;
  codigo: string;
  incidenteId: string;
  incidenteCodigo: string;
  incidenteEstado: string;
  incidenteTipoAfectacion: string;
  incidenteDireccion: string;
  cuadranteSolicitanteId: string;
  cuadranteSolicitanteNombre: string;
  solicitadoPorId: string;
  solicitadoPorNombre: string;
  claseRecurso: string;
  tipoRecurso: string;
  cantidadSolicitada: number;
  urgencia: UrgenciaSolicitudApoyo;
  duracionEstimadaHoras: number | null;
  justificacion: string | null;
  estado: EstadoSolicitudApoyo;
  resueltoPorId: string | null;
  resueltoPorNombre: string | null;
  resueltoEn: string | null;
  motivoRechazo: string | null;
  cerradoPorId: string | null;
  cerradoEn: string | null;
  motivoCierre: string | null;
  creadoEn: string;
  actualizadoEn: string;
  asignaciones: AsignacionTemporalDTO[];
}

export interface RecursoCandidatoDTO {
  id: string;
  nombre: string;
  clase: string | null;
  tipoRecurso: string | null;
  esIndividual: boolean;
  esConsumible: boolean;
  estado: string;
  cantidadInventario: number;
  cantidadEnUso: number;
  cantidadDisponible: number;
  distanciaKm: number | null;
  coincidencia: 'EXACTA' | 'CLASE' | 'COMPATIBLE';
}

export interface CuadranteCandidatoDTO {
  cuadranteId: string | null;
  cuadranteNombre: string;
  esBodegaCentral: boolean;
  incidentesActivos: number;
  incidentesCriticos: number;
  misionesActivas: number;
  cuadrillasEnMision: number;
  cuadrillasTotales: number;
  nivelCarga: 'BAJA' | 'MEDIA' | 'ALTA';
  distanciaPromedioKm: number | null;
  recursos: RecursoCandidatoDTO[];
}

export interface CatalogoClaseTipoItem {
  clase: string;
  tipos: Array<{
    tipoRecurso: string;
    esIndividual: boolean;
    esConsumible: boolean;
  }>;
}

export interface CrearSolicitudApoyoPayload {
  incidenteId: string;
  claseRecurso: string;
  tipoRecurso: string;
  cantidadSolicitada: number;
  urgencia: UrgenciaSolicitudApoyo;
  duracionEstimadaHoras?: number | null;
  justificacion?: string | null;
}

export interface DevolucionRecursoPayload {
  asignacionTemporalId: string;
  cantidadNoUtilizada: number;
  observacion?: string | null;
}
