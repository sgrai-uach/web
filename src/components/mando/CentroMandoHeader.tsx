'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import ConnectionStatusBadge from '@/components/common/ConnectionStatusBadge';
import PageTitleCard from '@/components/common/PageTitleCard';
import Button from '@/components/ui/Button';
import Chip from '@/components/ui/Chip';
import {
  ClipboardList,
  Car,
  ShieldAlert,
  PackagePlus,
  HeartHandshake,
  AlertTriangle,
  Plus,
  ChevronDown,
  LifeBuoy,
} from 'lucide-react';
import {
  RUTA_EVENTOS_ATP,
  RUTA_NUEVO_EVENTO_ATP,
} from '@/lib/constants/routes';
import styles from '@/styles/mando.module.css';

interface CentroMandoHeaderProps {
  totalIncidentesVisibles: number;
  conectado: boolean;
  userId?: string;
  setUserId?: (id: string) => void;
  onAbrirMisiones?: () => void;
  onAbrirPatrullas?: () => void;
  onOpenCrearPrevencion?: () => void;
  onOpenCrearRecuperacion?: () => void;
  /** Indica si el usuario puede consultar el catálogo de Eventos ATP (H62). */
  puedeVerEventosAtp?: boolean;
  /** Indica si el usuario puede registrar Eventos ATP (H61). */
  puedeCrearEventoAtp?: boolean;
  /** Nombre del cuadrante cuando el usuario opera en vista restringida territorialmente. */
  cuadranteRestringidoNombre?: string | null;
  /** Acción para abrir el modal de solicitud de apoyo de recursos. */
  onAbrirSolicitarApoyo?: () => void;
}

