'use client';

import React, { useMemo, useState } from 'react';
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

interface TipologiaVisualItem extends IncidenteTipologiaItem {
  clave: string;
  cantidadAgrupadas?: number;
}

export const IncidentesTipologiaChart: React.FC<IncidentesTipologiaChartProps> = ({
  tipologias,
  onLimpiarFiltros,
}) => {
  const [activa, setActiva] = useState<TipologiaVisualItem | null>(null);

  const consolidadas = useMemo<TipologiaVisualItem[]>(() => {
    const mapa = new Map<string, TipologiaVisualItem>();
    for (const item of tipologias) {
      const nombre = item.tipologia.trim() || 'Sin tipología';
      const clave = nombre.toLocaleLowerCase('es');
      const prev = mapa.get(clave);
      if (prev) {
        prev.total += item.total;
        prev.porcentaje = Math.round((prev.porcentaje + item.porcentaje) * 10) / 10;
        if (!prev.tipoIncidenteId && item.tipoIncidenteId) {
          prev.tipoIncidenteId = item.tipoIncidenteId;
          prev.tipologia = nombre;
        }
      } else {
        mapa.set(clave, {
          ...item,
          clave,
          tipologia: nombre,
        });
      }
    }
    return Array.from(mapa.values()).sort(
      (a, b) => b.total - a.total || a.tipologia.localeCompare(b.tipologia, 'es')
    );
  }, [tipologias]);

  if (consolidadas.length === 0) {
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

  const visibles: TipologiaVisualItem[] =
    consolidadas.length > 8
      ? [
          ...consolidadas.slice(0, 8),
          {
            clave: '__otras__',
            tipoIncidenteId: null,
            tipologia: 'Otras',
            total: consolidadas.slice(8).reduce((acc, item) => acc + item.total, 0),
            porcentaje:
              Math.round(
                consolidadas.slice(8).reduce((acc, item) => acc + item.porcentaje, 0) * 10
              ) / 10,
            cantidadAgrupadas: consolidadas.length - 8,
          },
        ]
      : consolidadas;
  const maxTotal = Math.max(...visibles.map((t) => t.total), 1);
  const predominante = consolidadas[0];
  const coberturaTop3 = Math.min(
    100,
    Math.round(
      consolidadas.slice(0, 3).reduce((acc, item) => acc + item.porcentaje, 0) * 10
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
            {pluralizar(consolidadas.length, 'tipología', 'tipologías')})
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
            <div className={styles.chartTooltipTitle}>
              {activa.cantidadAgrupadas
                ? `${activa.tipologia} (${pluralizar(activa.cantidadAgrupadas, 'tipología', 'tipologías')})`
                : activa.tipologia}
            </div>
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
                key={item.clave}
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
