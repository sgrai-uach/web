'use client';

import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { SlidersHorizontal } from 'lucide-react';
import { formatearPrioridad } from '@/lib/utils/estadoUtils';
import styles from '@/styles/mando.module.css';

export interface PrioridadAjustadaTooltipProps {
  prioridadActual: string;
  prioridadSugerida?: string | null;
  motivo?: string | null;
}

interface TooltipCoords {
  top: number;
  left: number;
  placement: 'top' | 'bottom';
}

function leerUiScale(): number {
  if (typeof document === 'undefined') return 1;
  const raw = getComputedStyle(document.documentElement)
    .getPropertyValue('--ui-scale')
    .trim();
  const parsed = Number.parseFloat(raw);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
}

export const PrioridadAjustadaTooltip: React.FC<PrioridadAjustadaTooltipProps> = ({
  prioridadActual,
  prioridadSugerida,
  motivo,
}) => {
  const tooltipId = useId();
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [abierto, setAbierto] = useState(false);
  const [coords, setCoords] = useState<TooltipCoords>({
    top: 0,
    left: 0,
    placement: 'top',
  });

  const cancelarCierre = useCallback(() => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const calcularPosicion = useCallback(() => {
    const el = triggerRef.current;
    if (!el || typeof window === 'undefined') return;
    const rect = el.getBoundingClientRect();
    const scale = leerUiScale();
    const vw = window.innerWidth / scale;
    const margin = 8;
    const tooltipMaxWidth = 260;
    const leftRaw = rect.right / scale - tooltipMaxWidth;
    const left = Math.max(margin, Math.min(leftRaw, vw - tooltipMaxWidth - margin));

    const espacioArriba = rect.top / scale;
    const placement: 'top' | 'bottom' = espacioArriba >= 110 ? 'top' : 'bottom';
    const top =
      placement === 'top' ? rect.top / scale - 8 : rect.bottom / scale + 8;

    setCoords({ top, left, placement });
  }, []);

  const abrir = useCallback(() => {
    cancelarCierre();
    calcularPosicion();
    setAbierto(true);
  }, [calcularPosicion, cancelarCierre]);

  const programarCierre = useCallback(() => {
    cancelarCierre();
    closeTimerRef.current = setTimeout(() => {
      setAbierto(false);
    }, 120);
  }, [cancelarCierre]);

  useEffect(() => {
    return () => {
      cancelarCierre();
    };
  }, [cancelarCierre]);

  useEffect(() => {
    if (!abierto) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        cancelarCierre();
        setAbierto(false);
      }
    };
    const handleReposition = () => calcularPosicion();
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('scroll', handleReposition, true);
    window.addEventListener('resize', handleReposition);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('scroll', handleReposition, true);
      window.removeEventListener('resize', handleReposition);
    };
  }, [abierto, calcularPosicion, cancelarCierre]);

  const textoMotivo = motivo?.trim() || 'Ajustada en evaluación de terreno.';
  const tooltipNode =
    abierto && typeof document !== 'undefined'
      ? createPortal(
          <div
            id={tooltipId}
            role="tooltip"
            className={`${styles.prioridadAjustadaTooltip} ${
              coords.placement === 'top'
                ? styles.prioridadAjustadaTooltipTop
                : styles.prioridadAjustadaTooltipBottom
            }`}
            style={{
              top: `${coords.top}px`,
              left: `${coords.left}px`,
            }}
            onMouseEnter={cancelarCierre}
            onMouseLeave={programarCierre}
            onClick={(e) => e.stopPropagation()}
          >
            <strong className={styles.prioridadAjustadaTooltipTitle}>
              Prioridad ajustada manualmente
            </strong>
            {prioridadSugerida && (
              <span className={styles.prioridadAjustadaTooltipMeta}>
                Sugerida: {formatearPrioridad(prioridadSugerida)} → Asignada:{' '}
                {formatearPrioridad(prioridadActual)}
              </span>
            )}
            <span className={styles.prioridadAjustadaTooltipMotivo}>
              <strong>Motivo:</strong> {textoMotivo}
            </span>
          </div>,
          document.body
        )
      : null;

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        data-testid="indicador-prioridad-ajustada"
        className={styles.prioridadAjustadaTrigger}
        aria-label="Prioridad ajustada manualmente"
        aria-describedby={abierto ? tooltipId : undefined}
        onMouseEnter={abrir}
        onMouseLeave={programarCierre}
        onFocus={abrir}
        onBlur={programarCierre}
        onClick={(e) => {
          e.stopPropagation();
          if (abierto) {
            cancelarCierre();
            setAbierto(false);
          } else {
            abrir();
          }
        }}
      >
        <SlidersHorizontal size={12} aria-hidden="true" />
      </button>
      {tooltipNode}
    </>
  );
};
