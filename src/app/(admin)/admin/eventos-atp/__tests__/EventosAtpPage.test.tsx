import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import '@testing-library/jest-dom/vitest';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import EventosAtpPage from '../page';
import { AuthContext, type AuthContextValue } from '@/context/AuthContext';
import {
  SimulatedSessionContext,
  type SimulatedSessionContextValue,
} from '@/context/SimulatedSessionContext';
import type { UsuarioSimulado } from '@/config/usuariosSimulados';
import * as eventosAtpService from '@/services/eventosAtpService';

vi.mock('next/navigation', () => ({
  usePathname: () => '/admin/eventos-atp',
}));

const socketListeners: Record<string, ((...args: unknown[]) => void)[]> = {};

const mockSocket = {
  connected: true,
  connect: vi.fn(),
  emit: vi.fn(),
  on: vi.fn((event: string, handler: (...args: unknown[]) => void) => {
    if (!socketListeners[event]) socketListeners[event] = [];
    socketListeners[event].push(handler);
    return mockSocket;
  }),
  off: vi.fn((event: string, handler: (...args: unknown[]) => void) => {
    if (socketListeners[event]) {
      socketListeners[event] = socketListeners[event].filter(
        (h) => h !== handler
      );
    }
    return mockSocket;
  }),
  _trigger: (event: string, payload?: unknown) => {
    (socketListeners[event] ?? []).forEach((handler) => handler(payload));
  },
  _clear: () => {
    Object.keys(socketListeners).forEach((key) => delete socketListeners[key]);
  },
};

vi.mock('@/lib/socket/client', () => ({
  getSocket: () => mockSocket,
}));

const mockToastSuccess = vi.fn();
const mockToastWarning = vi.fn();

vi.mock('@/components/ui/Toast', () => ({
  useOptionalToast: () => ({
    showSuccess: mockToastSuccess,
    showWarning: mockToastWarning,
    showError: vi.fn(),
    showInfo: vi.fn(),
  }),
}));

const usuarioAdmin: UsuarioSimulado = {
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
    usuarioActivo: usuarioAdmin,
    setUsuarioActivo: vi.fn(),
    cambiarUsuarioPorId: vi.fn(),
    usuariosDisponibles: [],
    permisos: new Set<string>([
      'eventos_atp:leer',
      'eventos_atp:vincular',
      'eventos_atp:crear',
    ]),
    cargandoPermisos: false,
    refrescarPermisos: vi.fn(),
    hasPermission: vi.fn((perm: string) =>
      ['eventos_atp:leer', 'eventos_atp:vincular', 'eventos_atp:crear'].includes(
        perm
      )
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
        <EventosAtpPage />
      </SimulatedSessionContext.Provider>
    </AuthContext.Provider>
  );
}

const evento = {
  id: '50000000-0000-4000-8000-000000000001',
  codigo: 'ATP-2026-0001',
  nombre: 'Sistema Frontal Mayo 2026',
  descripcion: 'Sistema frontal con precipitaciones intensas.',
  tipoAmenaza: 'METEOROLOGICA' as const,
  nivelAlerta: 'AMARILLA' as const,
  fechaInicio: '2026-05-01T10:00:00.000Z',
  fechaTermino: '2026-05-03T18:00:00.000Z',
  estado: 'ACTIVO' as const,
  cuadrantes: [],
  creadoPorId: '00000000-0000-4000-8000-000000000003',
  creadoEn: '2026-05-01T09:55:00.000Z',
  actualizadoEn: '2026-05-01T09:55:00.000Z',
  totalVinculados: 4,
};

