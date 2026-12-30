import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render } from '@testing-library/react';
import MapaOperativoMandoInner from '../MapaOperativoMandoInner';
import type { EventoPrevencionDTO } from '@/types/evento-prevencion';
import type { EventoRecuperacionResponse } from '@/types/recuperacion';
import type { UnidadTelemetriaEnriquecida } from '@/types/telemetria';

const {
  bindPopupMock,
  setLatLngMock,
  setIconMock,
  setPopupContentMock,
  openPopupMock,
  removeLayerMock,
  markerMock,
  circleMock,
  divIconMock,
  flyToMock,
} = vi.hoisted(() => {
  const bindPopup = vi.fn();
  const setLatLng = vi.fn();
  const setIcon = vi.fn();
  const setPopupContent = vi.fn();
  const openPopup = vi.fn();
  const removeLayer = vi.fn();
  const flyTo = vi.fn();

  const createMarker = () => {
    const markerInstance = {
      addTo: vi.fn(),
      bindPopup,
      setLatLng,
      setIcon,
      setPopupContent,
      openPopup,
      on: vi.fn(),
      remove: vi.fn(),
    };
    markerInstance.addTo.mockReturnValue(markerInstance);
    return markerInstance;
  };

  const createCircle = () => {
    const circleInstance = {
      addTo: vi.fn(),
      setLatLng: vi.fn(),
      setRadius: vi.fn(),
      remove: vi.fn(),
    };
    circleInstance.addTo.mockReturnValue(circleInstance);
    return circleInstance;
  };

  return {
    bindPopupMock: bindPopup,
    setLatLngMock: setLatLng,
    setIconMock: setIcon,
    setPopupContentMock: setPopupContent,
    openPopupMock: openPopup,
    removeLayerMock: removeLayer,
    markerMock: vi.fn(() => createMarker()),
    circleMock: vi.fn(() => createCircle()),
    divIconMock: vi.fn((opts: unknown) => opts),
    flyToMock: flyTo,
  };
});

