import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import '@testing-library/jest-dom/vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { VinculoEventoAtpPanel } from '../VinculoEventoAtpPanel';
import * as eventosAtpService from '@/services/eventosAtpService';
import * as permisoHook from '@/hooks/usePuedeVincularEventoAtp';
import * as toastModule from '@/components/ui/Toast';
import { EventoAtpServiceError } from '@/services/eventosAtpService';
import type { EventoAtpResumen, ResultadoVinculacion } from '@/types/eventoAtp';

const eventoAtpId = '50000000-0000-4000-8000-000000000001';
const entidadId = 'a0000000-0000-4000-8000-000000000001';

const eventos: EventoAtpResumen[] = [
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
    cuadrantes: [],
    creadoPorId: '00000000-0000-4000-8000-000000000003',
    creadoEn: '2026-05-01T09:55:00.000Z',
    actualizadoEn: '2026-05-01T09:55:00.000Z',
    totalVinculados: 1,
  },
  {
    id: '50000000-0000-4000-8000-000000000002',
    codigo: 'ATP-2026-0002',
    nombre: 'Marejadas Costa',
    descripcion: 'Marejadas intensas en el borde costero.',
    tipoAmenaza: 'MAREJADAS',
    nivelAlerta: 'ROJA',
    fechaInicio: '2026-05-04T10:00:00.000Z',
    fechaTermino: '2026-05-05T18:00:00.000Z',
    estado: 'ACTIVO',
    cuadrantes: [],
    creadoPorId: '00000000-0000-4000-8000-000000000003',
    creadoEn: '2026-05-04T09:55:00.000Z',
    actualizadoEn: '2026-05-04T09:55:00.000Z',
    totalVinculados: 0,
  },
];

const resultado: ResultadoVinculacion = {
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
};

