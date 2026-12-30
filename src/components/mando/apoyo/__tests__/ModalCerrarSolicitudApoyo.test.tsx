import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ModalCerrarSolicitudApoyo } from '../ModalCerrarSolicitudApoyo';
import * as solicitudesService from '@/services/solicitudesApoyoService';
import type { SolicitudApoyoDTO } from '@/types/solicitudApoyo';

vi.mock('@/services/solicitudesApoyoService', () => ({
  cerrarSolicitudApoyo: vi.fn(),
}));

const solicitudConMix: SolicitudApoyoDTO = {
  id: 'sol-mix-1',
  codigo: 'SAP-2026-0005',
  incidenteId: 'inc-norte-1',
  incidenteCodigo: 'INC-2026-0101',
  cuadranteSolicitanteId: 'cuad-norte',
  cuadranteSolicitanteNombre: 'Cuadrante Norte',
  solicitadoPorId: 'user-1',
  solicitadoPorNombre: 'Líder Norte',
  claseRecurso: 'Insumos',
  tipoRecurso: 'Sacos de arena',
  cantidadSolicitada: 50,
  urgencia: 'ALTA',
  duracionEstimadaHoras: 8,
  justificacion: 'Contención por anegamiento',
  estado: 'APROBADA',
  gestionadoPorId: 'enc-1',
  gestionadoPorNombre: 'Encargado',
  motivoRechazo: null,
  observacionCierre: null,
  gestionadoEn: '2026-12-29T12:10:00.000Z',
  cerradoEn: null,
  creadoEn: '2026-12-29T12:00:00.000Z',
  actualizadoEn: '2026-12-29T12:10:00.000Z',
  asignaciones: [
    {
      id: 'asig-ret-1',
      recursoId: 'rec-bomba-1',
      recursoNombre: 'Motobomba 4"',
      cuadranteOrigenId: 'cuad-sur',
      cuadranteOrigenNombre: 'Cuadrante Sur',
      cuadranteDestinoId: 'cuad-norte',
      cuadranteDestinoNombre: 'Cuadrante Norte',
      esConsumible: false,
      cantidadAsignada: 1,
      cantidadEnCuadrilla: 0,
      cantidadConsumida: 0,
      cantidadDevuelta: 0,
      estado: 'ACTIVA',
      fechaEstimadaRetorno: null,
    },
    {
      id: 'asig-cons-1',
      recursoId: 'rec-sacos-1',
      recursoNombre: 'Sacos de Arena',
      cuadranteOrigenId: 'cuad-costa',
      cuadranteOrigenNombre: 'Cuadrante Costa',
      cuadranteDestinoId: 'cuad-norte',
      cuadranteDestinoNombre: 'Cuadrante Norte',
      esConsumible: true,
      cantidadAsignada: 50,
      cantidadEnCuadrilla: 0,
      cantidadConsumida: 10,
      cantidadDevuelta: 0,
      estado: 'ACTIVA',
      fechaEstimadaRetorno: null,
    },
  ],
};

describe('ModalCerrarSolicitudApoyo', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('diferencia retornables de consumibles y envía cantidadNoUtilizada explícita', async () => {
    const onSuccess = vi.fn();
    const onClose = vi.fn();

    vi.mocked(solicitudesService.cerrarSolicitudApoyo).mockResolvedValue({
      ...solicitudConMix,
      estado: 'COMPLETADA',
    });

    render(
      <ModalCerrarSolicitudApoyo
        isOpen
        solicitud={solicitudConMix}
        onClose={onClose}
        onSuccess={onSuccess}
      />
    );

    // Retornable muestra retorno íntegro
    expect(screen.getByText('Retornable')).toBeInTheDocument();
    expect(screen.getByText(/Retorna íntegramente \(1 unidad\)/i)).toBeInTheDocument();

    // Consumible permite editar cantidad no utilizada (saldo máximo 50 - 10 = 40)
    expect(screen.getByText('Consumible')).toBeInTheDocument();
    const inputDevolucion = screen.getByLabelText(
      /Cantidad no utilizada que retorna a Cuadrante Costa \(0 a 40\)/i
    );
    expect(inputDevolucion).toHaveValue(40);

    fireEvent.change(inputDevolucion, { target: { value: '15' } });
    expect(screen.getByText(/Consumo definitivo:/i).parentElement?.textContent).toContain('35');
    expect(screen.getByText(/Retorna:/i).parentElement?.textContent).toContain('15');

    fireEvent.change(screen.getByLabelText(/Observación de Cierre/i), {
      target: { value: 'Devolución parcial verificada' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Confirmar Cierre y Retorno/i }));

    await waitFor(() => {
      expect(solicitudesService.cerrarSolicitudApoyo).toHaveBeenCalledWith('sol-mix-1', {
        observacion: 'Devolución parcial verificada',
        devoluciones: [
          {
            asignacionTemporalId: 'asig-cons-1',
            cantidadNoUtilizada: 15,
          },
        ],
      });
    });

    expect(onSuccess).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('impide ingresar una cantidad no utilizada superior al saldo pendiente', async () => {
    render(
      <ModalCerrarSolicitudApoyo
        isOpen
        solicitud={solicitudConMix}
        onClose={vi.fn()}
        onSuccess={vi.fn()}
      />
    );

    const inputDevolucion = screen.getByLabelText(
      /Cantidad no utilizada que retorna a Cuadrante Costa \(0 a 40\)/i
    );
    await waitFor(() => expect(inputDevolucion).toHaveValue(40));
    fireEvent.change(inputDevolucion, { target: { value: '45' } });

    fireEvent.click(screen.getByRole('button', { name: /Confirmar Cierre y Retorno/i }));

    expect(
      await screen.findByText(/debe ser un entero entre 0 y 40/i)
    ).toBeInTheDocument();
    expect(solicitudesService.cerrarSolicitudApoyo).not.toHaveBeenCalled();
  });
});
