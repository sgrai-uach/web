import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import '@testing-library/jest-dom/vitest';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import EditarEventoAtpPage from '../page';
import * as eventosAtpService from '@/services/eventosAtpService';
import { getSocket } from '@/lib/socket/client';
import type { EventoAtpDetalleCompleto } from '@/types/eventoAtp';

const mockPush = vi.fn();
let mockPathname =
  '/admin/eventos-atp/50000000-0000-4000-8000-000000000001/editar';
const mockCargandoSesion = vi.fn(() => false);

vi.mock('next/navigation', () => ({
  useParams: () => ({ id: '50000000-0000-4000-8000-000000000001' }),
  usePathname: () => mockPathname,
  useRouter: () => ({ push: mockPush }),
}));

vi.mock('@/lib/socket/client', () => {
  const listeners: Record<string, ((...args: unknown[]) => void)[]> = {};
  const mockSocket = {
    connected: true,
    connect: vi.fn(),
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
      listeners[event]?.forEach((handler) => handler(payload));
    },
    _clear: () => {
      Object.keys(listeners).forEach((event) => delete listeners[event]);
    },
  };
  return { getSocket: () => mockSocket };
});

vi.mock('@/hooks/usePermisoEventoAtp', () => ({
  useEstadoSesionEventoAtp: () => ({
    cargandoSesion: mockCargandoSesion(),
    tieneSesion: true,
    userId: '00000000-0000-4000-8000-000000000001',
    rolUsuario: 'Administrador',
  }),
}));

const puedeEditarMock = vi.fn(() => true);
const puedeLeerMock = vi.fn(() => true);

vi.mock('@/hooks/usePuedeEditarEventoAtp', () => ({
  usePuedeEditarEventoAtp: () => puedeEditarMock(),
}));

vi.mock('@/hooks/usePuedeLeerEventoAtp', () => ({
  usePuedeLeerEventoAtp: () => puedeLeerMock(),
}));

vi.mock('@/components/ui/Toast', () => ({
  useToast: () => ({
    showSuccess: vi.fn(),
    showError: vi.fn(),
    showWarning: vi.fn(),
    showInfo: vi.fn(),
  }),
}));

vi.mock('@/components/admin/eventos-atp/EventoAtpEditarForm', () => ({
  default: ({
    evento,
    basePath,
    onUpdated,
  }: {
    evento: EventoAtpDetalleCompleto;
    basePath: string;
    onUpdated: (evento: EventoAtpDetalleCompleto) => void;
  }) => (
    <div data-testid="form-editar-mock">
      <span>Formulario {evento.codigo}</span>
      <span data-testid="form-nombre">{evento.nombre}</span>
      <span data-testid="form-estado">{evento.estado}</span>
      <span data-testid="form-base-path">{basePath}</span>
      <button type="button" onClick={() => onUpdated(evento)}>
        Simular guardado
      </button>
    </div>
  ),
}));

const evento: EventoAtpDetalleCompleto = {
  id: '50000000-0000-4000-8000-000000000001',
  codigo: 'ATP-2026-0001',
  nombre: 'Sistema Frontal Mayo 2026',
  descripcion: 'Sistema frontal con precipitaciones intensas.',
  tipoAmenaza: 'METEOROLOGICA',
  nivelAlerta: 'AMARILLA',
  fechaInicio: '2026-05-01T10:00:00.000Z',
  fechaTermino: '2026-05-03T18:00:00.000Z',
  estado: 'ACTIVO',
  delegaciones: [],
  creadoPorId: '00000000-0000-4000-8000-000000000001',
  creadoEn: '2026-05-01T09:55:00.000Z',
  actualizadoEn: '2026-05-01T09:55:00.000Z',
  vinculos: {
    incidentes: [],
    eventosPrevencion: [],
    recuperaciones: [],
    eventosAsistenciaSocial: [],
  },
  totalVinculados: 0,
};

