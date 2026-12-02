import apiClient from '@/lib/api/client';
import { formatApiError } from '@/lib/utils/errorUtils';
import { normalizarDetallesEvaluacionSocial } from '@/lib/utils/asistenciaSocialIncidenteUtils';
import type {
  CrearEventoAsistenciaSocialDTO,
  EventoAsistenciaSocialItem,
  ListarEventosAsistenciaSocialResponse,
  FiltrosEventosAsistenciaSocialState,
  PrioridadEventoSocial,
} from '@/types/asistenciaSocial';

function normalizarEventoSocial(
  item: EventoAsistenciaSocialItem & { detalles_evaluacion?: unknown }
): EventoAsistenciaSocialItem {
  const detalles = normalizarDetallesEvaluacionSocial(
    item.detallesEvaluacion ?? item.detalles_evaluacion
  );
  return {
    ...item,
    detallesEvaluacion: detalles,
  };
}

export class AsistenciaSocialServiceError extends Error {
  public statusCode?: number;
  public errors?: Array<{ campo: string; mensaje: string }>;
  public fieldErrors?: Record<string, string>;
  public apiDetails?: unknown;

  constructor(
    message: string,
    options?: {
      statusCode?: number;
      errors?: Array<{ campo: string; mensaje: string }>;
      fieldErrors?: Record<string, string>;
      apiDetails?: unknown;
    }
  ) {
    super(message);
    this.name = 'AsistenciaSocialServiceError';
    this.statusCode = options?.statusCode;
    this.errors = options?.errors;
    this.fieldErrors = options?.fieldErrors;
    this.apiDetails = options?.apiDetails;
  }
}

/**
 * Catálogo mock de eventos de asistencia social para pruebas y contingencia offline.
 */
export const EVENTOS_ASISTENCIA_SOCIAL_MOCK: EventoAsistenciaSocialItem[] = [
  {
    id: '70000000-0000-4000-8000-000000000001',
    codigo: 'AS-2026-0001',
    descripcion: 'Vivienda con anegamiento severo en patio y dormitorios por colapso de canaleta comunal.',
    tipoAfectacion: 'VIVIENDA_ANEGADA',
    personasAfectadas: 4,
    familiasAfectadas: 1,
    direccionTexto: 'Calle Los Alerces 1420, Sector Collico',
    latitud: -39.8234,
    longitud: -73.2189,
    prioridad: 'ALTA',
    estado: 'PENDIENTE',
    contactoNombre: 'María González',
    contactoTelefono: '+56912345678',
    contactoRut: '12.345.678-9',
    delegacionId: '30000000-0000-4000-8000-000000000001',
    delegacionNombre: 'Delegación Municipal Costa',
    incidenteId: null,
    eventoAtpId: null,
    asistenteSocialId: null,
    asistenteSocialNombre: null,
    detallesEvaluacion: {
      familiasAfectadas: 1,
      nucleoFamiliarTotal: 4,
      cantidadNinos: 2,
      cantidadAdultosMayores: 1,
      personasDiscapacitadas: 0,
      personasElectrodependientes: 0,
      mascotasAfectadas: 1,
      nivelCompromisoVivienda: 'MODERADO',
      danosEstimados: 'Anegamiento en patio y dos dormitorios de primer piso',
      familias: [
        {
          id: 'fam-mock-1',
          referencia: 'Familia González',
          nucleoFamiliarTotal: 4,
          cantidadNinos: 2,
          cantidadAdultosMayores: 1,
          personasDiscapacitadas: 0,
          personasElectrodependientes: 0,
          mascotasAfectadas: 1,
          nivelCompromisoVivienda: 'MODERADO',
        },
      ],
    },
    creadoPor: {
      id: '00000000-0000-4000-8000-000000000003',
      nombre: 'Encargado de Operaciones',
    },
    creadoEn: new Date(Date.now() - 3600000 * 2).toISOString(),
    actualizadoEn: new Date(Date.now() - 3600000 * 2).toISOString(),
  },
  {
    id: '70000000-0000-4000-8000-000000000002',
    codigo: 'AS-2026-0002',
    descripcion: 'Adulto mayor en situación de aislamiento por anegamiento del pasaje de acceso peatonal.',
    tipoAfectacion: 'AISLAMIENTO_HOGAR',
    personasAfectadas: 1,
    familiasAfectadas: 1,
    direccionTexto: 'Pasaje Los Robles 45, Sector Angachilla',
    latitud: -39.8456,
    longitud: -73.2389,
    prioridad: 'CRITICA',
    estado: 'PENDIENTE',
    contactoNombre: 'Juan Carlos Pérez',
    contactoTelefono: '+56987654321',
    contactoRut: '8.765.432-1',
    delegacionId: '30000000-0000-4000-8000-000000000002',
    delegacionNombre: 'Delegación Municipal Sur',
    incidenteId: null,
    eventoAtpId: null,
    asistenteSocialId: null,
    asistenteSocialNombre: null,
    detallesEvaluacion: null,
    creadoPor: {
      id: '00000000-0000-4000-8000-000000000003',
      nombre: 'Encargado de Operaciones',
    },
    creadoEn: new Date(Date.now() - 3600000 * 5).toISOString(),
    actualizadoEn: new Date(Date.now() - 3600000 * 5).toISOString(),
  },
];

