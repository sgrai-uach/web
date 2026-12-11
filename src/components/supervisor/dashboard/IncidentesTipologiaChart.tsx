'use client';

import React, { useState } from 'react';
import { Inbox, Layers } from 'lucide-react';
import Heading from '@/components/ui/Heading';
import EmptyState from '@/components/common/EmptyState';
import Button from '@/components/ui/Button';
import { PALETA_INSTITUCIONAL_SERIES } from '@/lib/constants/dashboardEnums';
import { pluralizar, type IncidenteTipologiaItem } from '@/types/dashboard';
import styles from './DashboardEstadistico.module.css';

export interface IncidentesTipologiaChartProps {
  tipologias: IncidenteTipologiaItem[];
  onLimpiarFiltros?: () => void;
}

export const IncidentesTipologiaChart: React.FC<IncidentesTipologiaChartProps> = ({
  tipologias,
  onLimpiarFiltros,
}) => {
  const [activa, setActiva] = useState<IncidenteTipologiaItem | null>(null);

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
  const predominante = tipologias[0];
  const coberturaTop3 = Math.min(
    100,
    Math.round(
      tipologias.slice(0, 3).reduce((acc, item) => acc + item.porcentaje, 0) * 10
    ) / 10
  );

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
            Distribución acumulada por categoría de afectación (
            {pluralizar(tipologias.length, 'tipología', 'tipologías')})
          </p>
        </div>
      </div>

      <div
        className={styles.chartStage}
        role="img"
        aria-label="Gráfico de barras horizontales de incidentes por tipología"
      >
        {activa && (
          <div className={styles.chartTooltip} role="status">
            <div className={styles.chartTooltipTitle}>{activa.tipologia}</div>
            <div>
              {pluralizar(activa.total, 'incidente', 'incidentes')} ({activa.porcentaje}% del
              total)
            </div>
          </div>
        )}

        <div className={styles.tipologiaList}>
          {visibles.map((item, idx) => {
            const anchoPorc = Math.max(4, Math.round((item.total / maxTotal) * 100));
            const color = PALETA_INSTITUCIONAL_SERIES[idx % PALETA_INSTITUCIONAL_SERIES.length];
            return (
              <div
                key={`${item.tipoIncidenteId ?? 'none'}-${item.tipologia}`}
                className={styles.tipologiaItem}
                tabIndex={0}
                onMouseEnter={() => setActiva(item)}
                onMouseLeave={() => setActiva(null)}
                onFocus={() => setActiva(item)}
                onBlur={() => setActiva(null)}
              >
                <div className={styles.tipologiaHeader}>
                  <span className={styles.tipologiaName}>{item.tipologia}</span>
                  <span className={styles.tipologiaValue}>
                    {item.total} ({item.porcentaje}%)
                  </span>
                </div>
                <div className={styles.tipologiaTrack}>
                  <div
                    className={styles.tipologiaFill}
                    style={{ width: `${anchoPorc}%`, backgroundColor: color }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className={styles.panelFooterSummary}>
        <span>
          Predominante:{' '}
          <strong className={styles.panelFooterHighlight}>
            {predominante.tipologia} ({predominante.porcentaje}%)
          </strong>
        </span>
        <span>Top 3 concentra el {coberturaTop3}%</span>
      </div>
    </article>
  );
};

export default IncidentesTipologiaChart;
