import apiClient from '@/lib/api/client';
import { formatApiError } from '@/lib/utils/errorUtils';
import type {
  ActualizarAlcanceRolPayload,
  ActualizarAlcanceRolResponse,
  ActualizarPermisosRolResponse,
  CrearRolPayload,
  CrearRolResponse,
  EliminarRolResponse,
  ListarRolesResponse,
  MensajeGenericoResponse,
  PermisoAsignado,
  PermisoCatalogoItem,
  PermisosCatalogoPorModulo,
  PermisosPorModulo,
  RestablecerContrasenaRequest,
  RolDetalleResponse,
  RolItem,
  UsuarioActivoDetalle,
} from '@/types/seguridad';
import type { ApiErrorResponse } from '@/types/common';

interface ExtendedClient {
  GET: {
    (
      url: '/api/seguridad/permisos',
      init?: { params?: { header?: { 'x-user-id': string } } }
    ): Promise<{
      data?: { data?: PermisoCatalogoItem[] } | PermisoCatalogoItem[];
      error?: unknown;
      response: Response;
    }>;
    (
      url: '/api/seguridad/usuario-activo',
      init?: { params?: { header?: { 'x-user-id'?: string; authorization?: string } } }
    ): Promise<{
      data?: { data?: UsuarioActivoDetalle };
      error?: unknown;
      response: Response;
    }>;
  };
  POST: {
    (
      url: '/api/seguridad/login',
      init: { body: import('@/types/seguridad').LoginRequest }
    ): Promise<{
      data?: import('@/types/seguridad').LoginResponse;
      error?: unknown;
      response: Response;
    }>;
    (
      url: '/api/seguridad/roles',
      init: { body: CrearRolPayload }
    ): Promise<{
      data?: CrearRolResponse;
      error?: unknown;
      response: Response;
    }>;
  };
  DELETE: (
    url: '/api/seguridad/roles/{id}',
    init: { params: { path: { id: string } } }
  ) => Promise<{
    data?: EliminarRolResponse;
    error?: unknown;
    response: Response;
  }>;
  PUT: (
    url: '/api/seguridad/roles/{id}/permisos',
    init?: {
      params?: { path?: { id: string }; header?: { 'x-user-id': string } };
      body?: { permisoIds: string[] };
    }
  ) => Promise<{
    data?: { message?: string; data?: RolItem };
    error?: unknown;
    response: Response;
  }>;
}

const extendedClient = apiClient as unknown as ExtendedClient;

export class SeguridadServiceError extends Error {
  public apiError: ApiErrorResponse;
  public status: number;

  constructor(status: number, message: string, apiError?: ApiErrorResponse) {
    super(message);
    this.name = 'SeguridadServiceError';
    this.status = status;
    this.apiError = apiError || { message, statusCode: status };
  }

  get isForbidden(): boolean {
    return this.status === 403;
  }

  get isUnauthorized(): boolean {
    return this.status === 401;
  }

  get isNotFound(): boolean {
    return this.status === 404;
  }

  get isBadRequest(): boolean {
    return this.status === 400;
  }
}

export { SeguridadServiceError as ApiError };

/**
 * Obtiene la lista completa de perfiles/roles y sus permisos asignados.
 * Requiere que el usuario especificado tenga rol de Administrador.
 */
export async function listarRolesYPermisos(userId: string): Promise<ListarRolesResponse> {
  // El API ahora autentica con Authorization Bearer (JWT): el identificador de usuario
  // se conserva por compatibilidad de firma y ya no se envía como cabecera x-user-id.
  void userId;
  const { data, error, response } = await apiClient.GET('/api/seguridad/roles');

  if (error || !data) {
    let mensaje = 'Error al consultar los roles y permisos del sistema';
    if (response.status === 403) {
      mensaje = 'Acceso denegado. Se requieren permisos de gestión de roles para acceder.';
    } else if (response.status === 401) {
      mensaje = 'Sesión no válida o usuario no autenticado.';
    }

    const formatted = formatApiError({
      ...(typeof error === 'object' && error !== null ? error : {}),
      status: response.status,
      message: mensaje,
    });
    throw new SeguridadServiceError(response.status, formatted.message, formatted);
  }

  return data;
}

/**
 * Obtiene el detalle de un perfil específico y sus permisos.
 */
