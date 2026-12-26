import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render } from '@testing-library/react';
import MapaOperativoMandoInner from '../MapaOperativoMandoInner';
import type {
  CuadranteLimiteItem,
  IncidenteMapaItem,
  PuntoCriticoMapaItem,
  RecursoMapaItem,
} from '@/types/mapaIntegral';
import type { UnidadTelemetriaEnriquecida } from '@/types/telemetria';

const {
  bindPopupMock,
  markerMock,
  geoJsonMock,
  divIconMock,
  flyToMock,
} = vi.hoisted(() => {
  const bindPopup = vi.fn();
  const flyTo = vi.fn();

  const createMarker = () => {
    const markerInstance = {
      addTo: vi.fn(),
      bindPopup,
      setLatLng: vi.fn(),
      setIcon: vi.fn(),
      setPopupContent: vi.fn(),
      openPopup: vi.fn(),
      on: vi.fn(),
      remove: vi.fn(),
    };
    markerInstance.addTo.mockReturnValue(markerInstance);
    return markerInstance;
  };

  const createGeoJsonLayer = () => {
    const layer = {
      addTo: vi.fn(),
    };
    layer.addTo.mockReturnValue(layer);
    return layer;
  };

  return {
    bindPopupMock: bindPopup,
    markerMock: vi.fn(() => createMarker()),
    geoJsonMock: vi.fn((_feature: unknown, opts?: { onEachFeature?: (f: unknown, l: unknown) => void }) => {
      if (opts?.onEachFeature) {
        opts.onEachFeature(_feature, {
          bindPopup,
          on: vi.fn(),
        });
      }
      return createGeoJsonLayer();
    }),
    divIconMock: vi.fn((opts: unknown) => opts),
    flyToMock: flyTo,
  };
});

vi.mock('leaflet', () => {
  const createLayerGroup = () => {
    const layerGroupInstance = {
      addTo: vi.fn(),
      clearLayers: vi.fn(),
      removeLayer: vi.fn(),
    };
    layerGroupInstance.addTo.mockReturnValue(layerGroupInstance);
    return layerGroupInstance;
  };

  const mapInstance = {
    remove: vi.fn(),
    invalidateSize: vi.fn(),
    flyTo: flyToMock,
    setView: vi.fn(),
    getZoom: vi.fn(() => 13),
    createPane: vi.fn(() => ({ style: {} })),
    getPane: vi.fn(() => ({ style: {} })),
  };

  return {
    default: {
      map: vi.fn(() => mapInstance),
      tileLayer: vi.fn(() => ({ addTo: vi.fn() })),
      layerGroup: vi.fn(() => createLayerGroup()),
      divIcon: divIconMock,
      marker: markerMock,
      circle: vi.fn(() => ({ addTo: vi.fn(), remove: vi.fn() })),
      geoJSON: geoJsonMock,
    },
  };
});

