import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { AuthContext, type AuthContextValue } from '@/context/AuthContext';
import {
  SimulatedSessionContext,
  type SimulatedSessionContextValue,
} from '@/context/SimulatedSessionContext';
import type { UsuarioSimulado } from '@/config/usuariosSimulados';
import { getSocket } from '@/lib/socket/client';

const mockObtenerEventoAtp = vi.fn();
const mockVincularEntidadesEventoAtp = vi.fn();
const mockDesvincularEntidadesEventoAtp = vi.fn();
const mockEliminarEventoAtp = vi.fn();
const mockRouterPush = vi.fn();
const mockListarIncidentes = vi.fn();
const mockListarEventosPrevencion = vi.fn();
const mockListarOperativosRecuperacion = vi.fn();
const mockObtenerEventosAsistenciaSocial = vi.fn();
const mockShowSuccess = vi.fn();
const mockShowError = vi.fn();
const mockShowWarning = vi.fn();

vi.mock('next/navigation', () => ({
  useParams: () => ({ id: '50000000-0000-4000-8000-000000000001' }),
  usePathname: () => '/admin/eventos-atp/50000000-0000-4000-8000-000000000001',
  useRouter: () => ({ push: mockRouterPush }),
}));

vi.mock('@/components/ui/Toast', () => ({
  useToast: () => ({
    showSuccess: mockShowSuccess,
    showError: mockShowError,
    showWarning: mockShowWarning,
    showInfo: vi.fn(),
  }),
}));

vi.mock('@/lib/socket/client', () => {
  const listeners: Record<string, ((...args: unknown[]) => void)[]> = {};
  const mockSocket = {
    connected: false,
    connect: vi.fn(() => {
      mockSocket.connected = true;
    }),
    emit: vi.fn(),
    on: vi.fn((event: string, handler: (...args: unknown[]) => void) => {
      if (!listeners[event]) listeners[event] = [];
      listeners[event].push(handler);
      return mockSocket;
    }),
    off: vi.fn((event: string, handler: (...args: unknown[]) => void) => {
      if (listeners[event]) {
        listeners[event] = listeners[event].filter((h) => h !== handler);
      }
      return mockSocket;
    }),
    _trigger: (event: string, payload?: unknown) => {
      if (listeners[event]) {
        listeners[event].forEach((cb) => cb(payload));
      }
    },
    _clear: () => {
      Object.keys(listeners).forEach((k) => delete listeners[k]);
    },
  };
  return { getSocket: () => mockSocket };
});

vi.mock('@/services/eventosAtpService', async (importOriginal) => {
  const actual =
    await importOriginal<typeof import('@/services/eventosAtpService')>();
  return {
    ...actual,
    obtenerEventoAtp: (...args: unknown[]) => mockObtenerEventoAtp(...args),
    vincularEntidadesEventoAtp: (...args: unknown[]) =>
      mockVincularEntidadesEventoAtp(...args),
    desvincularEntidadesEventoAtp: (...args: unknown[]) =>
      mockDesvincularEntidadesEventoAtp(...args),
    eliminarEventoAtp: (...args: unknown[]) => mockEliminarEventoAtp(...args),
  };
});

vi.mock('@/services/incidentesService', () => ({
  listarIncidentes: (...args: unknown[]) => mockListarIncidentes(...args),
}));

vi.mock('@/services/prevencionService', () => ({
  listarEventosPrevencion: (...args: unknown[]) => mockListarEventosPrevencion(...args),
}));

vi.mock('@/services/recuperacionService', () => ({
  listarOperativosRecuperacion: (...args: unknown[]) => mockListarOperativosRecuperacion(...args),
}));

vi.mock('@/services/asistenciaSocialService', () => ({
  obtenerEventosAsistenciaSocial: (...args: unknown[]) =>
    mockObtenerEventosAsistenciaSocial(...args),
}));

import DetalleEventoAtpPage from '../page';

const usuarioAdministrador: UsuarioSimulado = {
  id: '00000000-0000-4000-8000-000000000001',
  nombre: 'Administrador General',
  email: 'admin@valdivia.cl',
  rut: '11.111.111-1',
  rol: 'Administrador',
  esAdmin: true,
};