let eventosSocialesMemoria: EventoAsistenciaSocialItem[] = [...EVENTOS_ASISTENCIA_SOCIAL_MOCK];

/**
 * Filtra los datos mock en memoria.
 */
export function filtrarEventosMock(
  filtros: FiltrosEventosAsistenciaSocialState
): ListarEventosAsistenciaSocialResponse {
  let filtrados = [...eventosSocialesMemoria];

  if (filtros.estado) {
    filtrados = filtrados.filter((e) => e.estado === filtros.estado);
  }

  if (filtros.delegacionId) {
    filtrados = filtrados.filter((e) => e.delegacionId === filtros.delegacionId);
  }

  if (filtros.prioridad) {
    filtrados = filtrados.filter((e) => e.prioridad === filtros.prioridad);
  }

  if (filtros.eventoAtpId) {
    filtrados = filtrados.filter((e) => e.eventoAtpId === filtros.eventoAtpId);
  }

  if (filtros.busqueda && filtros.busqueda.trim() !== '') {
    const q = filtros.busqueda.toLowerCase();
    filtrados = filtrados.filter(
      (e) =>
        e.codigo.toLowerCase().includes(q) ||
        e.descripcion.toLowerCase().includes(q) ||
        e.direccionTexto.toLowerCase().includes(q) ||
        (e.contactoNombre && e.contactoNombre.toLowerCase().includes(q))
    );
  }

  const pagina = Math.max(1, filtros.pagina || 1);
  const limite = Math.max(1, filtros.limite || 10);
  const total = filtrados.length;
  const totalPaginas = Math.ceil(total / limite) || 1;
  const data = filtrados.slice((pagina - 1) * limite, pagina * limite);

  return {
    data,
    total,
    pagina,
    limite,
    totalPaginas,
  };
}

/**
 * Registra un nuevo evento de asistencia social excepcional (HU-28).
 */
