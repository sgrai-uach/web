'use client';

import React from 'react';
import {
  AlertTriangle,
  HandHeart,
  PackageCheck,
  Truck,
  Users,
} from 'lucide-react';
import type {
  ContadoresEntidadesEventoAtp,
  TipoEntidadVinculable,
} from '@/types/eventoAtp';
import styles from './EventoAtpKpiStrip.module.css';

export interface EventoAtpKpiStripProps {
  contadores: ContadoresEntidadesEventoAtp;
  variant: 'drawer' | 'page';
  activeCategoria?: TipoEntidadVinculable;
  onSelectCategoria?: (tipo: TipoEntidadVinculable) => void;
}

const CATEGORIAS_KPI: Array<{
  tipo: TipoEntidadVinculable;
  campo: keyof Omit<ContadoresEntidadesEventoAtp, 'total'>;
  labelDrawer: string;
  labelPage: string;
  testId: string;
  icon: React.ComponentType<{ size?: number; 'aria-hidden'?: boolean }>;
}> = [
  {
    tipo: 'INCIDENTE',
    campo: 'incidentes',
    labelDrawer: 'Incidentes',
    labelPage: 'Incidentes',
    testId: 'contador-incidentes',
    icon: AlertTriangle,
  },
  {
    tipo: 'EVENTO_PREVENCION',
    campo: 'eventosPrevencion',
    labelDrawer: 'Eventos de prevención',
    labelPage: 'Prevención',
    testId: 'contador-prevencion',
    icon: Users,
  },
  {
    tipo: 'RECUPERACION',
    campo: 'recuperaciones',
    labelDrawer: 'Recuperaciones',
    labelPage: 'Recuperación',
    testId: 'contador-recuperaciones',
    icon: Truck,
  },
  {
    tipo: 'EVENTO_ASISTENCIA_SOCIAL',
    campo: 'eventosAsistenciaSocial',
    labelDrawer: 'Asistencias sociales',
    labelPage: 'Asistencia social',
    testId: 'contador-asistencia-social',
    icon: HandHeart,
  },
];

/**
 * Franja / grilla de contadores KPI de entidades vinculadas a un Evento ATP.
 * Reutilizada entre EventoAtpResumenDrawer y la página de detalle completo.
 */
export default function EventoAtpKpiStrip({
  contadores,
  variant,
  activeCategoria,
  onSelectCategoria,
}: EventoAtpKpiStripProps) {
  if (variant === 'drawer') {
    return (
      <>
        <div className={styles.drawerGrid}>
          {CATEGORIAS_KPI.map((cat) => {
            const Icon = cat.icon;
            return (
              <div key={cat.tipo} className={styles.counterCard}>
                <span className={styles.counterIcon}>
                  <Icon size={18} aria-hidden />
                </span>
                <div className={styles.counterContent}>
                  <span className={styles.counterValue} data-testid={cat.testId}>
                    {contadores[cat.campo]}
                  </span>
                  <span className={styles.counterLabel}>{cat.labelDrawer}</span>
                </div>
              </div>
            );
          })}
        </div>

        <div className={styles.totalCard}>
          <span className={styles.totalLabel}>
            <PackageCheck size={16} aria-hidden="true" /> Total de entidades vinculadas
          </span>
          <span className={styles.totalValue} data-testid="contador-total">
            {contadores.total}
          </span>
        </div>
      </>
    );
  }

  return (
    <div
      className={styles.pageGrid}
      role="region"
      aria-label="Resumen de entidades vinculadas al Evento ATP"
    >
      {CATEGORIAS_KPI.map((cat) => {
        const Icon = cat.icon;
        const activa = activeCategoria === cat.tipo;
        return (
          <button
            key={cat.tipo}
            type="button"
            aria-pressed={activa}
            onClick={() => onSelectCategoria?.(cat.tipo)}
            className={`${styles.pageCardBtn} ${activa ? styles.pageCardBtnActive : ''}`.trim()}
            data-testid={`kpi-card-${cat.tipo.toLowerCase()}`}
          >
            <span className={styles.counterIcon}>
              <Icon size={18} aria-hidden />
            </span>
            <div className={styles.counterContent}>
              <span className={styles.counterValue} data-testid={cat.testId}>
                {contadores[cat.campo]}
              </span>
              <span className={styles.counterLabel}>{cat.labelPage}</span>
            </div>
          </button>
        );
      })}

      <div className={styles.pageTotalCard}>
        <span className={styles.counterIcon}>
          <PackageCheck size={18} aria-hidden="true" />
        </span>
        <div className={styles.counterContent}>
          <span className={styles.counterValue} data-testid="contador-total">
            {contadores.total}
          </span>
          <span className={styles.counterLabel}>Total vinculadas</span>
        </div>
      </div>
    </div>
  );
}