vi.mock('leaflet', () => {
  const createLayerGroup = () => {
    const layerGroupInstance = {
      addTo: vi.fn(),
      clearLayers: vi.fn(),
      removeLayer: removeLayerMock,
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
  };

  const tileLayerInstance = {
    addTo: vi.fn(),
  };

  return {
    default: {
      map: vi.fn(() => mapInstance),
      tileLayer: vi.fn(() => tileLayerInstance),
      layerGroup: vi.fn(() => createLayerGroup()),
      divIcon: divIconMock,
      marker: markerMock,
      circle: circleMock,
    },
  };
});

describe('MapaOperativoMandoInner — Sanitización XSS en popups (BUG-INT-28)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('escapa etiquetas HTML/XSS en popups de eventos de prevención y sus insumos', () => {
    const eventoPrevencionMalicioso: EventoPrevencionDTO = {
      id: 'prev-xss-1',
      codigo: 'PREV-2026-0001',
      nombre: '<img src=x onerror=alert(1)>Limpieza',
      descripcion: '<script>alert("xss")</script>Despeje preventivo',
      sector: 'Sector "Collico" <svg/onload=alert(2)>',
      direccionTexto: 'Av. <b onmouseover=alert(3)>Alemania</b> 100',
      prioridad: 'ALTA',
      estado: 'EN_EJECUCION',
      latitud: -39.8142,
      longitud: -73.2459,
      puntoCritico: {
        id: 'pc-1',
        codigo: 'PC-<script>1</script>',
        nombre: 'Canal',
      },
      patrulla: {
        id: 'pat-1',
        nombre: 'Patrulla <img src=x>',
        estado: 'EN_PREVENCION',
      },
      mision: {
        id: 'mis-1',
        codigo: 'MIS-<b>1</b>',
        estado: 'DESPACHADA',
      },
      recursos: [
        {
          recursoId: 'rec-1',
          nombre: '<script>evil()</script>Sacos',
          cantidadAsignada: 5,
        },
      ],
      creadoEn: '2026-11-25T10:00:00Z',
    } as unknown as EventoPrevencionDTO;

    render(
      <MapaOperativoMandoInner
        eventosPrevencion={[eventoPrevencionMalicioso]}
        mostrarIncidentes={false}
        mostrarPrevenciones={true}
        mostrarRecuperaciones={false}
      />
    );

    expect(bindPopupMock).toHaveBeenCalledTimes(1);
    const prevIconHtml = (divIconMock.mock.calls[0][0] as { html: string }).html;
    expect(prevIconHtml).toContain('#D97706');
    expect(prevIconHtml).toContain('<svg');
    expect(prevIconHtml).not.toContain('M18 0C8.05888');
    const html = String(bindPopupMock.mock.calls[0][0]);

    expect(html).not.toContain('<script>');
    expect(html).not.toContain('<img src=x onerror=alert(1)>');
    expect(html).not.toContain('<svg/onload=alert(2)>');
    expect(html).toContain('&lt;img src=x onerror=alert(1)&gt;Limpieza');
    expect(html).toContain('&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;Despeje preventivo');
    expect(html).toContain('&lt;script&gt;evil()&lt;/script&gt;Sacos');
  });

  it('escapa etiquetas HTML/XSS en popups de eventos de recuperación y codifica el ID en href', () => {
    const eventoRecuperacionMalicioso: EventoRecuperacionResponse = {
      id: 'rec-1" onclick="alert(1)',
      codigo: 'REC-2026-0099',
      nombre: '<script>steal()</script>Entrega Zinc',
      descripcion: null,
      sector: 'Las Ánimas <img src=x onerror=1>',
      direccionTexto: 'Pasaje <b>Sur</b>',
      prioridad: 'CRITICA',
      contactoNombre: null,
      contactoTelefono: null,
      latitud: -39.8142,
      longitud: -73.2459,
      estado: 'PLANIFICADA',
      familiasAfectadas: 3,
      cuadrante: null,
      mision: {
        id: 'mis-rec-1',
        codigo: 'MIS-REC-1',
        titulo: 'Entrega',
        estado: 'DESPACHADA',
        tipoMision: 'RECUPERACION',
      },
      patrulla: {
        id: 'pat-rec-1',
        nombre: 'Patrulla <svg onload=x>',
        estado: 'EN_RECUPERACION',
      },
      recursos: [
        {
          recursoId: 'rec-zinc',
          nombre: '<img src=x>Planchas Zinc',
          cantidadAsignada: 12,
        },
      ],
      creadoPorId: 'enc-1',
      creadoEn: '2026-11-25T10:00:00Z',
      actualizadoEn: '2026-11-25T10:00:00Z',
    };

    render(
      <MapaOperativoMandoInner
        eventosRecuperacion={[eventoRecuperacionMalicioso]}
        mostrarIncidentes={false}
        mostrarPrevenciones={false}
        mostrarRecuperaciones={true}
      />
    );

    expect(bindPopupMock).toHaveBeenCalledTimes(1);
    const recIconHtml = (divIconMock.mock.calls[0][0] as { html: string }).html;
    expect(recIconHtml).toContain('#0D9488');
    expect(recIconHtml).toContain('<svg');
    expect(recIconHtml).not.toContain('M18 0C8.05888');
    const html = String(bindPopupMock.mock.calls[0][0]);

    expect(html).not.toContain('<script>steal()</script>');
    expect(html).not.toContain('<svg onload=x>');
    expect(html).not.toContain('onclick="alert(1)"');
    expect(html).toContain('&lt;script&gt;steal()&lt;/script&gt;Entrega Zinc');
    expect(html).toContain(
      `href="/eventos-atp/recuperacion/${encodeURIComponent(eventoRecuperacionMalicioso.id)}"`
    );
  });
});

