'use client';

import React from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
  ShieldAlert,
} from 'lucide-react';
import styles from './Modal.module.css';

export type ModalAlertVariant =
  | 'info'
  | 'success'
  | 'warning'
  | 'danger'
  | 'neutral';

export interface ModalAlertBoxProps {
  variant?: ModalAlertVariant;
  title?: React.ReactNode;
  icon?: React.ReactNode;
  role?: 'alert' | 'status';
  action?: React.ReactNode;
  testId?: string;
  className?: string;
  children: React.ReactNode;
}

const VARIANT_CLASS_MAP: Record<ModalAlertVariant, string> = {
  info: styles.alertInfo,
  success: styles.alertSuccess,
  warning: styles.alertWarning,
  danger: styles.alertDanger,
  neutral: styles.alertNeutral,
};

function renderDefaultIcon(variant: ModalAlertVariant): React.ReactNode {
  switch (variant) {
    case 'success':
      return <CheckCircle2 size={18} aria-hidden="true" />;
    case 'warning':
      return <AlertTriangle size={18} aria-hidden="true" />;
    case 'danger':
      return <AlertCircle size={18} aria-hidden="true" />;
    case 'neutral':
      return <ShieldAlert size={18} aria-hidden="true" />;
    case 'info':
    default:
      return <Info size={18} aria-hidden="true" />;
  }
}

/**
 * Recuadro de alerta, advertencia operativa, rechazo o nota de auditoría dentro de un modal.
 */
export const ModalAlertBox: React.FC<ModalAlertBoxProps> = ({
  variant = 'info',
  title,
  icon,
  role,
  action,
  testId,
  className = '',
  children,
}) => {
  const variantClass = VARIANT_CLASS_MAP[variant] || styles.alertInfo;
  const resolvedRole =
    role ?? (variant === 'danger' ? 'alert' : 'status');

  return (
    <div
      className={`${styles.alertBox} ${variantClass} ${className}`.trim()}
      role={resolvedRole}
      data-testid={testId}
    >
      <div className={styles.alertMain}>
        <span className={styles.alertIcon} aria-hidden="true">
          {icon ?? renderDefaultIcon(variant)}
        </span>
        <div className={styles.alertContent}>
          {title && <div className={styles.alertTitle}>{title}</div>}
          <div>{children}</div>
        </div>
      </div>
      {action && <div className={styles.alertAction}>{action}</div>}
    </div>
  );
};

export default ModalAlertBox;
