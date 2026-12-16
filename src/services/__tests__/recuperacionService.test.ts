import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  crearEventoRecuperacion,
  listarOperativosRecuperacion,
  obtenerDetalleOperativoRecuperacion,
  editarOperativoRecuperacion,
  cerrarOperativoRecuperacion,
  obtenerEventoRecuperacion,
  asignarRecursosRecuperacion,
  listarEventosRecuperacion,
  RecuperacionServiceError,
} from '../recuperacionService';
import apiClient from '@/lib/api/client';
import { DEFAULT_ENCARGADO_ID } from '@/services/incidentesService';
import type {
  CrearEventoRecuperacionInput,
  EventoRecuperacionResponse,
  DetalleEventoRecuperacionResponse,
  AsignarRecursosRecuperacionInput,
} from '@/types/recuperacion';

vi.mock('@/lib/api/client', () => ({
  default: {
    POST: vi.fn(),
    GET: vi.fn(),
    PATCH: vi.fn(),
  },
}));

describe('recuperacionService (HU-29)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const mockInput: CrearEventoRecuperacionInput = {
    nombre: 'Entrega de planchas de zinc y frazadas',
    descripcion: 'Familias afectadas por anegamiento',
    sector: 'Collico',
    direccionTexto: 'Pasaje Los Cipreses 450',
    prioridad: 'ALTA',
    contactoNombre: 'Sra. María González (JJVV)',
    contactoTelefono: '+56987654321',
    latitud: -39.8142,
    longitud: -73.2459,
    delegacionId: '30000000-0000-4000-8000-000000000001',
    patrullaId: 'f1000000-0000-4000-8000-000000000002',
    familiasAfectadas: 3,
    recursos: [
      {
        recursoId: 'e1000000-0000-4000-8000-000000000004',
        cantidad: 10,
      },
    ],
  };

  const mockResponseData: EventoRecuperacionResponse = {
    id: '7a35b120-1a2b-4c3d-8e4f-0123456789ab',
    codigo: 'REC-2026-0001',
    nombre: 'Entrega de planchas de zinc y frazadas',
    descripcion: 'Familias afectadas por anegamiento',
    sector: 'Collico',
    direccionTexto: 'Pasaje Los Cipreses 450',
    prioridad: 'ALTA',
    contactoNombre: 'Sra. María González (JJVV)',
    contactoTelefono: '+56987654321',
    latitud: -39.8142,
    longitud: -73.2459,
    estado: 'PLANIFICADA',
    familiasAfectadas: 3,
    delegacion: {
      id: '30000000-0000-4000-8000-000000000001',
      codigo: 'DEL-SUR',
      nombre: 'Delegación Municipal Sur',
    },
    mision: {
      id: '6b45c230-2b3c-4d5e-9f0a-1234567890bc',
      codigo: 'MIS-2026-0001',
      titulo: 'Entrega de planchas de zinc y frazadas',
      estado: 'DESPACHADA',
      tipoMision: 'RECUPERACION',
    },
    patrulla: {
      id: 'f1000000-0000-4000-8000-000000000002',
      nombre: 'Patrulla Rápida Centro-Sur',
      estado: 'EN_RECUPERACION',
    },
    recursos: [
      {
        recursoId: 'e1000000-0000-4000-8000-000000000004',
        nombre: 'Sacos de Arena 25kg',
        cantidadAsignada: 10,
      },
    ],
    creadoPorId: DEFAULT_ENCARGADO_ID,
    creadoEn: '2026-10-04T22:30:00.000Z',
    actualizadoEn: '2026-10-04T22:30:00.000Z',
  };

  it('debe registrar un evento de recuperación exitosamente en 201 Created', async () => {
    vi.mocked(apiClient.POST).mockResolvedValueOnce({
      data: {
        message: 'Evento de recuperación registrado y patrulla despachada exitosamente.',
        data: mockResponseData,
      } as unknown as never,
      error: undefined,
      response: { ok: true, status: 201 } as Response,
    });

    const resultado = await crearEventoRecuperacion(mockInput, DEFAULT_ENCARGADO_ID);

    expect(apiClient.POST).toHaveBeenCalledWith('/api/eventos-atp/recuperacion', {
      headers: { 'x-user-id': DEFAULT_ENCARGADO_ID },
      body: mockInput,
    });
    expect(resultado).toEqual(mockResponseData);
    expect(resultado.codigo).toBe('REC-2026-0001');
    expect(resultado.patrulla.estado).toBe('EN_RECUPERACION');
  });

  it('debe arrojar RecuperacionServiceError con tipoConflicto PATRULLA_OCUPADA en 409 Conflict', async () => {
    vi.mocked(apiClient.POST).mockResolvedValueOnce({
      data: undefined,
      error: {
        message: 'La patrulla "Patrulla Rápida Costa-1" no está disponible para asignación (estado actual: EN_VERIFICACION).',
      } as unknown as never,
      response: { ok: false, status: 409 } as Response,
    });

    try {
      await crearEventoRecuperacion(mockInput, DEFAULT_ENCARGADO_ID);
      expect.fail('Debería haber lanzado RecuperacionServiceError');
    } catch (err: unknown) {
      expect(err).toBeInstanceOf(RecuperacionServiceError);
      if (err instanceof RecuperacionServiceError) {
        expect(err.statusCode).toBe(409);
        expect(err.tipoConflicto).toBe('PATRULLA_OCUPADA');
        expect(err.message).toContain('no está disponible para asignación');
      }
    }
  });

  it('debe arrojar RecuperacionServiceError con tipoConflicto STOCK_INSUFICIENTE en 409 Conflict', async () => {
    vi.mocked(apiClient.POST).mockResolvedValueOnce({
      data: undefined,
      error: {
        message: 'Stock insuficiente para el recurso "Sacos de Arena 25kg". Solicitado: 500, Disponible: 200.',
      } as unknown as never,
      response: { ok: false, status: 409 } as Response,
    });

    try {
      await crearEventoRecuperacion(mockInput, DEFAULT_ENCARGADO_ID);
      expect.fail('Debería haber lanzado RecuperacionServiceError');
    } catch (err: unknown) {
      expect(err).toBeInstanceOf(RecuperacionServiceError);
      if (err instanceof RecuperacionServiceError) {
        expect(err.statusCode).toBe(409);
        expect(err.tipoConflicto).toBe('STOCK_INSUFICIENTE');
        expect(err.message).toContain('Stock insuficiente');
      }
    }
  });

  it('debe mapear errores de validación de campos cuando la API retorna 400 Bad Request', async () => {
    vi.mocked(apiClient.POST).mockResolvedValueOnce({
      data: undefined,
      error: {
        message: 'Datos de entrada inválidos',
        errors: [
          { campo: 'nombre', mensaje: 'El título debe tener al menos 3 caracteres' },
          { campo: 'recursos', mensaje: 'Debe ingresar al menos un recurso' },
        ],
      } as unknown as never,
      response: { ok: false, status: 400 } as Response,
    });

    try {
      await crearEventoRecuperacion(mockInput, DEFAULT_ENCARGADO_ID);
      expect.fail('Debería haber lanzado error 400');
    } catch (err: unknown) {
      expect(err).toBeInstanceOf(RecuperacionServiceError);
      if (err instanceof RecuperacionServiceError) {
        expect(err.statusCode).toBe(400);
        expect(err.fieldErrors).toBeDefined();
        expect(err.fieldErrors?.nombre).toBe('El título debe tener al menos 3 caracteres');
        expect(err.fieldErrors?.recursos).toBe('Debe ingresar al menos un recurso');
      }
    }
  });

  it('debe arrojar error específico de permisos en 403 Forbidden', async () => {
    vi.mocked(apiClient.POST).mockResolvedValueOnce({
      data: undefined,
      error: {
        message: 'No posee el permiso requerido: recuperacion:crear',
      } as unknown as never,
      response: { ok: false, status: 403 } as Response,
    });

    await expect(
      crearEventoRecuperacion(mockInput, 'callcenter-uuid')
    ).rejects.toThrow('No posee el permiso requerido: recuperacion:crear');
  });

  it('debe arrojar error en 404 Not Found cuando la patrulla o recurso no existen', async () => {
    vi.mocked(apiClient.POST).mockResolvedValueOnce({
      data: undefined,
      error: {
        message: 'La patrulla verificadora indicada no fue encontrada.',
      } as unknown as never,
      response: { ok: false, status: 404 } as Response,
    });

    await expect(
      crearEventoRecuperacion(mockInput, DEFAULT_ENCARGADO_ID)
    ).rejects.toThrow('La patrulla verificadora indicada no fue encontrada.');
  });

  describe('obtenerEventoRecuperacion (HU-32)', () => {
    const mockDetalle: DetalleEventoRecuperacionResponse = {
      id: '7a35b120-1a2b-4c3d-8e4f-0123456789ab',
      codigo: 'REC-2026-0001',
      nombre: 'Entrega de planchas de zinc y frazadas',
      descripcion: 'Familias afectadas por anegamiento',
      sector: 'Collico',
      direccionTexto: 'Pasaje Los Cipreses 450',
      prioridad: 'ALTA',
      contactoNombre: 'Sra. María González',
      contactoTelefono: '+56987654321',
      latitud: -39.8142,
      longitud: -73.2459,
      estado: 'PLANIFICADA',
      familiasAfectadas: 3,
      delegacion: {
        id: '30000000-0000-4000-8000-000000000001',
        codigo: 'DEL-SUR',
        nombre: 'Delegación Sur',
      },
      misiones: [
        {
          id: '6b45c230-2b3c-4d5e-9f0a-1234567890bc',
          codigo: 'MIS-2026-0001',
          titulo: 'Primera entrega',
          estado: 'DESPACHADA',
          tipoMision: 'RECUPERACION',
          creadoEn: '2026-10-04T22:30:00.000Z',
          patrulla: {
            id: 'f1000000-0000-4000-8000-000000000002',
            nombre: 'Patrulla Rápida Centro-Sur',
            estado: 'EN_RECUPERACION',
          },
          recursos: [
            {
              recursoId: 'e1000000-0000-4000-8000-000000000004',
              nombre: 'Sacos de Arena 25kg',
              cantidadAsignada: 10,
            },
          ],
        },
      ],
      recursosAsignados: [
        {
          recursoId: 'e1000000-0000-4000-8000-000000000004',
          nombre: 'Sacos de Arena 25kg',
          cantidadAsignada: 10,
          misionId: '6b45c230-2b3c-4d5e-9f0a-1234567890bc',
        },
      ],
      recursos: [
        {
          recursoId: 'e1000000-0000-4000-8000-000000000004',
          nombre: 'Sacos de Arena 25kg',
          cantidadAsignada: 10,
          misionId: '6b45c230-2b3c-4d5e-9f0a-1234567890bc',
        },
      ],
      creadoEn: '2026-10-04T22:30:00.000Z',
      actualizadoEn: '2026-10-04T22:30:00.000Z',
    };

    it('debe consultar el detalle del evento exitosamente (200 OK)', async () => {
      vi.mocked(apiClient.GET).mockResolvedValueOnce({
        data: {
          message: 'Detalle recuperado exitosamente',
          data: mockDetalle,
        } as unknown as never,
        error: undefined,
        response: { ok: true, status: 200 } as Response,
      });

      const res = await obtenerEventoRecuperacion(mockDetalle.id, DEFAULT_ENCARGADO_ID);
      expect(apiClient.GET).toHaveBeenCalledWith('/api/eventos-atp/recuperacion/{id}', {
        params: {
          path: { id: mockDetalle.id },
        },
      });
      expect(res.codigo).toBe('REC-2026-0001');
      expect(res.misiones).toHaveLength(1);
    });

    it('debe arrojar 404 Not Found si el evento no existe', async () => {
      vi.mocked(apiClient.GET).mockResolvedValueOnce({
        data: undefined,
        error: { message: 'Evento no encontrado' } as unknown as never,
        response: { ok: false, status: 404 } as Response,
      });

      await expect(
        obtenerEventoRecuperacion('no-existe-id')
      ).rejects.toThrow('El evento de recuperación especificado no fue encontrado.');
    });
  });

  describe('asignarRecursosRecuperacion (HU-32)', () => {
    const payloadAsignacion: AsignarRecursosRecuperacionInput = {
      patrullaId: 'f1000000-0000-4000-8000-000000000002',
      recursos: [
        { recursoId: 'e1000000-0000-4000-8000-000000000004', cantidad: 10 },
      ],
    };

    it('debe despachar la patrulla y asignar recursos exitosamente (201 Created)', async () => {
      vi.mocked(apiClient.POST).mockResolvedValueOnce({
        data: {
          message: 'Misión de recuperación despachada y recursos asignados exitosamente.',
          data: {
            mision: {
              id: 'm-1',
              codigo: 'MIS-2026-0002',
              titulo: 'Atención Recuperación',
              estado: 'DESPACHADA',
              tipoMision: 'RECUPERACION',
            },
            patrulla: {
              id: 'f1000000-0000-4000-8000-000000000002',
              nombre: 'Patrulla Centro',
              estado: 'EN_RECUPERACION',
            },
            recursos: [
              {
                recursoId: 'e1000000-0000-4000-8000-000000000004',
                nombre: 'Sacos de Arena',
                cantidadAsignada: 10,
              },
            ],
          },
        } as unknown as never,
        error: undefined,
        response: { ok: true, status: 200 } as Response,
      });

      const res = await asignarRecursosRecuperacion('evento-uuid', payloadAsignacion);
      expect(apiClient.POST).toHaveBeenCalledWith('/api/eventos-atp/recuperacion/{id}/asignar', {
        params: {
          path: { id: 'evento-uuid' },
        },
        body: payloadAsignacion,
      });
      expect(res.data.mision.codigo).toBe('MIS-2026-0002');
      expect(res.data.patrulla.estado).toBe('EN_RECUPERACION');
    });

    it('debe arrojar RecuperacionServiceError con tipoConflicto STOCK_INSUFICIENTE en 409 Conflict', async () => {
      vi.mocked(apiClient.POST).mockResolvedValueOnce({
        data: undefined,
        error: {
          message: 'Stock insuficiente para el recurso en bodega',
        } as unknown as never,
        response: { ok: false, status: 409 } as Response,
      });

      try {
        await asignarRecursosRecuperacion('evento-uuid', payloadAsignacion);
        expect.fail('Debería haber lanzado error');
      } catch (err: unknown) {
        expect(err).toBeInstanceOf(RecuperacionServiceError);
        if (err instanceof RecuperacionServiceError) {
          expect(err.statusCode).toBe(409);
          expect(err.tipoConflicto).toBe('STOCK_INSUFICIENTE');
        }
      }
    });

    it('debe arrojar RecuperacionServiceError con tipoConflicto ACTIVO_NO_DISPONIBLE en 409 Conflict', async () => {
      vi.mocked(apiClient.POST).mockResolvedValueOnce({
        data: undefined,
        error: {
          message: 'El activo individual solicitado se encuentra en mantención o no disponible',
        } as unknown as never,
        response: { ok: false, status: 409 } as Response,
      });

      try {
        await asignarRecursosRecuperacion('evento-uuid', payloadAsignacion);
        expect.fail('Debería haber lanzado error');
      } catch (err: unknown) {
        expect(err).toBeInstanceOf(RecuperacionServiceError);
        if (err instanceof RecuperacionServiceError) {
          expect(err.statusCode).toBe(409);
          expect(err.tipoConflicto).toBe('ACTIVO_NO_DISPONIBLE');
        }
      }
    });

    it('debe validar permiso misiones:asignar en 403 Forbidden', async () => {
      vi.mocked(apiClient.POST).mockResolvedValueOnce({
        data: undefined,
        error: {
          message: 'Acceso denegado',
        } as unknown as never,
        response: { ok: false, status: 403 } as Response,
      });

      await expect(
        asignarRecursosRecuperacion('evento-uuid', payloadAsignacion)
      ).rejects.toThrow('No posee el permiso requerido: misiones:asignar');
    });
  });

  describe('listarEventosRecuperacion (HU-73 / HU-32)', () => {
    it('debe listar eventos de recuperación y mapear correctamente mision, patrulla y recursos reales (200 OK)', async () => {
      const mockItemApi = {
        id: 'rec-001',
        codigo: 'REC-2026-0001',
        nombre: 'Entrega de frazadas y techumbre en Sector Collico',
        descripcion: 'Familias afectadas por temporal de viento',
        sector: 'Collico',
        direccionTexto: 'Calle Balmaceda 1245',
        prioridad: 'ALTA' as const,
        contactoNombre: 'Juan Pérez',
        contactoTelefono: '+56912345678',
        latitud: -39.8142,
        longitud: -73.2459,
        estado: 'PLANIFICADA' as const,
        familiasAfectadas: 4,
        delegacion: { id: 'del-01', codigo: 'DEL-SUR', nombre: 'Delegación Sur' },
        mision: {
          id: 'mis-001',
          codigo: 'MIS-2026-0042',
          titulo: 'Despacho techumbre',
          estado: 'DESPACHADA',
          tipoMision: 'RECUPERACION',
        },
        patrulla: {
          id: 'pat-001',
          nombre: 'Patrulla Rápida 1',
          estado: 'EN_RECUPERACION',
        },
        recursos: [
          {
            recursoId: 'rec-mat-001',
            nombre: 'Sacos de Arena 25kg',
            cantidadAsignada: 10,
          },
        ],
        creadoPorId: 'user-encargado-1',
        creadoEn: '2026-11-18T10:00:00.000Z',
        actualizadoEn: '2026-11-18T10:05:00.000Z',
      };

      vi.mocked(apiClient.GET).mockResolvedValueOnce({
        data: {
          message: 'Listado de operativos de recuperación obtenido exitosamente',
          total: 1,
          data: [mockItemApi],
        } as unknown as never,
        error: undefined,
        response: { ok: true, status: 200 } as Response,
      });

      const res = await listarEventosRecuperacion({ pagina: 1, limite: 10 }, DEFAULT_ENCARGADO_ID);
      expect(apiClient.GET).toHaveBeenCalledWith('/api/eventos-atp/recuperacion', expect.any(Object));
      expect(res.total).toBe(1);
      expect(res.data).toHaveLength(1);

      const evento = res.data[0];
      expect(evento.id).toBe('rec-001');
      expect(evento.mision).toEqual({
        id: 'mis-001',
        codigo: 'MIS-2026-0042',
        titulo: 'Despacho techumbre',
        estado: 'DESPACHADA',
        tipoMision: 'RECUPERACION',
      });
      expect(evento.patrulla).toEqual({
        id: 'pat-001',
        nombre: 'Patrulla Rápida 1',
        estado: 'EN_RECUPERACION',
      });
      expect(evento.recursos).toHaveLength(1);
      expect(evento.recursos[0].nombre).toBe('Sacos de Arena 25kg');
      expect(evento.recursosAsignados).toHaveLength(1);
      expect(evento.recursosAsignados[0].recursoId).toBe('rec-mat-001');
      expect(evento.misiones).toHaveLength(1);
      expect(evento.misiones[0].codigo).toBe('MIS-2026-0042');
    });

    it('debe manejar listado vacío correctamente (200 OK)', async () => {
      vi.mocked(apiClient.GET).mockResolvedValueOnce({
        data: {
          message: 'Operativos listados',
          total: 0,
          data: [],
        } as unknown as never,
        error: undefined,
        response: { ok: true, status: 200 } as Response,
      });

      const res = await listarEventosRecuperacion({ pagina: 1, limite: 10 }, DEFAULT_ENCARGADO_ID);
      expect(res.data).toEqual([]);
      expect(res.total).toBe(0);
    });

    it('debe arrojar RecuperacionServiceError ante error de servidor (500)', async () => {
      vi.mocked(apiClient.GET).mockResolvedValueOnce({
        data: undefined,
        error: { message: 'Falla interna en base de datos' } as unknown as never,
        response: { ok: false, status: 500 } as Response,
      });

      await expect(listarEventosRecuperacion()).rejects.toThrow(RecuperacionServiceError);
    });
  });
});

