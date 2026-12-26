'use client';

import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  ClipboardList,
  FileText,
  HandHeart,
  PackageCheck,
  ShieldAlert,
  Siren,
  Truck,
  Users,
  X,
} from 'lucide-react';
import Button from '@/components/ui/Button';
import Chip, { type ChipVariant } from '@/components/ui/Chip';
import Heading from '@/components/ui/Heading';
import InlineNotice from '@/components/ui/InlineNotice';
import { obtenerResumenEventoAtp } from '@/services/eventosAtpService';
import type {
  EstadoEventoAtp,
  EventoAtpResumen,
  ResumenEventoAtp,
} from '@/types/eventoAtp';
import {
  ESTADO_EVENTO_ATP_LABEL,
  obtenerEtiquetaTipoAmenaza,
} from '@/types/eventoAtp';
import { usePuedeExportarSenapred } from '@/hooks/usePuedeExportarSenapred';
import EventoAtpNivelBadge from './EventoAtpNivelBadge';
import styles from './EventoAtpResumenDrawer.module.css';

const VARIANTE_ESTADO: Record<EstadoEventoAtp, ChipVariant> = {
  ACTIVO: 'success',
  FINALIZADO: 'neutral',
  CANCELADO: 'danger',
};

function formatearFecha(valor?: string | null): string {
  if (!valor) return '—';
  try {
    return new Intl.DateTimeFormat('es-CL', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      hourCycle: 'h23',
    }).format(new Date(valor));
  } catch {
    return valor;
  }
}

export interface EventoAtpResumenDrawerProps {
  evento: EventoAtpResumen | null;
  isOpen: boolean;
  onClose: () => void;
  basePath: string;
  puedeEditar?: boolean;
}

/**
 * Drawer lateral de resumen técnico de un Evento ATP (H62).
 *
 * Carga `GET /api/eventos-atp/{id}/resumen` para mostrar los contadores
 * agregados de incidentes, prevención, recuperación y asistencia social.
 */
