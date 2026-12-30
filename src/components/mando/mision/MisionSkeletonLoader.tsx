'use client';

import React from 'react';
import styles from '@/styles/mision-detalle.module.css';

export interface MisionSkeletonLoaderProps {
  mensaje?: string;
}

export const MisionSkeletonLoader: React.FC<MisionSkeletonLoaderProps> = ({
  mensaje = 'Cargando información detallada de la misión...',
}) => {
  return (
    <div
      className={styles.skeletonContainer}
      data-testid="mision-skeleton-loader"
      role="status"
      aria-live="polite"
    >
      {mensaje && <span className={styles.skeletonStatusText}>{mensaje}</span>}

      {/* Contexto Operativo */}
      <div className={styles.skeletonBox} style={{ height: '130px', width: '100%' }} />

      {/* Unidad y Recursos */}
      <div className={styles.skeletonBox} style={{ height: '110px', width: '100%' }} />

      {/* Línea de Tiempo Operativa */}
      <div className={styles.skeletonBox} style={{ height: '120px', width: '100%' }} />

      {/* Informes Técnicos */}
      <div className={styles.skeletonBox} style={{ height: '160px', width: '100%' }} />
    </div>
  );
};