export async function crearEventoAsistenciaSocial(
  payload: CrearEventoAsistenciaSocialDTO,
  userId?: string
): Promise<EventoAsistenciaSocialItem> {
  const body = {
    descripcion: payload.descripcion.trim(),
    tipoAfectacion: payload.tipoAfectacion,
    direccionTexto: payload.direccionTexto.trim(),
    latitud: Number(payload.latitud),
    longitud: Number(payload.longitud),
    personasAfectadas: payload.personasAfectadas ?? 0,
    familiasAfectadas: payload.familiasAfectadas ?? 0,
    prioridad: payload.prioridad || 'MEDIA',
    contactoNombre: payload.contactoNombre?.trim() || null,
    contactoTelefono: payload.contactoTelefono?.trim() || null,
    contactoRut: payload.contactoRut?.trim() || null,
    delegacionId: payload.delegacionId || null,
    incidenteId: payload.incidenteId ? payload.incidenteId.trim() : null,
    asistenteSocialId: payload.asistenteSocialId ? payload.asistenteSocialId.trim() : null,
    detallesEvaluacion: payload.detallesEvaluacion ?? null,
    eventoAtpId: payload.eventoAtpId || null,
  };

  try {
    const { data, error, response } = await apiClient.POST(
      '/api/eventos-atp/asistencia-social' as unknown as Parameters<typeof apiClient.POST>[0],
      {
        params: {
          header: {
            ...(userId ? { 'x-user-id': userId } : {}),
          },
        },
        headers: {
          ...(userId ? { 'x-user-id': userId } : {}),
        },
        body: body as unknown as Parameters<typeof apiClient.POST>[1]['body'],
      } as unknown as Parameters<typeof apiClient.POST>[1]
    );

    if (response?.status === 201 && data) {
      const rawData =
        (data as { data?: EventoAsistenciaSocialItem }).data || (data as EventoAsistenciaSocialItem);
      const respData = normalizarEventoSocial(rawData);
      // Actualizar memoria mock
      eventosSocialesMemoria = [respData, ...eventosSocialesMemoria];
      return respData;
    }

    const statusCode = response?.status || 500;
    const errorBody = (error || {}) as {
      message?: string;
      errors?: Array<{ campo: string; mensaje: string }>;
    };

    if (statusCode === 403) {
      throw new AsistenciaSocialServiceError(
        'No cuenta con los permisos requeridos para registrar eventos de asistencia social.',
        { statusCode: 403 }
      );
    }

    if (statusCode === 409) {
      throw new AsistenciaSocialServiceError(
        errorBody.message ||
          'El asistente social seleccionado ya no se encuentra disponible o existe un conflicto con el evento.',
        { statusCode: 409 }
      );
    }

    if (statusCode === 400 && Array.isArray(errorBody.errors)) {
      const fieldErrors: Record<string, string> = {};
      errorBody.errors.forEach((err: { campo: string; mensaje: string }) => {
        if (err.campo) fieldErrors[err.campo] = err.mensaje;
      });
      throw new AsistenciaSocialServiceError(
        errorBody.message || 'Error de validación al registrar el evento de asistencia social',
        {
          statusCode: 400,
          errors: errorBody.errors,
          fieldErrors,
        }
      );
    }

    const apiErr = formatApiError(errorBody);
    throw new AsistenciaSocialServiceError(
      apiErr.message || `Error HTTP ${statusCode}: No fue posible registrar el evento social`,
      { statusCode }
    );
  } catch (err: unknown) {
    if (err instanceof AsistenciaSocialServiceError) {
      throw err;
    }

    const isNetworkError =
      err instanceof TypeError &&
      (err.message.includes('fetch') ||
        err.message.includes('Failed to fetch') ||
        err.message.includes('NetworkError'));

    if (isNetworkError) {
      // Mock de contingencia
      const correlativoNum = eventosSocialesMemoria.length + 1;
      const nuevoMock: EventoAsistenciaSocialItem = {
        id: `mock-${Date.now()}`,
        codigo: `AS-2026-${String(correlativoNum).padStart(4, '0')}`,
        descripcion: body.descripcion,
        tipoAfectacion: body.tipoAfectacion,
        personasAfectadas: body.personasAfectadas,
        familiasAfectadas: body.familiasAfectadas,
        direccionTexto: body.direccionTexto,
        latitud: body.latitud,
        longitud: body.longitud,
        prioridad: body.prioridad as PrioridadEventoSocial,
        estado: body.asistenteSocialId ? 'ASIGNADO' : 'PENDIENTE',
        contactoNombre: body.contactoNombre,
        contactoTelefono: body.contactoTelefono,
        contactoRut: body.contactoRut,
        delegacionId: body.delegacionId,
        delegacionNombre: body.delegacionId ? 'Delegación Municipal' : null,
        incidenteId: body.incidenteId ?? null,
        eventoAtpId: body.eventoAtpId ?? null,
        asistenteSocialId: body.asistenteSocialId ?? null,
        asistenteSocialNombre: body.asistenteSocialId ? 'Asistente Social Asignado' : null,
        detallesEvaluacion: body.detallesEvaluacion ?? null,
        creadoPor: {
          id: userId || '00000000-0000-4000-8000-000000000003',
          nombre: 'Encargado de Operaciones',
        },
        creadoEn: new Date().toISOString(),
        actualizadoEn: new Date().toISOString(),
      };

      eventosSocialesMemoria = [nuevoMock, ...eventosSocialesMemoria];
      return nuevoMock;
    }

    throw new AsistenciaSocialServiceError(
      'Error inesperado al conectar con el servicio de asistencia social.'
    );
  }
}

