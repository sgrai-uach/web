'use client';

import React from 'react';
import { Layers, Inbox } from 'lucide-react';
import Heading from '@/components/ui/Heading';
import EmptyState from '@/components/common/EmptyState';
import Button from '@/components/ui/Button';
import type { IncidenteTipologiaItem } from '@/types/dashboard';
import styles from './DashboardEstadistico.module.css';

const PALETA_TIPOLOGIAS = [
  '#1B6F7D',
  '#14505A',
  '#4FAE9B',
  '#2E7D32',
  '#A9CBA4',
  '#3B3F45',
] as const;

export interface IncidentesTipologiaChartProps {
  tipologias: IncidenteTipologiaItem[];
  onLimpiarFiltros?: () => void;
}

export const IncidentesTipologiaChart: React.FC<IncidentesTipologiaChartProps> = ({
  tipologias,
  onLimpiarFiltros,
}) => {
  if (tipologias.length === 0) {
    return (
      <article className={styles.panelCard}>
        <div className={styles.panelHeader}>
          <div className={styles.panelTitleGroup}>
            <div className={styles.panelTitleRow}>
              <Layers size={18} color="var(--color-primary-teal, #1B6F7D)" aria-hidden="true" />
              <Heading as="h2" variant="h4" color="teal-dark" noMargin>
                Incidentes por Tipología
              </Heading>
            </div>
            <p className={styles.panelSubtitle}>
              Distribución acumulada según clasificación de emergencia
            </p>
          </div>
        </div>
        <EmptyState
          icon={<Inbox size={28} />}
          title="Sin tipologías registradas"
          description="No se registraron incidentes por tipología con los filtros actuales."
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

  const visibles = tipologias.slice(0, 8);
  const maxTotal = Math.max(...visibles.map((t) => t.total), 1);
  const rowHeight = 34;
  const svgWidth = 540;
  const labelWidth = 170;
  const valueAreaWidth = 95;
  const barAreaWidth = svgWidth - labelWidth - valueAreaWidth;
  const svgHeight = visibles.length * rowHeight + 16;

  return (
    <article className={styles.panelCard}>
      <div className={styles.panelHeader}>
        <div className={styles.panelTitleGroup}>
          <div className={styles.panelTitleRow}>
            <Layers size={18} color="var(--color-primary-teal, #1B6F7D)" aria-hidden="true" />
            <Heading as="h2" variant="h4" color="teal-dark" noMargin>
              Incidentes por Tipología
            </Heading>
          </div>
          <p className={styles.panelSubtitle}>
            Distribución acumulada por categoría de afectación ({tipologias.length} tipologías)
          </p>
        </div>
      </div>

      <div className={styles.chartWrapper}>
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className={styles.chartSvg}
          role="img"
          aria-label="Gráfico de barras horizontales de incidentes por tipología"
        >
          {visibles.map((item, idx) => {
            const y = 8 + idx * rowHeight;
            const barW = Math.max(4, (item.total / maxTotal) * barAreaWidth);
            const color = PALETA_TIPOLOGIAS[idx % PALETA_TIPOLOGIAS.length];
            const etiquetaCorta =
              item.tipologia.length > 24
                ? `${item.tipologia.slice(0, 22)}...`
                : item.tipologia;

            return (
              <g key={`${item.tipoIncidenteId ?? 'none'}-${item.tipologia}`}>
                <text
                  x={labelWidth - 10}
                  y={y + 18}
                  textAnchor="end"
                  fontSize="12"
                  fontWeight="600"
                  fill="#2B2B2B"
                >
                  {etiquetaCorta}
                </text>

                <rect
                  x={labelWidth}
                  y={y + 5}
                  width={barAreaWidth}
                  height={18}
                  fill="#ECEFF3"
                />

                <rect
                  x={labelWidth}
                  y={y + 5}
                  width={barW}
                  height={18}
                  fill={color}
                >
                  <title>{`${item.tipologia}: ${item.total} (${item.porcentaje}%)`}</title>
                </rect>

                <text
                  x={labelWidth + barAreaWidth + 8}
                  y={y + 18}
                  textAnchor="start"
                  fontSize="11"
                  fontWeight="700"
                  fill="#14505A"
                >
                  {`${item.total} (${item.porcentaje}%)`}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </article>
  );
};

export default IncidentesTipologiaChart;
