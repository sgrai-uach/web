'use client';

import React from 'react';
import styles from './DashboardEstadistico.module.css';

export const DashboardSkeleton: React.FC = () => {
  return (
    <div
      data-testid="dashboard-skeleton"
      role="status"
      aria-label="Cargando estadísticas del dashboard"
      style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}
    >
      <div className={styles.kpiGrid}>
        {[1, 2, 3, 4, 5].map((idx) => (
          <div key={idx} className={styles.kpiCard}>
            <div className={`${styles.skeletonPulse} ${styles.skeletonLineSm}`} />
            <div className={`${styles.skeletonPulse} ${styles.skeletonLineLg}`} />
            <div className={`${styles.skeletonPulse} ${styles.skeletonLineMd}`} />
          </div>
        ))}
      </div>

      <div className={styles.chartsGrid}>
        {[1, 2, 3, 4].map((idx) => (
          <div key={idx} className={styles.panelCard}>
            <div className={`${styles.skeletonPulse} ${styles.skeletonLineMd}`} />
            <div className={`${styles.skeletonPulse} ${styles.skeletonChart}`} />
          </div>
        ))}
      </div>
    </div>
  );
};

export default DashboardSkeleton;
