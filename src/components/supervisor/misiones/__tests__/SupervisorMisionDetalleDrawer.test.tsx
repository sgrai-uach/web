import React from 'react';
import '@testing-library/jest-dom/vitest';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { SupervisorMisionDetalleDrawer } from '../SupervisorMisionDetalleDrawer';
import * as misionesServiceModule from '@/services/misionesService';

vi.mock('@/services/misionesService', () => ({
  DEFAULT_ENCARGADO_ID: '00000000-0000-4000-8000-000000000003',
  obtenerDetalleMision: vi.fn(),
}));

describe('SupervisorMisionDetalleDrawer (H48)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('muestra justificación de rechazo, bitácora de hitos e informe técnico final sin controles de mutación', async () => {
    vi.mocked(misionesServiceModule.obtenerDetalleMision).mockResolvedValueOnce({
      exito: true,
      mensaje: 'OK',
      datos: {
        id: 'm-rech-1',
        codigo: 'MIS-2026-0099',
        titulo: 'Despeje de árbol en Av. Picarte',
        descripcion: 'Retiro de ramas en calzada',
        tipoMision: 'ATENCION_CUADRILLA',
        estado: 'RECHAZADA',
        prioridad: 'ALTA',
        justificacionRechazo: 'Falla mecánica en camión grúa impide el desplazamiento.',
        fechaInicio: '2026-12-03T10:00:00.000Z',
        fechaCierre: '2026-12-03T10:25:00.000Z',
        creadoEn: '2026-12-03T09:45:00.000Z',
        actualizadoEn: '2026-12-03T10:25:00.000Z',
        creadoPor: null,
        encargado: null,
        incidente: {
          id: 'inc-1',
          codigo: 'INC-2026-010',
          codigoSeguimiento: 'SEG-010',
          tipoAfectacion: 'CAIDA_ARBOL',
          descripcion: 'Árbol sobre vía',
          direccion: 'Av. Picarte 1200',
          latitud: -39.82,
          longitud: -73.24,
          estado: 'VERIFICANDO',
          prioridad: 'ALTA',
          requiereAsistenciaSocial: false,
          delegacionNombre: 'Sur',
        },
        prevencion: null,
        cuadrilla: {
          id: 'cuad-1',
          nombre: 'Cuadrilla Sur 1',
          estado: 'DISPONIBLE',
          delegacionNombre: 'Sur',
          delegado: { id: 'del-1', nombre: 'Carlos Gómez', email: 'carlos@valdivia.cl' },
          recursos: [],
        },
        patrulla: null,
        bitacoraTiempos: [
          {
            id: 'h-1',
            hito: 'CUADRILLA_DESPACHADA',
            fecha: '2026-12-03',
            hora: '09:45:00',
            timestamp: '2026-12-03T09:45:00.000Z',
            descripcion: 'Cuadrilla despachada a terreno',
          },
          {
            id: 'h-2',
            hito: 'MISION_RECHAZADA',
            fecha: '2026-12-03',
            hora: '10:25:00',
            timestamp: '2026-12-03T10:25:00.000Z',
            descripcion: 'Misión rechazada por falla mecánica',
          },
        ],
        reportesTerreno: [
          {
            id: 'rep-1',
            misionId: 'm-rech-1',
            tipoReporte: 'REPORTE_CUADRILLA',
            evaluador: {
              id: 'del-1',
              nombre: 'Carlos Gómez',
              email: 'carlos@valdivia.cl',
              rut: '12345678-9',
            },
            resumenTecnico: 'Se realizó evaluación preliminar de perímetro antes del repliegue.',
            accionesRealizadas: 'Señalización preventiva instalada',
            requiereApoyoAdicional: false,
            danosEstimados: 'Sin daños estructurales',
            observaciones: 'Se requiere grúa de reemplazo',
            personasAfectadas: 0,
            estadoTerreno: 'REQUIERE_SEGUIMIENTO',
            adjuntos: [],
            creadoEn: '2026-12-03T10:20:00.000Z',
            actualizadoEn: '2026-12-03T10:20:00.000Z',
          },
        ],
      },
    });

    const onCerrar = vi.fn();
    render(
      <SupervisorMisionDetalleDrawer
        misionId="m-rech-1"
        userId="00000000-0000-4000-8000-000000000010"
        onCerrar={onCerrar}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('MIS-2026-0099')).toBeInTheDocument();
    });

    // Justificación de rechazo
    expect(screen.getByTestId('drawer-justificacion-rechazo')).toHaveTextContent(
      'Falla mecánica en camión grúa impide el desplazamiento.'
    );

    // Bitácora de hitos
    expect(screen.getByText('Bitácora Cronológica de Operaciones (2)')).toBeInTheDocument();
    expect(screen.getByText('Cuadrilla despachada a terreno')).toBeInTheDocument();

    // Informe técnico final
    expect(
      screen.getByText('Se realizó evaluación preliminar de perímetro antes del repliegue.')
    ).toBeInTheDocument();

    // Solo lectura: no hay botones de despacho, reasignación, cancelación ni cierre operativo
    expect(
      screen.queryByRole('button', { name: /despachar|reasignar|cancelar|cerrar misión|editar/i })
    ).toBeNull();

    // Cierre del drawer
    fireEvent.click(screen.getByRole('button', { name: 'Cerrar detalle' }));
    expect(onCerrar).toHaveBeenCalledTimes(1);
  });

  it('BUG-H48-WEB-02: misión RECUPERACION muestra nombre, recursos, reportePatrulla y Evento ATP sin encabezado preventivo contradictorio', async () => {
    vi.mocked(misionesServiceModule.obtenerDetalleMision).mockResolvedValueOnce({
      exito: true,
      mensaje: 'OK',
      datos: {
        id: 'm-rec-1',
        codigo: 'MIS-2026-9006',
        titulo: 'Rehabilitación de pasarela',
        descripcion: 'Reponer tablones dañados por temporal',
        tipoMision: 'RECUPERACION',
        estado: 'COMPLETADA',
        prioridad: 'ALTA',
        justificacionRechazo: null,
        fechaInicio: '2026-12-02T09:00:00.000Z',
        fechaCierre: '2026-12-02T17:00:00.000Z',
        creadoEn: '2026-12-02T08:00:00.000Z',
        actualizadoEn: '2026-12-02T17:00:00.000Z',
        creadoPor: null,
        encargado: null,
        incidente: null,
        prevencion: null,
        eventoAtp: {
          id: 'atp-1',
          codigo: 'ATP-2026-001',
          nombre: 'Sistema Frontal Invierno',
          nivelAlerta: 'ROJA',
          estado: 'ACTIVO',
        },
        recuperacion: {
          id: 'rec-1',
          codigo: 'REC-2026-0001',
          nombre: 'Rehabilitación Pasarela Collico',
          estado: 'COMPLETADA',
          sector: 'Collico',
          recursos: [
            {
              recursoId: 'r-1',
              nombre: 'Madera impregnada 2x6',
              esIndividual: false,
              cantidadAsignada: 20,
            },
          ],
          reportePatrulla: {
            resumen: 'Pasarela habilitada y asegurada.',
            consumos: [{ recursoId: 'r-1', cantidadConsumida: 18 }],
            reportadoEn: '2026-12-02T16:45:00.000Z',
            reportadoPor: { id: 'u-pat-1', nombre: 'Pedro Patrullero' },
          },
        },
        cuadrilla: null,
        patrulla: null,
        bitacoraTiempos: [],
        reportesTerreno: [],
      },
    });

    render(
      <SupervisorMisionDetalleDrawer misionId="m-rec-1" userId="sup-1" onCerrar={vi.fn()} />
    );

    await waitFor(() => {
      expect(screen.getByText('MIS-2026-9006')).toBeInTheDocument();
    });

    expect(screen.queryByText('Punto Crítico Preventivo Asociado')).toBeNull();
    expect(
      screen.queryByText(/Misión operativa independiente sin incidente ni punto preventivo asociado/i)
    ).toBeNull();
    expect(screen.getByTestId('drawer-recuperacion-section')).toHaveTextContent(
      'Rehabilitación Pasarela Collico'
    );
    expect(screen.getByTestId('drawer-recuperacion-recursos')).toHaveTextContent(
      'Madera impregnada 2x6'
    );
    expect(screen.getByTestId('drawer-recuperacion-reporte')).toHaveTextContent(
      'Pedro Patrullero'
    );
    expect(screen.getByTestId('drawer-recuperacion-reporte')).toHaveTextContent('18');
    expect(screen.getByTestId('drawer-evento-atp-section')).toHaveTextContent('ATP-2026-001');
  });

  it('BUG-H48-WEB-02: misión PREVENCION con eventoPrevencion muestra su contexto y Evento ATP', async () => {
    vi.mocked(misionesServiceModule.obtenerDetalleMision).mockResolvedValueOnce({
      exito: true,
      mensaje: 'OK',
      datos: {
        id: 'm-prev-1',
        codigo: 'MIS-2026-9005',
        titulo: 'Limpieza preventiva',
        descripcion: null,
        tipoMision: 'PREVENCION',
        estado: 'EN_CURSO',
        prioridad: 'MEDIA',
        justificacionRechazo: null,
        fechaInicio: '2026-12-01T10:00:00.000Z',
        fechaCierre: null,
        creadoEn: '2026-12-01T09:00:00.000Z',
        actualizadoEn: '2026-12-01T10:00:00.000Z',
        creadoPor: null,
        encargado: null,
        incidente: null,
        prevencion: null,
        eventoPrevencion: {
          id: 'ep-1',
          codigo: 'PREV-2026-9005',
          nombre: 'Limpieza Sumideros Norte',
          descripcion: 'Despeje de rejillas',
          sector: 'Las Ánimas',
          direccion: 'Av. Pedro Aguirre Cerda 400',
          estado: 'EN_EJECUCION',
          latitud: -39.805,
          longitud: -73.235,
          delegacionNombre: 'Delegación Municipal Norte',
        },
        eventoAtp: {
          id: 'atp-1',
          codigo: 'ATP-2026-001',
          nombre: 'Alerta Meteorológica',
          nivelAlerta: 'AMARILLA',
          estado: 'ACTIVO',
        },
        cuadrilla: null,
        patrulla: null,
        bitacoraTiempos: [],
        reportesTerreno: [],
      },
    });

    render(
      <SupervisorMisionDetalleDrawer misionId="m-prev-1" userId="sup-1" onCerrar={vi.fn()} />
    );

    await waitFor(() => {
      expect(screen.getByTestId('drawer-evento-prevencion-section')).toBeInTheDocument();
    });
    expect(screen.getByTestId('drawer-evento-prevencion-section')).toHaveTextContent(
      'PREV-2026-9005'
    );
    expect(screen.getByTestId('drawer-evento-atp-section')).toHaveTextContent('ATP-2026-001');
    expect(screen.queryByText('Punto Crítico Preventivo Asociado')).toBeNull();
  });

  it('BUG-H48-WEB-03: misión VERIFICACION formatea CAIDA_ARBOL en h2 y usa chips size=md en cabecera', async () => {
    vi.mocked(misionesServiceModule.obtenerDetalleMision).mockResolvedValueOnce({
      exito: true,
      mensaje: 'OK',
      datos: {
        id: 'm-ver-1',
        codigo: 'MIS-2026-0300',
        titulo: 'Verificación',
        descripcion: null,
        tipoMision: 'VERIFICACION',
        estado: 'EN_CURSO',
        prioridad: 'ALTA',
        justificacionRechazo: null,
        fechaInicio: '2026-12-01T10:00:00.000Z',
        fechaCierre: null,
        creadoEn: '2026-12-01T09:00:00.000Z',
        actualizadoEn: '2026-12-01T10:00:00.000Z',
        creadoPor: null,
        encargado: null,
        incidente: {
          id: 'inc-v1',
          codigo: 'INC-2026-300',
          codigoSeguimiento: 'SEG-300',
          tipoAfectacion: 'CAIDA_ARBOL',
          descripcion: null,
          direccion: 'Picarte 1000',
          latitud: -39.82,
          longitud: -73.24,
          estado: 'VERIFICANDO',
          prioridad: 'ALTA',
          requiereAsistenciaSocial: false,
          delegacionNombre: 'Sur',
        },
        prevencion: null,
        cuadrilla: null,
        patrulla: null,
        bitacoraTiempos: [],
        reportesTerreno: [],
      },
    });

    render(
      <SupervisorMisionDetalleDrawer misionId="m-ver-1" userId="sup-1" onCerrar={vi.fn()} />
    );

    await waitFor(() => {
      expect(screen.getByText('Verificación: Caída de Árbol - INC-2026-300')).toBeInTheDocument();
    });
    expect(screen.queryByText(/CAIDA_ARBOL/)).toBeNull();

    const soloLecturaBadge = screen.getByText('Solo lectura').parentElement;
    expect(soloLecturaBadge?.className).toMatch(/md/);
  });

  it('cierra con Escape y maneja errores 403 y 404', async () => {
    const onCerrar = vi.fn();
    vi.mocked(misionesServiceModule.obtenerDetalleMision).mockResolvedValueOnce({
      exito: false,
      codigoError: 404,
      mensaje: 'La misión solicitada no existe o fue eliminada.',
    });

    const { rerender } = render(
      <SupervisorMisionDetalleDrawer misionId="m-404" userId="sup-1" onCerrar={onCerrar} />
    );

    await waitFor(() => {
      expect(screen.getByText('Misión No Encontrada')).toBeInTheDocument();
    });

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onCerrar).toHaveBeenCalledTimes(1);

    vi.mocked(misionesServiceModule.obtenerDetalleMision).mockResolvedValueOnce({
      exito: false,
      codigoError: 403,
      mensaje: 'Acceso restringido',
    });

    rerender(
      <SupervisorMisionDetalleDrawer misionId="m-403" userId="sup-1" onCerrar={onCerrar} />
    );

    await waitFor(() => {
      expect(screen.getByText('Acceso Restringido')).toBeInTheDocument();
    });
  });
});
