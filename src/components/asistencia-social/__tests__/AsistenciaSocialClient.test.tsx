import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent, act } from '@testing-library/react';
import AsistenciaSocialClient from '../AsistenciaSocialClient';
import { AuthContext, type AuthContextValue } from '@/context/AuthContext';
import * as asistenciaSocialService from '@/services/asistenciaSocialService';
import * as asistentesSocialesService from '@/services/asistentesSocialesService';
import type { EventoAsistenciaSocialItem } from '@/types/asistenciaSocial';
import type { AsistenteSocialItem } from '@/types/asistenteSocialPersonal';

let mockRol = 'Encargado';
let mockHasPermission = vi.fn(() => true);
let mockSearchParams = new URLSearchParams();

vi.mock('next/navigation', () => ({
  useSearchParams: () => mockSearchParams,
}));

vi.mock('@/context/SimulatedSessionContext', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/context/SimulatedSessionContext')>();
  return {
    ...actual,
    useSimulatedSession: () => ({
      usuarioActivo: {
        id: '00000000-0000-4000-8000-000000000003',
        nombre: 'Encargado de Operaciones',
        rol: mockRol,
        esAdmin: false,
      },
      hasPermission: (perm: string) => mockHasPermission(perm),
    }),
  };
});

const socketHandlers: Record<string, (payload: unknown) => void> = {};

vi.mock('@/lib/socket/client', () => ({
  getSocket: () => ({
    connected: true,
    on: (ev: string, cb: (payload: unknown) => void) => {
      socketHandlers[ev] = cb;
    },
    off: vi.fn(),
    emit: vi.fn(),
  }),
}));

