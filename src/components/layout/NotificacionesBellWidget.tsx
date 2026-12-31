'use client';

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useRouter } from 'next/navigation';
import { AlertCircle, AlertTriangle, Bell, CheckCheck, CheckCircle2, Info } from 'lucide-react';
import { useOptionalToast } from '@/components/ui/Toast';
import { useAuth } from '@/context/AuthContext';
import { suscribirNotificacionOperativaLocal } from '@/lib/notifications/notificacionesBus';
import { getSocket } from '@/lib/socket/client';
import { suscribirSalasSocket } from '@/lib/socket/roomManager';
import {
  listarNotificacionesOperativas,
  marcarNotificacionOperativaLeida,
  marcarTodasNotificacionesOperativasLeidas,
} from '@/services/notificacionesOperativasService';
import type {
  NotificacionOperativaDTO,
  SeveridadNotificacionOperativa,
} from '@/types/notificacionOperativa';
import { formatearFechaHoraChile } from '@/lib/utils/timeUtils';
import styles from './HeaderUtilityControls.module.css';

const LIMITE_NOTIFICACIONES_CENTRO = 50;

interface PopoverPosition {
  top: number;
  left: number;
  width: number;
  maxHeight: number;
}

function getActiveUiScale(): number {
  if (typeof document === 'undefined') return 1;
  const raw = Number(document.documentElement.dataset.uiScale);
  return Number.isFinite(raw) && raw > 0 ? raw : 1;
}

function resolverSeveridadNotificacion(
  notif: NotificacionOperativaDTO
): SeveridadNotificacionOperativa {
  const sev = notif.metadatos?.severidad;
  if (sev === 'success' || sev === 'error' || sev === 'warning' || sev === 'info') {
    return sev;
  }
  switch (notif.tipo) {
    case 'SOLICITUD_APOYO_APROBADA':
    case 'RECURSO_RETORNADO_AUTOMATICAMENTE':
    case 'TOAST_SUCCESS':
      return 'success';
    case 'TOAST_ERROR':
      return 'error';
    case 'SOLICITUD_APOYO_RECHAZADA':
    case 'SOLICITUD_APOYO_CANCELADA':
    case 'TOAST_WARNING':
      return 'warning';
    default:
      return 'info';
  }
}

const TONE_CLASS_MAP: Record<SeveridadNotificacionOperativa, string> = {
  success: styles.notifToneSuccess,
  error: styles.notifToneError,
  warning: styles.notifToneWarning,
  info: styles.notifToneInfo,
};

function renderNotifIcon(severidad: SeveridadNotificacionOperativa) {
  switch (severidad) {
    case 'success':
      return <CheckCircle2 size={14} className={styles.notifToneIcon} aria-hidden="true" />;
    case 'error':
      return <AlertCircle size={14} className={styles.notifToneIcon} aria-hidden="true" />;
    case 'warning':
      return <AlertTriangle size={14} className={styles.notifToneIcon} aria-hidden="true" />;
    case 'info':
    default:
      return <Info size={14} className={styles.notifToneIcon} aria-hidden="true" />;
  }
}

