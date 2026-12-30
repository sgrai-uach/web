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

export interface ListarNotificacionesOperativasResponse {
  data: NotificacionOperativaDTO[];
  totalNoLeidas: number;
}