export async function obtenerDetalleRol(
  id: string,
  userId?: string
): Promise<RolDetalleResponse> {
  // El API ahora autentica con Authorization Bearer (JWT): el identificador de usuario
  // se conserva por compatibilidad de firma y ya no se envía como cabecera x-user-id.
  void userId;
  const { data, error, response } = await apiClient.GET('/api/seguridad/roles/{id}', {
    params: {
      path: { id },
    },
  });

  if (error || !data) {
    let mensaje = 'Error al obtener el detalle del perfil';
    if (response.status === 403) {
      mensaje = 'Acceso denegado. Se requieren permisos de gestión de roles para acceder.';
    } else if (response.status === 404) {
      mensaje = 'El perfil solicitado no existe en el sistema.';
    }

    const formatted = formatApiError({
      ...(typeof error === 'object' && error !== null ? error : {}),
      status: response.status,
      message: mensaje,
    });
    throw new SeguridadServiceError(response.status, formatted.message, formatted);
  }

  return data;
}

/**
 * Catálogo base de permisos del sistema que garantiza la disponibilidad de permisos
 * estándar para personalización de roles incluso si aún no han sido sincronizados en BD.
 */
export const PERMISOS_DEFAULT_SISTEMA: PermisoCatalogoItem[] = [
  {
    id: 'perm-personal-crear',
    codigo: 'personal:crear',
    nombre: 'Registro de Nuevos Funcionarios',
    descripcion:
      'Permite dar de alta y aprovisionar nuevos funcionarios en el sistema, credenciales de acceso iniciales y ficha operativa de terreno.',
    modulo: 'Gestión de Personal',
  },
  {
    id: 'perm-personal-leer',
    codigo: 'personal:leer',
    nombre: 'Consulta del Directorio de Personal',
    descripcion:
      'Permite consultar el listado y detalle de funcionarios municipales y personal operativo.',
    modulo: 'Gestión de Personal',
  },
  {
    id: 'perm-personal-gestionar',
    codigo: 'personal:gestionar',
    nombre: 'Administración de Cuentas y Personal',
    descripcion:
      'Permite modificar roles, cuadrantes, cargos y especialidades de funcionarios.',
    modulo: 'Gestión de Personal',
  },
  {
    id: 'perm-cuadrillas-eliminar',
    codigo: 'cuadrillas:eliminar',
    nombre: 'Desactivación de Cuadrillas Operativas',
    descripcion:
      'Permite dar de baja lógica y disolver cuadrillas operativas que no cuenten con misiones activas en terreno, liberando dotación y recursos.',
    modulo: 'Cuadrillas Operativas',
  },
  {
    id: '10000000-0000-4000-8000-000000000081',
    codigo: 'recuperacion:cerrar',
    nombre: 'Cerrar Operativo de Recuperación',
    descripcion:
      'Permite decretar la conclusión formal de un operativo de recuperación en ejecución, reintegrar remanentes y liberar patrullas',
    modulo: 'Eventos ATP',
  },
  {
    id: '10000000-0000-4000-8000-000000000100',
    codigo: 'prevencion:eventos:cerrar',
    nombre: 'Cerrar Evento de Prevención',
    descripcion:
      'Permite declarar concluido un evento de prevención en ejecución, restituir herramientas al inventario y liberar cuadrillas y patrullas.',
    modulo: 'Eventos ATP',
  },
  {
    id: 'perm-eventos-atp-editar',
    codigo: 'eventos_atp:editar',
    nombre: 'Edición y Cierre de Eventos ATP',
    descripcion:
      'Permite editar los datos, el nivel de alerta, las cuadrantes y decretar el cierre oficial de un Evento ATP.',
    modulo: 'Eventos ATP',
  },
  {
    id: 'perm-reportes-senapred-exportar',
    codigo: 'reportes:senapred:exportar',
    nombre: 'Exportar Reporte Oficial SENAPRED (Informe Alfa 37G)',
    descripcion:
      'Permite generar y descargar el Informe Alfa 37G consolidado para SENAPRED con registro de auditoría',
    modulo: 'Reportería y Analítica',
  },
];

/**
 * Obtiene el catálogo completo de todos los permisos disponibles en el sistema (HU-5).
 * Criterio 2: Desplegar lista completa de módulos y permisos disponibles.
 */
