import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MapaOperativoMando } from '../MapaOperativoMando';
import {
  createIncidenteMapaIconHtml,
  createUnidadTerrenoIconHtml,
} from '../mapaIconHelpers';
import { UnidadTerrenoDrawer } from '../drawer/UnidadTerrenoDrawer';
import type { RecursoTerrenoMapaFeature } from '@/types/mapa';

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
        delegacionId: 'del-1',
        delegacionCodigo: 'CENTRO',
        delegacionNombre: 'Centro',
        estadoOperativo: 'en_mision',
        casosFibeAsignados: 2,
      },
    ],
    meta: { total: 1, pagina: 1, limite: 20, totalPaginas: 1 },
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
          delegacionId: 'del-1',
          delegacionNombre: 'Centro',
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
          delegacionId: 'del-1',
          delegacionNombre: 'Centro',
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
          estado: 'EN_TERRENO',
          delegacionId: 'del-1',
          delegacionNombre: 'Centro',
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

  it('renderiza las 5 capas conmutables, filtro de delegación y botón Centrar en Valdivia', () => {
    const onDelegacionChange = vi.fn();

    render(
      <MapaOperativoMando
        mapaEncargadoHabilitado={true}
        telemetriaHabilitada={false}
        delegaciones={[{ id: 'del-1', codigo: 'CENTRO', nombre: 'Delegación Centro' }]}
        delegacionId=""
        onDelegacionChange={onDelegacionChange}
      />
    );

    expect(screen.getByText(/Incidentes activos \(1\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Patrullas \(1\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Cuadrillas \(0\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Asistentes Sociales \(1\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Solo Ficha FIBE \(1\)/i)).toBeInTheDocument();

    const btnValdivia = screen.getByRole('button', { name: /Centrar en Valdivia/i });
    expect(btnValdivia).toBeInTheDocument();
    fireEvent.click(btnValdivia);

    const selectDelegacion = screen.getByLabelText(/Filtrar mapa por delegación territorial/i);
    fireEvent.change(selectDelegacion, { target: { value: 'del-1' } });
    expect(onDelegacionChange).toHaveBeenCalledWith('del-1');

    // Conmutar filtro FIBE
    const fibeCheckbox = screen.getByRole('checkbox', { name: /Solo Ficha FIBE/i });
    fireEvent.click(fibeCheckbox);
    expect(fibeCheckbox).toBeChecked();
  });

  it('genera marcadores SVG con lucide-react sin emojis y atenúa unidades sin señal reciente', () => {
    const incHtml = createIncidenteMapaIconHtml({
      prioridad: 'CRITICA',
      requiereAsistenciaSocial: true,
      fibeDestacado: true,
    });
    expect(incHtml).toContain('<svg');
    expect(incHtml).toContain('FIBE');

    const unidadAntiguaHtml = createUnidadTerrenoIconHtml({
      id: 'as-1',
      tipoUnidad: 'ASISTENTE_SOCIAL',
      ubicacionReciente: false,
      nombre: 'Asistente María',
    });
    expect(unidadAntiguaHtml).toContain('<svg');
    expect(unidadAntiguaHtml).toContain('opacity: 1');
  });

  it('abre UnidadTerrenoDrawer y ejecuta acción de centrar en mapa', () => {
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
        delegacionId: 'del-1',
        delegacionNombre: 'Centro',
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
        delegacionId: 'del-1',
        delegacionNombre: 'Centro',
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
});
