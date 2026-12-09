import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import '@testing-library/jest-dom/vitest';
import { render, screen, waitFor } from '@testing-library/react';
import EditarEventoAtpPage from '../page';
import * as eventosAtpService from '@/services/eventosAtpService';
import type { EventoAtpDetalleCompleto } from '@/types/eventoAtp';

const mockPush = vi.fn();
vi.mock('next/navigation', () => ({
  useParams: () => ({ id: '50000000-0000-4000-8000-000000000001' }),
  usePathname: () => '/admin/eventos-atp/50000000-0000-4000-8000-000000000001/editar',
  useRouter: () => ({ push: mockPush }),
}));

vi.mock('@/hooks/usePermisoEventoAtp', () => ({
  useEstadoSesionEventoAtp: () => ({
    cargandoSesion: false,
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
  default: ({ evento }: { evento: EventoAtpDetalleCompleto }) => (
    <div data-testid="form-editar-mock">Formulario {evento.codigo}</div>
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
    puedeEditarMock.mockReturnValue(true);
    puedeLeerMock.mockReturnValue(true);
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

  it('precarga el evento y renderiza el formulario', async () => {
    render(<EditarEventoAtpPage />);

    await waitFor(() => {
      expect(screen.getByTestId('form-editar-mock')).toHaveTextContent(
        'ATP-2026-0001'
      );
    });
    expect(eventosAtpService.obtenerEventoAtp).toHaveBeenCalledWith(evento.id);
  });

  it('muestra el error 404 cuando el evento no existe', async () => {
    vi.spyOn(eventosAtpService, 'obtenerEventoAtp').mockResolvedValueOnce({
      exito: false,
      mensaje: 'El Evento ATP indicado no existe.',
      codigoError: 404,
    });

    render(<EditarEventoAtpPage />);

    expect(
      await screen.findByText(/El Evento ATP indicado no existe/i)
    ).toBeInTheDocument();
  });
});