/**
 * Obtiene la lista de eventos de asistencia social con soporte a filtros.
 */
export async function obtenerEventosAsistenciaSocial(
  filtros: FiltrosEventosAsistenciaSocialState,
  userId?: string
): Promise<ListarEventosAsistenciaSocialResponse> {
  const queryParams: Record<string, string> = {
    pagina: String(filtros.pagina || 1),
    limite: String(filtros.limite || 10),
  };

  if (filtros.estado) queryParams.estado = filtros.estado;
  if (filtros.delegacionId) queryParams.delegacionId = filtros.delegacionId;
  if (filtros.prioridad) queryParams.prioridad = filtros.prioridad;
  if (filtros.busqueda) queryParams.busqueda = filtros.busqueda;
  if (filtros.eventoAtpId) queryParams.eventoAtpId = filtros.eventoAtpId;

  try {
    const { data, response } = await apiClient.GET(
      '/api/eventos-atp/asistencia-social' as unknown as Parameters<typeof apiClient.GET>[0],
      {
        params: {
          query: queryParams,
          header: {
            ...(userId ? { 'x-user-id': userId } : {}),
          },
        },
      } as unknown as Parameters<typeof apiClient.GET>[1]
    );

    if (response?.status === 200 && data) {
      const respData = data as {
        data?: EventoAsistenciaSocialItem[];
        total?: number;
        pagina?: number;
        limite?: number;
        totalPaginas?: number;
      };
      if (Array.isArray(respData.data)) {
        return {
          data: respData.data.map(normalizarEventoSocial),
          total: respData.total ?? respData.data.length,
          pagina: respData.pagina ?? filtros.pagina,
          limite: respData.limite ?? filtros.limite,
          totalPaginas: respData.totalPaginas ?? Math.ceil((respData.total ?? 1) / filtros.limite),
        };
      }
    }

    if (response?.status === 403) {
      throw new AsistenciaSocialServiceError(
        'No cuenta con permisos para ver los eventos de asistencia social (asistencia_social:leer)',
        { statusCode: 403 }
      );
    }

    return filtrarEventosMock(filtros);
  } catch (err: unknown) {
    if (err instanceof AsistenciaSocialServiceError) {
      throw err;
    }
    return filtrarEventosMock(filtros);
  }
}

/**
 * Asigna un asistente social disponible a un evento de asistencia social en estado PENDIENTE (H31).
 */
