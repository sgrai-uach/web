export type SeveridadNotificacionOperativa = 'success' | 'error' | 'warning' | 'info';

export interface NotificacionOperativaDTO {
  id: string;
  usuarioDestinoId: string;
  cuadranteId: string | null;
  tipo: string;
  titulo: string;
  mensaje: string;
  entidadTipo: string | null;
  entidadId: string | null;
  metadatos: Record<string, unknown>;
  leida: boolean;
  leidaEn: string | null;
  creadoEn: string;
}

export interface CrearNotificacionOperativaPayload {
  tipo?: string;
  severidad: SeveridadNotificacionOperativa;
  titulo: string;
  mensaje: string;
  entidadTipo?: string | null;
  entidadId?: string | null;
  dedupKey?: string;
  metadatos?: Record<string, unknown>;
}

export interface ListarNotificacionesOperativasResponse {
  data: NotificacionOperativaDTO[];
  totalNoLeidas: number;
}