const usuarioEncargado: UsuarioSimulado = {
  id: '00000000-0000-4000-8000-000000000003',
  nombre: 'Encargado Territorial',
  email: 'encargado@valdivia.cl',
  rut: '33.333.333-3',
  rol: 'Encargado',
  esAdmin: false,
};

const usuarioInformante: UsuarioSimulado = {
  id: '00000000-0000-4000-8000-000000000005',
  nombre: 'Ciudadano Informante',
  email: 'informante@correo.cl',
  rut: '55.555.555-5',
  rol: 'Informante',
  esAdmin: false,
};

function crearSesion(overrides: Partial<SimulatedSessionContextValue> = {}) {
  return {
    usuarioActivo: usuarioEncargado,
    setUsuarioActivo: vi.fn(),
    cambiarUsuarioPorId: vi.fn(),
    usuariosDisponibles: [],
    permisos: new Set<string>([
      'eventos_atp:leer',
      'eventos_atp:vincular',
    ]),
    cargandoPermisos: false,
    refrescarPermisos: vi.fn(),
    hasPermission: vi.fn((perm: string) =>
      ['eventos_atp:leer', 'eventos_atp:vincular'].includes(perm)
    ),
    hasAnyPermission: vi.fn(() => true),
    usuarioDetalleServidor: null,
    isMounted: true,
    ...overrides,
  } as SimulatedSessionContextValue;
}

function crearAuth(overrides: Partial<AuthContextValue> = {}) {
  return {
    usuario: null,
    token: null,
    estaAutenticado: false,
    cargando: false,
    login: vi.fn(),
    logout: vi.fn(),
    tienePermiso: vi.fn(() => false),
    tieneAlgunPermiso: vi.fn(() => false),
    refrescarPerfil: vi.fn(),
    ...overrides,
  } as AuthContextValue;
}

function renderPagina(
  sesion: SimulatedSessionContextValue = crearSesion(),
  auth: AuthContextValue = crearAuth()
) {
  return render(
    <AuthContext.Provider value={auth}>
      <SimulatedSessionContext.Provider value={sesion}>
        <DetalleEventoAtpPage />
      </SimulatedSessionContext.Provider>
    </AuthContext.Provider>
  );
}

function detalleMock(
  estado: 'ACTIVO' | 'FINALIZADO',
  conVinculos = false
) {
  return {
    id: '50000000-0000-4000-8000-000000000001',
    codigo: 'ATP-2026-0001',
    nombre: 'Sistema Frontal Mayo 2026',
    tipoAmenaza: 'METEOROLOGICA',
    nivelAlerta: 'AMARILLA',
    estado,
    descripcion: 'Evento ATP de prueba',
    cuadrantes: [],
    totalVinculados: conVinculos ? 1 : 0,
    vinculos: {
      incidentes: conVinculos
        ? [{ id: 'inc-v-1', codigo: 'INC-001', nombre: 'Anegamiento calle' }]
        : [],
      eventosPrevencion: [],
      recuperaciones: [],
      eventosAsistenciaSocial: [],
    },
  };
}

