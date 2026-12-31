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
  CrearNotificacionOperativaPayload,
  ListarNotificacionesOperativasResponse,
  NotificacionOperativaDTO,
} from '@/types/notificacionOperativa';

export async function listarNotificacionesOperativas(
  opciones: { soloNoLeidas?: boolean; limit?: number } = {}
): Promise<ListarNotificacionesOperativasResponse> {
  const qs = new URLSearchParams();
  if (opciones.soloNoLeidas) qs.set('soloNoLeidas', 'true');
  if (opciones.limit) qs.set('limit', String(opciones.limit));
  const url = qs.toString() ? `/api/notificaciones?${qs.toString()}` : '/api/notificaciones';

  const res = await fetchWebJson(url, { method: 'GET' });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(json?.message || 'No se pudieron obtener las notificaciones.');
  }
  return {
    data: Array.isArray(json?.data) ? (json.data as NotificacionOperativaDTO[]) : [],
    totalNoLeidas: Number(json?.totalNoLeidas ?? 0),
  };
}

export async function marcarNotificacionOperativaLeida(
  id: string
): Promise<NotificacionOperativaDTO> {
  const res = await fetchWebJson(`/api/notificaciones/${id}/leer`, {
    method: 'PATCH',
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(json?.message || 'No se pudo marcar la notificación como leída.');
  }
  return json.data as NotificacionOperativaDTO;
}

export async function crearNotificacionOperativa(
  payload: CrearNotificacionOperativaPayload
): Promise<NotificacionOperativaDTO | null> {
  try {
    const res = await fetch('/api/notificaciones', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Auth-Client': 'web',
      },
      credentials: 'include',
      body: JSON.stringify(payload),
    });
    if (!res.ok) return null;
    const json = await res.json().catch(() => null);
    return (json?.data as NotificacionOperativaDTO | undefined) ?? null;
  } catch {
    return null;
  }
}

export async function marcarTodasNotificacionesOperativasLeidas(): Promise<number> {
  const res = await fetchWebJson('/api/notificaciones/leer-todas', {
    method: 'POST',
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(json?.message || 'No se pudieron marcar las notificaciones como leídas.');
  }
  return Number(json?.actualizadas ?? 0);
}