export async function asignarAsistenteSocial(
  eventoId: string,
  asistenteSocialId: string,
  userId?: string
): Promise<EventoAsistenciaSocialItem> {
  const body = { asistenteSocialId: asistenteSocialId.trim() };

  try {
    const { data, error, response } = await apiClient.PATCH(
      '/api/eventos-atp/asistencia-social/{id}' as unknown as Parameters<typeof apiClient.PATCH>[0],
      {
        params: {
          path: { id: eventoId },
          header: {
            ...(userId ? { 'x-user-id': userId } : {}),
          },
        },
        headers: {
          ...(userId ? { 'x-user-id': userId } : {}),
        },
        body: body as unknown as Parameters<typeof apiClient.PATCH>[1]['body'],
      } as unknown as Parameters<typeof apiClient.PATCH>[1]
    );

    if (response?.status === 200 && data) {
      const rawData =
        (data as unknown as { data?: EventoAsistenciaSocialItem }).data ||
        (data as unknown as EventoAsistenciaSocialItem);
      const respData = normalizarEventoSocial(rawData);
      eventosSocialesMemoria = eventosSocialesMemoria.map((item) =>
        item.id === respData.id ? respData : item
      );
      return respData;
    }

    const statusCode = response?.status || 500;
    const errorBody = (error || {}) as {
      message?: string;
      errors?: Array<{ campo: string; mensaje: string }>;
    };

    if (statusCode === 403) {
      throw new AsistenciaSocialServiceError(
        errorBody.message ||
          'No cuenta con el permiso requerido (asistencia_social:crear) para asignar asistentes sociales.',
        { statusCode: 403 }
      );
    }

    if (statusCode === 404) {
      throw new AsistenciaSocialServiceError(
        errorBody.message || 'Evento de asistencia social o asistente social no encontrado.',
        { statusCode: 404 }
      );
    }

    if (statusCode === 409) {
      throw new AsistenciaSocialServiceError(
        errorBody.message ||
          'El asistente social seleccionado ya no se encuentra disponible o el evento ya fue asignado.',
        { statusCode: 409 }
      );
    }

    if (statusCode === 400 && Array.isArray(errorBody.errors)) {
      const fieldErrors: Record<string, string> = {};
      errorBody.errors.forEach((err: { campo: string; mensaje: string }) => {
        if (err.campo) fieldErrors[err.campo] = err.mensaje;
      });
      throw new AsistenciaSocialServiceError(
        errorBody.message || 'Error de validación al asignar el asistente social.',
        {
          statusCode: 400,
          errors: errorBody.errors,
          fieldErrors,
        }
      );
    }

    const apiErr = formatApiError(errorBody);
    throw new AsistenciaSocialServiceError(
      apiErr.message || `Error HTTP ${statusCode}: No fue posible asignar el asistente social.`,
      { statusCode }
    );
  } catch (err: unknown) {
    if (err instanceof AsistenciaSocialServiceError) {
      throw err;
    }

    const isNetworkError =
      err instanceof TypeError &&
      (err.message.includes('fetch') ||
        err.message.includes('Failed to fetch') ||
        err.message.includes('NetworkError'));

    if (isNetworkError) {
      const existente = eventosSocialesMemoria.find((item) => item.id === eventoId);
      const actualizado: EventoAsistenciaSocialItem = existente
        ? {
            ...existente,
            estado: 'ASIGNADO',
            asistenteSocialId: body.asistenteSocialId,
            asistenteSocialNombre: existente.asistenteSocialNombre || 'Asistente Social Asignado',
            actualizadoEn: new Date().toISOString(),
          }
        : {
            id: eventoId,
            codigo: 'AS-2026-0000',
            descripcion: '',
            tipoAfectacion: 'OTRO_EXCEPCIONAL',
            personasAfectadas: 0,
            familiasAfectadas: 0,
            direccionTexto: '',
            latitud: -39.814,
            longitud: -73.245,
            prioridad: 'MEDIA',
            estado: 'ASIGNADO',
            contactoNombre: null,
            contactoTelefono: null,
            contactoRut: null,
            delegacionId: null,
            delegacionNombre: null,
            incidenteId: null,
            asistenteSocialId: body.asistenteSocialId,
            asistenteSocialNombre: 'Asistente Social Asignado',
            creadoPor: {
              id: userId || '00000000-0000-4000-8000-000000000003',
              nombre: 'Encargado de Operaciones',
            },
            creadoEn: new Date().toISOString(),
            actualizadoEn: new Date().toISOString(),
          };

      eventosSocialesMemoria = eventosSocialesMemoria.map((item) =>
        item.id === eventoId ? actualizado : item
      );
      return actualizado;
    }

    throw new AsistenciaSocialServiceError(
      'Error inesperado al conectar con el servicio de asistencia social.'
    );
  }
}
