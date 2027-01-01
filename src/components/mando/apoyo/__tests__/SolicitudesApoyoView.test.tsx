import React from 'react';
import '@testing-library/jest-dom/vitest';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { SolicitudesApoyoView } from '../SolicitudesApoyoView';
import * as solicitudesService from '@/services/solicitudesApoyoService';
import type { SolicitudApoyoDTO } from '@/types/solicitudApoyo';

vi.mock('@/services/solicitudesApoyoService', () => ({
  listarSolicitudesApoyo: vi.fn(),
  obtenerCandidatosSolicitud: vi.fn(),
  aprobarSolicitudApoyo: vi.fn(),
  rechazarSolicitudApoyo: vi.fn(),
  cerrarSolicitudApoyo: vi.fn(),
}));

const solicitudPendiente: SolicitudApoyoDTO = {
  id: 'sol-1',
  codigo: 'SAP-2026-0001',
  incidenteId: 'inc-1',
  incidenteCodigo: 'INC-2026-0010',
  incidenteTipoAfectacion: 'Anegamiento',
  cuadranteSolicitanteId: 'cuad-norte',
  cuadranteSolicitanteNombre: 'Cuadrante Norte',
  solicitadoPorId: 'user-norte',
  solicitadoPorNombre: 'Líder Norte',
  claseRecurso: 'Maquinaria',
  tipoRecurso: 'Motobomba',
  cantidadSolicitada: 1,
  urgencia: 'ALTA',
  duracionEstimadaHoras: 6,
  justificacion: 'Urgente',
  estado: 'PENDIENTE',
  gestionadoPorId: null,
  gestionadoPorNombre: null,
  motivoRechazo: null,
  observacionCierre: null,
  gestionadoEn: null,
  cerradoEn: null,
  creadoEn: '2026-12-29T18:00:00.000Z',
  actualizadoEn: '2026-12-29T18:00:00.000Z',
  asignaciones: [],
};

describe('SolicitudesApoyoView', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(solicitudesService.listarSolicitudesApoyo).mockResolvedValue({
      data: [solicitudPendiente],
      meta: { total: 1, page: 1, limit: 50, totalPages: 1 },
    });
  });

  it('en modo restringido oculta Mis Solicitudes / Recursos Cedidos mientras el filtro está colapsado y consulta rolCuadrante al desplegar', async () => {
    render(
      <SolicitudesApoyoView
        puedeGestionar={false}
        puedeCrear
        esRestringidoACuadrante
        onAbrirSolicitar={vi.fn()}
      />
    );

    await waitFor(() => {
      expect(solicitudesService.listarSolicitudesApoyo).toHaveBeenCalledWith(
        expect.objectContaining({ rolCuadrante: 'SOLICITANTE' })
      );
    });

    const toggleBtn = screen.getByTestId('btn-toggle-filtros');
    expect(toggleBtn).toHaveTextContent('Filtros de Solicitudes de Apoyo');
    expect(toggleBtn).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('button', { name: /Mis Solicitudes/i })).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /Recursos Cedidos Temporalmente/i })
    ).not.toBeInTheDocument();

    fireEvent.click(toggleBtn);
    expect(toggleBtn).toHaveAttribute('aria-expanded', 'true');

    expect(screen.getByRole('button', { name: /Mis Solicitudes/i })).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Recursos Cedidos Temporalmente/i })
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Evaluar y Resolver/i })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Recursos Cedidos Temporalmente/i }));

    await waitFor(() => {
      expect(solicitudesService.listarSolicitudesApoyo).toHaveBeenLastCalledWith(
        expect.objectContaining({ rolCuadrante: 'CEDENTE' })
      );
    });
  });

  it('en modo gestor muestra Evaluar y Resolver y oculta selector de rol de cuadrante', async () => {
    render(
      <SolicitudesApoyoView
        puedeGestionar
        puedeCrear={false}
        esRestringidoACuadrante={false}
      />
    );

    expect(await screen.findByRole('button', { name: /Evaluar y Resolver/i })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Mis Solicitudes/i })).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /Recursos Cedidos Temporalmente/i })
    ).not.toBeInTheDocument();
    expect(solicitudesService.listarSolicitudesApoyo).toHaveBeenCalledWith(
      expect.objectContaining({ rolCuadrante: 'TODOS' })
    );
  });

  it('renderiza la tabla estándar sin estilos inline en table y soporta filtros en FilterBar', async () => {
    render(
      <SolicitudesApoyoView
        puedeGestionar
        puedeCrear={false}
        esRestringidoACuadrante={false}
      />
    );

    const table = await screen.findByRole('table', { name: /Listado de solicitudes de apoyo/i });
    expect(table).not.toHaveAttribute('style');
    expect(screen.getByText('SAP-2026-0001')).toBeInTheDocument();
    expect(screen.getByText('Cuadrante Norte')).toBeInTheDocument();

    const toggleBtn = screen.getByTestId('btn-toggle-filtros');
    expect(toggleBtn).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(toggleBtn);
    expect(toggleBtn).toHaveAttribute('aria-expanded', 'true');

    expect(screen.getByLabelText('Buscar solicitudes de apoyo')).toBeInTheDocument();
    expect(screen.getByLabelText('Filtrar por estado de solicitud')).toBeInTheDocument();
    expect(screen.getByLabelText('Filtrar por urgencia de solicitud')).toBeInTheDocument();
  });

  it('muestra EmptyState cuando no hay resultados y Pagination cuando existen múltiples páginas', async () => {
    vi.mocked(solicitudesService.listarSolicitudesApoyo).mockResolvedValueOnce({
      data: [],
      meta: { total: 0, page: 1, limit: 20, totalPages: 1 },
    });

    render(
      <SolicitudesApoyoView
        puedeGestionar
        puedeCrear
        esRestringidoACuadrante={false}
        onAbrirSolicitar={vi.fn()}
      />
    );

    expect(await screen.findByText('No se encontraron solicitudes de apoyo')).toBeInTheDocument();

    vi.mocked(solicitudesService.listarSolicitudesApoyo).mockResolvedValueOnce({
      data: [solicitudPendiente],
      meta: { total: 25, page: 1, limit: 20, totalPages: 2 },
    });

    fireEvent.click(screen.getByRole('button', { name: /Actualizar/i }));

    expect(await screen.findByRole('navigation', { name: /Paginación/i })).toBeInTheDocument();
    expect(screen.getByText(/Pág\. 1 de 2/i)).toBeInTheDocument();
  });
});