describe('MapaOperativoMandoInner — Capas H49 y Modo Solo Lectura', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('con readOnly={true} omite todo botón o enlace táctico en popups y diferencia simbología de puntos críticos y unidades', () => {
    const incidentes: IncidenteMapaItem[] = [
      {
        id: 'inc-ro-1',
        codigo: 'INC-2026-0099',
        folio: 'FOL-99',
        tipoIncidenteNombre: 'Derrumbe',
        tipoAfectacion: 'Deslizamiento <script>alert(1)</script>',
        descripcion: null,
        direccion: 'Cerro La Cruz 123',
        latitud: -39.821,
        longitud: -73.241,
        estado: 'VERIFICANDO',
        prioridad: 'ALTA',
        requiereAsistenciaSocial: true,
        cuadrante: { id: 'del-1', codigo: 'CUA_NORTE', nombre: 'Cuadrante Norte' },
        misionActiva: { id: 'mis-1', codigo: 'MIS-55', tipoMision: 'VERIFICACION', estado: 'EN_CURSO' },
        creadoEn: '2026-12-01T10:00:00Z',
        actualizadoEn: '2026-12-01T10:00:00Z',
      },
    ];

    const puntosCriticos: PuntoCriticoMapaItem[] = [
      {
        id: 'pc-crit',
        codigo: 'PC-CRIT-01',
        nombre: 'Canal Collilelfu',
        descripcion: 'Desborde histórico',
        tipoRiesgo: 'Inundación',
        prioridad: 'CRITICA',
        latitud: -39.83,
        longitud: -73.23,
        cuadrante: { id: 'del-2', codigo: 'CUA_SUR', nombre: 'Cuadrante Sur' },
        misionesPreventivasActivas: 2,
        creadoEn: '2026-10-01T00:00:00Z',
        actualizadoEn: null,
      },
      {
        id: 'pc-baja',
        codigo: 'PC-BAJA-02',
        nombre: 'Sector Costanera',
        descripcion: null,
        tipoRiesgo: 'Viento',
        prioridad: 'BAJA',
        latitud: -39.81,
        longitud: -73.25,
        cuadrante: null,
        misionesPreventivasActivas: 0,
        creadoEn: '2026-10-01T00:00:00Z',
        actualizadoEn: null,
      },
    ];

    const recursos: RecursoMapaItem[] = [
      {
        id: 'rec-1',
        nombre: 'Generador 10kVA',
        esIndividual: true,
        estado: 'DISPONIBLE',
        descripcion: 'Planta móvil',
        detalles: { patente: 'GEN-10', marca: 'Honda' },
        latitud: -39.815,
        longitud: -73.246,
        cuadrante: { id: 'del-1', codigo: 'CUA_NORTE', nombre: 'Cuadrante Norte' },
        actualizadoEn: '2026-12-01T10:00:00Z',
      },
    ];

    const unidades: UnidadTelemetriaEnriquecida[] = [
      {
        clave: 'PATRULLA:pat-live',
        unidadId: 'pat-live',
        tipoUnidad: 'PATRULLA',
        lat: -39.818,
        lng: -73.248,
        timestamp: '2026-12-01T12:00:00Z',
        recibidoEn: '2026-12-01T12:00:00Z',
        senalActiva: true,
        nombreUnidad: 'Patrulla Viva',
        codigoUnidad: 'PAT-01',
        estadoOperativo: 'EN_VERIFICACION',
      },
      {
        clave: 'CUADRILLA:cuad-persisted',
        unidadId: 'cuad-persisted',
        tipoUnidad: 'CUADRILLA',
        lat: -39.822,
        lng: -73.238,
        timestamp: '2026-12-01T11:00:00Z',
        recibidoEn: '2026-12-01T11:00:00Z',
        senalActiva: false,
        nombreUnidad: 'Cuadrilla Persistida',
        estadoOperativo: 'EN_MISION',
      },
    ];

    const limites: CuadranteLimiteItem[] = [
      {
        id: 'del-null',
        codigo: 'CUA_SUR',
        nombre: 'Cuadrante Sur',
        direccion: null,
        descripcion: null,
        geometry: null,
      },
      {
        id: 'del-poly',
        codigo: 'CUA_NORTE',
        nombre: 'Cuadrante Norte',
        direccion: 'Las Ánimas 450',
        descripcion: 'Cobertura norte',
        geometry: {
          type: 'Polygon',
          coordinates: [[[-73.26, -39.80], [-73.23, -39.80], [-73.23, -39.82], [-73.26, -39.80]]],
        },
      },
    ];

    render(
      <MapaOperativoMandoInner
        readOnly
        incidentes={incidentes}
        puntosCriticos={puntosCriticos}
        recursos={recursos}
        unidadesTelemetria={unidades}
        limitesCuadrantes={limites}
        onSelectIncidente={vi.fn()}
        onSelectCuadrilla={vi.fn()}
        centrarValdiviaSeq={1}
      />
    );

    // 1 incidente + 2 puntos críticos + 1 recurso + 2 unidades = 6 marcadores (no arrastrables)
    expect(markerMock).toHaveBeenCalledTimes(6);
    for (const call of markerMock.mock.calls) {
      expect(call[1]).toEqual(expect.objectContaining({ draggable: false }));
    }

    // GeoJSON solo invocado para el cuadrante no nulo (manejo seguro de geometry: null)
    expect(geoJsonMock).toHaveBeenCalledTimes(1);

    // Simbología unificada Flat UI Lucide para incidentes, puntos críticos, recursos y unidades
    const iconHtmls = divIconMock.mock.calls.map((c) => (c[0] as { html: string }).html);
    expect(
      iconHtmls.some(
        (h) =>
          h.includes('data-testid="marcador-incidente-mapa"') &&
          h.includes('>ALTA</span>') &&
          h.includes('>FIBE</span>') &&
          !h.includes('M16 0C7.16344')
      )
    ).toBe(true);
    expect(
      iconHtmls.some(
        (h) => h.includes('data-testid="marcador-punto-critico-mapa"') && h.includes('#D32F2F')
      )
    ).toBe(true); // CRITICA
    expect(
      iconHtmls.some(
        (h) => h.includes('data-testid="marcador-punto-critico-mapa"') && h.includes('#2E7D32')
      )
    ).toBe(true); // BAJA
    expect(iconHtmls.some((h) => h.includes('data-testid="marcador-recurso-mapa"'))).toBe(true);
    expect(
      iconHtmls.some(
        (h) => h.includes('data-senal-activa="true"') && h.includes('border-radius: 0px')
      )
    ).toBe(true);
    expect(
      iconHtmls.some(
        (h) => h.includes('data-senal-activa="false"') && h.includes('border-radius: 0px')
      )
    ).toBe(true);

    // Todos los popups (1 geojson + 6 marcadores = 7) deben carecer de botones o enlaces tácticos
    expect(bindPopupMock).toHaveBeenCalledTimes(7);
    const popupsHtml = bindPopupMock.mock.calls.map((c) => String(c[0]));
    for (const html of popupsHtml) {
      expect(html).not.toContain('<button');
      expect(html).not.toContain('<a ');
      expect(html).not.toContain('<script>');
    }

    expect(popupsHtml.some((h) => h.includes('Señal en vivo'))).toBe(true);
    expect(popupsHtml.some((h) => h.includes('Última posición persistida'))).toBe(true);
    expect(popupsHtml.some((h) => h.includes('PC-CRIT-01') && h.includes('Misiones preventivas activas'))).toBe(true);
    expect(popupsHtml.some((h) => h.includes('Generador 10kVA') && h.includes('GEN-10'))).toBe(true);
    expect(popupsHtml.some((h) => h.includes('Cuadrante Norte') && !h.includes('CUA_NORTE'))).toBe(true);

    // Centrar en Valdivia (-39.8142, -73.2459)
    expect(flyToMock).toHaveBeenCalledWith([-39.8142, -73.2459], 13, expect.any(Object));

    // Popups de unidades en terreno usan CSS Modules sin style inline en la fila de señal (BUG-H49-WEB-04)
    const unitPopups = popupsHtml.filter((h) => h.includes('Patrulla Viva') || h.includes('Cuadrilla Persistida'));
    expect(unitPopups).toHaveLength(2);
    for (const h of unitPopups) {
      expect(h).not.toContain('style="display: flex');
      expect(h).not.toContain('style="margin-bottom: 0');
    }
  });

  it('BUG-H49-WEB-03: resiste enums nulos en puntos críticos/recursos y soporta MultiPolygon sin abortar renderizado', () => {
    const puntosParciales = [
      {
        id: 'pc-null-prio',
        codigo: 'PC-NULL',
        nombre: 'Sector Sin Prioridad',
        descripcion: null,
        tipoRiesgo: 'Desborde',
        prioridad: undefined as unknown as PuntoCriticoMapaItem['prioridad'],
        latitud: -39.812,
        longitud: -73.244,
        cuadrante: null,
        misionesPreventivasActivas: 0,
        creadoEn: '2026-10-01T00:00:00Z',
        actualizadoEn: null,
      },
    ];

    const recursosParciales = [
      {
        id: 'rec-null-estado',
        nombre: 'Bomba Auxiliar',
        esIndividual: true,
        estado: undefined as unknown as RecursoMapaItem['estado'],
        descripcion: null,
        detalles: {},
        latitud: -39.813,
        longitud: -73.245,
        cuadrante: null,
        actualizadoEn: '2026-12-01T10:00:00Z',
      },
    ];

    const multiPolygonCuadrante: CuadranteLimiteItem[] = [
      {
        id: 'del-mp',
        codigo: 'CUA_COSTA',
        nombre: 'Cuadrante Costa',
        direccion: 'Niebla',
        descripcion: 'Zona costera',
        geometry: {
          type: 'MultiPolygon',
          coordinates: [
            [[[-73.4, -39.85], [-73.35, -39.85], [-73.35, -39.87], [-73.4, -39.85]]],
          ],
        },
      },
    ];

    render(
      <MapaOperativoMandoInner
        readOnly
        puntosCriticos={puntosParciales}
        recursos={recursosParciales}
        limitesCuadrantes={multiPolygonCuadrante}
      />
    );

    expect(markerMock).toHaveBeenCalledTimes(2);
    expect(geoJsonMock).toHaveBeenCalledTimes(1);
    expect(bindPopupMock).toHaveBeenCalledTimes(3);
  });
});