export default function NotificacionesBellWidget() {
  const { usuario, estaAutenticado } = useAuth();
  const router = useRouter();
  const toast = useOptionalToast();
  const toastRef = useRef(toast);
  const [abierto, setAbierto] = useState(false);
  const [notificaciones, setNotificaciones] = useState<NotificacionOperativaDTO[]>([]);
  const [totalNoLeidas, setTotalNoLeidas] = useState(0);
  const [cargando, setCargando] = useState(false);
  const [popoverPos, setPopoverPos] = useState<PopoverPosition | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const bellBtnRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const idsRegistradosRef = useRef<Set<string>>(new Set());

  const calcularPosicionPopover = useCallback(() => {
    if (!bellBtnRef.current || typeof window === 'undefined') return;
    const rect = bellBtnRef.current.getBoundingClientRect();
    const scale = getActiveUiScale();
    const viewportWidth = window.innerWidth || 1024;
    const viewportHeight = window.innerHeight || 768;
    const scaledVw = viewportWidth / scale;
    const scaledVh = viewportHeight / scale;
    const width = Math.min(360, Math.max(240, scaledVw - 16));
    const top = Math.max(8, rect.bottom / scale + 8);
    const left = Math.max(8, Math.min(rect.right / scale - width, scaledVw - width - 8));
    const maxHeight = Math.min(440, Math.max(200, scaledVh - top - 12));
    setPopoverPos({ top, left, width, maxHeight });
  }, []);

  useEffect(() => {
    toastRef.current = toast;
  }, [toast]);

  const cargar = useCallback(async () => {
    if (!estaAutenticado || !usuario?.id) return;
    setCargando(true);
    try {
      const res = await listarNotificacionesOperativas({ limit: LIMITE_NOTIFICACIONES_CENTRO });
      idsRegistradosRef.current = new Set(res.data.map((n) => n.id));
      setNotificaciones(res.data);
      setTotalNoLeidas(res.totalNoLeidas);
    } catch {
      // Silenciar si el entorno no responde temporalmente
    } finally {
      setCargando(false);
    }
  }, [estaAutenticado, usuario?.id]);

  useEffect(() => {
    const id = queueMicrotask(() => {
      void cargar();
    });
    void id;
  }, [cargar]);

  const registrarNotificacionEntrante = useCallback(
    (notif: NotificacionOperativaDTO | null | undefined, desdeSocket: boolean) => {
      if (!notif || !notif.id) {
        if (desdeSocket) {
          void cargar();
        }
        return;
      }

      if (idsRegistradosRef.current.has(notif.id)) {
        return;
      }
      idsRegistradosRef.current.add(notif.id);

      setNotificaciones((prev) =>
        [notif, ...prev.filter((n) => n.id !== notif.id)].slice(0, LIMITE_NOTIFICACIONES_CENTRO)
      );
      if (!notif.leida) {
        setTotalNoLeidas((prev) => prev + 1);
      }

      if (desdeSocket && notif.metadatos?.origen !== 'TOAST_WEB' && toastRef.current) {
        const severidad = resolverSeveridadNotificacion(notif);
        const codeBadge =
          typeof notif.metadatos?.codeBadge === 'string' ? notif.metadatos.codeBadge : undefined;
        toastRef.current.showToast({
          type: severidad,
          title: notif.titulo,
          message: notif.mensaje,
          persistirEnCentro: false,
          dedupKey: `notif-op:${notif.id}`,
          ...(codeBadge ? { codeBadge } : {}),
        });
      }
    },
    [cargar]
  );

  useEffect(() => {
    if (!estaAutenticado || !usuario?.id) return;
    const desuscribirLocal = suscribirNotificacionOperativaLocal((notif) => {
      registrarNotificacionEntrante(notif, false);
    });

    let desuscribirSala: (() => void) | undefined;
    let socketCleanup: (() => void) | undefined;
    try {
      const socket = getSocket();
      if (socket && typeof socket.on === 'function') {
        if (!socket.connected && typeof socket.connect === 'function') {
          socket.connect();
        }
        desuscribirSala = suscribirSalasSocket(socket, [{ sala: `usuario:${usuario.id}` }]);

        const onNueva = (raw: unknown) => {
          registrarNotificacionEntrante(raw as NotificacionOperativaDTO | null | undefined, true);
        };

        socket.on('notificacion:nueva', onNueva);
        socketCleanup = () => {
          socket.off('notificacion:nueva', onNueva);
          desuscribirSala?.();
        };
      }
    } catch {
      socketCleanup = undefined;
    }

    return () => {
      desuscribirLocal();
      socketCleanup?.();
    };
  }, [estaAutenticado, usuario?.id, registrarNotificacionEntrante]);

  useLayoutEffect(() => {
    if (!abierto) return;
    calcularPosicionPopover();
    const handleReposition = () => calcularPosicionPopover();
    window.addEventListener('resize', handleReposition);
    window.addEventListener('scroll', handleReposition, true);
    return () => {
      window.removeEventListener('resize', handleReposition);
      window.removeEventListener('scroll', handleReposition, true);
    };
  }, [abierto, calcularPosicionPopover]);

  useEffect(() => {
    if (!abierto) return;
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      const dentroContenedor = containerRef.current?.contains(target);
      const dentroPopover = popoverRef.current?.contains(target);
      if (!dentroContenedor && !dentroPopover) {
        setAbierto(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAbierto(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [abierto]);

  if (!estaAutenticado || !usuario) return null;

  const handleMarcarTodas = async () => {
    try {
      await marcarTodasNotificacionesOperativasLeidas();
      setNotificaciones((prev) => prev.map((n) => ({ ...n, leida: true })));
      setTotalNoLeidas(0);
    } catch {
      // Ignorar
    }
  };

  const handleClickItem = async (notif: NotificacionOperativaDTO) => {
    if (!notif.leida) {
      try {
        await marcarNotificacionOperativaLeida(notif.id);
        setNotificaciones((prev) =>
          prev.map((n) => (n.id === notif.id ? { ...n, leida: true } : n))
        );
        setTotalNoLeidas((prev) => Math.max(0, prev - 1));
      } catch {
        // Ignorar
      }
    }
    setAbierto(false);
    const rutaDestino = notif.metadatos?.rutaDestino;
    if (notif.entidadTipo === 'solicitud_apoyo') {
      router.push('/gestion/centro-incidentes?vista=apoyo');
    } else if (notif.entidadTipo === 'incidente' && notif.entidadId) {
      router.push(`/gestion/centro-incidentes?incidenteId=${notif.entidadId}`);
    } else if (
      typeof rutaDestino === 'string' &&
      rutaDestino.startsWith('/') &&
      !rutaDestino.startsWith('//')
    ) {
      router.push(rutaDestino);
    }
  };

  const popoverNode =
    abierto && (
      <div
        ref={popoverRef}
        role="dialog"
        aria-label="Centro de notificaciones operativas"
        data-testid="notificaciones-dropdown"
        className={`${styles.popover} ${styles.popoverNotif} ${styles.popoverPortal}`}
        style={
          popoverPos
            ? {
                top: `${popoverPos.top}px`,
                left: `${popoverPos.left}px`,
                width: `${popoverPos.width}px`,
                maxHeight: `${popoverPos.maxHeight}px`,
              }
            : undefined
        }
      >
        <div className={styles.popoverHeader}>
          <span className={styles.popoverTitle}>
            Notificaciones ({totalNoLeidas})
          </span>
          {totalNoLeidas > 0 && (
            <button
              type="button"
              onClick={handleMarcarTodas}
              className={styles.popoverHeaderAction}
            >
              <CheckCheck size={13} aria-hidden="true" />
              <span>Marcar todas</span>
            </button>
          )}
        </div>

        <div className={styles.popoverBody}>
          {cargando && notificaciones.length === 0 ? (
            <div className={styles.emptyState}>
              Cargando notificaciones...
            </div>
          ) : notificaciones.length === 0 ? (
            <div className={styles.emptyState}>
              No tiene notificaciones recientes.
            </div>
          ) : (
            notificaciones.map((n) => {
              const severidad = resolverSeveridadNotificacion(n);
              const toneClass = TONE_CLASS_MAP[severidad];
              const codeBadge =
                typeof n.metadatos?.codeBadge === 'string' ? n.metadatos.codeBadge : null;

              return (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => void handleClickItem(n)}
                  className={`${styles.notifItem} ${toneClass} ${!n.leida ? styles.notifItemUnread : ''}`.trim()}
                >
                  <span className={styles.notifTopRow}>
                    <span
                      className={`${styles.notifTitle} ${!n.leida ? styles.notifTitleUnread : ''}`.trim()}
                    >
                      {renderNotifIcon(severidad)}
                      <span>{n.titulo}</span>
                    </span>
                    {codeBadge && (
                      <span className={styles.notifCodeBadge}>{codeBadge}</span>
                    )}
                  </span>
                  <span className={styles.notifMessage}>{n.mensaje}</span>
                  <span className={styles.notifTime}>
                    {formatearFechaHoraChile(n.creadoEn)}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>
    );

  return (
    <div className={styles.controlWrapper} ref={containerRef}>
      <button
        ref={bellBtnRef}
        type="button"
        className={`${styles.utilityBtn} ${styles.utilityBtnIcon}`}
        onClick={() => {
          const proximoEstado = !abierto;
          if (proximoEstado) {
            calcularPosicionPopover();
            void cargar();
          }
          setAbierto(proximoEstado);
        }}
        aria-label={`Notificaciones operativas (${totalNoLeidas} sin leer)`}
        aria-expanded={abierto}
        aria-haspopup="dialog"
        title="Notificaciones operativas"
        data-testid="notificaciones-bell-btn"
      >
        <Bell size={15} aria-hidden="true" />
        {totalNoLeidas > 0 && (
          <span
            className={styles.badgeCount}
            data-testid="notificaciones-badge-count"
          >
            {totalNoLeidas > 99 ? '99+' : totalNoLeidas}
          </span>
        )}
      </button>

      {popoverNode && typeof document !== 'undefined'
        ? createPortal(popoverNode, document.body)
        : popoverNode}
    </div>
  );
}
