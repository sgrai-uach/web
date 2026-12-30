import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { EventoPrevencionDrawer } from '../EventoPrevencionDrawer';
import * as eventosAtpService from '@/services/eventosAtpService';
import * as permisoHook from '@/hooks/usePuedeVincularEventoAtp';
import * as prevencionService from '@/services/prevencionService';
import type { DetalleEventoPrevencionResponse, EventoPrevencionListItemDTO } from '@/types/evento-prevencion';
import type { ResultadoVinculacion } from '@/types/eventoAtp';

vi.mock('@/components/maps/LocationPickerMap', () => ({
  default: () => <div data-testid="mock-location-picker-map" />,
}));

vi.mock('@/services/prevencionService', () => ({
  obtenerEventoPrevencion: vi.fn(),
}));

vi.mock('@/components/eventos-atp/SelectorEventoAtp', () => ({
  default: ({
    id,
    label,
    value,
    onChange,
    eventoActual,
    disabled,
    helperText,
  }: {
    id?: string;
    label?: string;
    value?: string | null;
    onChange: (eventoAtpId: string | null) => void;
    eventoActual?: { id: string; label: string } | null;
    disabled?: boolean;
    helperText?: string;
  }) => (
    <div>
      <label htmlFor={id}>{label}</label>
      <select
        id={id}
        aria-label={label}
        value={value ?? ''}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value || null)}
      >
        <option value="">Sin Evento ATP vinculado</option>
        {eventoActual && (
          <option value={eventoActual.id}>{eventoActual.label}</option>
        )}
      </select>
      {helperText && <span>{helperText}</span>}
    </div>
  ),
}));

beforeEach(() => {
  // Evita hidrataciones asíncronas no esperadas en pruebas que no evalúan el detalle.
  vi.mocked(prevencionService.obtenerEventoPrevencion).mockImplementation(
    () => new Promise(() => {})
  );
});