describe('VinculoEventoAtpPanel (H60)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(permisoHook, 'usePuedeVincularEventoAtp').mockReturnValue(true);
    vi.spyOn(eventosAtpService, 'listarEventosAtp').mockResolvedValue({
      exito: true,
      eventos,
      mensaje: 'ok',
    });
  });

  it('vincula la entidad al Evento ATP seleccionado vía toast sin InlineNotice redundante', async () => {
    const vincular = vi
      .spyOn(eventosAtpService, 'vincularEntidadesEventoAtp')
      .mockResolvedValueOnce(resultado);
    const showSuccess = vi.fn();
    vi.spyOn(toastModule, 'useOptionalToast').mockReturnValue({
      showSuccess,
      showError: vi.fn(),
    } as unknown as ReturnType<typeof toastModule.useOptionalToast>);
    const onCambio = vi.fn();

    render(
      <VinculoEventoAtpPanel
        tipoEntidad="INCIDENTE"
        entidadId={entidadId}
        eventoAtpId={null}
        onCambio={onCambio}
      />
    );

    const select = await screen.findByLabelText(/Vincular a Evento ATP activo/i);
    await waitFor(() =>
      expect(screen.getByText(/ATP-2026-0001 · Sistema Frontal/)).toBeInTheDocument()
    );

    fireEvent.change(select, { target: { value: eventoAtpId } });
    fireEvent.click(screen.getByRole('button', { name: /Vincular Evento ATP/i }));

    await waitFor(() =>
      expect(vincular).toHaveBeenCalledWith(eventoAtpId, {
        incidenteIds: [entidadId],
      })
    );
    expect(onCambio).toHaveBeenCalledWith(eventoAtpId);
    expect(showSuccess).toHaveBeenCalledWith(
      'Entidad vinculada al Evento ATP exitosamente.'
    );
    expect(
      screen.queryByText(/Entidad vinculada al Evento ATP exitosamente/i)
    ).not.toBeInTheDocument();
  });

  it('desvincula la entidad del Evento ATP actual sin duplicar el código vinculado debajo', async () => {
    const desvincular = vi
      .spyOn(eventosAtpService, 'desvincularEntidadesEventoAtp')
      .mockResolvedValueOnce({ ...resultado, accion: 'DESVINCULADO' });
    const showSuccess = vi.fn();
    vi.spyOn(toastModule, 'useOptionalToast').mockReturnValue({
      showSuccess,
      showError: vi.fn(),
    } as unknown as ReturnType<typeof toastModule.useOptionalToast>);
    const onCambio = vi.fn();

    render(
      <VinculoEventoAtpPanel
        tipoEntidad="EVENTO_PREVENCION"
        entidadId={entidadId}
        eventoAtpId={eventoAtpId}
        eventoAtpCodigo="ATP-2026-0001"
        onCambio={onCambio}
      />
    );

    const select = (await screen.findByLabelText(
      /Evento ATP vinculado/i
    )) as HTMLSelectElement;
    await waitFor(() => expect(select.value).toBe(eventoAtpId));
    expect(
      screen.queryByText(/Actualmente vinculado a ATP-2026-0001/i)
    ).not.toBeInTheDocument();
    expect(
      screen.getByText(/La opción seleccionada corresponde al Evento ATP actualmente vinculado/i)
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Desvincular/i }));

    await waitFor(() =>
      expect(desvincular).toHaveBeenCalledWith(eventoAtpId, {
        eventoPrevencionIds: [entidadId],
      })
    );
    expect(onCambio).toHaveBeenCalledWith(null);
    expect(showSuccess).toHaveBeenCalledWith(
      'Entidad desvinculada del Evento ATP exitosamente.'
    );
    expect(
      screen.queryByText(/Entidad desvinculada del Evento ATP exitosamente/i)
    ).not.toBeInTheDocument();
  });

  it('muestra el error de dominio en el selector y vía toast al fallar la vinculación', async () => {
    vi.spyOn(eventosAtpService, 'vincularEntidadesEventoAtp').mockRejectedValueOnce(
      new EventoAtpServiceError({
        message: 'El Evento ATP no está Activo.',
        statusCode: 409,
      })
    );
    const showError = vi.fn();
    vi.spyOn(toastModule, 'useOptionalToast').mockReturnValue({
      showSuccess: vi.fn(),
      showError,
    } as unknown as ReturnType<typeof toastModule.useOptionalToast>);

    render(
      <VinculoEventoAtpPanel
        tipoEntidad="RECUPERACION"
        entidadId={entidadId}
        eventoAtpId={null}
      />
    );

    const select = await screen.findByLabelText(/Vincular a Evento ATP activo/i);
    await waitFor(() =>
      expect(screen.getByText(/ATP-2026-0001 · Sistema Frontal/)).toBeInTheDocument()
    );

    fireEvent.change(select, { target: { value: eventoAtpId } });
    fireEvent.click(screen.getByRole('button', { name: /Vincular Evento ATP/i }));

    const alerta = await screen.findByRole('alert');
    expect(alerta).toHaveTextContent('El Evento ATP no está Activo.');
    expect(select).toHaveAttribute('aria-invalid', 'true');
    expect(showError).toHaveBeenCalledWith('El Evento ATP no está Activo.');
  });

  it('oculta los controles cuando el usuario no puede vincular', () => {
    vi.spyOn(permisoHook, 'usePuedeVincularEventoAtp').mockReturnValue(false);

    render(
      <VinculoEventoAtpPanel
        tipoEntidad="EVENTO_ASISTENCIA_SOCIAL"
        entidadId={entidadId}
        eventoAtpId={eventoAtpId}
        eventoAtpCodigo="ATP-2026-0001"
      />
    );

    expect(
      screen.getByText(/Vinculado al Evento ATP ATP-2026-0001/i)
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /Vincular Evento ATP/i })
    ).not.toBeInTheDocument();
  });

  it('resuelve el código ATP en modo solo lectura aunque no tenga permiso de vinculación', async () => {
    vi.spyOn(permisoHook, 'usePuedeVincularEventoAtp').mockReturnValue(false);
    vi.spyOn(eventosAtpService, 'obtenerEventoAtp').mockResolvedValueOnce({
      exito: true,
      mensaje: 'ok',
      datos: {
        ...eventos[0],
        vinculos: {
          incidentes: [],
          eventosPrevencion: [],
          recuperaciones: [],
          eventosAsistenciaSocial: [],
        },
      },
    });

    render(
      <VinculoEventoAtpPanel
        tipoEntidad="EVENTO_ASISTENCIA_SOCIAL"
        entidadId={entidadId}
        eventoAtpId={eventoAtpId}
      />
    );

    expect(
      await screen.findByText(/Vinculado al Evento ATP ATP-2026-0001/i)
    ).toBeInTheDocument();
    expect(screen.queryByText(eventoAtpId)).not.toBeInTheDocument();
  });

  it('muestra un fallback controlado cuando no puede resolver el código ATP', async () => {
    vi.spyOn(permisoHook, 'usePuedeVincularEventoAtp').mockReturnValue(false);
    vi.spyOn(eventosAtpService, 'obtenerEventoAtp').mockResolvedValueOnce({
      exito: false,
      mensaje: 'Acceso denegado.',
      codigoError: 403,
    });

    render(
      <VinculoEventoAtpPanel
        tipoEntidad="EVENTO_ASISTENCIA_SOCIAL"
        entidadId={entidadId}
        eventoAtpId={eventoAtpId}
      />
    );

    expect(
      await screen.findByText(/El código no está disponible para su perfil/i)
    ).toBeInTheDocument();
    expect(screen.queryByText(eventoAtpId)).not.toBeInTheDocument();
  });

  it('reinicia selección y errores al cambiar de entidadId mientras permanece montado', async () => {
    vi.spyOn(eventosAtpService, 'vincularEntidadesEventoAtp').mockRejectedValueOnce(
      new EventoAtpServiceError({
        message: 'Error de prueba al vincular.',
        statusCode: 409,
      })
    );

    const { rerender } = render(
      <VinculoEventoAtpPanel
        tipoEntidad="INCIDENTE"
        entidadId={entidadId}
        eventoAtpId={null}
      />
    );

    const select = (await screen.findByLabelText(/Vincular a Evento ATP activo/i)) as HTMLSelectElement;
    await waitFor(() =>
      expect(screen.getByText(/ATP-2026-0001 · Sistema Frontal/)).toBeInTheDocument()
    );

    fireEvent.change(select, { target: { value: eventoAtpId } });
    fireEvent.click(screen.getByRole('button', { name: /Vincular Evento ATP/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Error de prueba al vincular.'
    );

    rerender(
      <VinculoEventoAtpPanel
        tipoEntidad="INCIDENTE"
        entidadId="a0000000-0000-4000-8000-000000000002"
        eventoAtpId={null}
      />
    );

    await waitFor(() => {
      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });
    expect(select.value).toBe('');
  });

  it('preselecciona el Evento ATP actualmente vinculado', async () => {
    render(
      <VinculoEventoAtpPanel
        tipoEntidad="INCIDENTE"
        entidadId={entidadId}
        eventoAtpId={eventoAtpId}
        eventoAtpCodigo="ATP-2026-0001"
      />
    );

    const select = (await screen.findByLabelText(
      /Evento ATP vinculado/i
    )) as HTMLSelectElement;

    await waitFor(() =>
      expect(
        screen.getByRole('option', { name: /ATP-2026-0001 · Sistema Frontal Mayo 2026/ })
      ).toBeInTheDocument()
    );

    expect(select.value).toBe(eventoAtpId);
    expect(
      screen.queryByRole('option', { name: /Sin Evento ATP vinculado/i })
    ).not.toBeInTheDocument();

    const reasignar = screen.getByRole('button', {
      name: /Reasignar Evento ATP/i,
    });
    expect(reasignar).toBeDisabled();

    fireEvent.change(select, { target: { value: eventos[1].id } });

    expect(select.value).toBe(eventos[1].id);
    expect(reasignar).not.toBeDisabled();
  });

  it('muestra el evento actual aunque no esté en el catálogo activo', async () => {
    vi.mocked(eventosAtpService.listarEventosAtp).mockResolvedValueOnce({
      exito: true,
      eventos: [],
      mensaje: 'ok',
    });
    vi.spyOn(eventosAtpService, 'obtenerEventoAtp').mockResolvedValueOnce({
      exito: true,
      mensaje: 'ok',
      datos: {
        ...eventos[0],
        estado: 'FINALIZADO',
        vinculos: {
          incidentes: [],
          eventosPrevencion: [],
          recuperaciones: [],
          eventosAsistenciaSocial: [],
        },
      },
    });

    render(
      <VinculoEventoAtpPanel
        tipoEntidad="INCIDENTE"
        entidadId={entidadId}
        eventoAtpId={eventoAtpId}
      />
    );

    const select = (await screen.findByLabelText(
      /Evento ATP vinculado/i
    )) as HTMLSelectElement;

    expect(
      await screen.findByRole('option', {
        name: /ATP-2026-0001 · Sistema Frontal Mayo 2026 \(Finalizado\)/,
      })
    ).toBeInTheDocument();
    expect(select.value).toBe(eventoAtpId);
    expect(screen.queryByText(eventoAtpId)).not.toBeInTheDocument();
  });

  it('actualiza el selector cuando cambia el evento vinculado', async () => {
    const { rerender } = render(
      <VinculoEventoAtpPanel
        tipoEntidad="INCIDENTE"
        entidadId={entidadId}
        eventoAtpId={eventoAtpId}
        eventoAtpCodigo="ATP-2026-0001"
      />
    );

    const select = (await screen.findByLabelText(
      /Evento ATP vinculado/i
    )) as HTMLSelectElement;

    await waitFor(() => expect(select.value).toBe(eventoAtpId));

    rerender(
      <VinculoEventoAtpPanel
        tipoEntidad="INCIDENTE"
        entidadId={entidadId}
        eventoAtpId={eventos[1].id}
        eventoAtpCodigo="ATP-2026-0002"
      />
    );

    await waitFor(() => expect(select.value).toBe(eventos[1].id));
  });

  it('oculta el heading interno cuando ocultarTitulo=true tanto en modo editable como readOnly', async () => {
    const { rerender } = render(
      <VinculoEventoAtpPanel
        tipoEntidad="INCIDENTE"
        entidadId={entidadId}
        eventoAtpId={null}
        ocultarTitulo
      />
    );

    await screen.findByLabelText(/Vincular a Evento ATP activo/i);
    expect(
      screen.queryByRole('heading', { name: 'Evento ATP' })
    ).not.toBeInTheDocument();

    rerender(
      <VinculoEventoAtpPanel
        tipoEntidad="INCIDENTE"
        entidadId={entidadId}
        eventoAtpId={null}
        readOnly
        ocultarTitulo
      />
    );

    expect(
      screen.queryByRole('heading', { name: 'Evento ATP' })
    ).not.toBeInTheDocument();
    expect(screen.getByText(/Sin Evento ATP vinculado\./i)).toBeInTheDocument();
  });

  it('no duplica "Sin Evento ATP vinculado" en modo editable y no expone ACTIVO en ayudas', async () => {
    render(
      <VinculoEventoAtpPanel
        tipoEntidad="INCIDENTE"
        entidadId={entidadId}
        eventoAtpId={null}
      />
    );

    await screen.findByLabelText(/Vincular a Evento ATP activo/i);
    expect(screen.queryByText('Sin Evento ATP vinculado.')).not.toBeInTheDocument();
    const ayuda = screen.getByText(/Solo se muestran Eventos ATP en estado Activo\./i);
    expect(ayuda).toBeInTheDocument();
    expect(ayuda.textContent).not.toContain('ACTIVO');
  });
});