describe('EditarEventoAtpPage (H64)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockPathname =
      '/admin/eventos-atp/50000000-0000-4000-8000-000000000001/editar';
    mockCargandoSesion.mockReturnValue(false);
    puedeEditarMock.mockReturnValue(true);
    puedeLeerMock.mockReturnValue(true);
    const socket = getSocket() as unknown as {
      connected: boolean;
      _clear: () => void;
    };
    socket.connected = true;
    socket._clear();
    vi.spyOn(eventosAtpService, 'obtenerEventoAtp').mockResolvedValue({
      exito: true,
      datos: evento,
      mensaje: 'ok',
    });
  });

  it('muestra acceso restringido sin permiso de edición', () => {
    puedeEditarMock.mockReturnValue(false);

    render(<EditarEventoAtpPage />);

    expect(
      screen.getByText(/Se requiere el permiso 'eventos_atp:editar'/i)
    ).toBeInTheDocument();
    expect(screen.queryByTestId('form-editar-mock')).not.toBeInTheDocument();
  });

  it('muestra acceso restringido sin permiso eventos_atp:leer y no consulta el evento', async () => {
    puedeLeerMock.mockReturnValue(false);

    render(<EditarEventoAtpPage />);

    expect(
      screen.getByText(/Se requiere el permiso 'eventos_atp:editar'/i)
    ).toBeInTheDocument();
    await act(async () => {
      await Promise.resolve();
    });
    expect(eventosAtpService.obtenerEventoAtp).not.toHaveBeenCalled();
  });

  it('no renderiza contenido ni consulta el evento mientras cargandoSesion es true', async () => {
    mockCargandoSesion.mockReturnValue(true);

    const { container } = render(<EditarEventoAtpPage />);

    expect(container.firstChild).toBeNull();
    await act(async () => {
      await Promise.resolve();
    });
    expect(eventosAtpService.obtenerEventoAtp).not.toHaveBeenCalled();
  });

  it('precarga el evento y renderiza el formulario', async () => {
    render(<EditarEventoAtpPage />);

    await waitFor(() => {
      expect(screen.getByTestId('form-editar-mock')).toHaveTextContent(
        'ATP-2026-0001'
      );
    });
    expect(screen.getByTestId('form-base-path')).toHaveTextContent(
      '/admin/eventos-atp'
    );
    expect(eventosAtpService.obtenerEventoAtp).toHaveBeenCalledWith(evento.id);
  });

  it('muestra el error 404 cuando el evento no existe sin ofrecer Reintentar', async () => {
    vi.spyOn(eventosAtpService, 'obtenerEventoAtp').mockResolvedValueOnce({
      exito: false,
      mensaje: 'El Evento ATP indicado no existe.',
      codigoError: 404,
    });

    render(<EditarEventoAtpPage />);

    expect(
      await screen.findByText(/El Evento ATP indicado no existe/i)
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /Reintentar/i })
    ).not.toBeInTheDocument();
  });

  it('muestra el error 403 sin ofrecer Reintentar', async () => {
    vi.spyOn(eventosAtpService, 'obtenerEventoAtp').mockResolvedValueOnce({
      exito: false,
      mensaje: 'Acceso denegado. Se requiere el permiso eventos_atp:editar.',
      codigoError: 403,
    });

    render(<EditarEventoAtpPage />);

    expect(
      await screen.findByText(/Acceso denegado\. Se requiere el permiso eventos_atp:editar/i)
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /Reintentar/i })
    ).not.toBeInTheDocument();
  });

  it('muestra error 500 con Reintentar y recarga el formulario al reintentar', async () => {
    const spy = vi
      .spyOn(eventosAtpService, 'obtenerEventoAtp')
      .mockResolvedValueOnce({
        exito: false,
        mensaje: 'Error interno del servidor.',
        codigoError: 500,
      })
      .mockResolvedValueOnce({
        exito: true,
        datos: evento,
        mensaje: 'ok',
      });

    render(<EditarEventoAtpPage />);

    expect(
      await screen.findByText('Error interno del servidor.')
    ).toBeInTheDocument();
    const reintentar = screen.getByRole('button', { name: /Reintentar/i });
    fireEvent.click(reintentar);

    expect(await screen.findByTestId('form-editar-mock')).toBeInTheDocument();
    expect(spy).toHaveBeenCalledTimes(2);
  });

  it('usa la ruta /gestion como basePath y redirige al detalle al actualizar', async () => {
    mockPathname =
      '/gestion/admin/eventos-atp/50000000-0000-4000-8000-000000000001/editar';

    render(<EditarEventoAtpPage />);

    expect(await screen.findByTestId('form-editar-mock')).toBeInTheDocument();
    expect(screen.getByTestId('form-base-path')).toHaveTextContent(
      '/gestion/admin/eventos-atp'
    );
    const volver = screen.getByRole('link', {
      name: /Volver al listado de Eventos ATP/i,
    });
    expect(volver).toHaveAttribute('href', '/gestion/admin/eventos-atp');

    fireEvent.click(screen.getByRole('button', { name: /Simular guardado/i }));

    expect(mockPush).toHaveBeenCalledWith(
      `/gestion/admin/eventos-atp/${evento.id}`
    );
  });

  it('muestra aviso y actualiza el formulario ante cierre concurrente por evento_atp:actualizado', async () => {
    render(<EditarEventoAtpPage />);

    expect(await screen.findByTestId('form-editar-mock')).toBeInTheDocument();
    expect(screen.getByTestId('form-estado')).toHaveTextContent('ACTIVO');

    const socket = getSocket() as unknown as {
      _trigger: (event: string, payload?: unknown) => void;
    };

    await act(async () => {
      socket._trigger('evento_atp:actualizado', {
        ...evento,
        nombre: 'Sistema Frontal Actualizado',
        estado: 'FINALIZADO',
        actualizadoEn: '2026-05-05T19:00:00.000Z',
      });
    });

    expect(
      await screen.findByText(/fue finalizado por otro usuario durante tu edición/i)
    ).toBeInTheDocument();
    expect(screen.getByTestId('form-nombre')).toHaveTextContent(
      'Sistema Frontal Actualizado'
    );
    expect(screen.getByTestId('form-estado')).toHaveTextContent('FINALIZADO');
  });

  it('avisa actualización no terminal e ignora payloads de otro Evento ATP', async () => {
    render(<EditarEventoAtpPage />);

    expect(await screen.findByTestId('form-editar-mock')).toBeInTheDocument();

    const socket = getSocket() as unknown as {
      _trigger: (event: string, payload?: unknown) => void;
    };

    await act(async () => {
      socket._trigger('evento_atp:actualizado', {
        ...evento,
        id: '50000000-0000-4000-8000-000000000099',
        nombre: 'Otro Evento',
        estado: 'FINALIZADO',
      });
    });

    expect(
      screen.queryByText(/actualizado por otro usuario|finalizado por otro usuario/i)
    ).not.toBeInTheDocument();
    expect(screen.getByTestId('form-nombre')).toHaveTextContent(
      evento.nombre
    );

    await act(async () => {
      socket._trigger('evento_atp:actualizado', {
        ...evento,
        nombre: 'Sistema Frontal Actualizado',
        estado: 'ACTIVO',
        actualizadoEn: '2026-05-05T19:00:00.000Z',
      });
    });

    expect(
      await screen.findByText(/fue actualizado por otro usuario/i)
    ).toBeInTheDocument();
    expect(screen.getByTestId('form-nombre')).toHaveTextContent(
      'Sistema Frontal Actualizado'
    );
  });
});
