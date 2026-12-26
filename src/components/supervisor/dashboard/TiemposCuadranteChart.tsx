'use client';

import React, { useMemo, useState } from 'react';
import { Clock, Inbox } from 'lucide-react';
import Heading from '@/components/ui/Heading';
import EmptyState from '@/components/common/EmptyState';
import SortableTableHeader, {
  type SortDirection,
} from '@/components/common/SortableTableHeader';
import tableStyles from '@/components/common/StandardTable.module.css';
import Button from '@/components/ui/Button';
import {
  compararNumero,
  compararTextoEsCl,
  toggleSortDirection,
} from '@/lib/utils/tableSortUtils';
import { useContainerSize } from '@/hooks/useContainerSize';
import {
  abreviarNombreCuadrante,
  formatearDuracionMinutos,
  formatearEjeDuracion,
  pluralizar,
  type TiempoCuadranteItem,
} from '@/types/dashboard';
import styles from './DashboardEstadistico.module.css';

export interface TiemposCuadranteChartProps {
  cuadrantes: TiempoCuadranteItem[];
  cuadranteSeleccionadaId?: string;
  onSeleccionarCuadrante?: (cuadranteId: string) => void;
  onLimpiarFiltros?: () => void;
}

export const TiemposCuadranteChart: React.FC<TiemposCuadranteChartProps> = ({
  cuadrantes,
  cuadranteSeleccionadaId = '',
  onSeleccionarCuadrante,
  onLimpiarFiltros,
}) => {
  const [tooltipItem, setTooltipItem] = useState<TiempoCuadranteItem | null>(null);
  const [ordenCampo, setOrdenCampo] = useState<
    'cuadranteNombre' | 'totalIncidentes' | 'tiempoPromedioRespuestaMin' | 'tiempoPromedioResolucionMin'
  >('totalIncidentes');
  const [ordenDir, setOrdenDir] = useState<SortDirection>('desc');
  const { ref: containerRef, size } = useContainerSize(540, 220);

  const handleSortTabla = (
    campo:
      | 'cuadranteNombre'
      | 'totalIncidentes'
      | 'tiempoPromedioRespuestaMin'
      | 'tiempoPromedioResolucionMin'
  ) => {
    const next = toggleSortDirection(ordenCampo, ordenDir, campo, [
      'totalIncidentes',
      'tiempoPromedioRespuestaMin',
      'tiempoPromedioResolucionMin',
    ]);
    setOrdenCampo(next.field);
    setOrdenDir(next.direction);
  };

  const cuadrantesOrdenados = useMemo(() => {
    return [...cuadrantes].sort((a, b) => {
      switch (ordenCampo) {
        case 'cuadranteNombre':
          return compararTextoEsCl(a.cuadranteNombre, b.cuadranteNombre, ordenDir);
        case 'tiempoPromedioRespuestaMin':
          return compararNumero(
            a.tiempoPromedioRespuestaMin,
            b.tiempoPromedioRespuestaMin,
            ordenDir
          );
        case 'tiempoPromedioResolucionMin':
          return compararNumero(
            a.tiempoPromedioResolucionMin,
            b.tiempoPromedioResolucionMin,
            ordenDir
          );
        case 'totalIncidentes':
        default:
          return compararNumero(a.totalIncidentes, b.totalIncidentes, ordenDir);
      }
    });
  }, [cuadrantes, ordenCampo, ordenDir]);

  if (cuadrantes.length === 0) {
    return (
      <article className={styles.panelCard}>
        <div className={styles.panelHeader}>
          <div className={styles.panelTitleGroup}>
            <div className={styles.panelTitleRow}>
              <Clock size={18} color="var(--color-primary-teal, #1B6F7D)" aria-hidden="true" />
              <Heading as="h2" variant="h4" color="teal-dark" noMargin>
                Tiempos Promedio por Cuadrante
              </Heading>
            </div>
            <p className={styles.panelSubtitle}>
              Comparativa de respuesta inicial y resolución total por territorio
            </p>
          </div>
        </div>
        <EmptyState
          icon={<Inbox size={28} />}
          title="Sin métricas de tiempo"
          description="No hay incidentes con misiones o cierres medibles para las cuadrantes en este rango."
          action={
            onLimpiarFiltros ? (
              <Button variant="outline" size="sm" onClick={onLimpiarFiltros}>
                Limpiar Filtros
              </Button>
            ) : undefined
          }
        />
      </article>
    );
  }

  const maxMin = Math.max(
    ...cuadrantes.flatMap((d) => [
      d.tiempoPromedioRespuestaMin ?? 0,
      d.tiempoPromedioResolucionMin ?? 0,
    ]),
    1
  );

  const svgWidth = Math.max(380, size.width);
  const svgHeight = Math.max(210, size.height);
  const marginTop = 20;
  const marginBottom = 42;
  const marginLeft = 58;
  const marginRight = 14;
  const plotHeight = Math.max(80, svgHeight - marginTop - marginBottom);
  const plotWidth = Math.max(120, svgWidth - marginLeft - marginRight);
  const slotWidth = plotWidth / cuadrantes.length;
  const barWidth = Math.min(30, Math.max(14, slotWidth * 0.28));

  const manejarToggleCuadrante = (delId: string | null) => {
    if (!onSeleccionarCuadrante || !delId) return;
    onSeleccionarCuadrante(cuadranteSeleccionadaId === delId ? '' : delId);
  };

  return (
    <article className={styles.panelCard}>
      <div className={styles.panelHeader}>
        <div className={styles.panelTitleGroup}>
          <div className={styles.panelTitleRow}>
            <Clock size={18} color="var(--color-primary-teal, #1B6F7D)" aria-hidden="true" />
            <Heading as="h2" variant="h4" color="teal-dark" noMargin>
              Tiempos Promedio por Cuadrante
            </Heading>
          </div>
          <p className={styles.panelSubtitle}>
            Comparativa de respuesta inicial y resolución por territorio (clic para filtrar)
          </p>
        </div>
      </div>

      <ul className={styles.legendList} aria-label="Leyenda de tiempos operativos">
        <li className={styles.legendItem}>
          <span
            className={styles.legendSwatch}
            style={{ backgroundColor: '#1B6F7D' }}
            aria-hidden="true"
          />
          <span>Tiempo prom. respuesta</span>
        </li>
        <li className={styles.legendItem}>
          <span
            className={styles.legendSwatch}
            style={{ backgroundColor: '#4FAE9B' }}
            aria-hidden="true"
          />
          <span>Tiempo prom. resolución</span>
        </li>
      </ul>

      <div className={styles.chartStage}>
        {tooltipItem && (
          <div className={styles.chartTooltip} role="status">
            <div className={styles.chartTooltipTitle}>
              {tooltipItem.cuadranteNombre} ({tooltipItem.totalIncidentes} casos)
            </div>
            <div>
              Respuesta: {formatearDuracionMinutos(tooltipItem.tiempoPromedioRespuestaMin)}
            </div>
            <div>
              Resolución: {formatearDuracionMinutos(tooltipItem.tiempoPromedioResolucionMin)}
            </div>
          </div>
        )}

        <div ref={containerRef} className={styles.chartWrapper}>
          <svg
            viewBox={`0 0 ${svgWidth} ${svgHeight}`}
            className={styles.chartSvg}
            role="img"
            aria-label="Gráfico comparativo de tiempos promedio de respuesta y resolución por cuadrante"
          >
            {[0, 0.5, 1].map((ratio) => {
              const y = marginTop + plotHeight * (1 - ratio);
              const valorMin = Math.round(maxMin * ratio);
              return (
                <g key={ratio}>
                  <line
                    x1={marginLeft}
                    y1={y}
                    x2={svgWidth - marginRight}
                    y2={y}
                    stroke="#DFE3E8"
                    strokeWidth="1"
                  />
                  <text
                    x={marginLeft - 8}
                    y={y + 4}
                    textAnchor="end"
                    fontSize="11"
                    fill="#5F676E"
                  >
                    {formatearEjeDuracion(valorMin)}
                  </text>
                </g>
              );
            })}

            {cuadrantes.map((del, idx) => {
              const centerX = marginLeft + idx * slotWidth + slotWidth / 2;
              const respMin = del.tiempoPromedioRespuestaMin ?? 0;
              const resMin = del.tiempoPromedioResolucionMin ?? 0;

              const respH = respMin > 0 ? Math.max(4, (respMin / maxMin) * plotHeight) : 0;
              const resH = resMin > 0 ? Math.max(4, (resMin / maxMin) * plotHeight) : 0;

              const xResp = centerX - barWidth - 3;
              const xRes = centerX + 3;
              const nombreCorto = abreviarNombreCuadrante(del.cuadranteNombre);
              const esActiva =
                Boolean(cuadranteSeleccionadaId) &&
                del.cuadranteId === cuadranteSeleccionadaId;
              const opacidad =
                cuadranteSeleccionadaId && !esActiva ? 0.4 : 1;

              const esInteractivo = Boolean(onSeleccionarCuadrante && del.cuadranteId);

              return (
                <g
                  key={del.cuadranteId ?? del.cuadranteNombre}
                  tabIndex={0}
                  className={
                    esInteractivo ? styles.svgControlInteractivo : styles.svgControlEstatico
                  }
                  style={{ opacity: opacidad }}
                  role={esInteractivo ? 'button' : undefined}
                  aria-pressed={esInteractivo ? esActiva : undefined}
                  aria-label={
                    esInteractivo
                      ? `${del.cuadranteNombre}: ${pluralizar(del.totalIncidentes, 'incidente', 'incidentes')}. Activar para filtrar por cuadrante`
                      : `${del.cuadranteNombre}: ${pluralizar(del.totalIncidentes, 'incidente', 'incidentes')}`
                  }
                  onMouseEnter={() => setTooltipItem(del)}
                  onMouseLeave={() => setTooltipItem(null)}
                  onFocus={() => setTooltipItem(del)}
                  onBlur={() => setTooltipItem(null)}
                  onClick={() => manejarToggleCuadrante(del.cuadranteId)}
                  onKeyDown={(e) => {
                    if (esInteractivo && (e.key === 'Enter' || e.key === ' ')) {
                      e.preventDefault();
                      manejarToggleCuadrante(del.cuadranteId);
                    }
                  }}
                >
                  <rect
                    x={centerX - slotWidth / 2 + 4}
                    y={marginTop}
                    width={Math.max(20, slotWidth - 8)}
                    height={plotHeight}
                    fill={esActiva ? 'rgba(27, 111, 125, 0.08)' : 'transparent'}
                  />

                  {respH > 0 && (
                    <rect
                      x={xResp}
                      y={marginTop + plotHeight - respH}
                      width={barWidth}
                      height={respH}
                      fill="#1B6F7D"
                    />
                  )}

                  {resH > 0 && (
                    <rect
                      x={xRes}
                      y={marginTop + plotHeight - resH}
                      width={barWidth}
                      height={resH}
                      fill="#4FAE9B"
                    />
                  )}

                  <text
                    x={centerX}
                    y={svgHeight - 20}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight={esActiva ? '700' : '600'}
                    fill={esActiva ? '#14505A' : '#2B2B2B'}
                  >
                    {nombreCorto}
                  </text>
                  <text
                    x={centerX}
                    y={svgHeight - 6}
                    textAnchor="middle"
                    fontSize="10"
                    fill="#5F676E"
                  >
                    {`n=${del.totalIncidentes}`}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      <div className={tableStyles.tableWrapper}>
        <table
          className={tableStyles.table}
          aria-label="Resumen de tiempos promedio por cuadrante"
        >
          <thead>
            <tr>
              <SortableTableHeader
                label="Cuadrante"
                field="cuadranteNombre"
                activeField={ordenCampo}
                direction={ordenDir}
                onSort={handleSortTabla}
              />
              <SortableTableHeader
                label="Casos"
                field="totalIncidentes"
                activeField={ordenCampo}
                direction={ordenDir}
                onSort={handleSortTabla}
              />
              <SortableTableHeader
                label="Respuesta"
                field="tiempoPromedioRespuestaMin"
                activeField={ordenCampo}
                direction={ordenDir}
                onSort={handleSortTabla}
              />
              <SortableTableHeader
                label="Resolución"
                field="tiempoPromedioResolucionMin"
                activeField={ordenCampo}
                direction={ordenDir}
                onSort={handleSortTabla}
              />
            </tr>
          </thead>
          <tbody>
            {cuadrantesOrdenados.map((del) => {
              const esActiva =
                Boolean(cuadranteSeleccionadaId) &&
                del.cuadranteId === cuadranteSeleccionadaId;
              const esClickeable = Boolean(onSeleccionarCuadrante && del.cuadranteId);
              return (
                <tr
                  key={del.cuadranteId ?? del.cuadranteNombre}
                  className={`${esClickeable ? tableStyles.rowInteractive : ''} ${
                    esActiva ? tableStyles.rowSelected : ''
                  }`.trim()}
                  tabIndex={esClickeable ? 0 : undefined}
                  role={esClickeable ? 'button' : undefined}
                  aria-pressed={esClickeable ? esActiva : undefined}
                  aria-label={
                    esClickeable ? `Filtrar por ${del.cuadranteNombre}` : undefined
                  }
                  onClick={() => manejarToggleCuadrante(del.cuadranteId)}
                  onKeyDown={(e) => {
                    if (esClickeable && (e.key === 'Enter' || e.key === ' ')) {
                      e.preventDefault();
                      manejarToggleCuadrante(del.cuadranteId);
                    }
                  }}
                >
                  <td title={del.cuadranteNombre}>
                    <span className={tableStyles.cellPrimaryDark}>
                      {abreviarNombreCuadrante(del.cuadranteNombre)}
                    </span>
                  </td>
                  <td>{del.totalIncidentes}</td>
                  <td>{formatearDuracionMinutos(del.tiempoPromedioRespuestaMin)}</td>
                  <td>{formatearDuracionMinutos(del.tiempoPromedioResolucionMin)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </article>
  );
};

export default TiemposCuadranteChart;
