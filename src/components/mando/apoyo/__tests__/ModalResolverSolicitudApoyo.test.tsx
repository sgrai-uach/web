import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ModalResolverSolicitudApoyo } from '../ModalResolverSolicitudApoyo';
import * as solicitudesService from '@/services/solicitudesApoyoService';
import type { SolicitudApoyoDTO } from '@/types/solicitudApoyo';

vi.mock('@/services/solicitudesApoyoService', () => ({
  obtenerCandidatosSolicitud: vi.fn(),
  aprobarSolicitudApoyo: vi.fn(),
  rechazarSolicitudApoyo: vi.fn(),
}));

const solicitudMock: SolicitudApoyoDTO = {
  id: 'sol-1',
  codigo: 'SAP-2026-0001',
  incidenteId: 'inc-1',
  incidenteCodigo: 'INC-2026-0010',
  cuadranteSolicitanteId: 'cuad-norte',
  cuadranteSolicitanteNombre: 'Cuadrante Norte',
  solicitadoPorId: 'user-norte',
  solicitadoPorNombre: 'Líder Norte',
  claseRecurso: 'Maquinaria',
  tipoRecurso: 'Motobomba',
  cantidadSolicitada: 1,
  urgencia: 'CRITICA',
  duracionEstimadaHoras: 6,
  justificacion: 'Anegamiento severo',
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

describe('ModalResolverSolicitudApoyo', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(solicitudesService.obtenerCandidatosSolicitud).mockResolvedValue({
      solicitud: solicitudMock,
      cuadrantes: [
        {
          cuadranteId: 'cuad-sur',
          cuadranteNombre: 'Cuadrante Sur',
          esBodegaCentral: false,
          incidentesActivos: 1,
          incidentesCriticos: 0,
          misionesActivas: 1,
          cuadrillasEnMision: 0,
          cuadrillasTotales: 2,
          nivelCarga: 'BAJA',
          distanciaPromedioKm: 2.4,
          recursos: [
            {
              id: 'rec-sur-1',
              nombre: 'Motobomba Sur 01',
              clase: 'Maquinaria',
              tipoRecurso: 'Motobomba',
              esIndividual: true,
              esConsumible: false,
              estado: 'DISPONIBLE',
              cantidadInventario: 1,
              cantidadEnUso: 0,
              cantidadDisponible: 1,
              distanciaKm: 2.4,
              coincidencia: 'EXACTA',
            },
          ],
        },
      ],
    });
  });

  it('muestra urgencia formateada (sin enum crudo), carga activa y distancia', async () => {
    render(
      <ModalResolverSolicitudApoyo
        isOpen
        solicitudId="sol-1"
        onClose={vi.fn()}
        onSuccess={vi.fn()}
      />
    );

    expect(await screen.findByText('Motobomba Sur 01')).toBeInTheDocument();
    expect(screen.getByText('Crítica')).toBeInTheDocument();
    expect(screen.queryByText(/^CRITICA$/)).not.toBeInTheDocument();
    expect(screen.getByText('Carga baja')).toBeInTheDocument();
    expect(screen.getAllByText(/2\.4 km/).length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText(/1 incidentes activos/i)).toBeInTheDocument();
  });

  it('aprueba la solicitud asignando el recurso seleccionado', async () => {
    const onSuccess = vi.fn();
    const onClose = vi.fn();
    vi.mocked(solicitudesService.aprobarSolicitudApoyo).mockResolvedValue({
      ...solicitudMock,
      estado: 'APROBADA',
    });

    render(
      <ModalResolverSolicitudApoyo
        isOpen
        solicitudId="sol-1"
        onClose={onClose}
        onSuccess={onSuccess}
      />
    );

    const checkbox = await screen.findByRole('checkbox');
    fireEvent.click(checkbox);
    fireEvent.click(screen.getByRole('button', { name: /Aprobar y Asignar \(1\)/i }));

    await waitFor(() => {
      expect(solicitudesService.aprobarSolicitudApoyo).toHaveBeenCalledWith('sol-1', {
        asignaciones: [{ recursoId: 'rec-sur-1', cantidad: 1 }],
        observacion: null,
      });
    });
    expect(onSuccess).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('bloquea confirmación de rechazo si el motivo tiene menos de 10 caracteres y permite rechazar con motivo válido', async () => {
    const onSuccess = vi.fn();
    vi.mocked(solicitudesService.rechazarSolicitudApoyo).mockResolvedValue({
      ...solicitudMock,
      estado: 'RECHAZADA',
      motivoRechazo: 'Sin stock disponible en otros sectores',
    });

    render(
      <ModalResolverSolicitudApoyo
        isOpen
        solicitudId="sol-1"
        onClose={vi.fn()}
        onSuccess={onSuccess}
      />
    );

    await screen.findByText('Motobomba Sur 01');
    fireEvent.click(screen.getByRole('button', { name: /Rechazar con Motivo/i }));

    const btnConfirmar = screen.getByRole('button', { name: /Confirmar Rechazo/i });
    const textarea = screen.getByLabelText(/Motivo del Rechazo/i);

    fireEvent.change(textarea, { target: { value: 'corto' } });
    expect(btnConfirmar).toBeDisabled();

    fireEvent.change(textarea, {
      target: { value: 'Sin stock disponible en otros sectores' },
    });
    expect(btnConfirmar).not.toBeDisabled();
    fireEvent.click(btnConfirmar);

    await waitFor(() => {
      expect(solicitudesService.rechazarSolicitudApoyo).toHaveBeenCalledWith(
        'sol-1',
        'Sin stock disponible en otros sectores'
      );
    });
    expect(onSuccess).toHaveBeenCalledTimes(1);
  });
});

