import apiClient from '@/lib/api/client';
import { formatApiError } from '@/lib/utils/errorUtils';
import { normalizarDetallesEvaluacionSocial } from '@/lib/utils/asistenciaSocialIncidenteUtils';
import type { components } from '@/types/api-generated';
import type {
  CrearEventoAsistenciaSocialDTO,
  DerivarAsistenciaSocialDTO,
  DerivarAsistenciaSocialResponse,
  EventoAsistenciaSocialItem,
  ListarEventosAsistenciaSocialResponse,
  FiltrosEventosAsistenciaSocialState,
  CampoOrdenAsistenciaSocial,
  PrioridadEventoSocial,
  NivelCompromisoViviendaSocial,
  NivelDanoViviendaFibe,
  RegistrarFichaFibeDTO,
  EstadoEventoSocial,
} from '@/types/asistenciaSocial';
import type { DatosFichaFibe } from '@/types/fibe';

export const ENDPOINT_DERIVAR_INCIDENTE_SOCIAL = '/api/incidentes/{id}/asistencia-social' as const;

export interface ContextoIncidenteDerivacion {
  codigo?: string;
  tipoAfectacion?: string;
  descripcion?: string | null;
  direccion?: string | null;
  latitud?: number | null;
  longitud?: number | null;
  personasAfectadas?: number | null;
  prioridad?: PrioridadEventoSocial | string | null;
  cuadranteId?: string | null;
  cuadranteNombre?: string | null;
  contactoNombre?: string | null;
  contactoTelefono?: string | null;
  contactoRut?: string | null;
  asistenteSocialNombre?: string | null;
}

type EventoApiResponse = components['schemas']['EventoAsistenciaSocialResponse'];

