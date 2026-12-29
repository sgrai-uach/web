import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MapaOperativoMando } from '../MapaOperativoMando';
import type { MapaOperativoMandoInnerProps } from '../MapaOperativoMandoInner';
import type {
  CuadranteLimiteItem,
  IncidenteMapaItem,
  PuntoCriticoMapaItem,
  RecursoMapaItem,
} from '@/types/mapaIntegral';
import type { PosicionUnidadActivaDTO } from '@/types/telemetria';

const { innerPropsCapture } = vi.hoisted(() => ({
  innerPropsCapture: { current: null as MapaOperativoMandoInnerProps | null },
}));

vi.mock('next/dynamic', () => ({
  default: () => {
    const MockDynamicMapa = (props: MapaOperativoMandoInnerProps) => {
      innerPropsCapture.current = props;
      return (
        <div
          data-testid="mapa-inner-mock"
          data-readonly={String(Boolean(props.readOnly))}
          data-mostrar-incidentes={String(Boolean(props.mostrarIncidentes))}
          data-mostrar-puntos-criticos={String(Boolean(props.mostrarPuntosCriticos))}
          data-mostrar-recursos={String(Boolean(props.mostrarRecursos))}
          data-mostrar-telemetria={String(Boolean(props.mostrarTelemetria))}
          data-mostrar-cuadrantes={String(Boolean(props.mostrarCuadrantes))}
          data-centrar-valdivia-seq={String(props.centrarValdiviaSeq ?? 0)}
        />
      );
    };
    return MockDynamicMapa;
  },
}));

