'use client';

import React from 'react';
import { Clock, Inbox } from 'lucide-react';
import Heading from '@/components/ui/Heading';
import EmptyState from '@/components/common/EmptyState';
import Button from '@/components/ui/Button';
import {
  formatearDuracionMinutos,
  type TiempoDelegacionItem,
} from '@/types/dashboard';
import styles from './DashboardEstadistico.module.css';

export interface TiemposDelegacionChartProps {
  delegaciones: TiempoDelegacionItem[];
  onLimpiarFiltros?: () => void;
}

export const TiemposDelegacionChart: React.FC<TiemposDelegacionChartProps> = ({
  delegaciones,
  onLimpiarFiltros,
}) => {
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

  const svgWidth = Math.max(520, delegaciones.length * 115 + 60);
  const svgHeight = 230;
  const marginTop = 20;
  const marginBottom = 46;
  const marginLeft = 46;
  const plotHeight = svgHeight - marginTop - marginBottom;
  const plotWidth = svgWidth - marginLeft - 20;
  const slotWidth = plotWidth / delegaciones.length;
  const barWidth = Math.min(26, Math.max(14, slotWidth * 0.28));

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
            Comparativa de respuesta y resolución en minutos por delegación municipal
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

      <div className={styles.chartWrapper}>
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
                  x2={svgWidth - 12}
                  y2={y}
                  stroke="#DFE3E8"
                  strokeWidth="1"
                />
                <text
                  x={marginLeft - 6}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="11"
                  fill="#5F676E"
                >
                  {`${valorMin}m`}
                </text>
              </g>
            );
          })}

          {delegaciones.map((del, idx) => {
            const centerX = marginLeft + idx * slotWidth + slotWidth / 2;
            const respMin = del.tiempoPromedioRespuestaMin ?? 0;
            const resMin = del.tiempoPromedioResolucionMin ?? 0;

            const respH = respMin > 0 ? Math.max(3, (respMin / maxMin) * plotHeight) : 0;
            const resH = resMin > 0 ? Math.max(3, (resMin / maxMin) * plotHeight) : 0;

            const xResp = centerX - barWidth - 3;
            const xRes = centerX + 3;
            const nombreCorto = del.delegacionNombre.replace(/^Delegación\s+/i, '');

            return (
              <g key={del.delegacionId ?? del.delegacionNombre}>
                {respH > 0 && (
                  <rect
                    x={xResp}
                    y={marginTop + plotHeight - respH}
                    width={barWidth}
                    height={respH}
                    fill="#1B6F7D"
                  >
                    <title>
                      {`${del.delegacionNombre} · Respuesta: ${formatearDuracionMinutos(del.tiempoPromedioRespuestaMin)} (${del.incidentesConRespuesta} casos)`}
                    </title>
                  </rect>
                )}

                {resH > 0 && (
                  <rect
                    x={xRes}
                    y={marginTop + plotHeight - resH}
                    width={barWidth}
                    height={resH}
                    fill="#4FAE9B"
                  >
                    <title>
                      {`${del.delegacionNombre} · Resolución: ${formatearDuracionMinutos(del.tiempoPromedioResolucionMin)} (${del.incidentesResueltos} resueltos)`}
                    </title>
                  </rect>
                )}

                <text
                  x={centerX}
                  y={svgHeight - 22}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="600"
                  fill="#2B2B2B"
                >
                  {nombreCorto}
                </text>
                <text
                  x={centerX}
                  y={svgHeight - 8}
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
    </article>
  );
};

export default TiemposDelegacionChart;
