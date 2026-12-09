import React from 'react';
import styles from '@/components/supervisor/MapaIntegralSupervisor.module.css';

export default function SupervisorMapaLoading() {
  return (
    <div className={styles.pageContainer}>
      <div className={styles.loadingSessionCard} role="status" aria-live="polite">
        Cargando vista cartográfica integral...
      </div>
    </div>
  );
}

