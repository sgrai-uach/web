'use client';

import React from 'react';
import styles from './Modal.module.css';

export interface ModalKeyValueItem {
  label: string;
  value: React.ReactNode;
  fullWidth?: boolean;
  title?: string;
}

export interface ModalKeyValueGridProps {
  items: ModalKeyValueItem[];
  columns?: 1 | 2 | 'auto';
  className?: string;
}

/**
 * Grilla estandarizada de pares etiqueta-valor dentro de modales.
 */
export const ModalKeyValueGrid: React.FC<ModalKeyValueGridProps> = ({
  items,
  columns = 2,
  className = '',
}) => {
  const colClass =
    columns === 1
      ? styles.kvGridSingle
      : columns === 'auto'
        ? styles.kvGridAuto
        : '';

  return (
    <div className={`${styles.kvGrid} ${colClass} ${className}`.trim()}>
      {items.map((item) => (
        <div
          key={item.label}
          className={`${styles.kvItem} ${item.fullWidth ? styles.kvFull : ''}`.trim()}
        >
          <span className={styles.kvLabel}>{item.label}</span>
          <span className={styles.kvValue} title={item.title}>
            {item.value}
          </span>
        </div>
      ))}
    </div>
  );
};

export default ModalKeyValueGrid;
