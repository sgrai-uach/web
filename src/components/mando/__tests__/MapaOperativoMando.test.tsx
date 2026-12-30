import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MapaOperativoMando } from '../MapaOperativoMando';
import MapaOperativoMandoInner from '../MapaOperativoMandoInner';
import {
  createIncidenteMapaIconHtml,
  createIncidenteMapaPopupHtml,
  createPrevencionLucideIconHtml,
  createPuntoCriticoMapaIconHtml,
  createRecuperacionLucideIconHtml,
  createRecursoMapaIconHtml,
  createRecursoTerrenoPopupHtml,
  createUnidadTerrenoIconHtml,
} from '../mapaIconHelpers';
import { createUnidadTelemetriaIconHtml } from '../mapaTelemetriaHelpers';
import { UnidadTerrenoDrawer } from '../drawer/UnidadTerrenoDrawer';
import type { IncidenteMapaFeature, RecursoTerrenoMapaFeature } from '@/types/mapa';

vi.mock('@/services/asistentesSocialesService', () => ({
  obtenerAsistentesSociales: vi.fn().mockResolvedValue({
    data: [
      {
        usuarioId: 'u-2',
        personalId: 'p-2',
        rut: '16.111.222-3',
        nombres: 'María',
        apellidos: 'Pérez',
        nombreCompleto: 'María Pérez',
        email: 'mperez@valdivia.cl',
        telefono: '+56 9 1234 5678',
        cuadranteId: 'del-1',
        cuadranteCodigo: 'CENTRO',
        cuadranteNombre: 'Centro',
        estadoOperativo: 'en_mision',
        casosFibeAsignados: 2,
      },
    ],
    meta: { total: 1, pagina: 1, limite: 50, totalPaginas: 1 },
  }),
}));

const mockRefrescar = vi.fn();

vi.mock('@/hooks/useMapaEncargado', () => ({
  useMapaEncargado: () => ({
    incidentes: [
      {
        type: 'Feature',
        id: 'inc-1',
        geometry: { type: 'Point', coordinates: [-73.2459, -39.8142] },
        properties: {
          id: 'inc-1',
          folio: 'F-10',
          codigo: 'INC-2026-010',
          tipoAfectacion: 'Inundación',
          prioridad: 'ALTA',
          estado: 'REPORTADO',
          direccionTexto: 'Calle Maipú 100',
          requiereAsistenciaSocial: true,
          cuadranteId: 'del-1',
          cuadranteNombre: 'Centro',
          misionActivaId: null,
          creadoEn: '2026-12-04T20:00:00Z',
        },
      },
    ],
    recursosTerreno: [
      {
        type: 'Feature',
        id: 'pat-1',
        geometry: { type: 'Point', coordinates: [-73.24, -39.81] },
        properties: {
          id: 'pat-1',
          personalId: 'p-1',
          usuarioId: 'u-1',
          tipoUnidad: 'PATRULLA',
          nombre: 'Patrulla Alfa',
          codigo: 'PAT-01',
          estado: 'DISPONIBLE',
          cuadranteId: 'del-1',
          cuadranteNombre: 'Centro',
          misionActivaId: null,
          ultimaActualizacionUbicacion: '2026-12-04T21:00:00Z',
          ubicacionReciente: true,
        },
      },
      {
        type: 'Feature',
        id: 'as-1',
        geometry: { type: 'Point', coordinates: [-73.25, -39.82] },
        properties: {
          id: 'as-1',
          personalId: 'p-2',
          usuarioId: 'u-2',
          tipoUnidad: 'ASISTENTE_SOCIAL',
          nombre: 'Asistente María',
          codigo: 'AS-02',
          estado: 'EN_MISION',
          cuadranteId: 'del-1',
          cuadranteNombre: 'Centro',
          misionActivaId: null,
          ultimaActualizacionUbicacion: '2026-12-04T19:00:00Z',
          ubicacionReciente: false,
        },
      },
    ],
    cargando: false,
    error: null,
    esForbidden: false,
    estadoConexion: 'en_vivo',
    ultimaActualizacion: '2026-12-04T21:00:00Z',
    refrescar: mockRefrescar,
  }),
}));

vi.mock('@/hooks/useMapaTelemetria', () => ({
  useMapaTelemetria: () => ({
    posiciones: [],
    posicionesPorClave: {},
    cargandoInicial: false,
    estadoConexion: 'en_vivo',
    sinPermiso: false,
    errorNoBloqueante: null,
    ultimaSincronizacion: null,
    refrescar: vi.fn(),
  }),
}));

