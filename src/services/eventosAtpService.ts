import apiClient from '@/lib/api/client';
import { formatApiError } from '@/lib/utils/errorUtils';
import type { ApiErrorResponse } from '@/types/common';
import type {
  ActualizarEventoAtpInput,
  CrearEventoAtpInput,
  DependenciasActivasEventoAtp,
  EventoAtpDetalle,
  EventoAtpDetalleCompleto,
  EventoAtpEliminadoPayload,
  EventoAtpResumen,
  ListarEventosAtpQuery,
  ListarEventosAtpResponse,
  ResumenEventoAtp,
  ResultadoVinculacion,
  VincularEntidadesInputParcial,
} from '@/types/eventoAtp';

/**
 * Error de dominio para las operaciones del módulo de Eventos ATP (H61).
 * Conserva el detalle de campos devuelto por la API para desplegarlo en el formulario.
 */
export class EventoAtpServiceError extends Error {
  public apiError: ApiErrorResponse;
  public statusCode?: number;
  public dependenciasActivas?: DependenciasActivasEventoAtp;

  constructor(
    apiError: Partial<ApiErrorResponse> & {
      message: string;
      statusCode?: number;
      dependenciasActivas?: DependenciasActivasEventoAtp;
    }
  ) {
    super(apiError.message);
    this.name = 'EventoAtpServiceError';
    this.apiError = {
      message: apiError.message,
      statusCode: apiError.statusCode,
      error: apiError.error,
      errors: apiError.errors,
      detalles: apiError.detalles,
    };
    this.statusCode = apiError.statusCode;
    this.dependenciasActivas = apiError.dependenciasActivas;
  }
}

/**
 * Mensaje institucional para respuestas 401 (sesión ausente o expirada).
 */
const MENSAJE_SESION_EXPIRADA =
  'Su sesión ha expirado o no está autenticado. Inicie sesión nuevamente.';

/**
 * Mensaje institucional por defecto cuando la API deniega el acceso.
 */
const MENSAJE_ACCESO_DENEGADO =
  'Acceso denegado. Se requiere perfil de Administrador o el permiso eventos_atp:crear.';

/**
 * Mensaje institucional para la denegación de la baja lógica (403).
 */
const MENSAJE_ACCESO_DENEGADO_ELIMINAR =
  'Acceso denegado. Se requiere el permiso eventos_atp:eliminar o el rol Administrador.';

/**
 * Extrae el mensaje del cuerpo de error de la API cuando existe.
 * Devuelve `null` si la respuesta no trae un mensaje utilizable.
 */
function extraerMensajeApi(error: unknown): string | null {
  if (typeof error !== 'object' || error === null) {
    return null;
  }

  const candidato = error as { message?: unknown; error?: unknown };

  if (typeof candidato.message === 'string' && candidato.message.trim()) {
    return candidato.message.trim();
  }

  if (typeof candidato.error === 'string' && candidato.error.trim()) {
    return candidato.error.trim();
  }

  return null;
}

/**
 * Determina si el mensaje devuelto por la API es un texto genérico que no
 * aporta información específica (permisos de gestión de roles o un simple
 * "Acceso denegado."), en cuyo caso se usa el mensaje institucional.
 */
function esMensajeGenericoDePermisos(mensaje: string | null): boolean {
  if (!mensaje) {
    return true;
  }

  if (/permisos? de gesti[oó]n de roles|gesti[oó]n de roles para acceder/i.test(mensaje)) {
    return true;
  }

  return /^acceso denegado\.?$/i.test(mensaje.trim());
}

/**
 * Registra un nuevo Evento de Alerta Temprana Preventiva a través de
 * `POST /api/eventos-atp` (H61).
 *
 * El token JWT de sesión es inyectado automáticamente por el cliente tipado.
 */
