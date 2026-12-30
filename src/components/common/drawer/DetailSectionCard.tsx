'use client';

import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import Heading from '@/components/ui/Heading';
import styles from './DetailDrawer.module.css';

export type DetailSectionAccent = 'none' | 'teal' | 'warning' | 'danger' | 'success';

export interface DetailSectionCardProps {
  title: string;
  icon?: React.ReactNode;
  badge?: string | number;
  actions?: React.ReactNode;
  footer?: React.ReactNode;
  accent?: DetailSectionAccent;
  collapsible?: boolean;
  defaultOpen?: boolean;
  ariaLabel?: string;
  testId?: string;
  className?: string;
  children: React.ReactNode;
}

const ACCENT_CLASS_MAP: Record<DetailSectionAccent, string> = {
  none: '',
  teal: styles.sectionAccentTeal,
  warning: styles.sectionAccentWarning,
  danger: styles.sectionAccentDanger,
  success: styles.sectionAccentSuccess,
};

export const DetailSectionCard: React.FC<DetailSectionCardProps> = ({
  title,
  icon,
  badge,
  actions,
  footer,
  accent = 'none',
  collapsible = false,
  defaultOpen = true,
  ariaLabel,
  testId,
  className = '',
  children,
}) => {
  const [abierto, setAbierto] = useState<boolean>(defaultOpen);
  const accentClass = ACCENT_CLASS_MAP[accent] || '';
  const estaExpandido = collapsible ? abierto : true;

  const tituloContenido = (
    <div className={styles.sectionTitleGroup}>
      {icon && (
        <span className={styles.sectionIcon} aria-hidden="true">
          {icon}
        </span>
      )}
      <Heading as="h3" variant="h4" color="teal" noMargin>
        {title}
      </Heading>
      {badge !== undefined && badge !== null && (
        <span className={styles.sectionBadge}>{badge}</span>
      )}
    </div>
  );

  return (
    <section
      className={`${styles.sectionCard} ${accentClass} ${className}`.trim()}
      aria-label={ariaLabel || title}
      data-testid={testId}
    >
      <div
        className={`${styles.sectionHeader} ${!estaExpandido ? styles.sectionHeaderCompact : ''}`.trim()}
      >
        {collapsible ? (
          <button
            type="button"
            className={styles.sectionHeaderToggle}
            aria-expanded={estaExpandido}
            onClick={() => setAbierto((prev) => !prev)}
          >
            {tituloContenido}
            <ChevronDown
              size={16}
              aria-hidden="true"
              className={`${styles.chevron} ${estaExpandido ? styles.chevronOpen : ''}`.trim()}
            />
          </button>
        ) : (
          tituloContenido
        )}
        {actions && <div className={styles.sectionActions}>{actions}</div>}
      </div>

      {estaExpandido && <div className={styles.sectionBody}>{children}</div>}
      {estaExpandido && footer && (
        <div className={styles.sectionFooter}>{footer}</div>
      )}
    </section>
  );
};

export default DetailSectionCard;