describe('MapaOperativoMando y marcadores H19', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renderiza y permite conmutar las 5 capas, filtrar cuadrante y centrar en Valdivia', () => {
    const onCuadranteChange = vi.fn();

    render(
      <MapaOperativoMando
        mapaEncargadoHabilitado={true}
        telemetriaHabilitada={false}
        cuadrantes={[{ id: 'del-1', codigo: 'CENTRO', nombre: 'Cuadrante Centro' }]}
        cuadranteId=""
        onCuadranteChange={onCuadranteChange}
      />
    );

    const chkInc = screen.getByRole('checkbox', { name: /Incidentes activos \(1\)/i });
    const chkPat = screen.getByRole('checkbox', { name: /Patrullas \(1\)/i });
    const chkCua = screen.getByRole('checkbox', { name: /Cuadrillas \(0\)/i });
    const chkAs = screen.getByRole('checkbox', { name: /Asistentes Sociales \(1\)/i });
    const chkFibe = screen.getByRole('checkbox', { name: /Solo Ficha FIBE \(1\)/i });

    expect(chkInc).toBeChecked();
    expect(chkPat).toBeChecked();
    expect(chkCua).toBeChecked();
    expect(chkAs).toBeChecked();
    expect(chkFibe).not.toBeChecked();

    fireEvent.click(chkInc);
    fireEvent.click(chkPat);
    fireEvent.click(chkCua);
    fireEvent.click(chkAs);
    fireEvent.click(chkFibe);

    expect(chkInc).not.toBeChecked();
    expect(chkPat).not.toBeChecked();
    expect(chkCua).not.toBeChecked();
    expect(chkAs).not.toBeChecked();
    expect(chkFibe).toBeChecked();

    const btnValdivia = screen.getByTestId('btn-centrar-valdivia');
    fireEvent.click(btnValdivia);

    const selectCuadrante = screen.getByLabelText(/Filtrar mapa por cuadrante territorial/i);
    fireEvent.change(selectCuadrante, { target: { value: 'del-1' } });
    expect(onCuadranteChange).toHaveBeenCalledWith('del-1');
  });

  it('diferencia colores por prioridad y atenúa unidades sin señal reciente (> 30 min)', () => {
    expect(createIncidenteMapaIconHtml({ prioridad: 'CRITICA' })).toContain('#D32F2F');
    expect(createIncidenteMapaIconHtml({ prioridad: 'ALTA' })).toContain('#E65100');
    expect(createIncidenteMapaIconHtml({ prioridad: 'MEDIA' })).toContain('#1B6F7D');
    expect(createIncidenteMapaIconHtml({ prioridad: 'BAJA' })).toContain('#5F676E');

    const unidadAntiguaHtml = createUnidadTerrenoIconHtml({
      id: 'as-1',
      tipoUnidad: 'ASISTENTE_SOCIAL',
      ubicacionReciente: false,
      nombre: 'Asistente María',
    });
    expect(unidadAntiguaHtml).toContain('<svg');
    expect(unidadAntiguaHtml).toContain('opacity: 0.58');
    expect(unidadAntiguaHtml).toContain('dashed');
  });

  it('unifica geometría Flat UI Lucide en puntos críticos, recursos, eventos y telemetría', () => {
    expect(createPuntoCriticoMapaIconHtml('CRITICA')).toContain('#D32F2F');
    expect(createPuntoCriticoMapaIconHtml('ALTA')).toContain('#E65100');
    expect(createPuntoCriticoMapaIconHtml('MEDIA')).toContain('#1B6F7D');
    expect(createPuntoCriticoMapaIconHtml('BAJA')).toContain('#2E7D32');
    expect(createPuntoCriticoMapaIconHtml('CRITICA')).toContain('border-radius: 0px');
    expect(createPuntoCriticoMapaIconHtml('CRITICA')).toContain('<svg');

    expect(createRecursoMapaIconHtml('DISPONIBLE')).toContain('#2E7D6B');
    expect(createRecursoMapaIconHtml('BAJO_STOCK')).toContain('#E65100');
    expect(createRecursoMapaIconHtml('EN_MANTENCION')).toContain('#5F676E');
    expect(createRecursoMapaIconHtml('DISPONIBLE')).toContain('border-radius: 0px');
    expect(createRecursoMapaIconHtml('DISPONIBLE')).toContain('<svg');

    expect(createPrevencionLucideIconHtml()).toContain('#D97706');
    expect(createPrevencionLucideIconHtml()).toContain('<svg');
    expect(createRecuperacionLucideIconHtml()).toContain('#0D9488');
    expect(createRecuperacionLucideIconHtml()).toContain('<svg');

    const patrullaVivo = createUnidadTelemetriaIconHtml({
      clave: 'PATRULLA:p-1',
      unidadId: 'p-1',
      tipoUnidad: 'PATRULLA',
      nombreUnidad: 'Patrulla 1',
      lat: -39.81,
      lng: -73.24,
      timestamp: '2026-12-14T00:00:00Z',
      recibidoEn: '2026-12-14T00:00:00Z',
      senalActiva: true,
    });
    expect(patrullaVivo).toContain('width: 32px; height: 32px; border-radius: 0px;');
    expect(patrullaVivo).toContain('#14505A');
    expect(patrullaVivo).toContain('#4FAE9B');
    expect(patrullaVivo).toContain('Señal GPS en vivo');
    expect(patrullaVivo).toContain('<svg');

    const cuadrillaPersistida = createUnidadTelemetriaIconHtml({
      clave: 'CUADRILLA:c-1',
      unidadId: 'c-1',
      tipoUnidad: 'CUADRILLA',
      nombreUnidad: 'Cuadrilla 1',
      lat: -39.81,
      lng: -73.24,
      timestamp: '2026-12-14T00:00:00Z',
      recibidoEn: '2026-12-14T00:00:00Z',
      senalActiva: false,
    });
    expect(cuadrillaPersistida).toContain('width: 32px; height: 32px; border-radius: 0px;');
    expect(cuadrillaPersistida).toContain('#3B3F45');
    expect(cuadrillaPersistida).toContain('#E65100');
    expect(cuadrillaPersistida).toContain('dashed');
    expect(cuadrillaPersistida).toContain('opacity: 0.58');
    expect(cuadrillaPersistida).not.toContain('Señal GPS en vivo');
  });

  it('respeta regla ICS en Asignar patrulla y formatea estados en popups', () => {
    const baseProps = {
      id: 'inc-1',
      folio: 'F-1',
      codigo: 'INC-1',
      tipoAfectacion: 'Inundación',
      prioridad: 'ALTA',
      estado: 'DERIVADO_CUADRANTE',
      direccionTexto: 'Av. Picarte 100',
      requiereAsistenciaSocial: false,
      cuadranteId: null,
      cuadranteNombre: null,
      misionActivaId: null,
      creadoEn: '2026-12-14T00:00:00Z',
    };

    expect(createIncidenteMapaPopupHtml(baseProps, true)).toContain('Asignar patrulla');
    expect(
      createIncidenteMapaPopupHtml({ ...baseProps, estado: 'REPORTADO' }, true)
    ).not.toContain('Asignar patrulla');
    expect(
      createIncidenteMapaPopupHtml({ ...baseProps, misionActivaId: 'mis-1' }, true)
    ).toContain('Confirmación pendiente');
    expect(
      createIncidenteMapaPopupHtml({ ...baseProps, misionActivaId: 'mis-1' }, true)
    ).not.toContain('Asignar patrulla');
    expect(
      createIncidenteMapaPopupHtml({ ...baseProps, estado: 'VERIFICANDO' }, true)
    ).not.toContain('Asignar patrulla');

    const popupUnidad = createRecursoTerrenoPopupHtml({
      id: 'pat-1',
      personalId: 'p-1',
      usuarioId: 'u-1',
      tipoUnidad: 'PATRULLA',
      nombre: 'Patrulla 1',
      codigo: 'PAT-01',
      estado: 'DISPONIBLE',
      cuadranteId: null,
      cuadranteNombre: null,
      misionActivaId: null,
      ultimaActualizacionUbicacion: '2026-12-14T00:00:00Z',
      ubicacionReciente: true,
    });
    expect(popupUnidad).toContain('Disponible');
    expect(popupUnidad).not.toContain('DISPONIBLE');
  });

  it('abre UnidadTerrenoDrawer y ejecuta acción de centrar en mapa con estado formateado', () => {
    const onCerrar = vi.fn();
    const onCentrar = vi.fn();
    const unidad: RecursoTerrenoMapaFeature = {
      type: 'Feature',
      id: 'pat-1',
      geometry: { type: 'Point', coordinates: [-73.24, -39.81] },
      properties: {
        id: 'pat-1',
        personalId: 'p-1',
        usuarioId: 'u-1',
        tipoUnidad: 'PATRULLA',
        nombre: 'Patrulla Alfa',
        codigo: 'PAT-01',
        estado: 'DISPONIBLE',
        cuadranteId: 'del-1',
        cuadranteNombre: 'Centro',
        misionActivaId: null,
        ultimaActualizacionUbicacion: '2026-12-04T21:00:00Z',
        ubicacionReciente: true,
      },
    };

    render(
      <UnidadTerrenoDrawer
        unidad={unidad}
        onCerrar={onCerrar}
        onCentrarEnMapa={onCentrar}
      />
    );

    expect(screen.getByText('Patrulla Alfa')).toBeInTheDocument();
    expect(screen.getByText('Disponible')).toBeInTheDocument();
    expect(screen.getByText('Señal reciente')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Centrar en mapa/i }));
    expect(onCentrar).toHaveBeenCalledWith(unidad);

    fireEvent.click(screen.getByRole('button', { name: /Cerrar detalle de unidad/i }));
    expect(onCerrar).toHaveBeenCalled();
  });

  it('muestra la ficha del asistente social desde Acciones Rápidas en UnidadTerrenoDrawer', async () => {
    const asistente: RecursoTerrenoMapaFeature = {
      type: 'Feature',
      id: 'as-1',
      geometry: { type: 'Point', coordinates: [-73.25, -39.82] },
      properties: {
        id: 'as-1',
        personalId: 'p-2',
        usuarioId: 'u-2',
        tipoUnidad: 'ASISTENTE_SOCIAL',
        nombre: 'María Pérez',
        codigo: 'AS-02',
        estado: 'EN_TERRENO',
        cuadranteId: 'del-1',
        cuadranteNombre: 'Centro',
        misionActivaId: null,
        ultimaActualizacionUbicacion: '2026-12-04T21:00:00Z',
        ubicacionReciente: true,
      },
    };

    render(<UnidadTerrenoDrawer unidad={asistente} onCerrar={vi.fn()} />);

    const btnFicha = screen.getByRole('button', { name: /Ver ficha del asistente/i });
    fireEvent.click(btnFicha);

    await waitFor(() => {
      expect(screen.getByText('16.111.222-3')).toBeInTheDocument();
    });
    expect(screen.getByText('mperez@valdivia.cl')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Abrir nómina de Asistentes Sociales/i })).toBeInTheDocument();
  });

  it('renderiza más de 100 marcadores simultáneos en MapaOperativoMandoInner sin errores', () => {
    const muchosIncidentes: IncidenteMapaFeature[] = Array.from({ length: 110 }, (_, idx) => ({
      type: 'Feature',
      id: `inc-${idx}`,
      geometry: {
        type: 'Point',
        coordinates: [-73.2459 + idx * 0.0005, -39.8142 + idx * 0.0005],
      },
      properties: {
        id: `inc-${idx}`,
        folio: `F-${idx}`,
        codigo: `INC-${idx}`,
        tipoAfectacion: 'Inundación',
        prioridad: idx % 2 === 0 ? 'ALTA' : 'MEDIA',
        estado: 'REPORTADO',
        direccionTexto: `Calle ${idx}`,
        requiereAsistenciaSocial: idx % 5 === 0,
        cuadranteId: null,
        cuadranteNombre: null,
        misionActivaId: null,
        creadoEn: '2026-12-14T00:00:00Z',
      },
    }));

    const { container } = render(
      <MapaOperativoMandoInner
        incidentesMapa={muchosIncidentes}
        recursosTerrenoMapa={[]}
        mostrarIncidentes={true}
      />
    );
    expect(container.firstChild).toBeTruthy();
  });

  it('muestra la etiqueta "Texturas" sin "(daltonismo)" en el Mapa Operativo', () => {
    render(<MapaOperativoMando mapaEncargadoHabilitado={true} />);

    expect(screen.getByText('Texturas')).toBeInTheDocument();
    expect(screen.queryByText(/daltonismo/i)).not.toBeInTheDocument();
  });
});
