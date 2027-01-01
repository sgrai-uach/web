import React from 'react';
import '@testing-library/jest-dom/vitest';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, act, fireEvent, waitFor } from '@testing-library/react';
import { ToastProvider, useToast } from '../Toast';
import { AuthContext, type AuthContextValue } from '@/context/AuthContext';
import * as notifService from '@/services/notificacionesOperativasService';
import * as notifBus from '@/lib/notifications/notificacionesBus';

vi.mock('@/services/notificacionesOperativasService', () => ({
  crearNotificacionOperativa: vi.fn(),
}));

function TestConsumer() {
  const { showInfo } = useToast();
  return (
    <button
      type="button"
      onClick={() => {
        showInfo('Incidente INC-948888-846 actualizado a estado En verificación.', 'Actualización de Incidente', {
          codeBadge: 'INC-948888-846',
        });
      }}
    >
      Emitir
    </button>
  );
}

describe('ToastProvider deduplication, progress bar y centro de notificaciones', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('no apila toasts idénticos emitidos de forma repetida', () => {
    render(
      <ToastProvider>
        <TestConsumer />
      </ToastProvider>
    );

    const btn = screen.getByRole('button', { name: 'Emitir' });

    act(() => {
      btn.click();
      btn.click();
      btn.click();
      btn.click();
    });

    const matches = screen.getAllByText('Incidente INC-948888-846 actualizado a estado En verificación.');
    expect(matches).toHaveLength(1);
    expect(notifService.crearNotificacionOperativa).not.toHaveBeenCalled();
  });

  it('formatea priorityBadge de forma legible y renderiza detalles, ícono semántico, acción y barra de progreso', () => {
    const onVerIncidente = vi.fn();

    function RichToastConsumer() {
      const { showWarning } = useToast();
      return (
        <button
          type="button"
          onClick={() => {
            showWarning(
              'La cuadrilla completó la misión en INC-2026-0004.',
              'Cierre de Cuadrilla — Atención Requerida',
              {
                icon: 'cuadrilla',
                codeBadge: 'INC-2026-0004',
                priorityBadge: 'CRITICA',
                dedupKey: 'cierre-cuadrilla:inc-4:rep-4',
                durationMs: 7000,
                details: [
                  { label: 'Estado final del terreno', value: 'Crítico' },
                  { label: 'Horas hombre', value: '4 h' },
                ],
                action: {
                  label: 'Ver incidente',
                  onClick: onVerIncidente,
                },
              }
            );
          }}
        >
          Emitir Cierre
        </button>
      );
    }

    render(
      <ToastProvider>
        <RichToastConsumer />
      </ToastProvider>
    );

    act(() => {
      screen.getByRole('button', { name: 'Emitir Cierre' }).click();
    });

    expect(screen.getByText('Cierre de Cuadrilla — Atención Requerida')).toBeDefined();
    expect(screen.getByText('INC-2026-0004')).toBeDefined();
    expect(screen.getByText('Crítica')).toBeDefined();
    expect(screen.queryByText('CRITICA')).toBeNull();
    expect(screen.getByText('Estado final del terreno:')).toBeDefined();
    expect(screen.getByText('Crítico')).toBeDefined();

    const progressBar = screen.getByTestId('toast-progress-bar');
    expect(progressBar).toHaveStyle({ animationDuration: '7000ms' });
    expect(progressBar).toHaveAttribute('data-paused', 'false');

    act(() => {
      screen.getByRole('button', { name: /Ver incidente/i }).click();
    });
    expect(onVerIncidente).toHaveBeenCalledTimes(1);
  });

  it('pausa la barra de progreso y el temporizador con hover/foco y reanuda al salir', () => {
    vi.useFakeTimers();

    function TimedConsumer() {
      const { showInfo } = useToast();
      return (
        <button
          type="button"
          onClick={() => showInfo('Mensaje con progreso', 'Aviso', { durationMs: 4000 })}
        >
          Disparar
        </button>
      );
    }

    render(
      <ToastProvider>
        <TimedConsumer />
      </ToastProvider>
    );

    act(() => {
      screen.getByRole('button', { name: 'Disparar' }).click();
    });

    const alert = screen.getByRole('alert');
    const progressBar = screen.getByTestId('toast-progress-bar');
    expect(progressBar).toHaveAttribute('data-paused', 'false');

    act(() => {
      vi.advanceTimersByTime(1500);
    });
    expect(screen.getByRole('alert')).toBeInTheDocument();

    fireEvent.mouseEnter(alert);
    expect(screen.getByTestId('toast-progress-bar')).toHaveAttribute('data-paused', 'true');

    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(screen.getByRole('alert')).toBeInTheDocument();

    fireEvent.mouseLeave(alert);
    expect(screen.getByTestId('toast-progress-bar')).toHaveAttribute('data-paused', 'false');

    act(() => {
      vi.advanceTimersByTime(2400);
    });
    expect(screen.getByRole('alert')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(150);
    });
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('pausa por foco del teclado y omite la barra de progreso cuando durationMs es 0', () => {
    vi.useFakeTimers();

    function DualConsumer() {
      const { showToast, showSuccess } = useToast();
      return (
        <div>
          <button
            type="button"
            onClick={() => showSuccess('Persistente', 'Sin cierre', { durationMs: 0 })}
          >
            Persistente
          </button>
          <button
            type="button"
            onClick={() => showToast({ type: 'info', title: 'Foco', message: 'Con foco', durationMs: 2000 })}
          >
            ConFoco
          </button>
        </div>
      );
    }

    render(
      <ToastProvider>
        <DualConsumer />
      </ToastProvider>
    );

    act(() => {
      screen.getByRole('button', { name: 'Persistente' }).click();
    });
    expect(screen.queryByTestId('toast-progress-bar')).not.toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(10000);
    });
    expect(screen.getByText('Sin cierre')).toBeInTheDocument();

    act(() => {
      screen.getByRole('button', { name: 'ConFoco' }).click();
    });
    const alerts = screen.getAllByRole('alert');
    const focoAlert = alerts[1];
    fireEvent.focus(focoAlert);
    expect(screen.getByTestId('toast-progress-bar')).toHaveAttribute('data-paused', 'true');

    fireEvent.blur(focoAlert, { relatedTarget: null });
    expect(screen.getByTestId('toast-progress-bar')).toHaveAttribute('data-paused', 'false');
  });

  it('persiste notificaciones en el Centro de Notificaciones cuando hay sesión autenticada y respeta persistirEnCentro: false', async () => {
    const creadaMock = {
      id: 'notif-toast-1',
      usuarioDestinoId: 'user-1',
      cuadranteId: null,
      tipo: 'TOAST_SUCCESS',
      titulo: 'Recurso creado',
      mensaje: 'Generador agregado.',
      entidadTipo: 'recurso',
      entidadId: '33333333-3333-4333-8333-333333333333',
      metadatos: { origen: 'TOAST_WEB', severidad: 'success' },
      leida: false,
      leidaEn: null,
      creadoEn: '2026-12-31T15:30:00.000Z',
    };
    vi.mocked(notifService.crearNotificacionOperativa).mockResolvedValue(creadaMock);
    const busSpy = vi.spyOn(notifBus, 'emitirNotificacionOperativaLocal');

    const authMock: AuthContextValue = {
      usuario: {
        id: 'user-1',
        rut: '12345678-5',
        nombre: 'Usuario Prueba',
        email: 'prueba@valdivia.cl',
        rolId: 'rol-1',
        rolNombre: 'Administrador',
        rolCodigo: 'ADMIN',
        rolEsGlobal: true,
        cuadranteId: null,
        cuadranteNombre: null,
        permisos: [],
        puedeAccederTerreno: false,
        soloTerreno: false,
        unidadTipo: null,
      },
      token: 'cookie-session',
      estaAutenticado: true,
      cargando: false,
      login: vi.fn(),
      logout: vi.fn(),
      tienePermiso: () => true,
      tieneAlgunPermiso: () => true,
      refrescarPerfil: vi.fn(),
    };

    function AuthToastConsumer() {
      const { showSuccess, showInfo } = useToast();
      return (
        <div>
          <button
            type="button"
            onClick={() =>
              showSuccess('Generador agregado.', 'Recurso creado', {
                entidadTipo: 'recurso',
                entidadId: '33333333-3333-4333-8333-333333333333',
                codeBadge: 'REC-001',
              })
            }
          >
            Persistir
          </button>
          <button
            type="button"
            onClick={() =>
              showInfo('Solo pantalla', 'Efímera', { persistirEnCentro: false })
            }
          >
            NoPersistir
          </button>
        </div>
      );
    }

    render(
      <AuthContext.Provider value={authMock}>
        <ToastProvider>
          <AuthToastConsumer />
        </ToastProvider>
      </AuthContext.Provider>
    );

    act(() => {
      screen.getByRole('button', { name: 'NoPersistir' }).click();
    });
    expect(notifService.crearNotificacionOperativa).not.toHaveBeenCalled();

    act(() => {
      screen.getByRole('button', { name: 'Persistir' }).click();
    });

    await waitFor(() => {
      expect(notifService.crearNotificacionOperativa).toHaveBeenCalledWith(
        expect.objectContaining({
          tipo: 'TOAST_SUCCESS',
          severidad: 'success',
          titulo: 'Recurso creado',
          mensaje: 'Generador agregado.',
          entidadTipo: 'recurso',
          entidadId: '33333333-3333-4333-8333-333333333333',
          metadatos: expect.objectContaining({
            origen: 'TOAST_WEB',
            severidad: 'success',
            codeBadge: 'REC-001',
          }),
        })
      );
    });

    await waitFor(() => {
      expect(busSpy).toHaveBeenCalledWith(creadaMock);
    });
  });
});
