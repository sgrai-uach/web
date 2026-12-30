import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import NotificacionesBellWidget from '../NotificacionesBellWidget';
import * as notifService from '@/services/notificacionesOperativasService';

const mockPush = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush }),
}));

vi.mock('@/context/AuthContext', () => ({
  useAuth: () => ({
    usuario: {
      id: 'user-lider-norte',
      nombre: 'Líder Norte',
      email: 'lider.norte@valdivia.cl',
    },
    estaAutenticado: true,
  }),
}));

vi.mock('@/lib/socket/client', () => ({
  getSocket: () => ({
    connected: true,
    on: vi.fn(),
    off: vi.fn(),
    emit: vi.fn(),
  }),
}));

vi.mock('@/lib/socket/roomManager', () => ({
  suscribirSalasSocket: () => vi.fn(),
}));

vi.mock('@/services/notificacionesOperativasService', () => ({
  listarNotificacionesOperativas: vi.fn(),
  marcarNotificacionOperativaLeida: vi.fn(),
  marcarTodasNotificacionesOperativasLeidas: vi.fn(),
}));

describe('NotificacionesBellWidget', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(notifService.listarNotificacionesOperativas).mockResolvedValue({
      data: [
        {
          id: 'notif-1',
          tipo: 'SOLICITUD_APOYO_APROBADA',
          titulo: 'Apoyo aprobado SAP-2026-0001',
          mensaje: 'Se asignó Motobomba desde Cuadrante Sur.',
          entidadTipo: 'solicitud_apoyo',
          entidadId: 'sol-1',
          leida: false,
          creadoEn: '2026-12-29T12:00:00.000Z',
        },
      ],
      totalNoLeidas: 1,
    });
    vi.mocked(notifService.marcarNotificacionOperativaLeida).mockResolvedValue();
    vi.mocked(notifService.marcarTodasNotificacionesOperativasLeidas).mockResolvedValue();
  });

  it('muestra el contador de no leídas, abre el panel y navega al hacer clic', async () => {
    render(<NotificacionesBellWidget />);

    expect(await screen.findByTestId('notificaciones-badge-count')).toHaveTextContent('1');

    fireEvent.click(screen.getByTestId('notificaciones-bell-btn'));

    expect(await screen.findByText('Apoyo aprobado SAP-2026-0001')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Apoyo aprobado SAP-2026-0001'));

    await waitFor(() => {
      expect(notifService.marcarNotificacionOperativaLeida).toHaveBeenCalledWith('notif-1');
    });
    expect(mockPush).toHaveBeenCalledWith('/gestion/centro-incidentes?vista=apoyo');
  });
});
