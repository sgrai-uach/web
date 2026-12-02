import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import EventoAsistenciaSocialDetalleModal from '../EventoAsistenciaSocialDetalleModal';
import type { DatosFichaAsistenciaSocial } from '../EventoAsistenciaSocialDetalleModal';
import * as eventosAtpService from '@/services/eventosAtpService';
import * as permisoHook from '@/hooks/usePuedeVincularEventoAtp';
import type { ResultadoVinculacion } from '@/types/eventoAtp';

describe('EventoAsistenciaSocialDetalleModal', () => {
  const datosMock: DatosFichaAsistenciaSocial = {
    codigo: 'AS-2026-0001',
    descripcion: 'Anegamiento severo de vivienda en sector Isla Teja',
    tipoAfectacion: 'VIVIENDA_ANEGADA',
    prioridad: 'ALTA',
    personasAfectadas: 4,
    familiasAfectadas: 1,
    direccionTexto: 'Los Robles 1025, Isla Teja',
    latitud: -39.8142,
    longitud: -73.2459,
    delegacionNombre: 'Delegación Costa / Niebla',
    incidenteCodigo: 'INC-2026-0088',
    contactoNombre: 'Juan Valenzuela',
    contactoTelefono: '+56987654321',
    contactoRut: '12.345.678-9',
    creadoPorNombre: 'Encargado de Operaciones',
    creadoEn: '2026-10-05T14:00:00.000Z',
    estado: 'PENDIENTE',
  };

  it('no debe renderizar nada si isOpen es false', () => {
    const { container } = render(
      <EventoAsistenciaSocialDetalleModal
        isOpen={false}
        onClose={vi.fn()}
        datos={datosMock}
      />
    );
    expect(container.firstChild).toBeNull();
  });

  it('debe renderizar todos los datos de la ficha cuando está abierto', () => {
    render(
      <EventoAsistenciaSocialDetalleModal
        isOpen={true}
        onClose={vi.fn()}
        datos={datosMock}
      />
    );

    expect(screen.getByText(/Ficha de Asistencia Social FIBE/i)).toBeDefined();
    expect(screen.getByText('AS-2026-0001')).toBeDefined();
    expect(screen.getByText(/Anegamiento severo de vivienda en sector Isla Teja/i)).toBeDefined();
    expect(screen.getByText('Los Robles 1025, Isla Teja')).toBeDefined();
    expect(screen.getByText(/-39\.8142, -73\.2459/i)).toBeDefined();
    expect(screen.getByText(/Delegación Costa \/ Niebla/i)).toBeDefined();
    expect(screen.getByText('INC-2026-0088')).toBeDefined();
    expect(screen.getByText('Juan Valenzuela')).toBeDefined();
    expect(screen.getByText('+56987654321')).toBeDefined();
    expect(screen.getByText('12.345.678-9')).toBeDefined();
    expect(screen.getByText(/Encargado de Operaciones/i)).toBeDefined();
  });

  it('debe mostrar título de vista previa y botón de confirmar cuando esVistaPrevia es true', () => {
    const handleConfirmar = vi.fn();
    render(
      <EventoAsistenciaSocialDetalleModal
        isOpen={true}
        onClose={vi.fn()}
        datos={datosMock}
        esVistaPrevia={true}
        onConfirmarGuardado={handleConfirmar}
      />
    );

    expect(screen.getByText(/Ficha de Evento Social \(Vista Previa\)/i)).toBeDefined();
    expect(screen.getByText(/Borrador en Pantalla/i)).toBeDefined();

    const confirmarBtn = screen.getByRole('button', { name: /Confirmar y Guardar Evento/i });
    expect(confirmarBtn).toBeDefined();

    fireEvent.click(confirmarBtn);
    expect(handleConfirmar).toHaveBeenCalledTimes(1);
  });

  it('debe invocar onClose al hacer clic en Cerrar Ficha', () => {
    const handleClose = vi.fn();
    render(
      <EventoAsistenciaSocialDetalleModal
        isOpen={true}
        onClose={handleClose}
        datos={datosMock}
      />
    );

    const cerrarBtn = screen.getByRole('button', { name: /Cerrar Ficha/i });
    fireEvent.click(cerrarBtn);
    expect(handleClose).toHaveBeenCalledTimes(1);
  });

  it('H60: integra VinculoEventoAtpPanel solo en fichas persistidas y propaga onEventoAtpCambiado', async () => {
    const eventoAtpId = '50000000-0000-4000-8000-000000000001';
    vi.spyOn(permisoHook, 'usePuedeVincularEventoAtp').mockReturnValue(true);
    vi.spyOn(eventosAtpService, 'listarEventosAtp').mockResolvedValue({
      exito: true,
      eventos: [
        {
          id: eventoAtpId,
          codigo: 'ATP-2026-0001',
          nombre: 'Sistema Frontal Mayo 2026',
          descripcion: 'Sistema frontal con precipitaciones intensas.',
          tipoAmenaza: 'METEOROLOGICA',
          nivelAlerta: 'AMARILLA',
          fechaInicio: '2026-05-01T10:00:00.000Z',
          fechaTermino: '2026-05-03T18:00:00.000Z',
          estado: 'ACTIVO',
          delegaciones: [],
          creadoPorId: '00000000-0000-4000-8000-000000000003',
          creadoEn: '2026-05-01T09:55:00.000Z',
          actualizadoEn: '2026-05-01T09:55:00.000Z',
          totalVinculados: 0,
        },
      ],
      mensaje: 'ok',
    });
    const vincularSpy = vi
      .spyOn(eventosAtpService, 'vincularEntidadesEventoAtp')
      .mockResolvedValue({
        eventoAtpId,
        accion: 'VINCULADO',
        entidades: {
          incidentes: [],
          eventosPrevencion: [],
          recuperaciones: [],
          eventosAsistenciaSocial: [],
        },
        reasignadas: [],
        noEncontradas: [],
        noDesvinculadas: [],
        vinculadoPorId: '00000000-0000-4000-8000-000000000003',
        ocurridoEn: '2026-05-01T10:00:00.000Z',
      } as ResultadoVinculacion);
    const onEventoAtpCambiado = vi.fn();

    const { rerender } = render(
      <EventoAsistenciaSocialDetalleModal
        isOpen={true}
        onClose={vi.fn()}
        datos={{ ...datosMock, id: 'as-1', eventoAtpId: null }}
        esVistaPrevia={true}
      />
    );

    expect(
      screen.queryByLabelText(/Vincular a Evento ATP activo/i)
    ).toBeNull();

    rerender(
      <EventoAsistenciaSocialDetalleModal
        isOpen={true}
        onClose={vi.fn()}
        datos={{ ...datosMock, id: 'as-1', eventoAtpId: null }}
        esVistaPrevia={false}
        onEventoAtpCambiado={onEventoAtpCambiado}
      />
    );

    const select = await screen.findByLabelText(/Vincular a Evento ATP activo/i);
    await waitFor(() =>
      expect(screen.getByText(/ATP-2026-0001 · Sistema Frontal/)).toBeDefined()
    );

    fireEvent.change(select, { target: { value: eventoAtpId } });
    fireEvent.click(screen.getByRole('button', { name: /Vincular Evento ATP/i }));

    await waitFor(() => {
      expect(vincularSpy).toHaveBeenCalledWith(eventoAtpId, {
        eventoAsistenciaSocialIds: ['as-1'],
      });
    });
    expect(onEventoAtpCambiado).toHaveBeenCalledWith(eventoAtpId);
  });

  it('debe mostrar el botón Finalizar Caso Social solo cuando puedeFinalizar es true', () => {
    const onSolicitarFinalizar = vi.fn();
    const { rerender } = render(
      <EventoAsistenciaSocialDetalleModal
        isOpen={true}
        onClose={vi.fn()}
        datos={datosMock}
        puedeFinalizar={false}
        onSolicitarFinalizar={onSolicitarFinalizar}
      />
    );

    expect(
      screen.queryByRole('button', { name: /Finalizar Caso Social/i })
    ).toBeNull();

    rerender(
      <EventoAsistenciaSocialDetalleModal
        isOpen={true}
        onClose={vi.fn()}
        datos={{ ...datosMock, estado: 'EN_EVALUACION_FIBE' }}
        puedeFinalizar={true}
        onSolicitarFinalizar={onSolicitarFinalizar}
      />
    );

    const boton = screen.getByRole('button', { name: /Finalizar Caso Social/i });
    fireEvent.click(boton);

    expect(onSolicitarFinalizar).toHaveBeenCalled();
  });

  it('debe mostrar fecha y dictamen de cierre en casos FINALIZADOS', () => {
    render(
      <EventoAsistenciaSocialDetalleModal
        isOpen={true}
        onClose={vi.fn()}
        datos={{
          ...datosMock,
          estado: 'FINALIZADO',
          fechaCierre: '2026-11-20T15:30:00.000Z',
          observacionesCierre: 'Se entrega kit de emergencia y se deriva a DIDECO.',
        }}
      />
    );

    expect(screen.getByText(/Cierre del Caso Social/i)).toBeDefined();
    expect(
      screen.getByText(/Se entrega kit de emergencia y se deriva a DIDECO\./i)
    ).toBeDefined();
  });
});