describe('MapaOperativoMandoInner — Capa de Telemetría GPS en Tiempo Real (HU-70)', () => {
  const ahoraMs = Date.parse('2026-11-28T15:00:15.000Z');

  const patrullaActiva: UnidadTelemetriaEnriquecida = {
    clave: 'PATRULLA:pat-1',
    unidadId: 'pat-1',
    tipoUnidad: 'PATRULLA',
    nombreUnidad: 'Patrulla Costanera 1',
    codigoUnidad: 'PAT-01',
    cuadranteNombre: 'Costa',
    misionCodigo: 'MIS-2026-0042',
    lat: -39.81422,
    lng: -73.24589,
    timestamp: '2026-11-28T15:00:00.000Z',
    recibidoEn: '2026-11-28T15:00:01.000Z',
    rumbo: 180.5,
    precision: 10.5,
    velocidad: 4.2,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renderiza marcador de unidad con rumbo rotado, popup enriquecido (velocidad km/h, precisión ±m, tiempo relativo) y actualiza posición sin recrear marcador', () => {
    const { rerender } = render(
      <MapaOperativoMandoInner
        unidadesTelemetria={[patrullaActiva]}
        mostrarIncidentes={false}
        mostrarPrevenciones={false}
        mostrarRecuperaciones={false}
        ahoraTickMs={ahoraMs}
      />
    );

    expect(markerMock).toHaveBeenCalledTimes(1);
    expect(markerMock).toHaveBeenCalledWith(
      [-39.81422, -73.24589],
      expect.objectContaining({ zIndexOffset: 600 })
    );

    const iconOpts = divIconMock.mock.calls[0][0] as { html: string; className: string };
    expect(iconOpts.className).toContain('marcador-telemetria-patrulla');
    expect(iconOpts.html).toContain('data-rumbo="181"');
    expect(iconOpts.html).toContain('rotate(181deg)');
    expect(iconOpts.html).toContain('border-radius: 0px');

    const popupHtml = String(bindPopupMock.mock.calls[0][0]);
    expect(popupHtml).toContain('Patrulla Costanera 1');
    expect(popupHtml).toContain('Patrulla Verificadora');
    expect(popupHtml).toContain('Hace 15 s');
    expect(popupHtml).toContain('-39.81422, -73.24589');
    expect(popupHtml).toContain('±11 m');
    expect(popupHtml).toContain('181° (S)');
    expect(popupHtml).toContain('15.1 km/h');

    // Al recibir nueva coordenada de la misma unidad, actualiza marcador existente en vez de recrearlo
    rerender(
      <MapaOperativoMandoInner
        unidadesTelemetria={[
          {
            ...patrullaActiva,
            lat: -39.815,
            lng: -73.246,
            rumbo: 90,
          },
        ]}
        mostrarIncidentes={false}
        mostrarPrevenciones={false}
        mostrarRecuperaciones={false}
        ahoraTickMs={ahoraMs}
      />
    );

    expect(markerMock).toHaveBeenCalledTimes(1);
    expect(setLatLngMock).toHaveBeenCalledWith([-39.815, -73.246]);
    expect(setIconMock).toHaveBeenCalledTimes(1);
    expect(setPopupContentMock).toHaveBeenCalledTimes(1);
  });

  it('dibuja círculo de precisión L.circle al seleccionar la unidad o activar la capa y retira marcador y círculo cuando la unidad queda inactiva', () => {
    const { rerender } = render(
      <MapaOperativoMandoInner
        unidadesTelemetria={[patrullaActiva]}
        unidadSeleccionadaClave="PATRULLA:pat-1"
        mostrarIncidentes={false}
        mostrarPrevenciones={false}
        mostrarRecuperaciones={false}
        ahoraTickMs={ahoraMs}
      />
    );

    expect(circleMock).toHaveBeenCalledWith(
      [-39.81422, -73.24589],
      expect.objectContaining({ radius: 10.5 })
    );

    // Retiro inmediato cuando la unidad desaparece de unidadesTelemetria
    rerender(
      <MapaOperativoMandoInner
        unidadesTelemetria={[]}
        unidadSeleccionadaClave={null}
        mostrarIncidentes={false}
        mostrarPrevenciones={false}
        mostrarRecuperaciones={false}
        ahoraTickMs={ahoraMs}
      />
    );

    // Se remueven tanto el marcador como el círculo de precisión
    expect(removeLayerMock).toHaveBeenCalledTimes(2);
  });

  it('centra el mapa con flyTo y abre el popup ante unidadCentrarSolicitud', () => {
    render(
      <MapaOperativoMandoInner
        unidadesTelemetria={[patrullaActiva]}
        unidadCentrarSolicitud={{ clave: 'PATRULLA:pat-1', seq: 1 }}
        mostrarIncidentes={false}
        mostrarPrevenciones={false}
        mostrarRecuperaciones={false}
        ahoraTickMs={ahoraMs}
      />
    );

    expect(flyToMock).toHaveBeenCalledWith(
      [-39.81422, -73.24589],
      15,
      expect.objectContaining({ duration: 0.6 })
    );
    expect(openPopupMock).toHaveBeenCalledTimes(1);
  });

  it('sanitiza contenido potencialmente XSS en popups de unidades de telemetría', () => {
    const unidadMaliciosa: UnidadTelemetriaEnriquecida = {
      ...patrullaActiva,
      clave: 'CUADRILLA:cuad-xss',
      unidadId: 'cuad-xss',
      tipoUnidad: 'CUADRILLA',
      nombreUnidad: '<script>alert("xss")</script>Cuadrilla Norte',
      cuadranteNombre: '<img src=x onerror=alert(1)>Norte',
    };

    render(
      <MapaOperativoMandoInner
        unidadesTelemetria={[unidadMaliciosa]}
        mostrarIncidentes={false}
        mostrarPrevenciones={false}
        mostrarRecuperaciones={false}
        ahoraTickMs={ahoraMs}
      />
    );

    const popupHtml = String(bindPopupMock.mock.calls[0][0]);
    expect(popupHtml).not.toContain('<script>alert("xss")</script>');
    expect(popupHtml).not.toContain('<img src=x onerror=alert(1)>');
    expect(popupHtml).toContain('&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;Cuadrilla Norte');
  });

  it('BUG-H70-WEB-02: re-vincula el botón "Ver Ficha de Cuadrilla" tras setPopupContent y limpia selección en popupclose', () => {
    const onSelectCuadrilla = vi.fn();
    const onSelectUnidad = vi.fn();
    const cuadrillaActiva: UnidadTelemetriaEnriquecida = {
      ...patrullaActiva,
      clave: 'CUADRILLA:cuad-99',
      unidadId: 'cuad-99',
      tipoUnidad: 'CUADRILLA',
      nombreUnidad: 'Cuadrilla Norte 99',
    };

    // Simular botón renderizado en DOM del popup abierto
    const btnDom = document.createElement('button');
    btnDom.id = 'btn-ver-telemetria-cuadrilla-cuad-99';
    document.body.appendChild(btnDom);

    try {
      const { rerender } = render(
        <MapaOperativoMandoInner
          unidadesTelemetria={[cuadrillaActiva]}
          onSelectCuadrilla={onSelectCuadrilla}
          onSelectUnidadTelemetria={onSelectUnidad}
          mostrarIncidentes={false}
          mostrarPrevenciones={false}
          mostrarRecuperaciones={false}
          ahoraTickMs={ahoraMs}
        />
      );

      const markerInst = markerMock.mock.results[0].value as {
        on: ReturnType<typeof vi.fn>;
      };

      // Verificar que popupclose está registrado y libera la selección (para retirar el círculo L.circle)
      const popupCloseCall = markerInst.on.mock.calls.find(
        (call: unknown[]) => call[0] === 'popupclose'
      );
      expect(popupCloseCall).toBeDefined();
      (popupCloseCall?.[1] as () => void)();
      expect(onSelectUnidad).toHaveBeenCalledWith(null);

      // Re-render simulando tick de 5 segundos (setPopupContent reemplaza DOM sin re-disparar popupopen)
      rerender(
        <MapaOperativoMandoInner
          unidadesTelemetria={[cuadrillaActiva]}
          onSelectCuadrilla={onSelectCuadrilla}
          onSelectUnidadTelemetria={onSelectUnidad}
          mostrarIncidentes={false}
          mostrarPrevenciones={false}
          mostrarRecuperaciones={false}
          ahoraTickMs={ahoraMs + 5000}
        />
      );

      btnDom.click();
      expect(onSelectCuadrilla).toHaveBeenCalledWith('cuad-99');
    } finally {
      btnDom.remove();
    }
  });

  it('centra el mapa en las coordenadas del hito de misión con popup sanitizado (HU-23)', () => {
    render(
      <MapaOperativoMandoInner
        mostrarIncidentes={false}
        mostrarPrevenciones={false}
        mostrarRecuperaciones={false}
        coordenadaCentrarSolicitud={{
          seq: 1,
          hitoId: 'hito-gps-1',
          misionId: 'mision-1',
          etiqueta: '<script>alert(1)</script>Llegada a Terreno',
          descripcion: 'Arribo al sector <img src=x onerror=alert(2)>',
          fechaHoraChile: '30-11-2026 20:55:00',
          latitud: -39.819588,
          longitud: -73.245209,
        }}
      />
    );

    expect(markerMock).toHaveBeenCalledWith(
      [-39.819588, -73.245209],
      expect.objectContaining({ zIndexOffset: 750 })
    );
    expect(flyToMock).toHaveBeenCalledWith([-39.819588, -73.245209], 16, { duration: 0.6 });
    expect(openPopupMock).toHaveBeenCalled();

    const popupHtml = String(bindPopupMock.mock.calls[0][0]);
    expect(popupHtml).not.toContain('<script>alert(1)</script>');
    expect(popupHtml).not.toContain('<img src=x onerror=alert(2)>');
    expect(popupHtml).toContain('&lt;script&gt;alert(1)&lt;/script&gt;Llegada a Terreno');
  });
});