export async function obtenerCatalogoPermisos(
  _userId?: string
): Promise<PermisoCatalogoItem[]> {
  void _userId;
  try {
    const { data, error, response } = await extendedClient.GET(
      '/api/seguridad/permisos'
    );

    if (error || !data) {
      let mensaje = 'Error al consultar el catálogo de permisos del sistema';
      if (response?.status === 403) {
        mensaje = 'Acceso denegado. Se requieren permisos de gestión de roles para acceder.';
      } else if (response?.status === 401) {
        mensaje = 'Sesión no válida o no autenticada.';
      } else if (response?.status === 404) {
        mensaje = 'Endpoint de catálogo de permisos no encontrado en el servidor.';
      }

      const formatted = formatApiError({
        ...(typeof error === 'object' && error !== null ? error : {}),
        status: response?.status || 500,
        message: mensaje,
      });
      throw new SeguridadServiceError(response?.status || 500, formatted.message, formatted);
    }

    const lista = Array.isArray(data) ? data : data.data || [];
    return lista;
  } catch (err: unknown) {
    if (err instanceof SeguridadServiceError) throw err;
    const formatted = formatApiError(err);
    throw new SeguridadServiceError(500, formatted.message, formatted);
  }
}

/**
 * Asigna o revoca permisos a un perfil específico (HU-5).
 * Criterio 3 y 4: Persistir selección masiva y retornar confirmación.
 */
export async function actualizarPermisosRol(
  rolId: string,
  permisoIds: string[],
  _userId?: string
): Promise<ActualizarPermisosRolResponse> {
  void _userId;
  try {
    const { data, error, response } = await extendedClient.PUT(
      '/api/seguridad/roles/{id}/permisos',
      {
        params: {
          path: { id: rolId },
        },
        body: {
          permisoIds,
        },
      }
    );

    if (error || !response || response.status >= 400) {
      let mensaje = 'Error al actualizar los permisos del perfil';
      if (response?.status === 403) {
        mensaje = 'Acceso denegado. Se requieren permisos de gestión de roles para acceder.';
      } else if (response?.status === 404) {
        mensaje = 'El perfil especificado no existe en el sistema.';
      } else if (response?.status === 400) {
        const errObj = error as { message?: unknown; error?: unknown } | null;
        if (errObj && typeof errObj.error === 'string') {
          mensaje = errObj.error;
        } else if (errObj && typeof errObj.message === 'string') {
          mensaje = errObj.message;
        } else {
          mensaje = 'Parámetros inválidos para actualización de permisos.';
        }
      }

      const formatted = formatApiError({
        ...(typeof error === 'object' && error !== null ? error : {}),
        status: response?.status || 500,
        message: mensaje,
      });
      throw new SeguridadServiceError(response?.status || 500, formatted.message, formatted);
    }

    return {
      message: data?.message || 'Permisos actualizados correctamente en la base de datos',
      data: data?.data,
    };
  } catch (err: unknown) {
    if (err instanceof SeguridadServiceError) throw err;
    const formatted = formatApiError(err);
    throw new SeguridadServiceError(500, formatted.message, formatted);
  }
}

/**
 * Helper para agrupar permisos por su módulo funcional (Criterio 2).
 */
export function agruparPermisosPorModulo(
  permisos: PermisoAsignado[]
): PermisosPorModulo {
  return permisos.reduce<PermisosPorModulo>((acc, permiso) => {
    const modulo = permiso.modulo?.trim() || 'General';
    if (!acc[modulo]) {
      acc[modulo] = [];
    }
    acc[modulo].push(permiso);
    return acc;
  }, {});
}

/**
 * Helper para agrupar el catálogo de permisos por módulo funcional.
 */
export function agruparCatalogoPorModulo(
  permisos: PermisoCatalogoItem[]
): PermisosCatalogoPorModulo {
  return permisos.reduce<PermisosCatalogoPorModulo>((acc, permiso) => {
    const modulo = permiso.modulo?.trim() || 'General';
    if (!acc[modulo]) {
      acc[modulo] = [];
    }
    acc[modulo].push(permiso);
    return acc;
  }, {});
}

/**
 * Inicia sesión en el sistema con identificador (correo corporativo o RUT) y contraseña.
 */
