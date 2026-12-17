import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { MapaOperativoMando } from '../MapaOperativoMando';
import type { MapaOperativoMandoInnerProps } from '../MapaOperativoMandoInner';
import type { PosicionUnidadActivaDTO, EstadoConexionTelemetria } from '@/types/telemetria';
import type { PatrullaVerificadoraDTO } from '@/types/patrullas';
import type { CuadrillaItem } from '@/types/cuadrilla';

const { innerPropsCapture, mockUseMapaTelemetria } = vi.hoisted(() => ({
  innerPropsCapture: { current: null as MapaOperativoMandoInnerProps | null },
  mockUseMapaTelemetria: vi.fn(),
}));

vi.mock('next/dynamic', () => ({
  default: () => {
    const MockDynamicMapa = (props: MapaOperativoMandoInnerProps) => {
      innerPropsCapture.current = props;
      return (
        <div
          data-testid="mapa-inner-mock"
          data-unidades-count={props.unidadesTelemetria?.length ?? 0}
          data-precision-todas={String(Boolean(props.mostrarPrecisionTodas))}
          data-centrar-clave={props.unidadCentrarSolicitud?.clave ?? ''}
        />
      );
    };
    return MockDynamicMapa;
  },
}));

vi.mock('@/hooks/useMapaTelemetria', () => ({
  useMapaTelemetria: (opts: unknown) => mockUseMapaTelemetria(opts),
}));

vi.mock('@/hooks/usePermisosMando', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/hooks/usePermisosMando')>();
  return {
    ...actual,
    usePuedeLeerTelemetria: () => true,
    usePuedeVerMapaEncargado: () => false,
  };
});

