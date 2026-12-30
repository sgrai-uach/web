'use client';

import React, { useRef } from 'react';
import styles from './PageTabs.module.css';

export interface PageTabItem<T extends string | number = string> {
  id: T;
  label: string;
  icon?: React.ReactNode;
  /** Contador o etiqueta corta opcional (ej. número de cuadrantes). */
  badge?: string | number;
  disabled?: boolean;
  /** Muestra un indicador visual de error (útil en formularios multipestaña como FIBE). */
  hasError?: boolean;
  errorAriaLabel?: string;
  title?: string;
}

export interface PageTabsProps<T extends string | number = string> {
  tabs: ReadonlyArray<PageTabItem<T>>;
  activeTab: T;
  onChange: (tabId: T) => void;
  ariaLabel: string;
  /** 'page' para navegación principal de módulo; 'compact' para modales/drawers. */
  variant?: 'page' | 'compact';
  /** Permite salto de línea en vez de scroll horizontal cuando hay espacio limitado. */
  wrap?: boolean;
  className?: string;
  testId?: string;
}

/**
 * Barra de pestañas jerárquicas institucionales (WAI-ARIA `tablist` / `tab`).
 */
export function PageTabs<T extends string | number = string>({
  tabs,
  activeTab,
  onChange,
  ariaLabel,
  variant = 'page',
  wrap = false,
  className = '',
  testId,
}: PageTabsProps<T>) {
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    currentIndex: number
  ) => {
    const enabledIndices = tabs
      .map((tab, index) => (tab.disabled ? -1 : index))
      .filter((index) => index !== -1);

    if (enabledIndices.length === 0) return;

    const currentEnabledPos = enabledIndices.indexOf(currentIndex);
    let targetIndex: number | undefined;

    switch (event.key) {
      case 'ArrowRight': {
        const nextPos =
          currentEnabledPos === -1
            ? 0
            : (currentEnabledPos + 1) % enabledIndices.length;
        targetIndex = enabledIndices[nextPos];
        break;
      }
      case 'ArrowLeft': {
        const prevPos =
          currentEnabledPos === -1
            ? enabledIndices.length - 1
            : (currentEnabledPos - 1 + enabledIndices.length) % enabledIndices.length;
        targetIndex = enabledIndices[prevPos];
        break;
      }
      case 'Home': {
        targetIndex = enabledIndices[0];
        break;
      }
      case 'End': {
        targetIndex = enabledIndices[enabledIndices.length - 1];
        break;
      }
      default:
        return;
    }

    if (targetIndex === undefined) return;

    event.preventDefault();
    const targetTab = tabs[targetIndex];
    if (!targetTab) return;

    buttonRefs.current[targetIndex]?.focus();
    if (targetTab.id !== activeTab) {
      onChange(targetTab.id);
    }
  };

  return (
    <div
      className={`${styles.wrapper} ${variant === 'compact' ? styles.compact : ''} ${className}`.trim()}
      data-testid={testId}
    >
      <div
        role="tablist"
        aria-label={ariaLabel}
        className={`${styles.tabList} ${wrap ? styles.tabListWrap : styles.tabListScroll}`}
      >
        {tabs.map((tab, index) => {
          const isActive = tab.id === activeTab;
          return (
            <button
              key={String(tab.id)}
              ref={(el) => {
                buttonRefs.current[index] = el;
              }}
              type="button"
              role="tab"
              aria-selected={isActive}
              tabIndex={isActive ? 0 : -1}
              disabled={tab.disabled}
              title={tab.title}
              className={`${styles.tab} ${isActive ? styles.tabActive : ''}`.trim()}
              onClick={() => {
                if (!tab.disabled && tab.id !== activeTab) {
                  onChange(tab.id);
                }
              }}
              onKeyDown={(event) => handleKeyDown(event, index)}
            >
              {tab.icon && (
                <span className={styles.icon} aria-hidden="true">
                  {tab.icon}
                </span>
              )}
              <span>{tab.label}</span>
              {tab.badge !== undefined && tab.badge !== null && (
                <span className={styles.badge}>{tab.badge}</span>
              )}
              {tab.hasError && (
                <span
                  className={styles.errorDot}
                  aria-label={tab.errorAriaLabel || 'Tiene errores'}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default PageTabs;