export const CentroMandoHeader: React.FC<CentroMandoHeaderProps> = ({
  totalIncidentesVisibles,
  conectado,
  onAbrirMisiones,
  onAbrirPatrullas,
  onOpenCrearPrevencion,
  onOpenCrearRecuperacion,
  puedeVerEventosAtp = false,
  puedeCrearEventoAtp = false,
  cuadranteRestringidoNombre = null,
  onAbrirSolicitarApoyo,
}) => {
  const [menuNuevoEventoAbierto, setMenuNuevoEventoAbierto] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuNuevoEventoAbierto(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setMenuNuevoEventoAbierto(false);
      }
    }

    if (menuNuevoEventoAbierto) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuNuevoEventoAbierto]);

  return (
    <div className={styles.mandoHeaderWrapper}>
      {/* Breadcrumbs Institucionales */}
      <Breadcrumbs
        items={[
          { label: 'Inicio', href: '/gestion' },
          { label: 'Centro de Mando' },
        ]}
      />

      {/* Tarjeta de Título Institucional */}
      <PageTitleCard
        title="Centro de Mando"
        badge={
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <Chip variant={cuadranteRestringidoNombre ? 'info' : 'neutral'} size="md">
              {cuadranteRestringidoNombre
                ? `${cuadranteRestringidoNombre} — Vista de Cuadrante`
                : 'Vista Centralizada Comunal'}
            </Chip>
            <Chip variant="neutral" size="md">
              {`${totalIncidentesVisibles} ${totalIncidentesVisibles === 1 ? 'incidente' : 'incidentes'}`}
            </Chip>
            <ConnectionStatusBadge connected={conectado} />
          </div>
        }
        description="Coordinación operativa de incidentes, monitoreo en mapa, eventos preventivos, recuperación e historial de misiones en tiempo real."
        actionSlot={
          <div className={styles.headerActionsGroup}>
            {onAbrirSolicitarApoyo && (
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={onAbrirSolicitarApoyo}
                icon={<LifeBuoy size={14} />}
                title="Solicitar apoyo de recursos a la bandeja centralizada"
              >
                <span>Solicitar Apoyo</span>
              </Button>
            )}
            {onAbrirMisiones && (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={onAbrirMisiones}
                title="Abrir panel de misiones operativas"
              >
                <ClipboardList size={14} style={{ marginRight: '5px' }} />
                <span>Misiones Operativas</span>
              </Button>
            )}

            {onAbrirPatrullas && (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={onAbrirPatrullas}
                title="Abrir panel de patrullas verificadoras activas en terreno"
              >
                <Car size={14} style={{ marginRight: '5px' }} />
                <span>Patrullas</span>
              </Button>
            )}

            {puedeVerEventosAtp && (
              <Button
                href={RUTA_EVENTOS_ATP}
                variant="secondary"
                size="sm"
                title="Consultar el catálogo de Eventos de Alerta Temprana Preventiva"
                icon={<AlertTriangle size={14} />}
              >
                Eventos ATP
              </Button>
            )}

            {/* Menú desplegable compacto para nuevos eventos (Opción B) */}
            <div ref={menuRef} style={{ position: 'relative' }}>
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={() => setMenuNuevoEventoAbierto((prev) => !prev)}
                aria-expanded={menuNuevoEventoAbierto}
                aria-haspopup="true"
                title="Opciones de creación de eventos operacionales"
              >
                <Plus size={14} style={{ marginRight: '4px' }} />
                <span>Nuevo Evento</span>
                <ChevronDown
                  size={14}
                  style={{
                    marginLeft: '4px',
                    transform: menuNuevoEventoAbierto ? 'rotate(180deg)' : 'none',
                    transition: 'transform 0.15s ease',
                  }}
                />
              </Button>

              {menuNuevoEventoAbierto && (
                <div
                  role="menu"
                  aria-orientation="vertical"
                  className={styles.nuevoEventoDropdown}
                >
                  {puedeCrearEventoAtp && (
                    <Link
                      href={RUTA_NUEVO_EVENTO_ATP}
                      role="menuitem"
                      onClick={() => setMenuNuevoEventoAbierto(false)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '10px 14px',
                        textDecoration: 'none',
                        fontSize: '13px',
                        fontFamily: 'inherit',
                        color: 'var(--color-charcoal, #3B3F45)',
                        transition: 'background-color 0.1s ease',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = 'var(--color-bg-light, #ECEFF3)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'transparent';
                      }}
                    >
                      <AlertTriangle size={16} color="#B45309" />
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontWeight: 600 }}>Nuevo Evento ATP</span>
                        <span style={{ fontSize: '11px', color: 'var(--color-text-muted, #5F676E)' }}>
                          Alerta Temprana Preventiva
                        </span>
                      </div>
                    </Link>
                  )}

                  {onOpenCrearPrevencion && (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setMenuNuevoEventoAbierto(false);
                        onOpenCrearPrevencion();
                      }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '10px 14px',
                        border: 'none',
                        background: 'none',
                        cursor: 'pointer',
                        textAlign: 'left',
                        width: '100%',
                        fontSize: '13px',
                        fontFamily: 'inherit',
                        color: 'var(--color-charcoal, #3B3F45)',
                        transition: 'background-color 0.1s ease',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = 'var(--color-bg-light, #ECEFF3)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'transparent';
                      }}
                    >
                      <ShieldAlert size={16} color="#B45309" />
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontWeight: 600 }}>Nuevo Evento de Prevención</span>
                        <span style={{ fontSize: '11px', color: 'var(--color-text-muted, #5F676E)' }}>
                          Puntos críticos y patrulla preventiva
                        </span>
                      </div>
                    </button>
                  )}

                  {onOpenCrearRecuperacion && (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setMenuNuevoEventoAbierto(false);
                        onOpenCrearRecuperacion();
                      }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '10px 14px',
                        border: 'none',
                        background: 'none',
                        cursor: 'pointer',
                        textAlign: 'left',
                        width: '100%',
                        fontSize: '13px',
                        fontFamily: 'inherit',
                        color: 'var(--color-charcoal, #3B3F45)',
                        transition: 'background-color 0.1s ease',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = 'var(--color-bg-light, #ECEFF3)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'transparent';
                      }}
                    >
                      <PackagePlus size={16} color="#1B6F7D" />
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontWeight: 600 }}>Nuevo Evento de Recuperación</span>
                        <span style={{ fontSize: '11px', color: 'var(--color-text-muted, #5F676E)' }}>
                          Despacho territorial con insumos
                        </span>
                      </div>
                    </button>
                  )}

                  <Link
                    href="/gestion/asistente-social/nuevo"
                    role="menuitem"
                    onClick={() => setMenuNuevoEventoAbierto(false)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '10px 14px',
                      textDecoration: 'none',
                      fontSize: '13px',
                      fontFamily: 'inherit',
                      color: 'var(--color-charcoal, #3B3F45)',
                      transition: 'background-color 0.1s ease',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = 'var(--color-bg-light, #ECEFF3)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'transparent';
                    }}
                  >
                    <HeartHandshake size={16} color="#14505A" />
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontWeight: 600 }}>Nuevo Evento Social</span>
                      <span style={{ fontSize: '11px', color: 'var(--color-text-muted, #5F676E)' }}>
                        Levantamiento y ficha FIBE
                      </span>
                    </div>
                  </Link>
                </div>
              )}
            </div>
          </div>
        }
      />
    </div>
  );
};