export async function crearEventoAtp(
  payload: CrearEventoAtpInput
): Promise<EventoAtpDetalle> {
  try {
    const { data, error, response } = await apiClient.POST('/api/eventos-atp', {
      body: payload,
    });

    if (response?.status === 201 && data) {
      return data.data;
    }

    if (error || (response && response.status >= 400)) {
      const statusCode = response?.status ?? 500;
      const mensajeServidor = extraerMensajeApi(error);
      const apiErr = formatApiError({
        ...(typeof error === 'object' && error !== null ? error : {}),
        status: statusCode,
      });

      let mensaje: string;

      if (statusCode === 401) {
        mensaje = MENSAJE_SESION_EXPIRADA;
      } else if (statusCode === 403) {
        mensaje =
          mensajeServidor && !esMensajeGenericoDePermisos(mensajeServidor)
            ? mensajeServidor
            : MENSAJE_ACCESO_DENEGADO;
      } else if (statusCode === 409) {
        mensaje =
          mensajeServidor ||
          'Ya existe un Evento ATP registrado con el código ingresado.';
      } else {
        mensaje =
          mensajeServidor ||
          `Error HTTP ${statusCode}: No fue posible crear el Evento ATP`;
      }

      throw new EventoAtpServiceError({
        message: mensaje,
        statusCode,
        errors: apiErr.errors,
        detalles: apiErr.detalles,
      });
    }

    throw new EventoAtpServiceError({
      message: `Error HTTP ${response?.status ?? 500}: No fue posible crear el Evento ATP`,
      statusCode: response?.status ?? 500,
    });
  } catch (err: unknown) {
    if (err instanceof EventoAtpServiceError) {
      throw err;
    }

    const formatted = formatApiError(err);
    throw new EventoAtpServiceError(formatted);
  }
}

/* ==========================================================================
   H60 - Catálogo, detalle y vinculación de entidades a Eventos ATP
   ========================================================================== */

export interface ResultadoListadoEventosAtp {
  exito: boolean;
  eventos: EventoAtpResumen[];
  meta?: ListarEventosAtpResponse['meta'];
  mensaje: string;
  codigoError?: number;
}

export interface ResultadoDetalleEventoAtp {
  exito: boolean;
  datos?: EventoAtpDetalleCompleto;
  mensaje: string;
  codigoError?: number;
}

export interface ResultadoResumenEventoAtp {
  exito: boolean;
  datos?: ResumenEventoAtp;
  mensaje: string;
  codigoError?: number;
}

function construirMensajeError(
  statusCode: number,
  apiError: ApiErrorResponse,
  accion: string
): string {
  if (statusCode === 401) {
    return 'Sesión no válida o no autenticada.';
  }

  if (statusCode === 403) {
    return 'Acceso denegado. Se requiere el permiso eventos_atp:leer o el rol Administrador.';
  }

  if (statusCode === 404) {
    return apiError.message || 'El Evento ATP indicado no existe.';
  }

  if (statusCode === 409) {
    return (
      apiError.message ||
      'El Evento ATP no está ACTIVO y no admite nuevas vinculaciones.'
    );
  }

  return (
    apiError.message ||
    `Error HTTP ${statusCode}: No fue posible ${accion}.`
  );
}

/**
 * Lista Eventos ATP con filtros y paginación (H60).
 */
export async function listarEventosAtp(
  query: ListarEventosAtpQuery = {}
): Promise<ResultadoListadoEventosAtp> {
  try {
    const { data, error, response } = await apiClient.GET('/api/eventos-atp', {
      params: { query },
    });

    if (response?.status === 200 && data) {
      return {
        exito: true,
        eventos: data.data,
        meta: data.meta,
        mensaje: data.message || 'Listado de Eventos ATP obtenido exitosamente.',
      };
    }

    const statusCode = response?.status ?? 500;
    const apiError = formatApiError({
      ...(typeof error === 'object' && error !== null ? error : {}),
      status: statusCode,
    });

    return {
      exito: false,
      eventos: [],
      codigoError: statusCode,
      mensaje: construirMensajeError(statusCode, apiError, 'listar los Eventos ATP'),
    };
  } catch (err: unknown) {
    const apiError = formatApiError(err);
    return {
      exito: false,
      eventos: [],
      codigoError: apiError.statusCode,
      mensaje:
        apiError.message || 'No fue posible conectar con el servicio de Eventos ATP.',
    };
  }
}

/**
 * Obtiene el detalle de un Evento ATP con sus entidades vinculadas (H60).
 */
export async function obtenerEventoAtp(
  id: string
): Promise<ResultadoDetalleEventoAtp> {
  try {
    const { data, error, response } = await apiClient.GET(
      '/api/eventos-atp/{id}',
      { params: { path: { id } } }
    );

    if (response?.status === 200 && data) {
      return {
        exito: true,
        datos: data.data,
        mensaje: data.message || 'Evento ATP obtenido exitosamente.',
      };
    }

    const statusCode = response?.status ?? 500;
    const apiError = formatApiError({
      ...(typeof error === 'object' && error !== null ? error : {}),
      status: statusCode,
    });

    return {
      exito: false,
      codigoError: statusCode,
      mensaje: construirMensajeError(statusCode, apiError, 'obtener el Evento ATP'),
    };
  } catch (err: unknown) {
    const apiError = formatApiError(err);
    return {
      exito: false,
      codigoError: apiError.statusCode,
      mensaje:
        apiError.message || 'No fue posible conectar con el servicio de Eventos ATP.',
    };
  }
}

