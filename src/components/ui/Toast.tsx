'use client';

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useOptionalAuth } from '@/context/AuthContext';
import { emitirNotificacionOperativaLocal } from '@/lib/notifications/notificacionesBus';
import { crearNotificacionOperativa } from '@/services/notificacionesOperativasService';
import ToastItem from './ToastItem';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export type ToastIconType =
  | 'reporte'
  | 'reclasificacion'
  | 'incidente'
  | 'patrulla'
  | 'cuadrilla'
  | 'inventario'
  | 'rechazo'
  | 'operativo'
  | 'asistencia_social';

export interface ToastDetailItem {
  label: string;
  value: string;
}

export interface ToastAction {
  label: string;
  onClick: () => void;
}

export interface ToastOptions {
  durationMs?: number;
  icon?: ToastIconType | React.ReactNode;
  codeBadge?: string;
  priorityBadge?: string;
  details?: ToastDetailItem[];
  action?: ToastAction;
  /** Clave opcional para evitar toasts duplicados en una ventana de tiempo */
  dedupKey?: string;
  /** Si es false, no se persiste en el Centro de Notificaciones (ej. toasts originados desde el propio centro) */
  persistirEnCentro?: boolean;
  /** Tipo de entidad asociada para navegación en el Centro de Notificaciones */
  entidadTipo?: string;
  /** ID UUID de la entidad asociada para navegación en el Centro de Notificaciones */
  entidadId?: string;
  /** Ruta interna opcional de destino al hacer clic en el Centro de Notificaciones */
  rutaDestino?: string;
  /** Tipo explícito de notificación operativa */
  tipoNotificacion?: string;
}

export interface ToastMessage extends ToastOptions {
  id: string;
  type: ToastType;
  title?: string;
  message: string;
}

interface ToastContextValue {
  showToast: (toast: Omit<ToastMessage, 'id'>) => void;
  showSuccess: (message: string, title?: string, options?: ToastOptions) => void;
  showError: (message: string, title?: string, options?: ToastOptions) => void;
  showWarning: (message: string, title?: string, options?: ToastOptions) => void;
  showInfo: (message: string, title?: string, options?: ToastOptions) => void;
  removeToast: (id: string) => void;
}

const DEFAULT_TITLES: Record<ToastType, string> = {
  success: 'Operación exitosa',
  error: 'Error',
  warning: 'Atención',
  info: 'Información',
};

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast debe ser usado dentro de un ToastProvider');
  }
  return context;
}

export function useOptionalToast(): ToastContextValue | null {
  return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const auth = useOptionalAuth();
  const authRef = useRef<{ estaAutenticado: boolean; usuarioId: string | null }>({
    estaAutenticado: Boolean(auth?.estaAutenticado),
    usuarioId: auth?.usuario?.id ?? null,
  });

  useEffect(() => {
    authRef.current = {
      estaAutenticado: Boolean(auth?.estaAutenticado),
      usuarioId: auth?.usuario?.id ?? null,
    };
  }, [auth?.estaAutenticado, auth?.usuario?.id]);

  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const recentToastsRef = useRef<Map<string, number>>(new Map());

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    ({
      type,
      title,
      message,
      durationMs = 6000,
      dedupKey,
      persistirEnCentro = true,
      entidadTipo,
      entidadId,
      rutaDestino,
      tipoNotificacion,
      ...rest
    }: Omit<ToastMessage, 'id'>) => {
      const fingerprint = dedupKey || `${type}|${title || ''}|${rest.codeBadge || ''}|${message}`;
      const ahora = Date.now();
      const ultimaVez = recentToastsRef.current.get(fingerprint);
      if (ultimaVez && ahora - ultimaVez < 3000) {
        return;
      }
      recentToastsRef.current.set(fingerprint, ahora);

      const id = `${ahora}-${Math.random().toString(36).substring(2, 7)}`;
      const newToast: ToastMessage = {
        id,
        type,
        title,
        message,
        durationMs,
        dedupKey,
        persistirEnCentro,
        entidadTipo,
        entidadId,
        rutaDestino,
        tipoNotificacion,
        ...rest,
      };
      setToasts((prev) => {
        const yaVisible = prev.some(
          (t) =>
            (t.dedupKey || `${t.type}|${t.title || ''}|${t.codeBadge || ''}|${t.message}`) ===
            fingerprint
        );
        return yaVisible ? prev : [...prev, newToast];
      });

      const mensajeLimpio = message.trim();
      if (
        persistirEnCentro !== false &&
        mensajeLimpio.length > 0 &&
        authRef.current.estaAutenticado &&
        authRef.current.usuarioId
      ) {
        const tituloFinal = (title?.trim() || DEFAULT_TITLES[type]).slice(0, 200);
        const mensajeFinal = mensajeLimpio.slice(0, 2000);
        void crearNotificacionOperativa({
          tipo: tipoNotificacion || `TOAST_${type.toUpperCase()}`,
          severidad: type,
          titulo: tituloFinal,
          mensaje: mensajeFinal,
          entidadTipo: entidadTipo ?? null,
          entidadId: entidadId ?? null,
          dedupKey: fingerprint.slice(0, 180),
          metadatos: {
            origen: 'TOAST_WEB',
            severidad: type,
            ...(rest.codeBadge ? { codeBadge: rest.codeBadge } : {}),
            ...(rest.priorityBadge ? { priorityBadge: rest.priorityBadge } : {}),
            ...(typeof rest.icon === 'string' ? { icon: rest.icon } : {}),
            ...(rest.details && rest.details.length > 0 ? { details: rest.details } : {}),
            ...(rutaDestino ? { rutaDestino } : {}),
          },
        })
          .then((creada) => {
            if (creada) {
              emitirNotificacionOperativaLocal(creada);
            }
          })
          .catch(() => {
            // Best-effort: nunca interrumpir la UI por fallos transitorios de persistencia
          });
      }
    },
    []
  );

  const showSuccess = useCallback(
    (m: string, t = 'Operación exitosa', opts?: ToastOptions) =>
      showToast({ type: 'success', title: t, message: m, durationMs: 5000, ...opts }),
    [showToast]
  );

  const showError = useCallback(
    (m: string, t = 'Error', opts?: ToastOptions) =>
      showToast({ type: 'error', title: t, message: m, durationMs: 8000, ...opts }),
    [showToast]
  );

  const showWarning = useCallback(
    (m: string, t = 'Atención', opts?: ToastOptions) =>
      showToast({ type: 'warning', title: t, message: m, durationMs: 7000, ...opts }),
    [showToast]
  );

  const showInfo = useCallback(
    (m: string, t = 'Información', opts?: ToastOptions) =>
      showToast({ type: 'info', title: t, message: m, durationMs: 6000, ...opts }),
    [showToast]
  );

  return (
    <ToastContext.Provider value={{ showToast, showSuccess, showError, showWarning, showInfo, removeToast }}>
      {children}
      <div
        id="toast-container"
        style={{
          position: 'fixed',
          top: '1.5rem',
          right: '1.5rem',
          zIndex: 9999,
          display: 'flex',
          flexDirection: 'column',
          gap: '0.75rem',
          maxWidth: '440px',
          width: 'calc(100vw / var(--ui-scale, 1) - 3rem)',
          pointerEvents: 'none',
        }}
      >
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} onRemove={removeToast} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}