describe('recuperacionService (HU-73)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('listarOperativosRecuperacion debe enviar filtros limpios y retornar data + meta H34', async () => {
    const mockLista = {
      data: [
        {
          id: 'e4f8b9a1-0000-4000-8000-000000000001',
          codigo: 'REC-2026-0001',
          nombre: 'Entrega de Materiales y Remoción',
          descripcion: 'Operativo de entrega de planchas',
          estado: 'EN_EJECUCION',
          prioridad: 'ALTA',
          sector: 'Sector Niebla Alto',
          direccionTexto: null,
          familiasAfectadas: 4,
          creadoEn: '2026-11-14T02:00:00.000Z',
          actualizadoEn: '2026-11-14T02:30:00.000Z',
          fechaCierre: null,
          delegacion: { id: 'a0000000-0000-4000-8000-000000000001', codigo: 'COSTA', nombre: 'Delegación de la Costa' },
          cantidadInsumosAsignados: 130,
          totalTiposInsumos: 2,
          recursosResumen: [{ recursoId: 'r-1', nombre: 'Planchas de Zinc', cantidadAsignada: 120 }],
        },
      ],
      meta: {
        page: 1,
        limit: 10,
        total: 1,
        totalPages: 1,
        hasNext: false,
        hasPrev: false,
      },
    };

    const mockGet = vi.mocked((apiClient as unknown as { GET: ReturnType<typeof vi.fn> }).GET);
    mockGet.mockResolvedValueOnce({
      data: mockLista,
      error: undefined,
      response: { ok: true, status: 200 } as Response,
    });

    const result = await listarOperativosRecuperacion({
      page: 1,
      limit: 10,
      estado: 'EN_EJECUCION',
      busqueda: '  REC-2026  ',
    });

    expect(mockGet).toHaveBeenCalledWith('/api/eventos-atp/recuperacion', {
      params: {
        query: {
          page: 1,
          limit: 10,
          estado: 'EN_EJECUCION',
          busqueda: 'REC-2026',
        },
      },
    });
    expect(result).toEqual(mockLista);
  });

  it('listarOperativosRecuperacion debe normalizar fechaDesde y fechaHasta YYYY-MM-DD a límites horarios ISO 8601', async () => {
    const mockGet = vi.mocked((apiClient as unknown as { GET: ReturnType<typeof vi.fn> }).GET);
    mockGet.mockResolvedValueOnce({
      data: {
        data: [],
        meta: { page: 1, limit: 10, total: 0, totalPages: 0, hasNext: false, hasPrev: false },
      },
      error: undefined,
      response: { ok: true, status: 200 } as Response,
    });

    await listarOperativosRecuperacion({
      fechaDesde: '2026-11-24',
      fechaHasta: '2026-11-24',
    });

    const expectedStart = new Date('2026-11-24T00:00:00.000').toISOString();
    const expectedEnd = new Date('2026-11-24T23:59:59.999').toISOString();

    expect(mockGet).toHaveBeenCalledWith('/api/eventos-atp/recuperacion', {
      params: {
        query: {
          fechaDesde: expectedStart,
          fechaHasta: expectedEnd,
        },
      },
    });
  });

  it('listarOperativosRecuperacion debe lanzar RecuperacionServiceError 403 si falta recuperacion:leer', async () => {
    const mockGet = vi.mocked((apiClient as unknown as { GET: ReturnType<typeof vi.fn> }).GET);
    mockGet.mockResolvedValueOnce({
      data: undefined,
      error: { message: 'Forbidden' },
      response: { ok: false, status: 403 } as Response,
    });

    await expect(listarOperativosRecuperacion()).rejects.toMatchObject({
      statusCode: 403,
    });
  });

  it('obtenerDetalleOperativoRecuperacion debe retornar el detalle del operativo', async () => {
    const mockDetalle = {
      id: 'e4f8b9a1-0000-4000-8000-000000000001',
      codigo: 'REC-2026-0001',
      nombre: 'Entrega de Materiales y Remoción',
      descripcion: 'Operativo de entrega de planchas',
      estado: 'EN_EJECUCION',
      prioridad: 'ALTA',
      sector: 'Sector Niebla Alto',
      direccionTexto: null,
      contactoNombre: null,
      contactoTelefono: null,
      latitud: -39.8142,
      longitud: -73.2459,
      familiasAfectadas: 4,
      creadoEn: '2026-11-14T02:00:00.000Z',
      actualizadoEn: '2026-11-14T02:30:00.000Z',
      fechaCierre: null,
      observacionesCierre: null,
      creadoPor: { id: 'u1', nombre: 'Juan Pérez' },
      delegacion: { id: 'd1', codigo: 'COSTA', nombre: 'Delegación de la Costa' },
      recursos: [],
      cantidadInsumosAsignados: 0,
      totalTiposInsumos: 0,
      mision: null,
      patrulla: null,
      historial: [],
    };

    const mockGet = vi.mocked((apiClient as unknown as { GET: ReturnType<typeof vi.fn> }).GET);
    mockGet.mockResolvedValueOnce({
      data: { data: mockDetalle },
      error: undefined,
      response: { ok: true, status: 200 } as Response,
    });

    const result = await obtenerDetalleOperativoRecuperacion('e4f8b9a1-0000-4000-8000-000000000001');
    expect(result).toEqual(mockDetalle);
  });

  it('obtenerDetalleOperativoRecuperacion debe lanzar RecuperacionServiceError 404 si no existe', async () => {
    const mockGet = vi.mocked((apiClient as unknown as { GET: ReturnType<typeof vi.fn> }).GET);
    mockGet.mockResolvedValueOnce({
      data: undefined,
      error: { message: 'Operativo no encontrado' },
      response: { ok: false, status: 404 } as Response,
    });

    await expect(
      obtenerDetalleOperativoRecuperacion('no-existe')
    ).rejects.toMatchObject({
      statusCode: 404,
      message: 'Operativo no encontrado',
    });
  });
});

