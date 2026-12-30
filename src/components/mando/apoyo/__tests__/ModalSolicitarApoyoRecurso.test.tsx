import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ModalSolicitarApoyoRecurso } from '../ModalSolicitarApoyoRecurso';
import * as solicitudesService from '@/services/solicitudesApoyoService';
import type { IncidenteResumen } from '@/services/incidentesService';

vi.mock('@/services/solicitudesApoyoService', () => ({
  obtenerCatalogoRecursosApoyo: vi.fn(),
  crearSolicitudApoyo: vi.fn(),
}));

const incidenteMock: IncidenteResumen = {
  id: 'inc-norte-1',
  codigo: 'INC-2026-0101',
  codigoSeguimiento: '0101',
  tipoAfectacion: 'Anegamiento',
  descripcion: 'Agua en calzada',
  direccion: 'Av. Ramón Picarte 1200',
  latitud: -39.814,
  longitud: -73.245,
  estado: 'DERIVADO_CUADRANTE',
  prioridad: 'ALTA',
  requiereAsistenciaSocial: false,
  fuenteOrigen: 'LLAMADA_TELEFONICA',
  informanteNombre: 'Juan Pérez',
  cuadranteNombre: 'Cuadrante Norte',
  totalMisiones: 0,
  eventoAtpId: null,
  verificado: false,
  cuadrillaAceptada: false,
  apoyoSolicitado: false,
  requiereCuadrillaAdicional: false,
  creadoEn: '2026-12-29T12:00:00.000Z',
  actualizadoEn: '2026-12-29T12:00:00.000Z',
};

describe('ModalSolicitarApoyoRecurso', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(solicitudesService.obtenerCatalogoRecursosApoyo).mockResolvedValue([
      {
        clase: 'Maquinaria',
        tipos: [
          {
            tipoRecurso: 'Motobomba',
            esConsumible: false,
            cantidadTotal: 3,
            cantidadDisponible: 2,
          },
        ],
      },
      {
        clase: 'Insumos',
        tipos: [
          {
            tipoRecurso: 'Sacos de arena',
            esConsumible: true,
            cantidadTotal: 500,
            cantidadDisponible: 200,
          },
        ],
      },
    ]);
  });

  it('valida campos requeridos antes de enviar la solicitud', async () => {
    render(
      <ModalSolicitarApoyoRecurso
        isOpen
        onClose={vi.fn()}
        incidentesActivos={[incidenteMock]}
      />
    );

    await waitFor(() =>
      expect(solicitudesService.obtenerCatalogoRecursosApoyo).toHaveBeenCalled()
    );

    fireEvent.click(screen.getByRole('button', { name: /Enviar Solicitud/i }));
    expect(
      await screen.findByText(/Seleccione el incidente asociado a la solicitud/i)
    ).toBeInTheDocument();
    expect(solicitudesService.crearSolicitudApoyo).not.toHaveBeenCalled();
  });

  it('envía una solicitud sin selector de cuadrante de origen y llama onSuccess', async () => {
    const onSuccess = vi.fn();
    const onClose = vi.fn();

    vi.mocked(solicitudesService.crearSolicitudApoyo).mockResolvedValue({
      id: 'sol-1',
      codigo: 'SAP-2026-0001',
      incidenteId: 'inc-norte-1',
      incidenteCodigo: 'INC-2026-0101',
      cuadranteSolicitanteId: 'cuad-norte',
      cuadranteSolicitanteNombre: 'Cuadrante Norte',
      solicitadoPorId: 'user-1',
      solicitadoPorNombre: 'Líder Norte',
      claseRecurso: 'Maquinaria',
      tipoRecurso: 'Motobomba',
      cantidadSolicitada: 2,
      urgencia: 'ALTA',
      duracionEstimadaHoras: 6,
      justificacion: 'Se requieren bombas adicionales',
      estado: 'PENDIENTE',
      gestionadoPorId: null,
      gestionadoPorNombre: null,
      motivoRechazo: null,
      observacionCierre: null,
      gestionadoEn: null,
      cerradoEn: null,
      creadoEn: '2026-12-29T12:00:00.000Z',
      actualizadoEn: '2026-12-29T12:00:00.000Z',
      asignaciones: [],
    });

    render(
      <ModalSolicitarApoyoRecurso
        isOpen
        onClose={onClose}
        incidentePreseleccionadoId="inc-norte-1"
        incidentesActivos={[incidenteMock]}
        onSuccess={onSuccess}
      />
    );

    await waitFor(() =>
      expect(solicitudesService.obtenerCatalogoRecursosApoyo).toHaveBeenCalled()
    );

    // No debe haber selector manual de cuadrante de origen
    expect(screen.queryByLabelText(/Cuadrante de Origen/i)).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Clase de Recurso/i), {
      target: { value: 'Maquinaria' },
    });
    fireEvent.change(screen.getByLabelText(/Tipo de Recurso/i), {
      target: { value: 'Motobomba' },
    });
    fireEvent.change(screen.getByLabelText(/Cantidad/i), {
      target: { value: '2' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Enviar Solicitud/i }));

    await waitFor(() => {
      expect(solicitudesService.crearSolicitudApoyo).toHaveBeenCalledWith(
        expect.objectContaining({
          incidenteId: 'inc-norte-1',
          claseRecurso: 'Maquinaria',
          tipoRecurso: 'Motobomba',
          cantidadSolicitada: 2,
          urgencia: 'ALTA',
        })
      );
    });

    expect(onSuccess).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('exige duración estimada en horas para equipos retornables cuando el campo queda vacío', async () => {
    render(
      <ModalSolicitarApoyoRecurso
        isOpen
        onClose={vi.fn()}
        incidentePreseleccionadoId="inc-norte-1"
        incidentesActivos={[incidenteMock]}
      />
    );

    await waitFor(() =>
      expect(solicitudesService.obtenerCatalogoRecursosApoyo).toHaveBeenCalled()
    );

    fireEvent.change(screen.getByLabelText(/Clase de Recurso/i), {
      target: { value: 'Maquinaria' },
    });
    fireEvent.change(screen.getByLabelText(/Tipo de Recurso/i), {
      target: { value: 'Motobomba' },
    });
    fireEvent.change(screen.getByLabelText(/Duración est\./i), {
      target: { value: '' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Enviar Solicitud/i }));

    expect(
      await screen.findByText(/Debe indicar la duración estimada en horas para equipos retornables/i)
    ).toBeInTheDocument();
    expect(solicitudesService.crearSolicitudApoyo).not.toHaveBeenCalled();
  });
});
