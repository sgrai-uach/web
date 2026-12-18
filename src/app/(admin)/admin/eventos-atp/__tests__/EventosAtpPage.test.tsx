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

const socketMock = vi.hoisted(() => {
  const listeners: Record<string, ((...args: unknown[]) => void)[]> = {};
  const socket = {
    connected: true,
    connect: vi.fn(),
    emit: vi.fn(),
    on: vi.fn((event: string, handler: (...args: unknown[]) => void) => {
      listeners[event] = listeners[event] ?? [];
      listeners[event].push(handler);
      return socket;
    }),
    off: vi.fn((event: string, handler: (...args: unknown[]) => void) => {
      if (listeners[event]) {
        listeners[event] = listeners[event].filter((item) => item !== handler);
      }
      return socket;
    }),
    trigger: (event: string, payload?: unknown) => {
      listeners[event]?.forEach((handler) => handler(payload));
    },
    clear: () => {
      Object.keys(listeners).forEach((event) => delete listeners[event]);
    },
  };
  return socket;
});

vi.mock('@/lib/socket/client', () => ({
  getSocket: () => socketMock,
}));

vi.mock('next/navigation', () => ({
  usePathname: () => '/admin/eventos-atp',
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
  delegaciones: [],
  creadoPorId: '00000000-0000-4000-8000-000000000003',
  creadoEn: '2026-05-01T09:55:00.000Z',
  actualizadoEn: '2026-05-01T09:55:00.000Z',
  totalVinculados: 4,
};

describe('Página de Eventos ATP (H62)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    socketMock.clear();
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
      socketMock.trigger('evento_atp:actualizado', {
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

    fireEvent.change(screen.getByLabelText(/Buscar/i), {
      target: { value: 'sin-coincidencias' },
    });

    expect(
      await screen.findByText(/Sin eventos coincidentes/i)
    ).toBeInTheDocument();
  });
});
