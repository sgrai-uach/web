import React from 'react';
import '@testing-library/jest-dom/vitest';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import NotificacionesBellWidget from '../NotificacionesBellWidget';
import * as notifService from '@/services/notificacionesOperativasService';
import { emitirNotificacionOperativaLocal } from '@/lib/notifications/notificacionesBus';

const mockPush = vi.fn();
const mockShowToast = vi.fn();
const socketListeners = new Map<string, (payload: unknown) => void>();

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

vi.mock('@/components/ui/Toast', () => ({
  useOptionalToast: () => ({
    showToast: mockShowToast,
    showSuccess: vi.fn(),
    showError: vi.fn(),
    showWarning: vi.fn(),
    showInfo: vi.fn(),
    removeToast: vi.fn(),
  }),
}));

vi.mock('@/lib/socket/client', () => ({
  getSocket: () => ({
    connected: true,
    on: vi.fn((event: string, cb: (payload: unknown) => void) => {
      socketListeners.set(event, cb);
    }),
    off: vi.fn((event: string) => {
      socketListeners.delete(event);
    }),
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
    socketListeners.clear();
    vi.mocked(notifService.listarNotificacionesOperativas).mockResolvedValue({
      data: [
        {
          id: 'notif-1',
          usuarioDestinoId: 'user-lider-norte',
          cuadranteId: null,
          tipo: 'SOLICITUD_APOYO_APROBADA',
          titulo: 'Apoyo aprobado SAP-2026-0001',
          mensaje: 'Se asignó Motobomba desde Cuadrante Sur.',
          entidadTipo: 'solicitud_apoyo',
          entidadId: 'sol-1',
          metadatos: { codeBadge: 'SAP-2026-0001' },
          leida: false,
          leidaEn: null,
          creadoEn: '2026-12-29T12:00:00.000Z',
        },
      ],
      totalNoLeidas: 1,
    });
    vi.mocked(notifService.marcarNotificacionOperativaLeida).mockResolvedValue({
      id: 'notif-1',
      usuarioDestinoId: 'user-lider-norte',
      cuadranteId: null,
      tipo: 'SOLICITUD_APOYO_APROBADA',
      titulo: 'Apoyo aprobado SAP-2026-0001',
      mensaje: 'Se asignó Motobomba desde Cuadrante Sur.',
      entidadTipo: 'solicitud_apoyo',
      entidadId: 'sol-1',
      metadatos: { codeBadge: 'SAP-2026-0001' },
      leida: true,
      leidaEn: '2026-12-29T12:05:00.000Z',
      creadoEn: '2026-12-29T12:00:00.000Z',
    });
    vi.mocked(notifService.marcarTodasNotificacionesOperativasLeidas).mockResolvedValue(1);
  });

  it('muestra el contador de no leídas, abre el panel con badge y navega al hacer clic', async () => {
    render(<NotificacionesBellWidget />);

    expect(await screen.findByTestId('notificaciones-badge-count')).toHaveTextContent('1');

    fireEvent.click(screen.getByTestId('notificaciones-bell-btn'));

    expect(await screen.findByText('Apoyo aprobado SAP-2026-0001')).toBeInTheDocument();
    expect(screen.getByText('SAP-2026-0001')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Apoyo aprobado SAP-2026-0001'));

    await waitFor(() => {
      expect(notifService.marcarNotificacionOperativaLeida).toHaveBeenCalledWith('notif-1');
    });
    expect(mockPush).toHaveBeenCalledWith('/gestion/centro-incidentes?vista=apoyo');
  });

  it('usa clases del estándar de cabecera sin estilos inline y permite marcar todas como leídas', async () => {
    render(<NotificacionesBellWidget />);

    const bellBtn = await screen.findByTestId('notificaciones-bell-btn');
    expect(bellBtn).not.toHaveAttribute('style');

    fireEvent.click(bellBtn);
    const marcarTodasBtn = await screen.findByRole('button', { name: /Marcar todas/i });
    fireEvent.click(marcarTodasBtn);

    await waitFor(() => {
      expect(notifService.marcarTodasNotificacionesOperativasLeidas).toHaveBeenCalledTimes(1);
    });
    expect(screen.queryByTestId('notificaciones-badge-count')).not.toBeInTheDocument();
  });

  it('sincroniza notificaciones locales sin duplicar contador cuando luego llegan por Socket.IO', async () => {
    render(<NotificacionesBellWidget />);
    expect(await screen.findByTestId('notificaciones-badge-count')).toHaveTextContent('1');

    const notifLocal = {
      id: 'notif-toast-local-1',
      usuarioDestinoId: 'user-lider-norte',
      cuadranteId: null,
      tipo: 'TOAST_SUCCESS',
      titulo: 'Guardado',
      mensaje: 'Cambios guardados.',
      entidadTipo: null,
      entidadId: null,
      metadatos: { origen: 'TOAST_WEB', severidad: 'success', rutaDestino: '/gestion/dashboard' },
      leida: false,
      leidaEn: null,
      creadoEn: '2026-12-31T15:10:00.000Z',
    };

    fireEvent.click(screen.getByTestId('notificaciones-bell-btn'));
    expect(await screen.findByText('Apoyo aprobado SAP-2026-0001')).toBeInTheDocument();

    act(() => {
      emitirNotificacionOperativaLocal(notifLocal);
    });

    expect(await screen.findByTestId('notificaciones-badge-count')).toHaveTextContent('2');
    expect(mockShowToast).not.toHaveBeenCalled();

    const onSocketNueva = socketListeners.get('notificacion:nueva');
    expect(onSocketNueva).toBeDefined();

    act(() => {
      onSocketNueva?.(notifLocal);
    });

    expect(screen.getByTestId('notificaciones-badge-count')).toHaveTextContent('2');
    expect(mockShowToast).not.toHaveBeenCalled();

    fireEvent.click(await screen.findByText('Guardado'));
    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith('/gestion/dashboard');
    });
  });

  it('muestra toast flotante sin re-persistir cuando llega una notificación de servidor vía Socket.IO', async () => {
    render(<NotificacionesBellWidget />);
    await screen.findByTestId('notificaciones-badge-count');

    const onSocketNueva = socketListeners.get('notificacion:nueva');
    expect(onSocketNueva).toBeDefined();

    act(() => {
      onSocketNueva?.({
        id: 'notif-server-sap-2',
        usuarioDestinoId: 'user-lider-norte',
        cuadranteId: null,
        tipo: 'SOLICITUD_APOYO_RECHAZADA',
        titulo: 'Solicitud rechazada',
        mensaje: 'No hay disponibilidad.',
        entidadTipo: 'solicitud_apoyo',
        entidadId: 'sol-2',
        metadatos: { codeBadge: 'SAP-2026-0002' },
        leida: false,
        leidaEn: null,
        creadoEn: '2026-12-31T15:20:00.000Z',
      });
    });

    expect(mockShowToast).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'warning',
        title: 'Solicitud rechazada',
        message: 'No hay disponibilidad.',
        persistirEnCentro: false,
        dedupKey: 'notif-op:notif-server-sap-2',
        codeBadge: 'SAP-2026-0002',
      })
    );
    expect(screen.getByTestId('notificaciones-badge-count')).toHaveTextContent('2');
  });

  it('renderiza el panel en document.body mediante Portal con clase popoverPortal sobre la barra lateral', async () => {
    const { container } = render(<NotificacionesBellWidget />);
    await screen.findByTestId('notificaciones-badge-count');

    fireEvent.click(screen.getByTestId('notificaciones-bell-btn'));

    const dropdown = await screen.findByTestId('notificaciones-dropdown');
    expect(dropdown.parentElement).toBe(document.body);
    expect(container.contains(dropdown)).toBe(false);
    expect(dropdown.className).toContain('popoverPortal');

    fireEvent.mouseDown(dropdown);
    expect(screen.getByTestId('notificaciones-dropdown')).toBeInTheDocument();
  });
});