describe('DetalleEventoAtpPage (H60)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockRouterPush.mockClear();
    const socket = getSocket() as unknown as {
      connected: boolean;
      _clear: () => void;
    };
    socket.connected = false;
    socket._clear();
    mockListarIncidentes.mockResolvedValue({ incidentes: [] });
    mockListarEventosPrevencion.mockResolvedValue({
      data: [],
      meta: { total: 0, page: 1, limit: 100, totalPages: 0, hasNext: false, hasPrev: false },
    });
    mockListarOperativosRecuperacion.mockResolvedValue({
      data: [],
      meta: { total: 0, page: 1, limit: 100, totalPages: 0, hasNext: false, hasPrev: false },
    });
    mockObtenerEventosAsistenciaSocial.mockResolvedValue({
      data: [],
      total: 0,
      pagina: 1,
      limite: 100,
      totalPaginas: 0,
    });
  });

  it('mantiene Fail-Closed durante la carga inicial de sesión', () => {
    const { container } = renderPagina(crearSesion({ isMounted: false }));
    expect(container.firstChild).toBeNull();
    expect(mockObtenerEventoAtp).not.toHaveBeenCalled();
  });

  it('muestra AccesoDenegadoState si el usuario no posee eventos_atp:leer', () => {
    renderPagina(
      crearSesion({
        usuarioActivo: usuarioInformante,
        permisos: new Set<string>(),
        hasPermission: vi.fn(() => false),
      })
    );

    expect(screen.getByText(/Acceso Restringido/i)).toBeInTheDocument();
    expect(mockObtenerEventoAtp).not.toHaveBeenCalled();
  });

  it('permite consultar el detalle con solo eventos_atp:leer sin cargar candidatos ni mostrar controles', async () => {
    mockObtenerEventoAtp.mockResolvedValue({
      exito: true,
      datos: detalleMock('ACTIVO'),
      mensaje: 'ok',
    });

    renderPagina(
      crearSesion({
        permisos: new Set<string>(['eventos_atp:leer']),
        hasPermission: vi.fn((perm: string) => perm === 'eventos_atp:leer'),
      })
    );

    expect(await screen.findByTestId('panel-entidades-vinculadas')).toBeInTheDocument();
    expect(screen.getByTestId('kpi-card-incidente')).toBeInTheDocument();
    expect(
      screen.queryByTestId('panel-entidades-disponibles')
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /Vincular seleccionados/i })
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /Desvincular seleccionados/i })
    ).not.toBeInTheDocument();
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
    expect(mockListarIncidentes).not.toHaveBeenCalled();
    expect(mockListarEventosPrevencion).not.toHaveBeenCalled();
    expect(mockListarOperativosRecuperacion).not.toHaveBeenCalled();
    expect(mockObtenerEventosAsistenciaSocial).not.toHaveBeenCalled();
  });

  it('muestra AccesoDenegadoState cuando el detalle responde 403', async () => {
    mockObtenerEventoAtp.mockResolvedValue({
      exito: false,
      codigoError: 403,
      mensaje: 'Acceso denegado.',
    });

    renderPagina();

    expect(
      await screen.findByText(/Acceso Restringido/i)
    ).toBeInTheDocument();
  });

  it('permite vincular cuando el Evento ATP está ACTIVO', async () => {
    mockObtenerEventoAtp.mockResolvedValue({
      exito: true,
      datos: detalleMock('ACTIVO'),
      mensaje: 'ok',
    });

    renderPagina();

    const botones = await screen.findAllByRole('button', {
      name: /Vincular seleccionados/i,
    });
    expect(botones[0]).toBeDisabled();
    expect(
      screen.queryByText(/no admite nuevas vinculaciones/i)
    ).not.toBeInTheDocument();
  });

  it('bloquea la vinculación y deshabilita checkboxes disponibles cuando el Evento ATP está FINALIZADO', async () => {
    mockObtenerEventoAtp.mockResolvedValue({
      exito: true,
      datos: detalleMock('FINALIZADO', true),
      mensaje: 'ok',
    });
    mockListarIncidentes.mockResolvedValue({
      incidentes: [
        {
          id: 'inc-d-1',
          codigo: 'INC-002',
          tipoAfectacion: 'Caída de árbol',
          eventoAtpId: null,
        },
      ],
    });

    renderPagina();

    await waitFor(() =>
      expect(
        screen.getByText(/no admite nuevas vinculaciones/i)
      ).toBeInTheDocument()
    );

    const cbIncVinculado = screen.getByLabelText(
      'Seleccionar INC-001 para desvincular'
    );
    const cbIncDisponible = screen.getByLabelText(
      'Seleccionar INC-002 para vincular'
    );
    // Checkbox de entidad ya vinculada habilitado para desvincular
    expect(cbIncVinculado).not.toBeDisabled();
    // Checkbox de candidato disponible deshabilitado porque el ATP está FINALIZADO
    expect(cbIncDisponible).toBeDisabled();

    expect(
      screen.getByRole('button', { name: /^Vincular seleccionados/i })
    ).toBeDisabled();
    expect(
      screen.getByRole('button', { name: /^Desvincular seleccionados/i })
    ).toBeDisabled();
  });

  it('permite seleccionar múltiples entidades en lote para vincular y desvincular', async () => {
    mockObtenerEventoAtp.mockResolvedValue({
      exito: true,
      datos: detalleMock('ACTIVO', true),
      mensaje: 'ok',
    });
    mockListarIncidentes.mockResolvedValue({
      incidentes: [
        {
          id: 'inc-d-1',
          codigo: 'INC-002',
          tipoAfectacion: 'Socavón vía',
          eventoAtpId: null,
        },
      ],
    });
    mockListarEventosPrevencion.mockResolvedValue({
      data: [
        {
          id: 'prev-d-1',
          codigo: 'PREV-010',
          nombre: 'Limpieza canal',
          eventoAtpId: null,
        },
      ],
      meta: { total: 1, page: 1, limit: 100, totalPages: 1, hasNext: false, hasPrev: false },
    });
    mockVincularEntidadesEventoAtp.mockResolvedValue({
      eventoAtpId: '50000000-0000-4000-8000-000000000001',
      totalVinculadas: 2,
      reasignadas: [],
      noEncontradas: [],
    });
    mockDesvincularEntidadesEventoAtp.mockResolvedValue({
      eventoAtpId: '50000000-0000-4000-8000-000000000001',
      totalDesvinculadas: 1,
      noDesvinculadas: [],
    });

    renderPagina();

    await screen.findByText(/INC-002/i);

    // Seleccionar candidato incidente en la pestaña actual y luego cambiar a Eventos de prevención
    const cbIncDisponible = screen.getByLabelText(
      'Seleccionar INC-002 para vincular'
    ) as HTMLInputElement;
    fireEvent.click(cbIncDisponible);

    fireEvent.click(screen.getByRole('tab', { name: /Eventos de prevención/i }));
    await screen.findByText(/PREV-010/i);
    const cbPrevDisponible = screen.getByLabelText(
      'Seleccionar PREV-010 para vincular'
    ) as HTMLInputElement;
    fireEvent.click(cbPrevDisponible);

    const btnVincular = screen.getByRole('button', {
      name: /Vincular seleccionados \(2\)/i,
    });
    expect(btnVincular).not.toBeDisabled();

    fireEvent.click(btnVincular);

    await waitFor(() =>
      expect(mockVincularEntidadesEventoAtp).toHaveBeenCalledWith(
        '50000000-0000-4000-8000-000000000001',
        {
          incidenteIds: ['inc-d-1'],
          eventoPrevencionIds: ['prev-d-1'],
        }
      )
    );
    expect(mockShowSuccess).toHaveBeenCalled();

    // Volver a Incidentes y seleccionar entidad vinculada para desvincular
    fireEvent.click(screen.getByRole('tab', { name: /Incidentes/i }));
    const cbIncVinculado = screen.getByLabelText(
      'Seleccionar INC-001 para desvincular'
    ) as HTMLInputElement;
    fireEvent.click(cbIncVinculado);

    const btnDesvincular = screen.getByRole('button', {
      name: /Desvincular seleccionados/i,
    });
    expect(btnDesvincular).not.toBeDisabled();
    fireEvent.click(btnDesvincular);

    await waitFor(() =>
      expect(mockDesvincularEntidadesEventoAtp).toHaveBeenCalledWith(
        '50000000-0000-4000-8000-000000000001',
        {
          incidenteIds: ['inc-v-1'],
        }
      )
    );
  });

  it('oculta los controles de vinculación en estado de error cuando falla obtenerEventoAtp', async () => {
    mockObtenerEventoAtp.mockResolvedValue({
      exito: false,
      mensaje: 'No fue posible obtener el detalle del Evento ATP.',
    });

    renderPagina();

    expect(
      await screen.findByText(/No fue posible obtener el detalle del Evento ATP\./i)
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /^Vincular seleccionados/i })
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /^Desvincular seleccionados/i })
    ).not.toBeInTheDocument();
  });

  it('tolera fallos parciales (403/500) en listados de candidatos mediante Promise.allSettled', async () => {
    mockObtenerEventoAtp.mockResolvedValue({
      exito: true,
      datos: detalleMock('ACTIVO'),
      mensaje: 'ok',
    });
    mockObtenerEventosAsistenciaSocial.mockRejectedValue(new Error('403 Forbidden'));
    mockListarIncidentes.mockResolvedValue({
      incidentes: [
        {
          id: 'inc-ok-1',
          codigo: 'INC-777',
          tipoAfectacion: 'Derrumbe menor',
          eventoAtpId: null,
        },
      ],
    });

    renderPagina();

    expect(await screen.findByText(/INC-777/i)).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        name: /ATP-2026-0001 · Sistema Frontal Mayo 2026/i,
      })
    ).toBeInTheDocument();
  });

  it('suscribe salas WebSocket y recarga el detalle al recibir evento_atp:vinculado', async () => {
    mockObtenerEventoAtp.mockResolvedValue({
      exito: true,
      datos: detalleMock('ACTIVO'),
      mensaje: 'ok',
    });

    renderPagina();

    await screen.findByRole('heading', {
      name: /ATP-2026-0001 · Sistema Frontal Mayo 2026/i,
    });
    expect(mockObtenerEventoAtp).toHaveBeenCalledTimes(1);

    const socket = getSocket() as unknown as {
      emit: ReturnType<typeof vi.fn>;
      _trigger: (event: string, payload?: unknown) => void;
    };

    expect(socket.emit).toHaveBeenCalledWith('join', 'encargado');
    expect(socket.emit).toHaveBeenCalledWith('unirse', 'sala:encargados');

    await act(async () => {
      socket._trigger('evento_atp:vinculado', {
        eventoAtpId: '50000000-0000-4000-8000-000000000001',
      });
    });

    await waitFor(() => {
      expect(mockObtenerEventoAtp).toHaveBeenCalledTimes(2);
    });
  });

  it('muestra la acción de baja solo al Administrador', async () => {
    mockObtenerEventoAtp.mockResolvedValue({
      exito: true,
      datos: detalleMock('ACTIVO'),
      mensaje: 'ok',
    });

    renderPagina(
      crearSesion({ usuarioActivo: usuarioAdministrador })
    );

    expect(
      await screen.findByRole('button', { name: /Eliminar Evento ATP/i })
    ).toBeInTheDocument();
  });

  it('oculta la acción de baja al Encargado sin permiso', async () => {
    mockObtenerEventoAtp.mockResolvedValue({
      exito: true,
      datos: detalleMock('ACTIVO'),
      mensaje: 'ok',
    });

    renderPagina();

    await screen.findByRole('heading', {
      name: /ATP-2026-0001 · Sistema Frontal Mayo 2026/i,
    });

    expect(
      screen.queryByRole('button', { name: /Eliminar Evento ATP/i })
    ).not.toBeInTheDocument();
  });

  it('abre el modal de baja y redirige al listado tras una eliminación exitosa', async () => {
    mockObtenerEventoAtp.mockResolvedValue({
      exito: true,
      datos: detalleMock('ACTIVO'),
      mensaje: 'ok',
    });
    mockEliminarEventoAtp.mockResolvedValue({
      id: '50000000-0000-4000-8000-000000000001',
      codigo: 'ATP-2026-0001',
      nombre: 'Sistema Frontal Mayo 2026',
      activo: false,
      eliminadoPorId: '00000000-0000-4000-8000-000000000001',
      eliminadoEn: '2026-12-04T15:30:00.000Z',
    });

    renderPagina(
      crearSesion({ usuarioActivo: usuarioAdministrador })
    );

    fireEvent.click(
      await screen.findByRole('button', { name: /Eliminar Evento ATP/i })
    );

    expect(
      screen.getByTestId('evento-atp-eliminar-modal')
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: /Sí, dar de baja/i })
    );

    await waitFor(() => {
      expect(mockEliminarEventoAtp).toHaveBeenCalledWith(
        '50000000-0000-4000-8000-000000000001'
      );
      expect(mockRouterPush).toHaveBeenCalledWith('/admin/eventos-atp');
    });
  });

  it('redirige al listado si otro usuario elimina el Evento ATP abierto', async () => {
    mockObtenerEventoAtp.mockResolvedValue({
      exito: true,
      datos: detalleMock('ACTIVO'),
      mensaje: 'ok',
    });

    renderPagina();

    await screen.findByRole('heading', {
      name: /ATP-2026-0001 · Sistema Frontal Mayo 2026/i,
    });

    const socket = getSocket() as unknown as {
      _trigger: (event: string, payload?: unknown) => void;
    };

    await act(async () => {
      socket._trigger('evento_atp:eliminado', {
        id: '50000000-0000-4000-8000-000000000001',
        codigo: 'ATP-2026-0001',
        nombre: 'Sistema Frontal Mayo 2026',
        activo: false,
        eliminadoPorId: '00000000-0000-4000-8000-000000000001',
        eliminadoEn: '2026-12-04T15:30:00.000Z',
      });
    });

    await waitFor(() => {
      expect(mockRouterPush).toHaveBeenCalledWith('/admin/eventos-atp');
    });
  });

  it('BUG-H63-WEB-02: la baja local genera un único aviso de éxito y una única redirección', async () => {
    mockObtenerEventoAtp.mockResolvedValue({
      exito: true,
      datos: detalleMock('ACTIVO'),
      mensaje: 'ok',
    });
    mockEliminarEventoAtp.mockResolvedValue({
      id: '50000000-0000-4000-8000-000000000001',
      codigo: 'ATP-2026-0001',
      nombre: 'Sistema Frontal Mayo 2026',
      activo: false,
      eliminadoPorId: '00000000-0000-4000-8000-000000000001',
      eliminadoEn: '2026-12-04T15:30:00.000Z',
    });

    renderPagina(crearSesion({ usuarioActivo: usuarioAdministrador }));

    fireEvent.click(
      await screen.findByRole('button', { name: /Eliminar Evento ATP/i })
    );
    fireEvent.click(
      screen.getByRole('button', { name: /Sí, dar de baja/i })
    );

    await waitFor(() => {
      expect(mockShowSuccess).toHaveBeenCalledTimes(1);
      expect(mockRouterPush).toHaveBeenCalledTimes(1);
    });

    // El eco del socket de la propia baja no debe duplicar avisos ni redirecciones.
    const socket = getSocket() as unknown as {
      _trigger: (event: string, payload?: unknown) => void;
    };

    await act(async () => {
      socket._trigger('evento_atp:eliminado', {
        id: '50000000-0000-4000-8000-000000000001',
        codigo: 'ATP-2026-0001',
        nombre: 'Sistema Frontal Mayo 2026',
        activo: false,
        eliminadoPorId: '00000000-0000-4000-8000-000000000001',
        eliminadoEn: '2026-12-04T15:30:00.000Z',
      });
    });

    expect(mockShowSuccess).toHaveBeenCalledTimes(1);
    expect(mockShowWarning).not.toHaveBeenCalled();
    expect(mockRouterPush).toHaveBeenCalledTimes(1);
  });

  it('BUG-H63-WEB-02: la baja remota avisa que otro usuario realizó la baja', async () => {
    mockObtenerEventoAtp.mockResolvedValue({
      exito: true,
      datos: detalleMock('ACTIVO'),
      mensaje: 'ok',
    });

    renderPagina(crearSesion({ usuarioActivo: usuarioAdministrador }));

    await screen.findByRole('heading', {
      name: /ATP-2026-0001 · Sistema Frontal Mayo 2026/i,
    });

    const socket = getSocket() as unknown as {
      _trigger: (event: string, payload?: unknown) => void;
    };

    await act(async () => {
      socket._trigger('evento_atp:eliminado', {
        id: '50000000-0000-4000-8000-000000000001',
        codigo: 'ATP-2026-0001',
        nombre: 'Sistema Frontal Mayo 2026',
        activo: false,
        eliminadoPorId: '00000000-0000-4000-8000-000000000099',
        eliminadoEn: '2026-12-04T15:30:00.000Z',
      });
    });

    await waitFor(() => {
      expect(mockShowWarning).toHaveBeenCalledTimes(1);
    });
    expect(mockShowWarning).toHaveBeenCalledWith(
      expect.stringContaining('otro usuario'),
      expect.any(String)
    );
    expect(mockShowSuccess).not.toHaveBeenCalled();
    expect(mockRouterPush).toHaveBeenCalledTimes(1);
  });

  it('muestra el botón Editar Evento ATP solo con permiso y evento ACTIVO (H64)', async () => {
    mockObtenerEventoAtp.mockResolvedValue({
      exito: true,
      datos: detalleMock('ACTIVO'),
      mensaje: 'ok',
    });

    const { unmount } = renderPagina(
      crearSesion({
        permisos: new Set<string>(['eventos_atp:leer', 'eventos_atp:editar']),
        hasPermission: vi.fn(
          (perm: string) =>
            perm === 'eventos_atp:leer' || perm === 'eventos_atp:editar'
        ),
      })
    );

    const enlaceEditar = await screen.findByRole('link', {
      name: /Editar Evento ATP/i,
    });
    expect(enlaceEditar).toHaveAttribute(
      'href',
      '/admin/eventos-atp/50000000-0000-4000-8000-000000000001/editar'
    );
    unmount();

    mockObtenerEventoAtp.mockResolvedValue({
      exito: true,
      datos: detalleMock('FINALIZADO'),
      mensaje: 'ok',
    });

    const finalizado = renderPagina(
      crearSesion({
        permisos: new Set<string>(['eventos_atp:leer', 'eventos_atp:editar']),
        hasPermission: vi.fn(
          (perm: string) =>
            perm === 'eventos_atp:leer' || perm === 'eventos_atp:editar'
        ),
      })
    );

    expect(
      await screen.findByRole('heading', {
        name: /ATP-2026-0001 · Sistema Frontal Mayo 2026/i,
      })
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: /Editar Evento ATP/i })
    ).not.toBeInTheDocument();
    finalizado.unmount();

    mockObtenerEventoAtp.mockResolvedValue({
      exito: true,
      datos: detalleMock('ACTIVO'),
      mensaje: 'ok',
    });

    renderPagina();

    expect(
      await screen.findByRole('heading', {
        name: /ATP-2026-0001 · Sistema Frontal Mayo 2026/i,
      })
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: /Editar Evento ATP/i })
    ).not.toBeInTheDocument();
  });

  it('recarga el detalle y avisa cambio de estado al recibir evento_atp:actualizado (H64)', async () => {
    mockObtenerEventoAtp
      .mockResolvedValueOnce({
        exito: true,
        datos: detalleMock('ACTIVO'),
        mensaje: 'ok',
      })
      .mockResolvedValueOnce({
        exito: true,
        datos: detalleMock('FINALIZADO', true),
        mensaje: 'ok',
      });

    renderPagina(
      crearSesion({
        permisos: new Set<string>(['eventos_atp:leer', 'eventos_atp:editar']),
        hasPermission: vi.fn(
          (perm: string) =>
            perm === 'eventos_atp:leer' || perm === 'eventos_atp:editar'
        ),
      })
    );

    expect(
      await screen.findByRole('heading', {
        name: /ATP-2026-0001 · Sistema Frontal Mayo 2026/i,
      })
    ).toBeInTheDocument();
    expect(mockObtenerEventoAtp).toHaveBeenCalledTimes(1);

    const socket = getSocket() as unknown as {
      _trigger: (event: string, payload?: unknown) => void;
    };

    await act(async () => {
      socket._trigger('evento_atp:actualizado', {
        id: '50000000-0000-4000-8000-000000000001',
        codigo: 'ATP-2026-0001',
        estado: 'FINALIZADO',
      });
    });

    await waitFor(() => {
      expect(mockObtenerEventoAtp).toHaveBeenCalledTimes(2);
    });
    expect(mockShowWarning).toHaveBeenCalledWith(
      expect.stringContaining('Finalizado'),
      'Evento ATP actualizado'
    );
    await waitFor(() => {
      expect(
        screen.queryByRole('link', { name: /Editar Evento ATP/i })
      ).not.toBeInTheDocument();
    });
    expect(
      screen.getByText(/no admite nuevas vinculaciones/i)
    ).toBeInTheDocument();
  });
});
