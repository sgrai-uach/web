'use client';

import React from 'react';
import styles from './DetailDrawer.module.css';

export interface DetailKeyValueItem {
  label: string;
  value: React.ReactNode;
  fullWidth?: boolean;
  testId?: string;
}

export interface DetailKeyValueGridProps {
  items: DetailKeyValueItem[];
  columns?: 1 | 2;
  className?: string;
}

export const DetailKeyValueGrid: React.FC<DetailKeyValueGridProps> = ({
  items,
  columns = 2,
  className = '',
}) => {
  if (items.length === 0) return null;

  return (
    <div
      className={`${styles.kvGrid} ${columns === 1 ? styles.kvGridSingle : ''} ${className}`.trim()}
    >
      {items.map((item, idx) => (
        <div
          key={`${item.label}-${idx}`}
          className={`${styles.kvItem} ${item.fullWidth ? styles.kvFull : ''}`.trim()}
        >
          <span className={styles.kvLabel}>{item.label}</span>
          <span className={styles.kvValue} data-testid={item.testId}>
            {item.value}
          </span>
        </div>
      ))}
    </div>
  );
};

export default DetailKeyValueGrid;
