import React from 'react';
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

  it('en modo restringido muestra el selector Mis Solicitudes / Recursos Cedidos y consulta rolCuadrante', async () => {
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
});

