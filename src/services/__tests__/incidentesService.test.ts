import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  listarIncidentes,
  obtenerDetalleIncidente,
  obtenerKpisIncidentes,
  resolverIncidente,
  DEFAULT_ENCARGADO_ID,
} from '../incidentesService';
import apiClient from '@/lib/api/client';

vi.mock('@/lib/api/client', () => ({
  default: {
    GET: vi.fn(),
    PATCH: vi.fn(),
  },
}));

describe('Servicio API Incidentes (Encargado)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('listarIncidentes', () => {
    it('debe consultar por apiClient con Bearer y retornar incidentes con paginación en respuesta exitosa 200', async () => {
      const mockData = {
        message: 'Listado obtenido exitosamente',
        data: [
          {
            id: 'a0000000-0000-4000-8000-000000000001',
            codigo: 'INC-58291045',
            codigoSeguimiento: '58291045',
            tipoAfectacion: 'Inundación',
            descripcion: 'Agua acumulada en calzada',
            direccion: 'Av. Ramón Picarte 1200',
            latitud: -39.8142,
            longitud: -73.2459,
            estado: 'REPORTADO' as const,
            prioridad: 'ALTA' as const,
            requiereAsistenciaSocial: false,
            fuenteOrigen: 'CHATBOT',
            informanteNombre: 'Juan Pérez',
            delegacionNombre: 'Sur',
            totalMisiones: 0,
            creadoEn: '2026-09-22T10:00:00.000Z',
            actualizadoEn: '2026-09-22T10:00:00.000Z',
          },
        ],
        paginacion: {
          total: 1,
          pagina: 1,
          limite: 20,
          totalPaginas: 1,
          tieneSiguiente: false,
          tieneAnterior: false,
        },
      };

      vi.mocked(apiClient.GET).mockResolvedValueOnce({
        data: mockData,
        error: undefined,
        response: { ok: true, status: 200 } as Response,
      });

      const res = await listarIncidentes({ page: 1, estado: 'REPORTADO' });

      expect(apiClient.GET).toHaveBeenCalledWith(
        '/api/incidentes',
        expect.objectContaining({
          params: {
            query: { page: 1, estado: 'REPORTADO' },
          },
        })
      );
      expect(res.exito).toBe(true);
      expect(res.incidentes).toHaveLength(1);
      expect(res.incidentes[0].codigo).toBe('INC-58291045');
      expect(res.paginacion?.total).toBe(1);
    });

    it('debe propagar delegacionId, fechaDesde, fechaHasta, eventoAtpId y busqueda en listarIncidentes (H51)', async () => {
      vi.mocked(apiClient.GET).mockResolvedValueOnce({
        data: {
          message: 'OK',
          data: [],
          paginacion: {
            total: 0,
            pagina: 1,
            limite: 20,
            totalPaginas: 0,
            tieneSiguiente: false,
            tieneAnterior: false,
          },
        },
        error: undefined,
        response: { ok: true, status: 200 } as Response,
      });

      const res = await listarIncidentes({
        delegacionId: '30000000-0000-4000-8000-000000000001',
        estado: 'EN_ATENCION',
        fechaDesde: '2026-10-01',
        fechaHasta: '2026-10-31',
        eventoAtpId: '50000000-0000-4000-8000-000000000001',
        busqueda: 'Picarte',
      });

      expect(res.exito).toBe(true);
      expect(apiClient.GET).toHaveBeenCalledWith(
        '/api/incidentes',
        expect.objectContaining({
          params: {
            query: {
              delegacionId: '30000000-0000-4000-8000-000000000001',
              estado: 'EN_ATENCION',
              fechaDesde: '2026-10-01',
              fechaHasta: '2026-10-31',
              eventoAtpId: '50000000-0000-4000-8000-000000000001',
              busqueda: 'Picarte',
            },
          },
        })
      );
    });

    it('debe identificar error 403 Forbidden cuando el usuario no tiene permisos', async () => {
      vi.mocked(apiClient.GET).mockResolvedValueOnce({
        data: undefined,
        error: { message: 'Permiso denegado' },
        response: { ok: false, status: 403 } as Response,
      });

      const res = await listarIncidentes({}, 'user-no-autorizado');

      expect(res.exito).toBe(false);
      expect(res.codigoError).toBe(403);
      expect(res.mensaje).toContain('No cuentas con permisos suficientes');
    });

    it('BUG-H51-WEB-04: omite query params vacíos/espacios y propaga errores 400 con detalle', async () => {
      vi.mocked(apiClient.GET).mockResolvedValueOnce({
        data: undefined,
        error: {
          message: 'Parámetros inválidos',
          errors: [{ campo: 'fechaDesde', mensaje: 'fechaDesde no puede ser posterior a fechaHasta.' }],
        } as unknown as never,
        response: { ok: false, status: 400 } as Response,
      });

      const res = await listarIncidentes({
        delegacionId: '',
        fechaDesde: '  ',
        fechaHasta: '',
        eventoAtpId: '',
        busqueda: '   Picarte   ',
      });

      expect(apiClient.GET).toHaveBeenCalledWith('/api/incidentes', {
        params: {
          query: { busqueda: 'Picarte' },
        },
      });
      expect(res.exito).toBe(false);
      expect(res.codigoError).toBe(400);
      expect(res.mensaje).toBe('fechaDesde no puede ser posterior a fechaHasta.');
    });

    it('debe manejar error de conexión capturado en el bloque catch', async () => {
      vi.mocked(apiClient.GET).mockRejectedValueOnce(new Error('Network error'));

      const res = await listarIncidentes();

      expect(res.exito).toBe(false);
      expect(res.codigoError).toBe(500);
      expect(res.mensaje).toContain('Error de conexión');
    });
  });

  describe('obtenerDetalleIncidente', () => {
    it('debe retornar 400 si el ID es vacío', async () => {
      const res = await obtenerDetalleIncidente('   ');
      expect(res.exito).toBe(false);
      expect(res.codigoError).toBe(400);
      expect(apiClient.GET).not.toHaveBeenCalled();
    });

    it('debe consultar /api/incidentes/{id} y retornar la información detallada con misiones y recursos', async () => {
      const mockDetalle = {
        message: 'Detalle de incidente obtenido exitosamente.',
        data: {
          id: 'a0000000-0000-4000-8000-000000000001',
          codigo: 'INC-58291045',
          codigoSeguimiento: '58291045',
          tipoAfectacion: 'Caída de árbol',
          descripcion: 'Árbol sobre tendido eléctrico',
          direccion: 'Los Robles 300',
          latitud: -39.8089,
          longitud: -73.2534,
          estado: 'EN_ATENCION' as const,
          prioridad: 'CRITICA' as const,
          requiereAsistenciaSocial: false,
          fuenteOrigen: 'LLAMADA_TELEFONICA',
          asteriskCallId: null,
          asteriskCallerPhone: null,
          informante: {
            id: 'b0000000-0000-4000-8000-000000000001',
            rut: '12.345.678-5',
            nombre: 'María González',
            telefono: '+56998877665',
          },
          delegacion: {
            id: '30000000-0000-4000-8000-000000000003',
            nombre: 'Costa',
            descripcion: 'Sector costero',
          },
          creadoPor: null,
          encargado: null,
          misiones: [
            {
              id: 'c0000000-0000-4000-8000-000000000001',
              codigo: 'MIS-2026-0001',
              titulo: 'Despeje de ramas',
              descripcion: 'Coordinación con brigada',
              tipoMision: 'ATENCION_CUADRILLA',
              estado: 'EN_CURSO',
              prioridad: 'CRITICA',
              justificacionRechazo: null,
              patrulla: null,
              cuadrilla: {
                id: 'd0000000-0000-4000-8000-000000000001',
                nombre: 'Cuadrilla Eléctrica',
                estado: 'EN_MISION',
              },
              fechaInicio: '2026-09-22T10:15:00.000Z',
              fechaCierre: null,
              creadoEn: '2026-09-22T10:05:00.000Z',
            },
          ],
          recursosAsociados: [
            {
              recursoId: 'r0000000-0000-4000-8000-000000000001',
              nombre: 'Camioneta 4x4',
              esIndividual: true,
              cantidadAsignadaTotal: 1,
              estadoRecurso: 'DISPONIBLE',
              cuadrillaNombre: 'Cuadrilla Eléctrica',
            },
          ],
          creadoEn: '2026-09-22T10:00:00.000Z',
          actualizadoEn: '2026-09-22T10:20:00.000Z',
        },
      };

      vi.mocked(apiClient.GET).mockResolvedValueOnce({
        data: mockDetalle,
        error: undefined,
        response: { ok: true, status: 200 } as Response,
      });

      const res = await obtenerDetalleIncidente('a0000000-0000-4000-8000-000000000001');

      expect(apiClient.GET).toHaveBeenCalledWith(
        '/api/incidentes/{id}',
        expect.objectContaining({
          params: {
            path: { id: 'a0000000-0000-4000-8000-000000000001' },
          },
        })
      );
      expect(res.exito).toBe(true);
      expect(res.datos?.codigo).toBe('INC-58291045');
      expect(res.datos?.misiones).toHaveLength(1);
      expect(res.datos?.recursosAsociados).toHaveLength(1);
    });

    it('debe manejar error 404 cuando el incidente no existe', async () => {
      vi.mocked(apiClient.GET).mockResolvedValueOnce({
        data: undefined,
        error: { message: 'No encontrado' },
        response: { ok: false, status: 404 } as Response,
      });

      const res = await obtenerDetalleIncidente('a0000000-0000-4000-8000-000000000099');

      expect(res.exito).toBe(false);
      expect(res.codigoError).toBe(404);
      expect(res.mensaje).toContain('no existe o fue dado de baja');
    });
  });

  describe('obtenerKpisIncidentes', () => {
    it('debe consultar /api/incidentes/kpis mediante apiClient enviando parámetros y cabeceras de sesión', async () => {
      const mockKpis = {
        message: 'Contadores de incidentes del día obtenidos exitosamente.',
        data: {
          fecha: '2026-11-16',
          zonaHoraria: 'America/Santiago' as const,
          delegacionId: '30000000-0000-4000-8000-000000000001',
          total: 12,
          contadores: {
            reportado: 3,
            verificando: 2,
            enAtencion: 4,
            noAbordables: 1,
            resueltos: 2,
          },
          actualizadoEn: '2026-11-16T23:00:00.000Z',
        },
      };

      vi.mocked(apiClient.GET).mockResolvedValueOnce({
        data: mockKpis,
        error: undefined,
        response: { ok: true, status: 200 } as Response,
      });

      const res = await obtenerKpisIncidentes({
        fecha: '2026-11-16',
        delegacionId: '30000000-0000-4000-8000-000000000001',
      });

      expect(apiClient.GET).toHaveBeenCalledWith(
        '/api/incidentes/kpis',
        expect.objectContaining({
          params: {
            query: {
              fecha: '2026-11-16',
              delegacionId: '30000000-0000-4000-8000-000000000001',
            },
          },
          headers: { 'x-user-id': DEFAULT_ENCARGADO_ID },
        })
      );
      expect(res.exito).toBe(true);
      expect(res.datos?.total).toBe(12);
      expect(res.datos?.contadores.verificando).toBe(2);
    });

    it('debe retornar código 401 cuando el servidor rechaza la sesión por falta de token JWT', async () => {
      vi.mocked(apiClient.GET).mockResolvedValueOnce({
        data: undefined,
        error: { message: 'Unauthorized' },
        response: { ok: false, status: 401 } as Response,
      });

      const res = await obtenerKpisIncidentes();

      expect(res.exito).toBe(false);
      expect(res.codigoError).toBe(401);
      expect(res.mensaje).toContain('Sesión no válida');
    });

    it('debe retornar código 403 cuando el usuario no cuenta con permiso de Encargado', async () => {
      vi.mocked(apiClient.GET).mockResolvedValueOnce({
        data: undefined,
        error: { message: 'Forbidden' },
        response: { ok: false, status: 403 } as Response,
      });

      const res = await obtenerKpisIncidentes();

      expect(res.exito).toBe(false);
      expect(res.codigoError).toBe(403);
      expect(res.mensaje).toContain('No posees permisos de Encargado');
    });

    it('debe manejar error 403 de permisos insuficientes', async () => {
      vi.mocked(apiClient.GET).mockResolvedValueOnce({
        data: undefined,
        error: undefined,
        response: { ok: false, status: 403 } as Response,
      });

      const res = await obtenerKpisIncidentes({}, DEFAULT_ENCARGADO_ID);

      expect(res.exito).toBe(false);
      expect(res.codigoError).toBe(403);
      expect(res.mensaje).toContain('No posees permisos de Encargado');
    });
  });

  describe('resolverIncidente (HU-86)', () => {
    const incidenteId = 'a1e10000-0000-4000-8000-000000000004';

    it('debe retornar 400 si el ID es vacío', async () => {
      const res = await resolverIncidente('   ');

      expect(res.exito).toBe(false);
      expect(res.codigoError).toBe(400);
      expect(apiClient.PATCH).not.toHaveBeenCalled();
    });

    it('debe enviar PATCH /api/incidentes/{id} con estado RESUELTO y retornar la fecha de cierre', async () => {
      vi.mocked(apiClient.PATCH).mockResolvedValueOnce({
        data: {
          message: 'Incidente declarado RESUELTO exitosamente.',
          data: {
            id: incidenteId,
            codigo: 'INC-EST-0004',
            estado: 'RESUELTO',
            fechaCierre: '2026-12-01T17:25:00.000Z',
            actualizadoEn: '2026-12-01T17:25:00.000Z',
          },
        },
        error: undefined,
        response: { ok: true, status: 200 } as Response,
      });

      const res = await resolverIncidente(incidenteId);

      expect(apiClient.PATCH).toHaveBeenCalledWith(
        '/api/incidentes/{id}',
        expect.objectContaining({
          params: { path: { id: incidenteId } },
          body: { estado: 'RESUELTO' },
        })
      );
      expect(res.exito).toBe(true);
      expect(res.datos?.estado).toBe('RESUELTO');
      expect(res.datos?.fechaCierre).toBe('2026-12-01T17:25:00.000Z');
    });

    it('debe retornar 409 con el detalle de misiones abiertas', async () => {
      vi.mocked(apiClient.PATCH).mockResolvedValueOnce({
        data: undefined,
        error: {
          message:
            'No es posible declarar el incidente como RESUELTO: existen misiones tácticas abiertas.',
          codigo: 'MISIONES_ABIERTAS',
          details: {
            misionesAbiertas: [
              {
                id: 'd1e10000-0000-4000-8000-000000000002',
                codigo: 'MIS-EST-0002',
                estado: 'en_curso',
                tipoMision: 'ATENCION_CUADRILLA',
              },
            ],
          },
        },
        response: { ok: false, status: 409 } as Response,
      });

      const res = await resolverIncidente(incidenteId);

      expect(res.exito).toBe(false);
      expect(res.codigoError).toBe(409);
      expect(res.mensaje).toContain('misiones tácticas abiertas');
      expect(res.misionesAbiertas).toEqual([
        {
          id: 'd1e10000-0000-4000-8000-000000000002',
          codigo: 'MIS-EST-0002',
          estado: 'EN_CURSO',
          tipoMision: 'ATENCION_CUADRILLA',
        },
      ]);
    });

    it('debe retornar 403 cuando no posee el permiso incidentes:kanban', async () => {
      vi.mocked(apiClient.PATCH).mockResolvedValueOnce({
        data: undefined,
        error: { message: 'No cuenta con el permiso requerido: incidentes:kanban' },
        response: { ok: false, status: 403 } as Response,
      });

      const res = await resolverIncidente(incidenteId);

      expect(res.exito).toBe(false);
      expect(res.codigoError).toBe(403);
      expect(res.mensaje).toContain('incidentes:kanban');
    });

    it('debe manejar error de conexión capturado en el bloque catch', async () => {
      vi.mocked(apiClient.PATCH).mockRejectedValueOnce(new Error('Network error'));

      const res = await resolverIncidente(incidenteId);

      expect(res.exito).toBe(false);
      expect(res.codigoError).toBe(500);
      expect(res.mensaje).toContain('Error de conexión');
    });

    it('debe retornar 401 cuando la sesión no es válida', async () => {
      vi.mocked(apiClient.PATCH).mockResolvedValueOnce({
        data: undefined,
        error: { message: 'Token inválido' },
        response: { ok: false, status: 401 } as Response,
      });

      const res = await resolverIncidente(incidenteId);

      expect(res.exito).toBe(false);
      expect(res.codigoError).toBe(401);
      expect(res.mensaje).toContain('Sesión no válida');
    });

    it('debe retornar 404 cuando el incidente no existe', async () => {
      vi.mocked(apiClient.PATCH).mockResolvedValueOnce({
        data: undefined,
        error: { message: 'No se encontró ningún incidente' },
        response: { ok: false, status: 404 } as Response,
      });

      const res = await resolverIncidente(incidenteId);

      expect(res.exito).toBe(false);
      expect(res.codigoError).toBe(404);
      expect(res.mensaje).toContain('No se encontró ningún incidente');
    });

    it('debe retornar 409 INCIDENTE_SIN_MISIONES sin misiones abiertas', async () => {
      vi.mocked(apiClient.PATCH).mockResolvedValueOnce({
        data: undefined,
        error: {
          message: 'No es posible declarar el incidente como RESUELTO: no tiene misiones tácticas asignadas.',
          codigo: 'INCIDENTE_SIN_MISIONES',
        },
        response: { ok: false, status: 409 } as Response,
      });

      const res = await resolverIncidente(incidenteId);

      expect(res.exito).toBe(false);
      expect(res.codigoError).toBe(409);
      expect(res.mensaje).toContain('no tiene misiones tácticas asignadas');
      expect(res.misionesAbiertas).toEqual([]);
    });
  });
});