describe('MapaOperativoMando — Vista Integral Solo Lectura (HU-49)', () => {
  const incidentes: IncidenteMapaItem[] = [
    {
      id: 'inc-1',
      codigo: 'INC-2026-0010',
      folio: 'FOL-10',
      tipoIncidenteNombre: 'Inundación',
      tipoAfectacion: 'Anegamiento de calzada',
      descripcion: null,
      direccion: 'Av. Picarte 1500',
      latitud: -39.82,
      longitud: -73.24,
      estado: 'EN_ATENCION',
      prioridad: 'ALTA',
      requiereAsistenciaSocial: false,
      cuadrante: { id: 'del-1', codigo: 'CUA_NORTE', nombre: 'Cuadrante Norte' },
      misionActiva: null,
      creadoEn: '2026-12-01T10:00:00Z',
      actualizadoEn: '2026-12-01T10:00:00Z',
    },
  ];

  const puntosCriticos: PuntoCriticoMapaItem[] = [
    {
      id: 'pc-1',
      codigo: 'PC-SUR-001',
      nombre: 'Humedal Angachilla',
      descripcion: 'Zona anegable',
      tipoRiesgo: 'Inundación',
      prioridad: 'CRITICA',
      latitud: -39.84,
      longitud: -73.23,
      cuadrante: null,
      misionesPreventivasActivas: 1,
      creadoEn: '2026-10-01T10:00:00Z',
      actualizadoEn: null,
    },
  ];

  const recursos: RecursoMapaItem[] = [
    {
      id: 'rec-1',
      nombre: 'Motobomba 4"',
      esIndividual: true,
      estado: 'DISPONIBLE',
      descripcion: 'Equipo achique',
      detalles: { patente: 'MB-01' },
      latitud: -39.81,
      longitud: -73.25,
      cuadrante: null,
      actualizadoEn: '2026-12-01T10:00:00Z',
    },
  ];

  const unidadesTerreno: PosicionUnidadActivaDTO[] = [
    {
      unidadId: 'pat-1',
      tipoUnidad: 'PATRULLA',
      lat: -39.815,
      lng: -73.245,
      timestamp: '2026-12-01T12:00:00Z',
      recibidoEn: '2026-12-01T12:00:00Z',
      senalActiva: true,
      codigo: 'PAT-01',
      nombre: 'Patrulla 1',
      estado: 'EN_VERIFICACION',
      cuadrante: null,
      misionActiva: null,
    },
    {
      unidadId: 'cuad-1',
      tipoUnidad: 'CUADRILLA',
      lat: -39.825,
      lng: -73.235,
      timestamp: '2026-12-01T11:30:00Z',
      recibidoEn: '2026-12-01T11:30:00Z',
      senalActiva: false,
      codigo: null,
      nombre: 'Cuadrilla Sur',
      estado: 'EN_MISION',
      cuadrante: null,
      misionActiva: null,
    },
  ];

  const limitesCuadrantes: CuadranteLimiteItem[] = [
    {
      id: 'del-1',
      codigo: 'CUA_NORTE',
      nombre: 'Cuadrante Norte',
      direccion: 'Las Ánimas',
      descripcion: 'Sector norte',
      geometry: null,
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
    innerPropsCapture.current = null;
  });

  it('en readOnly={true} oculta botones de creación y permite conmutar las 5 capas y centrar en Valdivia', () => {
    const onCrearPrevencion = vi.fn();
    const onCrearRecuperacion = vi.fn();
    const onSelectIncidente = vi.fn();
    const onSelectCuadrilla = vi.fn();
    const onCambiarCuadranteFiltro = vi.fn();

    render(
      <MapaOperativoMando
        readOnly
        modoIntegral
        telemetriaHabilitada
        incidentes={incidentes}
        puntosCriticos={puntosCriticos}
        recursos={recursos}
        limitesCuadrantes={limitesCuadrantes}
        unidadesTerrenoExternas={unidadesTerreno}
        estadoConexionExterna="en_vivo"
        cuadrantesCatalogo={[{ id: 'del-1', codigo: 'CUA_NORTE', nombre: 'Cuadrante Norte' }]}
        cuadranteIdFiltro=""
        onCambiarCuadranteFiltro={onCambiarCuadranteFiltro}
        onCrearPrevencion={onCrearPrevencion}
        onCrearRecuperacion={onCrearRecuperacion}
        onSelectIncidente={onSelectIncidente}
        onSelectCuadrilla={onSelectCuadrilla}
      />
    );

    // No deben existir botones tácticos de creación ni callbacks pasados al mapa interno
    expect(screen.queryByText(/Crear Prevención/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Crear Recuperación/i)).not.toBeInTheDocument();
    expect(screen.getByTestId('badge-mapa-solo-lectura')).toHaveTextContent('Solo lectura');
    expect(innerPropsCapture.current?.readOnly).toBe(true);
    expect(innerPropsCapture.current?.onSelectIncidente).toBeUndefined();
    expect(innerPropsCapture.current?.onSelectCuadrilla).toBeUndefined();

    // Selector de las 5 capas
    const chkIncidentes = screen.getByLabelText(/Incidentes activos \(1\)/i);
    const chkPuntos = screen.getByLabelText(/Puntos críticos \(1\)/i);
    const chkRecursos = screen.getByLabelText(/Recursos logísticos \(1\)/i);
    const chkUnidades = screen.getByLabelText(/Patrullas y cuadrillas \(2\)/i);
    const chkLimites = screen.getByLabelText(/Límites cuadrantes \(0\/1\)/i);

    fireEvent.click(chkIncidentes);
    fireEvent.click(chkPuntos);
    fireEvent.click(chkRecursos);
    fireEvent.click(chkLimites);
    fireEvent.click(chkUnidades);

    const mapa = screen.getByTestId('mapa-inner-mock');
    expect(mapa).toHaveAttribute('data-mostrar-incidentes', 'false');
    expect(mapa).toHaveAttribute('data-mostrar-puntos-criticos', 'false');
    expect(mapa).toHaveAttribute('data-mostrar-recursos', 'false');
    expect(mapa).toHaveAttribute('data-mostrar-cuadrantes', 'false');
    expect(mapa).toHaveAttribute('data-mostrar-telemetria', 'false');

    // Centrar en Valdivia
    fireEvent.click(screen.getByTestId('btn-centrar-valdivia'));
    expect(mapa).toHaveAttribute('data-centrar-valdivia-seq', '1');

    // Filtro de cuadrante
    fireEvent.change(screen.getByLabelText(/Filtrar capas del mapa por Cuadrante/i), {
      target: { value: 'del-1' },
    });
    expect(onCambiarCuadranteFiltro).toHaveBeenCalledWith('del-1');
  });

  it('muestra estado de carga, aviso de truncamiento (tope 2000), aviso de límites nulos contextual, error parcial y botón Actualizar', () => {
    const onRefrescar = vi.fn();

    const { container, rerender } = render(
      <MapaOperativoMando
        readOnly
        modoIntegral
        telemetriaHabilitada
        limitesCuadrantes={limitesCuadrantes}
        unidadesTerrenoExternas={unidadesTerreno}
        estadoConexionExterna="en_vivo"
        cuadranteIdFiltro="del-1"
        onRefrescar={onRefrescar}
        cargandoCapas={true}
        truncadoPorCapa={{
          incidentes: { total: 2450, devueltos: 2000, limite: 2000, truncado: true },
        }}
        erroresPorCapa={{
          recursos: 'Servicio temporalmente no disponible',
        }}
      />
    );

    expect(screen.getByTestId('mapa-cargando-capas')).toHaveTextContent(
      /Cargando capas geoespaciales/i
    );
    expect(screen.getByTestId('avisos-mapa-integral')).toHaveTextContent(
      /Incidentes activos: mostrando 2000 de 2450 registros \(límite 2000\)/i
    );

    // Una vez terminada la carga inicial, muestra el aviso contextual de límites nulos
    rerender(
      <MapaOperativoMando
        readOnly
        modoIntegral
        telemetriaHabilitada
        limitesCuadrantes={limitesCuadrantes}
        unidadesTerrenoExternas={unidadesTerreno}
        estadoConexionExterna="en_vivo"
        cuadranteIdFiltro="del-1"
        onRefrescar={onRefrescar}
        cargandoCapas={false}
        truncadoPorCapa={{
          incidentes: { total: 2450, devueltos: 2000, limite: 2000, truncado: true },
        }}
        erroresPorCapa={{
          recursos: 'Servicio temporalmente no disponible',
        }}
      />
    );

    expect(screen.getByTestId('avisos-mapa-integral')).toHaveTextContent(
      /El Cuadrante seleccionado aún no cuenta con un cuadrante territorial oficial/i
    );
    expect(screen.getByTestId('avisos-mapa-integral')).toHaveTextContent(
      /Recursos individuales: Servicio temporalmente no disponible/i
    );

    // Botón Actualizar manual y filtro de unidades en terreno sin estilos inline en swatches
    fireEvent.click(screen.getByRole('button', { name: /Actualizar capas del mapa/i }));
    expect(onRefrescar).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /Patrullas \(1\)/i }));
    expect(innerPropsCapture.current?.unidadesTelemetria).toHaveLength(1);

    // La etiqueta de texturas no debe incluir "(daltonismo)" mientras la capa de cuadrantes está activa
    expect(screen.getByText('Texturas')).toBeInTheDocument();
    expect(screen.queryByText(/daltonismo/i)).not.toBeInTheDocument();

    // Al ocultar límites de cuadrantes, desaparece el aviso de cuadrantes nulos
    fireEvent.click(screen.getByLabelText(/Límites cuadrantes \(0\/1\)/i));
    expect(screen.getByTestId('avisos-mapa-integral')).not.toHaveTextContent(
      /cuadrante territorial oficial/i
    );

    // Verificar ausencia de style="...background-color..." en indicadores H49 (BUG-H49-WEB-04)
    expect(container.querySelectorAll('[style*="background-color"]')).toHaveLength(0);
  });
});

