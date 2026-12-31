'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Check, Monitor, RotateCcw } from 'lucide-react';
import { useUiScale } from '@/context/UiScaleContext';
import styles from './HeaderUtilityControls.module.css';

export default function UiScaleWidget() {
  const { scale, setScale, resetScale, isDefault, options } = useUiScale();
  const [scaleMenuOpen, setScaleMenuOpen] = useState(false);
  const scaleMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!scaleMenuOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (scaleMenuRef.current && !scaleMenuRef.current.contains(event.target as Node)) {
        setScaleMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setScaleMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [scaleMenuOpen]);

  const porcentajeActual = `${Math.round(scale * 100)}%`;

  return (
    <div className={styles.controlWrapper} ref={scaleMenuRef}>
      <button
        type="button"
        className={`${styles.utilityBtn} ${styles.utilityBtnLabeled}`}
        onClick={() => setScaleMenuOpen((prev) => !prev)}
        aria-label="Ajustar escala de pantalla"
        aria-expanded={scaleMenuOpen}
        aria-haspopup="menu"
        data-testid="ui-scale-btn"
        title={`Escala actual: ${porcentajeActual} (guardada en este navegador)`}
      >
        <Monitor size={15} aria-hidden="true" />
        <span>{porcentajeActual}</span>
      </button>

      {scaleMenuOpen && (
        <div
          className={`${styles.popover} ${styles.popoverScale}`}
          role="menu"
          aria-label="Opciones de escala"
        >
          <div className={styles.popoverHeader}>
            <span className={styles.popoverTitle}>Escala de pantalla</span>
          </div>

          <div className={styles.popoverBody}>
            {options.map((opt) => {
              const isActive = scale === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="menuitemradio"
                  aria-checked={isActive}
                  className={`${styles.scaleOption} ${isActive ? styles.scaleOptionActive : ''}`.trim()}
                  onClick={() => {
                    setScale(opt.value);
                    setScaleMenuOpen(false);
                  }}
                >
                  <span className={styles.scaleOptionText}>
                    <strong>{opt.percentage}</strong> {opt.label}
                  </span>
                  {isActive && <Check size={14} aria-hidden="true" />}
                </button>
              );
            })}
          </div>

          <div className={styles.popoverFooter}>
            <span className={styles.scaleHint}>Guardado solo en este navegador</span>
            {!isDefault && (
              <button
                type="button"
                className={styles.scaleResetBtn}
                onClick={() => {
                  resetScale();
                  setScaleMenuOpen(false);
                }}
              >
                <RotateCcw size={12} aria-hidden="true" />
                <span>Restablecer (100%)</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