export async function loginUsuario(
  credenciales: import('@/types/seguridad').LoginRequest
): Promise<import('@/types/seguridad').LoginResponseData> {
  try {
    const { data, error, response } = await extendedClient.POST('/api/seguridad/login', {
      body: credenciales,
    });

    if (error || !data || !data.data) {
      let mensaje = 'Error al procesar el inicio de sesión.';
      const errObj = error as { error?: string; message?: string } | null;

      if (response?.status === 401) {
        mensaje = 'Credenciales inválidas. Verifique su identificador o contraseña.';
      } else if (response?.status === 403) {
        const apiMsg = (errObj?.error || errObj?.message || '').toLowerCase();
        if (apiMsg.includes('inactiv') || apiMsg.includes('deshabilitad')) {
          mensaje = 'El usuario se encuentra inactivo en el sistema. Contacte al Administrador.';
        } else {
          // Bloqueo temporal por seguridad: se ofusca el tiempo de bloqueo intencionalmente
          mensaje =
            'Cuenta bloqueada temporalmente por seguridad debido a múltiples intentos fallidos. Intente más tarde o contacte al Administrador.';
        }
      } else if (response?.status === 400) {
        mensaje = errObj?.error || 'Datos de entrada inválidos. Complete todos los campos.';
      } else if (response?.status >= 500) {
        mensaje = 'Error interno del servidor al procesar el inicio de sesión.';
      }

      const formatted = formatApiError({
        ...(typeof error === 'object' && error !== null ? error : {}),
        status: response?.status || 500,
        message: mensaje,
      });
      throw new SeguridadServiceError(response?.status || 500, formatted.message, formatted);
    }

    return data.data;
  } catch (err: unknown) {
    if (err instanceof SeguridadServiceError) throw err;
    const formatted = formatApiError(err);
    throw new SeguridadServiceError(500, formatted.message, formatted);
  }
}

/**
 * Consulta la sesión e introspección de permisos del usuario activo.
 */
export async function obtenerUsuarioActivo(
  _userId?: string
): Promise<UsuarioActivoDetalle> {
  void _userId;
  try {
    const { data, error, response } = await extendedClient.GET(
      '/api/seguridad/usuario-activo'
    );

    if (error || !data || !('data' in data) || !data.data) {
      let mensaje = 'Error al consultar la sesión y permisos del usuario activo';
      if (response?.status === 401) {
        mensaje = 'Sesión no válida o usuario no autenticado.';
      } else if (response?.status === 403) {
        mensaje = 'Acceso denegado al perfil de usuario.';
      }

      const formatted = formatApiError({
        ...(typeof error === 'object' && error !== null ? error : {}),
        status: response?.status || 500,
        message: mensaje,
      });
      throw new SeguridadServiceError(response?.status || 500, formatted.message, formatted);
    }

    return data.data;
  } catch (err: unknown) {
    if (err instanceof SeguridadServiceError) throw err;
    const formatted = formatApiError(err);
    throw new SeguridadServiceError(500, formatted.message, formatted);
  }
}

/**
 * Solicita el enlace de recuperación de contraseña mediante correo o RUT.
 * Aplica protección anti-enumeración de cuentas retornando mensaje genérico.
 */
export async function solicitarRecuperacionContrasena(
  identificador: string
): Promise<MensajeGenericoResponse> {
  try {
    const { data, error, response } = await apiClient.POST(
      '/api/seguridad/recuperar-contrasena',
      {
        body: { identificador: identificador.trim() },
      }
    );

    if (error || !response.ok || !data) {
      const errObj = error as { error?: string; message?: string } | undefined;
      const status = response?.status || 400;
      const mensaje = errObj?.error || errObj?.message || 'Error al solicitar recuperación de contraseña';
      const formatted = formatApiError({
        ...(typeof error === 'object' && error !== null ? error : {}),
        status,
        message: mensaje,
      });
      throw new SeguridadServiceError(status, formatted.message, formatted);
    }

    return data;
  } catch (err: unknown) {
    if (err instanceof SeguridadServiceError) throw err;
    const formatted = formatApiError(err);
    throw new SeguridadServiceError(500, formatted.message, formatted);
  }
}

/**
 * Restablece la contraseña institucional validando el token de recuperación.
 */
