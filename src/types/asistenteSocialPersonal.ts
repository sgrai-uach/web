export type EstadoOperativoPersonal =
  | 'disponible'
  | 'en_mision'
  | 'descanso'
  | 'licencia'
  | 'inactivo';

export interface AsistenteSocialItem {
  usuarioId: string;
  rut: string;
  nombres: string;
  apellidos: string;
  nombreCompleto: string;
  email: string;
  telefono: string | null;
  cuadranteId: string | null;
  cuadranteCodigo: string | null;
  cuadranteNombre: string | null;
  personalId: string | null;
  estadoOperativo: EstadoOperativoPersonal;
  casosFibeAsignados: number;
}

export type CampoOrdenAsistentesSociales = 'apellidos' | 'nombres' | 'rut' | 'estadoOperativo';

export interface FiltrosAsistentesSocialesState {
  pagina: number;
  limite: number;
  busqueda?: string;
  cuadranteId?: string;
  estadoOperativo?: EstadoOperativoPersonal;
  ordenarPor?: CampoOrdenAsistentesSociales;
  orden?: 'asc' | 'desc';
}

export interface MetaAsistentesSociales {
  total: number;
  pagina: number;
  limite: number;
  totalPaginas: number;
}

export interface RespuestaAsistentesSociales {
  data: AsistenteSocialItem[];
  meta: MetaAsistentesSociales;
}
