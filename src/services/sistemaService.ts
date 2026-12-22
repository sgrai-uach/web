import apiClient from '@/lib/api/client';
import { formatApiError } from '@/lib/utils/errorUtils';
import { invalidarCacheCatalogos } from '@/services/catalogosService';
import { SeguridadServiceError } from '@/services/seguridadService';
import type {
  ActualizarCuadrantePayload,
  ActualizarTipoAfectacionPayload,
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
