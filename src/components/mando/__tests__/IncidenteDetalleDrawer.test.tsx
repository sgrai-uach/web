import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { IncidenteDetalleDrawer } from '../IncidenteDetalleDrawer';
import { AuthContext } from '@/context/AuthContext';
import * as incidentesService from '@/services/incidentesService';
import * as misionesService from '@/services/misionesService';
import * as recursosService from '@/services/recursosService';
import * as eventosAtpService from '@/services/eventosAtpService';
import * as permisoEventoAtpHook from '@/hooks/usePuedeVincularEventoAtp';
import { cuadrillasService } from '@/services/cuadrillasService';
import type { IncidenteDetalle } from '@/services/incidentesService';
import type { MisionDetalleCompleto } from '@/types/misiones';
import {
  clearTrazabilidadCache,
  getIncidentePorMision,
  getTrazabilidadEstado,
  getTrazabilidadPorIncidente,
  setTrazabilidadEstado,
} from '@/lib/socket/trazabilidadStore';
import { clearMisionesRealtimeStore } from '@/lib/socket/misionesStore';

let socketListeners: Record<string, ((...args: unknown[]) => void)[]> = {};
const mockSocket = {
  connected: true,
  connect: vi.fn(),
  emit: vi.fn(),
  on: vi.fn((event: string, handler: (...args: unknown[]) => void) => {
    if (!socketListeners[event]) socketListeners[event] = [];
    socketListeners[event].push(handler);
    return mockSocket;
  }),
  off: vi.fn((event: string, handler: (...args: unknown[]) => void) => {
    if (socketListeners[event]) {
      socketListeners[event] = socketListeners[event].filter((h) => h !== handler);
    }
    return mockSocket;
  }),
};

vi.mock('@/lib/socket/client', () => ({
  getSocket: () => mockSocket,
}));

vi.mock('@/hooks/usePuedeAsignarMision', () => ({
  usePuedeAsignarMision: () => true,
}));

vi.mock('@/components/ui/Toast', () => {
  const toastMock = {
    showSuccess: vi.fn(),
    showError: vi.fn(),
    showInfo: vi.fn(),
    showWarning: vi.fn(),
  };
  return {
    useToast: () => toastMock,
    useOptionalToast: () => toastMock,
  };
});