/**
 * Obtiene el resumen técnico y los contadores agregados de un Evento ATP (H62).
 */
export async function obtenerResumenEventoAtp(
  id: string
): Promise<ResultadoResumenEventoAtp> {
  try {
    const { data, error, response } = await apiClient.GET(
      '/api/eventos-atp/{id}/resumen',
      { params: { path: { id } } }
    );

    if (response?.status === 200 && data) {
      return {
        exito: true,
        datos: data.data,
        mensaje: data.message || 'Resumen de Evento ATP obtenido exitosamente.',
      };
    }

    const statusCode = response?.status ?? 500;
    const apiError = formatApiError({
      ...(typeof error === 'object' && error !== null ? error : {}),
      status: statusCode,
    });

    return {
      exito: false,
      codigoError: statusCode,
      mensaje: construirMensajeError(
        statusCode,
        apiError,
        'obtener el resumen del Evento ATP'
      ),
    };
  } catch (err: unknown) {
    const apiError = formatApiError(err);
    return {
      exito: false,
      codigoError: apiError.statusCode,
      mensaje:
        apiError.message ||
        'No fue posible conectar con el servicio de Eventos ATP.',
    };
  }
}

/**
 * Vincula entidades en lote a un Evento ATP ACTIVO (H60).
 */
export async function vincularEntidadesEventoAtp(
  eventoAtpId: string,
  input: VincularEntidadesInputParcial
): Promise<ResultadoVinculacion> {
  try {
    const { data, error, response } = await apiClient.POST(
      '/api/eventos-atp/{id}/vinculos',
      {
        params: { path: { id: eventoAtpId } },
        body: input,
      }
    );

    if (response?.status === 200 && data) {
      return data.data;
    }

    const statusCode = response?.status ?? 500;
    const apiError = formatApiError({
      ...(typeof error === 'object' && error !== null ? error : {}),
      status: statusCode,
    });

    throw new EventoAtpServiceError({
      message: construirMensajeError(
        statusCode,
        apiError,
        'vincular las entidades al Evento ATP'
      ),
      statusCode,
      errors: apiError.errors,
      detalles: apiError.detalles,
    });
  } catch (err: unknown) {
    if (err instanceof EventoAtpServiceError) throw err;
    const formatted = formatApiError(err);
    throw new EventoAtpServiceError(formatted);
  }
}

/**
 * Desvincula entidades de un Evento ATP sin eliminar los registros (H60).
 */
export async function desvincularEntidadesEventoAtp(
  eventoAtpId: string,
  input: VincularEntidadesInputParcial
): Promise<ResultadoVinculacion> {
  try {
    const { data, error, response } = await apiClient.DELETE(
      '/api/eventos-atp/{id}/vinculos',
      {
        params: { path: { id: eventoAtpId } },
        body: input,
      }
    );

    if (response?.status === 200 && data) {
      return data.data;
    }

    const statusCode = response?.status ?? 500;
    const apiError = formatApiError({
      ...(typeof error === 'object' && error !== null ? error : {}),
      status: statusCode,
    });

    throw new EventoAtpServiceError({
      message: construirMensajeError(
        statusCode,
        apiError,
        'desvincular las entidades del Evento ATP'
      ),
      statusCode,
      errors: apiError.errors,
      detalles: apiError.detalles,
    });
  } catch (err: unknown) {
    if (err instanceof EventoAtpServiceError) throw err;
    const formatted = formatApiError(err);
    throw new EventoAtpServiceError(formatted);
  }
}

/* ==========================================================================
   H64 - Edición y cierre de Eventos ATP
   ========================================================================== */

/**
 * Edita un Evento ATP y, si corresponde, decreta su cierre oficial.
 *
 * El token JWT es inyectado automáticamente por el cliente tipado. El backend
 * exige el permiso `eventos_atp:editar` y la fecha real de término cuando se
 * envía `estado: "FINALIZADO"`.
 */
