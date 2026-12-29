'use client';

import React from 'react';
import Heading from '@/components/ui/Heading';
import styles from './Modal.module.css';

export type ModalSectionAccent = 'none' | 'teal' | 'warning' | 'danger' | 'success';

export interface ModalSectionCardProps {
  title?: React.ReactNode;
  icon?: React.ReactNode;
  badge?: React.ReactNode;
  actions?: React.ReactNode;
  accent?: ModalSectionAccent;
  ariaLabel?: string;
  testId?: string;
  className?: string;
  children: React.ReactNode;
}

const ACCENT_CLASS_MAP: Record<ModalSectionAccent, string> = {
  none: '',
  teal: styles.sectionAccentTeal,
  warning: styles.sectionAccentWarning,
  danger: styles.sectionAccentDanger,
  success: styles.sectionAccentSuccess,
};

/**
 * Tarjeta blanca plana de sección interna para modales SGRAI.
 */
export const ModalSectionCard: React.FC<ModalSectionCardProps> = ({
  title,
  icon,
  badge,
  actions,
  accent = 'none',
  ariaLabel,
  testId,
  className = '',
  children,
}) => {
  const accentClass = ACCENT_CLASS_MAP[accent] || '';
  const hasHeader = Boolean(title || icon || badge !== undefined || actions);

  return (
    <section
      className={`${styles.sectionCard} ${accentClass} ${className}`.trim()}
      aria-label={ariaLabel}
      data-testid={testId}
    >
      {hasHeader && (
        <div className={styles.sectionHeader}>
          <div className={styles.sectionTitleGroup}>
            {icon && (
              <span className={styles.sectionIcon} aria-hidden="true">
                {icon}
              </span>
            )}
            {title && (
              <Heading as="h3" variant="h4" color="teal-dark" noMargin>
                {title}
              </Heading>
            )}
            {badge !== undefined && (
              <span className={styles.sectionBadge}>{badge}</span>
            )}
          </div>
          {actions && <div className={styles.sectionActions}>{actions}</div>}
        </div>
      )}
      <div className={styles.sectionBody}>{children}</div>
    </section>
  );
};

export default ModalSectionCard;