describe('MapaOperativoMando — Controles de Telemetría GPS en Vivo (HU-70)', () => {
  const posicionesMock: PosicionUnidadActivaDTO[] = [
    {
      unidadId: 'pat-1',
      tipoUnidad: 'PATRULLA',
      lat: -39.8142,
      lng: -73.2459,
      timestamp: '2026-11-28T15:00:00.000Z',
      recibidoEn: '2026-11-28T15:00:01.000Z',
      rumbo: 180,
      precision: 12,
      velocidad: 5,
    },
    {
      unidadId: 'cuad-1',
      tipoUnidad: 'CUADRILLA',
      lat: -39.821,
      lng: -73.231,
      timestamp: '2026-11-28T15:00:00.000Z',
      recibidoEn: '2026-11-28T15:00:01.000Z',
      rumbo: 45,
      precision: 20,
      velocidad: 2,
    },
  ];

  const patrullasMock: PatrullaVerificadoraDTO[] = [
    {
      id: 'pat-1',
      codigo: 'PAT-01',
      nombre: 'Patrulla Alfa',
      estado: 'EN_VERIFICACION',
    },
  ];

  const cuadrillasMock: CuadrillaItem[] = [
    {
      id: 'cuad-1',
      nombre: 'Cuadrilla Despeje Sur',
      estado: 'EN_MISION',
      delegacion: { id: 'del-1', nombre: 'Sur' },
      delegado: { id: 'u-1', nombre: 'Luis', email: 'luis@valdivia.cl' },
      recursos: [],
      trabajadores: [],
      creadoEn: '2026-11-01T10:00:00.000Z',
    },
  ];

  function setupTelemetria(overrides: {
    posiciones?: PosicionUnidadActivaDTO[];
    cargandoInicial?: boolean;
    estadoConexion?: EstadoConexionTelemetria;
    sinPermiso?: boolean;
    errorNoBloqueante?: string | null;
  } = {}) {
    mockUseMapaTelemetria.mockReturnValue({
      posiciones: overrides.posiciones ?? posicionesMock,
      posicionesPorClave: {},
      cargandoInicial: overrides.cargandoInicial ?? false,
      estadoConexion: overrides.estadoConexion ?? 'en_vivo',
      sinPermiso: overrides.sinPermiso ?? false,
      errorNoBloqueante: overrides.errorNoBloqueante ?? null,
      ultimaSincronizacion: '2026-11-28T15:00:01.000Z',
      refrescar: vi.fn(),
    });
  }

  beforeEach(() => {
    vi.clearAllMocks();
    innerPropsCapture.current = null;
    setupTelemetria();
  });

  it('muestra estado "En vivo", contador de unidades y filtra entre Todas, Patrullas y Cuadrillas', () => {
    render(
      <MapaOperativoMando
        patrullas={patrullasMock}
        cuadrillas={cuadrillasMock}
      />
    );

    expect(screen.getByTestId('telemetria-estado-chip')).toHaveTextContent('En vivo');
    expect(screen.getByTestId('telemetria-patrullas-chip')).toHaveTextContent(
      '1 patrulla transmitiendo'
    );
    expect(screen.getByTestId('telemetria-cuadrillas-chip')).toHaveTextContent(
      '1 cuadrilla transmitiendo'
    );
    expect(screen.getByTestId('mapa-inner-mock')).toHaveAttribute('data-unidades-count', '2');

    // Filtrar usando las capas cartográficas (ocultar Cuadrillas -> solo Patrullas)
    const chkPatrullas = screen.getByRole('checkbox', { name: /Patrullas \(1\)/i });
    const chkCuadrillas = screen.getByRole('checkbox', { name: /Cuadrillas \(1\)/i });

    fireEvent.click(chkCuadrillas);
    expect(screen.getByTestId('mapa-inner-mock')).toHaveAttribute('data-unidades-count', '1');
    expect(innerPropsCapture.current?.unidadesTelemetria?.[0].nombreUnidad).toBe('Patrulla Alfa');

    // Ocultar Patrullas y mostrar Cuadrillas
    fireEvent.click(chkCuadrillas);
    fireEvent.click(chkPatrullas);
    expect(screen.getByTestId('mapa-inner-mock')).toHaveAttribute('data-unidades-count', '1');
    expect(innerPropsCapture.current?.unidadesTelemetria?.[0].nombreUnidad).toBe(
      'Cuadrilla Despeje Sur'
    );

    // Volver a mostrar Patrullas
    fireEvent.click(chkPatrullas);
    expect(screen.getByTestId('mapa-inner-mock')).toHaveAttribute('data-unidades-count', '2');
  });

  it('permite activar el radio de precisión y centrar el mapa en una unidad activa', () => {
    render(
      <MapaOperativoMando
        patrullas={patrullasMock}
        cuadrillas={cuadrillasMock}
      />
    );

    const togglePrecision = screen.getByLabelText(/Radio de precisión/i);
    fireEvent.click(togglePrecision);
    expect(screen.getByTestId('mapa-inner-mock')).toHaveAttribute('data-precision-todas', 'true');

    const selector = screen.getByLabelText(
      /Seleccionar unidad activa para centrar en el mapa/i
    );
    fireEvent.change(selector, { target: { value: 'CUADRILLA:cuad-1' } });
    fireEvent.click(screen.getByRole('button', { name: /Centrar/i }));

    expect(screen.getByTestId('mapa-inner-mock')).toHaveAttribute(
      'data-centrar-clave',
      'CUADRILLA:cuad-1'
    );
  });

  it('muestra indicador sutil "Reconectando..." sin bloquear el mapa ante desconexión', () => {
    setupTelemetria({
      estadoConexion: 'reconectando',
      errorNoBloqueante: 'Socket desconectado',
    });

    render(<MapaOperativoMando />);

    expect(screen.getByTestId('telemetria-estado-chip')).toHaveTextContent('Reconectando...');
    expect(screen.getByTestId('mapa-inner-mock')).toBeInTheDocument();
  });

  it('oculta la barra de telemetría sin alertas bloqueantes cuando no existe permiso (403/401)', () => {
    setupTelemetria({
      posiciones: [],
      estadoConexion: 'sin_permiso',
      sinPermiso: true,
    });

    render(<MapaOperativoMando />);

    expect(screen.queryByTestId('barra-telemetria-mapa')).not.toBeInTheDocument();
    expect(screen.getByTestId('mapa-inner-mock')).toBeInTheDocument();
    expect(screen.getByTestId('mapa-inner-mock')).toHaveAttribute('data-unidades-count', '0');
  });

  it('BUG-H70-WEB-05: muestra "Sincronizando..." en carga inicial y sincroniza el selector de centrado al seleccionar unidad en el mapa', () => {
    setupTelemetria({ cargandoInicial: true });

    const { rerender } = render(
      <MapaOperativoMando
        patrullas={patrullasMock}
        cuadrillas={cuadrillasMock}
      />
    );

    expect(screen.getByTestId('telemetria-estado-chip')).toHaveTextContent('Sincronizando...');

    setupTelemetria({ cargandoInicial: false });
    rerender(
      <MapaOperativoMando
        patrullas={patrullasMock}
        cuadrillas={cuadrillasMock}
      />
    );

    // Simular clic directo en el marcador de la cuadrilla dentro del mapa
    act(() => {
      innerPropsCapture.current?.onSelectUnidadTelemetria?.('CUADRILLA:cuad-1');
    });

    // Al hacer clic en Centrar sin cambiar el select manualmente, debe centrar sobre CUADRILLA:cuad-1
    fireEvent.click(screen.getByRole('button', { name: /Centrar/i }));
    expect(screen.getByTestId('mapa-inner-mock')).toHaveAttribute(
      'data-centrar-clave',
      'CUADRILLA:cuad-1'
    );
  });

  it('muestra barra de hito georreferenciado y permite ocultar marcador (HU-23)', () => {
    const onLimpiar = vi.fn();
    render(
      <MapaOperativoMando
        coordenadaCentrarSolicitud={{
          seq: 1,
          hitoId: 'h-1',
          misionId: 'm-1',
          etiqueta: 'Llegada a Terreno',
          latitud: -39.819588,
          longitud: -73.245209,
        }}
        onLimpiarCoordenadaCentrada={onLimpiar}
      />
    );

    const banner = screen.getByTestId('banner-hito-centrado-mapa');
    expect(banner).toHaveTextContent('Llegada a Terreno');
    expect(banner).toHaveTextContent('-39.81959, -73.24521');

    fireEvent.click(screen.getByRole('button', { name: /Ocultar marcador de hito/i }));
    expect(onLimpiar).toHaveBeenCalledTimes(1);
  });
});