describe('recuperacionService (HU-74: editarOperativoRecuperacion)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const operativoId = 'e4f8b9a1-0000-4000-8000-000000000001';

  it('debe retornar 200 OK con el operativo actualizado cuando PATCH es exitoso', async () => {
    const mockPatch = vi.mocked(
      (apiClient as unknown as { PATCH: ReturnType<typeof vi.fn> }).PATCH
    );
    const mockResponseData = {
      message: 'Planificación actualizada.',
      data: {
        id: operativoId,
        codigo: 'REC-2026-0001',
        nombre: 'Operativo Collico',
        descripcion: 'Nueva descripción operativa',
        sector: 'Collico',
        direccionTexto: null,
        prioridad: 'ALTA',
        contactoNombre: null,
        contactoTelefono: null,
        latitud: -39.8142,
        longitud: -73.2459,
        estado: 'EN_EJECUCION',
        familiasAfectadas: 4,
        delegacion: null,
        mision: {
          id: 'm1',
          codigo: 'MIS-2026-0001',
          titulo: 'Operativo Collico',
          estado: 'DESPACHADA',
          tipoMision: 'RECUPERACION',
        },
        patrulla: {
          id: 'p2',
          nombre: 'Patrulla Costa-2',
          estado: 'EN_RECUPERACION',
        },
        recursos: [
          {
            recursoId: '80000000-0000-4000-8000-000000000001',
            nombre: 'Kit Techumbre',
            cantidadAsignada: 12,
          },
        ],
        creadoPorId: DEFAULT_ENCARGADO_ID,
        fechaEstimadaFin: '2026-11-20T18:00:00.000Z',
        actualizadoPorId: DEFAULT_ENCARGADO_ID,
        creadoEn: '2026-11-18T01:00:00.000Z',
        actualizadoEn: '2026-11-18T03:00:00.000Z',
      },
    };

    mockPatch.mockResolvedValueOnce({
      data: mockResponseData,
      error: undefined,
      response: { ok: true, status: 200 } as Response,
    });

    const result = await editarOperativoRecuperacion(operativoId, {
      descripcion: 'Nueva descripción operativa',
      patrullaId: 'p2',
    });

    expect(mockPatch).toHaveBeenCalledWith('/api/eventos-atp/recuperacion/{id}', {
      params: {
        path: { id: operativoId },
      },
      body: {
        descripcion: 'Nueva descripción operativa',
        patrullaId: 'p2',
      },
    });
    expect(result).toEqual(mockResponseData);
  });

  it('debe lanzar RecuperacionServiceError 409 ESTADO_BLOQUEADO en operativo COMPLETADA o CANCELADA', async () => {
    const mockPatch = vi.mocked(
      (apiClient as unknown as { PATCH: ReturnType<typeof vi.fn> }).PATCH
    );

    mockPatch.mockResolvedValueOnce({
      data: undefined,
      error: {
        message: 'No se puede editar un operativo en estado COMPLETADA.',
      },
      response: { ok: false, status: 409 } as Response,
    });

    await expect(
      editarOperativoRecuperacion(operativoId, { descripcion: 'Intento de edición' })
    ).rejects.toMatchObject({
      statusCode: 409,
      tipoConflicto: 'ESTADO_BLOQUEADO',
      message: 'No se puede editar un operativo en estado COMPLETADA.',
    });
  });

  it('debe lanzar RecuperacionServiceError 409 STOCK_INSUFICIENTE cuando falta stock en bodega', async () => {
    const mockPatch = vi.mocked(
      (apiClient as unknown as { PATCH: ReturnType<typeof vi.fn> }).PATCH
    );

    mockPatch.mockResolvedValueOnce({
      data: undefined,
      error: {
        message: 'Stock insuficiente en bodega para el recurso solicitado.',
      },
      response: { ok: false, status: 409 } as Response,
    });

    await expect(
      editarOperativoRecuperacion(operativoId, {
        recursos: [{ recursoId: '80000000-0000-4000-8000-000000000001', cantidad: 999 }],
      })
    ).rejects.toMatchObject({
      statusCode: 409,
      tipoConflicto: 'STOCK_INSUFICIENTE',
    });
  });

  it('debe lanzar RecuperacionServiceError 403 cuando falta el permiso recuperacion:editar', async () => {
    const mockPatch = vi.mocked(
      (apiClient as unknown as { PATCH: ReturnType<typeof vi.fn> }).PATCH
    );

    mockPatch.mockResolvedValueOnce({
      data: undefined,
      error: { message: 'Forbidden' },
      response: { ok: false, status: 403 } as Response,
    });

    await expect(
      editarOperativoRecuperacion(operativoId, { descripcion: 'Cambio' })
    ).rejects.toMatchObject({
      statusCode: 403,
      message: expect.stringContaining('recuperacion:editar'),
    });
  });
});

