'use client';

import React from 'react';
import { BarChart3, Inbox } from 'lucide-react';
import Heading from '@/components/ui/Heading';
import EmptyState from '@/components/common/EmptyState';
import Button from '@/components/ui/Button';
import type { IncidenteMensualItem } from '@/types/dashboard';
import styles from './DashboardEstadistico.module.css';

const ESTADOS_SERIE = [
  { key: 'RESUELTO', label: 'Resuelto', color: '#2E7D32' },
  { key: 'EN_ATENCION', label: 'En Atención', color: '#4FAE9B' },
  { key: 'VERIFICANDO', label: 'Verificando', color: '#1B6F7D' },
  { key: 'REPORTADO', label: 'Reportado', color: '#E65100' },
  { key: 'NO_ABORDABLE', label: 'No Abordable', color: '#D32F2F' },
] as const;

export interface IncidentesMensualesChartProps {
  meses: IncidenteMensualItem[];
  onLimpiarFiltros?: () => void;
}

export const IncidentesMensualesChart: React.FC<IncidentesMensualesChartProps> = ({
  meses,
  onLimpiarFiltros,
}) => {
  const totalPeriodo = meses.reduce((acc, m) => acc + m.total, 0);

  if (meses.length === 0 || totalPeriodo === 0) {
    return (
      <article className={styles.panelCard}>
        <div className={styles.panelHeader}>
          <div className={styles.panelTitleGroup}>
            <div className={styles.panelTitleRow}>
              <BarChart3 size={18} color="var(--color-primary-teal, #1B6F7D)" aria-hidden="true" />
              <Heading as="h2" variant="h4" color="teal-dark" noMargin>
                Incidentes Mensuales por Estado
              </Heading>
            </div>
            <p className={styles.panelSubtitle}>
              Evolución mensual agrupada por estado operativo del ciclo ICS
            </p>
          </div>
        </div>
        <EmptyState
          icon={<Inbox size={28} />}
          title="Sin incidentes en el período"
          description="No existen incidentes registrados para el rango de fechas o filtros seleccionados."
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

  const maxTotal = Math.max(...meses.map((m) => m.total), 1);
  const svgWidth = Math.max(520, meses.length * 76 + 70);
  const svgHeight = 230;
  const marginTop = 20;
  const marginBottom = 38;
  const marginLeft = 38;
  const plotHeight = svgHeight - marginTop - marginBottom;
  const plotWidth = svgWidth - marginLeft - 20;
  const slotWidth = plotWidth / meses.length;
  const barWidth = Math.min(38, Math.max(18, slotWidth * 0.56));

  return (
    <article className={styles.panelCard}>
      <div className={styles.panelHeader}>
        <div className={styles.panelTitleGroup}>
          <div className={styles.panelTitleRow}>
            <BarChart3 size={18} color="var(--color-primary-teal, #1B6F7D)" aria-hidden="true" />
            <Heading as="h2" variant="h4" color="teal-dark" noMargin>
              Incidentes Mensuales por Estado
            </Heading>
          </div>
          <p className={styles.panelSubtitle}>
            Evolución mensual agrupada por estado operativo ({totalPeriodo} incidentes)
          </p>
        </div>
      </div>

      <ul className={styles.legendList} aria-label="Leyenda de estados de incidente">
        {ESTADOS_SERIE.map((serie) => (
          <li key={serie.key} className={styles.legendItem}>
            <span
              className={styles.legendSwatch}
              style={{ backgroundColor: serie.color }}
              aria-hidden="true"
            />
            <span>{serie.label}</span>
          </li>
        ))}
      </ul>

      <div className={styles.chartWrapper}>
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className={styles.chartSvg}
          role="img"
          aria-label="Gráfico de barras apiladas de incidentes mensuales por estado"
        >
          {[0, 0.5, 1].map((ratio) => {
            const y = marginTop + plotHeight * (1 - ratio);
            const valorTick = Math.round(maxTotal * ratio);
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
                  {valorTick}
                </text>
              </g>
            );
          })}

          {meses.map((mesItem, idx) => {
            const x = marginLeft + idx * slotWidth + (slotWidth - barWidth) / 2;
            let currentY = marginTop + plotHeight;

            return (
              <g key={mesItem.mes}>
                {ESTADOS_SERIE.map((serie) => {
                  const valor = mesItem.porEstado[serie.key] ?? 0;
                  if (valor <= 0) return null;
                  const segHeight = Math.max(2, (valor / maxTotal) * plotHeight);
                  currentY -= segHeight;
                  return (
                    <rect
                      key={serie.key}
                      x={x}
                      y={currentY}
                      width={barWidth}
                      height={segHeight}
                      fill={serie.color}
                    >
                      <title>{`${mesItem.etiqueta} · ${serie.label}: ${valor}`}</title>
                    </rect>
                  );
                })}

                {mesItem.total > 0 && (
                  <text
                    x={x + barWidth / 2}
                    y={Math.max(12, currentY - 5)}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="700"
                    fill="#2B2B2B"
                  >
                    {mesItem.total}
                  </text>
                )}

                <text
                  x={x + barWidth / 2}
                  y={svgHeight - 14}
                  textAnchor="middle"
                  fontSize="11"
                  fill="#5F676E"
                >
                  {mesItem.etiqueta}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </article>
  );
};

export default IncidentesMensualesChart;
