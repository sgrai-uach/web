'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Bell, CheckCheck } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { getSocket } from '@/lib/socket/client';
import { suscribirSalasSocket } from '@/lib/socket/roomManager';
import {
  listarNotificacionesOperativas,
  marcarNotificacionOperativaLeida,
  marcarTodasNotificacionesOperativasLeidas,
} from '@/services/notificacionesOperativasService';
import type { NotificacionOperativaDTO } from '@/types/notificacionOperativa';
import { formatearFechaHoraChile } from '@/lib/utils/timeUtils';

export default function NotificacionesBellWidget() {
  const { usuario, estaAutenticado } = useAuth();
  const router = useRouter();
  const [abierto, setAbierto] = useState(false);
  const [notificaciones, setNotificaciones] = useState<NotificacionOperativaDTO[]>([]);
  const [totalNoLeidas, setTotalNoLeidas] = useState(0);
  const [cargando, setCargando] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const cargar = useCallback(async () => {
    if (!estaAutenticado || !usuario?.id) return;
    setCargando(true);
    try {
      const res = await listarNotificacionesOperativas({ limit: 20 });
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

  useEffect(() => {
    if (!estaAutenticado || !usuario?.id) return;
    let desuscribir: (() => void) | undefined;
    try {
      const socket = getSocket();
      if (!socket || typeof socket.on !== 'function') return;
      if (!socket.connected && typeof socket.connect === 'function') {
        socket.connect();
      }
      desuscribir = suscribirSalasSocket(socket, [{ sala: `usuario:${usuario.id}` }]);

      const onNueva = (raw: unknown) => {
        const notif = raw as NotificacionOperativaDTO | null | undefined;
        if (!notif || !notif.id) {
          void cargar();
          return;
        }
        setNotificaciones((prev) => {
          if (prev.some((n) => n.id === notif.id)) return prev;
          return [notif, ...prev].slice(0, 20);
        });
        setTotalNoLeidas((prev) => prev + 1);
      };

      socket.on('notificacion:nueva', onNueva);
      return () => {
        socket.off('notificacion:nueva', onNueva);
        desuscribir?.();
      };
    } catch {
      return undefined;
    }
  }, [estaAutenticado, usuario?.id, cargar]);

  useEffect(() => {
    if (!abierto) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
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
    if (notif.entidadTipo === 'solicitud_apoyo') {
      router.push('/gestion/centro-incidentes?vista=apoyo');
    } else if (notif.entidadTipo === 'incidente' && notif.entidadId) {
      router.push(`/gestion/centro-incidentes?incidenteId=${notif.entidadId}`);
    }
  };

  return (
    <div ref={containerRef} style={{ position: 'relative' }}>
      <button
        type="button"
        onClick={() => {
          setAbierto((prev) => !prev);
          if (!abierto) void cargar();
        }}
        aria-label={`Notificaciones operativas (${totalNoLeidas} sin leer)`}
        aria-expanded={abierto}
        data-testid="notificaciones-bell-btn"
        style={{
          position: 'relative',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '36px',
          height: '36px',
          backgroundColor: abierto ? 'var(--color-bg-light, #ECEFF3)' : 'transparent',
          border: '1px solid var(--border-color-neutral, #CFD8DC)',
          borderRadius: 0,
          color: 'var(--color-charcoal-dark, #24252A)',
          cursor: 'pointer',
        }}
      >
        <Bell size={18} aria-hidden="true" />
        {totalNoLeidas > 0 && (
          <span
            data-testid="notificaciones-badge-count"
            style={{
              position: 'absolute',
              top: '-4px',
              right: '-4px',
              minWidth: '18px',
              height: '18px',
              padding: '0 4px',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: 'var(--color-danger, #D32F2F)',
              color: '#FFFFFF',
              fontSize: '0.68rem',
              fontWeight: 700,
              borderRadius: 0,
              lineHeight: 1,
            }}
          >
            {totalNoLeidas > 99 ? '99+' : totalNoLeidas}
          </span>
        )}
      </button>

      {abierto && (
        <div
          role="dialog"
          aria-label="Centro de notificaciones operativas"
          data-testid="notificaciones-dropdown"
          style={{
            position: 'absolute',
            top: 'calc(100% + 6px)',
            right: 0,
            width: '360px',
            maxWidth: '92vw',
            maxHeight: '440px',
            backgroundColor: '#FFFFFF',
            border: '1px solid var(--color-charcoal, #3B3C43)',
            borderRadius: 0,
            zIndex: 1200,
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '10px 14px',
              backgroundColor: 'var(--color-primary-teal-dark, #1F4552)',
              color: '#FFFFFF',
            }}
          >
            <span style={{ fontSize: '0.85rem', fontWeight: 700 }}>
              Notificaciones ({totalNoLeidas})
            </span>
            {totalNoLeidas > 0 && (
              <button
                type="button"
                onClick={handleMarcarTodas}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  background: 'transparent',
                  border: 'none',
                  color: '#FFFFFF',
                  fontSize: '0.75rem',
                  cursor: 'pointer',
                  textDecoration: 'underline',
                }}
              >
                <CheckCheck size={14} aria-hidden="true" />
                Marcar todas
              </button>
            )}
          </div>

          <div style={{ overflowY: 'auto', flex: 1 }}>
            {cargando && notificaciones.length === 0 ? (
              <div style={{ padding: '16px', fontSize: '0.82rem', color: 'var(--color-text-muted, #5F676E)' }}>
                Cargando notificaciones...
              </div>
            ) : notificaciones.length === 0 ? (
              <div style={{ padding: '20px 16px', fontSize: '0.82rem', color: 'var(--color-text-muted, #5F676E)', textAlign: 'center' }}>
                No tiene notificaciones operativas recientes.
              </div>
            ) : (
              notificaciones.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => void handleClickItem(n)}
                  style={{
                    width: '100%',
                    textAlign: 'left',
                    padding: '10px 14px',
                    border: 'none',
                    borderBottom: '1px solid #ECEFF3',
                    borderLeft: n.leida
                      ? '3px solid transparent'
                      : '3px solid var(--color-primary-teal, #2D5E6E)',
                    backgroundColor: n.leida ? '#FFFFFF' : '#F4F9F9',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '4px',
                  }}
                >
                  <span style={{ fontSize: '0.82rem', fontWeight: n.leida ? 500 : 700, color: 'var(--color-text-dark, #2B2B2B)' }}>
                    {n.titulo}
                  </span>
                  <span style={{ fontSize: '0.78rem', color: 'var(--color-text-muted, #5F676E)', lineHeight: 1.35 }}>
                    {n.mensaje}
                  </span>
                  <span style={{ fontSize: '0.7rem', color: '#78909C' }}>
                    {formatearFechaHoraChile(n.creadoEn)}
                  </span>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