export default function EventoAtpResumenDrawer({
  evento,
  isOpen,
  onClose,
  basePath,
  puedeEditar = false,
}: EventoAtpResumenDrawerProps) {
  const puedeExportarSenapred = usePuedeExportarSenapred();
  const [resumen, setResumen] = useState<ResumenEventoAtp | null>(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<{ eventoId: string; mensaje: string } | null>(null);
  const [reintento, setReintento] = useState(0);
  const eventoId = evento?.id;

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && isOpen) {
        onClose();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) return;

    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !eventoId) return;

    const eventoIdActual = eventoId;
    let activo = true;
    Promise.resolve()
      .then(() => {
        if (activo) {
          setCargando(true);
          setError(null);
          setResumen(null);
        }
        return obtenerResumenEventoAtp(eventoId);
      })
      .then((respuesta) => {
        if (!activo) return;
        if (respuesta.exito && respuesta.datos) {
          setResumen(respuesta.datos);
        } else {
          setError({ eventoId: eventoIdActual, mensaje: respuesta.mensaje });
        }
      })
      .catch((err: unknown) => {
        if (!activo) return;
        setError({
          eventoId: eventoIdActual,
          mensaje:
            err instanceof Error
              ? err.message
              : 'No fue posible obtener el resumen del Evento ATP.',
        });
      })
      .finally(() => {
        if (activo) setCargando(false);
      });

    return () => {
      activo = false;
    };
  }, [isOpen, eventoId, reintento]);

  if (!isOpen || !evento) {
    return null;
  }

  const resumenActual = resumen?.id === evento.id ? resumen : null;
  const errorActual =
    error?.eventoId === evento.id ? error.mensaje : null;
  const datos = resumenActual ? { ...resumenActual, ...evento } : evento;
  const estaCargando = cargando || (!resumenActual && !errorActual);
  const cuadrantes =
    datos.cuadrantes.length > 0
      ? datos.cuadrantes.map((cuadrante) => cuadrante.nombre).join(', ')
      : 'Comunal centralizado';
  const contadores = resumenActual?.contadores;

  return (
    <div
      className={styles.backdrop}
      onClick={onClose}
      role="presentation"
      data-testid="evento-atp-resumen-drawer"
    >
      <aside
        className={styles.drawer}
        role="dialog"
        aria-modal="true"
        aria-labelledby="evento-atp-resumen-title"
        onClick={(event) => event.stopPropagation()}
      >
        <header className={styles.header}>
          <div className={styles.headerTitleGroup}>
            <Siren size={22} color="var(--color-accent-mint, #4FAE9B)" aria-hidden="true" />
            <div className={styles.headerTitles}>
              <Heading
                as="h2"
                variant="h4"
                color="white"
                noMargin
                id="evento-atp-resumen-title"
              >
                {datos.codigo}
              </Heading>
              <span className={styles.headerSubtitle}>{datos.nombre}</span>
            </div>
          </div>

          <button
            type="button"
            className={styles.closeButton}
            onClick={onClose}
            aria-label="Cerrar resumen del Evento ATP"
            title="Cerrar"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </header>

        <div className={styles.body}>
          <section className={styles.section}>
            <Heading as="h3" variant="h4" color="teal" className={styles.sectionTitle} noMargin>
              <ShieldAlert size={18} aria-hidden="true" />
              Información del evento
            </Heading>

            <div className={styles.infoGrid}>
              <div className={styles.infoField}>
                <span className={styles.label}>Estado</span>
                <span>
                  <Chip variant={VARIANTE_ESTADO[datos.estado]} size="sm">
                    {ESTADO_EVENTO_ATP_LABEL[datos.estado]}
                  </Chip>
                </span>
              </div>

              <div className={styles.infoField}>
                <span className={styles.label}>Nivel de alerta</span>
                <span>
                  <EventoAtpNivelBadge nivel={datos.nivelAlerta} />
                </span>
              </div>

              <div className={styles.infoFieldFull}>
                <span className={styles.label}>Tipo de amenaza</span>
                <span className={styles.value}>
                  {obtenerEtiquetaTipoAmenaza(datos.tipoAmenaza)}
                </span>
              </div>

              <div className={styles.infoField}>
                <span className={styles.label}>Inicio</span>
                <span className={styles.value}>
                  <Calendar size={13} aria-hidden="true" />{' '}
                  {formatearFecha(datos.fechaInicio)}
                </span>
              </div>

              <div className={styles.infoField}>
                <span className={styles.label}>Término</span>
                <span className={styles.value}>
                  <Calendar size={13} aria-hidden="true" />{' '}
                  {formatearFecha(datos.fechaTermino)}
                </span>
              </div>

              <div className={styles.infoFieldFull}>
                <span className={styles.label}>Cuadrantes afectadas</span>
                <span className={styles.value}>{cuadrantes}</span>
              </div>

              <div className={styles.infoFieldFull}>
                <span className={styles.label}>Descripción</span>
                <span className={styles.value}>{datos.descripcion}</span>
              </div>
            </div>
          </section>

          <section className={styles.section}>
            <Heading as="h3" variant="h4" color="teal" className={styles.sectionTitle} noMargin>
              <ClipboardList size={18} aria-hidden="true" />
              Entidades asociadas
            </Heading>

            {estaCargando ? (
              <p className={styles.loading}>Calculando contadores del evento...</p>
            ) : errorActual ? (
              <InlineNotice variant="error">
                <div className={styles.errorAction}>
                  <span>{errorActual}</span>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setReintento((prev) => prev + 1)}
                  >
                    Reintentar
                  </Button>
                </div>
              </InlineNotice>
            ) : contadores ? (
              <>
                <div className={styles.countersGrid}>
                  <div className={styles.counterCard}>
                    <span className={styles.counterIcon}>
                      <AlertTriangle size={18} aria-hidden="true" />
                    </span>
                    <div className={styles.counterContent}>
                      <span
                        className={styles.counterValue}
                        data-testid="contador-incidentes"
                      >
                        {contadores.incidentes}
                      </span>
                      <span className={styles.counterLabel}>Incidentes</span>
                    </div>
                  </div>

                  <div className={styles.counterCard}>
                    <span className={styles.counterIcon}>
                      <Users size={18} aria-hidden="true" />
                    </span>
                    <div className={styles.counterContent}>
                      <span
                        className={styles.counterValue}
                        data-testid="contador-prevencion"
                      >
                        {contadores.eventosPrevencion}
                      </span>
                      <span className={styles.counterLabel}>
                        Eventos de prevención
                      </span>
                    </div>
                  </div>

                  <div className={styles.counterCard}>
                    <span className={styles.counterIcon}>
                      <Truck size={18} aria-hidden="true" />
                    </span>
                    <div className={styles.counterContent}>
                      <span
                        className={styles.counterValue}
                        data-testid="contador-recuperaciones"
                      >
                        {contadores.recuperaciones}
                      </span>
                      <span className={styles.counterLabel}>Recuperaciones</span>
                    </div>
                  </div>

                  <div className={styles.counterCard}>
                    <span className={styles.counterIcon}>
                      <HandHeart size={18} aria-hidden="true" />
                    </span>
                    <div className={styles.counterContent}>
                      <span
                        className={styles.counterValue}
                        data-testid="contador-asistencia-social"
                      >
                        {contadores.eventosAsistenciaSocial}
                      </span>
                      <span className={styles.counterLabel}>
                        Asistencias sociales
                      </span>
                    </div>
                  </div>
                </div>

                <div className={styles.totalCard}>
                  <span className={styles.totalLabel}>
                    <PackageCheck size={16} aria-hidden="true" /> Total de
                    entidades vinculadas
                  </span>
                  <span
                    className={styles.totalValue}
                    data-testid="contador-total"
                  >
                    {contadores.total}
                  </span>
                </div>
              </>
            ) : (
              <p className={styles.loading}>
                No hay contadores disponibles para este evento.
              </p>
            )}
          </section>
        </div>

        <footer className={styles.footer}>
          <Button variant="secondary" onClick={onClose}>
            Cerrar
          </Button>
          <div className={styles.footerActions}>
            {puedeEditar && datos.estado === 'ACTIVO' ? (
              <Button
                href={`${basePath}/${datos.id}/editar`}
                variant="outline"
                data-testid="btn-editar-evento-atp-drawer"
              >
                Editar Evento ATP
              </Button>
            ) : null}
            {puedeExportarSenapred && (
              <Button
                href={`/gestion/reportes?eventoAtpId=${datos.id}`}
                variant="outline"
                icon={<FileText size={15} />}
              >
                Generar Informe ALFA
              </Button>
            )}
            <Button href={`${basePath}/${datos.id}`} variant="primary">
              Ver detalle completo
            </Button>
          </div>
        </footer>
      </aside>
    </div>
  );
}
