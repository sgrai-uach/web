'use client';

import React, { useEffect, useState } from 'react';
import {
  ClipboardList,
  FileText,
  Siren,
} from 'lucide-react';
import {
  DetailDrawer,
  DetailSectionCard,
} from '@/components/common/drawer';
import Button from '@/components/ui/Button';
import InlineNotice from '@/components/ui/InlineNotice';
import { obtenerResumenEventoAtp } from '@/services/eventosAtpService';
import type {
  EventoAtpResumen,
  ResumenEventoAtp,
} from '@/types/eventoAtp';
import { usePuedeExportarSenapred } from '@/hooks/usePuedeExportarSenapred';
import EventoAtpNivelBadge from './EventoAtpNivelBadge';
import EventoAtpEstadoChip from './EventoAtpEstadoChip';
import EventoAtpMetaInfo from './EventoAtpMetaInfo';
import EventoAtpKpiStrip from './EventoAtpKpiStrip';
import styles from './EventoAtpResumenDrawer.module.css';

export interface EventoAtpResumenDrawerProps {
  evento: EventoAtpResumen | null;
  isOpen: boolean;
  onClose: () => void;
  basePath: string;
  puedeEditar?: boolean;
}

/**
 * Drawer lateral de resumen técnico de un Evento ATP (H62) sobre DetailDrawer estándar.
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
  const errorActual = error?.eventoId === evento.id ? error.mensaje : null;
  const datos = resumenActual ? { ...resumenActual, ...evento } : evento;
  const estaCargando = cargando || (!resumenActual && !errorActual);
  const contadores = resumenActual?.contadores;

  return (
    <DetailDrawer
      isOpen={isOpen}
      onClose={onClose}
      size="md"
      entityLabel="Evento ATP"
      entityIcon={<Siren size={12} aria-hidden="true" />}
      title={datos.codigo}
      subtitle={datos.nombre}
      titleId="evento-atp-resumen-title"
      backdropTestId="evento-atp-resumen-drawer"
      closeButtonLabel="Cerrar resumen del Evento ATP"
      headerBadges={
        <>
          <EventoAtpEstadoChip estado={datos.estado} size="sm" dot={false} />
          <EventoAtpNivelBadge nivel={datos.nivelAlerta} />
        </>
      }
      footerActions={
        <>
          {puedeEditar && datos.estado === 'ACTIVO' ? (
            <Button
              href={`${basePath}/${datos.id}/editar`}
              variant="outline"
              size="sm"
              data-testid="btn-editar-evento-atp-drawer"
            >
              Editar Evento ATP
            </Button>
          ) : null}
          {puedeExportarSenapred && (
            <Button
              href={`/gestion/reportes?eventoAtpId=${datos.id}`}
              variant="outline"
              size="sm"
              icon={<FileText size={14} />}
            >
              Generar Informe ALFA
            </Button>
          )}
          <Button
            href={`${basePath}/${datos.id}`}
            variant="primary"
            size="sm"
          >
            Ver detalle completo
          </Button>
        </>
      }
    >
      <EventoAtpMetaInfo evento={datos} />

      <DetailSectionCard
        title="Entidades asociadas"
        icon={<ClipboardList size={16} aria-hidden="true" />}
        accent="teal"
        badge={contadores ? contadores.total : undefined}
      >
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
          <EventoAtpKpiStrip contadores={contadores} variant="drawer" />
        ) : (
          <p className={styles.loading}>
            No hay contadores disponibles para este evento.
          </p>
        )}
      </DetailSectionCard>
    </DetailDrawer>
  );
}
