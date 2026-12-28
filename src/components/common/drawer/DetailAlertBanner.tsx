'use client';

import React from 'react';
import styles from './DetailDrawer.module.css';

export type DetailAlertVariant = 'info' | 'success' | 'warning' | 'danger' | 'neutral';

export interface DetailAlertBannerProps {
  variant: DetailAlertVariant;
  title?: React.ReactNode;
  icon?: React.ReactNode;
  meta?: React.ReactNode;
  chips?: React.ReactNode;
  action?: React.ReactNode;
  children?: React.ReactNode;
  role?: 'status' | 'alert';
  testId?: string;
  compact?: boolean;
  className?: string;
}

const VARIANT_BOX_MAP: Record<DetailAlertVariant, string> = {
  info: styles.alertInfo,
  success: styles.alertSuccess,
  warning: styles.alertWarning,
  danger: styles.alertDanger,
  neutral: styles.alertNeutral,
};

const VARIANT_TITLE_MAP: Record<DetailAlertVariant, string> = {
  info: styles.alertTitleInfo,
  success: styles.alertTitleSuccess,
  warning: styles.alertTitleWarning,
  danger: styles.alertTitleDanger,
  neutral: '',
};

export const DetailAlertBanner: React.FC<DetailAlertBannerProps> = ({
  variant,
  title,
  icon,
  meta,
  chips,
  action,
  children,
  role,
  testId,
  compact = false,
  className = '',
}) => {
  return (
    <div
      role={role}
      data-testid={testId}
      className={`${styles.alertBanner} ${VARIANT_BOX_MAP[variant]} ${compact ? styles.alertCompact : ''} ${className}`.trim()}
    >
      {(title || meta) && (
        <div className={styles.alertTop}>
          {title && (
            <strong className={`${styles.alertTitleRow} ${VARIANT_TITLE_MAP[variant]}`.trim()}>
              {icon}
              <span>{title}</span>
            </strong>
          )}
          {meta && <span className={styles.alertMeta}>{meta}</span>}
        </div>
      )}

      {(children || action) && (
        <div className={styles.alertBodyRow}>
          {children && <div className={styles.alertBody}>{children}</div>}
          {action && <div className={styles.alertAction}>{action}</div>}
        </div>
      )}

      {chips && <div className={styles.alertChips}>{chips}</div>}
    </div>
  );
};

export default DetailAlertBanner;
