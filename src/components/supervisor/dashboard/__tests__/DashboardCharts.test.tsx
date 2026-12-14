import React from 'react';
import '@testing-library/jest-dom/vitest';
import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { DashboardKpiGrid } from '../DashboardKpiGrid';
import { DashboardSkeleton } from '../DashboardSkeleton';
import { IncidentesMensualesChart } from '../IncidentesMensualesChart';
import { IncidentesTipologiaChart } from '../IncidentesTipologiaChart';
import { TiemposDelegacionChart } from '../TiemposDelegacionChart';
import { InventarioConsumoPanel } from '../InventarioConsumoPanel';
import type { DashboardEstadisticasData } from '@/types/dashboard';

const DATOS_MOCK: DashboardEstadisticasData = {
  filtrosAplicados: {
    periodo: 'trimestre',
    fechaDesde: '2026-10-01',
    fechaHasta: '2026-12-07',
    zonaHoraria: 'America/Santiago',
    delegacionId: null,
    estado: null,
    eventoAtpId: null,
    busqueda: null,
  },
  kpis: {
    totalIncidentes: 25,
    incidentesActivos: 1,
    incidentesResueltos: 22,
    incidentesNoAbordables: 2,
    tasaResolucionPorcentaje: 88,
    misionesTotales: 32,
    misionesCompletadas: 22,
    tiempoPromedioRespuestaMin: 22,
    tiempoPromedioResolucionMin: 185,
    consumoInventarioPorcentaje: 55,
    recursosBajoStockTotal: 1,
  },
  inventario: {
    totalRecursos: 12,
    totalUnidadesInventario: 200,
    totalUnidadesEnUso: 110,
    totalUnidadesDisponible: 90,
    porcentajeConsumo: 55,
    porEstado: {
      DISPONIBLE: 8,
      ASIGNADO: 3,
      BAJO_STOCK: 1,
      EN_MANTENCION: 0,
      NO_DISPONIBLE: 0,
    },
    consumoPorDelegacion: [
      {
        delegacionId: 'del-1',
        delegacionNombre: 'Delegación Municipal Norte',
        totalRecursos: 6,
        unidadesInventario: 100,
        unidadesEnUso: 70,
        unidadesDisponible: 30,
        porcentajeConsumo: 70,
        recursosBajoStock: 1,
      },
    ],
    alertasBajoStock: [
      {
        id: 'rec-1',
        nombre: 'Sacos de Arena',
        esIndividual: false,
        delegacionId: 'del-1',
        delegacionNombre: 'Delegación Municipal Norte',
        cantidadInventario: 50,
        cantidadEnUso: 42,
        cantidadDisponible: 8,
        cantidadMinima: 10,
        porcentajeUso: 84,
        estadoOperativo: 'BAJO_STOCK',
      },
    ],
  },
  incidentesMensuales: [
    {
      mes: '2026-10',
      etiqueta: 'Oct 2026',
      total: 10,
      porEstado: {
        REPORTADO: 1,
        VERIFICANDO: 1,
        EN_ATENCION: 2,
        RESUELTO: 6,
        NO_ABORDABLE: 0,
      },
      porTipologia: [{ tipologia: 'Inundación', cantidad: 6 }],
    },
    {
      mes: '2026-11',
      etiqueta: 'Nov 2026',
      total: 15,
      porEstado: {
        REPORTADO: 1,
        VERIFICANDO: 1,
        EN_ATENCION: 1,
        RESUELTO: 10,
        NO_ABORDABLE: 2,
      },
      porTipologia: [{ tipologia: 'Inundación', cantidad: 9 }],
    },
  ],
  incidentesPorEstado: {
    REPORTADO: 2,
    VERIFICANDO: 2,
    EN_ATENCION: 3,
    RESUELTO: 16,
    NO_ABORDABLE: 2,
  },
  incidentesPorTipologia: [
    { tipoIncidenteId: 't-1', tipologia: 'Inundación', total: 15, porcentaje: 60 },
    { tipoIncidenteId: 't-2', tipologia: 'Caída de árbol', total: 10, porcentaje: 40 },
  ],
  tiemposPorDelegacion: [
    {
      delegacionId: 'del-1',
      delegacionCodigo: 'DEL_NORTE',
      delegacionNombre: 'Delegación Municipal Norte',
      totalIncidentes: 15,
      incidentesConRespuesta: 14,
      incidentesResueltos: 10,
      tiempoPromedioRespuestaMin: 18,
      tiempoPromedioResolucionMin: 150,
    },
  ],
  actualizadoEn: '2026-12-07T18:00:00.000Z',
};