export async function restablecerContrasena(
  datos: RestablecerContrasenaRequest
): Promise<MensajeGenericoResponse> {
  try {
    const { data, error, response } = await apiClient.POST(
      '/api/seguridad/restablecer-contrasena',
      {
        body: datos,
      }
    );

    if (error || !response.ok || !data) {
      const errObj = error as { error?: string; message?: string } | undefined;
      const status = response?.status || 400;
      const mensaje = errObj?.error || errObj?.message || 'Error al restablecer la contraseña';
      const formatted = formatApiError({
        ...(typeof error === 'object' && error !== null ? error : {}),
        status,
        message: mensaje,
      });
      throw new SeguridadServiceError(status, formatted.message, formatted);
    }

    return data;
  } catch (err: unknown) {
    if (err instanceof SeguridadServiceError) throw err;
    const formatted = formatApiError(err);
    throw new SeguridadServiceError(500, formatted.message, formatted);
  }
}

/**
 * Crea un nuevo rol personalizado con sus permisos iniciales.
 */
export async function crearRol(payload: CrearRolPayload): Promise<CrearRolResponse> {
  const { data, error, response } = await extendedClient.POST('/api/seguridad/roles', {
    body: payload,
  });

  if (error || !response.ok || !data) {
    const errObj = error as { error?: string; message?: string } | undefined;
    const status = response?.status || 400;
    const mensaje =
      errObj?.error ||
      errObj?.message ||
      (status === 403
        ? 'Acceso denegado. Se requiere el permiso seguridad:roles:crear.'
        : status === 409
          ? 'Ya existe un rol con ese nombre o código.'
          : 'Error al crear el rol.');

    const formatted = formatApiError({
      ...(typeof error === 'object' && error !== null ? error : {}),
      status,
      message: mensaje,
    });
    throw new SeguridadServiceError(status, formatted.message, formatted);
  }

  return data;
}

/**
 * Elimina un rol existente (excepto el rol Administrador o roles con usuarios asignados).
 */
export async function eliminarRol(id: string): Promise<EliminarRolResponse> {
  const { data, error, response } = await extendedClient.DELETE('/api/seguridad/roles/{id}', {
    params: { path: { id } },
  });

  if (error || !response.ok || !data) {
    const errObj = error as { error?: string; message?: string } | undefined;
    const status = response?.status || 400;
    const mensaje =
      errObj?.error ||
      errObj?.message ||
      (status === 403
        ? 'No tiene permisos para eliminar este rol o el rol está protegido.'
        : status === 409
          ? 'No se puede eliminar el rol porque tiene usuarios asignados.'
          : 'Error al eliminar el rol.');

    const formatted = formatApiError({
      ...(typeof error === 'object' && error !== null ? error : {}),
      status,
      message: mensaje,
    });
    throw new SeguridadServiceError(status, formatted.message, formatted);
  }

  return data;
}

/**
 * Actualiza el alcance territorial (`esGlobal`) de un rol personalizado existente.
 */
export async function actualizarAlcanceRol(
  id: string,
  payload: ActualizarAlcanceRolPayload
): Promise<ActualizarAlcanceRolResponse> {
  const { data, error, response } = await apiClient.PATCH('/api/seguridad/roles/{id}', {
    params: { path: { id } },
    body: payload,
  });

  if (error || !response.ok || !data) {
    const errObj = error as {
      error?: string;
      message?: string;
      codigo?: string;
      usuariosSinCuadrante?: number;
    } | undefined;
    const status = response?.status || 400;
    const mensaje =
      errObj?.error ||
      errObj?.message ||
      (status === 403
        ? 'No se puede modificar el alcance territorial de este rol.'
        : status === 409
          ? 'El rol tiene usuarios sin cuadrante asignado.'
          : 'Error al actualizar el alcance territorial del rol.');

    const formatted = formatApiError({
      ...(typeof error === 'object' && error !== null ? error : {}),
      status,
      message: mensaje,
    });
    const serviceError = new SeguridadServiceError(status, formatted.message, formatted) as SeguridadServiceError & {
      usuariosSinCuadrante?: number;
      codigo?: string;
    };
    if (typeof errObj?.usuariosSinCuadrante === 'number') {
      serviceError.usuariosSinCuadrante = errObj.usuariosSinCuadrante;
    }
    if (errObj?.codigo) {
      serviceError.codigo = errObj.codigo;
    }
    throw serviceError;
  }

  return data;
}


