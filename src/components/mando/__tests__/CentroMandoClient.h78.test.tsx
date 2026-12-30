import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, waitFor, act } from '@testing-library/react';
import { CentroMandoClient } from '../CentroMandoClient';
import { ToastProvider } from '@/components/ui/Toast';
import * as incidentesService from '@/services/incidentesService';
import { cuadrillasService } from '@/services/cuadrillasService';
import { listarEventosPrevencion } from '@/services/prevencionService';
import { patrullasService } from '@/services/patrullasService';
import { usePrevencionSocket } from '@/hooks/usePrevencionSocket';

const mapaPropsCapture: { current: Record<string, unknown> | null } = { current: null };

vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams('vista=mapa'),
  usePathname: () => '/gestion/centro-incidentes',
}));

vi.mock('@/hooks/usePermisosMando', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/hooks/usePermisosMando')>();
  return {
    ...actual,
    usePuedeVerKanban: () => true,
    usePuedeVerMapaEncargado: () => true,
    usePuedeLeerRecuperacion: () => true,
    usePuedeLeerPrevencion: () => true,
    usePuedeLeerTelemetria: () => true,
    usePuedeResolverIncidente: () => true,
  };
});

vi.mock('@/hooks/usePuedeAsignarMision', () => ({
  usePuedeAsignarMision: () => true,
}));

vi.mock('@/hooks/useIncidentesKpis', () => ({
  useIncidentesKpis: () => ({
    kpis: null,
    cargando: false,
    cuadranteId: '',
    setCuadranteId: vi.fn(),
    cuadrantes: [],
    refrescarKpis: vi.fn(),
    conectado: true,
  }),
}));

vi.mock('@/hooks/usePrevencionSocket', () => ({
  usePrevencionSocket: vi.fn(),
}));

vi.mock('@/hooks/useRecuperacionSocket', () => ({
  useRecuperacionSocket: vi.fn(),
}));

vi.mock('@/hooks/useCatalogos', () => ({
  useCatalogos: () => ({
    nombresCuadrantes: ['Norte', 'Sur', 'Costa', 'Calle Calle'],
    cargando: false,
  }),
}));

vi.mock('@/services/catalogosService', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/services/catalogosService')>();
  return {
    ...actual,
    catalogosService: {
      ...actual.catalogosService,
      resolverCuadranteId: vi.fn().mockReturnValue(undefined),
      getCatalogos: vi.fn().mockResolvedValue({
        roles: [],
        cuadrantes: [],
        especialidades: [],
        cargos: [],
      }),
    },
  };
});

vi.mock('@/services/cuadrillasService', () => ({
  cuadrillasService: {
    obtenerCuadrillas: vi.fn(),
  },
}));

vi.mock('@/services/prevencionService', () => ({
  listarEventosPrevencion: vi.fn(),
}));

vi.mock('@/services/patrullasService', () => ({
  patrullasService: {
    listar: vi.fn(),
  },
}));

vi.mock('../MapaOperativoMando', () => ({
  MapaOperativoMando: (props: Record<string, unknown>) => {
    mapaPropsCapture.current = props;
    return <div data-testid="mapa-operativo-mock" />;
  },
}));

vi.mock('../IncidenteDetalleDrawer', () => ({
  IncidenteDetalleDrawer: () => null,
}));

vi.mock('@/components/admin/cuadrillas/CuadrillaDetalleDrawer', () => ({
  default: () => null,
}));

vi.mock('@/components/mando/ModalCrearEventoPrevencion', () => ({
  ModalCrearEventoPrevencion: () => null,
  default: () => null,
}));

