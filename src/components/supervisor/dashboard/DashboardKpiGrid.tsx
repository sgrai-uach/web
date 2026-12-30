'use client';

import React from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Package,
} from 'lucide-react';
import {
  formatearDuracionMinutos,
  pluralizar,
  type DashboardKpis,
  type ResumenInventarioDashboard,
} from '@/types/dashboard';
import styles from './DashboardEstadistico.module.css';

export interface DashboardKpiGridProps {
  kpis: DashboardKpis;
  inventario: ResumenInventarioDashboard;
}

export const DashboardKpiGrid: React.FC<DashboardKpiGridProps> = ({
  kpis,
  inventario,
}) => {
  const tieneBajoStock = kpis.recursosBajoStockTotal > 0;
  const consumoPorc = Math.min(100, Math.max(0, kpis.consumoInventarioPorcentaje));

  return (
    <section aria-label="Indicadores clave de gestión" className={styles.kpiGrid}>
      <article className={styles.kpiCard}>
        <div className={styles.kpiHeader}>
          <span className={styles.kpiLabel}>Total Incidentes</span>
          <span className={styles.kpiIconBox} aria-hidden="true">
            <Activity size={16} />
          </span>
        </div>
        <div className={styles.kpiValue}>{kpis.totalIncidentes}</div>
        <div className={styles.kpiMeta}>
          {pluralizar(kpis.incidentesActivos, 'activo', 'activos')} ·{' '}
          {pluralizar(kpis.incidentesResueltos, 'resuelto', 'resueltos')} (
          {kpis.tasaResolucionPorcentaje}%)
        </div>
      </article>

      <article className={`${styles.kpiCard} ${styles.kpiCardAccentMint}`}>
        <div className={styles.kpiHeader}>
          <span className={styles.kpiLabel}>Consumo Inventario</span>
          <span className={styles.kpiIconBox} aria-hidden="true">
            <Package size={16} />
          </span>
        </div>
        <div className={styles.kpiValue}>{consumoPorc}%</div>
        <div
          className={styles.progressTrack}
          role="progressbar"
          aria-valuenow={consumoPorc}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Porcentaje de consumo de inventario municipal"
        >
          <div className={styles.progressFill} style={{ width: `${consumoPorc}%` }} />
        </div>
        <div className={styles.kpiMeta}>
          {inventario.totalUnidadesEnUso} de {inventario.totalUnidadesInventario} unidades en uso
        </div>
      </article>

      <article
        className={`${styles.kpiCard} ${
          tieneBajoStock ? styles.kpiCardWarning : styles.kpiCardSuccess
        }`}
      >
        <div className={styles.kpiHeader}>
          <span className={styles.kpiLabel}>Alertas Bajo Stock</span>
          <span
            className={`${styles.kpiIconBox} ${
              tieneBajoStock ? styles.kpiIconWarning : styles.kpiIconSuccess
            }`}
            aria-hidden="true"
          >
            <AlertTriangle size={16} />
          </span>
        </div>
        <div
          className={`${styles.kpiValue} ${
            tieneBajoStock ? styles.kpiValueWarning : styles.kpiValueSuccess
          }`}
        >
          {kpis.recursosBajoStockTotal}
        </div>
        <div className={styles.kpiMeta}>
          {tieneBajoStock
            ? 'Recursos por debajo del stock mínimo'
            : 'Sin recursos en alerta de bajo stock'}
        </div>
      </article>

      <article className={styles.kpiCard}>
        <div className={styles.kpiHeader}>
          <span className={styles.kpiLabel}>Tiempo Respuesta Prom.</span>
          <span className={styles.kpiIconBox} aria-hidden="true">
            <Clock size={16} />
          </span>
        </div>
        <div className={styles.kpiValue}>
          {formatearDuracionMinutos(kpis.tiempoPromedioRespuestaMin)}
        </div>
        <div className={styles.kpiMeta}>
          Desde reporte hasta inicio o despacho de misión
        </div>
      </article>

      <article className={`${styles.kpiCard} ${styles.kpiCardSuccess}`}>
        <div className={styles.kpiHeader}>
          <span className={styles.kpiLabel}>Tiempo Resolución Prom.</span>
          <span className={`${styles.kpiIconBox} ${styles.kpiIconSuccess}`} aria-hidden="true">
            <CheckCircle2 size={16} />
          </span>
        </div>
        <div className={styles.kpiValue}>
          {formatearDuracionMinutos(kpis.tiempoPromedioResolucionMin)}
        </div>
        <div className={styles.kpiMeta}>
          {kpis.misionesCompletadas} de {kpis.misionesTotales} misiones completadas
        </div>
      </article>
    </section>
  );
};

export default DashboardKpiGrid;
