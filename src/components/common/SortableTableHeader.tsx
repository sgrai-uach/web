'use client';

import React from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import tableStyles from './StandardTable.module.css';

export type SortDirection = 'asc' | 'desc';

export interface SortableTableHeaderProps<T extends string> {
  label: string;
  field: T;
  activeField?: T | null;
  direction?: SortDirection;
  onSort?: (field: T) => void;
  align?: 'left' | 'center' | 'right';
  className?: string;
}

/**
 * Celda de encabezado estándar con botón de ordenamiento accesible (`aria-sort`).
 * Si no se provee `onSort`, renderiza un `<th>` estático manteniendo compatibilidad.
 */
export function SortableTableHeader<T extends string>({
  label,
  field,
  activeField,
  direction = 'asc',
  onSort,
  align = 'left',
  className = '',
}: SortableTableHeaderProps<T>) {
  const alignThClass =
    align === 'center'
      ? tableStyles.thCenter
      : align === 'right'
        ? tableStyles.thRight
        : '';

  if (!onSort) {
    return (
      <th scope="col" className={`${alignThClass} ${className}`.trim() || undefined}>
        {label}
      </th>
    );
  }

  const isActive = activeField === field;
  const ariaSort = isActive
    ? direction === 'asc'
      ? 'ascending'
      : 'descending'
    : 'none';

  const alignBtnClass =
    align === 'center'
      ? tableStyles.sortButtonCenter
      : align === 'right'
        ? tableStyles.sortButtonRight
        : '';

  return (
    <th
      scope="col"
      aria-sort={ariaSort}
      className={`${alignThClass} ${className}`.trim() || undefined}
    >
      <button
        type="button"
        onClick={() => onSort(field)}
        className={`${tableStyles.sortButton} ${alignBtnClass} ${
          isActive ? tableStyles.sortButtonActive : ''
        }`.trim()}
      >
        <span>{label}</span>
        {isActive ? (
          direction === 'asc' ? (
            <ArrowUp size={13} className={tableStyles.sortIcon} aria-hidden="true" />
          ) : (
            <ArrowDown size={13} className={tableStyles.sortIcon} aria-hidden="true" />
          )
        ) : (
          <ArrowUpDown
            size={13}
            className={tableStyles.sortIconInactive}
            aria-hidden="true"
          />
        )}
      </button>
    </th>
  );
}

export default SortableTableHeader;