describe('EventoPrevencionDrawer (HU-76)', () => {
  const mockEventoConPuntoCritico: EventoPrevencionListItemDTO = {
    id: 'ev-1',
    codigo: 'PREV-2026-0001',
    nombre: 'Limpieza de rejillas y alcantarillas',
    descripcion: 'Instrucción de monitoreo del caudal fluvial.',
    sector: 'Angachilla',
    direccionTexto: 'Av. Simpson 1200',
    prioridad: 'ALTA',
    estado: 'EN_EJECUCION',
    latitud: -39.8456,
    longitud: -73.2389,
    ubicacionGeoJson: { type: 'Point', coordinates: [-73.2389, -39.8456] },
    cuadrante: { id: 'del-sur', codigo: 'SUR', nombre: 'Cuadrante Sur' },
    puntoCritico: {
      id: 'pc-1',
      codigo: 'PC-ANG-01',
      nombre: 'Humedal Angachilla - Rejilla Sur',
      descripcion: 'Punto crítico de acumulación de hojas y barro.',
      tipoRiesgo: 'Inundación',
      prioridad: 'ALTA',
      latitud: -39.8456,
      longitud: -73.2389,
      ubicacionGeoJson: { type: 'Point', coordinates: [-73.2389, -39.8456] },
    },
    patrulla: { id: 'pat-1', nombre: 'Patrulla Rápida Sur', estado: 'EN_PREVENCION' },
    cuadrilla: null,
    mision: {
      id: 'mis-1',
      codigo: 'MIS-2026-0001',
      titulo: 'Limpieza de sumideros',
      estado: 'EN_EJECUCION',
      tipoMision: 'PREVENCION',
      fechaInicio: '2026-11-19T08:00:00Z',
      fechaCierre: null,
    },
    creadoEn: '2026-11-19T07:00:00Z',
    actualizadoEn: '2026-11-19T07:30:00Z',
  };

  const mockEventoSinPuntoCritico: EventoPrevencionListItemDTO = {
    ...mockEventoConPuntoCritico,
    id: 'ev-2',
    codigo: 'PREV-2026-0002',
    puntoCritico: null,
    sector: 'Sector Las Ánimas',
    direccionTexto: 'Calle Sedeñor 450',
    cuadrilla: { id: 'cua-1', nombre: 'Cuadrilla Norte 1', estado: 'EN_MISION' },
    patrulla: null,
  };

  it('no debe renderizar nada cuando isOpen es false o evento es null', () => {
    const { container } = render(
      <EventoPrevencionDrawer
        evento={mockEventoConPuntoCritico}
        isOpen={false}
        onClose={vi.fn()}
      />
    );

    expect(container.firstChild).toBeNull();
  });

  it('debe renderizar ficha PostGIS cuando el punto crítico está asociado', () => {
    render(
      <EventoPrevencionDrawer
        evento={mockEventoConPuntoCritico}
        isOpen={true}
        onClose={vi.fn()}
      />
    );

    expect(screen.getByText('PREV-2026-0001')).toBeInTheDocument();
    expect(screen.getByText('Humedal Angachilla - Rejilla Sur')).toBeInTheDocument();
    expect(screen.getByText('Inundación')).toBeInTheDocument();
    expect(screen.getByText('Patrulla Rápida Sur')).toBeInTheDocument();
    expect(screen.getByTestId('mock-location-picker-map')).toBeInTheDocument();
  });

  it('debe renderizar alerta fallback de coordenadas libres cuando puntoCritico es null', () => {
    render(
      <EventoPrevencionDrawer
        evento={mockEventoSinPuntoCritico}
        isOpen={true}
        onClose={vi.fn()}
      />
    );

    expect(screen.getByText('PREV-2026-0002')).toBeInTheDocument();
    expect(screen.getByText(/Evento con coordenadas libres/i)).toBeInTheDocument();
    expect(screen.getByText('Sector Las Ánimas')).toBeInTheDocument();
    expect(screen.getByText('Calle Sedeñor 450')).toBeInTheDocument();
    expect(screen.getByText('Cuadrilla Norte 1')).toBeInTheDocument();
  });

  it('debe disparar onClose al presionar el botón de cierre [✕]', () => {
    const onClose = vi.fn();
    render(
      <EventoPrevencionDrawer
        evento={mockEventoConPuntoCritico}
        isOpen={true}
        onClose={onClose}
      />
    );

    const btnCerrar = screen.getByRole('button', { name: /Cerrar panel lateral/i });
    fireEvent.click(btnCerrar);

    expect(onClose).toHaveBeenCalled();
  });

  it('debe disparar onClose al presionar la tecla Escape', () => {
    const onClose = vi.fn();
    render(
      <EventoPrevencionDrawer
        evento={mockEventoConPuntoCritico}
        isOpen={true}
        onClose={onClose}
      />
    );

    fireEvent.keyDown(document, { key: 'Escape' });

    expect(onClose).toHaveBeenCalled();
  });

  it('debe mostrar el botón "Editar Preventivo" cuando tiene permiso y el estado es activo (H77)', () => {
    const onEditarEvento = vi.fn();
    render(
      <EventoPrevencionDrawer
        evento={mockEventoConPuntoCritico}
        isOpen={true}
        onClose={vi.fn()}
        puedeEditar={true}
        onEditarEvento={onEditarEvento}
      />
    );

    const btnEditar = screen.getByRole('button', { name: /Editar Preventivo/i });
    expect(btnEditar).toBeInTheDocument();

    fireEvent.click(btnEditar);
    expect(onEditarEvento).toHaveBeenCalledWith(mockEventoConPuntoCritico);
  });

  it('debe ocultar el botón "Editar Preventivo" cuando el evento está COMPLETADA o CANCELADA (H77)', () => {
    const { rerender } = render(
      <EventoPrevencionDrawer
        evento={{ ...mockEventoConPuntoCritico, estado: 'COMPLETADA' }}
        isOpen={true}
        onClose={vi.fn()}
        puedeEditar={true}
        onEditarEvento={vi.fn()}
      />
    );

    expect(screen.queryByRole('button', { name: /Editar Preventivo/i })).not.toBeInTheDocument();

    rerender(
      <EventoPrevencionDrawer
        evento={{ ...mockEventoConPuntoCritico, estado: 'CANCELADA' }}
        isOpen={true}
        onClose={vi.fn()}
        puedeEditar={true}
        onEditarEvento={vi.fn()}
      />
    );

    expect(screen.queryByRole('button', { name: /Editar Preventivo/i })).not.toBeInTheDocument();
  });

  it('debe mostrar enlace "Asignar Patrulla y Recursos" cuando puedeAsignar es true y el evento está activo, y "Ver Ficha Completa" si está cerrado (HU-33)', () => {
    const { rerender } = render(
      <EventoPrevencionDrawer
        evento={mockEventoConPuntoCritico}
        isOpen={true}
        onClose={vi.fn()}
        puedeAsignar={true}
      />
    );

    const linkAsignar = screen.getByRole('link', { name: /Asignar Patrulla y Recursos/i });
    expect(linkAsignar).toHaveAttribute('href', '/eventos-atp/prevencion/ev-1');

    rerender(
      <EventoPrevencionDrawer
        evento={{ ...mockEventoConPuntoCritico, estado: 'COMPLETADA' }}
        isOpen={true}
        onClose={vi.fn()}
        puedeAsignar={true}
      />
    );

    const linkFicha = screen.getByRole('link', { name: /Ver Ficha Completa/i });
    expect(linkFicha).toHaveAttribute('href', '/eventos-atp/prevencion/ev-1');
  });

  it('debe renderizar recursos logisticos asignados si estan presentes en el evento', () => {
    const eventoConRecursos: EventoPrevencionListItemDTO = {
      ...mockEventoConPuntoCritico,
      recursos: [
        { recursoId: 'rec-1', nombre: 'Sacos de arena', cantidadAsignada: 50 },
        { recursoId: 'rec-2', nombre: 'Pala punta de huevo', cantidadAsignada: 1 },
      ],
    };

    render(
      <EventoPrevencionDrawer
        evento={eventoConRecursos}
        isOpen={true}
        onClose={vi.fn()}
      />
    );

    expect(screen.getByText(/Recursos Asignados \(2\)/i)).toBeInTheDocument();
    expect(screen.getByText('Sacos de arena')).toBeInTheDocument();
    expect(screen.getByText('50 unidades')).toBeInTheDocument();
    expect(screen.getByText('Pala punta de huevo')).toBeInTheDocument();
    expect(screen.getByText('1 unidad')).toBeInTheDocument();
  });

  it('debe renderizar el estado EN_EJECUCION y prioridad mediante componentes Chip institucionales (BUG-H33-WEB-08)', () => {
    render(
      <EventoPrevencionDrawer
        evento={mockEventoConPuntoCritico}
        isOpen={true}
        onClose={vi.fn()}
      />
    );

    const chipEstado = screen.getByText('Estado: En Ejecución').closest('span[class]');
    expect(chipEstado?.className).toMatch(/chip/);
    expect(chipEstado?.className).toMatch(/warning/);

    const chipPrioridad = screen.getByText('Prioridad: Alta').closest('span[class]');
    expect(chipPrioridad?.className).toMatch(/chip/);
    expect(chipPrioridad?.className).toMatch(/warning/);
  });

  it('H60: sincroniza el estado local del Evento ATP tras desvincular incluso antes de refrescar el prop', async () => {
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
          cuadrantes: [],
          creadoPorId: '00000000-0000-4000-8000-000000000003',
          creadoEn: '2026-05-01T09:55:00.000Z',
          actualizadoEn: '2026-05-01T09:55:00.000Z',
          totalVinculados: 1,
        },
      ],
      mensaje: 'ok',
    });
    vi.spyOn(eventosAtpService, 'obtenerEventoAtp').mockResolvedValue({
      exito: true,
      datos: {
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
        vinculos: {
          incidentes: [],
          eventosPrevencion: [],
          recuperaciones: [],
          eventosAsistenciaSocial: [],
        },
      },
      mensaje: 'ok',
    });
    const desvincularSpy = vi
      .spyOn(eventosAtpService, 'desvincularEntidadesEventoAtp')
      .mockResolvedValue({
        eventoAtpId,
        accion: 'DESVINCULADO',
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

    render(
      <EventoPrevencionDrawer
        evento={{ ...mockEventoConPuntoCritico, eventoAtpId }}
        isOpen={true}
        onClose={vi.fn()}
        onEventoAtpCambiado={onEventoAtpCambiado}
      />
    );

    const select = (await screen.findByLabelText(
      /Evento ATP vinculado/i
    )) as HTMLSelectElement;
    expect(select.value).toBe(eventoAtpId);
    expect(
      screen.queryByText(/Actualmente vinculado a ATP-2026-0001/i)
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Desvincular/i }));

    await waitFor(() => {
      expect(desvincularSpy).toHaveBeenCalledWith(eventoAtpId, {
        eventoPrevencionIds: ['ev-1'],
      });
    });

    expect(onEventoAtpCambiado).toHaveBeenCalledWith(null);
  });
});

