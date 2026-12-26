'use client';

import React from 'react';
import Link from 'next/link';
import styles from './TableRowActions.module.css';

export type TableActionTone =
  | 'neutral'
  | 'primary'
  | 'teal'
  | 'success'
  | 'warning'
  | 'danger';

export interface TableRowActionItem {
  id: string;
  label: string;
  ariaLabel?: string;
  title?: string;
  icon?: React.ReactNode;
  tone?: TableActionTone;
  onClick?: () => void;
  href?: string;
  disabled?: boolean;
  /** Si es true, conserva el carril vacío (espaciador invisible) para mantener alineación vertical entre filas. */
  placeholder?: boolean;
  /** Fuerza mostrar texto visible aunque el grupo use `mode="icon"`. */
  showLabel?: boolean;
  minWidth?: number;
  testId?: string;
}

export interface TableRowActionsProps {
  actions: ReadonlyArray<TableRowActionItem>;
  mode?: 'icon' | 'labeled';
  className?: string;
}

const TONE_CLASS: Record<TableActionTone, string> = {
  neutral: styles.neutral,
  primary: styles.primary,
  teal: styles.teal,
  success: styles.success,
  warning: styles.warning,
  danger: styles.danger,
};

/**
 * Grupo estandarizado de acciones por fila en tablas (carriles alineados y paleta outline semántica).
 */
export function TableRowActions({
  actions,
  mode = 'icon',
  className = '',
}: TableRowActionsProps) {
  return (
    <div
      className={`${styles.group} ${className}`.trim()}
      onClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => e.stopPropagation()}
    >
      {actions.map((item) => {
        if (item.placeholder) {
          return (
            <span
              key={item.id}
              aria-hidden="true"
              className={styles.placeholder}
              style={
                item.minWidth ? { width: `${item.minWidth}px` } : undefined
              }
            />
          );
        }

        const showText = mode === 'labeled' || Boolean(item.showLabel) || !item.icon;
        const toneClass = TONE_CLASS[item.tone ?? 'neutral'] ?? styles.neutral;
        const sizeClass = showText ? styles.labeled : styles.iconOnly;
        const classes = `${styles.actionBtn} ${sizeClass} ${toneClass}`.trim();
        const ariaLabel = item.ariaLabel ?? item.label;
        const tooltip = item.title ?? item.label;
        const inlineStyle =
          showText && item.minWidth
            ? { minWidth: `${item.minWidth}px` }
            : undefined;

        if (item.href && !item.disabled) {
          return (
            <Link
              key={item.id}
              href={item.href}
              className={classes}
              style={inlineStyle}
              aria-label={ariaLabel}
              title={tooltip}
              data-testid={item.testId}
            >
              {item.icon && <span aria-hidden="true">{item.icon}</span>}
              {showText && <span>{item.label}</span>}
            </Link>
          );
        }

        const buttonEl = (
          <button
            key={item.disabled ? undefined : item.id}
            type="button"
            className={classes}
            style={inlineStyle}
            disabled={item.disabled}
            onClick={item.onClick}
            aria-label={ariaLabel}
            title={tooltip}
            data-testid={item.testId}
          >
            {item.icon && <span aria-hidden="true">{item.icon}</span>}
            {showText && <span>{item.label}</span>}
          </button>
        );

        if (item.disabled) {
          return (
            <span key={item.id} className={styles.disabledWrap} title={tooltip}>
              {buttonEl}
            </span>
          );
        }

        return buttonEl;
      })}
    </div>
  );
}

export default TableRowActions;