export async function actualizarEventoAtp(
  eventoAtpId: string,
  payload: ActualizarEventoAtpInput
): Promise<EventoAtpDetalle> {
  try {
    const { data, error, response } = await apiClient.PATCH(
      '/api/eventos-atp/{id}',
      {
        params: { path: { id: eventoAtpId } },
        body: payload,
      }
    );

    if (response?.status === 200 && data) {
      return data.data;
    }

    const statusCode = response?.status ?? 500;
    const mensajeServidor = extraerMensajeApi(error);
    const apiError = formatApiError({
      ...(typeof error === 'object' && error !== null ? error : {}),
      status: statusCode,
    });

    let mensaje: string;

    if (statusCode === 401) {
      mensaje = MENSAJE_SESION_EXPIRADA;
    } else if (statusCode === 403) {
      mensaje =
        'Acceso denegado. Se requiere el permiso eventos_atp:editar o el rol Administrador.';
    } else if (statusCode === 404) {
      mensaje =
        mensajeServidor || 'El Evento ATP indicado no existe en el sistema.';
    } else if (statusCode === 409) {
      mensaje =
        mensajeServidor ||
        'El Evento ATP no está ACTIVO y no admite nuevas ediciones.';
    } else if (statusCode === 400) {
      mensaje =
        mensajeServidor || 'Datos de edición del Evento ATP inválidos.';
    } else {
      mensaje =
        mensajeServidor ||
        `Error HTTP ${statusCode}: No fue posible actualizar el Evento ATP.`;
    }

    throw new EventoAtpServiceError({
      message: mensaje,
      statusCode,
      errors: apiError.errors,
      detalles: apiError.detalles,
    });
  } catch (err: unknown) {
    if (err instanceof EventoAtpServiceError) throw err;
    const formatted = formatApiError(err);
    throw new EventoAtpServiceError(formatted);
  }
}

/**
 * Aplica la baja lógica de un Evento ATP (H63).
 *
 * Conserva el detalle estructurado de dependencias activas devuelto por la API
 * para que el modal pueda listar los incidentes, prevenciones, recuperaciones
 * y misiones que bloquean la eliminación.
 */
export async function eliminarEventoAtp(
  eventoAtpId: string
): Promise<EventoAtpEliminadoPayload> {
  try {
    const { data, error, response } = await apiClient.DELETE(
      '/api/eventos-atp/{id}',
      {
        params: { path: { id: eventoAtpId } },
      }
    );

    if (response?.status === 200 && data) {
      return data.data;
    }

    const statusCode = response?.status ?? 500;
    const rawError =
      typeof error === 'object' && error !== null
        ? (error as {
            message?: unknown;
            detalles?: unknown;
          })
        : undefined;

    const detallesRaw = rawError?.detalles;
    const dependenciasActivas =
      detallesRaw &&
      typeof detallesRaw === 'object' &&
      !Array.isArray(detallesRaw)
        ? (detallesRaw as DependenciasActivasEventoAtp)
        : undefined;

    const apiError = formatApiError({
      ...(rawError ?? {}),
      status: statusCode,
    });

    let mensaje: string;

    if (statusCode === 401) {
      mensaje = MENSAJE_SESION_EXPIRADA;
    } else if (statusCode === 403) {
      // Se cita siempre el permiso requerido y se conserva el motivo
      // específico devuelto por el servidor cuando existe.
      const motivo = (apiError.message ?? '').trim();
      mensaje =
        motivo && !/^acceso denegado\.?$/i.test(motivo)
          ? `${MENSAJE_ACCESO_DENEGADO_ELIMINAR} Motivo del servidor: ${motivo}`
          : MENSAJE_ACCESO_DENEGADO_ELIMINAR;
    } else if (statusCode === 404) {
      mensaje =
        apiError.message ||
        'El Evento ATP indicado no existe o ya fue dado de baja.';
    } else if (statusCode === 409) {
      mensaje =
        apiError.message ||
        'El Evento ATP mantiene entidades vinculadas que impiden su baja.';
    } else {
      mensaje =
        apiError.message ||
        `Error HTTP ${statusCode}: No fue posible dar de baja el Evento ATP.`;
    }

    throw new EventoAtpServiceError({
      message: mensaje,
      statusCode,
      errors: apiError.errors,
      detalles: apiError.detalles,
      dependenciasActivas,
    });
  } catch (err: unknown) {
    if (err instanceof EventoAtpServiceError) throw err;
    const formatted = formatApiError(err);
    throw new EventoAtpServiceError(formatted);
  }
}
