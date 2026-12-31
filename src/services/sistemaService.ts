import apiClient from '@/lib/api/client';
import { formatApiError } from '@/lib/utils/errorUtils';
import { invalidarCacheCatalogos } from '@/services/catalogosService';
import { SeguridadServiceError } from '@/services/seguridadService';
import type {
  ActualizarCuadrantePayload,
  ActualizarTipoAfectacionPayload,
  AuditoriaFiltrosQuery,
  AuditoriaListadoResponse,
  AuditoriaOpcionesFiltros,
  CrearCuadrantePayload,
  CrearTipoAfectacionPayload,
  CuadranteConfigItem,
  SistemaInfo,
  TipoAfectacionConfigItem,
} from '@/types/sistema';

interface SistemaExtendedClient {
  GET: {
    (url: '/api/sistema/info'): Promise<{
      data?: { data: SistemaInfo };
      error?: unknown;
      response: Response;
    }>;
    (url: '/api/sistema/tipos-afectacion'): Promise<{
      data?: { data: TipoAfectacionConfigItem[]; total: number };
      error?: unknown;
      response: Response;
    }>;
    (url: '/api/sistema/cuadrantes'): Promise<{
      data?: { data: CuadranteConfigItem[]; total: number };
      error?: unknown;
      response: Response;
    }>;
    (
      url: '/api/sistema/auditoria',
      init?: { params?: { query?: AuditoriaFiltrosQuery } }
    ): Promise<{
      data?: AuditoriaListadoResponse;
      error?: unknown;
      response: Response;
    }>;
    (url: '/api/sistema/auditoria/filtros'): Promise<{
      data?: { data: AuditoriaOpcionesFiltros };
      error?: unknown;
      response: Response;
    }>;
  };
  POST: {
    (
      url: '/api/sistema/tipos-afectacion',
      init: { body: CrearTipoAfectacionPayload }
    ): Promise<{
      data?: { message: string; data: TipoAfectacionConfigItem };
      error?: unknown;
      response: Response;
    }>;
    (
      url: '/api/sistema/cuadrantes',
      init: { body: CrearCuadrantePayload }
    ): Promise<{
      data?: { message: string; data: CuadranteConfigItem };
      error?: unknown;
      response: Response;
    }>;
  };
  PATCH: {
    (
      url: '/api/sistema/tipos-afectacion/{id}',
      init: {
        params: { path: { id: string } };
        body: ActualizarTipoAfectacionPayload;
      }
    ): Promise<{
      data?: { message: string; data: TipoAfectacionConfigItem };
      error?: unknown;
      response: Response;
    }>;
    (
      url: '/api/sistema/cuadrantes/{id}',
      init: {
        params: { path: { id: string } };
        body: ActualizarCuadrantePayload;
      }
    ): Promise<{
      data?: { message: string; data: CuadranteConfigItem };
      error?: unknown;
      response: Response;
    }>;
  };
  DELETE: {
    (
      url: '/api/sistema/tipos-afectacion/{id}',
      init: { params: { path: { id: string } } }
    ): Promise<{
      data?: { message: string; id: string };
      error?: unknown;
      response: Response;
    }>;
    (
      url: '/api/sistema/cuadrantes/{id}',
      init: { params: { path: { id: string } } }
    ): Promise<{
      data?: { message: string; id: string };
      error?: unknown;
      response: Response;
    }>;
  };
}

const sistemaClient = apiClient as unknown as SistemaExtendedClient;

function construirError(
  error: unknown,
  response: Response,
  fallback: string
): SeguridadServiceError {
  const errObj = error as { error?: string; message?: string } | undefined;
  const status = response?.status || 500;
  const mensaje = errObj?.error || errObj?.message || fallback;
  const formatted = formatApiError({
    ...(typeof error === 'object' && error !== null ? error : {}),
    status,
    message: mensaje,
  });
  return new SeguridadServiceError(status, formatted.message, formatted);
}

export async function obtenerInfoSistema(): Promise<SistemaInfo> {
  const { data, error, response } = await sistemaClient.GET('/api/sistema/info');
  if (error || !response.ok || !data?.data) {
    throw construirError(error, response, 'Error al consultar la información del sistema.');
  }
  return data.data;
}

export async function listarTiposAfectacionConfig(): Promise<TipoAfectacionConfigItem[]> {
  const { data, error, response } = await sistemaClient.GET('/api/sistema/tipos-afectacion');
  if (error || !response.ok || !data) {
    throw construirError(error, response, 'Error al consultar los tipos de afectación.');
  }
  return data.data || [];
}

export async function crearTipoAfectacion(
  payload: CrearTipoAfectacionPayload
): Promise<{ message: string; data: TipoAfectacionConfigItem }> {
  const { data, error, response } = await sistemaClient.POST(
    '/api/sistema/tipos-afectacion',
    {
      body: payload,
    }
  );
  if (error || !response.ok || !data) {
    throw construirError(error, response, 'Error al crear el tipo de afectación.');
  }
  return data;
}

