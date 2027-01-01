import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { MisionDetalleModal } from '../MisionDetalleModal';
import { resolverUrlEvidencia } from '../evidenciaUrl';
import * as misionesService from '@/services/misionesService';
import * as socketClient from '@/lib/socket/client';
import { clearMisionesRealtimeStore } from '@/lib/socket/misionesStore';
import type { MisionDetalleCompleto, MisionHitoTimelineItem } from '@/types/misiones';

let socketListeners: Record<string, ((...args: unknown[]) => void)[]> = {};

const mockSocket = {
  connected: true,
  connect: vi.fn(),
  emit: vi.fn(),
  on: vi.fn((event: string, handler: (...args: unknown[]) => void) => {
    if (!socketListeners[event]) socketListeners[event] = [];
    socketListeners[event].push(handler);
  }),
  off: vi.fn((event: string, handler: (...args: unknown[]) => void) => {
    if (socketListeners[event]) {
      socketListeners[event] = socketListeners[event].filter((h) => h !== handler);
    }
  }),
};

vi.mock('@/lib/socket/client', () => ({
  getSocket: vi.fn(() => mockSocket),
}));

describe('Componente MisionDetalleModal (HU-17)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    const detalleSpy = misionesService.obtenerDetalleMision as unknown as {
      mockReset?: () => void;
    };
    if (typeof detalleSpy.mockReset === 'function') {
      detalleSpy.mockReset();
    }
    clearMisionesRealtimeStore();
    mockSocket.connected = true;
    vi.mocked(socketClient.getSocket).mockReturnValue(mockSocket as never);
    socketListeners = {};
    vi.spyOn(misionesService, 'obtenerHitosMision').mockResolvedValue({
      exito: true,
      data: [],
      mensaje: 'OK',
    });
  });

  const mockMision: MisionDetalleCompleto = {
    id: 'm1000000-0000-4000-8000-000000000001',
    codigo: 'MIS-2026-0001',
    titulo: 'Despeje de ramas en tendido eléctrico',
    descripcion: 'Poda de seguridad y retiro de escombros en sector Collico',
    tipoMision: 'ATENCION_CUADRILLA',
    estado: 'EN_CURSO',
    prioridad: 'ALTA',
    justificacionRechazo: null,
    fechaInicio: '2026-10-02T14:30:00.000Z',
    fechaCierre: null,
    creadoEn: '2026-10-02T14:00:00.000Z',
    actualizadoEn: '2026-10-02T15:00:00.000Z',
    creadoPor: {
      id: 'u001',
      nombre: 'Encargado Emergencias',
      email: 'encargado@valdivia.cl',
    },
    encargado: {
      id: 'u001',
      nombre: 'Encargado Emergencias',
      email: 'encargado@valdivia.cl',
    },
    incidente: {
      id: 'i001',
      codigo: 'INC-2026-0042',
      codigoSeguimiento: '82947102',
      tipoAfectacion: 'Caída de Árbol',
      descripcion: 'Árbol sobre cables eléctricos con riesgo inminente',
      direccion: 'Av. Balmaceda 450, Collico',
      latitud: -39.8142,
      longitud: -73.2459,
      estado: 'EN_ATENCION',
      prioridad: 'ALTA',
      requiereAsistenciaSocial: true,
      cuadranteNombre: 'Collico',
    },
    prevencion: null,
    cuadrilla: {
      id: 'c001',
      nombre: 'Cuadrilla Alfa 1',
      estado: 'EN_MISION',
      cuadranteNombre: 'Collico',
      delegado: {
        id: 'u002',
        nombre: 'Carlos Delegado',
        email: 'carlos@valdivia.cl',
      },
      recursos: [
        {
          id: 'r001',
          nombre: 'Camioneta Toyota Hilux 4x4',
          tipo: 'VEHICULO',
          cantidadAsignada: 1,
        },
        {
          id: 'r002',
          nombre: 'Motosierra Stihl MS 382',
          tipo: 'HERRAMIENTA',
          cantidadAsignada: 2,
        },
      ],
    },
    patrulla: null,
    bitacoraTiempos: [
      {
        hito: 'Misión Creada',
        fecha: '2026-10-02',
        hora: '14:00:00',
        timestamp: '2026-10-02T14:00:00.000Z',
        descripcion: 'Planificación y despacho de la cuadrilla Alfa 1',
      },
    ],
    reportesTerreno: [
      {
        id: 'rep001',
        misionId: 'm1000000-0000-4000-8000-000000000001',
        evaluador: {
          id: 'u002',
          nombre: 'Carlos Delegado',
          email: 'carlos@valdivia.cl',
          rut: '12.345.678-9',
        },
        resumenTecnico: 'Árbol desgajó rama principal sobre cableado.',
        accionesRealizadas: 'Corte con motosierra y despeje de calzada.',
        requiereApoyoAdicional: false,
        danosEstimados: 'Cable alumbrado afectado',
        observaciones: 'Saesa en camino.',
        personasAfectadas: 0,
        estadoTerreno: 'TRABAJANDO',
        adjuntos: [
          {
            id: 'adj001',
            nombreArchivo: 'evidencia_1.jpg',
            url: '/uploads/evidencia_1.jpg',
            tipoMime: 'image/jpeg',
            tamanoBytes: 204800,
            creadoEn: '2026-10-02T14:45:00.000Z',
          },
        ],
        creadoEn: '2026-10-02T14:45:00.000Z',
        actualizadoEn: '2026-10-02T14:45:00.000Z',
      },
    ],
  };

  const crearHitoTimeline = (
    misionId: string,
    hito: string,
    etiqueta: string,
    descripcion: string,
    overrides: Partial<MisionHitoTimelineItem> = {}
  ): MisionHitoTimelineItem => ({
    id: `hito-${hito.toLowerCase()}`,
    misionId,
    hito,
    etiqueta,
    descripcion,
    registradoPorId: null,
    registradoPor: null,
    latitud: null,
    longitud: null,
    tieneCoordenadas: false,
    metadatos: null,
    creadoEn: '2026-11-22T14:00:00.000Z',
    fechaLocal: '22-11-2026',
    horaLocal: '14:00:00',
    fechaHoraChile: '22-11-2026 14:00:00',
    zonaHoraria: 'America/Santiago',
    ...overrides,
  });

  it('no debe renderizar nada si misionId es null', () => {
    const { container } = render(
      <MisionDetalleModal misionId={null} onCerrar={vi.fn()} />
    );
    expect(container.firstChild).toBeNull();
  });

  it('debe mostrar skeleton loader mientras se resuelve la consulta de la misión', () => {
    vi.spyOn(misionesService, 'obtenerDetalleMision').mockImplementation(
      () => new Promise(() => {}) // Promesa pendiente sin resolver
    );

    render(
      <MisionDetalleModal
        misionId="m1000000-0000-4000-8000-000000000001"
        onCerrar={vi.fn()}
      />
    );

    expect(screen.getByTestId('mision-skeleton-loader')).toBeDefined();
    expect(
      screen.getByText('Cargando información detallada de la misión...')
    ).toBeDefined();
  });

  it('debe renderizar la información completa de la misión y sus secciones estructuradas', async () => {
    vi.spyOn(misionesService, 'obtenerDetalleMision').mockResolvedValueOnce({
      exito: true,
      datos: mockMision,
      mensaje: 'Detalle obtenido exitosamente.',
    });
    vi.spyOn(misionesService, 'obtenerHitosMision').mockResolvedValueOnce({
      exito: true,
      data: [
        {
          id: 'hito-det-1',
          misionId: mockMision.id,
          hito: 'MISION_PLANIFICADA',
          etiqueta: 'Misión Planificada',
          descripcion: 'Planificación y despacho de la cuadrilla Alfa 1',
          registradoPorId: 'u001',
          registradoPor: {
            id: 'u001',
            nombre: 'Encargado Emergencias',
            email: 'encargado@valdivia.cl',
            rolNombre: 'Encargado',
          },
          latitud: null,
          longitud: null,
          tieneCoordenadas: false,
          metadatos: null,
          creadoEn: '2026-10-02T14:00:00.000Z',
          fechaLocal: '02-10-2026',
          horaLocal: '11:00:00',
          fechaHoraChile: '02-10-2026 11:00:00',
          zonaHoraria: 'America/Santiago',
        },
      ],
      mensaje: 'OK',
    });

    render(
      <MisionDetalleModal
        misionId="m1000000-0000-4000-8000-000000000001"
        onCerrar={vi.fn()}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('MIS-2026-0001')).toBeDefined();
      expect(
        screen.getByText('Despeje de ramas en tendido eléctrico')
      ).toBeDefined();
    });

    // Validar contexto del incidente y badge FIBE
    expect(screen.getByText(/INC-2026-0042/)).toBeDefined();
    expect(screen.getByText('Caída de Árbol')).toBeDefined();
    expect(screen.getByText('Av. Balmaceda 450, Collico')).toBeDefined();
    expect(screen.getByText(/Requiere Asistencia Social \(FIBE\)/i)).toBeDefined();

    // Validar equipo asignado y recursos
    expect(screen.getByText('Cuadrilla Alfa 1')).toBeDefined();
    expect(screen.getAllByText('Carlos Delegado').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Camioneta Toyota Hilux 4x4')).toBeDefined();
    expect(screen.getByText('Motosierra Stihl MS 382')).toBeDefined();

    // Validar línea de tiempo cronológica (HU-23)
    await waitFor(() => {
      expect(screen.getByText('Misión Planificada')).toBeDefined();
      expect(
        screen.getByText('Planificación y despacho de la cuadrilla Alfa 1')
      ).toBeDefined();
    });

    // Validar reporte de terreno
    expect(
      screen.getByText('Árbol desgajó rama principal sobre cableado.')
    ).toBeDefined();
    expect(
      screen.getByText('Corte con motosierra y despeje de calzada.')
    ).toBeDefined();

    // Validar evidencia adjunta
    expect(screen.getByText('evidencia_1.jpg')).toBeDefined();
  });

  it('debe mostrar banner de alerta cuando la misión está rechazada', async () => {
    const misionRechazada: MisionDetalleCompleto = {
      ...mockMision,
      estado: 'RECHAZADA',
      justificacionRechazo: 'Vía cortada por derrumbe de ladera, sin acceso para el camión.',
    };

    vi.spyOn(misionesService, 'obtenerDetalleMision').mockResolvedValueOnce({
      exito: true,
      datos: misionRechazada,
      mensaje: 'Detalle obtenido.',
    });

    render(
      <MisionDetalleModal
        misionId="m1000000-0000-4000-8000-000000000001"
        onCerrar={vi.fn()}
      />
    );

    await waitFor(() => {
      expect(
        screen.getByText('Misión Rechazada por la Unidad en Terreno')
      ).toBeDefined();
      expect(
        screen.getByText(/Vía cortada por derrumbe de ladera/i)
      ).toBeDefined();
    });
  });

  it('debe mostrar mensaje amigable de "Sin reportes aún" cuando no hay reportes de terreno', async () => {
    const misionSinReportes: MisionDetalleCompleto = {
      ...mockMision,
      reportesTerreno: [],
    };

    vi.spyOn(misionesService, 'obtenerDetalleMision').mockResolvedValueOnce({
      exito: true,
      datos: misionSinReportes,
      mensaje: 'Detalle obtenido.',
    });

    render(
      <MisionDetalleModal
        misionId="m1000000-0000-4000-8000-000000000001"
        onCerrar={vi.fn()}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('Sin reportes aún')).toBeDefined();
      expect(
        screen.getByText(/La unidad aún no ha emitido informes técnicos en terreno/i)
      ).toBeDefined();
    });
  });

  it('debe mostrar mensaje amigable de "Sin evidencias fotográficas adjuntas" cuando un reporte no tiene fotos', async () => {
    const misionSinAdjuntos: MisionDetalleCompleto = {
      ...mockMision,
      reportesTerreno: [
        {
          ...mockMision.reportesTerreno[0],
          adjuntos: [],
        },
      ],
    };

    vi.spyOn(misionesService, 'obtenerDetalleMision').mockResolvedValueOnce({
      exito: true,
      datos: misionSinAdjuntos,
      mensaje: 'Detalle obtenido.',
    });

    render(
      <MisionDetalleModal
        misionId="m1000000-0000-4000-8000-000000000001"
        onCerrar={vi.fn()}
      />
    );

    await waitFor(() => {
      expect(
        screen.getByText('Sin evidencias multimedia adjuntas')
      ).toBeDefined();
    });
  });

  it('debe mostrar pantalla de acceso restringido en caso de error 403 Forbidden', async () => {
    vi.spyOn(misionesService, 'obtenerDetalleMision').mockResolvedValueOnce({
      exito: false,
      codigoError: 403,
      mensaje:
        'No tienes permisos de Encargado o Administrador para visualizar el detalle de esta misión.',
    });

    render(
      <MisionDetalleModal
        misionId="m1000000-0000-4000-8000-000000000001"
        onCerrar={vi.fn()}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('Acceso Restringido')).toBeDefined();
      expect(
        screen.getByText(
          /No tienes permisos de Encargado o Administrador para visualizar el detalle de esta misión/i
        )
      ).toBeDefined();
    });
  });

  it('debe mostrar aviso de no encontrada en caso de error 404 Not Found', async () => {
    vi.spyOn(misionesService, 'obtenerDetalleMision').mockResolvedValueOnce({
      exito: false,
      codigoError: 404,
      mensaje: 'La misión solicitada no existe o fue eliminada.',
    });

    render(
      <MisionDetalleModal
        misionId="m1000000-0000-4000-8000-999999999999"
        onCerrar={vi.fn()}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('Misión No Encontrada')).toBeDefined();
      expect(
        screen.getByText('La misión solicitada no existe o fue eliminada.')
      ).toBeDefined();
    });
  });

  it('debe llamar a onCerrar al hacer clic en el botón de cerrar de la cabecera o pie', async () => {
    const handleCerrar = vi.fn();

    vi.spyOn(misionesService, 'obtenerDetalleMision').mockResolvedValueOnce({
      exito: true,
      datos: mockMision,
      mensaje: 'Detalle obtenido.',
    });

    render(
      <MisionDetalleModal
        misionId="m1000000-0000-4000-8000-000000000001"
        onCerrar={handleCerrar}
      />
    );

    await waitFor(() => {
      expect(screen.getByLabelText('Cerrar detalle de misión')).toBeDefined();
    });

    fireEvent.click(screen.getByLabelText('Cerrar detalle de misión'));
    expect(handleCerrar).toHaveBeenCalledTimes(1);
  });

  it('debe cerrar el modal al presionar la tecla Escape', async () => {
    const handleCerrar = vi.fn();

    vi.spyOn(misionesService, 'obtenerDetalleMision').mockResolvedValueOnce({
      exito: true,
      datos: mockMision,
      mensaje: 'Detalle obtenido.',
    });

    render(
      <MisionDetalleModal
        misionId="m1000000-0000-4000-8000-000000000001"
        onCerrar={handleCerrar}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('MIS-2026-0001')).toBeDefined();
    });

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(handleCerrar).toHaveBeenCalledTimes(1);
  });

  it('debe abrir y cerrar el visor de evidencias (lightbox) al hacer clic en una miniatura', async () => {
    vi.spyOn(misionesService, 'obtenerDetalleMision').mockResolvedValueOnce({
      exito: true,
      datos: mockMision,
      mensaje: 'Detalle obtenido.',
    });

    render(
      <MisionDetalleModal
        misionId="m1000000-0000-4000-8000-000000000001"
        onCerrar={vi.fn()}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('evidencia_1.jpg')).toBeDefined();
    });

    // Abrir lightbox haciendo clic en la tarjeta de miniatura
    const miniatura = screen.getByTitle(/Ver archivo evidencia_1.jpg/i);
    fireEvent.click(miniatura);

    // Debe mostrarse el lightbox con el aria-label correspondiente
    expect(
      screen.getByLabelText('Visor de evidencia: evidencia_1.jpg')
    ).toBeDefined();

    // Cerrar lightbox con el botón de cerrar visor
    const btnCerrarLightbox = screen.getByLabelText('Cerrar visor de evidencia');
    fireEvent.click(btnCerrarLightbox);

    expect(
      screen.queryByLabelText('Visor de evidencia: evidencia_1.jpg')
    ).toBeNull();
  });

  it('debe renderizar el informe técnico de reclasificación de tipología en terreno y evitar enums crudos', async () => {
    const mockMisionConReclasificacion: MisionDetalleCompleto = {
      ...mockMision,
      id: 'm1000000-0000-4000-8000-000000000770',
      codigo: 'MIS-2026-7700',
      titulo: 'Verificación: Corte de agua potable - INC-592395-562',
      tipoMision: 'VERIFICACION',
      estado: 'EN_CURSO',
      prioridad: 'MEDIA',
      patrulla: {
        id: 'pat-1',
        nombre: 'papappap',
        estado: 'EN_VERIFICACION',
        cuadranteNombre: 'Calle Calle',
        lider: {
          id: 'u-lider',
          nombre: 'Cristóbal Felipe Veas Huequemán',
          email: 'patrulla@valdivia.cl',
        },
      },
      cuadrilla: null,
      incidente: {
        id: 'inc-770',
        codigo: 'INC-592395-562',
        codigoSeguimiento: '17780027',
        tipoAfectacion: 'Corte de agua potable',
        descripcion: 'Matriz rota',
        direccion: 'Arauco 642, Villa Coltauco',
        latitud: -39.82,
        longitud: -73.24,
        estado: 'VERIFICANDO',
        prioridad: 'MEDIA',
        requiereAsistenciaSocial: false,
        cuadranteNombre: 'Calle Calle',
      },
      bitacoraTiempos: [
        {
          hito: 'CREACION',
          fecha: '2026-11-10',
          hora: '01:03:24',
          timestamp: '2026-11-10T01:03:24.000Z',
          descripcion: 'Misión planificada y registrada en el sistema',
        },
        {
          hito: 'TIPOLOGIA_RECLASIFICADA',
          fecha: '2026-11-10',
          hora: '05:15:00',
          timestamp: '2026-11-10T05:15:00.000Z',
          descripcion:
            'Tipología reclasificada en terreno a: Corte de agua potable. Justificación: Se constata rotura de matriz con suspensión de suministro.',
        },
      ],
      reportesTerreno: [],
    };

    vi.spyOn(misionesService, 'obtenerDetalleMision').mockResolvedValueOnce({
      exito: true,
      datos: mockMisionConReclasificacion,
      mensaje: 'OK',
    });
    vi.spyOn(misionesService, 'obtenerHitosMision').mockResolvedValueOnce({
      exito: true,
      data: [
        {
          id: 'hito-reclas-770',
          misionId: 'm1000000-0000-4000-8000-000000000770',
          hito: 'TIPOLOGIA_RECLASIFICADA',
          etiqueta: 'Tipología reclasificada en terreno',
          descripcion:
            'Tipología reclasificada en terreno a: Corte de agua potable. Justificación: Se constata rotura de matriz con suspensión de suministro.',
          registradoPorId: 'u-lider',
          registradoPor: {
            id: 'u-lider',
            nombre: 'Cristóbal Felipe Veas Huequemán',
            email: 'patrulla@valdivia.cl',
            rolNombre: 'Patrulla',
          },
          latitud: -39.82,
          longitud: -73.24,
          tieneCoordenadas: true,
          metadatos: null,
          creadoEn: '2026-11-10T05:15:00.000Z',
          fechaLocal: '10-11-2026',
          horaLocal: '02:15:00',
          fechaHoraChile: '10-11-2026 02:15:00',
          zonaHoraria: 'America/Santiago',
        },
      ],
      mensaje: 'OK',
    });

    render(
      <MisionDetalleModal
        misionId="m1000000-0000-4000-8000-000000000770"
        onCerrar={vi.fn()}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('MIS-2026-7700')).toBeDefined();
    });

    // Validar tipo formateado amigable (no enum VERIFICACION)
    expect(screen.getByText('Verificación en terreno')).toBeDefined();

    // Validar estados formateados en español
    expect(screen.getAllByText('En verificación').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Media').length).toBeGreaterThanOrEqual(1);

    // Validar hito de reclasificación en línea de tiempo (HU-23)
    await waitFor(() => {
      expect(screen.getByText('Tipología reclasificada en terreno')).toBeDefined();
    });

    // Validar tarjeta destacada de informe técnico en terreno
    const cardInforme = screen.getByTestId('reporte-verificacion-reclasificacion');
    expect(cardInforme).toBeDefined();
    expect(cardInforme.textContent).toContain('Corte de agua potable');
    expect(cardInforme.textContent).toContain('rotura de matriz');
    expect(cardInforme.textContent).toContain('Cristóbal Felipe Veas');

    // Validar interacción de colapsar / desplegar informe de evaluación
    const triggerToggle = screen.getByLabelText(/Colapsar informe de evaluación en terreno/i);
    expect(triggerToggle.getAttribute('aria-expanded')).toBe('true');

    // Al hacer clic, se colapsa
    fireEvent.click(triggerToggle);
    expect(triggerToggle.getAttribute('aria-expanded')).toBe('false');
    expect(screen.queryByText('Se constata rotura de matriz con suspensión de suministro.')).toBeNull();

    // Al volver a hacer clic, se despliega nuevamente
    fireEvent.click(triggerToggle);
    expect(triggerToggle.getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByText('Se constata rotura de matriz con suspensión de suministro.')).toBeDefined();
  });

  it('debe renderizar los reportes de evaluación en terreno con versión (Inicial y Rectificación), comparativa de prioridad sugerida vs confirmada, justificación y desglose demográfico (HU-38)', async () => {
    const mockMisionConEvaluaciones: MisionDetalleCompleto = {
      ...mockMision,
      id: 'm-eval-38',
      codigo: 'MIS-2026-0038',
      tipoMision: 'VERIFICACION',
      prioridad: 'CRITICA',
      reportesTerreno: [
        {
          id: 'rep-38-1',
          misionId: 'm-eval-38',
          versionReporte: 1,
          esRectificacion: false,
          etiquetaReporte: 'Reporte de Evaluación #1 (Inicial)',
          prioridadSugerida: 'MEDIA',
          prioridadAsignada: 'ALTA',
          justificacionPrioridad: 'Crecida rápida del estero cercano a vivienda.',
          detallesEvaluacion: {
            nucleoFamiliarTotal: 3,
            cantidadNinos: 1,
            nivelCompromisoVivienda: 'LEVE',
          },
          evaluador: {
            id: 'u002',
            nombre: 'Patrullero Terreno',
            email: 'patrulla@valdivia.cl',
            rut: '15.222.333-4',
          },
          resumenTecnico: 'Primer reporte de evaluación en terreno.',
          accionesRealizadas: 'Inspección perimetral.',
          requiereApoyoAdicional: false,
          danosEstimados: 'Humedad en patio.',
          observaciones: 'Se mantiene monitoreo.',
          personasAfectadas: 3,
          estadoTerreno: 'EN_PROGRESO',
          adjuntos: [],
          creadoEn: '2026-11-11T10:00:00.000Z',
          actualizadoEn: '2026-11-11T10:00:00.000Z',
        },
        {
          id: 'rep-38-2',
          misionId: 'm-eval-38',
          versionReporte: 2,
          esRectificacion: true,
          etiquetaReporte: 'Reporte de Evaluación #2 (Rectificación)',
          prioridadSugerida: 'ALTA',
          prioridadAsignada: 'CRITICA',
          justificacionPrioridad: 'El agua ingresó a la vivienda donde reside persona con discapacidad y niños.',
          detallesEvaluacion: {
            nucleoFamiliarTotal: 5,
            familiasAfectadas: 1,
            cantidadNinos: 2,
            cantidadAdultosMayores: 1,
            personasDiscapacitadas: 1,
            mascotasAfectadas: 3,
            viviendasAfectadas: 1,
            nivelCompromisoVivienda: 'GRAVE_INHABITABLE',
            requiereEvacuacion: true,
            requiereAsistenciaSocial: true,
            riesgosActivos: {
              riesgoElectrico: true,
              riesgoEstructural: true,
            },
            detallesAdicionales: 'Adulto mayor requiere traslado asistido inmediato.',
          },
          evaluador: {
            id: 'u002',
            nombre: 'Patrullero Terreno',
            email: 'patrulla@valdivia.cl',
            rut: '15.222.333-4',
          },
          resumenTecnico: 'Rectificación por agravamiento de inundación.',
          accionesRealizadas: 'Corte de suministro eléctrico.',
          requiereApoyoAdicional: true,
          danosEstimados: 'Vivienda anegada en primer nivel.',
          observaciones: 'Adulto mayor requiere traslado asistido inmediato.',
          personasAfectadas: 5,
          estadoTerreno: 'TRABAJANDO',
          adjuntos: [],
          creadoEn: '2026-11-11T10:25:00.000Z',
          actualizadoEn: '2026-11-11T10:25:00.000Z',
        },
      ],
    };

    vi.spyOn(misionesService, 'obtenerDetalleMision').mockResolvedValueOnce({
      exito: true,
      datos: mockMisionConEvaluaciones,
      mensaje: 'OK',
    });

    render(
      <MisionDetalleModal
        misionId="m-eval-38"
        enfocarReportes={true}
        reporteDestacadoId="rep-38-2"
        onCerrar={vi.fn()}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('MIS-2026-0038')).toBeDefined();
    });

    // Verificar etiquetas de versión e indicador de múltiples versiones
    expect(screen.getByText('2 versiones registradas')).toBeDefined();
    expect(screen.getByText('Reporte de Evaluación #2 (Rectificación)')).toBeDefined();
    expect(screen.getByText('Reporte de Evaluación #1 (Inicial)')).toBeDefined();
    expect(screen.getByText('Vigente')).toBeDefined();
    expect(screen.getByText('Histórico')).toBeDefined();

    // Verificar comparativa de prioridad y justificación en el reporte #2
    const bloquePrioridad2 = screen.getByTestId('comparativa-prioridad-rep-38-2');
    expect(bloquePrioridad2.textContent).toContain('Alta');
    expect(bloquePrioridad2.textContent).toContain('Crítica (Ajustada manualmente)');
    expect(bloquePrioridad2.textContent).toContain(
      'El agua ingresó a la vivienda donde reside persona con discapacidad y niños.'
    );

    // Verificar desglose demográfico del formulario en terreno
    const desglose2 = screen.getByTestId('desglose-evaluacion-terreno-rep-38-2');
    expect(desglose2.textContent).toContain('5 (1 familia)');
    expect(desglose2.textContent).toContain('Grave / Inhabitable (1 vivienda)');
    expect(desglose2.textContent).toContain('Requiere Evacuación');
    expect(desglose2.textContent).not.toContain('Requiere Ficha FIBE');
    expect(desglose2.textContent).toContain('Riesgo Eléctrico');
    expect(desglose2.textContent).toContain('Riesgo Estructural');

    // Verificar que al abrir enfocado en rep-38-2, el reporte #1 (rep-38-1) está colapsado por defecto
    expect(screen.queryByTestId('comparativa-prioridad-rep-38-1')).toBeNull();
    const toggleRep1 = screen.getByTestId('toggle-reporte-rep-38-1');
    expect(toggleRep1.getAttribute('aria-expanded')).toBe('false');

    // Al hacer clic en el encabezado del reporte #1, se despliega su contenido
    fireEvent.click(toggleRep1);
    expect(toggleRep1.getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByTestId('comparativa-prioridad-rep-38-1')).toBeDefined();
  });

  it('debe renderizar el desglose estructurado de múltiples familias con referencias, severidad y FIBE', async () => {
    const misionConMultiplesFamilias: MisionDetalleCompleto = {
      ...mockMision,
      tipoMision: 'VERIFICACION',
      reportesTerreno: [
        {
          id: 'rep-familias-multiples',
          misionId: 'mis-mock-01',
          versionReporte: 1,
          esRectificacion: false,
          prioridadSugerida: 'ALTA',
          prioridadAsignada: 'CRITICA',
          justificacionPrioridad: 'Dos viviendas anegadas con familias en riesgo.',
          evaluador: {
            id: 'eval-01',
            nombre: 'Patrullero Soto',
            email: 'soto@valdivia.cl',
            rut: '12.345.678-9',
          },
          resumenTecnico: 'Constatación de dos viviendas en lote común.',
          accionesRealizadas: 'Demarcación y evaluación preliminar FIBE.',
          requiereApoyoAdicional: true,
          danosEstimados: 'Moderados',
          observaciones: 'Coordinar con asistente social.',
          personasAfectadas: 7,
          estadoTerreno: 'EN_PROCESO',
          adjuntos: [],
          creadoEn: '2026-11-12T10:00:00Z',
          actualizadoEn: '2026-11-12T10:00:00Z',
          detallesEvaluacion: {
            familias: [
              {
                id: 'fam-1',
                referencia: 'Familia Muñoz - Casa Principal',
                nucleoFamiliarTotal: 4,
                cantidadNinos: 2,
                cantidadAdultosMayores: 1,
                personasDiscapacitadas: 0,
                mascotasAfectadas: 1,
                nivelCompromisoVivienda: 'GRAVE_INHABITABLE',
                requiereAsistenciaSocial: true,
              },
              {
                id: 'fam-2',
                referencia: 'Familia Díaz - Cabaña Interior',
                nucleoFamiliarTotal: 3,
                cantidadNinos: 0,
                cantidadAdultosMayores: 0,
                personasDiscapacitadas: 1,
                mascotasAfectadas: 2,
                nivelCompromisoVivienda: 'MODERADO_PARCIAL',
                requiereAsistenciaSocial: false,
              },
            ],
            nucleoFamiliarTotal: 7,
            familiasAfectadas: 2,
            viviendasAfectadas: 2,
            nivelCompromisoVivienda: 'GRAVE_INHABITABLE',
            requiereAsistenciaSocial: true,
            riesgosActivos: {
              riesgoElectrico: true,
            },
          },
        },
      ],
    };

    vi.spyOn(misionesService, 'obtenerDetalleMision').mockResolvedValueOnce({
      exito: true,
      datos: misionConMultiplesFamilias,
      mensaje: 'OK',
    });

    render(
      <MisionDetalleModal
        misionId="mis-mock-01"
        onCerrar={vi.fn()}
      />
    );

    // Esperar a que el modal cargue y verificar chip de cantidad de hogares en la cabecera del reporte
    await waitFor(() => {
      expect(screen.getByText('2 hogares')).toBeDefined();
    });

    // Verificar presencia del contenedor de listado de familias
    const contenedorFamilias = screen.getByTestId('familias-listado-rep-familias-multiples');
    expect(contenedorFamilias).toBeDefined();

    // Verificar ítems de familias individuales con sus referencias
    const itemFam1 = screen.getByTestId('familia-item-rep-familias-multiples-0');
    expect(itemFam1.textContent).toContain('Familia Muñoz - Casa Principal');
    expect(itemFam1.textContent).toContain('Integrantes: 4 pers.');
    expect(itemFam1.textContent).toContain('Niños/Adolescentes: 2');
    expect(itemFam1.textContent).toContain('Adultos mayores: 1');
    expect(itemFam1.textContent).toContain('Grave / Inhabitable');
    expect(itemFam1.textContent).not.toContain('Requiere FIBE');

    const itemFam2 = screen.getByTestId('familia-item-rep-familias-multiples-1');
    expect(itemFam2.textContent).toContain('Familia Díaz - Cabaña Interior');
    expect(itemFam2.textContent).toContain('Integrantes: 3 pers.');
    expect(itemFam2.textContent).toContain('Discapacidad: 1');
    expect(itemFam2.textContent).toContain('Mascotas: 2');
    expect(itemFam2.textContent).toContain('Daño moderado (Parcial)');

    // Verificar consolidado general
    const desgloseGeneral = screen.getByTestId('desglose-evaluacion-terreno-rep-familias-multiples');
    expect(desgloseGeneral.textContent).toContain('Consolidado General de Afectación');
    expect(desgloseGeneral.textContent).toContain('7 (2 familias)');
  });

  it('indica explícitamente cuando la tipología no fue modificada en Diagnóstico Técnico y Bitácora Cronológica', async () => {
    const mockMisionRatificada: MisionDetalleCompleto = {
      ...mockMision,
      id: 'm-rat-1',
      codigo: 'MIS-2026-0999',
      tipoMision: 'VERIFICACION',
      incidente: {
        id: 'inc-999',
        codigo: 'INC-948888-846',
        tipoAfectacion: 'Deslizamiento',
        estado: 'VERIFICANDO',
        prioridad: 'MEDIA',
        direccion: 'Sector Norte',
      },
      bitacoraTiempos: [
        {
          id: 'hito-rat-1',
          hito: 'TIPOLOGIA_RECLASIFICADA',
          descripcion:
            'Tipología reclasificada en terreno a: Deslizamiento. Justificación: Tipología constatada y ratificada en terreno sin variaciones.',
          fecha: '2026-11-13',
          hora: '15:21:38',
          timestamp: '2026-11-13T15:21:38Z',
          metadatos: {
            tipoAnterior: 'Deslizamiento',
            tipoNuevo: 'Deslizamiento',
          },
        },
      ],
    };

    vi.spyOn(misionesService, 'obtenerDetalleMision').mockResolvedValueOnce({
      exito: true,
      datos: mockMisionRatificada,
      mensaje: 'OK',
    });
    vi.spyOn(misionesService, 'obtenerHitosMision').mockResolvedValueOnce({
      exito: true,
      data: [
        {
          id: 'hito-rat-1',
          misionId: 'm-rat-1',
          hito: 'TIPOLOGIA_CONFIRMADA',
          etiqueta: 'Tipología confirmada sin cambios',
          descripcion: 'Tipología confirmada en terreno sin modificaciones: Deslizamiento.',
          registradoPorId: null,
          registradoPor: null,
          latitud: null,
          longitud: null,
          tieneCoordenadas: false,
          metadatos: { tipoAnterior: 'Deslizamiento', tipoNuevo: 'Deslizamiento' },
          creadoEn: '2026-11-13T15:21:38.000Z',
          fechaLocal: '13-11-2026',
          horaLocal: '12:21:38',
          fechaHoraChile: '13-11-2026 12:21:38',
          zonaHoraria: 'America/Santiago',
        },
      ],
      mensaje: 'OK',
    });

    render(
      <MisionDetalleModal misionId="m-rat-1" onCerrar={vi.fn()} />
    );

    await waitFor(() => {
      expect(screen.getByText('MIS-2026-0999')).toBeDefined();
    });

    // Imagen 3: Diagnóstico Técnico y Tipología Constatada sin flecha X → X
    const cardInforme = screen.getByTestId('reporte-verificacion-reclasificacion');
    expect(cardInforme.textContent).toContain('Deslizamiento (confirmada sin modificaciones por la patrulla)');
    expect(cardInforme.textContent).not.toContain('Deslizamiento → Deslizamiento');

    // Línea de tiempo HU-23 debe reflejar confirmación sin cambios
    await waitFor(() => {
      expect(screen.getByText('Tipología confirmada sin cambios')).toBeDefined();
      expect(
        screen.getByText(
          /Tipología confirmada en terreno sin modificaciones: Deslizamiento\./i
        )
      ).toBeDefined();
    });
  });

  it('distingue reporte VERIFICACION_CIERRE con dictamen REQUIERE_CUADRILLA, comparativa de personas afectadas, FIBE y sección HU-43 (H39)', async () => {
    const misionCierreCuadrilla: MisionDetalleCompleto = {
      ...mockMision,
      id: 'm-cierre-39',
      codigo: 'MIS-2026-0039',
      tipoMision: 'VERIFICACION',
      estado: 'COMPLETADA',
      reportesTerreno: [
        {
          id: 'rep-prio-base',
          misionId: 'm-cierre-39',
          tipoReporte: 'EVALUACION_PRIORIDAD',
          versionReporte: 1,
          esRectificacion: false,
          etiquetaReporte: 'Reporte de Evaluación #1 (Inicial)',
          prioridadSugerida: 'MEDIA',
          prioridadAsignada: 'ALTA',
          justificacionPrioridad: 'Riesgo de anegamiento.',
          detallesEvaluacion: {
            nucleoFamiliarTotal: 4,
            familiasAfectadas: 1,
            requiereAsistenciaSocial: true,
          },
          evaluador: {
            id: 'u002',
            nombre: 'Patrullero Terreno',
            email: 'patrulla@valdivia.cl',
            rut: '15.222.333-4',
          },
          resumenTecnico: 'Evaluación inicial.',
          accionesRealizadas: null,
          requiereApoyoAdicional: false,
          danosEstimados: null,
          observaciones: null,
          personasAfectadas: 4,
          estadoTerreno: 'EN_PROGRESO',
          adjuntos: [],
          creadoEn: '2026-11-15T10:00:00Z',
          actualizadoEn: '2026-11-15T10:00:00Z',
        },
        {
          id: 'rep-cierre-cuad',
          misionId: 'm-cierre-39',
          tipoReporte: 'VERIFICACION_CIERRE',
          dictamen: 'REQUIERE_CUADRILLA',
          requiereAsistenciaSocial: true,
          etiquetaReporte: 'Informe de Verificación y Cierre #1',
          evaluador: {
            id: 'u002',
            nombre: 'Patrullero Terreno',
            email: 'patrulla@valdivia.cl',
            rut: '15.222.333-4',
          },
          resumenTecnico: 'Se constata árbol caído sobre cerco perimetral y acceso bloqueado.',
          accionesRealizadas: null,
          requiereApoyoAdicional: false,
          danosEstimados: 'Cerco dañado en 6 metros',
          observaciones: 'Se requiere motosierrista y retiro de ramas.',
          personasAfectadas: 6,
          estadoTerreno: 'INUNDADO_ACCESIBLE',
          adjuntos: [],
          creadoEn: '2026-11-15T10:30:00Z',
          actualizadoEn: '2026-11-15T10:30:00Z',
        },
      ],
    };

    vi.spyOn(misionesService, 'obtenerDetalleMision').mockResolvedValueOnce({
      exito: true,
      datos: misionCierreCuadrilla,
      mensaje: 'OK',
    });

    render(<MisionDetalleModal misionId="m-cierre-39" onCerrar={vi.fn()} />);

    await waitFor(() => {
      expect(screen.getByTestId('reporte-verificacion-cierre-rep-cierre-cuad')).toBeDefined();
    });

    const cardCierre = screen.getByTestId('reporte-verificacion-cierre-rep-cierre-cuad');
    expect(cardCierre.textContent).toContain('Informe de Verificación y Cierre #1');
    expect(screen.getByTestId('badge-dictamen-rep-cierre-cuad').textContent).toContain(
      'Dictamen: Requiere Cuadrilla'
    );
    expect(screen.getByTestId('badge-personas-modificadas').textContent).toContain(
      'Modificado respecto a prioridad (Antes: 4)'
    );
    expect(screen.getByTestId('chip-fibe-verificacion-cierre').textContent).toContain(
      'Requiere Ficha FIBE'
    );
    expect(screen.getByTestId('seccion-evidencias-h43').textContent).toContain(
      'Sin evidencias multimedia adjuntas'
    );
  });

  it('distingue reporte VERIFICACION_CIERRE con dictamen NO_ABORDABLE mostrando motivoNoAbordable y personas rescatadas sin cambios (H39)', async () => {
    const misionCierreNoAbordable: MisionDetalleCompleto = {
      ...mockMision,
      id: 'm-cierre-noab',
      codigo: 'MIS-2026-0086',
      tipoMision: 'VERIFICACION',
      estado: 'COMPLETADA',
      reportesTerreno: [
        {
          id: 'rep-prio-2',
          misionId: 'm-cierre-noab',
          tipoReporte: 'EVALUACION_PRIORIDAD',
          versionReporte: 1,
          esRectificacion: false,
          evaluador: {
            id: 'u002',
            nombre: 'Patrullero Terreno',
            email: 'patrulla@valdivia.cl',
          },
          resumenTecnico: 'Evaluación inicial.',
          accionesRealizadas: null,
          requiereApoyoAdicional: false,
          danosEstimados: null,
          observaciones: null,
          personasAfectadas: 2,
          estadoTerreno: 'SIN_DANO',
          adjuntos: [],
          creadoEn: '2026-11-15T11:00:00Z',
          actualizadoEn: '2026-11-15T11:00:00Z',
        },
        {
          id: 'rep-cierre-noab',
          misionId: 'm-cierre-noab',
          tipoReporte: 'VERIFICACION_CIERRE',
          dictamen: 'NO_ABORDABLE',
          motivoNoAbordable: 'Faja fiscal externa de concesionaria Vial, fuera de competencia municipal.',
          requiereAsistenciaSocial: false,
          etiquetaReporte: 'Informe de Cierre — No Abordable',
          evaluador: {
            id: 'u002',
            nombre: 'Patrullero Terreno',
            email: 'patrulla@valdivia.cl',
          },
          resumenTecnico: 'Siniestro ubicado en faja fiscal de ruta concesionada.',
          accionesRealizadas: null,
          requiereApoyoAdicional: false,
          danosEstimados: 'Sin daños municipales',
          observaciones: 'Se informa al Encargado para cierre definitivo.',
          personasAfectadas: 2,
          estadoTerreno: 'FAJA_FISCAL_EXTERNA',
          adjuntos: [],
          creadoEn: '2026-11-15T11:20:00Z',
          actualizadoEn: '2026-11-15T11:20:00Z',
        },
      ],
    };

    vi.spyOn(misionesService, 'obtenerDetalleMision').mockResolvedValueOnce({
      exito: true,
      datos: misionCierreNoAbordable,
      mensaje: 'OK',
    });

    render(<MisionDetalleModal misionId="m-cierre-noab" onCerrar={vi.fn()} />);

    await waitFor(() => {
      expect(screen.getByTestId('reporte-verificacion-cierre-rep-cierre-noab')).toBeDefined();
    });

    const cardNoAb = screen.getByTestId('reporte-verificacion-cierre-rep-cierre-noab');
    expect(screen.getByTestId('badge-dictamen-rep-cierre-noab').textContent).toContain(
      'Dictamen: No Abordable'
    );
    expect(screen.getByTestId('motivo-no-abordable-rep-cierre-noab').textContent).toContain(
      'Faja fiscal externa de concesionaria Vial, fuera de competencia municipal.'
    );
    expect(cardNoAb.textContent).toContain('(Rescatado del reporte de prioridad sin cambios)');
    expect(screen.getByTestId('chip-fibe-verificacion-cierre').textContent).toContain(
      'No requiere Ficha FIBE'
    );
  });

  it('integra MisionTimeline en MisionDetalleModal con etiquetas legibles y propagación de onVerEnMapa (HU-23)', async () => {
    const onVerEnMapa = vi.fn();
    const mockMisionTimelineModal: MisionDetalleCompleto = {
      ...mockMision,
      id: 'm-timeline-modal',
      codigo: 'MIS-2026-0777',
    };

    vi.spyOn(misionesService, 'obtenerDetalleMision').mockResolvedValueOnce({
      exito: true,
      datos: mockMisionTimelineModal,
      mensaje: 'OK',
    });
    vi.spyOn(misionesService, 'obtenerHitosMision').mockResolvedValueOnce({
      exito: true,
      data: [
        {
          id: 'h-1',
          misionId: 'm-timeline-modal',
          hito: 'DESPACHADA',
          etiqueta: 'Despacho',
          descripcion: 'Misión de verificación asignada y despachada a la Patrulla Lenteja.',
          registradoPorId: 'u-1',
          registradoPor: {
            id: 'u-1',
            nombre: 'Encargado Turno',
            email: 'encargado@valdivia.cl',
            rolNombre: 'Encargado',
          },
          latitud: null,
          longitud: null,
          tieneCoordenadas: false,
          metadatos: null,
          creadoEn: '2026-11-16T21:30:15.000Z',
          fechaLocal: '16-11-2026',
          horaLocal: '18:30:15',
          fechaHoraChile: '16-11-2026 18:30:15',
          zonaHoraria: 'America/Santiago',
        },
        {
          id: 'h-2',
          misionId: 'm-timeline-modal',
          hito: 'LLEGADA_TERRENO',
          etiqueta: 'Llegada a Terreno',
          descripcion: 'Patrulla arribó al sector afectado.',
          registradoPorId: null,
          registradoPor: null,
          latitud: -39.8195,
          longitud: -73.2452,
          tieneCoordenadas: true,
          metadatos: null,
          creadoEn: '2026-11-16T21:45:00.000Z',
          fechaLocal: '16-11-2026',
          horaLocal: '18:45:00',
          fechaHoraChile: '16-11-2026 18:45:00',
          zonaHoraria: 'America/Santiago',
        },
      ],
      mensaje: 'OK',
    });

    render(
      <MisionDetalleModal
        misionId="m-timeline-modal"
        onVerEnMapa={onVerEnMapa}
        onCerrar={vi.fn()}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('Despacho')).toBeDefined();
      expect(screen.getByText('Llegada a Terreno')).toBeDefined();
    });

    expect(
      screen.getByText('Misión de verificación asignada y despachada a la Patrulla Lenteja.')
    ).toBeDefined();
    expect(screen.getByText('16-11-2026 18:45:00')).toBeDefined();

    fireEvent.click(screen.getByTestId('timeline-hito-mapa-btn-h-2'));
    expect(onVerEnMapa).toHaveBeenCalledWith(
      expect.objectContaining({
        hitoId: 'h-2',
        latitud: -39.8195,
        longitud: -73.2452,
      })
    );
  });

  it('HU-43: debe actualizar la galería inmediatamente al recibir evento WebSocket adjunto:creado', async () => {
    vi.spyOn(misionesService, 'obtenerDetalleMision').mockResolvedValueOnce({
      exito: true,
      datos: mockMision,
      mensaje: 'Detalle obtenido.',
    });

    render(
      <MisionDetalleModal
        misionId="m1000000-0000-4000-8000-000000000001"
        onCerrar={vi.fn()}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('evidencia_1.jpg')).toBeDefined();
    });

    const handler = socketListeners['adjunto:creado']?.[0];
    expect(handler).toBeDefined();

    act(() => {
      handler?.({
        id: 'adj-ws-001',
        nombreArchivo: 'acta_terreno.pdf',
        url: '/uploads/evidencia/acta_terreno.pdf',
        tipoMime: 'application/pdf',
        tamanoBytes: 512000,
        incidenteId: 'i001',
        reporteTerrenoId: 'rep001',
        creadoEn: '2026-10-02T15:10:00.000Z',
      });
    });

    await waitFor(() => {
      expect(screen.getByText('acta_terreno.pdf')).toBeDefined();
    });
    expect(screen.getByText('PDF')).toBeDefined();
  });

  it('HU-43: debe renderizar visor de video (<video>) y vista previa PDF (<iframe>) en el lightbox', async () => {
    const misionConMultimedia: MisionDetalleCompleto = {
      ...mockMision,
      reportesTerreno: [
        {
          ...mockMision.reportesTerreno[0],
          adjuntos: [
            {
              id: 'adj-vid-1',
              nombreArchivo: 'inspeccion.mp4',
              url: '/uploads/evidencia/inspeccion.mp4',
              tipoMime: 'video/mp4',
              tamanoBytes: 2097152,
              creadoEn: '2026-10-02T14:50:00.000Z',
            },
            {
              id: 'adj-pdf-1',
              nombreArchivo: 'informe.pdf',
              url: '/uploads/evidencia/informe.pdf',
              tipoMime: 'application/pdf',
              tamanoBytes: 102400,
              creadoEn: '2026-10-02T14:55:00.000Z',
            },
          ],
        },
      ],
    };

    vi.spyOn(misionesService, 'obtenerDetalleMision').mockResolvedValueOnce({
      exito: true,
      datos: misionConMultimedia,
      mensaje: 'Detalle obtenido.',
    });

    render(
      <MisionDetalleModal
        misionId="m1000000-0000-4000-8000-000000000001"
        onCerrar={vi.fn()}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('inspeccion.mp4')).toBeDefined();
      expect(screen.getByText('informe.pdf')).toBeDefined();
    });

    expect(screen.getByText('VIDEO')).toBeDefined();
    expect(screen.getByText('PDF')).toBeDefined();

    // Abrir video en lightbox
    fireEvent.click(screen.getByTitle(/Ver archivo inspeccion\.mp4/i));
    const videoEl = screen.getByLabelText('inspeccion.mp4');
    expect(videoEl.tagName).toBe('VIDEO');
    expect(videoEl.getAttribute('controls')).not.toBeNull();

    // Cerrar y abrir PDF en lightbox
    fireEvent.click(screen.getByLabelText('Cerrar visor de evidencia'));
    fireEvent.click(screen.getByTitle(/Ver archivo informe\.pdf/i));
    const iframeEl = screen.getByTitle('informe.pdf');
    expect(iframeEl.tagName).toBe('IFRAME');
    expect(screen.getByText('Descargar PDF')).toBeDefined();
  });

  it('HU-68: renderiza informe técnico final de cuadrilla con insumos consumidos, horas hombre, unidad en equipo y actualiza vía WebSocket + adjunto:creado', async () => {
    const misionCuadrillaBase: MisionDetalleCompleto = {
      ...mockMision,
      id: 'm-h68-con-insumos',
      codigo: 'MIS-2026-0068',
      tipoMision: 'ATENCION_CUADRILLA',
      estado: 'EN_CURSO',
      cuadrilla: {
        id: 'c001',
        nombre: 'Cuadrilla Alfa 1',
        estado: 'EN_MISION',
        cuadranteNombre: 'Collico',
        delegado: {
          id: 'u002',
          nombre: 'Carlos Delegado',
          email: 'carlos@valdivia.cl',
        },
        recursos: [
          {
            id: 'r-sacos',
            nombre: 'Sacos de arena',
            tipo: 'INSUMO',
            esIndividual: false,
            unidad: 'sacos',
            cantidadAsignada: 25,
          },
        ],
      },
      reportesTerreno: [],
    };

    const misionCuadrillaCerrada: MisionDetalleCompleto = {
      ...misionCuadrillaBase,
      estado: 'COMPLETADA',
      fechaCierre: '2026-11-18T19:00:00.000Z',
      cuadrilla: {
        ...misionCuadrillaBase.cuadrilla!,
        estado: 'DISPONIBLE',
        recursos: [],
      },
      evaluaciones: {
        reporteCuadrillaEnviado: true,
        reporteCuadrillaEnviadoEn: '2026-11-18T19:00:00.000Z',
      },
      reportesTerreno: [
        {
          id: 'rep-h68-1',
          misionId: 'm-h68-con-insumos',
          tipoReporte: 'REPORTE_CUADRILLA',
          etiquetaReporte: 'Informe Técnico Final de Cuadrilla (Cierre de Misión)',
          evaluador: {
            id: 'u002',
            nombre: 'Carlos Delegado',
            email: 'carlos@valdivia.cl',
            rut: '12.345.678-9',
          },
          resumenTecnico: 'Contención perimetral y despeje total de sumidero de aguas lluvias.',
          accionesRealizadas: null,
          requiereApoyoAdicional: true,
          danosEstimados: 'Tapa de cámara fracturada',
          observaciones: 'Se solicita reposición de tapa metálica.',
          personasAfectadas: 0,
          estadoTerreno: 'REQUIERE_SEGUIMIENTO',
          horasHombre: 6.5,
          materialesConsumidos: [
            {
              recursoId: 'r-sacos',
              nombre: 'Sacos de arena',
              cantidad: 25,
              unidad: 'sacos',
              observacion: 'Instalados en acceso principal',
            },
          ],
          adjuntos: [],
          creadoEn: '2026-11-18T19:00:00.000Z',
          actualizadoEn: '2026-11-18T19:00:00.000Z',
        },
      ],
    };

    vi.spyOn(misionesService, 'obtenerDetalleMision')
      .mockResolvedValueOnce({
        exito: true,
        datos: misionCuadrillaBase,
        mensaje: 'OK',
      })
      .mockResolvedValueOnce({
        exito: true,
        datos: misionCuadrillaCerrada,
        mensaje: 'OK',
      });

    render(<MisionDetalleModal misionId="m-h68-con-insumos" onCerrar={vi.fn()} />);

    await waitFor(() => {
      expect(screen.getByText('25 sacos')).toBeDefined();
    });

    // Simular cierre de cuadrilla vía WebSocket incidente:actualizado
    const incHandler = socketListeners['incidente:actualizado']?.[0];
    expect(incHandler).toBeDefined();

    act(() => {
      incHandler?.({
        evento: 'incidente:actualizado',
        datos: {
          id: 'i001',
          codigo: 'INC-2026-0042',
          nuevoEstado: 'EN_ATENCION',
          fechaCierre: '2026-11-18T19:00:00.000Z',
          reporteTerreno: misionCuadrillaCerrada.reportesTerreno[0],
        },
      });
    });

    await waitFor(() => {
      expect(screen.getByTestId('reporte-cierre-cuadrilla-rep-h68-1')).toBeDefined();
    });

    expect(screen.getByTestId('badge-estado-terreno-rep-h68-1').textContent).toContain(
      'Estado terreno: Requiere seguimiento'
    );
    expect(screen.getByTestId('badge-horas-hombre-rep-h68-1').textContent).toContain(
      '6,5 horas hombre'
    );
    const tablaMat = screen.getByTestId('tabla-materiales-consumidos-rep-h68-1');
    expect(tablaMat.textContent).toContain('Sacos de arena');
    expect(tablaMat.textContent).toContain('25 sacos');
    expect(tablaMat.textContent).toContain('Instalados en acceso principal');
    expect(screen.getByText('Completada')).toBeDefined();
    expect(screen.getByText('Disponible')).toBeDefined();

    // Evidencia multimedia posterior al cierre vinculada al reporte de cuadrilla (HU-43 + HU-68)
    const adjHandler = socketListeners['adjunto:creado']?.[0];
    act(() => {
      adjHandler?.({
        id: 'adj-cuad-ws',
        nombreArchivo: 'trabajo_final.jpg',
        url: '/uploads/evidencia/trabajo_final.jpg',
        tipoMime: 'image/jpeg',
        tamanoBytes: 150000,
        incidenteId: 'i001',
        reporteTerrenoId: 'rep-h68-1',
        creadoEn: '2026-11-18T19:05:00.000Z',
      });
    });

    await waitFor(() => {
      expect(screen.getByText('trabajo_final.jpg')).toBeDefined();
    });
  });

  it('HU-68: renderiza informe técnico final de cuadrilla sin consumo de insumos mostrando estado vacío limpio', async () => {
    const misionSinInsumos: MisionDetalleCompleto = {
      ...mockMision,
      id: 'm-h68-sin-insumos',
      codigo: 'MIS-2026-0069',
      tipoMision: 'ATENCION_CUADRILLA',
      estado: 'COMPLETADA',
      reportesTerreno: [
        {
          id: 'rep-h68-vacio',
          misionId: 'm-h68-sin-insumos',
          tipoReporte: 'REPORTE_CUADRILLA',
          etiquetaReporte: 'Informe Técnico Final de Cuadrilla (Cierre de Misión)',
          evaluador: {
            id: 'u002',
            nombre: 'Carlos Delegado',
            email: 'carlos@valdivia.cl',
          },
          resumenTecnico: 'Corte y retiro manual de rama caída sin uso de consumibles.',
          accionesRealizadas: null,
          requiereApoyoAdicional: false,
          danosEstimados: null,
          observaciones: null,
          personasAfectadas: 0,
          estadoTerreno: 'CONTROLADO',
          horasHombre: 2,
          materialesConsumidos: [],
          adjuntos: [],
          creadoEn: '2026-11-18T20:00:00.000Z',
          actualizadoEn: '2026-11-18T20:00:00.000Z',
        },
      ],
    };

    vi.spyOn(misionesService, 'obtenerDetalleMision').mockResolvedValueOnce({
      exito: true,
      datos: misionSinInsumos,
      mensaje: 'OK',
    });

    render(<MisionDetalleModal misionId="m-h68-sin-insumos" onCerrar={vi.fn()} />);

    await waitFor(() => {
      expect(screen.getByTestId('reporte-cierre-cuadrilla-rep-h68-vacio')).toBeDefined();
    });

    expect(screen.getByTestId('tabla-materiales-consumidos-rep-h68-vacio').textContent).toContain(
      'No se registró consumo de insumos materiales durante esta faena.'
    );
    expect(screen.getByTestId('badge-estado-terreno-rep-h68-vacio').textContent).toContain(
      'Estado terreno: Controlado'
    );
  });

  it('HU-40: actualiza estado a EN_CURSO, cuadrilla EN_MISION, fechaInicio y agrega hito Asignación Aceptada por Cuadrilla en bitácora por WebSocket', async () => {
    const misionDespachada: MisionDetalleCompleto = {
      ...mockMision,
      id: '70000000-0000-4000-8000-000000000001',
      codigo: 'MIS-2026-0005',
      tipoMision: 'ATENCION_CUADRILLA',
      estado: 'DESPACHADA',
      fechaInicio: null,
      incidente: mockMision.incidente
        ? {
            ...mockMision.incidente,
            estado: 'VERIFICANDO',
          }
        : null,
      cuadrilla: mockMision.cuadrilla
        ? {
            ...mockMision.cuadrilla,
            id: '50000000-0000-4000-8000-000000000001',
            nombre: 'Cuadrilla Vías y Canales 1',
            estado: 'DISPONIBLE',
          }
        : null,
      bitacoraTiempos: [
        {
          id: 'h-desp-1',
          hito: 'MISION_DESPACHADA',
          fecha: '22/11/2026',
          hora: '13:30:00',
          timestamp: '2026-11-22T13:30:00.000Z',
          descripcion: 'Cuadrilla despachada al sector',
        },
      ],
    };

    vi.spyOn(misionesService, 'obtenerDetalleMision').mockResolvedValueOnce({
      exito: true,
      datos: misionDespachada,
      mensaje: 'OK',
    });
    vi.mocked(misionesService.obtenerHitosMision).mockResolvedValueOnce({
      exito: true,
      data: [
        crearHitoTimeline(
          '70000000-0000-4000-8000-000000000001',
          'MISION_DESPACHADA',
          'Despacho',
          'Cuadrilla despachada al sector'
        ),
      ],
      mensaje: 'OK',
    });

    render(
      <MisionDetalleModal
        misionId="70000000-0000-4000-8000-000000000001"
        onCerrar={vi.fn()}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('Despachada')).toBeDefined();
    });

    const misionHandler = socketListeners['mision:actualizada']?.[0];
    expect(misionHandler).toBeDefined();

    act(() => {
      misionHandler?.({
        misionId: '70000000-0000-4000-8000-000000000001',
        codigo: 'MIS-2026-0005',
        estado: 'EN_CURSO',
        tipoMision: 'ATENCION_CUADRILLA',
        cuadrillaId: '50000000-0000-4000-8000-000000000001',
        cuadrillaNombre: 'Cuadrilla Vías y Canales 1',
        incidenteId: 'i001',
        incidenteCodigo: 'INC-2026-0042',
        prioridad: 'ALTA',
        fechaInicio: '2026-11-22T14:00:00.000Z',
        hito: {
          id: '80000000-0000-4000-8000-000000000010',
          hito: 'MISION_ACEPTADA',
          descripcion: 'Asignación Aceptada por Cuadrilla',
          registradoPorId: 'd0000000-0000-4000-8000-000000000001',
          creadoEn: '2026-11-22T14:00:00.000Z',
        },
        actualizadoEn: '2026-11-22T14:00:00.000Z',
      });
    });

    act(() => {
      (socketListeners['mision:hito_registrado'] ?? []).forEach((fn) =>
        fn(
          crearHitoTimeline(
            '70000000-0000-4000-8000-000000000001',
            'MISION_ACEPTADA',
            'Asignación Aceptada por Cuadrilla',
            'Hito de aceptación de la cuadrilla',
            { id: 'hito-acep-1' }
          )
        )
      );
    });

    await waitFor(() => {
      expect(screen.getByText('En Trabajos de Terreno')).toBeDefined();
      expect(screen.getByText('Asignación Aceptada por Cuadrilla')).toBeDefined();
    });
    expect(screen.getByText('En misión')).toBeDefined();
    expect(screen.getByText('En atención')).toBeDefined();
    expect(screen.getByText(/Línea de Tiempo Operativa/i)).toBeDefined();
    expect(screen.getByTestId('mision-timeline-section')).toHaveTextContent('2');
  });

  it('HU-44: renderiza detalleApoyoRequerido en MisionReportesSection, humaniza hito APOYO_SOLICITADO y recarga vía mision:apoyo_solicitado', async () => {
    const misionBase: MisionDetalleCompleto = {
      ...mockMision,
      id: 'm-h44-apoyo',
      codigo: 'MIS-2026-0044',
      tipoMision: 'ATENCION_CUADRILLA',
      estado: 'EN_CURSO',
      reportesTerreno: [],
      bitacoraTiempos: [],
    };

    const misionConApoyo: MisionDetalleCompleto = {
      ...misionBase,
      bitacoraTiempos: [
        {
          id: 'h-apoyo-44',
          hito: 'APOYO_SOLICITADO',
          fecha: '23/11/2026',
          hora: '20:15:00',
          timestamp: '2026-11-23T20:15:00.000Z',
          descripcion: 'Se solicita motoniveladora y cuadrilla adicional de despeje',
        },
      ],
      reportesTerreno: [
        {
          id: 'rep-h44-1',
          misionId: 'm-h44-apoyo',
          tipoReporte: 'REPORTE_CUADRILLA',
          etiquetaReporte: 'Informe Técnico Final de Cuadrilla (Cierre de Misión)',
          evaluador: {
            id: 'u-del-44',
            nombre: 'Juan Pérez',
            email: 'juan@valdivia.cl',
          },
          resumenTecnico: 'Derrumbe secundario bloquea acceso norte.',
          accionesRealizadas: null,
          requiereApoyoAdicional: true,
          requiereCuadrillaAdicional: true,
          detalleApoyoRequerido: 'Se solicita motoniveladora y cuadrilla adicional de despeje',
          danosEstimados: null,
          observaciones: null,
          personasAfectadas: 0,
          estadoTerreno: 'CRITICO',
          horasHombre: 3,
          materialesConsumidos: [],
          adjuntos: [],
          creadoEn: '2026-11-23T20:15:00.000Z',
          actualizadoEn: '2026-11-23T20:15:00.000Z',
        },
      ],
    };

    vi.spyOn(misionesService, 'obtenerDetalleMision')
      .mockResolvedValueOnce({
        exito: true,
        datos: misionBase,
        mensaje: 'OK',
      })
      .mockResolvedValueOnce({
        exito: true,
        datos: misionConApoyo,
        mensaje: 'OK',
      });
    vi.mocked(misionesService.obtenerHitosMision).mockResolvedValueOnce({
      exito: true,
      data: [
        crearHitoTimeline(
          'm-h44-apoyo',
          'APOYO_SOLICITADO',
          'Apoyo Adicional Solicitado',
          'Se solicita motoniveladora y cuadrilla adicional de despeje',
          {
            creadoEn: '2026-11-23T20:15:00.000Z',
            fechaLocal: '23-11-2026',
            horaLocal: '20:15:00',
            fechaHoraChile: '23-11-2026 20:15:00',
          }
        ),
      ],
      mensaje: 'OK',
    });

    render(<MisionDetalleModal misionId="m-h44-apoyo" onCerrar={vi.fn()} />);

    await waitFor(() => {
      expect(screen.getByText('MIS-2026-0044')).toBeDefined();
    });

    const apoyoHandler = socketListeners['mision:apoyo_solicitado']?.[0];
    expect(apoyoHandler).toBeDefined();

    act(() => {
      apoyoHandler?.({
        reporteId: 'rep-h44-1',
        misionId: 'm-h44-apoyo',
        requiereApoyoAdicional: true,
        detalleApoyoRequerido: 'Se solicita motoniveladora y cuadrilla adicional de despeje',
        solicitadoEn: '2026-11-23T20:15:00.000Z',
      });
    });

    await waitFor(() => {
      expect(screen.getByTestId('badge-apoyo-reporte-rep-h44-1')).toBeDefined();
    });

    expect(screen.getByTestId('badge-apoyo-reporte-rep-h44-1').textContent).toContain(
      'Apoyo Solicitado'
    );
    expect(screen.getByTestId('badge-cuadrilla-adicional-reporte-rep-h44-1').textContent).toContain(
      'Cuadrilla adicional solicitada'
    );
    expect(screen.getByTestId('detalle-apoyo-reporte-rep-h44-1').textContent).toContain(
      'Se solicita motoniveladora y cuadrilla adicional de despeje'
    );
    expect(screen.getByText('Apoyo Adicional Solicitado')).toBeDefined();
  });

  it('BUG-H37-WEB-05: selecciona el hito TIPOLOGIA_RECLASIFICADA más reciente y extrae justificaciones multilínea con saltos de línea', async () => {
    const mockMisionDosReclasificaciones: MisionDetalleCompleto = {
      ...mockMision,
      id: 'm1000000-0000-4000-8000-000000000771',
      codigo: 'MIS-2026-7701',
      tipoMision: 'VERIFICACION',
      estado: 'EN_CURSO',
      prioridad: 'ALTA',
      patrulla: {
        id: 'pat-1',
        nombre: 'Patrulla Norte',
        estado: 'EN_VERIFICACION',
        cuadranteNombre: 'Las Ánimas',
        lider: {
          id: 'u-lider',
          nombre: 'Inspector Terreno',
          email: 'inspector@valdivia.cl',
        },
      },
      cuadrilla: null,
      incidente: {
        id: 'inc-771',
        codigo: 'INC-2026-0771',
        codigoSeguimiento: '77100001',
        tipoAfectacion: 'Inundación',
        descripcion: 'Desborde constatado',
        direccion: 'Av. España 123',
        latitud: -39.81,
        longitud: -73.24,
        estado: 'VERIFICANDO',
        prioridad: 'ALTA',
        requiereAsistenciaSocial: false,
        cuadranteNombre: 'Las Ánimas',
      },
      bitacoraTiempos: [
        {
          hito: 'TIPOLOGIA_RECLASIFICADA',
          fecha: '2026-11-10',
          hora: '05:00:00',
          timestamp: '2026-11-10T05:00:00.000Z',
          descripcion:
            'Tipología reclasificada en terreno a: Anegamiento. Justificación: Justificación antigua descartada.',
        },
        {
          hito: 'TIPOLOGIA_RECLASIFICADA',
          fecha: '2026-11-10',
          hora: '05:25:00',
          timestamp: '2026-11-10T05:25:00.000Z',
          descripcion:
            'Tipología reclasificada en terreno a: Inundación. Justificación: Primera línea de constatación.\nSegunda línea con detalle de anegamiento.',
        },
      ],
      reportesTerreno: [],
    };

    vi.spyOn(misionesService, 'obtenerDetalleMision').mockResolvedValueOnce({
      exito: true,
      datos: mockMisionDosReclasificaciones,
      mensaje: 'OK',
    });

    render(
      <MisionDetalleModal
        misionId="m1000000-0000-4000-8000-000000000771"
        onCerrar={vi.fn()}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('MIS-2026-7701')).toBeDefined();
    });

    const cardInforme = screen.getByTestId('reporte-verificacion-reclasificacion');
    expect(cardInforme.textContent).toContain('Primera línea de constatación.');
    expect(cardInforme.textContent).toContain('Segunda línea con detalle de anegamiento.');
    expect(cardInforme.textContent).not.toContain('Justificación antigua descartada');
  });

  it('BUG-H41-WEB-02: refresca silenciosamente la misión abierta al recibir mision:rechazada por WebSocket', async () => {
    const listeners: Record<string, ((...args: unknown[]) => void)[]> = {};
    const mockSocketLocal = {
      connected: true,
      on: vi.fn((event: string, cb: (...args: unknown[]) => void) => {
        if (!listeners[event]) listeners[event] = [];
        listeners[event].push(cb);
        return mockSocketLocal;
      }),
      off: vi.fn((event: string, cb: (...args: unknown[]) => void) => {
        if (listeners[event]) {
          listeners[event] = listeners[event].filter((h) => h !== cb);
        }
        return mockSocketLocal;
      }),
      emit: vi.fn(),
    };
    vi.mocked(socketClient.getSocket).mockReturnValue(mockSocketLocal as never);

    const misionRechazadaActualizada: MisionDetalleCompleto = {
      ...mockMision,
      estado: 'RECHAZADA',
      justificacionRechazo: 'Falla hidráulica crítica en ruta.',
    };

    vi.spyOn(misionesService, 'obtenerDetalleMision')
      .mockResolvedValueOnce({
        exito: true,
        datos: mockMision,
        mensaje: 'OK',
      })
      .mockResolvedValueOnce({
        exito: true,
        datos: misionRechazadaActualizada,
        mensaje: 'OK',
      });

    render(<MisionDetalleModal misionId={mockMision.id} onCerrar={vi.fn()} />);

    await waitFor(() => {
      expect(screen.getByText('MIS-2026-0001')).toBeDefined();
    });

    await act(async () => {
      listeners['mision:rechazada']?.forEach((cb) =>
        cb({
          misionId: mockMision.id,
          codigo: 'MIS-2026-0001',
        })
      );
    });

    await waitFor(() => {
      expect(screen.getByText('Falla hidráulica crítica en ruta.')).toBeDefined();
    });
    expect(screen.queryByTestId('mision-skeleton-loader')).toBeNull();
  });

  it('BUG-H43-WEB-01: al recibir adjunto:creado con incidenteId coincidente sin reporteTerrenoId recarga y muestra adjuntos directos', async () => {
    const nuevoAdjuntoDirecto = {
      id: 'adj-directo-1',
      incidenteId: mockMision.incidente?.id ?? 'i001',
      reporteTerrenoId: null,
      misionId: mockMision.id,
      nombreArchivo: 'evidencia-directa-mision.jpg',
      url: '/uploads/evidencia/evidencia-directa-mision.jpg',
      tipoMime: 'image/jpeg',
      tamanoBytes: 3100,
      creadoEn: '2026-10-02T15:10:00.000Z',
    };

    const obtenerSpy = vi
      .spyOn(misionesService, 'obtenerDetalleMision')
      .mockResolvedValueOnce({
        exito: true,
        datos: mockMision,
        mensaje: 'OK',
      })
      .mockResolvedValueOnce({
        exito: true,
        datos: {
          ...mockMision,
          adjuntos: [nuevoAdjuntoDirecto],
        },
        mensaje: 'OK',
      });

    render(<MisionDetalleModal misionId={mockMision.id} onCerrar={vi.fn()} />);

    await waitFor(() => {
      expect(screen.getByText('MIS-2026-0001')).toBeDefined();
    });

    await act(async () => {
      socketListeners['adjunto:creado']?.forEach((cb) =>
        cb({ datos: nuevoAdjuntoDirecto })
      );
    });

    await waitFor(() => {
      expect(screen.getByText('evidencia-directa-mision.jpg')).toBeDefined();
    });
    expect(obtenerSpy).toHaveBeenCalledTimes(2);
    expect(
      screen.getByLabelText('Evidencias directas de la misión')
    ).toBeDefined();
  });

  it('BUG-H43-WEB-04: presionar Escape con el Lightbox abierto cierra solo el Lightbox y mantiene abierto el Modal', async () => {
    const onCerrar = vi.fn();
    vi.spyOn(misionesService, 'obtenerDetalleMision').mockResolvedValueOnce({
      exito: true,
      datos: {
        ...mockMision,
        adjuntos: [
          {
            id: 'adj-modal-esc',
            nombreArchivo: 'foto-modal-esc.jpg',
            url: '/uploads/evidencia/foto-modal-esc.jpg',
            tipoMime: 'image/jpeg',
            tamanoBytes: 1500,
            creadoEn: '2026-10-02T15:15:00.000Z',
          },
        ],
      },
      mensaje: 'OK',
    });

    render(<MisionDetalleModal misionId={mockMision.id} onCerrar={onCerrar} />);

    await waitFor(() => {
      expect(screen.getByText('foto-modal-esc.jpg')).toBeDefined();
    });

    fireEvent.click(screen.getByTitle(/Ver archivo foto-modal-esc\.jpg/i));

    await waitFor(() => {
      expect(
        screen.getByRole('dialog', { name: /Visor de evidencia: foto-modal-esc\.jpg/i })
      ).toBeDefined();
    });

    fireEvent.keyDown(window, { key: 'Escape' });

    await waitFor(() => {
      expect(
        screen.queryByRole('dialog', { name: /Visor de evidencia: foto-modal-esc\.jpg/i })
      ).toBeNull();
    });
    expect(onCerrar).not.toHaveBeenCalled();
  });

  it('BUG-INT-34: descarta respuesta obsoleta de mision:actualizada si el usuario cambió de misión antes de resolverse', async () => {
    const listeners: Record<string, ((...args: unknown[]) => void)[]> = {};
    const mockSocketLocal = {
      connected: true,
      on: vi.fn((event: string, cb: (...args: unknown[]) => void) => {
        if (!listeners[event]) listeners[event] = [];
        listeners[event].push(cb);
        return mockSocketLocal;
      }),
      off: vi.fn((event: string, cb: (...args: unknown[]) => void) => {
        if (listeners[event]) {
          listeners[event] = listeners[event].filter((h) => h !== cb);
        }
        return mockSocketLocal;
      }),
      emit: vi.fn(),
    };
    vi.mocked(socketClient.getSocket).mockReturnValue(mockSocketLocal as never);

    const misionB: MisionDetalleCompleto = {
      ...mockMision,
      id: 'm2000000-0000-4000-8000-000000000002',
      codigo: 'MIS-2026-0002',
      titulo: 'Misión B Vigente',
    };

    let resolverRefetchObsoleto!: (val: {
      exito: true;
      datos: MisionDetalleCompleto;
      mensaje: string;
    }) => void;
    const promesaRefetchObsoleto = new Promise<{
      exito: true;
      datos: MisionDetalleCompleto;
      mensaje: string;
    }>((resolve) => {
      resolverRefetchObsoleto = resolve;
    });

    vi.spyOn(misionesService, 'obtenerDetalleMision')
      .mockResolvedValueOnce({
        exito: true,
        datos: mockMision,
        mensaje: 'OK',
      })
      .mockImplementationOnce(() => promesaRefetchObsoleto)
      .mockResolvedValueOnce({
        exito: true,
        datos: misionB,
        mensaje: 'OK',
      });

    const { rerender } = render(
      <MisionDetalleModal misionId={mockMision.id} onCerrar={vi.fn()} />
    );

    await waitFor(() => {
      expect(screen.getByText('MIS-2026-0001')).toBeDefined();
    });

    // Evento mision:actualizada sin hito dispara refetch en vuelo para Misión A
    act(() => {
      listeners['mision:actualizada']?.forEach((cb) =>
        cb({ misionId: mockMision.id, estado: 'COMPLETADA' })
      );
    });

    // Usuario cambia a Misión B antes de que resuelva el refetch de Misión A
    rerender(<MisionDetalleModal misionId={misionB.id} onCerrar={vi.fn()} />);

    await waitFor(() => {
      expect(screen.getByText('MIS-2026-0002')).toBeDefined();
      expect(screen.getByText('Misión B Vigente')).toBeDefined();
    });

    // Ahora resuelve tardíamente el refetch obsoleto de Misión A: NO debe sobrescribir Misión B
    await act(async () => {
      resolverRefetchObsoleto({
        exito: true,
        datos: { ...mockMision, titulo: 'Título Obsoleto Misión A' },
        mensaje: 'OK',
      });
      await Promise.resolve();
    });

    expect(screen.getByText('MIS-2026-0002')).toBeDefined();
    expect(screen.queryByText('Título Obsoleto Misión A')).toBeNull();
  });

  it('BUG-INT-35: resuelve URLs relativas /uploads sin hardcodear localhost:3000 y bloquea esquemas inseguros', async () => {
    vi.spyOn(misionesService, 'obtenerDetalleMision').mockResolvedValueOnce({
      exito: true,
      datos: mockMision,
      mensaje: 'OK',
    });

    render(<MisionDetalleModal misionId={mockMision.id} onCerrar={vi.fn()} />);

    await waitFor(() => {
      const img = screen.getByAltText('evidencia_1.jpg') as HTMLImageElement;
      expect(img.getAttribute('src')).toBe('/uploads/evidencia_1.jpg');
    });

    expect(resolverUrlEvidencia('/uploads/evidencia/cierre.jpg')).toBe(
      '/uploads/evidencia/cierre.jpg'
    );
    const prevApiUrl = process.env.NEXT_PUBLIC_API_URL;
    process.env.NEXT_PUBLIC_API_URL = 'https://sgrai.valdivia.cl';
    try {
      expect(resolverUrlEvidencia('https://sgrai.valdivia.cl/uploads/foto.jpg')).toBe(
        'https://sgrai.valdivia.cl/uploads/foto.jpg'
      );
      expect(resolverUrlEvidencia('https://evil.example/uploads/foto.jpg')).toBe('');
    } finally {
      if (prevApiUrl === undefined) {
        delete process.env.NEXT_PUBLIC_API_URL;
      } else {
        process.env.NEXT_PUBLIC_API_URL = prevApiUrl;
      }
    }
    expect(resolverUrlEvidencia('javascript:alert(1)')).toBe('');
    expect(resolverUrlEvidencia('data:text/html,<script>alert(1)</script>')).toBe('');
  });

  it('BUG-H68-WEB-01: un evento incidente:actualizado con EVALUACION_PRIORIDAD no debe cerrar una misión de verificación activa', async () => {
    const misionVerifActiva: MisionDetalleCompleto = {
      ...mockMision,
      id: 'm-verif-hu38',
      tipoMision: 'VERIFICACION',
      estado: 'EN_CURSO',
      fechaCierre: null,
      reportesTerreno: [],
    };
    vi.spyOn(misionesService, 'obtenerDetalleMision').mockResolvedValueOnce({
      exito: true,
      datos: misionVerifActiva,
      mensaje: 'OK',
    });

    render(<MisionDetalleModal misionId={misionVerifActiva.id} onCerrar={vi.fn()} />);

    await waitFor(() => {
      expect(screen.getByText('En Trabajos de Terreno')).toBeDefined();
    });

    act(() => {
      socketListeners['incidente:actualizado']?.forEach((cb) =>
        cb({
          evento: 'incidente:actualizado',
          datos: {
            id: 'inc-hu38',
            nuevoEstado: 'VERIFICANDO',
            prioridad: 'ALTA',
            reporteTerreno: {
              id: 'rep-eval-prio-1',
              misionId: misionVerifActiva.id,
              tipoReporte: 'EVALUACION_PRIORIDAD',
              versionReporte: 1,
              esRectificacion: false,
              resumenTecnico: 'Evaluación inicial en terreno sin cierre.',
              personasAfectadas: 3,
              evaluador: { id: 'u-p', nombre: 'Patrulla 1', email: '' },
              creadoEn: '2026-11-18T15:00:00.000Z',
            },
          },
        })
      );
    });

    await waitFor(() => {
      expect(screen.getByText('Evaluación inicial en terreno sin cierre.')).toBeDefined();
    });
    expect(screen.getByText('En Trabajos de Terreno')).toBeDefined();
    expect(screen.queryByText('Completada')).toBeNull();
    expect(screen.queryByTestId('reporte-cierre-cuadrilla-rep-eval-prio-1')).toBeNull();
  });

  it('BUG-H68-WEB-03 y BUG-H68-WEB-04: protege la recarga post-cierre al desmontar y usa roomManager sin expulsar salas compartidas', async () => {
    const mockSocketCompartido = {
      connected: true,
      on: vi.fn((event: string, cb: (...args: unknown[]) => void) => {
        if (!socketListeners[event]) socketListeners[event] = [];
        socketListeners[event].push(cb);
        return mockSocketCompartido;
      }),
      off: vi.fn((event: string, cb: (...args: unknown[]) => void) => {
        if (socketListeners[event]) {
          socketListeners[event] = socketListeners[event].filter((h) => h !== cb);
        }
        return mockSocketCompartido;
      }),
      emit: vi.fn(),
    };
    vi.mocked(socketClient.getSocket).mockReturnValue(mockSocketCompartido as never);

    let resolverRecarga!: (val: {
      exito: true;
      datos: MisionDetalleCompleto;
      mensaje: string;
    }) => void;
    const promesaRecarga = new Promise<{
      exito: true;
      datos: MisionDetalleCompleto;
      mensaje: string;
    }>((resolve) => {
      resolverRecarga = resolve;
    });

    vi.spyOn(misionesService, 'obtenerDetalleMision')
      .mockResolvedValueOnce({
        exito: true,
        datos: { ...mockMision, tipoMision: 'ATENCION_CUADRILLA', estado: 'EN_CURSO' },
        mensaje: 'OK',
      })
      .mockImplementationOnce(() => promesaRecarga);

    const { suscribirSalasSocket } = await import('@/lib/socket/roomManager');
    const liberarExterno = suscribirSalasSocket(mockSocketCompartido as never, [
      { sala: 'encargado' },
      { sala: 'sala:encargados' },
    ]);

    const { unmount } = render(
      <MisionDetalleModal misionId={mockMision.id} onCerrar={vi.fn()} />
    );

    await waitFor(() => {
      expect(screen.getByText('MIS-2026-0001')).toBeDefined();
    });

    act(() => {
      socketListeners['incidente:actualizado']?.forEach((cb) =>
        cb({
          evento: 'incidente:actualizado',
          datos: {
            id: 'inc-1',
            nuevoEstado: 'EN_ATENCION',
            reporteTerreno: {
              id: 'rep-cuad-unmount',
              misionId: mockMision.id,
              tipoReporte: 'REPORTE_CUADRILLA',
              estadoTerreno: 'CONTROLADO',
              horasHombre: 4,
              resumenFaenas: 'Faena terminada antes de desmontar.',
              materialesConsumidos: [],
              evaluador: { id: 'u-c', nombre: 'Cuadrilla 1', email: '' },
              creadoEn: '2026-11-18T18:00:00.000Z',
            },
          },
        })
      );
    });

    unmount();

    // No debe emitir leave/salir porque el suscriptor externo sigue activo
    expect(mockSocketCompartido.emit).not.toHaveBeenCalledWith('leave', 'encargado');
    expect(mockSocketCompartido.emit).not.toHaveBeenCalledWith('salir', 'sala:encargados');

    // Resolver recarga tardía tras desmontar no debe fallar
    await act(async () => {
      resolverRecarga({
        exito: true,
        datos: { ...mockMision, estado: 'COMPLETADA' },
        mensaje: 'OK',
      });
      await Promise.resolve();
    });

    liberarExterno();
    expect(mockSocketCompartido.emit).toHaveBeenCalledWith('leave', 'encargado');
  });

  it('HU-42: inserta reactivamente LLEGADA_TERRENO en la línea de tiempo, muestra coordenadas, delegado y actualiza badge a En Trabajos de Terreno', async () => {
    const { clearMisionesRealtimeStore } = await import('@/lib/socket/misionesStore');
    clearMisionesRealtimeStore();

    const misionDespachada = {
      ...mockMision,
      estado: 'DESPACHADA' as const,
      bitacoraTiempos: [
        {
          hito: 'Misión Creada',
          fecha: '17/11/2026',
          hora: '18:30:00',
          timestamp: '2026-11-17T21:30:00.000Z',
          descripcion: 'Misión generada desde Centro de Mando',
        },
      ],
    };

    vi.spyOn(misionesService, 'obtenerDetalleMision').mockResolvedValueOnce({
      exito: true,
      datos: misionDespachada,
      mensaje: 'Detalle obtenido.',
    });

    const onUbicarEnMapa = vi.fn();

    render(
      <MisionDetalleModal
        misionId="m1000000-0000-4000-8000-000000000001"
        onCerrar={vi.fn()}
        onUbicarEnMapa={onUbicarEnMapa}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('Despachada')).toBeDefined();
    });

    act(() => {
      (socketListeners['mision:hito_registrado'] ?? []).forEach((fn) =>
        fn({
          id: 'hito-llegada-1',
          hitoId: 'hito-llegada-1',
          misionId: 'm1000000-0000-4000-8000-000000000001',
          codigoMision: 'MIS-2026-0001',
          hito: 'LLEGADA_TERRENO',
          etiqueta: 'Llegada a Terreno',
          descripcion:
            'Cuadrilla reportó llegada a terreno en coordenadas (-39.81422, -73.24589)',
          registradoPorId: 'usr-del-1',
          registradoPor: {
            id: 'usr-del-1',
            nombre: 'Carlos Muñoz',
            email: null,
            rolNombre: 'Delegado',
          },
          latitud: -39.81422,
          longitud: -73.24589,
          tieneCoordenadas: true,
          metadatos: null,
          creadoEn: '2026-11-17T22:00:00.000Z',
          fechaLocal: '17-11-2026',
          horaLocal: '19:00:00',
          fechaHoraChile: '17-11-2026 19:00:00',
          zonaHoraria: 'America/Santiago',
          registradoEn: '2026-11-17T22:00:00.000Z',
          nuevoEstadoMision: 'EN_CURSO',
        })
      );
    });

    await waitFor(() => {
      expect(screen.getByText('Llegada a Terreno')).toBeDefined();
      expect(screen.getByText('En Trabajos de Terreno')).toBeDefined();
    });

    expect(screen.getAllByText(/Carlos Muñoz/).length).toBeGreaterThan(0);
    expect(screen.getByText('-39.81422, -73.24589')).toBeDefined();

    const btnMapa = screen.getByTestId('timeline-hito-mapa-btn-hito-llegada-1');
    fireEvent.click(btnMapa);
    expect(onUbicarEnMapa).toHaveBeenCalledWith(-39.81422, -73.24589, 'Llegada a Terreno');
  });

  it('HU-40: inserta reactivamente MISION_ACEPTADA en la línea de tiempo y actualiza el badge a En Trabajos de Terreno', async () => {
    const { clearMisionesRealtimeStore } = await import('@/lib/socket/misionesStore');
    clearMisionesRealtimeStore();

    const misionDespachada = {
      ...mockMision,
      estado: 'DESPACHADA' as const,
      bitacoraTiempos: [
        {
          hito: 'Misión Creada',
          fecha: '22/11/2026',
          hora: '14:00:00',
          timestamp: '2026-11-22T17:00:00.000Z',
          descripcion: 'Cuadrilla despachada desde Centro de Mando',
        },
      ],
    };

    vi.spyOn(misionesService, 'obtenerDetalleMision').mockResolvedValueOnce({
      exito: true,
      datos: misionDespachada,
      mensaje: 'Detalle obtenido.',
    });

    render(
      <MisionDetalleModal
        misionId="m1000000-0000-4000-8000-000000000001"
        onCerrar={vi.fn()}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('Despachada')).toBeDefined();
    });

    act(() => {
      (socketListeners['mision:actualizada'] ?? []).forEach((fn) =>
        fn({
          misionId: 'm1000000-0000-4000-8000-000000000001',
          codigo: 'MIS-2026-0001',
          estado: 'EN_CURSO',
          tipoMision: 'ATENCION_CUADRILLA',
          cuadrillaId: 'c001',
          hito: {
            id: 'hito-acep-1',
            hito: 'MISION_ACEPTADA',
            descripcion: 'Misión Aceptada por Cuadrilla',
            creadoEn: '2026-11-22T17:10:00.000Z',
          },
        })
      );
      (socketListeners['mision:hito_registrado'] ?? []).forEach((fn) =>
        fn(
          crearHitoTimeline(
            'm1000000-0000-4000-8000-000000000001',
            'MISION_ACEPTADA',
            'Misión Aceptada',
            'Misión Aceptada por Cuadrilla',
            {
              id: 'hito-acep-1',
              creadoEn: '2026-11-22T17:10:00.000Z',
              fechaLocal: '22-11-2026',
              horaLocal: '14:10:00',
              fechaHoraChile: '22-11-2026 14:10:00',
            }
          )
        )
      );
    });

    await waitFor(() => {
      expect(screen.getByText('Misión Aceptada')).toBeDefined();
      expect(screen.getByText('En Trabajos de Terreno')).toBeDefined();
    });
  });

  it('estandariza despacho DESPACHADA de patrulla y usa líder de patrulla como fallback en línea de tiempo', async () => {
    const mockMisionPatrulla: MisionDetalleCompleto = {
      ...mockMision,
      id: 'm-patrulla-bitacora-std',
      codigo: 'MIS-2026-0888',
      tipoMision: 'VERIFICACION',
      cuadrilla: null,
      patrulla: {
        id: 'pat-sur',
        nombre: 'Patrulla Sur',
        estado: 'EN_VERIFICACION',
        cuadranteNombre: 'Sur',
        lider: {
          id: 'u-lider-sur',
          nombre: 'Laura Gómez',
          email: 'laura@valdivia.cl',
        },
      },
      bitacoraTiempos: [
        {
          id: 'h-desp',
          hito: 'DESPACHADA',
          descripcion: 'Misión de verificación asignada y despachada a la Patrulla Sur.',
          fecha: '22-11-2026',
          hora: '13:16:55',
          timestamp: '2026-11-22T16:16:55.000Z',
        },
        {
          id: 'h-acep',
          hito: 'MISION_ACEPTADA',
          descripcion: 'Misión Aceptada por Patrulla',
          fecha: '22-11-2026',
          hora: '13:17:31',
          timestamp: '2026-11-22T16:17:31.000Z',
        },
      ],
      reportesTerreno: [],
    };

    vi.spyOn(misionesService, 'obtenerDetalleMision').mockResolvedValueOnce({
      exito: true,
      datos: mockMisionPatrulla,
      mensaje: 'OK',
    });
    vi.mocked(misionesService.obtenerHitosMision).mockResolvedValueOnce({
      exito: true,
      data: [
        crearHitoTimeline(
          'm-patrulla-bitacora-std',
          'DESPACHADA',
          'Patrulla Verificadora Despachada',
          'Misión de verificación asignada y despachada a la Patrulla Sur.',
          {
            creadoEn: '2026-11-22T16:16:55.000Z',
            fechaLocal: '22-11-2026',
            horaLocal: '13:16:55',
            fechaHoraChile: '22-11-2026 13:16:55',
          }
        ),
        crearHitoTimeline(
          'm-patrulla-bitacora-std',
          'MISION_ACEPTADA',
          'Misión Aceptada por Unidad',
          'Misión Aceptada por Patrulla',
          {
            id: 'h-acep',
            creadoEn: '2026-11-22T16:17:31.000Z',
            fechaLocal: '22-11-2026',
            horaLocal: '13:17:31',
            fechaHoraChile: '22-11-2026 13:17:31',
            registradoPorId: 'u-lider-sur',
            registradoPor: {
              id: 'u-lider-sur',
              nombre: 'Laura Gómez',
              email: 'laura@valdivia.cl',
              rolNombre: 'Patrulla',
            },
          }
        ),
      ],
      mensaje: 'OK',
    });

    render(<MisionDetalleModal misionId="m-patrulla-bitacora-std" onCerrar={vi.fn()} />);

    await waitFor(() => {
      expect(screen.getByText('Patrulla Verificadora Despachada')).toBeDefined();
    });

    expect(screen.getByText('Misión Aceptada por Unidad')).toBeDefined();
    expect(screen.getAllByText(/Laura Gómez/).length).toBeGreaterThan(0);
  });

  it('BUG-H25-WEB-04: solo recarga MisionDetalleModal ante asistencia_social:creada si el incidenteId coincide con el de la misión abierta', async () => {
    const spyDetalle = vi
      .spyOn(misionesService, 'obtenerDetalleMision')
      .mockResolvedValue({
        exito: true,
        datos: mockMision,
        mensaje: 'OK',
      });

    render(<MisionDetalleModal misionId={mockMision.id} onCerrar={vi.fn()} />);

    await waitFor(() => {
      expect(spyDetalle).toHaveBeenCalledTimes(1);
      expect(screen.getByText(mockMision.codigo)).toBeDefined();
    });

    await waitFor(() => {
      expect(socketListeners['asistencia_social:creada']?.length ?? 0).toBeGreaterThan(0);
    });

    // Evento de otro incidente distinto: NO debe recargar
    act(() => {
      socketListeners['asistencia_social:creada']?.forEach((cb) =>
        cb({
          id: 'ev-otro',
          incidenteId: 'incidente-ajeno-999',
        })
      );
    });

    expect(spyDetalle).toHaveBeenCalledTimes(1);

    // Evento del mismo incidente de la misión abierta: SÍ debe recargar
    act(() => {
      socketListeners['asistencia_social:creada']?.forEach((cb) =>
        cb({
          id: 'ev-mismo',
          incidenteId: mockMision.incidente!.id,
        })
      );
    });

    await waitFor(() => {
      expect(spyDetalle).toHaveBeenCalledTimes(2);
    });
  });

  it('BUG-H44-WEB-03: incidente:actualizado con SOLICITUD_APOYO mapea requiereCuadrillaAdicional y detalleApoyoRequerido sin marcar cierre', async () => {
    const misionActiva: MisionDetalleCompleto = {
      ...mockMision,
      id: 'm-h44-ws',
      tipoMision: 'ATENCION_CUADRILLA',
      estado: 'EN_CURSO',
      fechaCierre: null,
      reportesTerreno: [],
    };
    vi.spyOn(misionesService, 'obtenerDetalleMision').mockResolvedValueOnce({
      exito: true,
      datos: misionActiva,
      mensaje: 'OK',
    });

    render(<MisionDetalleModal misionId={misionActiva.id} onCerrar={vi.fn()} />);

    await waitFor(() => {
      expect(screen.getByText('En Trabajos de Terreno')).toBeDefined();
    });

    act(() => {
      socketListeners['incidente:actualizado']?.forEach((cb) =>
        cb({
          evento: 'incidente:actualizado',
          datos: {
            id: 'inc-h44',
            nuevoEstado: 'EN_ATENCION',
            reporteTerreno: {
              id: 'rep-apoyo-ws-1',
              misionId: misionActiva.id,
              tipoReporte: 'SOLICITUD_APOYO',
              etiquetaReporte: 'Solicitud de Apoyo Adicional en Terreno',
              requiereApoyoAdicional: true,
              requiereCuadrillaAdicional: true,
              detalleApoyoRequerido: 'Generador eléctrico urgente',
              resumenTecnico: 'Generador eléctrico urgente',
              personasAfectadas: 0,
              evaluador: { id: 'u1', nombre: 'Delegado', email: '' },
              creadoEn: '2026-11-18T16:00:00Z',
            },
          },
        })
      );
    });

    await waitFor(() => {
      expect(screen.getByTestId('detalle-apoyo-reporte-rep-apoyo-ws-1')).toBeDefined();
    });
    expect(screen.getAllByText('Generador eléctrico urgente').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('En Trabajos de Terreno')).toBeDefined();
    expect(screen.queryByText('Completada')).toBeNull();
  });

  it('BUG-H44-WEB-02: renderiza chip Solicitud de Apoyo Adicional en Terreno y oculta "Personas Afectadas: 0" y "Daños Estimados" en MisionReportesSection para SOLICITUD_APOYO', async () => {
    const misionConSolicitudApoyo: MisionDetalleCompleto = {
      ...mockMision,
      id: 'm-h44-bug02',
      codigo: 'MIS-2026-0045',
      tipoMision: 'ATENCION_CUADRILLA',
      estado: 'EN_CURSO',
      fechaCierre: null,
      reportesTerreno: [
        {
          id: 'rep-apoyo-bug02',
          misionId: 'm-h44-bug02',
          tipoReporte: 'SOLICITUD_APOYO',
          etiquetaReporte: null,
          versionReporte: null,
          evaluador: {
            id: 'u-del-02',
            nombre: 'Carlos Rojas',
            email: 'carlos@valdivia.cl',
          },
          resumenTecnico: 'Se requiere camión aljibe de refuerzo',
          accionesRealizadas: null,
          requiereApoyoAdicional: true,
          requiereCuadrillaAdicional: false,
          detalleApoyoRequerido: 'Se requiere camión aljibe de refuerzo',
          danosEstimados: null,
          observaciones: null,
          personasAfectadas: 0,
          detallesEvaluacion: null,
          adjuntos: [],
          creadoEn: '2026-11-23T21:00:00.000Z',
          actualizadoEn: '2026-11-23T21:00:00.000Z',
        },
      ],
    };

    vi.spyOn(misionesService, 'obtenerDetalleMision').mockResolvedValueOnce({
      exito: true,
      datos: misionConSolicitudApoyo,
      mensaje: 'OK',
    });

    render(<MisionDetalleModal misionId="m-h44-bug02" onCerrar={vi.fn()} />);

    await waitFor(() => {
      expect(screen.getByTestId('badge-tipo-solicitud-apoyo-rep-apoyo-bug02')).toBeDefined();
    });

    expect(
      screen.getByTestId('badge-tipo-solicitud-apoyo-rep-apoyo-bug02').textContent
    ).toContain('Solicitud de Apoyo Adicional en Terreno');
    expect(screen.queryByText('Reporte #1 (Inicial)')).toBeNull();
    expect(screen.getByTestId('badge-apoyo-reporte-rep-apoyo-bug02').textContent).toContain(
      'Apoyo Solicitado'
    );
    expect(screen.getByTestId('detalle-apoyo-reporte-rep-apoyo-bug02').textContent).toContain(
      'Se requiere camión aljibe de refuerzo'
    );

    const card = screen.getByTestId('reporte-terreno-card-rep-apoyo-bug02');
    expect(card.textContent).not.toContain('Personas Afectadas');
    expect(card.textContent).not.toContain('Daños Estimados');
    expect(card.textContent).not.toContain('Sin daños mayores reportados');
  });
  it('HU-40: actualiza estado a EN_CURSO, cuadrilla EN_MISION, fechaInicio y agrega hito Asignación Aceptada por Cuadrilla en bitácora con fecha YYYY-MM-DD', async () => {
    const misionDespachada: MisionDetalleCompleto = {
      ...mockMision,
      id: '70000000-0000-4000-8000-000000000001',
      codigo: 'MIS-2026-0005',
      tipoMision: 'ATENCION_CUADRILLA',
      estado: 'DESPACHADA',
      fechaInicio: null,
      patrulla: null,
      incidente: mockMision.incidente
        ? {
            ...mockMision.incidente,
            estado: 'VERIFICANDO',
          }
        : null,
      cuadrilla: {
        id: '50000000-0000-4000-8000-000000000001',
        nombre: 'Cuadrilla Vías y Canales 1',
        estado: 'DISPONIBLE',
        cuadranteNombre: 'Norte',
        delegado: {
          id: 'd0000000-0000-4000-8000-000000000001',
          nombre: 'Andrés Morales',
          email: 'andres@valdivia.cl',
        },
        integrantes: [],
        recursos: [],
      },
      bitacoraTiempos: [
        {
          id: 'h-desp-1',
          hito: 'MISION_DESPACHADA',
          fecha: '2026-11-22',
          hora: '13:30:00',
          timestamp: '2026-11-22T13:30:00.000Z',
          descripcion: 'Cuadrilla despachada al sector',
        },
      ],
    };

    vi.spyOn(misionesService, 'obtenerDetalleMision').mockResolvedValueOnce({
      exito: true,
      datos: misionDespachada,
      mensaje: 'OK',
    });
    vi.mocked(misionesService.obtenerHitosMision).mockResolvedValueOnce({
      exito: true,
      data: [
        crearHitoTimeline(
          '70000000-0000-4000-8000-000000000001',
          'MISION_DESPACHADA',
          'Despacho',
          'Cuadrilla despachada al sector'
        ),
      ],
      mensaje: 'OK',
    });

    render(
      <MisionDetalleModal
        misionId="70000000-0000-4000-8000-000000000001"
        onCerrar={vi.fn()}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('Despachada')).toBeDefined();
    });

    const misionHandlers = socketListeners['mision:actualizada'] ?? [];
    expect(misionHandlers.length).toBeGreaterThan(0);

    act(() => {
      misionHandlers.forEach((fn) =>
        fn({
          misionId: '70000000-0000-4000-8000-000000000001',
          codigo: 'MIS-2026-0005',
          estado: 'EN_CURSO',
          tipoMision: 'ATENCION_CUADRILLA',
          cuadrillaId: '50000000-0000-4000-8000-000000000001',
          cuadrillaNombre: 'Cuadrilla Vías y Canales 1',
          incidenteId: 'i001',
          incidenteCodigo: 'INC-2026-0042',
          prioridad: 'ALTA',
          fechaInicio: '2026-11-22T14:00:00.000Z',
          hito: {
            id: '80000000-0000-4000-8000-000000000010',
            hito: 'MISION_ACEPTADA',
            descripcion: 'Asignación Aceptada por Cuadrilla',
            registradoPorId: 'd0000000-0000-4000-8000-000000000001',
            creadoEn: '2026-11-22T14:00:00.000Z',
          },
          actualizadoEn: '2026-11-22T14:00:00.000Z',
        })
      );
    });

    act(() => {
      (socketListeners['mision:hito_registrado'] ?? []).forEach((fn) =>
        fn(
          crearHitoTimeline(
            '70000000-0000-4000-8000-000000000001',
            'MISION_ACEPTADA',
            'Asignación Aceptada por Cuadrilla',
            'Hito de aceptación de la cuadrilla',
            {
              id: 'hito-acep-2',
              fechaLocal: '22-11-2026',
              horaLocal: '14:00:00',
              fechaHoraChile: '22-11-2026 14:00:00',
            }
          )
        )
      );
    });

    await waitFor(() => {
      expect(screen.getByText('En Trabajos de Terreno')).toBeDefined();
      expect(screen.getByText('Asignación Aceptada por Cuadrilla')).toBeDefined();
      expect(screen.getByTestId('mision-timeline-section')).toHaveTextContent('2');
    });
    expect(screen.getAllByText(/En misión/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/En atención/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/22\/11\/2026|2026-11-22|22-11-2026/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/11:00:00|14:00:00/).length).toBeGreaterThan(0);
    expect(screen.getByText(/Línea de Tiempo Operativa/i)).toBeDefined();
  });

  it('BUG-INT-39: recarga el detalle tras cierre de cuadrilla sin depender de updater síncrono y re-suscribe mision:{id} vía roomManager al reconectar', async () => {
    const obtenerSpy = vi
      .spyOn(misionesService, 'obtenerDetalleMision')
      .mockResolvedValueOnce({
        exito: true,
        datos: mockMision,
        mensaje: 'OK',
      })
      .mockResolvedValueOnce({
        exito: true,
        datos: {
          ...mockMision,
          estado: 'COMPLETADA',
          fechaCierre: '2026-12-10T16:00:00.000Z',
        },
        mensaje: 'OK',
      });

    render(<MisionDetalleModal misionId={mockMision.id} onCerrar={vi.fn()} />);

    await waitFor(() => {
      expect(screen.getByText('MIS-2026-0001')).toBeDefined();
    });

    const misionRoom = `mision:${mockMision.id}`;
    mockSocket.emit.mockClear();

    // Simular reconexión Socket.io: roomManager debe re-unir la sala de la misión
    act(() => {
      (socketListeners['connect'] ?? []).forEach((fn) => fn());
    });

    expect(mockSocket.emit).toHaveBeenCalledWith('join', misionRoom);
    expect(mockSocket.emit).toHaveBeenCalledWith('unirse', misionRoom);

    // Simular evento incidente:actualizado con reporte de cierre de cuadrilla
    await act(async () => {
      (socketListeners['incidente:actualizado'] ?? []).forEach((fn) =>
        fn({
          datos: {
            id: mockMision.incidente?.id,
            nuevoEstado: 'RESUELTO',
            reporteTerreno: {
              id: 'rep-cierre-cuad-39',
              misionId: mockMision.id,
              tipoReporte: 'REPORTE_CUADRILLA',
              resumenFaenas: 'Despeje integral completado.',
              horasHombre: 3.5,
              creadoEn: '2026-12-10T16:00:00.000Z',
            },
          },
        })
      );
    });

    await waitFor(() => {
      expect(obtenerSpy).toHaveBeenCalledTimes(2);
    });
  });


  describe('MisionDetalleModal — H24 informe final, alerta social y REPORTE_CUADRILLA', () => {
  it('muestra la alerta social, campos del informe final y ejecuta derivación H25', async () => {
    const onVerIncidente = vi.fn();
    const misionFinalizada: MisionDetalleCompleto = {
      ...mockMision,
      estado: 'COMPLETADA',
      fechaCierre: '2026-11-02T12:30:00.000Z',
      reportesTerreno: [
        {
          ...mockMision.reportesTerreno[0],
          tipoReporte: 'VERIFICACION_CIERRE',
          dictamen: 'REQUIERE_CUADRILLA',
          requiereApoyoAdicional: true,
          requiereAsistenciaSocial: true,
          personasAfectadas: 4,
          estadoTerreno: 'CRITICO',
          accionesRealizadas: 'Evacuación preventiva y contención de aguas.',
          danosEstimados: 'Dos viviendas con daño moderado.',
          observaciones: 'Acceso restringido por calle anegada.',
        },
      ],
    };

    vi.spyOn(misionesService, 'obtenerDetalleMision').mockResolvedValueOnce({
      exito: true,
      datos: misionFinalizada,
      mensaje: 'Detalle obtenido.',
    });

    render(
      <MisionDetalleModal
        misionId="m1000000-0000-4000-8000-000000000001"
        onCerrar={vi.fn()}
        onVerIncidente={onVerIncidente}
      />
    );

    await waitFor(() => {
      expect(screen.getByTestId('alerta-seguimiento-social-h24')).toBeDefined();
    });

    expect(screen.getByText(/4 persona\(s\) damnificada\(s\)/i)).toBeDefined();
    expect(screen.getByText(/requiere apoyo adicional/i)).toBeDefined();
    expect(screen.getByText(/requiere levantamiento de Ficha FIBE/i)).toBeDefined();
    expect(screen.getByText('Acciones Realizadas en Terreno:')).toBeDefined();
    expect(screen.getByText('Evacuación preventiva y contención de aguas.')).toBeDefined();
    expect(screen.getByText('Observaciones Generales:')).toBeDefined();
    expect(screen.getByText('Acceso restringido por calle anegada.')).toBeDefined();

    fireEvent.click(screen.getByRole('button', { name: /Ver incidente y derivar/i }));
    expect(onVerIncidente).toHaveBeenCalledWith(mockMision.incidente?.id);
  });

  it('no muestra alerta social sin damnificados ni apoyo/FIBE', async () => {
    const misionSinAlerta: MisionDetalleCompleto = {
      ...mockMision,
      estado: 'COMPLETADA',
      fechaCierre: '2026-11-02T12:30:00.000Z',
      reportesTerreno: [
        {
          ...mockMision.reportesTerreno[0],
          tipoReporte: 'VERIFICACION_CIERRE',
          dictamen: 'REQUIERE_CUADRILLA',
          requiereApoyoAdicional: false,
          requiereAsistenciaSocial: false,
          personasAfectadas: 0,
          estadoTerreno: 'ESTABLE',
        },
      ],
    };

    vi.spyOn(misionesService, 'obtenerDetalleMision').mockResolvedValueOnce({
      exito: true,
      datos: misionSinAlerta,
      mensaje: 'Detalle obtenido.',
    });

    render(
      <MisionDetalleModal
        misionId="m1000000-0000-4000-8000-000000000001"
        onCerrar={vi.fn()}
      />
    );

    await waitFor(() => expect(screen.getByText('MIS-2026-0001')).toBeDefined());
    expect(screen.queryByTestId('alerta-seguimiento-social-h24')).toBeNull();
  });

  it('REPORTE_CUADRILLA muestra personas afectadas y acciones realizadas aunque coincidan con el resumen', async () => {
    const resumen = 'Desobstrucción de colector y evacuación de aguas completada.';
    const misionCuadrilla: MisionDetalleCompleto = {
      ...mockMision,
      tipoMision: 'ATENCION_CUADRILLA',
      estado: 'COMPLETADA',
      fechaCierre: '2026-11-02T12:30:00.000Z',
      reportesTerreno: [
        {
          ...mockMision.reportesTerreno[0],
          tipoReporte: 'REPORTE_CUADRILLA',
          resumenTecnico: resumen,
          resumenFaenas: resumen,
          accionesRealizadas: resumen,
          personasAfectadas: 4,
          estadoTerreno: 'CRITICO',
          danosEstimados: 'Anegamiento de primer nivel.',
          observaciones: 'Derivar a Asistencia Social.',
        },
      ],
    };

    vi.spyOn(misionesService, 'obtenerDetalleMision').mockResolvedValueOnce({
      exito: true,
      datos: misionCuadrilla,
      mensaje: 'Detalle obtenido.',
    });

    render(
      <MisionDetalleModal
        misionId="m1000000-0000-4000-8000-000000000001"
        onCerrar={vi.fn()}
      />
    );

    await waitFor(() => {
      expect(screen.getByTestId('personas-afectadas-cuadrilla-rep001')).toBeDefined();
    });
    expect(screen.getByTestId('personas-afectadas-cuadrilla-rep001').textContent).toContain('4');
    expect(screen.getByText('Acciones Realizadas en Terreno:')).toBeDefined();
    expect(screen.getAllByText(resumen).length).toBeGreaterThanOrEqual(2);
  });

  it('formatea enum crudo en título sincronizado de VERIFICACION, muestra contextos ATP/Recuperación y omite ceros y subtítulos duplicados', async () => {
    const misionUnificada: MisionDetalleCompleto = {
      ...mockMision,
      id: 'm-modal-unificada',
      codigo: 'MIS-2026-9902',
      tipoMision: 'VERIFICACION',
      incidente: {
        ...mockMision.incidente!,
        codigo: 'INC-2026-777',
        tipoAfectacion: 'CAIDA_ARBOL',
      },
      eventoAtp: {
        id: 'atp-99',
        codigo: 'ATP-2026-099',
        nombre: 'Temporal de Viento',
        nivelAlerta: 'ROJA',
        estado: 'ACTIVO',
      },
      recuperacion: {
        id: 'rec-99',
        codigo: 'REC-2026-099',
        nombre: 'Despeje Arbolado Costanera',
        estado: 'EN_EJECUCION',
        sector: 'Costanera',
        recursos: [],
        reportePatrulla: null,
      },
      adjuntos: [
        {
          id: 'adj-modal-dir',
          nombreArchivo: 'foto_directa.jpg',
          url: '/uploads/foto_directa.jpg',
          tipoMime: 'image/jpeg',
          tamanoBytes: 24000,
          creadoEn: '2026-11-02T12:00:00.000Z',
        },
      ],
      reportesTerreno: [
        {
          ...mockMision.reportesTerreno[0],
          id: 'rep-eval-ceros',
          tipoReporte: 'EVALUACION_PRIORIDAD',
          versionReporte: 1,
          esRectificacion: false,
          personasAfectadas: 4,
          detallesEvaluacion: {
            nucleoFamiliarTotal: 4,
            familiasAfectadas: 1,
            cantidadNinos: 2,
            cantidadAdultosMayores: 0,
            personasDiscapacitadas: 0,
            personasElectrodependientes: 0,
            mascotasAfectadas: 0,
            nivelCompromisoVivienda: 'LEVE',
            viviendasAfectadas: 1,
          },
          adjuntos: [],
        },
      ],
    };

    vi.spyOn(misionesService, 'obtenerDetalleMision').mockResolvedValueOnce({
      exito: true,
      datos: misionUnificada,
      mensaje: 'OK',
    });

    render(<MisionDetalleModal misionId="m-modal-unificada" onCerrar={vi.fn()} />);

    await waitFor(() => {
      expect(screen.getByText('Verificación: Caída de Árbol - INC-2026-777')).toBeDefined();
    });
    expect(screen.queryByText(/CAIDA_ARBOL/)).toBeNull();

    // Contextos asociados visibles también en el Modal
    expect(screen.getByTestId('drawer-evento-atp-section')).toHaveTextContent('ATP-2026-099');
    expect(screen.getByTestId('drawer-recuperacion-section')).toHaveTextContent(
      'Despeje Arbolado Costanera'
    );

    // Consolidado demográfico omite contadores en 0 y conserva > 0
    const desglose = screen.getByTestId('desglose-evaluacion-terreno-rep-eval-ceros');
    expect(desglose.textContent).toContain('Niños, Niñas y Adolescentes');
    expect(desglose.textContent).not.toContain('Adultos Mayores');
    expect(desglose.textContent).not.toContain('Electrodependientes');
    expect(desglose.textContent).not.toContain('Mascotas Afectadas');

    // Evidencias directas sin subtítulo duplicado
    expect(screen.getByText('Evidencias de la Misión (1)')).toBeDefined();
    expect(screen.queryByText(/Evidencias y Documentación en Terreno/i)).toBeNull();
  });
});
});