describe('AsistenciaSocialClient', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockRol = 'Encargado';
    mockHasPermission = vi.fn(() => true);
    mockSearchParams = new URLSearchParams();
  });

  const mockItem: EventoAsistenciaSocialItem = {
    id: '70000000-0000-4000-8000-000000000001',
    codigo: 'AS-2026-0001',
    descripcion: 'Anegamiento en patio',
    tipoAfectacion: 'VIVIENDA_ANEGADA',
    personasAfectadas: 4,
    familiasAfectadas: 1,
    direccionTexto: 'Calle Los Alerces 1420',
    latitud: -39.8234,
    longitud: -73.2189,
    prioridad: 'ALTA',
    estado: 'PENDIENTE',
    contactoNombre: 'María González',
    contactoTelefono: '+56912345678',
    contactoRut: null,
    cuadranteId: null,
    cuadranteNombre: 'Cuadrante Costa',
    incidenteId: null,
    asistenteSocialId: null,
    asistenteSocialNombre: null,
    creadoPor: { id: 'user-1', nombre: 'Encargado' },
    creadoEn: new Date().toISOString(),
    actualizadoEn: new Date().toISOString(),
  };

  it('debe renderizar el encabezado y la tabla con los eventos cargados', async () => {
    vi.spyOn(asistenciaSocialService, 'obtenerEventosAsistenciaSocial').mockResolvedValueOnce({
      data: [mockItem],
      total: 1,
      pagina: 1,
      limite: 10,
      totalPaginas: 1,
    });

    render(<AsistenciaSocialClient basePath="/gestion/asistente-social" />);

    expect(screen.getByRole('heading', { name: /Asistencia Social/i })).toBeDefined();
    expect(screen.getByText(/Nuevo Evento Social/i)).toBeDefined();

    await waitFor(() => {
      expect(screen.getByText('AS-2026-0001')).toBeDefined();
      expect(screen.getByText(/Calle Los Alerces 1420/i)).toBeDefined();
      expect(screen.getByText(/María González/i)).toBeDefined();
    });
  });

  it('debe mostrar el estado vacío institucional cuando no hay registros', async () => {
    vi.spyOn(asistenciaSocialService, 'obtenerEventosAsistenciaSocial').mockResolvedValueOnce({
      data: [],
      total: 0,
      pagina: 1,
      limite: 10,
      totalPaginas: 1,
    });

    render(<AsistenciaSocialClient basePath="/gestion/asistente-social" />);

    await waitFor(() => {
      expect(screen.getByText(/No hay eventos de asistencia social pendientes/i)).toBeDefined();
    });
  });

  it('debe bloquear el acceso con AccesoDenegadoState si el rol no tiene permisos de lectura', () => {
    mockRol = 'Observador';
    mockHasPermission = vi.fn(() => false);

    render(<AsistenciaSocialClient basePath="/gestion/asistente-social" />);

    expect(screen.getByText(/Acceso Restringido/i)).toBeDefined();
    expect(
      screen.getByText(/No cuenta con un permiso vigente para revisar la bandeja/i)
    ).toBeDefined();
  });

  it('oculta el botón Asignar Asistente cuando el usuario solo tiene asistencia_social:leer', async () => {
    mockRol = 'Asistente Social';
    mockHasPermission = vi.fn((perm: string) => perm === 'asistencia_social:leer');

    vi.spyOn(asistenciaSocialService, 'obtenerEventosAsistenciaSocial').mockResolvedValueOnce({
      data: [mockItem],
      total: 1,
      pagina: 1,
      limite: 10,
      totalPaginas: 1,
    });

    render(<AsistenciaSocialClient basePath="/gestion/asistente-social" />);

    await waitFor(() => {
      expect(screen.getByText('AS-2026-0001')).toBeDefined();
    });

    expect(screen.queryByRole('button', { name: /Asignar Asistente/i })).toBeNull();
  });

  it('abre el modal desde Asignar Asistente, confirma y actualiza el badge a ASIGNADO inmediatamente', async () => {
    vi.spyOn(asistenciaSocialService, 'obtenerEventosAsistenciaSocial').mockResolvedValueOnce({
      data: [mockItem],
      total: 1,
      pagina: 1,
      limite: 10,
      totalPaginas: 1,
    });

    const mockDisponibles: AsistenteSocialItem[] = [
      {
        usuarioId: '50000000-0000-4000-8000-000000000001',
        rut: '16.789.012-3',
        nombres: 'Camila Andrea',
        apellidos: 'Valenzuela Castro',
        nombreCompleto: 'Camila Valenzuela Castro',
        email: 'cvalenzuela@valdivia.cl',
        telefono: '+56987654321',
        cuadranteId: null,
        cuadranteCodigo: null,
        cuadranteNombre: 'Cuadrante Costa',
        personalId: '60000000-0000-4000-8000-000000000001',
        estadoOperativo: 'disponible',
        casosFibeAsignados: 0,
      },
    ];

    vi.spyOn(asistentesSocialesService, 'obtenerAsistentesSociales').mockResolvedValue({
      data: mockDisponibles,
      meta: { total: 1, pagina: 1, limite: 50, totalPaginas: 1 },
    });

    vi.spyOn(asistenciaSocialService, 'asignarAsistenteSocial').mockResolvedValueOnce({
      ...mockItem,
      estado: 'ASIGNADO',
      asistenteSocialId: '50000000-0000-4000-8000-000000000001',
      asistenteSocialNombre: 'Camila Valenzuela Castro',
    });

    render(<AsistenciaSocialClient basePath="/gestion/asistente-social" />);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Asignar Asistente/i })).toBeDefined();
    });

    fireEvent.click(screen.getByRole('button', { name: /Asignar Asistente/i }));

    await waitFor(() => {
      expect(screen.getByText('Camila Valenzuela Castro')).toBeDefined();
    });

    fireEvent.click(screen.getByRole('radio'));
    fireEvent.click(screen.getByRole('button', { name: /Confirmar Asignación/i }));

    await waitFor(() => {
      expect(screen.getByText('Asignado')).toBeDefined();
      expect(screen.getByText(/Asig\.: Camila Valenzuela Castro/i)).toBeDefined();
      expect(screen.queryByRole('button', { name: /Asignar Asistente/i })).toBeNull();
    });
  });

  it('inicializa el filtro de estado con ?estado=ASIGNADO desde searchParams', async () => {
    mockSearchParams = new URLSearchParams('estado=ASIGNADO');
    const spyObtener = vi
      .spyOn(asistenciaSocialService, 'obtenerEventosAsistenciaSocial')
      .mockResolvedValueOnce({
        data: [],
        total: 0,
        pagina: 1,
        limite: 10,
        totalPaginas: 1,
      });

    render(<AsistenciaSocialClient basePath="/gestion/asistente-social" />);

    await waitFor(() => {
      expect(spyObtener).toHaveBeenCalledWith(
        expect.objectContaining({ estado: 'ASIGNADO' }),
        '00000000-0000-4000-8000-000000000003'
      );
    });
  });

  it('BUG-H31-WEB-04: actualiza en vivo el modal de detalle abierto cuando llega asistencia_social:actualizada', async () => {
    vi.spyOn(asistenciaSocialService, 'obtenerEventosAsistenciaSocial').mockResolvedValueOnce({
      data: [mockItem],
      total: 1,
      pagina: 1,
      limite: 10,
      totalPaginas: 1,
    });

    render(<AsistenciaSocialClient basePath="/gestion/asistente-social" />);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Ver Detalle/i })).toBeDefined();
    });

    fireEvent.click(screen.getByRole('button', { name: /Ver Detalle/i }));

    await waitFor(() => {
      expect(screen.getByText(/Sin asignar \(Pendiente\)/i)).toBeDefined();
    });

    act(() => {
      socketHandlers['asistencia_social:actualizada']?.({
        ...mockItem,
        estado: 'ASIGNADO',
        asistenteSocialId: '50000000-0000-4000-8000-000000000001',
        asistenteSocialNombre: 'Camila Valenzuela Castro',
        asignadoPor: { id: 'u-1', nombre: 'Encargado de Operaciones' },
      });
    });

    await waitFor(() => {
      expect(screen.getAllByText('Camila Valenzuela Castro').length).toBeGreaterThanOrEqual(1);
      expect(screen.queryByText(/Sin asignar \(Pendiente\)/i)).toBeNull();
    });
  });

  it('BUG-H31-WEB-05: con AuthContext autenticado sin permiso asistencia_social:crear oculta Nuevo Evento Social y Asignar Asistente', async () => {
    vi.spyOn(asistenciaSocialService, 'obtenerEventosAsistenciaSocial').mockResolvedValueOnce({
      data: [mockItem],
      total: 1,
      pagina: 1,
      limite: 10,
      totalPaginas: 1,
    });

    render(
      <AuthContext.Provider
        value={{
          usuario: {
            id: 'u-encargado-rev',
            nombre: 'Encargado Sin Crear',
            email: 'enc@valdivia.cl',
            rut: '11.111.111-1',
            rolId: 'r-enc',
            rolNombre: 'Encargado',
            rolCodigo: 'ENCARGADO',
            permisos: ['asistencia_social:leer'],
            cuadranteId: null,
            cuadranteNombre: null,
          },
          token: 'jwt',
          cargando: false,
          estaAutenticado: true,
          tienePermiso: (p) => p === 'asistencia_social:leer',
          tieneAlgunPermiso: (ps) => ps.includes('asistencia_social:leer'),
          login: vi.fn(),
          logout: vi.fn(),
          refrescarPerfil: vi.fn(),
        }}
      >
        <AsistenciaSocialClient basePath="/gestion/asistente-social" />
      </AuthContext.Provider>
    );

    await waitFor(() => {
      expect(screen.getByText('AS-2026-0001')).toBeDefined();
    });

    expect(screen.queryByRole('link', { name: /Nuevo Evento Social/i })).toBeNull();
    expect(screen.queryByRole('button', { name: /Asignar Asistente/i })).toBeNull();
  });

  it('inicializa el filtro de estado en "Todos los estados" (undefined) por defecto', async () => {
    const spyObtener = vi
      .spyOn(asistenciaSocialService, 'obtenerEventosAsistenciaSocial')
      .mockResolvedValueOnce({
        data: [],
        total: 0,
        pagina: 1,
        limite: 10,
        totalPaginas: 1,
      });

    render(<AsistenciaSocialClient basePath="/gestion/asistente-social" />);

    fireEvent.click(screen.getByTestId('btn-toggle-filtros'));
    const selectEstado = screen.getByLabelText(/Estado del Caso/i) as HTMLSelectElement;
    expect(selectEstado.value).toBe('');

    await waitFor(() => {
      expect(spyObtener).toHaveBeenCalledWith(
        expect.objectContaining({ estado: undefined }),
        '00000000-0000-4000-8000-000000000003'
      );
    });
  });

  it('muestra Registrar Ficha FIBE solo cuando tiene permiso asistencia_social:fibe:gestionar y pertenece al profesional asignado (BUG-H71-WEB-02 y 08)', async () => {
    const mockAsignadoPropio: EventoAsistenciaSocialItem = {
      ...mockItem,
      estado: 'ASIGNADO',
      asistenteSocialId: '00000000-0000-4000-8000-000000000003',
      asistenteSocialNombre: 'Asistente Social Activo',
    };

    const mockAsignadoOtro: EventoAsistenciaSocialItem = {
      ...mockItem,
      id: '70000000-0000-4000-8000-000000000002',
      codigo: 'AS-2026-0002',
      estado: 'ASIGNADO',
      asistenteSocialId: 'otro-asistente-id',
      asistenteSocialNombre: 'Otro Profesional',
    };

    // Caso 1: Asistente Social SIN permiso asistencia_social:fibe:gestionar -> NO debe ver el botón
    mockRol = 'Asistente Social';
    mockHasPermission = vi.fn((perm: string) => perm === 'asistencia_social:leer');

    vi.spyOn(asistenciaSocialService, 'obtenerEventosAsistenciaSocial').mockResolvedValueOnce({
      data: [mockAsignadoPropio],
      total: 1,
      pagina: 1,
      limite: 10,
      totalPaginas: 1,
    });

    const { unmount } = render(<AsistenciaSocialClient basePath="/gestion/asistente-social" />);

    await waitFor(() => {
      expect(screen.getByText('AS-2026-0001')).toBeDefined();
    });

    expect(screen.queryByRole('button', { name: /Registrar Ficha FIBE/i })).toBeNull();
    unmount();

    // Caso 2: Asistente Social CON permiso -> solo ve el botón en su propio caso, NO en el de otro profesional
    mockHasPermission = vi.fn(
      (perm: string) =>
        perm === 'asistencia_social:leer' || perm === 'asistencia_social:fibe:gestionar'
    );

    vi.spyOn(asistenciaSocialService, 'obtenerEventosAsistenciaSocial').mockResolvedValueOnce({
      data: [mockAsignadoPropio, mockAsignadoOtro],
      total: 2,
      pagina: 1,
      limite: 10,
      totalPaginas: 1,
    });

    render(<AsistenciaSocialClient basePath="/gestion/asistente-social" />);

    await waitFor(() => {
      const botones = screen.getAllByRole('button', { name: /Registrar Ficha FIBE/i });
      expect(botones).toHaveLength(1);
    });
  });

  describe('HU-72 seguridad RBAC y Fail-Closed', () => {
    const usuarioBase = {
      id: 'u-auth-real',
      nombre: 'Andrea Asistente',
      email: 'andrea@valdivia.cl',
      rut: '20.000.000-1',
      rolId: 'r-asistente',
      rolNombre: 'Asistente Social',
      rolCodigo: 'ASISTENTE_SOCIAL',
      permisos: ['asistencia_social:leer'],
      cuadranteId: null,
      cuadranteNombre: null,
    };

    function authValue(overrides: Partial<AuthContextValue> = {}): AuthContextValue {
      return {
        usuario: usuarioBase,
        token: 'jwt',
        cargando: false,
        estaAutenticado: true,
        tienePermiso: (p: string) => usuarioBase.permisos.includes(p),
        tieneAlgunPermiso: (ps: string[]) =>
          ps.some((p) => usuarioBase.permisos.includes(p)),
        login: vi.fn(),
        logout: vi.fn(),
        refrescarPerfil: vi.fn(),
        ...overrides,
      };
    }

    it('oculta Finalizar y Finalizar Caso Social cuando el permiso fue revocado aunque el rol sea Asistente Social', async () => {
      const casoFibe: EventoAsistenciaSocialItem = {
        ...mockItem,
        estado: 'EN_EVALUACION_FIBE',
      };
      vi.spyOn(asistenciaSocialService, 'obtenerEventosAsistenciaSocial').mockResolvedValueOnce({
        data: [casoFibe],
        total: 1,
        pagina: 1,
        limite: 10,
        totalPaginas: 1,
      });

      render(
        <AuthContext.Provider value={authValue()}>
          <AsistenciaSocialClient basePath="/gestion/asistente-social" />
        </AuthContext.Provider>
      );

      await waitFor(() => expect(screen.getByText('AS-2026-0001')).toBeDefined());
      expect(screen.queryByRole('button', { name: /^Finalizar$/i })).toBeNull();

      fireEvent.click(screen.getByRole('button', { name: /Ver Detalle/i }));
      await waitFor(() =>
        expect(screen.getByRole('dialog')).toBeDefined()
      );
      expect(
        screen.queryByRole('button', { name: /Finalizar Caso Social/i })
      ).toBeNull();
    });

    it('deniega Fail-Closed mientras AuthContext está cargando y no consulta la bandeja', () => {
      const spy = vi.spyOn(asistenciaSocialService, 'obtenerEventosAsistenciaSocial');

      render(
        <AuthContext.Provider
          value={authValue({ cargando: true, estaAutenticado: false, usuario: null, token: null })}
        >
          <AsistenciaSocialClient basePath="/gestion/asistente-social" />
        </AuthContext.Provider>
      );

      expect(screen.getByRole('status').textContent).toMatch(/Cargando sesión/i);
      expect(spy).not.toHaveBeenCalled();
      expect(screen.queryByRole('button', { name: /Finalizar/i })).toBeNull();
    });

    it('deniega el acceso cuando no hay sesión autenticada', () => {
      const spy = vi.spyOn(asistenciaSocialService, 'obtenerEventosAsistenciaSocial');

      render(
        <AuthContext.Provider
          value={authValue({
            cargando: false,
            estaAutenticado: false,
            usuario: null,
            token: null,
            tienePermiso: () => true,
          })}
        >
          <AsistenciaSocialClient basePath="/gestion/asistente-social" />
        </AuthContext.Provider>
      );

      expect(screen.getByText(/Acceso Restringido/i)).toBeDefined();
      expect(spy).not.toHaveBeenCalled();
    });

    it('usa el id del usuario autenticado real y no el del perfil simulado', async () => {
      const spy = vi
        .spyOn(asistenciaSocialService, 'obtenerEventosAsistenciaSocial')
        .mockResolvedValueOnce({
          data: [],
          total: 0,
          pagina: 1,
          limite: 10,
          totalPaginas: 1,
        });

      render(
        <AuthContext.Provider value={authValue()}>
          <AsistenciaSocialClient basePath="/gestion/asistente-social" />
        </AuthContext.Provider>
      );

      await waitFor(() =>
        expect(spy).toHaveBeenCalledWith(
          expect.any(Object),
          'u-auth-real'
        )
      );
    });

    it('mantiene actualizado el detalle abierto al llegar FINALIZADO bajo filtro EN_EVALUACION_FIBE', async () => {
      mockSearchParams = new URLSearchParams('estado=EN_EVALUACION_FIBE');
      const casoFibe: EventoAsistenciaSocialItem = {
        ...mockItem,
        estado: 'EN_EVALUACION_FIBE',
      };
      vi.spyOn(asistenciaSocialService, 'obtenerEventosAsistenciaSocial').mockResolvedValueOnce({
        data: [casoFibe],
        total: 1,
        pagina: 1,
        limite: 10,
        totalPaginas: 1,
      });

      render(
        <AuthContext.Provider
          value={authValue({
            tienePermiso: (p: string) =>
              p === 'asistencia_social:leer' ||
              p === 'asistencia_social:fibe:gestionar',
            tieneAlgunPermiso: () => true,
          })}
        >
          <AsistenciaSocialClient basePath="/gestion/asistente-social" />
        </AuthContext.Provider>
      );

      await waitFor(() =>
        expect(screen.getByRole('button', { name: /Ver Detalle/i })).toBeDefined()
      );
      fireEvent.click(screen.getByRole('button', { name: /Ver Detalle/i }));
      await waitFor(() =>
        expect(screen.getByRole('button', { name: /Finalizar Caso Social/i })).toBeDefined()
      );

      act(() => {
        socketHandlers['asistencia_social:actualizada']?.({
          ...casoFibe,
          estado: 'FINALIZADO',
          fechaCierre: '2026-12-14T00:15:00.000Z',
          observacionesCierre: 'Cierre en otra sesión.',
        });
      });

      await waitFor(() => {
        expect(screen.getByText('Finalizado')).toBeDefined();
        expect(screen.getByText(/Cierre del Caso Social/i)).toBeDefined();
        expect(
          screen.queryByRole('button', { name: /Finalizar Caso Social/i })
        ).toBeNull();
      });
    });
  });
});
