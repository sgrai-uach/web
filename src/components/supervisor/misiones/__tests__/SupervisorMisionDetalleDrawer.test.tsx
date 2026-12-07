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
});
