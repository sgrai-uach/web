'use client';

import React, { useState } from 'react';
import { Clock, Inbox } from 'lucide-react';
import Heading from '@/components/ui/Heading';
import EmptyState from '@/components/common/EmptyState';
import Button from '@/components/ui/Button';
import { useContainerSize } from '@/hooks/useContainerSize';
import {
  abreviarNombreDelegacion,
  formatearDuracionMinutos,
  formatearEjeDuracion,
  pluralizar,
  type TiempoDelegacionItem,
} from '@/types/dashboard';
import styles from './DashboardEstadistico.module.css';

export interface TiemposDelegacionChartProps {
  delegaciones: TiempoDelegacionItem[];
  delegacionSeleccionadaId?: string;
  onSeleccionarDelegacion?: (delegacionId: string) => void;
  onLimpiarFiltros?: () => void;
}

export const TiemposDelegacionChart: React.FC<TiemposDelegacionChartProps> = ({
  delegaciones,
  delegacionSeleccionadaId = '',
  onSeleccionarDelegacion,
  onLimpiarFiltros,
}) => {
  const [tooltipItem, setTooltipItem] = useState<TiempoDelegacionItem | null>(null);
  const { ref: containerRef, size } = useContainerSize(540, 220);

  if (delegaciones.length === 0) {
    return (
      <article className={styles.panelCard}>
        <div className={styles.panelHeader}>
          <div className={styles.panelTitleGroup}>
            <div className={styles.panelTitleRow}>
              <Clock size={18} color="var(--color-primary-teal, #1B6F7D)" aria-hidden="true" />
              <Heading as="h2" variant="h4" color="teal-dark" noMargin>
                Tiempos Promedio por Delegación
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
          description="No hay incidentes con misiones o cierres medibles para las delegaciones en este rango."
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
    ...delegaciones.flatMap((d) => [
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
  const slotWidth = plotWidth / delegaciones.length;
  const barWidth = Math.min(30, Math.max(14, slotWidth * 0.28));

  const manejarToggleDelegacion = (delId: string | null) => {
    if (!onSeleccionarDelegacion || !delId) return;
    onSeleccionarDelegacion(delegacionSeleccionadaId === delId ? '' : delId);
  };

  return (
    <article className={styles.panelCard}>
      <div className={styles.panelHeader}>
        <div className={styles.panelTitleGroup}>
          <div className={styles.panelTitleRow}>
            <Clock size={18} color="var(--color-primary-teal, #1B6F7D)" aria-hidden="true" />
            <Heading as="h2" variant="h4" color="teal-dark" noMargin>
              Tiempos Promedio por Delegación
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
              {tooltipItem.delegacionNombre} ({tooltipItem.totalIncidentes} casos)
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
            aria-label="Gráfico comparativo de tiempos promedio de respuesta y resolución por delegación"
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

            {delegaciones.map((del, idx) => {
              const centerX = marginLeft + idx * slotWidth + slotWidth / 2;
              const respMin = del.tiempoPromedioRespuestaMin ?? 0;
              const resMin = del.tiempoPromedioResolucionMin ?? 0;

              const respH = respMin > 0 ? Math.max(4, (respMin / maxMin) * plotHeight) : 0;
              const resH = resMin > 0 ? Math.max(4, (resMin / maxMin) * plotHeight) : 0;

              const xResp = centerX - barWidth - 3;
              const xRes = centerX + 3;
              const nombreCorto = abreviarNombreDelegacion(del.delegacionNombre);
              const esActiva =
                Boolean(delegacionSeleccionadaId) &&
                del.delegacionId === delegacionSeleccionadaId;
              const opacidad =
                delegacionSeleccionadaId && !esActiva ? 0.4 : 1;

              const esInteractivo = Boolean(onSeleccionarDelegacion && del.delegacionId);

              return (
                <g
                  key={del.delegacionId ?? del.delegacionNombre}
                  tabIndex={0}
                  className={
                    esInteractivo ? styles.svgControlInteractivo : styles.svgControlEstatico
                  }
                  style={{ opacity: opacidad }}
                  role={esInteractivo ? 'button' : undefined}
                  aria-pressed={esInteractivo ? esActiva : undefined}
                  aria-label={
                    esInteractivo
                      ? `${del.delegacionNombre}: ${pluralizar(del.totalIncidentes, 'incidente', 'incidentes')}. Activar para filtrar por delegación`
                      : `${del.delegacionNombre}: ${pluralizar(del.totalIncidentes, 'incidente', 'incidentes')}`
                  }
                  onMouseEnter={() => setTooltipItem(del)}
                  onMouseLeave={() => setTooltipItem(null)}
                  onFocus={() => setTooltipItem(del)}
                  onBlur={() => setTooltipItem(null)}
                  onClick={() => manejarToggleDelegacion(del.delegacionId)}
                  onKeyDown={(e) => {
                    if (esInteractivo && (e.key === 'Enter' || e.key === ' ')) {
                      e.preventDefault();
                      manejarToggleDelegacion(del.delegacionId);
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

      <div className={styles.tablaWrapper}>
        <table className={styles.tiemposResumenTabla}>
          <thead>
            <tr>
              <th>Delegación</th>
              <th>Casos</th>
              <th>Respuesta</th>
              <th>Resolución</th>
            </tr>
          </thead>
          <tbody>
            {delegaciones.map((del) => {
              const esActiva =
                Boolean(delegacionSeleccionadaId) &&
                del.delegacionId === delegacionSeleccionadaId;
              const esClickeable = Boolean(onSeleccionarDelegacion && del.delegacionId);
              return (
                <tr
                  key={del.delegacionId ?? del.delegacionNombre}
                  className={`${esClickeable ? styles.filaInteractiva : ''} ${
                    esActiva ? styles.filaActiva : ''
                  }`.trim()}
                  tabIndex={esClickeable ? 0 : undefined}
                  role={esClickeable ? 'button' : undefined}
                  aria-pressed={esClickeable ? esActiva : undefined}
                  aria-label={
                    esClickeable ? `Filtrar por ${del.delegacionNombre}` : undefined
                  }
                  onClick={() => manejarToggleDelegacion(del.delegacionId)}
                  onKeyDown={(e) => {
                    if (esClickeable && (e.key === 'Enter' || e.key === ' ')) {
                      e.preventDefault();
                      manejarToggleDelegacion(del.delegacionId);
                    }
                  }}
                >
                  <td className={styles.celdaDelegacion} title={del.delegacionNombre}>
                    {abreviarNombreDelegacion(del.delegacionNombre)}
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

export default TiemposDelegacionChart;
