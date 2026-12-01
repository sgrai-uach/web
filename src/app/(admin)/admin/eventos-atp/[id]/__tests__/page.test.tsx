import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';

const mockObtenerEventoAtp = vi.fn();
const mockListarIncidentes = vi.fn();
const mockListarEventosPrevencion = vi.fn();
const mockListarOperativosRecuperacion = vi.fn();
const mockObtenerEventosAsistenciaSocial = vi.fn();

vi.mock('next/navigation', () => ({
  useParams: () => ({ id: '50000000-0000-4000-8000-000000000001' }),
  usePathname: () => '/admin/eventos-atp/50000000-0000-4000-8000-000000000001',
}));

vi.mock('@/context/SimulatedSessionContext', () => ({
  useSimulatedSession: () => ({
    usuarioActivo: {
      id: '00000000-0000-4000-8000-000000000003',
      rol: 'Encargado',
      esAdmin: false,
    },
  }),
}));

vi.mock('@/hooks/usePuedeVincularEventoAtp', () => ({
  usePuedeVincularEventoAtp: () => true,
}));

vi.mock('@/hooks/usePuedeCrearEventoAtp', () => ({
  usePuedeCrearEventoAtp: () => true,
}));

vi.mock('@/components/ui/Toast', () => ({
  useToast: () => ({ showSuccess: vi.fn(), showError: vi.fn() }),
}));

vi.mock('@/services/eventosAtpService', () => ({
  obtenerEventoAtp: (...args: unknown[]) => mockObtenerEventoAtp(...args),
  vincularEntidadesEventoAtp: vi.fn(),
  desvincularEntidadesEventoAtp: vi.fn(),
}));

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

function detalleMock(estado: 'ACTIVO' | 'FINALIZADO') {
  return {
    id: '50000000-0000-4000-8000-000000000001',
    codigo: 'ATP-2026-0001',
    nombre: 'Sistema Frontal Mayo 2026',
    tipoAmenaza: 'METEOROLOGICA',
    nivelAlerta: 'AMARILLA',
    estado,
    descripcion: 'Evento ATP de prueba',
    delegaciones: [],
    totalVinculados: 0,
    vinculos: {
      incidentes: [],
      eventosPrevencion: [],
      recuperaciones: [],
      eventosAsistenciaSocial: [],
    },
  };
}

describe('DetalleEventoAtpPage (H60)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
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

  it('permite vincular cuando el Evento ATP está ACTIVO', async () => {
    mockObtenerEventoAtp.mockResolvedValue({
      exito: true,
      datos: detalleMock('ACTIVO'),
      mensaje: 'ok',
    });

    render(<DetalleEventoAtpPage />);

    const botones = await screen.findAllByRole('button', {
      name: /Vincular seleccionados/i,
    });
    expect(botones[0]).toBeDisabled();
    expect(
      screen.queryByText(/no admite nuevas vinculaciones/i)
    ).not.toBeInTheDocument();
  });

  it('bloquea la vinculación cuando el Evento ATP está FINALIZADO', async () => {
    mockObtenerEventoAtp.mockResolvedValue({
      exito: true,
      datos: detalleMock('FINALIZADO'),
      mensaje: 'ok',
    });

    render(<DetalleEventoAtpPage />);

    await waitFor(() =>
      expect(
        screen.getByText(/no admite nuevas vinculaciones/i)
      ).toBeInTheDocument()
    );
    expect(
      screen.getAllByRole('button', { name: /Vincular seleccionados/i })[0]
    ).toBeDisabled();
    expect(
      screen.getAllByRole('button', { name: /Desvincular seleccionados/i })[0]
    ).toBeDisabled();
  });
});
