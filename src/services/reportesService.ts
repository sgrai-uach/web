/**
 * Capa DAL (Data Access Layer) para exportación de reportes oficiales SENAPRED (H46).
 * Consume GET /api/reportes/senapred/alfa37g mediante openapi-fetch tipado.
 */

import apiClient from '@/lib/api/client';
import { getAuthCookie } from '@/lib/utils/cookieUtils';
import type { paths } from '@/types/api-generated';
import type {
  FiltrosExportacionSenapred,
  ResultadoExportacionSenapred,
} from '@/types/reportesSenapred';

type Alfa37gQuery =
  paths['/api/reportes/senapred/alfa37g']['get']['parameters']['query'];

export function extraerNombreArchivoContentDisposition(
  headerValue: string | null,
  fallback: string
): string {
  if (!headerValue) {
    return fallback;
  }

  const utf8Match = /filename\*=UTF-8''([^;\s]+)/i.exec(headerValue);
  if (utf8Match?.[1]) {
    try {
      return decodeURIComponent(utf8Match[1].replace(/["']/g, ''));
    } catch {
      return utf8Match[1].replace(/["']/g, '');
    }
  }

  const quotedMatch = /filename="([^"]+)"/i.exec(headerValue);
  if (quotedMatch?.[1]) {
    return quotedMatch[1].trim();
  }

  const plainMatch = /filename=([^;\s]+)/i.exec(headerValue);
  if (plainMatch?.[1]) {
    return plainMatch[1].trim();
  }

  return fallback;
}

export function descargarBlobEnNavegador(blob: Blob, nombreArchivo: string): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return;
  }

  const url = URL.createObjectURL(blob);
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = nombreArchivo;
  enlace.style.display = 'none';
  document.body.appendChild(enlace);
  enlace.click();
  document.body.removeChild(enlace);

  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);
}

async function extraerDetalleErrorApi(
  error: unknown
): Promise<{ message?: string; errors?: Array<{ campo: string; mensaje: string }> }> {
  if (!error) return {};

  if (typeof Blob !== 'undefined' && error instanceof Blob) {
    try {
      const texto = await error.text();
      const parsed = JSON.parse(texto) as unknown;
      if (parsed && typeof parsed === 'object') {
        return parsed as {
          message?: string;
          errors?: Array<{ campo: string; mensaje: string }>;
        };
      }
    } catch {
      return {};
    }
  }

  if (typeof error === 'string') {
    try {
      const parsed = JSON.parse(error) as unknown;
      if (parsed && typeof parsed === 'object') {
        return parsed as {
          message?: string;
          errors?: Array<{ campo: string; mensaje: string }>;
        };
      }
    } catch {
      return { message: error };
    }
  }

  if (typeof error === 'object') {
    return error as {
      message?: string;
      errors?: Array<{ campo: string; mensaje: string }>;
    };
  }

  return {};
}

export const reportesService = {
  async exportarInformeAlfa37g(
    filtros: FiltrosExportacionSenapred,
    userId?: string
  ): Promise<ResultadoExportacionSenapred> {
    const formato = filtros.formato || 'pdf';
    const query: Alfa37gQuery = {
      fechaDesde: filtros.fechaDesde.trim(),
      fechaHasta: filtros.fechaHasta.trim(),
      formato,
    };

    if (filtros.delegacionId?.trim()) {
      query.delegacionId = filtros.delegacionId.trim();
    }
    if (filtros.eventoAtpId?.trim()) {
      query.eventoAtpId = filtros.eventoAtpId.trim();
    }

    try {
      const token =
        getAuthCookie() ||
        (typeof window !== 'undefined'
          ? localStorage.getItem('sgrai_auth_token') || localStorage.getItem('token')
          : null);

      const { data, error, response } = await apiClient.GET(
        '/api/reportes/senapred/alfa37g',
        {
          params: { query },
          parseAs: 'blob',
          headers: {
            ...(userId ? { 'x-user-id': userId } : {}),
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        }
      );

      if (error || !response?.ok) {
        const status = response?.status || 500;
        const detalle = await extraerDetalleErrorApi(error);
        const mensajeApi = detalle.message;

        const msg =
          status === 401
            ? 'Sesión no válida o expirada al exportar el Informe Alfa 37G.'
            : status === 403
              ? 'No cuentas con permisos para exportar reportes oficiales SENAPRED.'
              : status === 404
                ? mensajeApi || 'La delegación o Evento ATP seleccionado no existe.'
                : status === 400
                  ? mensajeApi || 'Los parámetros del período o filtros seleccionados no son válidos.'
                  : mensajeApi || `Error ${status} al generar el Informe Alfa 37G.`;

        return {
          exito: false,
          mensaje: msg,
          codigoError: status,
          erroresCampo: detalle.errors,
        };
      }

      const blob =
        data instanceof Blob
          ? data
          : typeof response.blob === 'function'
            ? await response.blob()
            : null;

      if (!blob) {
        return {
          exito: false,
          mensaje: 'No se recibió contenido binario válido del Informe Alfa 37G.',
          codigoError: 500,
        };
      }

      const fallbackNombre = `informe-alfa-37g-${query.fechaDesde}_a_${query.fechaHasta}.${formato}`;
      const nombreArchivo = extraerNombreArchivoContentDisposition(
        response.headers.get('content-disposition'),
        fallbackNombre
      );
      const auditoriaId = response.headers.get('x-reporte-auditoria-id');

      descargarBlobEnNavegador(blob, nombreArchivo);

      return {
        exito: true,
        nombreArchivo,
        auditoriaId,
        formato,
        generadoEn: new Date().toISOString(),
        mensaje: `Informe Alfa 37G (${formato.toUpperCase()}) descargado exitosamente.`,
      };
    } catch {
      return {
        exito: false,
        mensaje: 'Error de conexión con el servidor municipal al exportar el Informe Alfa 37G.',
        codigoError: 500,
      };
    }
  },
};

export const exportarInformeAlfa37g = reportesService.exportarInformeAlfa37g;
