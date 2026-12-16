'use client';

import React, { Suspense, useCallback, useMemo } from 'react';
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
import { TiemposDelegacionChart } from '@/components/supervisor/dashboard/TiemposDelegacionChart';
import { InventarioConsumoPanel } from '@/components/supervisor/dashboard/InventarioConsumoPanel';
import { DashboardSkeleton } from '@/components/supervisor/dashboard/DashboardSkeleton';
import { OPCIONES_ESTADO_INCIDENTES_SUPERVISOR } from '@/types/supervisorFiltros';
import {
  OPCIONES_PERIODO_DASHBOARD,
  PeriodoDashboardEnum,
  calcularRangoPresetDashboard,
  detectarPresetDesdeFechas,
  formatearFechaCortaChile,
  type FiltrosDashboardConsulta,
} from '@/types/dashboard';
import styles from '@/components/supervisor/dashboard/DashboardEstadistico.module.css';

const ESTADOS_INCIDENTE_PERMITIDOS = OPCIONES_ESTADO_INCIDENTES_SUPERVISOR.map(
  (op) => op.valor
);

function DashboardEstadisticoContenido() {
  const { usuario, cargando: cargandoAuth, tienePermiso } = useAuth();
  const puedeLeerDashboard =
    !cargandoAuth && tienePermiso('dashboard:estadisticas:leer');
  const puedeExportarSenapred = usePuedeExportarSenapred();

  const {
    filtros: filtrosSupervisor,
    filtrosAplicados,
    errorRangoFechas,
    actualizarFiltro,
    actualizarFiltros,
    limpiarFiltros,
    construirHrefConFiltros,
  } = useFiltrosSupervisor({
    vista: 'dashboard',
    estadosPermitidos: ESTADOS_INCIDENTE_PERMITIDOS,
  });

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
      delegacionId: filtrosAplicados.delegacionId || undefined,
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
      puedeLeerDashboard && !errorRangoFechas,
      filtrosConsulta
    );

  const manejarCambioPreset = useCallback(
    (nuevoPreset: PeriodoDashboardEnum) => {
      if (nuevoPreset === PeriodoDashboardEnum.PERSONALIZADO) {
        if (typeof document !== 'undefined') {
          const inputDesde = document.getElementById(
            'supervisor-dashboard-fecha-desde'
          );
          inputDesde?.focus();
        }
        return;
      }

      const rango = calcularRangoPresetDashboard(nuevoPreset);
      actualizarFiltros({
        fechaDesde: rango.fechaDesde,
        fechaHasta: rango.fechaHasta,
      });
    },
    [actualizarFiltros]
  );

  if (cargandoAuth) {
    return (
      <div className={styles.pageContainer}>
        <div className={styles.loadingAuthState} role="status">
          Verificando permisos de supervisión estratégica...
        </div>
      </div>
    );
  }

  if (!tienePermiso('dashboard:estadisticas:leer') || codigoError === 403) {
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
        description="Monitoreo analítico de consumo de inventario municipal, evolución mensual de incidentes por tipología/estado y tiempos promedio de respuesta por delegación."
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
        onLimpiarFiltros={limpiarFiltros}
        opcionesEstado={OPCIONES_ESTADO_INCIDENTES_SUPERVISOR}
        errorRangoFechas={errorRangoFechas}
        placeholderBusqueda="Buscar por código, tipología, dirección o recurso..."
        cargando={cargando}
        onRefrescar={() => void recargar()}
        filtrosSuperiores={
          <SegmentedButtonGroup
            id="supervisor-dashboard-periodo"
            label="Período rápido:"
            options={OPCIONES_PERIODO_DASHBOARD}
            value={presetActivo}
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
            {new Date(estadisticas.actualizadoEn).toLocaleString('es-CL')}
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
            <Button variant="primary" size="md" onClick={limpiarFiltros}>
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
              onLimpiarFiltros={limpiarFiltros}
            />

            <IncidentesTipologiaChart
              tipologias={estadisticas.incidentesPorTipologia}
              onLimpiarFiltros={limpiarFiltros}
            />

            <TiemposDelegacionChart
              delegaciones={estadisticas.tiemposPorDelegacion}
              delegacionSeleccionadaId={filtrosAplicados.delegacionId}
              onSeleccionarDelegacion={(nuevaDelegacionId) =>
                actualizarFiltro('delegacionId', nuevaDelegacionId)
              }
              onLimpiarFiltros={limpiarFiltros}
            />

            <InventarioConsumoPanel
              inventario={estadisticas.inventario}
              onLimpiarFiltros={limpiarFiltros}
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