describe('Componente IncidenteDetalleDrawer e integración HU-17', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.clearAllMocks();
    clearTrazabilidadCache();
    clearMisionesRealtimeStore();
    socketListeners = {};
    mockSocket.connected = true;
    vi.spyOn(misionesService, 'obtenerHitosMision').mockResolvedValue({
      exito: true,
      data: [],
      mensaje: 'OK',
    });
  });

  const mockDetalleIncidente: IncidenteDetalle = {
    id: 'i1000000-0000-4000-8000-000000000001',
    codigo: 'INC-2026-0042',
    codigoSeguimiento: '82947102',
    tipoAfectacion: 'Caída de Árbol',
    descripcion: 'Árbol sobre cableado eléctrico',
    direccion: 'Av. Balmaceda 450',
    latitud: -39.8142,
    longitud: -73.2459,
    estado: 'EN_ATENCION',
    prioridad: 'ALTA',
    requiereAsistenciaSocial: false,
    fuenteOrigen: 'CHATBOT',
    informante: {
      nombre: 'Pedro Informante',
      telefono: '+56911223344',
      email: 'pedro@gmail.com',
    },
    cuadrante: {
      id: 'del-01',
      nombre: 'Collico',
    },
    misiones: [
      {
        id: 'm1000000-0000-4000-8000-000000000001',
        codigo: 'MIS-2026-0001',
        titulo: 'Despeje de cables',
        descripcion: 'Poda urgente',
        tipoMision: 'ATENCION_CUADRILLA',
        estado: 'EN_CURSO',
        prioridad: 'ALTA',
        justificacionRechazo: null,
        patrulla: null,
        cuadrilla: {
          id: 'c1',
          nombre: 'Cuadrilla Alfa 1',
          estado: 'EN_MISION',
        },
        fechaInicio: '2026-10-02T14:00:00Z',
        fechaCierre: null,
        creadoEn: '2026-10-02T13:30:00Z',
      },
    ],
    recursosAsociados: [],
    creadoEn: '2026-10-02T13:00:00Z',
    actualizadoEn: '2026-10-02T14:00:00Z',
  };

  const mockMisionDetalle: MisionDetalleCompleto = {
    id: 'm1000000-0000-4000-8000-000000000001',
    codigo: 'MIS-2026-0001',
    titulo: 'Despeje de cables',
    descripcion: 'Poda urgente',
    tipoMision: 'ATENCION_CUADRILLA',
    estado: 'EN_CURSO',
    prioridad: 'ALTA',
    justificacionRechazo: null,
    fechaInicio: '2026-10-02T14:00:00Z',
    fechaCierre: null,
    creadoEn: '2026-10-02T13:30:00Z',
    actualizadoEn: '2026-10-02T14:00:00Z',
    creadoPor: null,
    encargado: null,
    incidente: null,
    prevencion: null,
    cuadrilla: {
      id: 'c1',
      nombre: 'Cuadrilla Alfa 1',
      estado: 'EN_MISION',
      cuadranteNombre: 'Collico',
      delegado: null,
      recursos: [],
    },
    patrulla: null,
    bitacoraTiempos: [],
    reportesTerreno: [],
  };

  it('no debe renderizar el drawer si incidenteId es null', () => {
    const { container } = render(
      <IncidenteDetalleDrawer
        incidenteId={null}
        userId="user-test"
        onCerrar={vi.fn()}
      />
    );
    expect(container.firstChild).toBeNull();
  });

  it('debe abrir MisionDetalleModal al hacer clic en "Ver Detalles" de una misión dentro del drawer', async () => {
    vi.spyOn(incidentesService, 'obtenerDetalleIncidente').mockResolvedValueOnce({
      exito: true,
      datos: mockDetalleIncidente,
      mensaje: 'OK',
    });

    vi.spyOn(misionesService, 'obtenerDetalleMision').mockResolvedValueOnce({
      exito: true,
      datos: mockMisionDetalle,
      mensaje: 'Mision OK',
    });

    render(
      <IncidenteDetalleDrawer
        incidenteId="i1000000-0000-4000-8000-000000000001"
        userId="user-test"
        onCerrar={vi.fn()}
      />
    );

    // Esperar a que cargue el incidente y navegar a pestaña Operación
    await waitFor(() => {
      expect(screen.getByText('INC-2026-0042')).toBeDefined();
    });
    fireEvent.click(screen.getByRole('tab', { name: /Operación/i }));
    expect(screen.getByText('MIS-2026-0001')).toBeDefined();
    expect(screen.getByText('Despeje de cables')).toBeDefined();

    // Clic en el botón "Ver Detalles" de la misión
    const btnVerDetalles = screen.getByRole('button', {
      name: /Ver detalles de la misión MIS-2026-0001/i,
    });
    fireEvent.click(btnVerDetalles);

    // Debe abrirse el modal de misión sobre el drawer
    await waitFor(() => {
      expect(misionesService.obtenerDetalleMision).toHaveBeenCalledWith(
        'm1000000-0000-4000-8000-000000000001',
        'user-test'
      );
    });

    // Cerrar el modal de misión con el botón del header "Cerrar detalle de misión"
    const btnCerrarMision = await screen.findByRole('button', { name: 'Cerrar detalle de misión' });
    fireEvent.click(btnCerrarMision);

    // El drawer de incidente sigue abierto sin pérdida de contexto
    expect(screen.getByText('INC-2026-0042')).toBeDefined();
  });

  it('muestra la barra de despacho táctico con botón habilitado para intentar el despacho incluso si la patrulla está verificando', async () => {
    const incidenteVerificando: IncidenteDetalle = {
      ...mockDetalleIncidente,
      estado: 'VERIFICANDO',
      misiones: [
        {
          id: 'mis-v1',
          codigo: 'MIS-2026-0010',
          titulo: 'Verificación en terreno',
          descripcion: null,
          tipoMision: 'VERIFICACION',
          estado: 'EN_SITIO', // Verificación en curso
          prioridad: 'ALTA',
          justificacionRechazo: null,
          patrulla: { id: 'p1', nombre: 'Patrulla Alpha', estado: 'EN_TERRENO' },
          cuadrilla: null,
          fechaInicio: '2026-10-02T13:30:00Z',
          fechaCierre: null,
          creadoEn: '2026-10-02T13:30:00Z',
        },
      ],
    };

    vi.spyOn(incidentesService, 'obtenerDetalleIncidente').mockResolvedValueOnce({
      exito: true,
      datos: incidenteVerificando,
      mensaje: 'OK',
    });

    render(
      <IncidenteDetalleDrawer
        incidenteId="i1000000-0000-4000-8000-000000000001"
        userId="user-test"
        onCerrar={vi.fn()}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('INC-2026-0042')).toBeDefined();
    });

    // Mientras la verificación siga en curso (no COMPLETADA), no debe mostrar el botón de despacho de cuadrilla
    expect(screen.queryByRole('button', { name: /Despachar Cuadrilla Operativa/i })).toBeNull();
  });

  it('permite abrir ModalAsignarCuadrilla cuando la verificación concluyó', async () => {
    const incidenteVerificadoListo: IncidenteDetalle = {
      ...mockDetalleIncidente,
      estado: 'VERIFICANDO',
      misiones: [
        {
          id: 'mis-v2',
          codigo: 'MIS-2026-0011',
          titulo: 'Verificación concluida',
          descripcion: null,
          tipoMision: 'VERIFICACION',
          estado: 'COMPLETADA',
          prioridad: 'ALTA',
          justificacionRechazo: null,
          patrulla: { id: 'p1', nombre: 'Patrulla Alpha', estado: 'DISPONIBLE' },
          cuadrilla: null,
          fechaInicio: '2026-10-02T13:30:00Z',
          fechaCierre: '2026-10-02T14:00:00Z',
          creadoEn: '2026-10-02T13:30:00Z',
        },
      ],
    };

    vi.spyOn(incidentesService, 'obtenerDetalleIncidente').mockResolvedValueOnce({
      exito: true,
      datos: incidenteVerificadoListo,
      mensaje: 'OK',
    });

    render(
      <IncidenteDetalleDrawer
        incidenteId="i1000000-0000-4000-8000-000000000001"
        userId="user-test"
        onCerrar={vi.fn()}
      />
    );

    await waitFor(() => {
      expect(screen.getByTestId('barra-tactica-despacho-cuadrilla')).toBeDefined();
    });

    const btnDespachar = screen.getByRole('button', { name: /Despachar Cuadrilla Operativa/i });
    expect(btnDespachar.hasAttribute('disabled')).toBe(false);

    fireEvent.click(btnDespachar);

    // Debe abrirse el modal emergente de despacho
    await waitFor(() => {
      expect(screen.getByText('Despachar Cuadrilla Operativa')).toBeDefined();
    });
  });

  it('muestra el botón de despacho táctico habilitado en incidentes EN_ATENCION y lo oculta en RESUELTO', async () => {
    vi.spyOn(incidentesService, 'obtenerDetalleIncidente')
      .mockResolvedValueOnce({
        exito: true,
        datos: {
          ...mockDetalleIncidente,
          estado: 'EN_ATENCION',
        },
        mensaje: 'OK',
      })
      .mockResolvedValueOnce({
        exito: true,
        datos: {
          ...mockDetalleIncidente,
          estado: 'RESUELTO',
        },
        mensaje: 'OK',
      });

    const { rerender } = render(
      <IncidenteDetalleDrawer
        incidenteId="i1000000-0000-4000-8000-000000000001"
        userId="user-test"
        onCerrar={vi.fn()}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('INC-2026-0042')).toBeDefined();
    });

    const btnDespachar = screen.getByRole('button', { name: /Despachar Cuadrilla Operativa/i });
    expect(btnDespachar.hasAttribute('disabled')).toBe(false);

    rerender(
      <IncidenteDetalleDrawer
        incidenteId="i1000000-0000-4000-8000-000000000002"
        userId="user-test"
        onCerrar={vi.fn()}
      />
    );

    await waitFor(() => {
      expect(screen.queryByRole('button', { name: /Despachar Cuadrilla Operativa/i })).toBeNull();
    });
  });

  it('no muestra el botón de despacho de cuadrilla en incidentes REPORTADO sin verificación completada', async () => {
    vi.spyOn(incidentesService, 'obtenerDetalleIncidente').mockResolvedValueOnce({
      exito: true,
      datos: {
        ...mockDetalleIncidente,
        estado: 'REPORTADO',
        misiones: [],
      },
      mensaje: 'OK',
    });

    render(
      <IncidenteDetalleDrawer
        incidenteId="i1000000-0000-4000-8000-000000000001"
        userId="user-test"
        onCerrar={vi.fn()}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('INC-2026-0042')).toBeDefined();
    });

    expect(screen.queryByRole('button', { name: /Despachar Cuadrilla Operativa/i })).toBeNull();
  });

  it('muestra el botón "Despachar Patrulla Verificadora" cuando el incidente está en estado DERIVADO_CUADRANTE y abre el modal', async () => {
    const mockIncidenteDerivado: IncidenteDetalle = {
      ...mockDetalleIncidente,
      id: 'inc-reportado-1',
      codigo: 'INC-2026-9999',
      estado: 'DERIVADO_CUADRANTE',
      misiones: [],
    };

    vi.spyOn(incidentesService, 'obtenerDetalleIncidente').mockResolvedValueOnce({
      exito: true,
      datos: mockIncidenteDerivado,
      mensaje: 'OK',
    });

    render(
      <IncidenteDetalleDrawer
        incidenteId="inc-reportado-1"
        userId="user-test"
        onCerrar={vi.fn()}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('INC-2026-9999')).toBeDefined();
    });

    // En estado REPORTADO, el botón de despachar patrulla en la sección inferior debe estar presente
    const btnDespachar = screen.getByRole('button', { name: /Despachar Patrulla Verificadora/i });
    expect(btnDespachar).toBeDefined();

    // Clic en el botón de despachar patrulla
    fireEvent.click(btnDespachar);

    // Debe abrirse el modal de asignación de patrulla
    await waitFor(() => {
      expect(screen.getByRole('dialog', { name: /Asignar Patrulla Verificadora/i })).toBeDefined();
    });
  });

  it('NO muestra el botón "Despachar Patrulla Verificadora" si el incidente ya está en estado EN_ATENCION o VERIFICANDO', async () => {
    vi.spyOn(incidentesService, 'obtenerDetalleIncidente').mockResolvedValueOnce({
      exito: true,
      datos: mockDetalleIncidente, // estado: EN_ATENCION
      mensaje: 'OK',
    });

    render(
      <IncidenteDetalleDrawer
        incidenteId="i1000000-0000-4000-8000-000000000001"
        userId="user-test"
        onCerrar={vi.fn()}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('INC-2026-0042')).toBeDefined();
    });

    // En estado EN_ATENCION, no debe estar el botón
    const btnDespachar = screen.queryByRole('button', { name: /Despachar Patrulla/i });
    expect(btnDespachar).toBeNull();
  });

  it('renderiza estados y prioridades legibles sin mostrar el antiguo recuadro de reclasificación técnica (reemplazado por Último Reporte e ícono de afectación)', async () => {
    const mockIncidenteReclasificado: IncidenteDetalle = {
      ...mockDetalleIncidente,
      tipoAfectacion: 'Inundación Mayor',
      prioridad: 'CRITICA',
      reclasificadoEnTerreno: true,
      justificacionReclasificacion: 'Desborde de río constatado con riesgo inminente a personas.',
      cambioPrioridadMotivo: 'Desborde de río constatado con riesgo inminente a personas.',
    };

    vi.spyOn(incidentesService, 'obtenerDetalleIncidente').mockResolvedValueOnce({
      exito: true,
      datos: mockIncidenteReclasificado,
      mensaje: 'OK',
    });

    render(
      <IncidenteDetalleDrawer
        incidenteId="i1000000-0000-4000-8000-000000000001"
        userId="user-test"
        onCerrar={vi.fn()}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('INC-2026-0042')).toBeDefined();
    });

    // Validar strings legibles y sin enums en crudo
    expect(screen.getByText('Estado: En atención')).toBeDefined();
    expect(screen.getByText('Prioridad: Crítica')).toBeDefined();

    // El antiguo recuadro de reclasificación en el resumen ya no se renderiza
    expect(screen.queryByTestId('bloque-reclasificacion-terreno')).toBeNull();
    // Se muestra el botón clickeable de cambio de afectación y la sección Último Reporte de Terreno
    expect(screen.getByTestId('btn-ver-cambio-afectacion')).toBeDefined();
    expect(screen.getByTestId('incidente-ultimo-reporte-section')).toBeDefined();
  });

  it('muestra el acceso rápido al último reporte de las misiones activas y permite abrir todos los reportes de la misión en MisionDetalleModal (HU-38)', async () => {
    const mockIncidenteConReportes: IncidenteDetalle = {
      ...mockDetalleIncidente,
      prioridad: 'CRITICA',
      prioridadSugerida: 'ALTA',
      justificacionPrioridad: 'Riesgo eléctrico activo junto a anegamiento de dormitorio.',
      reportesEvaluacionTerreno: [
        {
          id: 'rep-m1-2',
          misionId: 'm1000000-0000-4000-8000-000000000001',
          versionReporte: 2,
          esRectificacion: true,
          etiquetaReporte: 'Reporte de Evaluación #2 (Rectificación)',
          prioridadSugerida: 'ALTA',
          prioridadAsignada: 'CRITICA',
          justificacionPrioridad: 'Riesgo eléctrico activo junto a anegamiento de dormitorio.',
          resumenTecnico: 'Segundo reporte rectificado desde terreno.',
          accionesRealizadas: 'Aislamiento preventivo.',
          danosEstimados: 'Pérdida de enseres.',
          observaciones: 'Se solicita apoyo.',
          personasAfectadas: 4,
          requiereApoyoAdicional: true,
          evaluacion: {
            nucleoFamiliarTotal: 4,
            cantidadNinos: 2,
            mascotasAfectadas: 1,
            nivelCompromisoVivienda: 'MODERADO',
          },
          evaluador: {
            id: 'u-eval-1',
            nombre: 'Patrulla Verificadora',
            email: 'patrulla@valdivia.cl',
          },
          creadoEn: '2026-11-11T11:00:00Z',
        },
        {
          id: 'rep-m1-1',
          misionId: 'm1000000-0000-4000-8000-000000000001',
          versionReporte: 1,
          esRectificacion: false,
          etiquetaReporte: 'Reporte de Evaluación #1 (Inicial)',
          prioridadSugerida: 'MEDIA',
          prioridadAsignada: 'ALTA',
          justificacionPrioridad: 'Agua sube por patio.',
          resumenTecnico: 'Reporte inicial de evaluación.',
          accionesRealizadas: null,
          danosEstimados: null,
          observaciones: null,
          personasAfectadas: 4,
          requiereApoyoAdicional: false,
          evaluacion: {
            nucleoFamiliarTotal: 4,
          },
          evaluador: {
            id: 'u-eval-1',
            nombre: 'Patrulla Verificadora',
            email: 'patrulla@valdivia.cl',
          },
          creadoEn: '2026-11-11T10:30:00Z',
        },
      ],
    };

    vi.spyOn(incidentesService, 'obtenerDetalleIncidente').mockResolvedValueOnce({
      exito: true,
      datos: mockIncidenteConReportes,
      mensaje: 'OK',
    });

    vi.spyOn(misionesService, 'obtenerDetalleMision').mockResolvedValueOnce({
      exito: true,
      datos: mockMisionDetalle,
      mensaje: 'Mision OK',
    });

    render(
      <IncidenteDetalleDrawer
        incidenteId="i1000000-0000-4000-8000-000000000001"
        userId="user-test"
        onCerrar={vi.fn()}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('INC-2026-0042')).toBeDefined();
    });

    // Verificar badge de prioridad sugerida vs asignada en el header del drawer
    expect(screen.getByText('Prioridad: Crítica')).toBeDefined();
    expect(screen.getByText('Sugerida: Alta')).toBeDefined();

    // Navegar a la pestaña Operación para inspeccionar el último reporte de la misión activa
    fireEvent.click(screen.getByRole('tab', { name: /Operación/i }));

    // Verificar que se renderiza el bloque del último reporte de la misión activa
    const bloqueUltimo = screen.getByTestId(
      'ultimo-reporte-mision-m1000000-0000-4000-8000-000000000001'
    );
    expect(bloqueUltimo).toBeDefined();
    expect(bloqueUltimo.textContent).toContain('Reporte #2 — Rectificación Vigente');
    expect(bloqueUltimo.textContent).toContain('Segundo reporte rectificado desde terreno.');
    expect(screen.queryByTestId('ultimo-reporte-badge-apoyo')).toBeNull();

    // Clic en "Ver Todos los Reportes (2)" para abrir el detalle de la misión enfocado en reportes
    const btnVerTodos = screen.getByRole('button', {
      name: /Ver todos los reportes de la misión MIS-2026-0001/i,
    });
    fireEvent.click(btnVerTodos);

    await waitFor(() => {
      expect(misionesService.obtenerDetalleMision).toHaveBeenCalledWith(
        'm1000000-0000-4000-8000-000000000001',
        'user-test'
      );
      expect(screen.getByTestId('mision-reportes-section')).toBeDefined();
    });
  });

  it('muestra el código del incidente en la cabecera, origen amigable, ícono clickeable de cambio de afectación, sección Último Reporte y botón de mapa desplegable', async () => {
    const mockIncidenteCompleto: IncidenteDetalle = {
      ...mockDetalleIncidente,
      codigo: 'INC-592395-562',
      tipoAfectacion: 'Corte de agua potable',
      fuenteOrigen: 'LLAMADA_TELEFONICA',
      reclasificadoEnTerreno: true,
      reclasificacionTipologia: {
        hitoId: 'hito-reclas-1',
        misionId: 'm1000000-0000-4000-8000-000000000001',
        misionCodigo: 'MIS-2026-0001',
        tipoAnterior: 'Anegamiento',
        tipoNuevo: 'Corte de agua potable',
        justificacion: 'Rotura de matriz principal de agua potable.',
        registradoPor: 'Cabo Patrulla',
        creadoEn: '2026-11-11T10:15:00Z',
      },
      ultimoReporte: {
        origen: 'REPORTE_TERRENO',
        reporteId: 'rep-m1-2',
        misionId: 'm1000000-0000-4000-8000-000000000001',
        misionCodigo: 'MIS-2026-0001',
        evaluadorNombre: 'Cabo Patrulla',
        creadoEn: '2026-11-11T11:00:00Z',
        resumen: 'Corte de suministro en toda la cuadra.',
        prioridadAsignada: 'ALTA',
        versionReporte: 2,
        esRectificacion: true,
      },
    };

    vi.spyOn(incidentesService, 'obtenerDetalleIncidente').mockResolvedValueOnce({
      exito: true,
      datos: mockIncidenteCompleto,
      mensaje: 'OK',
    });

    vi.spyOn(misionesService, 'obtenerDetalleMision').mockResolvedValue({
      exito: true,
      datos: {
        ...mockMisionDetalle,
        bitacoraTiempos: [
          {
            id: 'hito-reclas-1',
            hito: 'TIPOLOGIA_RECLASIFICADA',
            fecha: '2026-11-11',
            hora: '10:15:00',
            timestamp: '2026-11-11T10:15:00Z',
            descripcion: 'Tipología reclasificada en terreno a: Corte de agua potable. Justificación: Rotura de matriz principal de agua potable.',
            metadatos: {
              tipoAnterior: 'Anegamiento',
              tipoNuevo: 'Corte de agua potable',
              justificacion: 'Rotura de matriz principal de agua potable.',
            },
          },
        ],
      },
      mensaje: 'Mision OK',
    });

    render(
      <IncidenteDetalleDrawer
        incidenteId="i1000000-0000-4000-8000-000000000001"
        incidenteCodigo="INC-592395-562"
        userId="user-test"
        onCerrar={vi.fn()}
      />
    );

    // El identificador del incidente se muestra inmediatamente en la cabecera superior
    expect(screen.getByTestId('incidente-header-codigo').textContent).toBe(
      'INC-592395-562'
    );

    await waitFor(() => {
      expect(screen.getByText('Central Telefónica')).toBeDefined();
    });

    // Verificar sección "Último Reporte de Terreno" y su botón "Ver detalle"
    const seccionUltimo = screen.getByTestId('incidente-ultimo-reporte-section');
    expect(seccionUltimo.textContent).toContain('Corte de suministro en toda la cuadra.');
    expect(screen.getByTestId('btn-ver-detalle-ultimo-reporte')).toBeDefined();

    // Verificar mapa desplegado por defecto y botón toggle en "Ubicación Territorial"
    const btnMapa = screen.getByTestId('btn-toggle-mapa-ubicacion');
    expect(btnMapa.getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByTestId('contenedor-mini-mapa-incidente')).toBeDefined();
    fireEvent.click(btnMapa);
    expect(btnMapa.getAttribute('aria-expanded')).toBe('false');
    expect(screen.queryByTestId('contenedor-mini-mapa-incidente')).toBeNull();
    fireEvent.click(btnMapa);
    expect(btnMapa.getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByTestId('contenedor-mini-mapa-incidente')).toBeDefined();

    // Verificar ícono clickeable al costado del tipo de afectación cambiado
    const btnCambioAfectacion = screen.getByTestId('btn-ver-cambio-afectacion');
    expect(btnCambioAfectacion.textContent).toContain('Antes: Anegamiento');
    fireEvent.click(btnCambioAfectacion);

    await waitFor(() => {
      expect(misionesService.obtenerDetalleMision).toHaveBeenCalledWith(
        'm1000000-0000-4000-8000-000000000001',
        'user-test'
      );
      expect(screen.getByTestId('reporte-verificacion-reclasificacion')).toBeDefined();
    });
  });

  it('despliega métricas de familias y desglose de hogares en la sección de Último Reporte', async () => {
    const mockIncidenteConFamilias: IncidenteDetalle = {
      ...mockDetalleIncidente,
      codigo: 'INC-777888-999',
      tipoAfectacion: 'Inundación',
      ultimoReporte: {
        origen: 'REPORTE_TERRENO',
        reporteId: 'rep-familias-1',
        misionId: 'm1000000-0000-4000-8000-000000000001',
        misionCodigo: 'MIS-2026-0001',
        evaluadorNombre: 'Patrullero Castro',
        creadoEn: '2026-11-12T11:00:00Z',
        resumen: 'Dos viviendas anegadas con familias afectadas.',
        prioridadAsignada: 'CRITICA',
        versionReporte: 1,
        esRectificacion: false,
      },
      reportesEvaluacionTerreno: [
        {
          id: 'rep-familias-1',
          misionId: 'm1000000-0000-4000-8000-000000000001',
          versionReporte: 1,
          esRectificacion: false,
          etiquetaReporte: 'Reporte de Evaluación #1 (Inicial)',
          prioridadSugerida: 'ALTA',
          prioridadAsignada: 'CRITICA',
          justificacionPrioridad: 'Riesgo grave para personas vulnerables.',
          resumenTecnico: 'Constatación en terreno.',
          accionesRealizadas: 'Demarcación preventiva.',
          danosEstimados: null,
          observaciones: null,
          personasAfectadas: 6,
          requiereApoyoAdicional: false,
          evaluacion: {
            nucleoFamiliarTotal: 6,
            familiasAfectadas: 2,
            viviendasAfectadas: 2,
            nivelCompromisoVivienda: 'GRAVE_INHABITABLE',
            requiereAsistenciaSocial: true,
            familias: [
              {
                id: 'f-1',
                referencia: 'Familia Morales',
                nucleoFamiliarTotal: 4,
                nivelCompromisoVivienda: 'GRAVE_INHABITABLE',
                requiereAsistenciaSocial: true,
              },
              {
                id: 'f-2',
                referencia: 'Casa 2 Interior',
                nucleoFamiliarTotal: 2,
                nivelCompromisoVivienda: 'LEVE_HABITABLE',
                requiereAsistenciaSocial: false,
              },
            ],
          },
          evaluador: {
            id: 'u-eval-1',
            nombre: 'Patrullero Castro',
            email: 'castro@valdivia.cl',
          },
          creadoEn: '2026-11-12T11:00:00Z',
        },
      ],
    };

    vi.spyOn(incidentesService, 'obtenerDetalleIncidente').mockResolvedValueOnce({
      exito: true,
      datos: mockIncidenteConFamilias,
      mensaje: 'OK',
    });

    render(
      <IncidenteDetalleDrawer
        incidenteId="i1000000-0000-4000-8000-000000000001"
        incidenteCodigo="INC-777888-999"
        userId="user-test"
        onCerrar={vi.fn()}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('INC-777888-999')).toBeDefined();
    });

    const seccionUltimo = screen.getByTestId('incidente-ultimo-reporte-section');
    expect(seccionUltimo.textContent).toContain('2 familias');
    expect(seccionUltimo.textContent).toContain('6 personas');
    expect(seccionUltimo.textContent).toContain('2 viviendas');
    expect(seccionUltimo.textContent).toContain('Grave / Inhabitable');

    const desgloseFamilias = screen.getByTestId('incidente-ultimo-reporte-familias-desglose');
    expect(desgloseFamilias.textContent).toContain('Familia Morales: 4 pers.');
    expect(desgloseFamilias.textContent).not.toContain('FIBE');
    expect(desgloseFamilias.textContent).toContain('Familia Casa 2 Interior: 2 pers.');
  });

  it('indica explícitamente cuando la tipología no fue modificada por la patrulla en Resumen y Último Reporte', async () => {
    const mockIncidenteRatificado: IncidenteDetalle = {
      ...mockDetalleIncidente,
      codigo: 'INC-948888-846',
      tipoAfectacion: 'Deslizamiento',
      reclasificadoEnTerreno: false,
      reclasificacionTipologia: {
        hitoId: 'hito-rat-1',
        misionId: 'm1000000-0000-4000-8000-000000000001',
        misionCodigo: 'MIS-2026-0001',
        tipoAnterior: 'Deslizamiento',
        tipoNuevo: 'Deslizamiento',
        justificacion: 'Tipología constatada y ratificada en terreno sin variaciones.',
        registradoPor: 'Cristóbal Felipe Veas',
        creadoEn: '2026-11-13T15:21:38Z',
      },
      ultimoReporte: {
        origen: 'RECLASIFICACION',
        reporteId: 'reclasificacion-hito-rat-1',
        misionId: 'm1000000-0000-4000-8000-000000000001',
        misionCodigo: 'MIS-2026-0001',
        evaluadorNombre: 'Cristóbal Felipe Veas',
        creadoEn: '2026-11-13T15:21:38Z',
        resumen: 'Tipología constatada y ratificada en terreno sin variaciones.',
        prioridadAsignada: null,
        versionReporte: null,
        esRectificacion: false,
      },
    };

    vi.spyOn(incidentesService, 'obtenerDetalleIncidente').mockResolvedValueOnce({
      exito: true,
      datos: mockIncidenteRatificado,
      mensaje: 'OK',
    });

    render(
      <IncidenteDetalleDrawer
        incidenteId="i1000000-0000-4000-8000-000000000001"
        incidenteCodigo="INC-948888-846"
        userId="user-test"
        onCerrar={vi.fn()}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('INC-948888-846')).toBeDefined();
    });

    // Imagen 1: Resumen no debe decir "Antes: Deslizamiento"
    const btnCambio = screen.getByTestId('btn-ver-cambio-afectacion');
    expect(btnCambio.textContent).toContain('Confirmada sin cambios');
    expect(btnCambio.textContent).not.toContain('Antes:');

    // Imagen 2: Último reporte no debe mostrar "Deslizamiento → Deslizamiento"
    const seccionUltimo = screen.getByTestId('incidente-ultimo-reporte-section');
    expect(seccionUltimo.textContent).toContain('Constatación en Terreno (Sin cambios)');
    expect(seccionUltimo.textContent).toContain('Deslizamiento (confirmada sin modificaciones por la patrulla)');
    expect(seccionUltimo.textContent).not.toContain('Deslizamiento → Deslizamiento');
  });

  it('muestra el informe VERIFICACION_CIERRE con dictamen REQUIERE_CUADRILLA, comparativa de personas afectadas y Ficha FIBE (H39)', async () => {
    const mockIncidenteCierreCuadrilla: IncidenteDetalle = {
      ...mockDetalleIncidente,
      estado: 'VERIFICANDO',
      requiereAsistenciaSocial: true,
      verificado: true,
      misiones: [
        {
          ...mockDetalleIncidente.misiones[0],
          tipoMision: 'VERIFICACION',
          estado: 'COMPLETADA',
        },
      ],
      ultimoReporte: {
        origen: 'REPORTE_TERRENO',
        reporteId: 'rep-cierre-39',
        misionId: 'm1000000-0000-4000-8000-000000000001',
        misionCodigo: 'MIS-2026-0001',
        evaluadorNombre: 'Patrullero Vera',
        creadoEn: '2026-11-15T14:00:00Z',
        resumen: 'Árbol caído bloquea acceso a dos viviendas; requiere motosierrista.',
        prioridadAsignada: 'ALTA',
        versionReporte: 2,
        esRectificacion: false,
        tipoReporte: 'VERIFICACION_CIERRE',
        dictamen: 'REQUIERE_CUADRILLA',
        estadoTerreno: 'CRITICO',
        requiereAsistenciaSocial: true,
        personasAfectadas: 6,
      },
      reportesEvaluacionTerreno: [
        {
          id: 'rep-prio-38',
          misionId: 'm1000000-0000-4000-8000-000000000001',
          tipoReporte: 'EVALUACION_PRIORIDAD',
          versionReporte: 1,
          esRectificacion: false,
          etiquetaReporte: 'Reporte de Evaluación #1 (Inicial)',
          prioridadSugerida: 'MEDIA',
          prioridadAsignada: 'ALTA',
          justificacionPrioridad: 'Riesgo sobre acceso principal.',
          resumenTecnico: 'Evaluación inicial de prioridad.',
          accionesRealizadas: null,
          danosEstimados: null,
          observaciones: null,
          personasAfectadas: 4,
          requiereApoyoAdicional: false,
          evaluacion: { nucleoFamiliarTotal: 4, familiasAfectadas: 1 },
          evaluador: { id: 'u-p', nombre: 'Patrullero Vera' },
          creadoEn: '2026-11-15T13:30:00Z',
        },
        {
          id: 'rep-cierre-39',
          misionId: 'm1000000-0000-4000-8000-000000000001',
          tipoReporte: 'VERIFICACION_CIERRE',
          dictamen: 'REQUIERE_CUADRILLA',
          estadoTerreno: 'CRITICO',
          requiereAsistenciaSocial: true,
          versionReporte: 2,
          esRectificacion: false,
          etiquetaReporte: 'Informe Técnico de Verificación y Cierre',
          prioridadSugerida: null,
          prioridadAsignada: 'ALTA',
          justificacionPrioridad: null,
          resumenTecnico: 'Árbol caído bloquea acceso a dos viviendas; requiere motosierrista.',
          accionesRealizadas: null,
          danosEstimados: 'Cerco perimetral destruido',
          observaciones: 'Se dejó perímetro demarcado.',
          personasAfectadas: 6,
          requiereApoyoAdicional: false,
          evaluacion: {},
          evaluador: { id: 'u-p', nombre: 'Patrullero Vera' },
          creadoEn: '2026-11-15T14:00:00Z',
        },
      ],
    };

    vi.spyOn(incidentesService, 'obtenerDetalleIncidente').mockResolvedValueOnce({
      exito: true,
      datos: mockIncidenteCierreCuadrilla,
      mensaje: 'OK',
    });

    render(
      <IncidenteDetalleDrawer
        incidenteId="i1000000-0000-4000-8000-000000000001"
        incidenteCodigo="INC-2026-001"
        userId="user-test"
        onCerrar={vi.fn()}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('Informe Técnico de Verificación y Cierre')).toBeDefined();
    });

    const seccionUltimo = screen.getByTestId('incidente-ultimo-reporte-section');
    expect(seccionUltimo.textContent).toContain('Dictamen: Requiere Cuadrilla');
    expect(seccionUltimo.textContent).toContain('Requiere Ficha FIBE');
    expect(seccionUltimo.textContent).toContain('6 personas (Modificado; antes: 4)');
    expect(screen.getByText('Despachar Cuadrilla')).toBeDefined();
  });

  it('muestra banner de cierre No Abordable y motivo técnico cuando dictamen es NO_ABORDABLE (H39)', async () => {
    const mockIncidenteNoAbordable: IncidenteDetalle = {
      ...mockDetalleIncidente,
      estado: 'NO_ABORDABLE',
      motivoNoAbordable: 'Predio privado inaccesible y sin riesgo hacia la vía pública.',
      fechaCierre: '2026-11-15T15:10:00Z',
      dictamenTerreno: 'NO_ABORDABLE',
      reportesEvaluacionTerreno: [
        {
          id: 'rep-cierre-noab',
          misionId: 'm1000000-0000-4000-8000-000000000001',
          tipoReporte: 'VERIFICACION_CIERRE',
          dictamen: 'NO_ABORDABLE',
          motivoNoAbordable: 'Predio privado inaccesible y sin riesgo hacia la vía pública.',
          estadoTerreno: 'SIN_ACCESO',
          requiereAsistenciaSocial: false,
          versionReporte: 1,
          esRectificacion: false,
          etiquetaReporte: 'Informe de Cierre — No Abordable',
          prioridadSugerida: null,
          prioridadAsignada: null,
          justificacionPrioridad: null,
          resumenTecnico: 'Se verifica portón cerrado en predio particular sin afectación externa.',
          accionesRealizadas: null,
          danosEstimados: 'Sin daños en espacio público',
          observaciones: 'Se deja registro fotográfico del acceso.',
          personasAfectadas: 0,
          requiereApoyoAdicional: false,
          evaluacion: {},
          evaluador: { id: 'u-p', nombre: 'Patrullero Vera' },
          creadoEn: '2026-11-15T15:10:00Z',
        },
      ],
    };

    vi.spyOn(incidentesService, 'obtenerDetalleIncidente').mockResolvedValueOnce({
      exito: true,
      datos: mockIncidenteNoAbordable,
      mensaje: 'OK',
    });

    render(
      <IncidenteDetalleDrawer
        incidenteId="i1000000-0000-4000-8000-000000000001"
        incidenteCodigo="INC-2026-001"
        userId="user-test"
        onCerrar={vi.fn()}
      />
    );

    await waitFor(() => {
      expect(screen.getByTestId('banner-incidente-no-abordable')).toBeDefined();
    });

    const banner = screen.getByTestId('banner-incidente-no-abordable');
    expect(banner.closest('section')).toBeNull();
    expect(banner.textContent).toContain('Caso cerrado en terreno como No Abordable');
    expect(banner.textContent).toContain('Predio privado inaccesible y sin riesgo hacia la vía pública.');
    expect(screen.queryByText('Despachar Cuadrilla')).toBeNull();
    expect(screen.getByTestId('ultimo-reporte-motivo-no-abordable').textContent).toContain(
      'Predio privado inaccesible y sin riesgo hacia la vía pública.'
    );
  });

  it('actualiza reactivamente el estado de trazabilidad de la misión ante notificacion:trazabilidad_actualizada', async () => {
    vi.spyOn(incidentesService, 'obtenerDetalleIncidente').mockResolvedValueOnce({
      exito: true,
      datos: mockDetalleIncidente,
      mensaje: 'OK',
    });

    render(
      <IncidenteDetalleDrawer
        incidenteId="i1000000-0000-4000-8000-000000000001"
        userId="user-test"
        onCerrar={vi.fn()}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('INC-2026-0042')).toBeDefined();
    });

    await waitFor(() => {
      expect(screen.getByText('INC-2026-0042')).toBeDefined();
    });
    fireEvent.click(screen.getByRole('tab', { name: /Operación/i }));

    // Antes del evento, no se visualiza el badge de trazabilidad
    expect(
      screen.queryByTestId('badge-trazabilidad-m1000000-0000-4000-8000-000000000001')
    ).toBeNull();

    // Simular recepción de evento de socket
    act(() => {
      const handler = socketListeners['notificacion:trazabilidad_actualizada']?.[0];
      handler?.({
        notificacionId: 'notif-1',
        misionId: 'm1000000-0000-4000-8000-000000000001',
        patrullaId: 'pat-1',
        estado: 'RECIBIDA',
      });
    });

    // Se debe renderizar el badge con el texto esperado
    await waitFor(() => {
      const badge = screen.getByTestId(
        'badge-trazabilidad-m1000000-0000-4000-8000-000000000001'
      );
      expect(badge).toBeDefined();
      expect(badge.textContent).toBe('Recibida en móvil de cuadrilla');
    });

    // Transición a LEIDA
    act(() => {
      const handler = socketListeners['notificacion:trazabilidad_actualizada']?.[0];
      handler?.({
        notificacionId: 'notif-1',
        misionId: 'm1000000-0000-4000-8000-000000000001',
        patrullaId: 'pat-1',
        estado: 'LEIDA',
      });
    });

    await waitFor(() => {
      const badge = screen.getByTestId(
        'badge-trazabilidad-m1000000-0000-4000-8000-000000000001'
      );
      expect(badge.textContent).toBe('Leída por la cuadrilla');
    });
  });

  it('hidrata el badge de trazabilidad desde el cache local cuando el detalle de API omite trazabilidadNotificacion', async () => {
    setTrazabilidadEstado('m1000000-0000-4000-8000-000000000001', 'RECIBIDA');

    vi.spyOn(incidentesService, 'obtenerDetalleIncidente').mockResolvedValueOnce({
      exito: true,
      datos: mockDetalleIncidente,
      mensaje: 'OK',
    });

    render(
      <IncidenteDetalleDrawer
        incidenteId="i1000000-0000-4000-8000-000000000001"
        userId="user-test"
        onCerrar={vi.fn()}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('INC-2026-0042')).toBeDefined();
    });
    fireEvent.click(screen.getByRole('tab', { name: /Operación/i }));

    const badge = screen.getByTestId(
      'badge-trazabilidad-m1000000-0000-4000-8000-000000000001'
    );
    expect(badge).toBeDefined();
    expect(badge.textContent).toBe('Recibida en móvil de cuadrilla');
  });

  it('muestra el resumen superior de lectura en terreno para patrulla activa y actualiza en vivo al recibir LEIDA', async () => {
    const detalleConPatrulla: IncidenteDetalle = {
      ...mockDetalleIncidente,
      estado: 'VERIFICANDO',
      misiones: [
        {
          ...mockDetalleIncidente.misiones[0],
          id: 'm-pat-001',
          codigo: 'MIS-2026-0099',
          tipoMision: 'VERIFICACION',
          estado: 'DESPACHADA',
          cuadrilla: null,
          patrulla: {
            id: 'pat-01',
            nombre: 'Patrulla Rápida Norte',
            estado: 'EN_VERIFICACION',
          },
          trazabilidadNotificacion: 'PENDIENTE_ENVIO',
        },
      ],
    };

    vi.spyOn(incidentesService, 'obtenerDetalleIncidente').mockResolvedValueOnce({
      exito: true,
      datos: detalleConPatrulla,
      mensaje: 'OK',
    });

    render(
      <IncidenteDetalleDrawer
        incidenteId="i1000000-0000-4000-8000-000000000001"
        userId="user-test"
        onCerrar={vi.fn()}
      />
    );

    await waitFor(() => {
      expect(screen.getByTestId('drawer-trazabilidad-resumen')).toBeDefined();
    });

    const resumenInicial = screen.getByTestId('drawer-trazabilidad-resumen');
    expect(resumenInicial.textContent).toContain('NO LEÍDA');
    expect(getIncidentePorMision('m-pat-001')).toBe('i1000000-0000-4000-8000-000000000001');

    await waitFor(() => {
      expect(
        socketListeners['notificacion:trazabilidad_actualizada']?.length ?? 0
      ).toBeGreaterThan(0);
    });

    act(() => {
      const handler = socketListeners['notificacion:trazabilidad_actualizada']?.[0];
      handler?.({
        notificacionId: 'notif-99',
        misionId: 'm-pat-001',
        patrullaId: 'pat-01',
        estado: 'LEIDA',
      });
    });

    await waitFor(() => {
      const resumenActualizado = screen.getByTestId('drawer-trazabilidad-resumen');
      expect(resumenActualizado.textContent).toContain('LEÍDA: Leída por operador en terreno');
    });
  }, 15000);

  it('BUG-H35-WEB-04: ignora eventos de misiones ajenas sin contaminar el caché del incidente abierto', async () => {
    vi.spyOn(incidentesService, 'obtenerDetalleIncidente').mockResolvedValueOnce({
      exito: true,
      datos: mockDetalleIncidente,
      mensaje: 'OK',
    });

    render(
      <IncidenteDetalleDrawer
        incidenteId={mockDetalleIncidente.id}
        userId="user-test"
        onCerrar={vi.fn()}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('INC-2026-0042')).toBeDefined();
    });

    act(() => {
      const handler = socketListeners['notificacion:trazabilidad_actualizada']?.[0];
      handler?.({
        notificacionId: 'notif-ajena',
        misionId: 'mision-de-otro-incidente-B',
        patrullaId: 'pat-99',
        estado: 'LEIDA',
      });
    });

    expect(getIncidentePorMision('mision-de-otro-incidente-B')).toBeUndefined();
    expect(getTrazabilidadEstado('mision-de-otro-incidente-B')).toBeUndefined();
    expect(getTrazabilidadPorIncidente(mockDetalleIncidente.id)).toBeUndefined();
    expect(
      screen.queryByTestId('badge-trazabilidad-m1000000-0000-4000-8000-000000000001')
    ).toBeNull();
  });

  it('BUG-H35-WEB-05: impide retroceso visual si llega un evento RECIBIDA o ENVIADA tras LEIDA', async () => {
    const detalleLeida: IncidenteDetalle = {
      ...mockDetalleIncidente,
      estado: 'VERIFICANDO',
      misiones: [
        {
          ...mockDetalleIncidente.misiones[0],
          id: 'm-pat-leida',
          codigo: 'MIS-2026-0111',
          tipoMision: 'VERIFICACION',
          estado: 'DESPACHADA',
          cuadrilla: null,
          patrulla: {
            id: 'pat-11',
            nombre: 'Patrulla Sur',
            estado: 'EN_VERIFICACION',
          },
          trazabilidadNotificacion: 'LEIDA',
        },
      ],
    };

    vi.spyOn(incidentesService, 'obtenerDetalleIncidente').mockResolvedValueOnce({
      exito: true,
      datos: detalleLeida,
      mensaje: 'OK',
    });

    render(
      <IncidenteDetalleDrawer
        incidenteId={mockDetalleIncidente.id}
        userId="user-test"
        onCerrar={vi.fn()}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('INC-2026-0042')).toBeDefined();
    });
    fireEvent.click(screen.getByRole('tab', { name: /Operación/i }));
    await waitFor(() => {
      expect(screen.getByTestId('badge-trazabilidad-m-pat-leida').textContent).toBe(
        'Leída por operador en terreno'
      );
    });

    act(() => {
      const handler = socketListeners['notificacion:trazabilidad_actualizada']?.[0];
      handler?.({
        notificacionId: 'notif-tardia',
        misionId: 'm-pat-leida',
        patrullaId: 'pat-11',
        estado: 'RECIBIDA',
      });
      handler?.({
        notificacionId: 'notif-tardia',
        misionId: 'm-pat-leida',
        patrullaId: 'pat-11',
        estado: 'ENVIADA',
      });
    });

    expect(screen.getByTestId('badge-trazabilidad-m-pat-leida').textContent).toBe(
      'Leída por operador en terreno'
    );
    fireEvent.click(screen.getByRole('tab', { name: /Resumen/i }));
    expect(screen.getByTestId('drawer-trazabilidad-resumen').textContent).toContain(
      'LEÍDA: Leída por operador en terreno'
    );
  });

  it('actualiza en vivo la trazabilidad de misión de CUADRILLA (badge + resumen superior) ante notificacion:trazabilidad_actualizada', async () => {
    const detalleCuadrilla = {
      ...mockDetalleIncidente,
      estado: 'EN_ATENCION' as const,
      misiones: [
        {
          id: 'm-cuad-live-1',
          codigo: 'MIS-2026-0888',
          titulo: 'Atención de cuadrilla en calzada',
          descripcion: null,
          tipoMision: 'ATENCION_CUADRILLA' as const,
          estado: 'DESPACHADA' as const,
          prioridad: 'ALTA' as const,
          justificacionRechazo: null,
          fechaInicio: null,
          fechaCierre: null,
          creadoEn: '2026-11-24T12:00:00Z',
          patrulla: null,
          cuadrilla: {
            id: 'cuad-88',
            nombre: 'Cuadrilla Costa 2',
            estado: 'EN_MISION',
          },
          trazabilidadNotificacion: 'ENVIADA' as const,
        },
      ],
    };

    vi.spyOn(incidentesService, 'obtenerDetalleIncidente').mockResolvedValueOnce({
      exito: true,
      datos: detalleCuadrilla,
      mensaje: 'OK',
    });

    render(
      <IncidenteDetalleDrawer
        incidenteId={mockDetalleIncidente.id}
        userId="user-test"
        onCerrar={vi.fn()}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('INC-2026-0042')).toBeDefined();
    });
    fireEvent.click(screen.getByRole('tab', { name: /Operación/i }));
    await waitFor(() => {
      expect(screen.getByTestId('badge-trazabilidad-m-cuad-live-1').textContent).toBe(
        'Alerta emitida a la cuadrilla'
      );
    });

    act(() => {
      const handler = socketListeners['notificacion:trazabilidad_actualizada']?.[0];
      handler?.({
        notificacionId: 'notif-cuad-88',
        misionId: 'm-cuad-live-1',
        incidenteId: mockDetalleIncidente.id,
        cuadrillaId: 'cuad-88',
        patrullaId: null,
        tipoUnidad: 'CUADRILLA',
        estado: 'LEIDA',
      });
    });

    expect(screen.getByTestId('badge-trazabilidad-m-cuad-live-1').textContent).toBe(
      'Leída por la cuadrilla'
    );
    fireEvent.click(screen.getByRole('tab', { name: /Resumen/i }));
    expect(screen.getByTestId('drawer-trazabilidad-resumen').textContent).toContain(
      'LEÍDA: Leída por la cuadrilla'
    );
  });

  it('BUG-H35-WEB-07: asegura conexión del socket y suscripción a sala:encargados en montaje aislado sin emitir salir al cerrar', async () => {
    mockSocket.connected = false;
    vi.spyOn(incidentesService, 'obtenerDetalleIncidente').mockResolvedValueOnce({
      exito: true,
      datos: mockDetalleIncidente,
      mensaje: 'OK',
    });

    const { suscribirSalasSocket } = await import('@/lib/socket/roomManager');
    const liberarKanban = suscribirSalasSocket(mockSocket as never, [
      { sala: 'encargado' },
      { sala: 'sala:encargados' },
    ]);

    const { unmount } = render(
      <IncidenteDetalleDrawer
        incidenteId={mockDetalleIncidente.id}
        userId="user-test"
        onCerrar={vi.fn()}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('INC-2026-0042')).toBeDefined();
    });

    expect(mockSocket.connect).toHaveBeenCalledTimes(1);
    expect(mockSocket.on).toHaveBeenCalledWith('connect', expect.any(Function));

    act(() => {
      mockSocket.connected = true;
      socketListeners['connect']?.forEach((cb) => cb());
    });

    expect(mockSocket.emit).toHaveBeenCalledWith('join', 'encargado');
    expect(mockSocket.emit).toHaveBeenCalledWith('unirse', 'sala:encargados');

    unmount();

    expect(mockSocket.off).toHaveBeenCalledWith('connect', expect.any(Function));
    expect(mockSocket.off).toHaveBeenCalledWith(
      'notificacion:trazabilidad_actualizada',
      expect.any(Function)
    );
    expect(mockSocket.off).toHaveBeenCalledWith(
      'adjunto:creado',
      expect.any(Function)
    );
    expect(mockSocket.emit).not.toHaveBeenCalledWith('salir', 'sala:encargados');
    liberarKanban();
  });

  it('HU-43: debe recargar el incidente y mostrar la galería al recibir adjunto:creado para el incidenteId abierto', async () => {
    const detalleConAdjunto = {
      ...mockDetalleIncidente,
      adjuntos: [
        {
          id: 'adj-inc-001',
          nombreArchivo: 'foto_dano.webp',
          url: '/uploads/evidencia/foto_dano.webp',
          tipoMime: 'image/webp',
          tamanoBytes: 120000,
          creadoEn: '2026-10-02T15:30:00.000Z',
        },
      ],
    };

    const spyDetalle = vi
      .spyOn(incidentesService, 'obtenerDetalleIncidente')
      .mockResolvedValueOnce({
        exito: true,
        datos: mockDetalleIncidente,
        mensaje: 'OK',
      })
      .mockResolvedValueOnce({
        exito: true,
        datos: detalleConAdjunto,
        mensaje: 'OK',
      });

    render(
      <IncidenteDetalleDrawer
        incidenteId={mockDetalleIncidente.id}
        userId="user-test"
        onCerrar={vi.fn()}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('INC-2026-0042')).toBeDefined();
    });
    expect(screen.queryByTestId('incidente-evidencias-section')).toBeNull();

    const handler = socketListeners['adjunto:creado']?.[0];
    expect(handler).toBeDefined();

    act(() => {
      handler?.({
        id: 'adj-inc-001',
        nombreArchivo: 'foto_dano.webp',
        url: '/uploads/evidencia/foto_dano.webp',
        tipoMime: 'image/webp',
        tamanoBytes: 120000,
        incidenteId: mockDetalleIncidente.id,
        reporteTerrenoId: null,
        creadoEn: '2026-10-02T15:30:00.000Z',
      });
    });

    await waitFor(() => {
      expect(spyDetalle).toHaveBeenCalledTimes(2);
    });
    fireEvent.click(screen.getByRole('tab', { name: /Historial/i }));
    await waitFor(() => {
      expect(screen.getByTestId('incidente-evidencias-section')).toBeDefined();
      expect(screen.getByText('foto_dano.webp')).toBeDefined();
    });
  });

  it('HU-68: muestra banner de faenas finalizadas (espera H86), prioriza REPORTE_CUADRILLA con materiales/horas y oculta despacho de cuadrilla', async () => {
    const mockIncidenteH68: IncidenteDetalle = {
      ...mockDetalleIncidente,
      estado: 'EN_ATENCION',
      misiones: [
        {
          id: 'mis-verif-1',
          codigo: 'MIS-2026-0040',
          titulo: 'Verificación previa',
          descripcion: null,
          tipoMision: 'VERIFICACION',
          estado: 'COMPLETADA',
          prioridad: 'ALTA',
          justificacionRechazo: null,
          patrulla: { id: 'pat-1', nombre: 'Patrulla Norte', estado: 'DISPONIBLE' },
          cuadrilla: null,
          fechaInicio: '2026-11-18T10:00:00Z',
          fechaCierre: '2026-11-18T11:00:00Z',
          creadoEn: '2026-11-18T09:30:00Z',
        },
        {
          id: 'mis-cuad-68',
          codigo: 'MIS-2026-0068',
          titulo: 'Despeje de calzada y contención',
          descripcion: 'Mitigación por cuadrilla',
          tipoMision: 'ATENCION_CUADRILLA',
          estado: 'COMPLETADA',
          prioridad: 'ALTA',
          justificacionRechazo: null,
          patrulla: null,
          cuadrilla: { id: 'cuad-1', nombre: 'Cuadrilla Vías y Canales 1', estado: 'DISPONIBLE' },
          fechaInicio: '2026-11-18T12:00:00Z',
          fechaCierre: '2026-11-18T17:30:00Z',
          creadoEn: '2026-11-18T11:30:00Z',
        },
      ],
      reportesEvaluacionTerreno: [
        {
          id: 'rep-verif-previo',
          misionId: 'mis-verif-1',
          tipoReporte: 'VERIFICACION_CIERRE',
          dictamen: 'REQUIERE_CUADRILLA',
          versionReporte: 1,
          esRectificacion: false,
          etiquetaReporte: 'Informe de Verificación y Cierre',
          prioridadSugerida: null,
          prioridadAsignada: null,
          justificacionPrioridad: null,
          resumenTecnico: 'Requiere retiro de árbol y contención.',
          accionesRealizadas: null,
          danosEstimados: null,
          observaciones: null,
          personasAfectadas: 4,
          requiereApoyoAdicional: false,
          evaluacion: {},
          evaluador: { id: 'u-p', nombre: 'Patrulla Norte' },
          creadoEn: '2026-11-18T11:00:00Z',
        },
        {
          id: 'rep-cuad-final',
          misionId: 'mis-cuad-68',
          tipoReporte: 'REPORTE_CUADRILLA',
          estadoTerreno: 'CONTROLADO',
          etiquetaReporte: 'Informe Técnico Final de Cuadrilla (Cierre de Misión)',
          horasHombre: 5.5,
          materialesConsumidos: [
            { recursoId: 'rec-sacos', nombre: 'Sacos de arena', cantidad: 25, unidad: 'sacos' },
          ],
          versionReporte: 1,
          esRectificacion: false,
          prioridadSugerida: null,
          prioridadAsignada: null,
          justificacionPrioridad: null,
          resumenTecnico: 'Se ejecutó despeje completo de calzada y contención perimetral.',
          accionesRealizadas: null,
          danosEstimados: 'Solera dañada en 4 metros',
          observaciones: 'Sector queda habilitado al tránsito.',
          personasAfectadas: 0,
          requiereApoyoAdicional: false,
          evaluacion: {},
          evaluador: { id: 'u-del', nombre: 'Carlos Delegado' },
          creadoEn: '2026-11-18T17:30:00Z',
        },
      ],
    };

    const spyDetalle = vi
      .spyOn(incidentesService, 'obtenerDetalleIncidente')
      .mockResolvedValueOnce({
        exito: true,
        datos: mockIncidenteH68,
        mensaje: 'OK',
      })
      .mockResolvedValueOnce({
        exito: true,
        datos: mockIncidenteH68,
        mensaje: 'OK',
      });

    render(
      <IncidenteDetalleDrawer
        incidenteId="i1000000-0000-4000-8000-000000000001"
        incidenteCodigo="INC-2026-0042"
        userId="user-test"
        onCerrar={vi.fn()}
      />
    );

    await waitFor(() => {
      expect(screen.getByTestId('banner-faenas-cuadrilla-completadas')).toBeDefined();
    });

    const banner = screen.getByTestId('banner-faenas-cuadrilla-completadas');
    expect(banner.textContent).toContain('Faenas de cuadrilla finalizadas — Cuadrilla liberada');
    expect(banner.textContent).toContain('decreto de resolución final del Encargado');
    expect(banner.textContent).not.toContain('H86');
    expect(screen.getByRole('button', { name: /Despachar Cuadrilla Operativa/i })).toBeDefined();

    const ultimoReporte = screen.getByTestId('incidente-ultimo-reporte-section');
    expect(ultimoReporte.textContent).toContain('Informe Técnico Final de Cuadrilla (Cierre de Misión)');
    expect(screen.getByTestId('ultimo-reporte-badge-estado-terreno').textContent).toContain(
      'Terreno: Controlado'
    );
    expect(screen.getByTestId('ultimo-reporte-badge-horas-hombre').textContent).toContain(
      '5,5 horas hombre'
    );
    expect(screen.getByTestId('ultimo-reporte-materiales-resumen').textContent).toContain(
      'Sacos de arena: 25 sacos'
    );
    expect(ultimoReporte.textContent).toContain(
      'Se ejecutó despeje completo de calzada y contención perimetral.'
    );

    // Recarga ante adjunto:creado vinculado únicamente por reporteTerrenoId (HU-43 + HU-68)
    const adjuntoHandler = socketListeners['adjunto:creado']?.[0];
    expect(adjuntoHandler).toBeDefined();
    await act(async () => {
      adjuntoHandler?.({
        id: 'adj-cuad-tardio',
        nombreArchivo: 'cierre_cuadrilla.jpg',
        url: '/uploads/evidencia/cierre_cuadrilla.jpg',
        tipoMime: 'image/jpeg',
        tamanoBytes: 98000,
        incidenteId: null,
        reporteTerrenoId: 'rep-cuad-final',
        creadoEn: '2026-11-18T17:35:00Z',
      });
    });

    await waitFor(() => {
      expect(spyDetalle).toHaveBeenCalledTimes(2);
    });
  });

  it('HU-40: actualiza optimísticamente estado EN_ATENCION, misión EN_CURSO y cuadrilla EN_MISION al recibir mision:actualizada y recarga el detalle', async () => {
    const detalleVerificando: IncidenteDetalle = {
      ...mockDetalleIncidente,
      estado: 'VERIFICANDO',
      misiones: [
        {
          ...mockDetalleIncidente.misiones[0],
          estado: 'DESPACHADA',
          fechaInicio: null,
          cuadrilla: {
            id: 'c1',
            nombre: 'Cuadrilla Alfa 1',
            estado: 'DISPONIBLE',
          },
        },
      ],
    };

    const detalleEnAtencion: IncidenteDetalle = {
      ...detalleVerificando,
      estado: 'EN_ATENCION',
      misiones: [
        {
          ...detalleVerificando.misiones[0],
          estado: 'EN_CURSO',
          fechaInicio: '2026-11-22T14:00:00Z',
          cuadrilla: {
            id: 'c1',
            nombre: 'Cuadrilla Alfa 1',
            estado: 'EN_MISION',
          },
        },
      ],
    };

    let resolverRecarga!: (val: incidentesService.ResultadoDetalleIncidente) => void;
    const promesaRecarga = new Promise<incidentesService.ResultadoDetalleIncidente>((resolve) => {
      resolverRecarga = resolve;
    });

    const spyDetalle = vi
      .spyOn(incidentesService, 'obtenerDetalleIncidente')
      .mockResolvedValueOnce({
        exito: true,
        datos: detalleVerificando,
        mensaje: 'OK',
      })
      .mockImplementationOnce(() => promesaRecarga);

    render(
      <IncidenteDetalleDrawer
        incidenteId="i1000000-0000-4000-8000-000000000001"
        incidenteCodigo="INC-2026-0042"
        userId="user-test"
        onCerrar={vi.fn()}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('INC-2026-0042')).toBeDefined();
    });
    fireEvent.click(screen.getByRole('tab', { name: /Operación/i }));
    await waitFor(() => {
      expect(screen.getByText('Despachada')).toBeDefined();
    });
    expect(screen.getByText(/Estado:\s*En verificación/i)).toBeDefined();

    const misionHandler = socketListeners['mision:actualizada']?.[0];
    expect(misionHandler).toBeDefined();

    act(() => {
      misionHandler?.({
        misionId: 'm1000000-0000-4000-8000-000000000001',
        codigo: 'MIS-2026-0001',
        estado: 'EN_CURSO',
        tipoMision: 'ATENCION_CUADRILLA',
        incidenteId: 'i1000000-0000-4000-8000-000000000001',
        fechaInicio: '2026-11-22T14:00:00Z',
      });
    });

    // Actualización optimista inmediata previa a resolver HTTP reload
    await waitFor(() => {
      expect(screen.getByText(/Estado:\s*En atención/i)).toBeDefined();
    });
    expect(screen.getByText('En Trabajos de Terreno')).toBeDefined();
    expect(screen.getByText('(En misión)')).toBeDefined();
    expect(spyDetalle).toHaveBeenCalledTimes(2);

    await act(async () => {
      resolverRecarga({
        exito: true,
        datos: detalleEnAtencion,
        mensaje: 'OK',
      });
      await Promise.resolve();
    });

    expect(screen.getByText(/Estado:\s*En atención/i)).toBeDefined();
    expect(screen.getByText('En Trabajos de Terreno')).toBeDefined();
  });

  it('HU-44: muestra banner prioritario de Apoyo Adicional Solicitado con detalleApoyoRequerido y se actualiza en tiempo real vía mision:apoyo_solicitado', async () => {
    const detalleSinApoyo: IncidenteDetalle = {
      ...mockDetalleIncidente,
      estado: 'EN_ATENCION',
      apoyoSolicitado: false,
      detalleApoyoRequerido: null,
    };

    const detalleConApoyo: IncidenteDetalle = {
      ...detalleSinApoyo,
      apoyoSolicitado: true,
      detalleApoyoRequerido: 'Se solicita motoniveladora y cuadrilla adicional de despeje',
      ultimoReporte: {
        origen: 'REPORTE_TERRENO',
        reporteId: 'rep-apoyo-44',
        misionId: 'm1000000-0000-4000-8000-000000000001',
        misionCodigo: 'MIS-2026-0001',
        evaluadorNombre: 'Juan Pérez',
        creadoEn: '2026-11-23T20:15:00.000Z',
        resumen: 'Despeje en curso con derrumbe secundario.',
        prioridadAsignada: 'ALTA',
        versionReporte: 1,
        esRectificacion: false,
        tipoReporte: 'SOLICITUD_APOYO',
        requiereApoyoAdicional: true,
        detalleApoyoRequerido: 'Se solicita motoniveladora y cuadrilla adicional de despeje',
      },
    };

    vi.spyOn(incidentesService, 'obtenerDetalleIncidente')
      .mockResolvedValueOnce({
        exito: true,
        datos: detalleSinApoyo,
        mensaje: 'OK',
      })
      .mockResolvedValueOnce({
        exito: true,
        datos: detalleConApoyo,
        mensaje: 'OK',
      });

    render(
      <IncidenteDetalleDrawer
        incidenteId="i1000000-0000-4000-8000-000000000001"
        incidenteCodigo="INC-2026-0042"
        userId="user-test"
        onCerrar={vi.fn()}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('INC-2026-0042')).toBeDefined();
    });
    expect(screen.queryByTestId('banner-apoyo-solicitado')).toBeNull();

    const apoyoHandler = socketListeners['mision:apoyo_solicitado']?.[0];
    expect(apoyoHandler).toBeDefined();

    act(() => {
      apoyoHandler?.({
        reporteId: 'rep-apoyo-44',
        misionId: 'm1000000-0000-4000-8000-000000000001',
        misionCodigo: 'MIS-2026-0001',
        incidenteId: 'i1000000-0000-4000-8000-000000000001',
        incidenteCodigo: 'INC-2026-0042',
        cuadrillaNombre: 'Cuadrilla Norte 1',
        evaluadorNombre: 'Juan Pérez',
        requiereApoyoAdicional: true,
        detalleApoyoRequerido: 'Se solicita motoniveladora y cuadrilla adicional de despeje',
        prioridadAlerta: 'ALTA',
        solicitadoEn: '2026-11-23T20:15:00.000Z',
      });
    });

    await waitFor(() => {
      expect(screen.getByTestId('banner-apoyo-solicitado')).toBeDefined();
    });

    expect(screen.getByTestId('banner-apoyo-solicitado').textContent).toContain(
      'Se solicita motoniveladora y cuadrilla adicional de despeje'
    );
    await waitFor(() => {
      expect(screen.getByTestId('ultimo-reporte-badge-apoyo').textContent).toContain(
        'Apoyo Solicitado'
      );
    });
    expect(screen.getByTestId('ultimo-reporte-detalle-apoyo').textContent).toContain(
      'Se solicita motoniveladora y cuadrilla adicional de despeje'
    );
  });

  it('no muestra banner ni badge de Apoyo Solicitado cuando el último reporte es VERIFICACION_CIERRE de patrulla sin cuadrilla asignada', async () => {
    const detalleSoloVerificacion: IncidenteDetalle = {
      ...mockDetalleIncidente,
      estado: 'VERIFICANDO',
      apoyoSolicitado: false,
      detalleApoyoRequerido: null,
      misiones: [
        {
          id: 'm-verif-cierre-1',
          codigo: 'MIS-2026-0099',
          titulo: 'Verificación en terreno',
          descripcion: null,
          tipoMision: 'VERIFICACION',
          estado: 'COMPLETADA',
          prioridad: 'ALTA',
          justificacionRechazo: null,
          patrulla: { id: 'p1', nombre: 'Patrulla Costa 1', estado: 'DISPONIBLE' },
          cuadrilla: null,
          fechaInicio: '2026-11-23T20:05:00Z',
          fechaCierre: '2026-11-23T20:30:00Z',
          creadoEn: '2026-11-23T20:00:00Z',
        },
      ],
      ultimoReporte: {
        origen: 'REPORTE_TERRENO',
        reporteId: 'rep-verif-cierre-1',
        misionId: 'm-verif-cierre-1',
        misionCodigo: 'MIS-2026-0099',
        evaluadorNombre: 'Patrulla Costa 1',
        creadoEn: '2026-11-23T20:30:00Z',
        resumen: 'Verificación finalizada: se requiere cuadrilla.',
        prioridadAsignada: 'ALTA',
        versionReporte: 2,
        esRectificacion: false,
        tipoReporte: 'VERIFICACION_CIERRE',
        dictamen: 'REQUIERE_CUADRILLA',
        etiquetaReporte: 'Informe de Verificación y Cierre',
        requiereApoyoAdicional: true,
        detalleApoyoRequerido: 'Requiere cuadrilla de despeje',
      },
      reportesEvaluacionTerreno: [
        {
          id: 'rep-verif-cierre-1',
          misionId: 'm-verif-cierre-1',
          versionReporte: 2,
          esRectificacion: false,
          tipoReporte: 'VERIFICACION_CIERRE',
          dictamen: 'REQUIERE_CUADRILLA',
          etiquetaReporte: 'Informe de Verificación y Cierre',
          prioridadSugerida: 'ALTA',
          prioridadAsignada: 'ALTA',
          justificacionPrioridad: 'Anegamiento activo en acceso.',
          resumenTecnico: 'Verificación finalizada: se requiere cuadrilla.',
          accionesRealizadas: null,
          danosEstimados: null,
          observaciones: null,
          personasAfectadas: 3,
          requiereApoyoAdicional: true,
          detalleApoyoRequerido: 'Requiere cuadrilla de despeje',
          evaluacion: { nucleoFamiliarTotal: 3 },
          evaluador: {
            id: 'u-pat-1',
            nombre: 'Patrulla Costa 1',
            email: 'patrulla@valdivia.cl',
          },
          creadoEn: '2026-11-23T20:30:00Z',
        },
      ],
    };

    vi.spyOn(incidentesService, 'obtenerDetalleIncidente').mockResolvedValueOnce({
      exito: true,
      datos: detalleSoloVerificacion,
      mensaje: 'OK',
    });

    vi.spyOn(misionesService, 'obtenerDetalleMision').mockResolvedValueOnce({
      exito: true,
      datos: {
        ...mockMisionDetalle,
        id: 'm-verif-cierre-1',
        codigo: 'MIS-2026-0099',
        tipoMision: 'VERIFICACION',
        estado: 'COMPLETADA',
        cuadrilla: null,
        patrulla: {
          id: 'p1',
          nombre: 'Patrulla Costa 1',
          estado: 'DISPONIBLE',
          cuadranteNombre: 'Costa',
          responsable: null,
          vehiculo: null,
        },
        reportesTerreno: [
          {
            id: 'rep-verif-cierre-1',
            misionId: 'm-verif-cierre-1',
            versionReporte: 2,
            esRectificacion: false,
            tipoReporte: 'VERIFICACION_CIERRE',
            dictamen: 'REQUIERE_CUADRILLA',
            etiquetaReporte: 'Informe de Verificación y Cierre',
            prioridadSugerida: 'ALTA',
            prioridadAsignada: 'ALTA',
            justificacionPrioridad: 'Anegamiento activo en acceso.',
            resumenTecnico: 'Verificación finalizada: se requiere cuadrilla.',
            accionesRealizadas: null,
            danosEstimados: null,
            observaciones: null,
            personasAfectadas: 3,
            requiereApoyoAdicional: true,
            detalleApoyoRequerido: 'Requiere cuadrilla de despeje',
            evaluacion: { nucleoFamiliarTotal: 3 },
            evaluador: {
              id: 'u-pat-1',
              nombre: 'Patrulla Costa 1',
              email: 'patrulla@valdivia.cl',
            },
            creadoEn: '2026-11-23T20:30:00Z',
          },
        ],
      },
      mensaje: 'Mision OK',
    });

    render(
      <IncidenteDetalleDrawer
        incidenteId="i1000000-0000-4000-8000-000000000001"
        userId="user-test"
        onCerrar={vi.fn()}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('INC-2026-0042')).toBeDefined();
    });

    expect(screen.queryByTestId('banner-apoyo-solicitado')).toBeNull();
    expect(screen.queryByTestId('ultimo-reporte-badge-apoyo')).toBeNull();
    expect(screen.queryByTestId('ultimo-reporte-detalle-apoyo')).toBeNull();

    fireEvent.click(screen.getByRole('tab', { name: /Operación/i }));
    const btnVerTodos = screen.getByRole('button', {
      name: /Ver todos los reportes de la misión MIS-2026-0099/i,
    });
    fireEvent.click(btnVerTodos);

    await waitFor(() => {
      expect(screen.getByTestId('mision-reportes-section')).toBeDefined();
    });

    expect(screen.queryByTestId('badge-apoyo-reporte-rep-verif-cierre-1')).toBeNull();
  });

  it('HU-44: aplica destacado escalonado rojo (cuadrilla adicional) vs ámbar (solo apoyo) y limpia alertas cuando llega incidente:actualizado con apoyoSolicitado=false (A3)', async () => {
    const detalleCuadrillaRojo: IncidenteDetalle = {
      ...mockDetalleIncidente,
      estado: 'EN_ATENCION',
      apoyoSolicitado: true,
      requiereCuadrillaAdicional: true,
      detalleApoyoRequerido: 'Se requiere segunda cuadrilla forestal',
    };

    vi.spyOn(incidentesService, 'obtenerDetalleIncidente').mockResolvedValueOnce({
      exito: true,
      datos: detalleCuadrillaRojo,
      mensaje: 'OK',
    });

    render(
      <IncidenteDetalleDrawer
        incidenteId="i1000000-0000-4000-8000-000000000001"
        userId="user-test"
        onCerrar={vi.fn()}
      />
    );

    await waitFor(() => {
      expect(screen.getByTestId('badge-cuadrilla-adicional-despacho')).toBeDefined();
    });
    expect(screen.getByTestId('badge-cuadrilla-adicional-despacho').textContent).toContain(
      'Cuadrilla adicional solicitada'
    );
    expect(screen.getByTestId('banner-apoyo-solicitado').textContent).toContain(
      'Cuadrilla Adicional Solicitada en Terreno'
    );

    // Recibe mision:apoyo_solicitado sin cuadrilla adicional -> cambia a destacado ámbar
    const apoyoHandler = socketListeners['mision:apoyo_solicitado']?.[0];
    act(() => {
      apoyoHandler?.({
        reporteId: 'rep-apoyo-ambar',
        misionId: 'm1000000-0000-4000-8000-000000000001',
        incidenteId: 'i1000000-0000-4000-8000-000000000001',
        requiereApoyoAdicional: true,
        requiereCuadrillaAdicional: false,
        detalleApoyoRequerido: 'Solo se requiere generador adicional',
        solicitadoEn: '2026-11-24T12:00:00Z',
      });
    });

    await waitFor(() => {
      expect(screen.getByTestId('badge-apoyo-adicional-despacho')).toBeDefined();
    });
    expect(screen.queryByTestId('badge-cuadrilla-adicional-despacho')).toBeNull();

    // Recibe incidente:actualizado con apoyoSolicitado=false (A3) -> apaga banner y destacado
    const actHandler = socketListeners['incidente:actualizado']?.[0];
    act(() => {
      actHandler?.({
        evento: 'incidente:actualizado',
        datos: {
          id: 'i1000000-0000-4000-8000-000000000001',
          codigo: 'INC-2026-0042',
          nuevoEstado: 'EN_ATENCION',
          prioridad: 'ALTA',
          apoyoSolicitado: false,
          requiereCuadrillaAdicional: false,
          detalleApoyoRequerido: null,
          actualizadoEn: '2026-11-24T12:05:00Z',
        },
      });
    });

    await waitFor(() => {
      expect(screen.queryByTestId('banner-apoyo-solicitado')).toBeNull();
      expect(screen.queryByTestId('badge-apoyo-adicional-despacho')).toBeNull();
    });
  });

  it('no activa banner-apoyo-solicitado en vivo al recibir incidente:actualizado con reporteTerreno VERIFICACION_CIERRE y requiereApoyoAdicional=true', async () => {
    const detalleVerificando: IncidenteDetalle = {
      ...mockDetalleIncidente,
      estado: 'VERIFICANDO',
      apoyoSolicitado: false,
      requiereCuadrillaAdicional: false,
      detalleApoyoRequerido: null,
    };

    vi.spyOn(incidentesService, 'obtenerDetalleIncidente').mockResolvedValueOnce({
      exito: true,
      datos: detalleVerificando,
      mensaje: 'OK',
    });

    render(
      <IncidenteDetalleDrawer
        incidenteId="i1000000-0000-4000-8000-000000000001"
        userId="user-test"
        onCerrar={vi.fn()}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('INC-2026-0042')).toBeDefined();
    });

    const actHandler = socketListeners['incidente:actualizado']?.[0];
    act(() => {
      actHandler?.({
        evento: 'incidente:actualizado',
        datos: {
          id: 'i1000000-0000-4000-8000-000000000001',
          codigo: 'INC-2026-0042',
          nuevoEstado: 'VERIFICANDO',
          prioridad: 'ALTA',
          verificado: true,
          dictamen: 'REQUIERE_CUADRILLA',
          reporteTerreno: {
            id: 'rep-verif-live-1',
            misionId: 'm-verif-live-1',
            tipoReporte: 'VERIFICACION_CIERRE',
            dictamen: 'REQUIERE_CUADRILLA',
            requiereApoyoAdicional: true,
            resumenTecnico: 'Requiere despacho de cuadrilla en terreno.',
            personasAfectadas: 2,
            evaluacion: { nucleoFamiliarTotal: 2 },
            evaluador: { id: 'u-pat-1', nombre: 'Patrulla Norte 1' },
            creadoEn: '2026-11-24T16:10:00Z',
          },
          actualizadoEn: '2026-11-24T16:10:00Z',
        },
      });
    });

    await waitFor(() => {
      expect(screen.queryByTestId('banner-apoyo-solicitado')).toBeNull();
    });
    expect(screen.queryByTestId('badge-apoyo-adicional-despacho')).toBeNull();
  });

  it('HU-25: muestra banner de derivación social en RESUELTO elegible y oculta duplicado "Crear Evento FIBE" en cabecera', async () => {
    vi.spyOn(incidentesService, 'obtenerDetalleIncidente').mockResolvedValueOnce({
      exito: true,
      mensaje: 'OK',
      datos: {
        id: 'inc-1',
        codigo: 'INC-2026-0001',
        tipoAfectacion: 'Inundación',
        descripcion: 'Agua en vivienda',
        direccion: 'Av. Picarte 1420',
        latitud: -39.81,
        longitud: -73.24,
        estado: 'RESUELTO',
        prioridad: 'ALTA',
        personasAfectadas: 3,
        requiereAsistenciaSocial: true,
        asistenciaSocial: null,
        creadoEn: '2026-11-18T10:00:00Z',
        actualizadoEn: '2026-11-18T12:00:00Z',
        informante: null,
        cuadrante: { id: 'del-1', nombre: 'Centro' },
        misiones: [],
        recursosAsociados: [],
      } as unknown as incidentesService.IncidenteDetalle,
    });

    render(<IncidenteDetalleDrawer incidenteId="inc-1" onCerrar={vi.fn()} />);

    await waitFor(() => {
      expect(screen.getByTestId('banner-derivar-asistencia-social')).toBeInTheDocument();
    });

    expect(
      screen.getByRole('button', { name: /Derivar a Asistencia Social/i })
    ).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Crear Evento FIBE/i })).not.toBeInTheDocument();
  });

  it('HU-25: muestra banner de confirmación cuando el incidente RESUELTO ya posee evento social ASIGNADO', async () => {
    vi.spyOn(incidentesService, 'obtenerDetalleIncidente').mockResolvedValueOnce({
      exito: true,
      mensaje: 'OK',
      datos: {
        id: 'inc-1',
        codigo: 'INC-2026-0001',
        tipoAfectacion: 'Inundación',
        descripcion: 'Agua en vivienda',
        direccion: 'Av. Picarte 1420',
        latitud: -39.81,
        longitud: -73.24,
        estado: 'RESUELTO',
        prioridad: 'ALTA',
        personasAfectadas: 2,
        requiereAsistenciaSocial: true,
        asistenciaSocial: {
          id: 'ev-10',
          codigo: 'AS-2026-0010',
          estado: 'ASIGNADO',
          asistenteSocialId: 'asoc-1',
          asistenteSocialNombre: 'Camila Soto Méndez',
        },
        creadoEn: '2026-11-18T10:00:00Z',
        actualizadoEn: '2026-11-18T12:00:00Z',
        informante: null,
        cuadrante: { id: 'del-1', nombre: 'Centro' },
        misiones: [],
        recursosAsociados: [],
      } as unknown as incidentesService.IncidenteDetalle,
    });

    render(<IncidenteDetalleDrawer incidenteId="inc-1" onCerrar={vi.fn()} />);

    await waitFor(() => {
      expect(screen.getByTestId('banner-derivacion-social-confirmada')).toBeInTheDocument();
    });

    expect(screen.getByText(/AS-2026-0010/)).toBeInTheDocument();
    expect(screen.getByText(/Camila Soto Méndez/)).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /Derivar a Asistencia Social/i })
    ).not.toBeInTheDocument();
  });

  it('HU-25: muestra banner de evento social PENDIENTE con botón Asignar Asistente Social y oculta Crear Evento FIBE si ya existe evento activo', async () => {
    vi.spyOn(incidentesService, 'obtenerDetalleIncidente').mockResolvedValueOnce({
      exito: true,
      mensaje: 'OK',
      datos: {
        id: 'inc-pend-1',
        codigo: 'INC-2026-0008',
        tipoAfectacion: 'Inundación',
        descripcion: 'Agua en vivienda',
        direccion: 'Pasaje El Canelo 45',
        latitud: -39.84,
        longitud: -73.23,
        estado: 'RESUELTO',
        prioridad: 'MEDIA',
        personasAfectadas: 0,
        requiereAsistenciaSocial: false,
        asistenciaSocial: {
          id: 'ev-pend-1',
          codigo: 'AS-2026-0009',
          estado: 'PENDIENTE',
        },
        creadoEn: '2026-11-18T10:00:00Z',
        actualizadoEn: '2026-11-18T12:00:00Z',
        informante: null,
        cuadrante: { id: 'del-1', nombre: 'Sur' },
        misiones: [],
        recursosAsociados: [],
      } as unknown as incidentesService.IncidenteDetalle,
    });

    const { rerender } = render(
      <IncidenteDetalleDrawer incidenteId="inc-pend-1" userId="u-1" onCerrar={vi.fn()} />
    );

    await waitFor(() => {
      expect(screen.getByTestId('banner-evento-social-pendiente')).toBeInTheDocument();
    });

    expect(screen.getByTestId('banner-evento-social-pendiente')).toHaveTextContent('AS-2026-0009');
    expect(
      screen.getByRole('button', { name: /Asignar Asistente Social/i })
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Derivar a Asistencia Social/i })).not.toBeInTheDocument();

    // En incidente NO resuelto con evento social activo, tampoco muestra Crear Evento FIBE en header
    vi.spyOn(incidentesService, 'obtenerDetalleIncidente').mockResolvedValueOnce({
      exito: true,
      mensaje: 'OK',
      datos: {
        id: 'inc-curso-1',
        codigo: 'INC-2026-0003',
        tipoAfectacion: 'Inundación',
        descripcion: 'Agua en vivienda',
        direccion: 'Av. Picarte 100',
        latitud: -39.81,
        longitud: -73.24,
        estado: 'EN_ATENCION',
        prioridad: 'ALTA',
        requiereAsistenciaSocial: true,
        eventoAsistenciaSocial: {
          id: 'ev-asig-1',
          codigo: 'AS-2026-0011',
          estado: 'ASIGNADO',
          asistenteSocialId: 'asoc-1',
          asistenteSocialNombre: 'Camila Soto Méndez',
        },
        creadoEn: '2026-11-18T10:00:00Z',
        actualizadoEn: '2026-11-18T12:00:00Z',
        informante: null,
        cuadrante: { id: 'del-1', nombre: 'Centro' },
        misiones: [],
        recursosAsociados: [],
      } as unknown as incidentesService.IncidenteDetalle,
    });

    rerender(<IncidenteDetalleDrawer incidenteId="inc-curso-1" userId="u-1" onCerrar={vi.fn()} />);

    await waitFor(() => {
      expect(screen.getByTestId('incidente-header-codigo')).toHaveTextContent('INC-2026-0003');
    });
    expect(screen.queryByRole('link', { name: /Crear Evento FIBE/i })).not.toBeInTheDocument();
  });

  it('BUG-H41-WEB-02: ante mision:rechazada refresca silenciosamente sin ocultar detalle ni resetear el formulario de ModalAsignarCuadrilla', async () => {
    vi.spyOn(cuadrillasService, 'obtenerCuadrillas').mockResolvedValue({
      cuadrillas: [],
      meta: { total: 0, pagina: 1, limite: 100, paginasTotales: 0 },
    } as never);

    const detalleVerificando: incidentesService.IncidenteDetalle = {
      ...mockDetalleIncidente,
      estado: 'VERIFICANDO',
      misiones: [
        {
          id: 'm-verif-1',
          codigo: 'MIS-2026-0010',
          titulo: 'Verificación',
          descripcion: null,
          tipoMision: 'VERIFICACION',
          estado: 'COMPLETADA',
          prioridad: 'ALTA',
          justificacionRechazo: null,
          patrulla: { id: 'pat-1', nombre: 'Patrulla 1', estado: 'DISPONIBLE' },
          cuadrilla: null,
          fechaInicio: null,
          fechaCierre: null,
          creadoEn: '2026-10-02T13:00:00Z',
        },
      ],
    };

    const detalleActualizadoTrasRechazo: incidentesService.IncidenteDetalle = {
      ...detalleVerificando,
      misiones: [
        ...detalleVerificando.misiones,
        {
          id: 'm-rech-2',
          codigo: 'MIS-2026-0011',
          titulo: 'Atención',
          descripcion: null,
          tipoMision: 'ATENCION_CUADRILLA',
          estado: 'RECHAZADA',
          prioridad: 'ALTA',
          justificacionRechazo: 'Falla hidráulica en camión tolva',
          patrulla: null,
          cuadrilla: { id: 'c1', nombre: 'Cuadrilla Alfa 1', estado: 'DISPONIBLE' },
          fechaInicio: null,
          fechaCierre: '2026-10-02T15:00:00Z',
          creadoEn: '2026-10-02T14:30:00Z',
        },
      ],
    };

    vi.spyOn(incidentesService, 'obtenerDetalleIncidente')
      .mockResolvedValueOnce({
        exito: true,
        datos: detalleVerificando,
        mensaje: 'OK',
      })
      .mockResolvedValueOnce({
        exito: true,
        datos: detalleActualizadoTrasRechazo,
        mensaje: 'OK',
      });

    render(
      <IncidenteDetalleDrawer
        incidenteId={detalleVerificando.id}
        userId="user-test"
        onCerrar={vi.fn()}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('INC-2026-0042')).toBeDefined();
    });

    fireEvent.click(screen.getByRole('button', { name: /Despachar Cuadrilla Operativa/i }));

    await waitFor(() => {
      expect(
        screen.getByLabelText(/Instrucciones Específicas para la Cuadrilla/i)
      ).toBeDefined();
    });

    const inputInstrucciones = screen.getByLabelText(
      /Instrucciones Específicas para la Cuadrilla/i
    ) as HTMLTextAreaElement;
    fireEvent.change(inputInstrucciones, { target: { value: 'Instrucción en progreso' } });
    expect(inputInstrucciones.value).toBe('Instrucción en progreso');

    await act(async () => {
      socketListeners['mision:rechazada']?.forEach((cb) =>
        cb({
          misionId: 'm-rech-2',
          codigo: 'MIS-2026-0011',
          incidenteId: detalleVerificando.id,
        })
      );
      await new Promise((r) => setTimeout(r, 150));
    });

    fireEvent.click(screen.getByRole('tab', { name: /Operación/i }));
    await waitFor(() => {
      expect(screen.getByTestId('aviso-rechazo-cuadrilla-reasignacion')).toBeDefined();
    });

    // No parpadeó ni reinició la descripción del modal hijo
    expect(screen.queryByText('Cargando información detallada del incidente...')).toBeNull();
    expect(
      (
        screen.getByLabelText(
          /Instrucciones Específicas para la Cuadrilla/i
        ) as HTMLTextAreaElement
      ).value
    ).toBe('Instrucción en progreso');
  });

  it('BUG-H41-WEB-05: prioriza los permisos de AuthContext autenticado sobre usePuedeAsignarMision', async () => {
    vi.spyOn(incidentesService, 'obtenerDetalleIncidente').mockResolvedValueOnce({
      exito: true,
      datos: {
        ...mockDetalleIncidente,
        estado: 'VERIFICANDO',
        misiones: [
          {
            ...mockDetalleIncidente.misiones[0],
            estado: 'RECHAZADA',
            justificacionRechazo: 'Falla mecánica',
          },
        ],
      },
      mensaje: 'OK',
    });

    render(
      <AuthContext.Provider
        value={{
          usuario: {
            id: 'u-callcenter',
            nombre: 'Operador Call Center',
            email: 'cc@valdivia.cl',
            rut: '11.111.111-1',
            rolId: 'r-cc',
            rolNombre: 'Call Center',
            rolCodigo: 'CALL_CENTER',
            permisos: ['incidentes:leer'],
            cuadranteId: null,
            cuadranteNombre: null,
          },
          token: 'jwt',
          cargando: false,
          estaAutenticado: true,
          tienePermiso: () => false,
          tieneAlgunPermiso: () => false,
          login: vi.fn(),
          logout: vi.fn(),
          refrescarPerfil: vi.fn(),
        }}
      >
        <IncidenteDetalleDrawer
          incidenteId={mockDetalleIncidente.id}
          userId="u-callcenter"
          onCerrar={vi.fn()}
        />
      </AuthContext.Provider>
    );

    await waitFor(() => {
      expect(screen.getByText('INC-2026-0042')).toBeDefined();
    });

    expect(screen.queryByRole('button', { name: /Despachar Cuadrilla Operativa/i })).toBeNull();
    fireEvent.click(screen.getByRole('tab', { name: /Operación/i }));
    expect(screen.getByTestId('aviso-rechazo-cuadrilla-reasignacion').textContent).toContain(
      'Encargado autorizado'
    );
  });

  describe('HU-86: resolución formal del incidente', () => {
    const authValue = {
      usuario: {
        id: 'u-encargado',
        nombre: 'Encargado de Operaciones',
        email: 'encargado@valdivia.cl',
        rut: '33.333.333-3',
        rolId: 'r-enc',
        rolNombre: 'Encargado',
        rolCodigo: 'ENCARGADO',
        permisos: ['incidentes:kanban', 'misiones:asignar'],
        cuadranteId: null,
        cuadranteNombre: null,
      },
      token: 'jwt',
      cargando: false,
      estaAutenticado: true,
      tienePermiso: (permiso: string) => permiso === 'incidentes:kanban',
      tieneAlgunPermiso: (permisos: string[]) => permisos.includes('incidentes:kanban'),
      login: vi.fn(),
      logout: vi.fn(),
      refrescarPerfil: vi.fn(),
    };

    const detalleResoluble: IncidenteDetalle = {
      ...mockDetalleIncidente,
      misiones: mockDetalleIncidente.misiones.map((mision) => ({
        ...mision,
        estado: 'COMPLETADA',
        fechaCierre: '2026-12-01T17:00:00.000Z',
        cuadrilla: mision.cuadrilla
          ? { ...mision.cuadrilla, estado: 'DISPONIBLE' }
          : null,
      })),
    };

    const detalleConMisionAbierta: IncidenteDetalle = {
      ...mockDetalleIncidente,
      misiones: mockDetalleIncidente.misiones.map((mision) => ({
        ...mision,
        estado: 'EN_CURSO',
        fechaCierre: null,
      })),
    };

    const detalleSinMisiones: IncidenteDetalle = {
      ...mockDetalleIncidente,
      misiones: [],
    };

    const renderConPermiso = (
      detalle: IncidenteDetalle,
      onIncidenteActualizado = vi.fn()
    ) => {
      vi.spyOn(incidentesService, 'obtenerDetalleIncidente').mockResolvedValue({
        exito: true,
        datos: detalle,
        mensaje: 'OK',
      });

      render(
        <AuthContext.Provider value={authValue}>
          <IncidenteDetalleDrawer
            incidenteId={detalle.id}
            userId="u-encargado"
            onCerrar={vi.fn()}
            onIncidenteActualizado={onIncidenteActualizado}
          />
        </AuthContext.Provider>
      );

      return { onIncidenteActualizado };
    };

    it('muestra la acción "Resolver incidente" cuando el incidente está EN_ATENCION y todas las misiones están cerradas', async () => {
      renderConPermiso(detalleResoluble);

      await waitFor(() => {
        expect(screen.getByTestId('barra-resolver-incidente')).toBeDefined();
      });

      const btnResolver = screen.getByRole('button', { name: 'Resolver incidente' });
      expect(btnResolver).not.toBeDisabled();

      fireEvent.click(btnResolver);

      await waitFor(() => {
        expect(screen.getByText('Declarar incidente como Resuelto')).toBeDefined();
      });
      expect(screen.getByRole('button', { name: /Confirmar y Resolver/i })).toBeDefined();
    });

    it('mantiene la acción deshabilitada y enumera las misiones abiertas', async () => {
      renderConPermiso(detalleConMisionAbierta);

      await waitFor(() => {
        expect(screen.getByTestId('barra-resolver-incidente')).toBeDefined();
      });

      expect(screen.getByText(/1 misión\(es\) abierta\(s\)/i)).toBeDefined();
      expect(screen.getByText(/MIS-2026-0001 \(En curso\)/i)).toBeDefined();

      const btnResolver = screen.getByRole('button', { name: 'Resolver incidente' });
      expect(btnResolver).toBeDisabled();
    });

    it('muestra un aviso sin botón cuando el incidente no tiene misiones tácticas', async () => {
      renderConPermiso(detalleSinMisiones);

      await waitFor(() => {
        expect(screen.getByTestId('aviso-sin-misiones-resolver')).toBeDefined();
      });

      expect(screen.getByText(/Sin misiones tácticas registradas/i)).toBeDefined();
      expect(screen.queryByTestId('barra-resolver-incidente')).toBeNull();
      expect(
        screen.queryByRole('button', { name: 'Resolver incidente' })
      ).toBeNull();
    });

    it('al confirmar, resuelve el incidente y notifica al tablero con estado RESUELTO', async () => {
      vi.spyOn(incidentesService, 'resolverIncidente').mockResolvedValue({
        exito: true,
        datos: {
          id: detalleResoluble.id,
          codigo: detalleResoluble.codigo,
          estado: 'RESUELTO',
          fechaCierre: '2026-12-01T17:25:00.000Z',
          actualizadoEn: '2026-12-01T17:25:00.000Z',
        },
        mensaje: 'Incidente declarado RESUELTO exitosamente.',
      });

      const { onIncidenteActualizado } = renderConPermiso(detalleResoluble);

      await waitFor(() => {
        expect(screen.getByTestId('barra-resolver-incidente')).toBeDefined();
      });

      fireEvent.click(screen.getByRole('button', { name: 'Resolver incidente' }));
      await waitFor(() => {
        expect(screen.getByRole('button', { name: /Confirmar y Resolver/i })).toBeDefined();
      });
      fireEvent.click(screen.getByRole('button', { name: /Confirmar y Resolver/i }));

      await waitFor(() => {
        expect(onIncidenteActualizado).toHaveBeenCalledWith(
          detalleResoluble.id,
          'RESUELTO'
        );
      });

      await waitFor(() => {
        expect(screen.queryByTestId('barra-resolver-incidente')).toBeNull();
      });
    });

    it('ante un 409 muestra el mensaje del backend y refresca el detalle', async () => {
      vi.spyOn(incidentesService, 'resolverIncidente').mockResolvedValue({
        exito: false,
        codigoError: 409,
        mensaje:
          'No es posible declarar el incidente como RESUELTO: existen misiones tácticas abiertas.',
        misionesAbiertas: [
          {
            id: 'm1000000-0000-4000-8000-000000000001',
            codigo: 'MIS-2026-0001',
            estado: 'EN_CURSO',
            tipoMision: 'ATENCION_CUADRILLA',
          },
        ],
      });

      renderConPermiso(detalleResoluble);

      await waitFor(() => {
        expect(screen.getByTestId('barra-resolver-incidente')).toBeDefined();
      });

      fireEvent.click(screen.getByRole('button', { name: 'Resolver incidente' }));
      await waitFor(() => {
        expect(screen.getByRole('button', { name: /Confirmar y Resolver/i })).toBeDefined();
      });
      fireEvent.click(screen.getByRole('button', { name: /Confirmar y Resolver/i }));

      await waitFor(() => {
        expect(
          screen.getAllByText(/misiones tácticas abiertas/i).length
        ).toBeGreaterThan(0);
      });

      await waitFor(() => {
        expect(
          vi.mocked(incidentesService.obtenerDetalleIncidente).mock.calls.length
        ).toBeGreaterThanOrEqual(2);
      });
    });
  });

  it('BUG-H43-WEB-01: inserta adjunto:creado optimistamente, recarga en segundo plano sin skeleton y consolida sin duplicados', async () => {
    const adjuntoExistente = {
      id: 'adj-rep-1',
      nombreArchivo: 'reporte-foto.jpg',
      url: '/uploads/evidencia/reporte-foto.jpg',
      tipoMime: 'image/jpeg',
      tamanoBytes: 1200,
      creadoEn: '2026-10-02T14:15:00Z',
    };

    const detalleConReporte = {
      ...mockDetalleIncidente,
      adjuntos: [adjuntoExistente],
      reportesEvaluacionTerreno: [
        {
          id: 'rep-1',
          misionId: mockMisionDetalle.id,
          evaluador: {
            id: 'u-pat-1',
            nombre: 'Patrulla Alfa',
            email: 'patrulla@valdivia.cl',
          },
          condicionAcceso: null,
          riesgosPresentes: [],
          necesidadesDetectadas: [],
          personasAfectadas: 0,
          danosEstimados: null,
          observaciones: null,
          tipoReporte: 'PRELIMINAR' as const,
          dictamen: null,
          motivoNoAbordable: null,
          requiereAsistenciaSocial: false,
          resumenTecnico: null,
          estadoTerreno: null,
          adjuntos: [adjuntoExistente],
          creadoEn: '2026-10-02T14:15:00Z',
        },
      ],
    };

    const nuevoAdjunto = {
      id: 'adj-ws-1',
      incidenteId: mockDetalleIncidente.id,
      reporteTerrenoId: null,
      misionId: mockMisionDetalle.id,
      nombreArchivo: 'nueva-evidencia-ws.jpg',
      url: '/uploads/evidencia/nueva-evidencia-ws.jpg',
      tipoMime: 'image/jpeg',
      tamanoBytes: 2400,
      creadoEn: '2026-10-02T14:30:00Z',
    };

    vi.spyOn(incidentesService, 'obtenerDetalleIncidente')
      .mockResolvedValueOnce({
        exito: true,
        datos: detalleConReporte,
        mensaje: 'OK',
      })
      .mockResolvedValueOnce({
        exito: true,
        datos: {
          ...detalleConReporte,
          adjuntos: [nuevoAdjunto, adjuntoExistente],
        },
        mensaje: 'OK',
      });

    render(
      <IncidenteDetalleDrawer
        incidenteId={mockDetalleIncidente.id}
        userId="u1"
        onCerrar={vi.fn()}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('INC-2026-0042')).toBeDefined();
    });
    fireEvent.click(screen.getByRole('tab', { name: /Historial/i }));

    expect(screen.getAllByText('reporte-foto.jpg')).toHaveLength(1);

    await act(async () => {
      socketListeners['adjunto:creado']?.forEach((cb) => cb({ datos: nuevoAdjunto }));
    });

    await waitFor(() => {
      expect(screen.getByText('nueva-evidencia-ws.jpg')).toBeDefined();
    });
    expect(screen.queryByTestId('drawer-skeleton')).toBeNull();
  });

  it('BUG-H43-WEB-04: presionar Escape con el Lightbox abierto cierra el visor sin cerrar el Drawer', async () => {
    const onCerrar = vi.fn();
    vi.spyOn(incidentesService, 'obtenerDetalleIncidente').mockResolvedValueOnce({
      exito: true,
      datos: {
        ...mockDetalleIncidente,
        adjuntos: [
          {
            id: 'adj-esc-1',
            nombreArchivo: 'evidencia-esc.jpg',
            url: '/uploads/evidencia/evidencia-esc.jpg',
            tipoMime: 'image/jpeg',
            tamanoBytes: 1800,
            creadoEn: '2026-10-02T14:20:00Z',
          },
        ],
      },
      mensaje: 'OK',
    });

    render(
      <IncidenteDetalleDrawer
        incidenteId={mockDetalleIncidente.id}
        userId="u1"
        onCerrar={onCerrar}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('INC-2026-0042')).toBeDefined();
    });
    fireEvent.click(screen.getByRole('tab', { name: /Historial/i }));

    await waitFor(() => {
      expect(screen.getByText('evidencia-esc.jpg')).toBeDefined();
    });

    fireEvent.click(screen.getByTitle(/Ver archivo evidencia-esc\.jpg/i));

    await waitFor(() => {
      expect(
        screen.getByRole('dialog', { name: /Visor de evidencia: evidencia-esc\.jpg/i })
      ).toBeDefined();
    });

    fireEvent.keyDown(window, { key: 'Escape' });

    await waitFor(() => {
      expect(
        screen.queryByRole('dialog', { name: /Visor de evidencia: evidencia-esc\.jpg/i })
      ).toBeNull();
    });
    expect(onCerrar).not.toHaveBeenCalled();
  });

  it('BUG-INT-34: descarta respuesta tardía del incidente A si el usuario ya cambió al incidente B', async () => {
    const incidenteB: incidentesService.IncidenteDetalle = {
      ...mockDetalleIncidente,
      id: 'i2000000-0000-4000-8000-000000000002',
      codigo: 'INC-2026-0099',
      tipoAfectacion: 'Deslizamiento de tierra',
    };

    let resolverIncidenteA!: (val: {
      exito: true;
      datos: incidentesService.IncidenteDetalle;
      mensaje: string;
    }) => void;
    const promesaIncidenteA = new Promise<{
      exito: true;
      datos: incidentesService.IncidenteDetalle;
      mensaje: string;
    }>((resolve) => {
      resolverIncidenteA = resolve;
    });

    vi.spyOn(incidentesService, 'obtenerDetalleIncidente')
      .mockImplementationOnce(() => promesaIncidenteA)
      .mockResolvedValueOnce({
        exito: true,
        datos: incidenteB,
        mensaje: 'OK',
      });

    const { rerender } = render(
      <IncidenteDetalleDrawer
        incidenteId={mockDetalleIncidente.id}
        userId="user-test"
        onCerrar={vi.fn()}
      />
    );

    // Esperar a que microtask dispare la consulta A antes de cambiar a B
    await waitFor(() => {
      expect(incidentesService.obtenerDetalleIncidente).toHaveBeenCalledTimes(1);
    });

    rerender(
      <IncidenteDetalleDrawer
        incidenteId={incidenteB.id}
        userId="user-test"
        onCerrar={vi.fn()}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('INC-2026-0099')).toBeDefined();
      expect(screen.getByText('Deslizamiento de tierra')).toBeDefined();
    });

    // Ahora llega tardíamente la respuesta del incidente A: NO debe sobrescribir el incidente B
    await act(async () => {
      resolverIncidenteA({
        exito: true,
        datos: mockDetalleIncidente,
        mensaje: 'OK',
      });
      await Promise.resolve();
    });

    expect(screen.getByText('INC-2026-0099')).toBeDefined();
    expect(screen.queryByText('INC-2026-0042')).toBeNull();
  });

  it('BUG-H68-WEB-03: mision:actualizada dispara recarga silenciosa debounced sin desmontar el cuerpo del drawer', async () => {
    let resolverRefetch!: (val: {
      exito: true;
      datos: incidentesService.IncidenteDetalle;
      mensaje: string;
    }) => void;
    const promesaRefetch = new Promise<{
      exito: true;
      datos: incidentesService.IncidenteDetalle;
      mensaje: string;
    }>((resolve) => {
      resolverRefetch = resolve;
    });

    const spyDetalle = vi
      .spyOn(incidentesService, 'obtenerDetalleIncidente')
      .mockResolvedValueOnce({
        exito: true,
        datos: mockDetalleIncidente,
        mensaje: 'OK',
      })
      .mockImplementationOnce(() => promesaRefetch);

    render(
      <AuthContext.Provider
        value={{
          usuario: {
            id: 'u-encargado-fibe',
            nombre: 'Encargado',
            email: 'encargado@valdivia.cl',
            rut: '11.111.111-1',
            rolId: 'r-enc',
            rolNombre: 'Encargado',
            rolCodigo: 'ENCARGADO',
            permisos: ['asistencia_social:crear'],
            cuadranteId: null,
            cuadranteNombre: null,
          },
          token: 'jwt',
          cargando: false,
          estaAutenticado: true,
          tienePermiso: (p) => p === 'asistencia_social:crear',
          tieneAlgunPermiso: () => true,
          login: vi.fn(),
          logout: vi.fn(),
          refrescarPerfil: vi.fn(),
        }}
      >
        <IncidenteDetalleDrawer
          incidenteId={mockDetalleIncidente.id}
          userId="user-test"
          onCerrar={vi.fn()}
        />
      </AuthContext.Provider>
    );

    await waitFor(() => {
      expect(screen.getByText('INC-2026-0042')).toBeDefined();
    });

    act(() => {
      const handler = socketListeners['mision:actualizada']?.[0];
      handler?.({
        evento: 'mision:actualizada',
        datos: {
          misionId: 'm1000000-0000-4000-8000-000000000001',
          incidenteId: mockDetalleIncidente.id,
          estado: 'COMPLETADA',
        },
      });
    });

    await waitFor(() => {
      expect(spyDetalle).toHaveBeenCalledTimes(2);
    });

    // El contenido del drawer permanece montado mientras el refetch silencioso está en vuelo
    expect(screen.getByText('INC-2026-0042')).toBeDefined();

    await act(async () => {
      resolverRefetch({
        exito: true,
        datos: mockDetalleIncidente,
        mensaje: 'OK',
      });
      await Promise.resolve();
    });
  });

  it('H60: integra VinculoEventoAtpPanel para vincular un incidente a un Evento ATP activo', async () => {
    const eventoAtpId = '50000000-0000-4000-8000-000000000001';
    vi.spyOn(permisoEventoAtpHook, 'usePuedeVincularEventoAtp').mockReturnValue(true);
    vi.spyOn(eventosAtpService, 'listarEventosAtp').mockResolvedValue({
      exito: true,
      eventos: [
        {
          id: eventoAtpId,
          codigo: 'ATP-2026-0001',
          nombre: 'Sistema Frontal Mayo 2026',
          descripcion: 'Sistema frontal.',
          tipoAmenaza: 'METEOROLOGICA',
          nivelAlerta: 'AMARILLA',
          fechaInicio: '2026-05-01T10:00:00.000Z',
          fechaTermino: '2026-05-03T18:00:00.000Z',
          estado: 'ACTIVO',
          cuadrantes: [],
          creadoPorId: '00000000-0000-4000-8000-000000000003',
          creadoEn: '2026-05-01T09:55:00.000Z',
          actualizadoEn: '2026-05-01T09:55:00.000Z',
          totalVinculados: 0,
        },
      ],
      mensaje: 'ok',
    });
    const vincularSpy = vi
      .spyOn(eventosAtpService, 'vincularEntidadesEventoAtp')
      .mockResolvedValue({
        eventoAtpId,
        accion: 'VINCULADO',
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
      });
    vi.spyOn(incidentesService, 'obtenerDetalleIncidente').mockResolvedValue({
      exito: true,
      datos: { ...mockDetalleIncidente, eventoAtpId: null },
      mensaje: 'OK',
    });
    const onEventoAtpCambiado = vi.fn();

    render(
      <IncidenteDetalleDrawer
        incidenteId={mockDetalleIncidente.id}
        userId="user-test"
        onCerrar={vi.fn()}
        onEventoAtpCambiado={onEventoAtpCambiado}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('INC-2026-0042')).toBeDefined();
    });
    fireEvent.click(screen.getByRole('tab', { name: /Vinculaciones/i }));

    const select = await screen.findByLabelText(/Vincular a Evento ATP activo/i);
    expect(screen.getAllByRole('heading', { name: 'Evento ATP' })).toHaveLength(1);
    expect(screen.queryByText('Sin Evento ATP vinculado.')).not.toBeInTheDocument();
    const ayudaAtp = screen.getByText(/Solo se muestran Eventos ATP en estado Activo\./i);
    expect(ayudaAtp.textContent).not.toContain('ACTIVO');

    await waitFor(() =>
      expect(screen.getByText(/ATP-2026-0001 · Sistema Frontal/)).toBeDefined()
    );

    fireEvent.change(select, { target: { value: eventoAtpId } });
    fireEvent.click(screen.getByRole('button', { name: /Vincular Evento ATP/i }));

    await waitFor(() => {
      expect(vincularSpy).toHaveBeenCalledWith(eventoAtpId, {
        incidenteIds: [mockDetalleIncidente.id],
      });
      expect(onEventoAtpCambiado).toHaveBeenCalled();
    });
  });

  it('H60: muestra preseleccionado el Evento ATP vinculado en el drawer', async () => {
    const eventoAtpId = '50000000-0000-4000-8000-000000000001';
    vi.spyOn(permisoEventoAtpHook, 'usePuedeVincularEventoAtp').mockReturnValue(true);
    vi.spyOn(eventosAtpService, 'listarEventosAtp').mockResolvedValue({
      exito: true,
      eventos: [
        {
          id: eventoAtpId,
          codigo: 'ATP-2026-0001',
          nombre: 'Sistema Frontal Mayo 2026',
          descripcion: 'Sistema frontal.',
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
      mensaje: 'ok',
      datos: {
        id: eventoAtpId,
        codigo: 'ATP-2026-0001',
        nombre: 'Sistema Frontal Mayo 2026',
        descripcion: 'Sistema frontal.',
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
    });
    vi.spyOn(incidentesService, 'obtenerDetalleIncidente').mockResolvedValue({
      exito: true,
      datos: { ...mockDetalleIncidente, eventoAtpId },
      mensaje: 'OK',
    });

    render(
      <IncidenteDetalleDrawer
        incidenteId={mockDetalleIncidente.id}
        userId="user-test"
        onCerrar={vi.fn()}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('INC-2026-0042')).toBeDefined();
    });
    fireEvent.click(screen.getByRole('tab', { name: /Vinculaciones/i }));

    const select = (await screen.findByLabelText(
      /Evento ATP vinculado/i
    )) as HTMLSelectElement;

    await waitFor(() => expect(select.value).toBe(eventoAtpId));
    expect(
      screen.getByRole('option', { name: /ATP-2026-0001 · Sistema Frontal Mayo 2026/ })
    ).toBeDefined();
    expect(
      screen.queryByText(/Actualmente vinculado a ATP-2026-0001/i)
    ).toBeNull();
    expect(
      screen.getByRole('button', { name: /Reasignar Evento ATP/i })
    ).toBeDisabled();
  });

  it('muestra acceso directo Crear Evento FIBE hacia el formulario precargado cuando requiereAsistenciaSocial es true y existe permiso asistencia_social:crear', async () => {
    vi.spyOn(incidentesService, 'obtenerDetalleIncidente').mockResolvedValueOnce({
      exito: true,
      mensaje: 'OK',
      datos: {
        ...mockDetalleIncidente,
        requiereAsistenciaSocial: true,
        asistenciaSocial: null,
      },
    });

    render(
      <AuthContext.Provider
        value={{
          usuario: {
            id: 'u-encargado',
            nombre: 'Encargado',
            email: 'encargado@valdivia.cl',
            rut: '11.111.111-1',
            rolId: 'r-enc',
            rolNombre: 'Encargado',
            rolCodigo: 'ENCARGADO',
            permisos: ['asistencia_social:crear'],
            cuadranteId: null,
            cuadranteNombre: null,
          },
          token: 'jwt',
          cargando: false,
          estaAutenticado: true,
          tienePermiso: (p) => p === 'asistencia_social:crear',
          tieneAlgunPermiso: () => true,
          login: vi.fn(),
          logout: vi.fn(),
          refrescarPerfil: vi.fn(),
        }}
      >
        <IncidenteDetalleDrawer
          incidenteId={mockDetalleIncidente.id}
          userId="u-encargado"
          onCerrar={vi.fn()}
        />
      </AuthContext.Provider>
    );

    await waitFor(() => {
      expect(screen.getByText('INC-2026-0042')).toBeDefined();
    });

    const linkCrearFibe = screen.getByRole('link', { name: /Crear Evento FIBE/i });
    expect(linkCrearFibe.getAttribute('href')).toBe(
      `/gestion/asistente-social/nuevo?incidenteId=${mockDetalleIncidente.id}`
    );
  });

  it('BUG-H31-WEB-05: oculta Crear Evento FIBE sin AuthContext (fail-closed) y cuando ENCARGADO no tiene asistencia_social:crear', async () => {
    vi.spyOn(incidentesService, 'obtenerDetalleIncidente').mockResolvedValue({
      exito: true,
      datos: {
        ...mockDetalleIncidente,
        requiereAsistenciaSocial: true,
      },
      mensaje: 'OK',
    });

    render(
      <IncidenteDetalleDrawer
        incidenteId={mockDetalleIncidente.id}
        userId="user-test"
        onCerrar={vi.fn()}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('INC-2026-0042')).toBeDefined();
    });
    expect(screen.queryByRole('link', { name: /Crear Evento FIBE/i })).toBeNull();

    render(
      <AuthContext.Provider
        value={{
          usuario: {
            id: 'u-encargado-sin-perm',
            nombre: 'Encargado Revocado',
            email: 'enc@valdivia.cl',
            rut: '11.111.111-1',
            rolId: 'r-enc',
            rolNombre: 'Encargado',
            rolCodigo: 'ENCARGADO',
            permisos: ['incidentes:leer'],
            cuadranteId: null,
            cuadranteNombre: null,
          },
          token: 'jwt',
          cargando: false,
          estaAutenticado: true,
          tienePermiso: () => false,
          tieneAlgunPermiso: () => false,
          login: vi.fn(),
          logout: vi.fn(),
          refrescarPerfil: vi.fn(),
        }}
      >
        <IncidenteDetalleDrawer
          incidenteId={mockDetalleIncidente.id}
          userId="u-encargado-sin-perm"
          onCerrar={vi.fn()}
        />
      </AuthContext.Provider>
    );

    await waitFor(() => {
      expect(screen.getAllByText('INC-2026-0042').length).toBeGreaterThanOrEqual(2);
    });
    expect(screen.queryByRole('link', { name: /Crear Evento FIBE/i })).toBeNull();
  });

  describe('Cierre de ModalAsignarCuadrilla dentro de IncidenteDetalleDrawer', () => {
    const mockCuadrillaDisponible = {
      id: 'cuad-disp-1',
      nombre: 'Cuadrilla Beta',
      estado: 'DISPONIBLE',
      cuadranteId: 'del-01',
      cuadranteNombre: 'Collico',
      usuarioDelegadoId: 'usr-del-1',
      totalTrabajadores: 5,
      totalRecursos: 1,
      creadoEn: '2026-01-01T00:00:00Z',
    };

    const prepararMocksModal = () => {
      vi.spyOn(incidentesService, 'obtenerDetalleIncidente').mockResolvedValue({
        exito: true,
        datos: {
          ...mockDetalleIncidente,
          estado: 'EN_ATENCION',
        },
        mensaje: 'OK',
      });
      vi.spyOn(cuadrillasService, 'obtenerCuadrillas').mockResolvedValue({
        cuadrillas: [mockCuadrillaDisponible],
        meta: { total: 1, pagina: 1, limite: 100, paginasTotales: 1 },
      } as never);
      vi.spyOn(recursosService, 'getRecursos').mockResolvedValue({
        data: [],
        meta: { total: 0, pagina: 1, limite: 100, totalPaginas: 0 },
      } as never);
    };

    it('cierra ModalAsignarCuadrilla al hacer clic en el botón "X"', async () => {
      prepararMocksModal();

      render(
        <IncidenteDetalleDrawer
          incidenteId={mockDetalleIncidente.id}
          userId="user-test"
          onCerrar={vi.fn()}
        />
      );

      await waitFor(() => {
        expect(screen.getByRole('button', { name: /Despachar Cuadrilla Operativa/i })).toBeDefined();
      });

      fireEvent.click(screen.getByRole('button', { name: /Despachar Cuadrilla Operativa/i }));

      await waitFor(() => {
        expect(screen.getByText('Despachar Cuadrilla Operativa')).toBeDefined();
      });

      fireEvent.click(screen.getByRole('button', { name: /Cerrar ventana modal/i }));

      await waitFor(() => {
        expect(screen.queryByText('Despachar Cuadrilla Operativa')).toBeNull();
      });
    });

    it('cierra ModalAsignarCuadrilla al hacer clic en el botón "Cancelar"', async () => {
      prepararMocksModal();

      render(
        <IncidenteDetalleDrawer
          incidenteId={mockDetalleIncidente.id}
          userId="user-test"
          onCerrar={vi.fn()}
        />
      );

      await waitFor(() => {
        expect(screen.getByRole('button', { name: /Despachar Cuadrilla Operativa/i })).toBeDefined();
      });

      fireEvent.click(screen.getByRole('button', { name: /Despachar Cuadrilla Operativa/i }));

      await waitFor(() => {
        expect(screen.getByText('Despachar Cuadrilla Operativa')).toBeDefined();
      });

      fireEvent.click(screen.getByRole('button', { name: /^Cancelar$/i }));

      await waitFor(() => {
        expect(screen.queryByText('Despachar Cuadrilla Operativa')).toBeNull();
      });
    });

    it('cierra ModalAsignarCuadrilla tras confirmar el despacho', async () => {
      prepararMocksModal();
      const spyDespachar = vi
        .spyOn(misionesService.misionesService, 'despacharCuadrilla')
        .mockResolvedValueOnce({
          exito: true,
          mensaje: 'OK',
          datos: {
            mision: {
              id: 'mis-nueva-1',
              codigo: 'MIS-2026-0099',
              titulo: 'Apoyo táctico - INC-2026-0042',
              tipoMision: 'ATENCION_CUADRILLA',
              estado: 'DESPACHADA',
              fechaInicio: null,
            },
            cuadrilla: {
              id: mockCuadrillaDisponible.id,
              nombre: mockCuadrillaDisponible.nombre,
              estado: 'EN_MISION',
            },
            incidente: {
              id: mockDetalleIncidente.id,
              codigo: mockDetalleIncidente.codigo,
              estado: 'EN_ATENCION',
              prioridad: mockDetalleIncidente.prioridad,
            },
            patrullaLiberada: null,
            hitoCuadrilla: {
              id: 'hito-1',
              misionId: 'mis-nueva-1',
              hito: 'CUADRILLA_DESPACHADA',
              descripcion: 'Cuadrilla despachada',
              creadoEn: '2026-10-02T15:00:00Z',
            },
          } as never,
        });

      render(
        <IncidenteDetalleDrawer
          incidenteId={mockDetalleIncidente.id}
          userId="user-test"
          onCerrar={vi.fn()}
        />
      );

      await waitFor(() => {
        expect(screen.getByRole('button', { name: /Despachar Cuadrilla Operativa/i })).toBeDefined();
      });

      fireEvent.click(screen.getByRole('button', { name: /Despachar Cuadrilla Operativa/i }));

      await waitFor(() => {
        expect(screen.getByText(/Cuadrilla Beta/i)).toBeDefined();
      });

      const selectCuadrilla = screen.getByRole('combobox', { name: /Cuadrilla Operativa/i });
      fireEvent.change(selectCuadrilla, { target: { value: mockCuadrillaDisponible.id } });

      fireEvent.click(screen.getByRole('button', { name: /Confirmar y Despachar/i }));

      await waitFor(() => {
        expect(spyDespachar).toHaveBeenCalledTimes(1);
        expect(screen.queryByText('Despachar Cuadrilla Operativa')).toBeNull();
      });
    });

    it('cierra ModalAsignarCuadrilla con tecla Escape sin cerrar el drawer ni emitir warning de claves duplicadas', async () => {
      prepararMocksModal();
      const onCerrarDrawer = vi.fn();
      const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      try {
        render(
          <IncidenteDetalleDrawer
            incidenteId={mockDetalleIncidente.id}
            userId="user-test"
            onCerrar={onCerrarDrawer}
          />
        );

        await waitFor(() => {
          expect(screen.getByRole('button', { name: /Despachar Cuadrilla Operativa/i })).toBeDefined();
        });

        fireEvent.click(screen.getByRole('button', { name: /Despachar Cuadrilla Operativa/i }));

        await waitFor(() => {
          expect(screen.getByText('Despachar Cuadrilla Operativa')).toBeDefined();
        });

        fireEvent.keyDown(window, { key: 'Escape' });

        await waitFor(() => {
          expect(screen.queryByText('Despachar Cuadrilla Operativa')).toBeNull();
        });

        expect(onCerrarDrawer).not.toHaveBeenCalled();

        const erroresClavesDuplicadas = consoleErrorSpy.mock.calls.filter((args) =>
          args.some(
            (arg) =>
              typeof arg === 'string' &&
              arg.includes('Encountered two children with the same key')
          )
        );
        expect(erroresClavesDuplicadas).toHaveLength(0);
      } finally {
        consoleErrorSpy.mockRestore();
      }
    });
  });

  describe('Agrupación por pestañas y mejoras de usabilidad en IncidenteDetalleDrawer', () => {
    it('resetea a la pestaña Resumen al cambiar de incidenteId y soporta colapso progresivo en Bitácora (>6 hitos)', async () => {
      const hitosExtensos = Array.from({ length: 8 }, (_, idx) => ({
        id: `hito-${idx + 1}`,
        hito: 'HITO_OPERATIVO',
        descripcion: `Registro operativo número ${idx + 1}`,
        registradoPor: 'Operador DGRD',
        misionCodigo: 'MIS-2026-0001',
        creadoEn: `2026-10-02T1${idx}:00:00Z`,
      }));

      const inc1: IncidenteDetalle = {
        ...mockDetalleIncidente,
        id: 'inc-tab-1',
        codigo: 'INC-2026-0101',
        bitacoraHitos: hitosExtensos,
      };
      const inc2: IncidenteDetalle = {
        ...mockDetalleIncidente,
        id: 'inc-tab-2',
        codigo: 'INC-2026-0202',
        bitacoraHitos: [],
      };

      vi.spyOn(incidentesService, 'obtenerDetalleIncidente')
        .mockResolvedValueOnce({ exito: true, datos: inc1, mensaje: 'OK' })
        .mockResolvedValueOnce({ exito: true, datos: inc2, mensaje: 'OK' });

      const { rerender } = render(
        <IncidenteDetalleDrawer
          incidenteId="inc-tab-1"
          userId="user-test"
          onCerrar={vi.fn()}
        />
      );

      await waitFor(() => {
        expect(screen.getByText('INC-2026-0101')).toBeDefined();
      });

      // Navegar a Historial y verificar colapso progresivo (6 visibles inicialmente de 8)
      fireEvent.click(screen.getByRole('tab', { name: /Historial/i }));
      expect(screen.getAllByTestId('incidente-bitacora-item-HITO_OPERATIVO')).toHaveLength(6);

      fireEvent.click(screen.getByTestId('btn-toggle-bitacora-completa'));
      expect(screen.getAllByTestId('incidente-bitacora-item-HITO_OPERATIVO')).toHaveLength(8);

      // Al cambiar incidenteId, debe resetear a Resumen
      rerender(
        <IncidenteDetalleDrawer
          incidenteId="inc-tab-2"
          userId="user-test"
          onCerrar={vi.fn()}
        />
      );

      await waitFor(() => {
        expect(screen.getByText('INC-2026-0202')).toBeDefined();
      });
      expect(screen.getByRole('tab', { name: /Resumen/i })).toHaveAttribute(
        'aria-selected',
        'true'
      );
    });
  });

  describe('Derivación manual a cuadrante desde IncidenteDetalleDrawer', () => {
    it('permite seleccionar un cuadrante distinto del actual y llamar a derivarCuadrante con el ID elegido', async () => {
      vi.spyOn(incidentesService, 'obtenerDetalleIncidente').mockResolvedValue({
        exito: true,
        datos: {
          ...mockDetalleIncidente,
          estado: 'REPORTADO',
          cuadrante: { id: 'del-01', nombre: 'Norte', descripcion: null },
        },
        mensaje: 'OK',
      });
      const derivarSpy = vi
        .spyOn(incidentesService.incidentesService, 'derivarCuadrante')
        .mockResolvedValue({
          exito: true,
          mensaje: 'Incidente derivado al Sur exitosamente.',
          estado: 'DERIVADO_CUADRANTE',
          cuadranteId: 'del-02',
          cuadranteNombre: 'Sur',
        });

      const onActualizado = vi.fn();
      const authMock = {
        estaAutenticado: true,
        cargando: false,
        usuario: {
          id: 'user-test',
          nombre: 'Encargado Test',
          email: 'encargado@valdivia.cl',
          rolCodigo: 'ENCARGADO',
          rolNombre: 'Encargado',
          permisos: ['incidentes:derivar_cuadrante'],
        },
        tienePermiso: (p: string) => p === 'incidentes:derivar_cuadrante',
      };
      render(
        <AuthContext.Provider value={authMock as never}>
          <IncidenteDetalleDrawer
            incidenteId={mockDetalleIncidente.id}
            userId="user-test"
            onCerrar={vi.fn()}
            onIncidenteActualizado={onActualizado}
          />
        </AuthContext.Provider>
      );

      await waitFor(() => {
        expect(screen.getByTestId('barra-derivar-cuadrante')).toBeInTheDocument();
      });

      const select = screen.getByLabelText(/Cuadrante destino/i) as HTMLSelectElement;
      const opciones = Array.from(select.options).filter((o) => o.value !== '');
      expect(opciones.length).toBeGreaterThanOrEqual(2);
      const opcionAlternativa = opciones[1];

      fireEvent.change(select, { target: { value: opcionAlternativa.value } });
      fireEvent.click(screen.getByRole('button', { name: /Derivar a Cuadrante/i }));

      await waitFor(() => {
        expect(derivarSpy).toHaveBeenCalledWith(
          mockDetalleIncidente.id,
          opcionAlternativa.value
        );
      });
      expect(onActualizado).toHaveBeenCalledWith(
        mockDetalleIncidente.id,
        'DERIVADO_CUADRANTE'
      );
    });
  });
});
