import { handleUnauthorizedSession } from '@/lib/api/client';

async function fetchWebJson(url: string, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers);
  headers.set('X-Auth-Client', 'web');
  const res = await fetch(url, {
    ...init,
    headers,
    credentials: 'include',
  });
  if (res.status === 401) {
    handleUnauthorizedSession();
  }
  return res;
}
import type {
  CatalogoClaseTipoItem,
  CrearSolicitudApoyoPayload,
  CuadranteCandidatoDTO,
  DevolucionRecursoPayload,
  EstadoSolicitudApoyo,
  SolicitudApoyoDTO,
  UrgenciaSolicitudApoyo,
} from '@/types/solicitudApoyo';

export interface ListarSolicitudesApoyoParams {
  page?: number;
  limit?: number;
  estado?: EstadoSolicitudApoyo | '';
  urgencia?: UrgenciaSolicitudApoyo | '';
  incidenteId?: string;
  cuadranteSolicitanteId?: string;
  rolCuadrante?: 'SOLICITANTE' | 'CEDENTE' | 'TODOS';
  busqueda?: string;
}

export interface ListarSolicitudesApoyoResponse {
  data: SolicitudApoyoDTO[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNext?: boolean;
    hasPrev?: boolean;
  };
}

export async function listarSolicitudesApoyo(
  params: ListarSolicitudesApoyoParams = {}
): Promise<ListarSolicitudesApoyoResponse> {
  const qs = new URLSearchParams();
  if (params.page) qs.set('page', String(params.page));
  if (params.limit) qs.set('limit', String(params.limit));
  if (params.estado) qs.set('estado', params.estado);
  if (params.urgencia) qs.set('urgencia', params.urgencia);
  if (params.incidenteId) qs.set('incidenteId', params.incidenteId);
  if (params.cuadranteSolicitanteId) {
    qs.set('cuadranteSolicitanteId', params.cuadranteSolicitanteId);
  }
  if (params.rolCuadrante && params.rolCuadrante !== 'TODOS') {
    qs.set('rolCuadrante', params.rolCuadrante);
  }
  if (params.busqueda?.trim()) qs.set('busqueda', params.busqueda.trim());

  const queryStr = qs.toString();
  const url = queryStr ? `/api/solicitudes-apoyo?${queryStr}` : '/api/solicitudes-apoyo';
  const res = await fetchWebJson(url, { method: 'GET' });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(json?.message || 'No se pudo cargar el listado de solicitudes de apoyo.');
  }
  return json as ListarSolicitudesApoyoResponse;
}

export async function obtenerCatalogoRecursosApoyo(): Promise<CatalogoClaseTipoItem[]> {
  const res = await fetchWebJson('/api/solicitudes-apoyo/catalogo-recursos', { method: 'GET' });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(json?.message || 'No se pudo cargar el catálogo de recursos.');
  }
  return Array.isArray(json?.data) ? (json.data as CatalogoClaseTipoItem[]) : [];
}

export async function crearSolicitudApoyo(
  payload: CrearSolicitudApoyoPayload
): Promise<SolicitudApoyoDTO> {
  const res = await fetchWebJson('/api/solicitudes-apoyo', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(json?.message || 'No se pudo enviar la solicitud de apoyo.');
  }
  return json.data as SolicitudApoyoDTO;
}

export async function obtenerCandidatosSolicitud(
  solicitudId: string
): Promise<{ solicitud: SolicitudApoyoDTO; cuadrantes: CuadranteCandidatoDTO[] }> {
  const res = await fetchWebJson(`/api/solicitudes-apoyo/${solicitudId}/candidatos`, {
    method: 'GET',
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(json?.message || 'No se pudieron consultar los cuadrantes candidatos.');
  }
  return json.data as { solicitud: SolicitudApoyoDTO; cuadrantes: CuadranteCandidatoDTO[] };
}

export async function aprobarSolicitudApoyo(
  solicitudId: string,
  payload: {
    asignaciones: Array<{ recursoId: string; cantidad: number }>;
    observacion?: string | null;
  }
): Promise<SolicitudApoyoDTO> {
  const res = await fetchWebJson(`/api/solicitudes-apoyo/${solicitudId}/aprobar`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(json?.message || 'No se pudo aprobar la solicitud de apoyo.');
  }
  return json.data as SolicitudApoyoDTO;
}

export async function rechazarSolicitudApoyo(
  solicitudId: string,
  motivoRechazo: string
): Promise<SolicitudApoyoDTO> {
  const res = await fetchWebJson(`/api/solicitudes-apoyo/${solicitudId}/rechazar`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ motivoRechazo }),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(json?.message || 'No se pudo rechazar la solicitud de apoyo.');
  }
  return json.data as SolicitudApoyoDTO;
}

export async function cerrarSolicitudApoyo(
  solicitudId: string,
  payload: {
    observacion?: string | null;
    forzar?: boolean;
    devoluciones?: DevolucionRecursoPayload[];
  } = {}
): Promise<SolicitudApoyoDTO> {
  const res = await fetchWebJson(`/api/solicitudes-apoyo/${solicitudId}/cerrar`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(json?.message || 'No se pudo cerrar la solicitud de apoyo.');
  }
  return json.data as SolicitudApoyoDTO;
}