function normalizarEventoSocial(
  item: (EventoApiResponse | EventoAsistenciaSocialItem) & {
    detalles_evaluacion?: unknown;
    datos_fibe?: unknown;
    datosFibe?: unknown;
    tipo_afectacion?: string;
    personas_afectadas?: number;
    familias_afectadas?: number;
    fecha_cierre?: string | null;
    observaciones_cierre?: string | null;
    direccion_texto?: string;
    contacto_nombre?: string | null;
    contacto_telefono?: string | null;
    contacto_rut?: string | null;
    cuadrante_id?: string | null;
    cuadrante_nombre?: string | null;
    incidente_id?: string | null;
    asistente_social_id?: string | null;
    asistente_social_nombre?: string | null;
    folioFibe?: string | null;
    nivelDanoVivienda?: NivelDanoViviendaFibe | NivelCompromisoViviendaSocial | null;
    observacionesFibe?: string | null;
    fibeRegistradaEn?: string | null;
    fibeRegistradaPorId?: string | null;
    folio_fibe?: string | null;
    nivel_dano_vivienda?: NivelDanoViviendaFibe | NivelCompromisoViviendaSocial | null;
    observaciones_fibe?: string | null;
    fibe_registrada_en?: string | null;
    fibe_registrada_por_id?: string | null;
    creado_en?: string;
    actualizado_en?: string;
  }
): EventoAsistenciaSocialItem {
  const detalles = normalizarDetallesEvaluacionSocial(
    item.detallesEvaluacion ?? item.detalles_evaluacion
  );
  return {
    ...item,
    tipoAfectacion: item.tipoAfectacion ?? item.tipo_afectacion ?? 'OTRO_EXCEPCIONAL',
    personasAfectadas: item.personasAfectadas ?? item.personas_afectadas ?? 0,
    familiasAfectadas: item.familiasAfectadas ?? item.familias_afectadas ?? 0,
    direccionTexto: item.direccionTexto ?? item.direccion_texto ?? '',
    fechaCierre:
      item.fechaCierre !== undefined ? item.fechaCierre : (item.fecha_cierre ?? null),
    observacionesCierre:
      item.observacionesCierre !== undefined
        ? item.observacionesCierre
        : (item.observaciones_cierre ?? null),
    contactoNombre: item.contactoNombre !== undefined ? item.contactoNombre : (item.contacto_nombre ?? null),
    contactoTelefono:
      item.contactoTelefono !== undefined ? item.contactoTelefono : (item.contacto_telefono ?? null),
    contactoRut: item.contactoRut !== undefined ? item.contactoRut : (item.contacto_rut ?? null),
    cuadranteId: item.cuadranteId !== undefined ? item.cuadranteId : (item.cuadrante_id ?? null),
    cuadranteNombre:
      item.cuadranteNombre !== undefined ? item.cuadranteNombre : (item.cuadrante_nombre ?? null),
    incidenteId: item.incidenteId !== undefined ? item.incidenteId : (item.incidente_id ?? null),
    eventoAtpId: item.eventoAtpId ?? null,
    asistenteSocialId:
      item.asistenteSocialId !== undefined ? item.asistenteSocialId : (item.asistente_social_id ?? null),
    asistenteSocialNombre:
      item.asistenteSocialNombre !== undefined
        ? item.asistenteSocialNombre
        : (item.asistente_social_nombre ?? null),
    folioFibe: item.folioFibe !== undefined ? item.folioFibe : (item.folio_fibe ?? null),
    nivelDanoVivienda:
      item.nivelDanoVivienda !== undefined
        ? item.nivelDanoVivienda
        : (item.nivel_dano_vivienda ?? null),
    observacionesFibe:
      item.observacionesFibe !== undefined
        ? item.observacionesFibe
        : (item.observaciones_fibe ?? null),
    fibeRegistradaEn:
      item.fibeRegistradaEn !== undefined
        ? item.fibeRegistradaEn
        : (item.fibe_registrada_en ?? null),
    fibeRegistradaPorId:
      item.fibeRegistradaPorId !== undefined
        ? item.fibeRegistradaPorId
        : (item.fibe_registrada_por_id ?? null),
    creadoEn: item.creadoEn ?? item.creado_en ?? new Date().toISOString(),
    actualizadoEn: item.actualizadoEn ?? item.actualizado_en ?? new Date().toISOString(),
    detallesEvaluacion: detalles,
    datosFibe:
      item.datosFibe !== undefined
        ? (item.datosFibe as DatosFichaFibe | null)
        : ((item.datos_fibe as DatosFichaFibe | null | undefined) ?? null),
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
    contactoRut: '12345678-5',
    cuadranteId: '30000000-0000-4000-8000-000000000001',
    cuadranteNombre: 'Cuadrante Costa',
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
    cuadranteId: '30000000-0000-4000-8000-000000000002',
    cuadranteNombre: 'Cuadrante Sur',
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

  if (filtros.cuadranteId) {
    filtrados = filtrados.filter((e) => e.cuadranteId === filtros.cuadranteId);
  }

  if (filtros.prioridad) {
    filtrados = filtrados.filter((e) => e.prioridad === filtros.prioridad);
  }

  if (filtros.incidenteId) {
    filtrados = filtrados.filter((e) => e.incidenteId === filtros.incidenteId);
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
    cuadranteId: payload.cuadranteId || null,
    incidenteId: payload.incidenteId ? payload.incidenteId.trim() : null,
    asistenteSocialId: payload.asistenteSocialId ? payload.asistenteSocialId.trim() : null,
    detallesEvaluacion: payload.detallesEvaluacion ?? null,
    eventoAtpId: payload.eventoAtpId || null,
  };

  try {
    const { data, error, response } = await apiClient.POST(
      '/api/eventos-atp/asistencia-social',
      {
        body,
      }
    );

    if (response?.status === 201 && data) {
      const respData = normalizarEventoSocial(data.data);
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
        cuadranteId: body.cuadranteId,
        cuadranteNombre: body.cuadranteId ? 'Cuadrante' : null,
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
 * Cierra formalmente un caso de asistencia social en evaluación FIBE (HU-72).
 */
export async function finalizarCasoSocial(
  id: string,
  observacionesCierre?: string | null
): Promise<EventoAsistenciaSocialItem> {
  const body = {
    estado: 'FINALIZADO' as const,
    observacionesCierre: observacionesCierre?.trim() ? observacionesCierre.trim() : null,
  };

  try {
    const { data, error, response } = await apiClient.PATCH(
      '/api/eventos-atp/asistencia-social/{id}',
      {
        params: { path: { id } },
        body,
      }
    );

    if (response?.status === 200 && data?.data) {
      const respData = normalizarEventoSocial(data.data);
      eventosSocialesMemoria = eventosSocialesMemoria.map((evento) =>
        evento.id === respData.id ? respData : evento
      );
      return respData;
    }

    const statusCode = response?.status || 500;
    const errorBody = (error || {}) as {
      message?: string;
      codigo?: string;
      errors?: Array<{ campo: string; mensaje: string }>;
    };

    if (statusCode === 403) {
      throw new AsistenciaSocialServiceError(
        errorBody.message ||
          'No cuenta con los permisos requeridos para finalizar este caso de asistencia social.',
        { statusCode: 403 }
      );
    }

    if (statusCode === 404) {
      throw new AsistenciaSocialServiceError(
        errorBody.message || 'El caso de asistencia social no existe o fue archivado.',
        { statusCode: 404 }
      );
    }

    if (statusCode === 409) {
      throw new AsistenciaSocialServiceError(
        errorBody.message ||
          'El caso no se encuentra en evaluación FIBE y no puede finalizarse.',
        { statusCode: 409, apiDetails: { codigo: errorBody.codigo } }
      );
    }

    if (statusCode === 400 && Array.isArray(errorBody.errors)) {
      const fieldErrors: Record<string, string> = {};
      errorBody.errors.forEach((err) => {
        if (err.campo) fieldErrors[err.campo] = err.mensaje;
      });
      throw new AsistenciaSocialServiceError(
        errorBody.message || 'Datos inválidos para finalizar el caso social.',
        { statusCode: 400, errors: errorBody.errors, fieldErrors }
      );
    }

    const apiErr = formatApiError(errorBody);
    throw new AsistenciaSocialServiceError(
      apiErr.message || `Error HTTP ${statusCode}: No fue posible finalizar el caso social`,
      { statusCode }
    );
  } catch (err: unknown) {
    if (err instanceof AsistenciaSocialServiceError) {
      throw err;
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
  void userId;
  const queryParams: {
    pagina: number;
    limite: number;
    estado?: EstadoEventoSocial;
    cuadranteId?: string;
    prioridad?: PrioridadEventoSocial;
    busqueda?: string;
    incidenteId?: string;
    eventoAtpId?: string;
    ordenarPor?: CampoOrdenAsistenciaSocial;
    orden?: 'asc' | 'desc';
  } = {
    pagina: filtros.pagina || 1,
    limite: filtros.limite || 10,
  };

  if (filtros.estado) queryParams.estado = filtros.estado;
  if (filtros.cuadranteId) queryParams.cuadranteId = filtros.cuadranteId;
  if (filtros.prioridad) queryParams.prioridad = filtros.prioridad;
  if (filtros.busqueda) queryParams.busqueda = filtros.busqueda;
  if (filtros.incidenteId) queryParams.incidenteId = filtros.incidenteId;
  if (filtros.eventoAtpId) queryParams.eventoAtpId = filtros.eventoAtpId;
  if (filtros.ordenarPor) queryParams.ordenarPor = filtros.ordenarPor;
  if (filtros.orden) queryParams.orden = filtros.orden;

  try {
    const { data, response } = await apiClient.GET(
      '/api/eventos-atp/asistencia-social',
      {
        params: {
          query: queryParams,
        },
      }
    );

    if (response?.status === 200 && data && Array.isArray(data.data)) {
      return {
        data: data.data.map((item) => normalizarEventoSocial(item)),
        total: data.total ?? data.data.length,
        pagina: data.pagina ?? filtros.pagina,
        limite: data.limite ?? filtros.limite,
        totalPaginas: data.totalPaginas ?? Math.ceil((data.total ?? 1) / filtros.limite),
      };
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
  void userId;
  const body = { asistenteSocialId: asistenteSocialId.trim() };

  try {
    const { data, error, response } = await apiClient.PATCH(
      '/api/eventos-atp/asistencia-social/{id}',
      {
        params: {
          path: { id: eventoId },
        },
        body,
      }
    );

    if (response?.status === 200 && data) {
      const respData = normalizarEventoSocial(data.data);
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
      throw new AsistenciaSocialServiceError(
        'No fue posible conectar con el servidor para confirmar la asignación. Verifique su conexión e intente nuevamente.',
        { statusCode: 0 }
      );
    }

    throw new AsistenciaSocialServiceError(
      'Error inesperado al conectar con el servicio de asistencia social.'
    );
  }
}

/**
 * Deriva un incidente en estado RESUELTO hacia Asistencia Social (DGRD — Ficha FIBE)
 * creando o actualizando el registro en evento_asistencia_social en estado ASIGNADO (HU-25).
 */
export async function derivarIncidenteAAsistenciaSocial(
  payload: DerivarAsistenciaSocialDTO,
  userId?: string,
  contextoIncidente?: ContextoIncidenteDerivacion
): Promise<DerivarAsistenciaSocialResponse> {
  const incidenteId = payload.incidenteId.trim();
  const body = {
    asistenteSocialId: payload.asistenteSocialId.trim(),
    ...(payload.observaciones?.trim() ? { observaciones: payload.observaciones.trim() } : {}),
  };

  try {
    void userId;
    const { data, error, response } = await apiClient.POST(
      '/api/incidentes/{id}/asistencia-social',
      {
        params: {
          path: { id: incidenteId },
        },
        body,
      }
    );

    if ((response?.status === 201 || response?.status === 200) && data) {
      const envelope = data as {
        message?: string;
        accion?: 'CREADO' | 'ACTUALIZADO';
        data?: EventoAsistenciaSocialItem & {
          evento?: EventoAsistenciaSocialItem;
          accion?: 'CREADO' | 'ACTUALIZADO';
          hitoRegistrado?: DerivarAsistenciaSocialResponse['hitoRegistrado'];
        };
        hito?: DerivarAsistenciaSocialResponse['hitoRegistrado'];
        evento?: EventoAsistenciaSocialItem;
        hitoRegistrado?: DerivarAsistenciaSocialResponse['hitoRegistrado'];
      };

      const inner = envelope.data;
      const rawEvento =
        (inner && 'evento' in inner && inner.evento ? inner.evento : inner) ??
        envelope.evento ??
        (envelope as unknown as EventoAsistenciaSocialItem);

      const eventoNormalizado = normalizarEventoSocial(rawEvento);
      const statusNum = (response as { status?: number } | undefined)?.status;
      const accion: 'CREADO' | 'ACTUALIZADO' =
        envelope.accion ??
        inner?.accion ??
        (statusNum === 200 ? 'ACTUALIZADO' : 'CREADO');

      const hitoRegistrado =
        envelope.hito ??
        inner?.hitoRegistrado ??
        envelope.hitoRegistrado ??
        null;

      const existeEnMemoria = eventosSocialesMemoria.some((e) => e.id === eventoNormalizado.id);
      eventosSocialesMemoria = existeEnMemoria
        ? eventosSocialesMemoria.map((e) => (e.id === eventoNormalizado.id ? eventoNormalizado : e))
        : [eventoNormalizado, ...eventosSocialesMemoria];

      return {
        evento: eventoNormalizado,
        accion,
        hitoRegistrado,
      };
    }

    const statusCode = response?.status || 500;
    const errorBody = (error || {}) as {
      message?: string;
      errors?: Array<{ campo: string; mensaje: string }>;
    };

    if (statusCode === 403) {
      throw new AsistenciaSocialServiceError(
        errorBody.message ||
          'No cuenta con el permiso requerido (asistencia_social:crear) para derivar incidentes a Asistencia Social.',
        { statusCode: 403 }
      );
    }

    if (statusCode === 404) {
      throw new AsistenciaSocialServiceError(
        errorBody.message || 'Incidente o asistente social no encontrado.',
        { statusCode: 404 }
      );
    }

    if (statusCode === 409) {
      throw new AsistenciaSocialServiceError(
        errorBody.message ||
          'El asistente social seleccionado ya no se encuentra disponible o el incidente ya posee una derivación activa.',
        { statusCode: 409 }
      );
    }

    if (statusCode === 422) {
      throw new AsistenciaSocialServiceError(
        errorBody.message ||
          'El incidente debe encontrarse en estado Resuelto y registrar personas afectadas o marca FIBE para derivar.',
        { statusCode: 422 }
      );
    }

    if (statusCode === 400 && Array.isArray(errorBody.errors)) {
      const fieldErrors: Record<string, string> = {};
      errorBody.errors.forEach((err: { campo: string; mensaje: string }) => {
        if (err.campo) fieldErrors[err.campo] = err.mensaje;
      });
      throw new AsistenciaSocialServiceError(
        errorBody.message || 'Error de validación al derivar el incidente a Asistencia Social.',
        {
          statusCode: 400,
          errors: errorBody.errors,
          fieldErrors,
        }
      );
    }

    const apiErr = formatApiError(errorBody);
    throw new AsistenciaSocialServiceError(
      apiErr.message ||
        `Error HTTP ${statusCode}: No fue posible derivar el incidente a Asistencia Social.`,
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
      const existente = eventosSocialesMemoria.find(
        (item) => item.incidenteId === incidenteId && item.estado !== 'DESCARTADO'
      );
      const ahora = new Date().toISOString();
      const nombreAsistente =
        contextoIncidente?.asistenteSocialNombre || 'Asistente Social Asignado';

      if (existente) {
        const actualizado: EventoAsistenciaSocialItem = {
          ...existente,
          estado: 'ASIGNADO',
          asistenteSocialId: body.asistenteSocialId,
          asistenteSocialNombre: nombreAsistente,
          contactoNombre:
            existente.contactoNombre ?? contextoIncidente?.contactoNombre ?? null,
          contactoTelefono:
            existente.contactoTelefono ?? contextoIncidente?.contactoTelefono ?? null,
          contactoRut: existente.contactoRut ?? contextoIncidente?.contactoRut ?? null,
          direccionTexto:
            existente.direccionTexto || contextoIncidente?.direccion || 'Dirección del incidente',
          actualizadoEn: ahora,
        };
        eventosSocialesMemoria = eventosSocialesMemoria.map((item) =>
          item.id === existente.id ? actualizado : item
        );
        return {
          evento: actualizado,
          accion: 'ACTUALIZADO',
          hitoRegistrado: {
            hito: 'DERIVACION_ASISTENCIA_SOCIAL',
            descripcion: `Incidente derivado a Asistencia Social (${actualizado.codigo}). Profesional asignado: ${nombreAsistente}.`,
            creadoEn: ahora,
          },
        };
      }

      const correlativoNum = eventosSocialesMemoria.length + 1;
      const prioridadRaw = (contextoIncidente?.prioridad || 'MEDIA').toUpperCase();
      const prioridadNorm: PrioridadEventoSocial =
        prioridadRaw === 'BAJA' ||
        prioridadRaw === 'MEDIA' ||
        prioridadRaw === 'ALTA' ||
        prioridadRaw === 'CRITICA'
          ? prioridadRaw
          : 'MEDIA';

      const nuevoMock: EventoAsistenciaSocialItem = {
        id: `mock-deriv-${Date.now()}`,
        codigo: `AS-2026-${String(correlativoNum).padStart(4, '0')}`,
        descripcion:
          payload.observaciones?.trim() ||
          contextoIncidente?.descripcion?.trim() ||
          `Derivación post-incidente ${contextoIncidente?.codigo || incidenteId} para levantamiento de Ficha FIBE (DGRD).`,
        tipoAfectacion: contextoIncidente?.tipoAfectacion || 'OTRO_EXCEPCIONAL',
        personasAfectadas: contextoIncidente?.personasAfectadas ?? 1,
        familiasAfectadas: 1,
        direccionTexto: contextoIncidente?.direccion?.trim() || 'Dirección del incidente',
        latitud: contextoIncidente?.latitud ?? -39.8142,
        longitud: contextoIncidente?.longitud ?? -73.2459,
        prioridad: prioridadNorm,
        estado: 'ASIGNADO',
        contactoNombre: contextoIncidente?.contactoNombre ?? null,
        contactoTelefono: contextoIncidente?.contactoTelefono ?? null,
        contactoRut: contextoIncidente?.contactoRut ?? null,
        cuadranteId: contextoIncidente?.cuadranteId ?? null,
        cuadranteNombre: contextoIncidente?.cuadranteNombre ?? null,
        incidenteId,
        eventoAtpId: null,
        asistenteSocialId: body.asistenteSocialId,
        asistenteSocialNombre: nombreAsistente,
        detallesEvaluacion: null,
        creadoPor: {
          id: userId || '00000000-0000-4000-8000-000000000003',
          nombre: 'Encargado de Operaciones',
        },
        creadoEn: ahora,
        actualizadoEn: ahora,
      };

      eventosSocialesMemoria = [nuevoMock, ...eventosSocialesMemoria];
      return {
        evento: nuevoMock,
        accion: 'CREADO',
        hitoRegistrado: {
          hito: 'DERIVACION_ASISTENCIA_SOCIAL',
          descripcion: `Incidente derivado a Asistencia Social (${nuevoMock.codigo}). Profesional asignado: ${nombreAsistente}.`,
          creadoEn: ahora,
        },
      };
    }

    throw new AsistenciaSocialServiceError(
      'Error inesperado al conectar con el servicio de asistencia social.'
    );
  }
}

/**
 * Registra o actualiza los datos oficiales de la Ficha Básica de Emergencia (FIBE)
 * para un caso de asistencia social en estado ASIGNADO o EN_EVALUACION_FIBE (HU-71).
 */
export async function registrarFichaFibe(
  eventoId: string,
  payload: RegistrarFichaFibeDTO,
  userId?: string
): Promise<EventoAsistenciaSocialItem> {
  void userId;
  const folioNormalizado = payload.folioFibe.trim().toUpperCase();
  const body: {
    folioFibe: string;
    personasAfectadas?: number;
    nivelDanoVivienda?: NivelDanoViviendaFibe;
    observacionesSociales?: string | null;
    integrantes?: RegistrarFichaFibeDTO['integrantes'];
    familias?: RegistrarFichaFibeDTO['familias'];
    datosFibe?: unknown;
  } = {
    folioFibe: folioNormalizado,
  };

  if (payload.personasAfectadas !== undefined && payload.personasAfectadas !== null) {
    body.personasAfectadas = Number(payload.personasAfectadas);
  }

  if (payload.nivelDanoVivienda !== undefined) {
    body.nivelDanoVivienda = payload.nivelDanoVivienda;
  }

  if (payload.familias !== undefined) {
    body.familias = payload.familias;
  } else if (payload.integrantes !== undefined) {
    body.integrantes = payload.integrantes;
  }

  if (payload.observacionesSociales !== undefined) {
    const obsTrim = payload.observacionesSociales?.trim() ?? '';
    body.observacionesSociales = obsTrim.length > 0 ? obsTrim : null;
  }

  if (payload.datosFibe !== undefined) {
    body.datosFibe = payload.datosFibe;
  }

  try {
    const { data, error, response } = await apiClient.PATCH(
      '/api/eventos-atp/asistencia-social/{id}/fibe',
      {
        params: {
          path: { id: eventoId },
        },
        body: body as never,
      }
    );

    if (response?.status === 200 && data) {
      const respData = normalizarEventoSocial(data.data);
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
          'No cuenta con el permiso requerido (asistencia_social:fibe:gestionar) para registrar la Ficha FIBE.',
        { statusCode: 403 }
      );
    }

    if (statusCode === 404) {
      throw new AsistenciaSocialServiceError(
        errorBody.message || 'El evento de asistencia social no existe o fue eliminado.',
        { statusCode: 404 }
      );
    }

    if (statusCode === 409) {
      const msg =
        errorBody.message ||
        'Conflicto al registrar la Ficha FIBE: el folio ya existe o el caso no está en estado válido.';
      const esFolioDuplicado = msg.toLowerCase().includes('folio');
      throw new AsistenciaSocialServiceError(msg, {
        statusCode: 409,
        ...(esFolioDuplicado ? { fieldErrors: { folioFibe: msg } } : {}),
      });
    }

    if (statusCode === 400 && Array.isArray(errorBody.errors)) {
      const fieldErrors: Record<string, string> = {};
      errorBody.errors.forEach((err: { campo: string; mensaje: string }) => {
        if (err.campo) fieldErrors[err.campo] = err.mensaje;
      });
      throw new AsistenciaSocialServiceError(
        errorBody.message || 'Error de validación en los datos de la Ficha FIBE.',
        {
          statusCode: 400,
          errors: errorBody.errors,
          fieldErrors,
        }
      );
    }

    const apiErr = formatApiError(errorBody);
    throw new AsistenciaSocialServiceError(
      apiErr.message || `Error HTTP ${statusCode}: No fue posible registrar la Ficha FIBE.`,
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
      throw new AsistenciaSocialServiceError(
        'No fue posible conectar con el servidor para registrar la Ficha FIBE. Verifique su conexión e intente nuevamente.',
        { statusCode: 0 }
      );
    }

    throw new AsistenciaSocialServiceError(
      'Error inesperado al conectar con el servicio de asistencia social.'
    );
  }
}

function extraerNombreArchivoPdf(
  contentDisposition: string | null,
  fallback: string
): string {
  if (!contentDisposition) return fallback;
  const match = /filename="?([^";]+)"?/i.exec(contentDisposition);
  return match?.[1]?.trim() || fallback;
}

function resolverUrlDescargaFibePdf(eventoId: string): string {
  const path = `/api/eventos-atp/asistencia-social/${encodeURIComponent(eventoId)}/fibe/pdf`;
  if (typeof window !== 'undefined' && process.env.NODE_ENV !== 'test') {
    return path;
  }
  const baseUrl = (
    process.env.INTERNAL_API_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    'http://localhost:4001'
  ).replace(/\/+$/, '');
  return `${baseUrl}${path}`;
}

/**
 * Descarga en formato PDF oficial la Ficha Básica de Emergencia (FIBE)
 * de un caso de asistencia social que ya tenga folio registrado.
 */
export async function descargarFichaFibePdf(
  eventoId: string,
  folioFallback?: string | null
): Promise<{ nombreArchivo: string }> {
  const fallbackNombre = folioFallback
    ? `ficha-fibe-${folioFallback.trim().toLowerCase()}.pdf`
    : `ficha-fibe-${eventoId}.pdf`;

  let response: Response;
  try {
    response = await fetch(resolverUrlDescargaFibePdf(eventoId), {
      method: 'GET',
      credentials: 'include',
      headers: { 'X-Auth-Client': 'web' },
    });
  } catch {
    throw new AsistenciaSocialServiceError(
      'No fue posible conectar con el servidor para descargar el PDF de la Ficha FIBE.',
      { statusCode: 0 }
    );
  }

  if (!response.ok) {
    if (response.status === 401) {
      import('@/lib/api/client')
        .then(({ handleUnauthorizedSession }) => handleUnauthorizedSession())
        .catch(() => {});
    }
    let mensaje = `Error HTTP ${response.status}: No fue posible descargar el PDF de la Ficha FIBE.`;
    try {
      const errJson = (await response.json()) as { message?: string };
      if (errJson?.message) {
        mensaje = errJson.message;
      }
    } catch {
      // Ignorar si no es JSON
    }
    throw new AsistenciaSocialServiceError(mensaje, { statusCode: response.status });
  }

  const blob = await response.blob();
  const nombreArchivo = extraerNombreArchivoPdf(
    response.headers.get('content-disposition'),
    fallbackNombre
  );

  if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = nombreArchivo;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  return { nombreArchivo };
}