describe('Página de Eventos ATP (H62)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    mockSocket._clear();
    mockToastSuccess.mockClear();
    mockToastWarning.mockClear();
  });

  it('mantiene Fail-Closed durante la hidratación de sesión y no dispara carga temprana', () => {
    const listar = vi.spyOn(eventosAtpService, 'listarEventosAtp');

    const { container } = renderPagina(
      crearSesion({
        isMounted: false,
      })
    );

    expect(container.firstChild).toBeNull();
    expect(listar).not.toHaveBeenCalled();
  });

  it('bloquea el acceso cuando el usuario no tiene permiso para ver Eventos ATP (Fail-Closed)', () => {
    const listar = vi.spyOn(eventosAtpService, 'listarEventosAtp');

    renderPagina(
      crearSesion({
        usuarioActivo: usuarioInformante,
        permisos: new Set<string>(),
        hasPermission: vi.fn(() => false),
      })
    );

    expect(screen.getByText(/Acceso Restringido/i)).toBeInTheDocument();
    expect(listar).not.toHaveBeenCalled();
  });

  it('oculta el botón de creación cuando el usuario posee lectura y vinculación pero no creación', async () => {
    vi.spyOn(eventosAtpService, 'listarEventosAtp').mockResolvedValueOnce({
      exito: true,
      eventos: [evento],
      meta: {
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
        hasNext: false,
        hasPrev: false,
      },
      mensaje: 'ok',
    });

    renderPagina(
      crearSesion({
        usuarioActivo: usuarioEncargado,
        permisos: new Set<string>([
          'eventos_atp:leer',
          'eventos_atp:vincular',
        ]),
        hasPermission: vi.fn((perm: string) =>
          ['eventos_atp:leer', 'eventos_atp:vincular'].includes(perm)
        ),
      })
    );

    expect(await screen.findByText('ATP-2026-0001')).toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: /\+ Nuevo Evento ATP/i })
    ).not.toBeInTheDocument();
  });

  it('autoriza sesión autenticada real desde AuthContext aunque el modo simulado tenga Informante', async () => {
    vi.spyOn(eventosAtpService, 'listarEventosAtp').mockResolvedValueOnce({
      exito: true,
      eventos: [evento],
      meta: {
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
        hasNext: false,
        hasPrev: false,
      },
      mensaje: 'ok',
    });

    renderPagina(
      crearSesion({
        usuarioActivo: usuarioInformante,
        permisos: new Set<string>(),
        hasPermission: vi.fn(() => false),
      }),
      crearAuth({
        estaAutenticado: true,
        cargando: false,
        usuario: {
          id: 'auth-encargado',
          email: 'encargado@valdivia.cl',
          nombre: 'Encargado Real',
          rol: 'ENCARGADO',
          permisos: ['eventos_atp:leer', 'eventos_atp:vincular'],
        },
        tienePermiso: vi.fn((perm: string) =>
          ['eventos_atp:leer', 'eventos_atp:vincular'].includes(perm)
        ),
      })
    );

    expect(await screen.findByText('ATP-2026-0001')).toBeInTheDocument();
    expect(screen.queryByText(/Acceso Restringido/i)).not.toBeInTheDocument();
  });

  it('lista los Eventos ATP con su total de entidades vinculadas', async () => {
    const listar = vi
      .spyOn(eventosAtpService, 'listarEventosAtp')
      .mockResolvedValueOnce({
        exito: true,
        eventos: [evento],
        meta: {
          total: 1,
          page: 1,
          limit: 10,
          totalPages: 1,
          hasNext: false,
          hasPrev: false,
        },
        mensaje: 'ok',
      });

    renderPagina();

    await waitFor(() =>
      expect(screen.getByText('ATP-2026-0001')).toBeInTheDocument()
    );

    expect(listar).toHaveBeenCalledWith(
      expect.objectContaining({ page: 1, limit: 10, estado: 'TODOS' })
    );
    expect(screen.getByText('4')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Ver detalle/i })).toHaveAttribute(
      'href',
      '/admin/eventos-atp/50000000-0000-4000-8000-000000000001'
    );
    expect(
      screen.getByRole('link', { name: /\+ Nuevo Evento ATP/i })
    ).toBeInTheDocument();
  });

  it('muestra el mensaje del servicio cuando el listado falla', async () => {
    vi.spyOn(eventosAtpService, 'listarEventosAtp').mockResolvedValueOnce({
      exito: false,
      eventos: [],
      mensaje: 'Acceso denegado. Se requiere el permiso eventos_atp:leer o el rol Administrador.',
      codigoError: 403,
    });

    renderPagina();

    expect(
      await screen.findByText(/Acceso Restringido/i)
    ).toBeInTheDocument();
  });

  it('muestra solo el error con Reintentar y no un EmptyState falso ante 500', async () => {
    const listar = vi
      .spyOn(eventosAtpService, 'listarEventosAtp')
      .mockResolvedValue({
        exito: false,
        eventos: [],
        mensaje: 'Error interno del servidor.',
        codigoError: 500,
      });

    renderPagina();

    expect(await screen.findByText('Error interno del servidor.')).toBeInTheDocument();
    expect(
      screen.queryByText(/Aún no hay Eventos ATP registrados/i)
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Reintentar/i }));

    await waitFor(() => expect(listar).toHaveBeenCalledTimes(2));
  });

  it('usa la ruta existente del panel de gestión en el acceso denegado', () => {
    renderPagina(
      crearSesion({
        usuarioActivo: usuarioInformante,
        permisos: new Set<string>(),
        hasPermission: vi.fn(() => false),
      })
    );

    const enlace = screen.getByRole('link', {
      name: /Volver al Panel de Administración/i,
    });
    expect(enlace).toHaveAttribute('href', '/gestion');
  });

  it('abre el drawer de resumen al hacer clic en una fila y muestra los contadores', async () => {
    vi.spyOn(eventosAtpService, 'listarEventosAtp').mockResolvedValueOnce({
      exito: true,
      eventos: [evento],
      meta: {
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
        hasNext: false,
        hasPrev: false,
      },
      mensaje: 'ok',
    });
    vi.spyOn(
      eventosAtpService,
      'obtenerResumenEventoAtp'
    ).mockResolvedValueOnce({
      exito: true,
      mensaje: 'ok',
      datos: {
        ...evento,
        contadores: {
          incidentes: 8,
          eventosPrevencion: 3,
          recuperaciones: 2,
          eventosAsistenciaSocial: 1,
          total: 14,
        },
      },
    });

    renderPagina();

    await screen.findByText('ATP-2026-0001');
    fireEvent.click(
      screen.getByRole('row', {
        name: /Ver resumen del Evento ATP ATP-2026-0001/i,
      })
    );

    expect(
      await screen.findByTestId('contador-incidentes')
    ).toHaveTextContent('8');
    expect(await screen.findByTestId('contador-total')).toHaveTextContent('14');
  });

  it('permite al Administrador abrir el modal y confirmar la baja lógica', async () => {
    const listar = vi
      .spyOn(eventosAtpService, 'listarEventosAtp')
      .mockResolvedValue({
        exito: true,
        eventos: [evento],
        meta: {
          total: 1,
          page: 1,
          limit: 10,
          totalPages: 1,
          hasNext: false,
          hasPrev: false,
        },
        mensaje: 'ok',
      });
    const eliminar = vi
      .spyOn(eventosAtpService, 'eliminarEventoAtp')
      .mockResolvedValueOnce({
        id: evento.id,
        codigo: evento.codigo,
        nombre: evento.nombre,
        activo: false,
        eliminadoPorId: '00000000-0000-4000-8000-000000000001',
        eliminadoEn: '2026-12-04T15:30:00.000Z',
      });

    renderPagina();

    await screen.findByText('ATP-2026-0001');
    fireEvent.click(
      screen.getByRole('button', {
        name: /Eliminar el Evento ATP ATP-2026-0001/i,
      })
    );

    expect(
      screen.getByTestId('evento-atp-eliminar-modal')
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: /Sí, dar de baja/i })
    );

    await waitFor(() => {
      expect(eliminar).toHaveBeenCalledWith(evento.id);
    });
    await waitFor(() => {
      expect(listar.mock.calls.length).toBeGreaterThanOrEqual(2);
    });
  });

  it('oculta la acción de eliminación para un usuario sin permiso', async () => {
    vi.spyOn(eventosAtpService, 'listarEventosAtp').mockResolvedValueOnce({
      exito: true,
      eventos: [evento],
      meta: {
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
        hasNext: false,
        hasPrev: false,
      },
      mensaje: 'ok',
    });

    renderPagina(
      crearSesion({
        usuarioActivo: usuarioEncargado,
        permisos: new Set<string>(['eventos_atp:leer']),
        hasPermission: vi.fn(
          (perm: string) => perm === 'eventos_atp:leer'
        ),
      })
    );

    await screen.findByText('ATP-2026-0001');
    expect(
      screen.queryByRole('button', { name: /Eliminar el Evento ATP/i })
    ).not.toBeInTheDocument();
  });

  it('muestra el EmptyState institucional cuando no hay eventos con los filtros', async () => {
    vi.spyOn(eventosAtpService, 'listarEventosAtp').mockResolvedValue({
      exito: true,
      eventos: [],
      meta: {
        total: 0,
        page: 1,
        limit: 10,
        totalPages: 0,
        hasNext: false,
        hasPrev: false,
      },
      mensaje: 'ok',
    });

    renderPagina();

    await waitFor(() =>
      expect(
        screen.getByText(/Aún no hay Eventos ATP registrados/i)
      ).toBeInTheDocument()
    );

    fireEvent.click(screen.getByTestId('btn-toggle-filtros'));
    fireEvent.change(screen.getByLabelText(/Buscar/i), {
      target: { value: 'sin-coincidencias' },
    });

    expect(
      await screen.findByText(/Sin eventos coincidentes/i)
    ).toBeInTheDocument();
  });

  it('BUG-H63-WEB-02: la baja local refresca el listado una sola vez y emite un único toast', async () => {
    const listar = vi
      .spyOn(eventosAtpService, 'listarEventosAtp')
      .mockResolvedValue({
        exito: true,
        eventos: [evento],
        meta: {
          total: 1,
          page: 1,
          limit: 10,
          totalPages: 1,
          hasNext: false,
          hasPrev: false,
        },
        mensaje: 'ok',
      });

    vi.spyOn(eventosAtpService, 'eliminarEventoAtp').mockResolvedValue({
      id: evento.id,
      codigo: evento.codigo,
      nombre: evento.nombre,
      activo: false,
      eliminadoPorId: '00000000-0000-4000-8000-000000000001',
      eliminadoEn: '2026-12-04T15:30:00.000Z',
    });

    renderPagina();

    await screen.findByText('ATP-2026-0001');

    const llamadasIniciales = listar.mock.calls.length;

    fireEvent.click(
      screen.getByRole('button', { name: /Eliminar el Evento ATP/i })
    );
    fireEvent.click(
      await screen.findByRole('button', { name: /Sí, dar de baja/i })
    );

    await waitFor(() => {
      expect(mockToastSuccess).toHaveBeenCalledTimes(1);
    });

    // Un solo refresco del listado tras la baja local.
    await waitFor(() => {
      expect(listar.mock.calls.length).toBe(llamadasIniciales + 1);
    });
    expect(mockToastWarning).not.toHaveBeenCalled();
  });

  it('BUG-H63-WEB-02: el eco propio del socket no genera aviso de otro usuario ni una segunda consulta', async () => {
    const listar = vi
      .spyOn(eventosAtpService, 'listarEventosAtp')
      .mockResolvedValue({
        exito: true,
        eventos: [evento],
        meta: {
          total: 1,
          page: 1,
          limit: 10,
          totalPages: 1,
          hasNext: false,
          hasPrev: false,
        },
        mensaje: 'ok',
      });

    vi.spyOn(eventosAtpService, 'eliminarEventoAtp').mockResolvedValue({
      id: evento.id,
      codigo: evento.codigo,
      nombre: evento.nombre,
      activo: false,
      eliminadoPorId: '00000000-0000-4000-8000-000000000001',
      eliminadoEn: '2026-12-04T15:30:00.000Z',
    });

    renderPagina();

    await screen.findByText('ATP-2026-0001');


    fireEvent.click(
      screen.getByRole('button', { name: /Eliminar el Evento ATP/i })
    );
    fireEvent.click(
      await screen.findByRole('button', { name: /Sí, dar de baja/i })
    );

    await waitFor(() => {
      expect(mockToastSuccess).toHaveBeenCalledTimes(1);
    });

    const llamadasTrasBaja = listar.mock.calls.length;

    // Eco del socket de la propia baja (mismo usuario que elimina).
    await act(async () => {
      mockSocket._trigger('evento_atp:eliminado', {
        id: evento.id,
        codigo: evento.codigo,
        nombre: evento.nombre,
        activo: false,
        eliminadoPorId: '00000000-0000-4000-8000-000000000001',
        eliminadoEn: '2026-12-04T15:30:00.000Z',
      });
    });

    expect(mockToastWarning).not.toHaveBeenCalled();
    expect(mockToastSuccess).toHaveBeenCalledTimes(1);
    expect(listar.mock.calls.length).toBe(llamadasTrasBaja);
  });

  it('BUG-H63-WEB-02: la baja remota informa el motivo y refresca una sola vez', async () => {
    const listar = vi
      .spyOn(eventosAtpService, 'listarEventosAtp')
      .mockResolvedValue({
        exito: true,
        eventos: [evento],
        meta: {
          total: 1,
          page: 1,
          limit: 10,
          totalPages: 1,
          hasNext: false,
          hasPrev: false,
        },
        mensaje: 'ok',
      });

    renderPagina();

    await screen.findByText('ATP-2026-0001');

    const llamadasIniciales = listar.mock.calls.length;

    await act(async () => {
      mockSocket._trigger('evento_atp:eliminado', {
        id: evento.id,
        codigo: evento.codigo,
        nombre: evento.nombre,
        activo: false,
        eliminadoPorId: '00000000-0000-4000-8000-000000000099',
        eliminadoEn: '2026-12-04T15:30:00.000Z',
      });
    });

    await waitFor(() => {
      expect(mockToastWarning).toHaveBeenCalledTimes(1);
    });
    expect(mockToastWarning).toHaveBeenCalledWith(
      expect.stringContaining('otro usuario'),
      expect.any(String)
    );
    expect(mockToastSuccess).not.toHaveBeenCalled();
    expect(listar.mock.calls.length).toBe(llamadasIniciales + 1);
  });

  it('muestra la acción Editar en la tabla para un usuario con permiso eventos_atp:editar (H64)', async () => {
    vi.spyOn(eventosAtpService, 'listarEventosAtp').mockResolvedValueOnce({
      exito: true,
      eventos: [evento],
      meta: {
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
        hasNext: false,
        hasPrev: false,
      },
      mensaje: 'ok',
    });

    renderPagina(
      crearSesion({
        usuarioActivo: usuarioEncargado,
        permisos: new Set<string>(['eventos_atp:leer', 'eventos_atp:editar']),
        hasPermission: vi.fn((perm: string) =>
          ['eventos_atp:leer', 'eventos_atp:editar'].includes(perm)
        ),
      })
    );

    expect(await screen.findByText('ATP-2026-0001')).toBeInTheDocument();
    const enlaceEditar = screen.getByRole('link', {
      name: /Editar el Evento ATP ATP-2026-0001/i,
    });
    expect(enlaceEditar).toHaveAttribute(
      'href',
      `/admin/eventos-atp/${evento.id}/editar`
    );
  });

  it('actualiza el drawer y refresca el listado al recibir evento_atp:actualizado (H64)', async () => {
    const listar = vi
      .spyOn(eventosAtpService, 'listarEventosAtp')
      .mockResolvedValue({
        exito: true,
        eventos: [evento],
        meta: {
          total: 1,
          page: 1,
          limit: 10,
          totalPages: 1,
          hasNext: false,
          hasPrev: false,
        },
        mensaje: 'ok',
      });
    vi.spyOn(
      eventosAtpService,
      'obtenerResumenEventoAtp'
    ).mockResolvedValueOnce({
      exito: true,
      mensaje: 'ok',
      datos: {
        ...evento,
        contadores: {
          incidentes: 8,
          eventosPrevencion: 3,
          recuperaciones: 2,
          eventosAsistenciaSocial: 1,
          total: 14,
        },
      },
    });

    renderPagina();

    await screen.findByText('ATP-2026-0001');
    fireEvent.click(
      screen.getByRole('row', {
        name: /Ver resumen del Evento ATP ATP-2026-0001/i,
      })
    );

    expect(await screen.findByTestId('contador-total')).toHaveTextContent('14');
    expect(
      screen.getByRole('link', { name: /^Editar Evento ATP$/i })
    ).toBeInTheDocument();
    expect(listar).toHaveBeenCalledTimes(1);

    await act(async () => {
      mockSocket._trigger('evento_atp:actualizado', {
        ...evento,
        nombre: 'Sistema Frontal Actualizado',
        estado: 'FINALIZADO',
        actualizadoEn: '2026-05-05T19:00:00.000Z',
      });
    });

    await waitFor(() => expect(listar).toHaveBeenCalledTimes(2));
    expect(
      await screen.findByText('Sistema Frontal Actualizado')
    ).toBeInTheDocument();
    expect(
      within(screen.getByRole('dialog')).getByText('Finalizado')
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: /^Editar Evento ATP$/i })
    ).not.toBeInTheDocument();
    expect(screen.getByTestId('contador-total')).toHaveTextContent('14');
  });
});
