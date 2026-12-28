'use client';

import React from 'react';
import styles from './Modal.module.css';

export interface ModalSummaryBoxProps {
  title: React.ReactNode;
  icon?: React.ReactNode;
  badges?: React.ReactNode;
  ariaLabel?: string;
  testId?: string;
  className?: string;
  children: React.ReactNode;
}

/**
 * Recuadro resumen de entidad (incidente, patrulla, recurso, evento) dentro de un modal.
 */
export const ModalSummaryBox: React.FC<ModalSummaryBoxProps> = ({
  title,
  icon,
  badges,
  ariaLabel,
  testId,
  className = '',
  children,
}) => {
  return (
    <section
      className={`${styles.summaryBox} ${className}`.trim()}
      aria-label={ariaLabel}
      data-testid={testId}
    >
      <div className={styles.summaryHeader}>
        <div className={styles.summaryTitle}>
          {icon && <span aria-hidden="true">{icon}</span>}
          <span>{title}</span>
        </div>
        {badges && <div className={styles.summaryBadges}>{badges}</div>}
      </div>
      <div className={styles.summaryBody}>{children}</div>
    </section>
  );
};

export default ModalSummaryBox;