describe('CentroMandoClient - Tiempo real H78 en Centro de Mando', () => {
  const eventoActivo = {
    id: 'prev-h78-1',
    codigo: 'PREV-2026-0078',
    nombre: 'Dragado preventivo',
    descripcion: 'Mitigación en curso',
    sector: 'Collico',
    direccionTexto: null,
    prioridad: 'ALTA' as const,
    estado: 'EN_EJECUCION' as const,
    latitud: -39.8456,
    longitud: -73.2389,
    ubicacionGeoJson: null,
    cuadrante: { id: 'del-1', codigo: 'SUR', nombre: 'Sur' },
    puntoCritico: null,
    patrulla: { id: 'pat-1', nombre: 'Patrulla Sur', estado: 'EN_PREVENCION' },
    cuadrilla: null,
    mision: null,
    creadoEn: '2026-12-01T07:00:00Z',
    actualizadoEn: '2026-12-01T07:30:00Z',
  };

  beforeEach(() => {
    vi.clearAllMocks();
    mapaPropsCapture.current = null;

    vi.mocked(cuadrillasService.obtenerCuadrillas).mockResolvedValue({
      cuadrillas: [],
      meta: { total: 0, pagina: 1, limite: 100, totalPaginas: 0 },
    } as never);
    vi.spyOn(incidentesService, 'listarIncidentes').mockResolvedValue({
      exito: true,
      incidentes: [],
      paginacion: {
        total: 0,
        pagina: 1,
        limite: 20,
        totalPaginas: 0,
        tieneSiguiente: false,
        tieneAnterior: false,
      },
      mensaje: 'OK',
    } as never);
    vi.mocked(listarEventosPrevencion).mockResolvedValue({
      message: 'OK',
      data: [
        eventoActivo,
        {
          ...eventoActivo,
          id: 'prev-cerrado',
          codigo: 'PREV-2026-0001',
          estado: 'COMPLETADA' as const,
        },
      ],
      meta: {
        total: 2,
        page: 1,
        limit: 100,
        totalPages: 1,
        hasNext: false,
        hasPrev: false,
      },
    } as never);
    vi.mocked(patrullasService.listar).mockResolvedValue({
      exito: true,
      mensaje: 'OK',
      data: [],
      meta: { total: 0, page: 1, limit: 100, totalPages: 1, hasNext: false, hasPrev: false },
    } as never);
  });

  it('retira el evento del mapa, refresca patrullas y notifica al recibir prevencion:actualizada CERRADA', async () => {
    render(
      <ToastProvider>
        <CentroMandoClient />
      </ToastProvider>
    );

    await waitFor(() => {
      const eventos = mapaPropsCapture.current?.eventosPrevencion as
        | Array<{ id: string }>
        | undefined;
      expect(eventos?.some((e) => e.id === 'prev-h78-1')).toBe(true);
      // Los eventos COMPLETADA no se cargan como marcadores activos en el mapa
      expect(eventos?.some((e) => e.id === 'prev-cerrado')).toBe(false);
    });

    const socketOptions = vi.mocked(usePrevencionSocket).mock.calls.at(-1)?.[0];
    expect(socketOptions?.onPrevencionActualizada).toBeTypeOf('function');
    expect(socketOptions?.onPuntoCriticoActualizado).toBeTypeOf('function');

    vi.mocked(patrullasService.listar).mockClear();

    await act(async () => {
      socketOptions?.onPrevencionActualizada?.({
        id: 'prev-h78-1',
        codigo: 'PREV-2026-0078',
        estado: 'COMPLETADA',
        accion: 'CERRADA',
      });
    });

    await waitFor(() => {
      const eventos = mapaPropsCapture.current?.eventosPrevencion as Array<{ id: string }>;
      expect(eventos.some((e) => e.id === 'prev-h78-1')).toBe(false);
      expect(patrullasService.listar).toHaveBeenCalled();
    });
  });

  it('retira el evento del mapa y refresca patrullas ante punto_critico:actualizado de cierre', async () => {
    render(
      <ToastProvider>
        <CentroMandoClient />
      </ToastProvider>
    );

    await waitFor(() => {
      const eventos = mapaPropsCapture.current?.eventosPrevencion as Array<{ id: string }>;
      expect(eventos.some((e) => e.id === 'prev-h78-1')).toBe(true);
    });

    const socketOptions = vi.mocked(usePrevencionSocket).mock.calls.at(-1)?.[0];
    vi.mocked(patrullasService.listar).mockClear();

    await act(async () => {
      socketOptions?.onPuntoCriticoActualizado?.({
        id: 'pc-1',
        codigo: 'PC-1',
        nombre: 'Punto crítico',
        eventoPrevencionId: 'prev-h78-1',
        eventoPrevencionCodigo: 'PREV-2026-0078',
        estadoEvento: 'COMPLETADA',
        accion: 'EVENTO_PREVENCION_CERRADO',
      });
    });

    await waitFor(() => {
      const eventos = mapaPropsCapture.current?.eventosPrevencion as Array<{ id: string }>;
      expect(eventos.some((e) => e.id === 'prev-h78-1')).toBe(false);
      expect(patrullasService.listar).toHaveBeenCalled();
    });
  });
});