describe('Componentes visuales del Dashboard Estadístico (H45)', () => {
  it('renderiza las 5 tarjetas KPI sin exponer enums técnicos como BAJO_STOCK', () => {
    const { container } = render(
      <DashboardKpiGrid kpis={DATOS_MOCK.kpis} inventario={DATOS_MOCK.inventario} />
    );

    expect(screen.getByText('Total Incidentes')).toBeInTheDocument();
    expect(screen.getByText('1 activo · 22 resueltos (88%)')).toBeInTheDocument();
    expect(screen.getByText('55%')).toBeInTheDocument();
    expect(screen.getByText('22 min')).toBeInTheDocument();
    expect(screen.getByText('3 h 05 min')).toBeInTheDocument();
    expect(container.textContent).not.toContain('BAJO_STOCK');
  });

  it('permite alternar Por estado / Por tipología, usar vista de 1 mes y cross-filtering', () => {
    const onSeleccionarEstado = vi.fn();
    const onCambiarATrimestre = vi.fn();

    render(
      <IncidentesMensualesChart
        meses={[DATOS_MOCK.incidentesMensuales[0]]}
        onSeleccionarEstado={onSeleccionarEstado}
        onCambiarATrimestre={onCambiarATrimestre}
      />
    );

    // En modo 1 mes aparece el desglose y el botón Ver últimos 3 meses
    expect(screen.getByText('Desglose de Oct 2026')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Ver últimos 3 meses/i }));
    expect(onCambiarATrimestre).toHaveBeenCalledTimes(1);

    // Cross-filtering al pulsar en un estado de la leyenda
    fireEvent.click(screen.getByRole('button', { name: 'Resuelto' }));
    expect(onSeleccionarEstado).toHaveBeenCalledWith('RESUELTO');

    // Cambiar a Por tipología
    fireEvent.click(screen.getByRole('button', { name: 'Por tipología' }));
    expect(screen.getByText('Incidentes Mensuales por Tipología')).toBeInTheDocument();
  });

  it('renderiza tipologías con resumen predominante y tiempos por delegación interactivos', () => {
    const onSeleccionarDelegacion = vi.fn();

    render(
      <>
        <IncidentesTipologiaChart tipologias={DATOS_MOCK.incidentesPorTipologia} />
        <TiemposDelegacionChart
          delegaciones={DATOS_MOCK.tiemposPorDelegacion}
          onSeleccionarDelegacion={onSeleccionarDelegacion}
        />
      </>
    );

    expect(screen.getByText(/Predominante:/i)).toBeInTheDocument();
    expect(screen.getByText('Inundación (60%)')).toBeInTheDocument();

    // Abreviación de "Delegación Municipal Norte" -> "Norte"
    const celdasNorte = screen.getAllByText('Norte');
    expect(celdasNorte.length).toBeGreaterThan(0);

    fireEvent.click(celdasNorte[celdasNorte.length - 1]);
    expect(onSeleccionarDelegacion).toHaveBeenCalledWith('del-1');
  });

  it('renderiza InventarioConsumoPanel con pestañas Alertas / Por delegación sin BAJO_STOCK', () => {
    const { container } = render(
      <InventarioConsumoPanel inventario={DATOS_MOCK.inventario} />
    );

    expect(container.textContent).not.toContain('BAJO_STOCK');
    expect(screen.getByText('Sacos de Arena')).toBeInTheDocument();
    expect(screen.getByText('Norte')).toBeInTheDocument();
    expect(screen.getByText('8 / 10')).toBeInTheDocument();
    expect(screen.getByText('Bajo Stock')).toBeInTheDocument();

    // Cambiar a vista Por delegación
    fireEvent.click(screen.getByRole('button', { name: 'Por delegación' }));
    expect(screen.getByText('Consumo de inventario por delegación')).toBeInTheDocument();
    expect(screen.getByText('70% (70/100 u.)')).toBeInTheDocument();
  });

  it('muestra EmptyState en los gráficos cuando no existen incidentes ni recursos', () => {
    const onLimpiar = vi.fn();
    render(
      <>
        <IncidentesMensualesChart meses={[]} onLimpiarFiltros={onLimpiar} />
        <IncidentesTipologiaChart tipologias={[]} onLimpiarFiltros={onLimpiar} />
        <TiemposDelegacionChart delegaciones={[]} onLimpiarFiltros={onLimpiar} />
      </>
    );

    expect(screen.getByText('Sin incidentes en el período')).toBeInTheDocument();
    expect(screen.getByText('Sin tipologías registradas')).toBeInTheDocument();
    expect(screen.getByText('Sin métricas de tiempo')).toBeInTheDocument();
  });

  it('BUG-H45-WEB-01: consolida tipologías duplicadas en ambos gráficos y agrupa excedentes en "Otras"', () => {
    const mesMixto = {
      mes: '2026-09',
      etiqueta: 'Sep 2026',
      total: 15,
      porEstado: {
        REPORTADO: 2,
        VERIFICANDO: 2,
        EN_ATENCION: 3,
        RESUELTO: 8,
        NO_ABORDABLE: 0,
      },
      porTipologia: [
        { tipologia: 'Anegamiento', cantidad: 5 },
        { tipologia: 'Anegamiento', cantidad: 1 },
        { tipologia: 'Inundación', cantidad: 3 },
        { tipologia: 'inundación', cantidad: 1 },
        { tipologia: 'Caída de árbol', cantidad: 2 },
        { tipologia: 'Deslizamiento', cantidad: 1 },
        { tipologia: 'Corte de ruta', cantidad: 1 },
        { tipologia: 'Corte de energía', cantidad: 1 },
      ],
    };

    const tipologiasLargas = [
      { tipoIncidenteId: '1', tipologia: 'Inundación', total: 16, porcentaje: 40 },
      { tipoIncidenteId: null, tipologia: 'Inundación', total: 4, porcentaje: 10 },
      { tipoIncidenteId: '2', tipologia: 'Anegamiento', total: 6, porcentaje: 15 },
      { tipoIncidenteId: '3', tipologia: 'Caída de árbol', total: 4, porcentaje: 10 },
      { tipoIncidenteId: '4', tipologia: 'Deslizamiento', total: 2, porcentaje: 5 },
      { tipoIncidenteId: '5', tipologia: 'Corte de ruta', total: 2, porcentaje: 5 },
      { tipoIncidenteId: '6', tipologia: 'Corte de energía', total: 2, porcentaje: 5 },
      { tipoIncidenteId: '7', tipologia: 'Incendio estructural', total: 2, porcentaje: 5 },
      { tipoIncidenteId: '8', tipologia: 'Voladura de techo', total: 1, porcentaje: 2.5 },
      { tipoIncidenteId: '9', tipologia: 'Socavón', total: 1, porcentaje: 2.5 },
    ];

    render(
      <>
        <IncidentesMensualesChart meses={[mesMixto]} />
        <IncidentesTipologiaChart tipologias={tipologiasLargas} />
      </>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Por tipología' }));
    expect(screen.getAllByText('Otras').length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText('Inundación (50%)')).toBeInTheDocument();
  });

  it('BUG-H45-WEB-05: actualiza aria-label/cursor, evita ticks Y duplicados con maxTotal=1 y soporta teclado en SVG/tabla', () => {
    const onSeleccionarEstado = vi.fn();
    const onSeleccionarDelegacion = vi.fn();

    const mesUnitario = {
      mes: '2026-12',
      etiqueta: 'Dic 2026',
      total: 1,
      porEstado: {
        REPORTADO: 1,
        VERIFICANDO: 0,
        EN_ATENCION: 0,
        RESUELTO: 0,
        NO_ABORDABLE: 0,
      },
      porTipologia: [{ tipologia: 'Inundación', cantidad: 1 }],
    };

    const { container } = render(
      <>
        <DashboardSkeleton />
        <InventarioConsumoPanel inventario={DATOS_MOCK.inventario} />
        <IncidentesMensualesChart
          meses={[mesUnitario]}
          onSeleccionarEstado={onSeleccionarEstado}
        />
        <TiemposDelegacionChart
          delegaciones={DATOS_MOCK.tiemposPorDelegacion}
          onSeleccionarDelegacion={onSeleccionarDelegacion}
        />
      </>
    );

    // No deben quedar estilos inline estáticos de maquetación en skeleton / panel de inventario
    expect(screen.getByTestId('dashboard-skeleton').getAttribute('style')).toBeNull();
    const svgInventario = screen.getByRole('img', {
      name: /Distribución proporcional de recursos/i,
    });
    expect(svgInventario.getAttribute('style')).toBeNull();

    // Ticks del eje Y con maxTotal = 1 deben ser [0, 1] sin duplicar '1'
    const svgMensual = screen.getByRole('img', {
      name: /incidentes mensuales por estado/i,
    });
    const textosEjeY = Array.from(svgMensual.querySelectorAll('text')).map(
      (n) => n.textContent
    );
    expect(textosEjeY.filter((t) => t === '1')).toHaveLength(2); // 1 del eje Y + 1 del total arriba de la barra

    // Activación por teclado en barra de estado
    const barraEstado = container.querySelector('rect[role="button"]');
    expect(barraEstado).not.toBeNull();
    fireEvent.keyDown(barraEstado!, { key: 'Enter' });
    expect(onSeleccionarEstado).toHaveBeenCalledWith('REPORTADO');

    // Al cambiar a Por tipología, cambia aria-label y desaparece role="button" de los rect
    fireEvent.click(screen.getByRole('button', { name: 'Por tipología' }));
    expect(
      screen.getByRole('img', { name: /incidentes mensuales por tipología/i })
    ).toBeInTheDocument();
    expect(container.querySelectorAll('rect[role="button"]').length).toBe(0);

    // Activación por teclado en fila y grupo SVG de TiemposDelegacionChart
    const filaDelegacion = screen.getByRole('button', {
      name: /Filtrar por Delegación Municipal Norte/i,
    });
    fireEvent.keyDown(filaDelegacion, { key: ' ' });
    expect(onSeleccionarDelegacion).toHaveBeenCalledWith('del-1');
  });
});
