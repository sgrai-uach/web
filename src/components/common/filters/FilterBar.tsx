'use client';

import React, { useEffect, useState } from 'react';
import { SlidersHorizontal, ChevronDown, ChevronUp } from 'lucide-react';
import styles from './FilterComponents.module.css';

export interface FilterBarProps {
  children: React.ReactNode;
  pinnedContent?: React.ReactNode;
  expandirSenal?: number;
  titulo?: string;
  collapsible?: boolean;
  defaultCollapsed?: boolean;
  storageKey?: string;
  totalFiltrosActivos?: number;
  headerActions?: React.ReactNode;
  collapsibleOnMobile?: boolean; // Compatibilidad hacia atrás
  className?: string;
  style?: React.CSSProperties;
}

export function FilterBar({
  children,
  pinnedContent,
  expandirSenal = 0,
  titulo = 'Filtros y Búsqueda',
  collapsible = true,
  defaultCollapsed = false,
  storageKey,
  totalFiltrosActivos = 0,
  headerActions,
  collapsibleOnMobile,
  className = '',
  style,
}: FilterBarProps) {
  // Si se pasa collapsibleOnMobile y no se especifica collapsible explícitamente, se respeta
  const puedeColapsar = collapsible || Boolean(collapsibleOnMobile);
  const [colapsado, setColapsado] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !storageKey) return defaultCollapsed;
    try {
      const guardado = localStorage.getItem(storageKey);
      if (guardado !== null) {
        return guardado === 'true';
      }
    } catch {
      // Modo seguro si localStorage está deshabilitado o restringido
    }
    return defaultCollapsed;
  });

  const [ultimaSenalExpansion, setUltimaSenalExpansion] = useState<number>(expandirSenal);
  if (expandirSenal !== ultimaSenalExpansion) {
    setUltimaSenalExpansion(expandirSenal);
    if (expandirSenal > 0 && colapsado) {
      setColapsado(false);
    }
  }

  useEffect(() => {
    if (storageKey && typeof window !== 'undefined') {
      try {
        localStorage.setItem(storageKey, String(colapsado));
      } catch {}
    }
  }, [colapsado, storageKey]);

  const alternarColapso = () => {
    setColapsado((prev) => !prev);
  };

  return (
    <section
      className={`${styles.filterContainer} ${className}`.trim()}
      style={style}
      aria-label="Controles de filtrado de listado"
    >
      {/* Barra de cabecera estándar con título, chevron en línea, badge y acciones */}
      <div className={styles.filterHeaderBar}>
        <div className={styles.filterHeaderLeft}>
          {puedeColapsar ? (
            <button
              type="button"
              onClick={alternarColapso}
              className={styles.titleToggleBtn}
              data-testid="btn-toggle-filtros"
              aria-expanded={!colapsado}
              title={colapsado ? 'Expandir filtros' : 'Minimizar filtros'}
              aria-label={colapsado ? `Expandir ${titulo.toLowerCase()}` : `Minimizar ${titulo.toLowerCase()}`}
            >
              <SlidersHorizontal size={14} aria-hidden="true" />
              <span>{titulo}</span>
              <span className={styles.chevronInline} aria-hidden="true">
                {colapsado ? <ChevronDown size={15} /> : <ChevronUp size={15} />}
              </span>
              <span className={styles.srOnly}>
                {colapsado ? 'Expandir filtros' : 'Minimizar filtros'}
              </span>
            </button>
          ) : (
            <span className={styles.filterHeaderTitle}>
              <SlidersHorizontal size={14} aria-hidden="true" />
              <span>{titulo}</span>
            </span>
          )}

          {totalFiltrosActivos > 0 && (
            <span
              className={styles.activeBadge}
              data-testid="badge-filtros-activos"
              aria-label={`${totalFiltrosActivos} filtros activos`}
            >
              {totalFiltrosActivos} activo{totalFiltrosActivos > 1 ? 's' : ''}
            </span>
          )}
        </div>

        {headerActions && (
          <div className={styles.filterHeaderRight}>
            {headerActions}
          </div>
        )}
      </div>

      {pinnedContent && (
        <div className={styles.filterPinned}>{pinnedContent}</div>
      )}

      {/* Cuerpo de controles desplegable */}
      {!colapsado && <div className={styles.filterBody}>{children}</div>}
    </section>
  );
}

export default FilterBar;
