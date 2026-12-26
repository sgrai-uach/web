'use client';

import React, { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CalendarRange,
  Compass,
  FileDown,
  Inbox,
  RotateCw,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { usePuedeExportarSenapred } from '@/hooks/usePuedeExportarSenapred';
import { useFiltrosSupervisor } from '@/hooks/useFiltrosSupervisor';
import { useDashboardEstadisticas } from '@/hooks/useDashboardEstadisticas';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import PageTitleCard from '@/components/common/PageTitleCard';
import AccesoDenegadoState from '@/components/common/AccesoDenegadoState';
import EmptyState from '@/components/common/EmptyState';
import { SegmentedButtonGroup } from '@/components/common/filters';
import Chip from '@/components/ui/Chip';
import Button from '@/components/ui/Button';
import { BarraFiltrosSupervisor } from '@/components/supervisor/BarraFiltrosSupervisor';
import { DashboardKpiGrid } from '@/components/supervisor/dashboard/DashboardKpiGrid';
import { IncidentesMensualesChart } from '@/components/supervisor/dashboard/IncidentesMensualesChart';
import { IncidentesTipologiaChart } from '@/components/supervisor/dashboard/IncidentesTipologiaChart';
import { TiemposCuadranteChart } from '@/components/supervisor/dashboard/TiemposCuadranteChart';
import { InventarioConsumoPanel } from '@/components/supervisor/dashboard/InventarioConsumoPanel';
import { DashboardSkeleton } from '@/components/supervisor/dashboard/DashboardSkeleton';
import { OPCIONES_ESTADO_INCIDENTES_SUPERVISOR } from '@/types/supervisorFiltros';
import {
  OPCIONES_PERIODO_DASHBOARD,
  PeriodoDashboardEnum,
  calcularRangoPresetDashboard,
  detectarPresetDesdeFechas,
  formatearFechaCortaChile,
  obtenerFechaHoyChile,
  validarRangoFechasDashboard,
  type FiltrosDashboardConsulta,
} from '@/types/dashboard';
import styles from '@/components/supervisor/dashboard/DashboardEstadistico.module.css';
import { formatearFechaHoraChile } from '@/lib/utils/timeUtils';

const ESTADOS_INCIDENTE_PERMITIDOS = OPCIONES_ESTADO_INCIDENTES_SUPERVISOR.map(
  (op) => op.valor
);

function DashboardEstadisticoContenido() {
  const { usuario, cargando: cargandoAuth, tienePermiso } = useAuth();
  const esAdmin =
    usuario?.rolNombre?.trim().toLowerCase() === 'administrador' ||
    usuario?.rolCodigo?.trim().toUpperCase() === 'ADMIN';
  const puedeLeerDashboard =
    !cargandoAuth && (esAdmin || tienePermiso('dashboard:estadisticas:leer'));
  const puedeExportarSenapred = usePuedeExportarSenapred();

  const {
    filtros: filtrosSupervisor,
    filtrosAplicados,
    actualizarFiltro,
    actualizarFiltros,
    limpiarFiltros,
    construirHrefConFiltros,
  } = useFiltrosSupervisor({
    vista: 'dashboard',
    estadosPermitidos: ESTADOS_INCIDENTE_PERMITIDOS,
  });

  const [expandirFiltrosSenal, setExpandirFiltrosSenal] = useState(0);
  const [modoPersonalizadoForzado, setModoPersonalizadoForzado] = useState(false);

  const errorRangoDashboard = useMemo(
    () =>
      validarRangoFechasDashboard(
        filtrosAplicados.fechaDesde,
        filtrosAplicados.fechaHasta
      ),
    [filtrosAplicados.fechaDesde, filtrosAplicados.fechaHasta]
  );

  const presetActivo = useMemo(
    () =>
      detectarPresetDesdeFechas(
        filtrosAplicados.fechaDesde,
        filtrosAplicados.fechaHasta
      ),
    [filtrosAplicados.fechaDesde, filtrosAplicados.fechaHasta]
  );

  const filtrosConsulta: FiltrosDashboardConsulta = useMemo(() => {
    const rangoDefecto =
      !filtrosAplicados.fechaDesde && !filtrosAplicados.fechaHasta
        ? { periodo: PeriodoDashboardEnum.MES_ACTUAL }
        : { periodo: presetActivo };

    return {
      ...rangoDefecto,
      cuadranteId: filtrosAplicados.cuadranteId || undefined,
      estado: filtrosAplicados.estado || undefined,
      fechaDesde: filtrosAplicados.fechaDesde || undefined,
      fechaHasta: filtrosAplicados.fechaHasta || undefined,
      eventoAtpId: filtrosAplicados.eventoAtpId || undefined,
      busqueda: filtrosAplicados.busqueda || undefined,
    };
  }, [filtrosAplicados, presetActivo]);

  const { estadisticas, cargando, error, codigoError, recargar } =
    useDashboardEstadisticas(
      usuario?.id,
      puedeLeerDashboard && !errorRangoDashboard,
      filtrosConsulta
    );

  useEffect(() => {
    if (expandirFiltrosSenal === 0 || typeof document === 'undefined') {
      return;
    }
    const inputDesde = document.getElementById('supervisor-dashboard-fecha-desde');
    inputDesde?.focus();
  }, [expandirFiltrosSenal]);

  const manejarCambioPreset = useCallback(
    (nuevoPreset: PeriodoDashboardEnum) => {
      if (nuevoPreset === PeriodoDashboardEnum.PERSONALIZADO) {
        setModoPersonalizadoForzado(true);
        setExpandirFiltrosSenal((prev) => prev + 1);
        if (filtrosAplicados.fechaDesde && !filtrosAplicados.fechaHasta) {
          const hoy = obtenerFechaHoyChile();
          if (filtrosAplicados.fechaDesde <= hoy) {
            actualizarFiltro('fechaHasta', hoy);
          }
        }
        return;
      }

      setModoPersonalizadoForzado(false);
      const rango = calcularRangoPresetDashboard(nuevoPreset);
      actualizarFiltros({
        fechaDesde: rango.fechaDesde,
        fechaHasta: rango.fechaHasta,
      });
    },
    [
      actualizarFiltro,
      actualizarFiltros,
      filtrosAplicados.fechaDesde,
      filtrosAplicados.fechaHasta,
    ]
  );

  const manejarLimpiarFiltros = useCallback(() => {
    setModoPersonalizadoForzado(false);
    limpiarFiltros();
  }, [limpiarFiltros]);

  if (cargandoAuth) {
    return (
      <div className={styles.pageContainer}>
        <div className={styles.loadingAuthState} role="status">
          Verificando permisos de supervisión estratégica...
        </div>
      </div>
    );
  }

  if ((!esAdmin && !tienePermiso('dashboard:estadisticas:leer')) || codigoError === 403) {
    return (
      <div className={styles.pageContainer}>
        <AccesoDenegadoState
          rolUsuario={usuario?.rolNombre}
          modulo="el Dashboard Estadístico de Gestión"
          permisoRequerido="dashboard:estadisticas:leer"
          botonVolverHref="/gestion"
          botonVolverTexto="Volver al Portal de Gestión"
        />
      </div>
    );
  }

  const sinDatosGlobales =
    estadisticas !== null &&
    estadisticas.kpis.totalIncidentes === 0 &&
    estadisticas.inventario.totalRecursos === 0;

  return (
    <div className={styles.pageContainer}>
      <Breadcrumbs
        items={[
          { label: 'Gestión', href: '/gestion' },
          { label: 'Supervisión', href: '/gestion' },
          { label: 'Dashboard Estadístico' },
        ]}
      />

      <PageTitleCard
        title="Dashboard Estadístico de Gestión"
        badge={
          <Chip variant="solid-teal" size="md">
            Solo lectura
          </Chip>
        }
        description="Monitoreo analítico de consumo de inventario municipal, evolución mensual de incidentes por tipología/estado y tiempos promedio de respuesta por cuadrante."
        actionSlot={
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            <Button
              variant="outline"
              size="sm"
              href={construirHrefConFiltros('/gestion/supervisor/misiones')}
              icon={<Compass size={14} />}
            >
              Ver misiones del período
            </Button>
            {puedeExportarSenapred && (
              <Button
                variant="secondary"
                size="sm"
                href={construirHrefConFiltros('/gestion/reportes')}
                icon={<FileDown size={14} />}
              >
                Exportar Informe ALFA
              </Button>
            )}
          </div>
        }
      />

      <BarraFiltrosSupervisor
        vista="dashboard"
        titulo="Filtros del Dashboard Estadístico"
        filtros={filtrosSupervisor}
        onCambioFiltro={actualizarFiltro}
        onLimpiarFiltros={manejarLimpiarFiltros}
        opcionesEstado={OPCIONES_ESTADO_INCIDENTES_SUPERVISOR}
        errorRangoFechas={errorRangoDashboard}
        placeholderBusqueda="Buscar por código, tipología, dirección o recurso..."
        cargando={cargando}
        onRefrescar={() => void recargar()}
        expandirSenal={expandirFiltrosSenal}
        filtrosSuperiores={
          <SegmentedButtonGroup
            id="supervisor-dashboard-periodo"
            label="Período rápido:"
            options={OPCIONES_PERIODO_DASHBOARD}
            value={
              modoPersonalizadoForzado
                ? PeriodoDashboardEnum.PERSONALIZADO
                : presetActivo
            }
            onChange={manejarCambioPreset}
            ariaLabel="Selector rápido de período temporal"
          />
        }
      />

      {estadisticas && (
        <div className={styles.rangoResumen}>
          <span className={styles.rangoResumenTexto}>
            <CalendarRange size={15} aria-hidden="true" />
            <span>
              Período analizado:{' '}
              {formatearFechaCortaChile(estadisticas.filtrosAplicados.fechaDesde)} al{' '}
              {formatearFechaCortaChile(estadisticas.filtrosAplicados.fechaHasta)} · Hora de Chile
            </span>
          </span>
          <span>
            Última actualización:{' '}
            {formatearFechaHoraChile(estadisticas.actualizadoEn)}
          </span>
        </div>
      )}

      {error && codigoError !== 403 && (
        <div className={styles.errorBanner} role="alert">
          <div className={styles.errorContent}>
            <AlertTriangle size={18} aria-hidden="true" />
            <span>{error}</span>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void recargar()}
          >
            <RotateCw size={14} aria-hidden="true" />
            <span>Reintentar</span>
          </Button>
        </div>
      )}

      {cargando && !estadisticas ? (
        <DashboardSkeleton />
      ) : sinDatosGlobales ? (
        <EmptyState
          icon={<Inbox size={36} />}
          title="Sin datos disponibles para el rango seleccionado"
          description="No se encontraron incidentes ni recursos coincidentes con los filtros aplicados. Ajuste el rango temporal o limpie los filtros para restablecer la vista."
          action={
            <Button variant="primary" size="md" onClick={manejarLimpiarFiltros}>
              Limpiar Filtros
            </Button>
          }
        />
      ) : estadisticas ? (
        <>
          <DashboardKpiGrid
            kpis={estadisticas.kpis}
            inventario={estadisticas.inventario}
          />

          <section
            aria-label="Gráficos y análisis estadístico"
            className={styles.chartsGrid}
          >
            <IncidentesMensualesChart
              meses={estadisticas.incidentesMensuales}
              estadoSeleccionado={filtrosAplicados.estado}
              onSeleccionarEstado={(nuevoEstado) =>
                actualizarFiltro('estado', nuevoEstado)
              }
              onCambiarATrimestre={() =>
                manejarCambioPreset(PeriodoDashboardEnum.TRIMESTRE)
              }
              onLimpiarFiltros={manejarLimpiarFiltros}
            />

            <IncidentesTipologiaChart
              tipologias={estadisticas.incidentesPorTipologia}
              onLimpiarFiltros={manejarLimpiarFiltros}
            />

            <TiemposCuadranteChart
              cuadrantes={estadisticas.tiemposPorCuadrante}
              cuadranteSeleccionadaId={filtrosAplicados.cuadranteId}
              onSeleccionarCuadrante={(nuevaCuadranteId) =>
                actualizarFiltro('cuadranteId', nuevaCuadranteId)
              }
              onLimpiarFiltros={manejarLimpiarFiltros}
            />

            <InventarioConsumoPanel
              inventario={estadisticas.inventario}
              onLimpiarFiltros={manejarLimpiarFiltros}
            />
          </section>
        </>
      ) : null}
    </div>
  );
}

export default function SupervisorDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className={styles.pageContainer}>
          <div className={styles.loadingAuthState} role="status">
            Cargando dashboard estadístico del supervisor...
          </div>
        </div>
      }
    >
      <DashboardEstadisticoContenido />
    </Suspense>
  );
}
