import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { act, render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { listarEventosAtp } from '@/services/eventosAtpService';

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

vi.mock('@/services/eventosAtpService', () => ({
  listarEventosAtp: vi.fn().mockResolvedValue({
    exito: true,
    eventos: [
      { id: '50000000-0000-4000-8000-000000000001', codigo: 'ATP-2026-0001', nombre: 'Frontal' },
      { id: '50000000-0000-4000-8000-000000000002', codigo: 'ATP-2026-0002', nombre: 'Temporal' },
    ],
  }),
}));

import AsistenciaSocialFiltros from '../AsistenciaSocialFiltros';

const propsBase = {
  filtros: { pagina: 1, limite: 10, busqueda: '', estado: 'PENDIENTE' as const },
  onCambiarBusqueda: vi.fn(),
  onCambiarDelegacion: vi.fn(),
  onCambiarPrioridad: vi.fn(),
  onCambiarEstado: vi.fn(),
  onCambiarEventoAtp: vi.fn(),
  onLimpiarFiltros: vi.fn(),
};

describe('AsistenciaSocialFiltros (H60)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(listarEventosAtp).mockClear();
    socketMock.clear();
  });

  it('renderiza el selector de Evento ATP y emite el cambio', async () => {
    render(<AsistenciaSocialFiltros {...propsBase} />);

    const toggle = screen.getByTestId('btn-toggle-filtros');
    if (toggle.getAttribute('aria-expanded') === 'false') fireEvent.click(toggle);
    const trigger = await screen.findByRole('combobox', { name: /Evento ATP/i });
    expect(trigger).toBeInTheDocument();

    fireEvent.click(trigger);
    const opcion = await screen.findByRole('option', {
      name: /ATP-2026-0002 · Temporal/i,
    });
    fireEvent.click(opcion);

    expect(propsBase.onCambiarEventoAtp).toHaveBeenCalledWith(
      '50000000-0000-4000-8000-000000000002'
    );
  });

  it('limpia el filtro cuando se selecciona la opción vacía', async () => {
    render(
      <AsistenciaSocialFiltros
        {...propsBase}
        filtros={{
          ...propsBase.filtros,
          eventoAtpId: '50000000-0000-4000-8000-000000000001',
        }}
      />
    );

    const toggle = screen.getByTestId('btn-toggle-filtros');
    if (toggle.getAttribute('aria-expanded') === 'false') fireEvent.click(toggle);
    const trigger = await screen.findByRole('combobox', { name: /Evento ATP/i });
    fireEvent.click(trigger);
    const opcionVacia = await screen.findByRole('option', {
      name: /Todos los Eventos ATP/i,
    });
    fireEvent.click(opcionVacia);

    expect(propsBase.onCambiarEventoAtp).toHaveBeenCalledWith(undefined);
  });

  it('H64: recarga los Eventos ATP ACTIVO al recibir evento_atp:actualizado', async () => {
    render(<AsistenciaSocialFiltros {...propsBase} />);

    const toggle = screen.getByTestId('btn-toggle-filtros');
    if (toggle.getAttribute('aria-expanded') === 'false') fireEvent.click(toggle);
    await screen.findByRole('combobox', { name: /Evento ATP/i });

    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });
    expect(listarEventosAtp).toHaveBeenCalledTimes(1);
    expect(listarEventosAtp).toHaveBeenCalledWith({
      estado: 'ACTIVO',
      limit: 100,
    });

    await act(async () => {
      socketMock.trigger('evento_atp:actualizado', {
        id: '50000000-0000-4000-8000-000000000001',
        estado: 'FINALIZADO',
      });
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(listarEventosAtp).toHaveBeenCalledTimes(2);
    expect(listarEventosAtp).toHaveBeenLastCalledWith({
      estado: 'ACTIVO',
      limit: 100,
    });
  });

  it('BUG-H63-WEB-03: retira el Evento ATP eliminado en vivo y limpia el filtro de asistencia social', async () => {
    const onCambiarEventoAtp = vi.fn();

    render(
      <AsistenciaSocialFiltros
        {...propsBase}
        onCambiarEventoAtp={onCambiarEventoAtp}
        filtros={{
          ...propsBase.filtros,
          eventoAtpId: '50000000-0000-4000-8000-000000000001',
        }}
      />
    );

    const toggle = screen.getByTestId('btn-toggle-filtros');
    if (toggle.getAttribute('aria-expanded') === 'false') fireEvent.click(toggle);
    await screen.findByRole('combobox', { name: /Evento ATP/i });

    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });

    await act(async () => {
      socketMock.trigger('evento_atp:eliminado', {
        id: '50000000-0000-4000-8000-000000000001',
        codigo: 'ATP-2026-0001',
        nombre: 'Frontal',
        activo: false,
        eliminadoPorId: '00000000-0000-4000-8000-000000000001',
        eliminadoEn: '2026-12-04T15:30:00.000Z',
      });
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(onCambiarEventoAtp).toHaveBeenCalledWith(undefined);
  });
});