describe('recuperacionService (HU-75: cerrarOperativoRecuperacion)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const operativoId = 'e4f8b9a1-0000-4000-8000-000000000001';

  it('debe retornar 200 OK con el operativo concluido, remanentes devueltos y patrulla liberada', async () => {
    const mockPost = vi.mocked(apiClient.POST);
    const mockResponse = {
      message: 'Operativo de recuperación concluido exitosamente.',
      data: {
        evento: {
          id: operativoId,
          codigo: 'REC-2026-0001',
          nombre: 'Operativo Collico',
          descripcion: 'Entrega de kits',
          sector: 'Collico',
          direccionTexto: null,
          prioridad: 'ALTA',
          contactoNombre: null,
          contactoTelefono: null,
          latitud: -39.8142,
          longitud: -73.2459,
          estado: 'COMPLETADA',
          familiasAfectadas: 4,
          delegacion: null,
          mision: {
            id: 'm1',
            codigo: 'MIS-2026-0001',
            titulo: 'Operativo Collico',
            estado: 'COMPLETADA',
            tipoMision: 'RECUPERACION',
          },
          patrulla: {
            id: 'p1',
            nombre: 'Patrulla Alfa',
            estado: 'DISPONIBLE',
          },
          recursos: [
            {
              recursoId: '80000000-0000-4000-8000-000000000001',
              nombre: 'Frazadas Térmicas',
              cantidadAsignada: 10,
              cantidadConsumida: 7,
              cantidadDevuelta: 3,
              devueltoEn: '2026-11-20T18:00:00.000Z',
            },
          ],
          creadoPorId: DEFAULT_ENCARGADO_ID,
          fechaCierre: '2026-11-20T18:00:00.000Z',
          observacionesCierre: 'Se entregaron 7 frazadas y se reintegraron 3.',
          cerradoPorId: DEFAULT_ENCARGADO_ID,
          creadoEn: '2026-11-18T01:00:00.000Z',
          actualizadoEn: '2026-11-20T18:00:00.000Z',
        },
        recursosReintegrados: [
          {
            recursoId: '80000000-0000-4000-8000-000000000001',
            nombre: 'Frazadas Térmicas',
            esIndividual: false,
            cantidadAsignada: 10,
            cantidadConsumida: 7,
            cantidadDevuelta: 3,
            cantidadInventario: 23,
            cantidadEnUso: 0,
            estadoRecurso: 'DISPONIBLE',
          },
        ],
        mision: {
          id: 'm1',
          codigo: 'MIS-2026-0001',
          estado: 'COMPLETADA',
        },
        patrullaLiberada: {
          id: 'p1',
          nombre: 'Patrulla Alfa',
          estado: 'DISPONIBLE',
        },
      },
    };

    mockPost.mockResolvedValueOnce({
      data: mockResponse as unknown as never,
      error: undefined,
      response: { ok: true, status: 200 } as Response,
    });

    const payload = {
      resumenCierre: 'Se entregaron 7 frazadas y se reintegraron 3.',
      consumos: [
        {
          recursoId: '80000000-0000-4000-8000-000000000001',
          cantidadConsumida: 7,
        },
      ],
    };

    const result = await cerrarOperativoRecuperacion(
      operativoId,
      payload,
      DEFAULT_ENCARGADO_ID
    );

    expect(mockPost).toHaveBeenCalledWith(
      '/api/eventos-atp/recuperacion/{id}/cerrar',
      {
        params: {
          path: { id: operativoId },
        },
        body: payload,
      }
    );
    expect(result.data.evento.estado).toBe('COMPLETADA');
    expect(result.data.recursosReintegrados[0].cantidadDevuelta).toBe(3);
    expect(result.data.patrullaLiberada?.estado).toBe('DISPONIBLE');
  });

  it('debe mapear fieldErrors en 400 Bad Request', async () => {
    const mockPost = vi.mocked(apiClient.POST);
    mockPost.mockResolvedValueOnce({
      data: undefined,
      error: {
        message: 'Datos de entrada inválidos.',
        errors: [
          {
            campo: 'resumenCierre',
            mensaje: 'El resumen de cierre debe tener al menos 10 caracteres',
          },
        ],
      } as unknown as never,
      response: { ok: false, status: 400 } as Response,
    });

    await expect(
      cerrarOperativoRecuperacion(operativoId, { resumenCierre: 'corto' })
    ).rejects.toMatchObject({
      statusCode: 400,
      fieldErrors: {
        resumenCierre: 'El resumen de cierre debe tener al menos 10 caracteres',
      },
    });
  });

  it('debe lanzar RecuperacionServiceError 403 cuando falta el permiso recuperacion:cerrar', async () => {
    const mockPost = vi.mocked(apiClient.POST);
    mockPost.mockResolvedValueOnce({
      data: undefined,
      error: {} as unknown as never,
      response: { ok: false, status: 403 } as Response,
    });

    await expect(
      cerrarOperativoRecuperacion(operativoId, {
        resumenCierre: 'Resumen válido de al menos diez caracteres.',
      })
    ).rejects.toMatchObject({
      statusCode: 403,
      message: expect.stringContaining('recuperacion:cerrar'),
    });
  });

  it('debe lanzar RecuperacionServiceError 404 cuando el operativo no existe', async () => {
    const mockPost = vi.mocked(apiClient.POST);
    mockPost.mockResolvedValueOnce({
      data: undefined,
      error: { message: 'Operativo no encontrado' } as unknown as never,
      response: { ok: false, status: 404 } as Response,
    });

    await expect(
      cerrarOperativoRecuperacion(operativoId, {
        resumenCierre: 'Resumen válido de al menos diez caracteres.',
      })
    ).rejects.toMatchObject({
      statusCode: 404,
      message: 'Operativo no encontrado',
    });
  });

  it('debe lanzar RecuperacionServiceError 409 ESTADO_BLOQUEADO si no está EN_EJECUCION', async () => {
    const mockPost = vi.mocked(apiClient.POST);
    mockPost.mockResolvedValueOnce({
      data: undefined,
      error: {
        message: 'Solo se pueden cerrar operativos en estado EN_EJECUCION.',
      } as unknown as never,
      response: { ok: false, status: 409 } as Response,
    });

    await expect(
      cerrarOperativoRecuperacion(operativoId, {
        resumenCierre: 'Resumen válido de al menos diez caracteres.',
      })
    ).rejects.toMatchObject({
      statusCode: 409,
      tipoConflicto: 'ESTADO_BLOQUEADO',
    });
  });

  it('BUG-H75-WEB-05: rechaza id vacío/espacios sin llamar a la API y preserva mensaje del servidor en 403', async () => {
    const mockPost = vi.mocked(apiClient.POST);

    await expect(
      cerrarOperativoRecuperacion('   ', {
        resumenCierre: 'Resumen válido de al menos diez caracteres.',
      })
    ).rejects.toMatchObject({ statusCode: 400 });
    expect(mockPost).not.toHaveBeenCalled();

    mockPost.mockResolvedValueOnce({
      data: undefined,
      error: { message: 'Permiso recuperacion:cerrar requerido por política.' } as unknown as never,
      response: { ok: false, status: 403 } as Response,
    });

    await expect(
      cerrarOperativoRecuperacion(operativoId, {
        resumenCierre: 'Resumen válido de al menos diez caracteres.',
      })
    ).rejects.toMatchObject({
      statusCode: 403,
      message: 'Permiso recuperacion:cerrar requerido por política.',
    });
  });
});