describe('EventoPrevencionDrawer - Finalizar Mitigación (H78)', () => {
  const eventoEnEjecucion: EventoPrevencionListItemDTO = {
    id: 'ev-h78',
    codigo: 'PREV-2026-0078',
    nombre: 'Dragado preventivo del canal',
    descripcion: 'Faenas de mitigación en el punto crítico.',
    sector: 'Collico',
    direccionTexto: 'Camino Collico s/n',
    prioridad: 'ALTA',
    estado: 'EN_EJECUCION',
    latitud: -39.8456,
    longitud: -73.2389,
    ubicacionGeoJson: null,
    cuadrante: { id: 'del-sur', codigo: 'SUR', nombre: 'Cuadrante Sur' },
    puntoCritico: null,
    patrulla: { id: 'pat-1', nombre: 'Patrulla Sur', estado: 'EN_PREVENCION' },
    cuadrilla: null,
    mision: {
      id: 'mis-1',
      codigo: 'MIS-2026-0078',
      titulo: 'Dragado preventivo',
      estado: 'EN_EJECUCION',
      tipoMision: 'PREVENCION',
      fechaInicio: '2026-12-01T08:00:00Z',
      fechaCierre: null,
    },
    recursos: [
      {
        recursoId: '00000000-0000-4000-8000-000000000001',
        nombre: 'Sacos de Arena',
        esIndividual: false,
        cantidadAsignada: 10,
      },
    ],
    creadoEn: '2026-12-01T07:00:00Z',
    actualizadoEn: '2026-12-01T07:30:00Z',
  };

  it('no muestra el botón Finalizar Mitigación si el usuario no posee el permiso', () => {
    render(
      <EventoPrevencionDrawer
        evento={eventoEnEjecucion}
        isOpen={true}
        onClose={vi.fn()}
        puedeCerrar={false}
      />
    );

    expect(
      screen.queryByRole('button', { name: /Finalizar Mitigación/i })
    ).not.toBeInTheDocument();
  });

  it('muestra el botón y abre el modal de cierre cuando el evento está EN_EJECUCION y hay permiso', async () => {
    vi.mocked(prevencionService.obtenerEventoPrevencion).mockResolvedValue({
      ...eventoEnEjecucion,
      misiones: [],
      recursosAsignados: [
        {
          id: 'asig-1',
          recursoId: '00000000-0000-4000-8000-000000000001',
          nombre: 'Sacos de Arena',
          esIndividual: false,
          cantidadAsignada: 10,
          misionId: null,
          creadoEn: '2026-12-01T07:00:00Z',
        },
      ],
    } as unknown as DetalleEventoPrevencionResponse);

    render(
      <EventoPrevencionDrawer
        evento={eventoEnEjecucion}
        isOpen={true}
        onClose={vi.fn()}
        puedeCerrar={true}
      />
    );

    const boton = screen.getByRole('button', { name: /Finalizar Mitigación/i });
    await waitFor(() => expect(boton).not.toBeDisabled());
    fireEvent.click(boton);

    expect(
      await screen.findByText('Finalizar Mitigación del Evento Preventivo')
    ).toBeInTheDocument();
    expect(
      screen.getByLabelText('Resumen de obras concluidas')
    ).toBeInTheDocument();
  });

  it('hidrata obtenerEventoPrevencion para bloquear consumo en activos individuales (esIndividual)', async () => {
    const eventoConActivo = {
      ...eventoEnEjecucion,
      id: 'ev-h78-activo',
      recursos: [
        {
          recursoId: '00000000-0000-4000-8000-000000000009',
          nombre: 'Camioneta Municipal',
          cantidadAsignada: 1,
        },
      ],
    } satisfies EventoPrevencionListItemDTO;

    vi.mocked(prevencionService.obtenerEventoPrevencion).mockResolvedValue({
      ...eventoConActivo,
      misiones: [],
      recursosAsignados: [
        {
          id: 'asig-ind',
          recursoId: '00000000-0000-4000-8000-000000000009',
          nombre: 'Camioneta Municipal',
          esIndividual: true,
          cantidadAsignada: 1,
          misionId: null,
          creadoEn: '2026-12-01T07:00:00Z',
        },
      ],
    } as unknown as DetalleEventoPrevencionResponse);

    render(
      <EventoPrevencionDrawer
        evento={eventoConActivo}
        isOpen={true}
        onClose={vi.fn()}
        puedeCerrar={true}
      />
    );

    const boton = screen.getByRole('button', { name: /Finalizar Mitigación/i });
    await waitFor(() => expect(boton).not.toBeDisabled());
    fireEvent.click(boton);

    const input = await screen.findByLabelText('Cantidad consumida de Camioneta Municipal');
    expect(input).toBeDisabled();
    expect(input).toHaveValue(0);
    expect(screen.getByText('Activo')).toBeInTheDocument();
    expect(prevencionService.obtenerEventoPrevencion).toHaveBeenCalledWith('ev-h78-activo');
  });

  it('consolida recursos con recursoId duplicado sin duplicar claves en el modal', async () => {
    const recursoId = '00000000-0000-4000-8000-000000000001';
    const eventoDuplicado = {
      ...eventoEnEjecucion,
      id: 'ev-h78-dup',
      recursos: [
        { recursoId, nombre: 'Sacos de Arena', esIndividual: false, cantidadAsignada: 5 },
        { recursoId, nombre: 'Sacos de Arena', esIndividual: false, cantidadAsignada: 5 },
      ],
    } satisfies EventoPrevencionListItemDTO;

    vi.mocked(prevencionService.obtenerEventoPrevencion).mockResolvedValue({
      ...eventoDuplicado,
      misiones: [],
      recursosAsignados: [
        { id: 'a1', recursoId, nombre: 'Sacos de Arena', esIndividual: false, cantidadAsignada: 5, misionId: null, creadoEn: '2026-12-01T07:00:00Z' },
        { id: 'a2', recursoId, nombre: 'Sacos de Arena', esIndividual: false, cantidadAsignada: 5, misionId: null, creadoEn: '2026-12-01T07:00:00Z' },
      ],
    } as unknown as DetalleEventoPrevencionResponse);

    render(
      <EventoPrevencionDrawer
        evento={eventoDuplicado}
        isOpen={true}
        onClose={vi.fn()}
        puedeCerrar={true}
      />
    );

    const boton = screen.getByRole('button', { name: /Finalizar Mitigación/i });
    await waitFor(() => expect(boton).not.toBeDisabled());
    fireEvent.click(boton);
    await screen.findByText('Finalizar Mitigación del Evento Preventivo');

    const input = screen.getByLabelText('Cantidad consumida de Sacos de Arena');
    expect(input).toHaveAttribute('max', '10');
  });

  it('cierra automáticamente el modal de cierre si el evento pasa a CANCELADA', async () => {
    vi.mocked(prevencionService.obtenerEventoPrevencion).mockResolvedValue({
      ...eventoEnEjecucion,
      misiones: [],
      recursosAsignados: eventoEnEjecucion.recursos?.map((r, i) => ({
        ...r,
        id: `asig-${i}`,
        esIndividual: false,
        misionId: null,
        creadoEn: '2026-12-01T07:00:00Z',
      })) ?? [],
    } as unknown as DetalleEventoPrevencionResponse);

    const { rerender } = render(
      <EventoPrevencionDrawer
        evento={eventoEnEjecucion}
        isOpen={true}
        onClose={vi.fn()}
        puedeCerrar={true}
      />
    );

    const boton = screen.getByRole('button', { name: /Finalizar Mitigación/i });
    await waitFor(() => expect(boton).not.toBeDisabled());
    fireEvent.click(boton);
    await screen.findByText('Finalizar Mitigación del Evento Preventivo');

    rerender(
      <EventoPrevencionDrawer
        evento={{ ...eventoEnEjecucion, estado: 'CANCELADA' }}
        isOpen={true}
        onClose={vi.fn()}
        puedeCerrar={true}
      />
    );

    await waitFor(() => {
      expect(
        screen.queryByText('Finalizar Mitigación del Evento Preventivo')
      ).not.toBeInTheDocument();
    });
  });

  it('no muestra el botón cuando el evento ya está COMPLETADA', () => {
    render(
      <EventoPrevencionDrawer
        evento={{ ...eventoEnEjecucion, estado: 'COMPLETADA' }}
        isOpen={true}
        onClose={vi.fn()}
        puedeCerrar={true}
      />
    );

    expect(
      screen.queryByRole('button', { name: /Finalizar Mitigación/i })
    ).not.toBeInTheDocument();
  });

  it('muestra la sección de conclusión formal con el resumen de obras concluidas', () => {
    render(
      <EventoPrevencionDrawer
        evento={{
          ...eventoEnEjecucion,
          estado: 'COMPLETADA',
          fechaCierre: '2026-12-09T15:00:00Z',
          observacionesCierre:
            'Se completó la limpieza de sumideros y el dragado del canal.',
          cerradoPorId: '00000000-0000-4000-8000-000000000003',
        }}
        isOpen={true}
        onClose={vi.fn()}
        puedeCerrar={true}
      />
    );

    expect(
      screen.getByText('Conclusión Formal de la Mitigación')
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Se completó la limpieza de sumideros y el dragado del canal/i)
    ).toBeInTheDocument();
  });
});