export async function actualizarTipoAfectacion(
  id: string,
  payload: ActualizarTipoAfectacionPayload
): Promise<{ message: string; data: TipoAfectacionConfigItem }> {
  const { data, error, response } = await sistemaClient.PATCH(
    '/api/sistema/tipos-afectacion/{id}',
    {
      params: { path: { id } },
      body: payload,
    }
  );
  if (error || !response.ok || !data) {
    throw construirError(error, response, 'Error al actualizar el tipo de afectación.');
  }
  return data;
}

export async function eliminarTipoAfectacion(
  id: string
): Promise<{ message: string; id: string }> {
  const { data, error, response } = await sistemaClient.DELETE(
    '/api/sistema/tipos-afectacion/{id}',
    {
      params: { path: { id } },
    }
  );
  if (error || !response.ok || !data) {
    throw construirError(error, response, 'Error al eliminar el tipo de afectación.');
  }
  return data;
}

export async function listarCuadrantesConfig(): Promise<CuadranteConfigItem[]> {
  const { data, error, response } = await sistemaClient.GET('/api/sistema/cuadrantes');
  if (error || !response.ok || !data) {
    throw construirError(error, response, 'Error al consultar los cuadrantes.');
  }
  return data.data || [];
}

export async function crearCuadrante(
  payload: CrearCuadrantePayload
): Promise<{ message: string; data: CuadranteConfigItem }> {
  const { data, error, response } = await sistemaClient.POST('/api/sistema/cuadrantes', {
    body: payload,
  });
  if (error || !response.ok || !data) {
    throw construirError(error, response, 'Error al crear el cuadrante.');
  }
  invalidarCacheCatalogos();
  return data;
}

export async function actualizarCuadrante(
  id: string,
  payload: ActualizarCuadrantePayload
): Promise<{ message: string; data: CuadranteConfigItem }> {
  const { data, error, response } = await sistemaClient.PATCH(
    '/api/sistema/cuadrantes/{id}',
    {
      params: { path: { id } },
      body: payload,
    }
  );
  if (error || !response.ok || !data) {
    throw construirError(error, response, 'Error al actualizar el cuadrante.');
  }
  invalidarCacheCatalogos();
  return data;
}

export async function eliminarCuadrante(
  id: string
): Promise<{ message: string; id: string }> {
  const { data, error, response } = await sistemaClient.DELETE(
    '/api/sistema/cuadrantes/{id}',
    {
      params: { path: { id } },
    }
  );
  if (error || !response.ok || !data) {
    throw construirError(error, response, 'Error al eliminar el cuadrante.');
  }
  invalidarCacheCatalogos();
  return data;
}

function construirQueryStringAuditoria(
  filtros?: AuditoriaFiltrosQuery
): URLSearchParams {
  const params = new URLSearchParams();
  if (!filtros) return params;

  for (const [clave, valor] of Object.entries(filtros)) {
    if (valor !== undefined && valor !== null && String(valor).trim() !== '') {
      params.set(clave, String(valor).trim());
    }
  }
  return params;
}

export async function listarAuditoriaSistema(
  filtros?: AuditoriaFiltrosQuery
): Promise<AuditoriaListadoResponse> {
  const queryLimpia: AuditoriaFiltrosQuery = {};
  if (filtros) {
    for (const [k, v] of Object.entries(filtros)) {
      if (v !== undefined && v !== null && String(v).trim() !== '') {
        (queryLimpia as Record<string, unknown>)[k] =
          typeof v === 'string' ? v.trim() : v;
      }
    }
  }

  const { data, error, response } = await sistemaClient.GET('/api/sistema/auditoria', {
    params: { query: queryLimpia },
  });

  if (error || !response.ok || !data) {
    throw construirError(error, response, 'Error al consultar el registro de auditoría.');
  }
  return data;
}

export async function obtenerOpcionesFiltrosAuditoria(): Promise<AuditoriaOpcionesFiltros> {
  const { data, error, response } = await sistemaClient.GET(
    '/api/sistema/auditoria/filtros'
  );
  if (error || !response.ok || !data?.data) {
    throw construirError(error, response, 'Error al obtener opciones de filtros de auditoría.');
  }
  return data.data;
}

export async function exportarAuditoriaCsv(
  filtros?: Omit<AuditoriaFiltrosQuery, 'page' | 'limit'>
): Promise<{ blob: Blob; filename: string }> {
  const params = construirQueryStringAuditoria(filtros);
  const qs = params.toString();
  const url = qs
    ? `/api/sistema/auditoria/exportar?${qs}`
    : '/api/sistema/auditoria/exportar';

  const response = await fetch(url, {
    method: 'GET',
    credentials: 'include',
    headers: { 'X-Auth-Client': 'web' },
  });

  if (!response.ok) {
    if (response.status === 401) {
      import('@/lib/api/client')
        .then(({ handleUnauthorizedSession }) => handleUnauthorizedSession())
        .catch(() => {});
    }
    let errorData: unknown = null;
    try {
      errorData = await response.json();
    } catch {
      errorData = null;
    }
    throw construirError(errorData, response, 'Error al exportar el registro de auditoría.');
  }

  const disposition = response.headers.get('content-disposition') || '';
  const match = /filename="([^"]+)"/.exec(disposition);
  const filename =
    match?.[1] || `auditoria-sgrai-${new Date().toISOString().slice(0, 10)}.csv`;

  const blob = await response.blob();
  return { blob, filename };
}
