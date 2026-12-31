'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Info,
  X,
  ClipboardCheck,
  GitCompareArrows,
  BellRing,
  Car,
  UserX,
  Shield,
  ArrowRight,
  HardHat,
  Package,
  HeartHandshake,
} from 'lucide-react';
import Button from './Button';
import Chip from './Chip';
import type { ToastMessage } from './Toast';
import { obtenerVarianteChipPrioridad } from '@/lib/utils/chipVariants';
import { formatearPrioridad } from '@/lib/utils/estadoUtils';
import styles from './ToastItem.module.css';

interface ToastItemProps {
  toast: ToastMessage;
  onRemove: (id: string) => void;
}

const TONE_CLASS_MAP: Record<string, string> = {
  success: styles.toneSuccess,
  error: styles.toneError,
  warning: styles.toneWarning,
  info: styles.toneInfo,
};

export default function ToastItem({ toast, onRemove }: ToastItemProps) {
  const toneClass = TONE_CLASS_MAP[toast.type] || styles.toneInfo;
  const totalDuration = toast.durationMs ?? 6000;

  const [isPaused, setIsPaused] = useState(false);
  const isPausedRef = useRef(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const remainingTimeRef = useRef<number>(totalDuration);
  const startTimeRef = useRef<number>(0);

  const clearTimer = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const startTimer = () => {
    if (remainingTimeRef.current <= 0) return;
    clearTimer();
    startTimeRef.current = Date.now();
    timerRef.current = setTimeout(() => {
      onRemove(toast.id);
    }, remainingTimeRef.current);
  };

  useEffect(() => {
    if (totalDuration > 0) {
      startTimer();
    }
    return () => clearTimer();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [toast.id]);

  const pauseTimer = () => {
    if (isPausedRef.current || totalDuration <= 0) return;
    isPausedRef.current = true;
    clearTimer();
    const elapsed = Date.now() - startTimeRef.current;
    remainingTimeRef.current = Math.max(0, remainingTimeRef.current - elapsed);
    setIsPaused(true);
  };

  const resumeTimer = () => {
    if (!isPausedRef.current || totalDuration <= 0) return;
    isPausedRef.current = false;
    setIsPaused(false);
    startTimer();
  };

  const handleBlur = (e: React.FocusEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
      resumeTimer();
    }
  };

  const renderIcon = () => {
    if (toast.icon) {
      if (typeof toast.icon === 'string') {
        switch (toast.icon) {
          case 'reporte':
            return <ClipboardCheck size={18} />;
          case 'reclasificacion':
            return <GitCompareArrows size={18} />;
          case 'incidente':
            return <BellRing size={18} />;
          case 'patrulla':
            return <Car size={18} />;
          case 'cuadrilla':
            return <HardHat size={18} />;
          case 'inventario':
            return <Package size={18} />;
          case 'rechazo':
            return <UserX size={18} />;
          case 'operativo':
            return <Shield size={18} />;
          case 'asistencia_social':
            return <HeartHandshake size={18} />;
          default:
            break;
        }
      } else {
        return toast.icon;
      }
    }

    switch (toast.type) {
      case 'success':
        return <CheckCircle2 size={18} />;
      case 'error':
        return <AlertCircle size={18} />;
      case 'warning':
        return <AlertTriangle size={18} />;
      case 'info':
      default:
        return <Info size={18} />;
    }
  };

  return (
    <div
      role="alert"
      onMouseEnter={pauseTimer}
      onMouseLeave={resumeTimer}
      onFocus={pauseTimer}
      onBlur={handleBlur}
      className={`${styles.toast} ${toneClass}`}
    >
      {/* Caja de ícono semántico */}
      <div className={styles.iconBox}>
        {renderIcon()}
      </div>

      <div className={styles.content}>
        {/* Cabecera: Título y Badges */}
        <div className={styles.headerRow}>
          {toast.title && (
            <div className={styles.title}>
              {toast.title}
            </div>
          )}

          <div className={styles.badges}>
            {toast.codeBadge && (
              <Chip variant="neutral" size="sm">
                {toast.codeBadge}
              </Chip>
            )}
            {toast.priorityBadge && (
              <Chip variant={obtenerVarianteChipPrioridad(toast.priorityBadge)} size="sm">
                {formatearPrioridad(toast.priorityBadge, toast.priorityBadge)}
              </Chip>
            )}
          </div>
        </div>

        {/* Mensaje descriptivo */}
        <div className={styles.message}>
          {toast.message}
        </div>

        {/* Bloque estructurado de detalles */}
        {toast.details && toast.details.length > 0 && (
          <div className={styles.detailsBox}>
            {toast.details.map((item, idx) => (
              <div key={idx} className={styles.detailRow}>
                <span className={styles.detailLabel}>
                  {item.label}:
                </span>
                <span className={styles.detailValue}>{item.value}</span>
              </div>
            ))}
          </div>
        )}

        {/* Botón de acción contextual */}
        {toast.action && (
          <div className={styles.actionRow}>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              className={styles.actionBtn}
              onClick={() => {
                toast.action?.onClick();
                onRemove(toast.id);
              }}
            >
              <span>{toast.action.label}</span>
              <ArrowRight size={13} />
            </Button>
          </div>
        )}
      </div>

      <Button
        type="button"
        variant="ghost"
        size="sm"
        className={styles.closeBtn}
        onClick={() => onRemove(toast.id)}
        aria-label="Cerrar notificación"
      >
        <X size={16} />
      </Button>

      {totalDuration > 0 && (
        <div className={styles.progressTrack} aria-hidden="true">
          <div
            data-testid="toast-progress-bar"
            data-paused={isPaused ? 'true' : 'false'}
            className={`${styles.progressBar} ${isPaused ? styles.progressBarPaused : ''}`.trim()}
            style={{ animationDuration: `${totalDuration}ms` }}
          />
        </div>
      )}
    </div>
  );
}
