'use client';

import React, { useMemo } from 'react';
import { AlertTriangle, HeartHandshake, Paperclip } from 'lucide-react';
import { ModalAlertBox, ModalSectionCard } from '@/components/common/modal';
import Button from '@/components/ui/Button';
import {
  esReporteCierreCuadrilla,
  esReporteVerificacionCierre,
} from '@/lib/utils/estadoUtils';
import type {
  AdjuntoEvidencia,
  CoordenadaHitoMapa,
  MisionDetalleCompleto,
  ReporteTerrenoDetalle,
} from '@/types/misiones';
import { MisionContextoSection } from './MisionContextoSection';
import { MisionContextosAsociadosSection } from './MisionContextosAsociadosSection';
import { MisionEquipoSection } from './MisionEquipoSection';
import { MisionTimeline } from './MisionTimeline';
import { MisionReportesSection } from './MisionReportesSection';
import { MisionEvidenciasGallery } from './MisionEvidenciasGallery';
import styles from '@/styles/mision-detalle.module.css';

export interface MisionDetalleContenidoProps {
  mision: MisionDetalleCompleto;
  userId?: string;
  soloLectura?: boolean;
  tiempoRealHitos?: boolean;
  reporteDestacadoId?: string | null;
  seccionReportesRef?: React.RefObject<HTMLDivElement | null>;
  onVerEnMapa?: (coordenada: CoordenadaHitoMapa) => void;
  onUbicarEnMapa?: (latitud: number, longitud: number, etiqueta?: string) => void;
  onVerIncidente?: (incidenteId: string) => void;
}

export const MisionDetalleContenido: React.FC<MisionDetalleContenidoProps> = ({
  mision,
  userId,
  soloLectura = false,
  tiempoRealHitos = false,
  reporteDestacadoId = null,
  seccionReportesRef,
  onVerEnMapa,
  onUbicarEnMapa,
  onVerIncidente,
}) => {
  const adjuntosDirectos = useMemo<AdjuntoEvidencia[]>(() => {
    const idsEnReportes = new Set(
      (mision.reportesTerreno ?? []).flatMap((rep) =>
        (rep.adjuntos ?? []).map((adj) => adj.id)
      )
    );
    return (mision.adjuntos ?? []).filter((adj) => !idsEnReportes.has(adj.id));
  }, [mision]);

  const informeFinal = useMemo<ReporteTerrenoDetalle | null>(() => {
    if (!mision.reportesTerreno || mision.reportesTerreno.length === 0) return null;

    const reportesFinales = mision.reportesTerreno.filter(
      (reporte) =>
        esReporteVerificacionCierre(reporte) || esReporteCierreCuadrilla(reporte)
    );
    const candidatos =
      reportesFinales.length > 0 ? reportesFinales : mision.reportesTerreno;

    return (
      [...candidatos].sort((a, b) => {
        const fechaA = new Date(a.creadoEn).getTime();
        const fechaB = new Date(b.creadoEn).getTime();
        if (fechaA !== fechaB) return fechaB - fechaA;
        return Number(b.versionReporte ?? 0) - Number(a.versionReporte ?? 0);
      })[0] ?? null
    );
  }, [mision.reportesTerreno]);

  const alertaSocialH24 = useMemo(() => {
    if (mision.estado !== 'COMPLETADA' || !informeFinal) {
      return null;
    }

    const personasAfectadas = Number(informeFinal.personasAfectadas ?? 0);
    const requiereApoyoAdicional = Boolean(informeFinal.requiereApoyoAdicional);
    const requiereAsistenciaSocial = Boolean(informeFinal.requiereAsistenciaSocial);

    if (
      !requiereApoyoAdicional &&
      !requiereAsistenciaSocial &&
      personasAfectadas <= 0
    ) {
      return null;
    }

    const motivos: string[] = [];
    if (personasAfectadas > 0) {
      motivos.push(`${personasAfectadas} persona(s) damnificada(s)`);
    }
    if (requiereApoyoAdicional) {
      motivos.push('requiere apoyo adicional');
    }
    if (requiereAsistenciaSocial) {
      motivos.push('requiere levantamiento de Ficha FIBE');
    }

    return {
      personasAfectadas,
      requiereApoyoAdicional,
      requiereAsistenciaSocial,
      motivos,
    };
  }, [mision.estado, informeFinal]);

  const incidenteIdAlerta = mision.incidente?.id ?? null;

  return (
    <>
      {(mision.estado === 'RECHAZADA' || Boolean(mision.justificacionRechazo)) && (
        <ModalAlertBox
          variant="danger"
          role="alert"
          testId="drawer-justificacion-rechazo"
          icon={<AlertTriangle size={20} aria-hidden="true" />}
          title="Misión Rechazada por la Unidad en Terreno"
        >
          <strong>Motivo indicado:</strong>{' '}
          <span>
            {mision.justificacionRechazo || 'Sin justificación registrada.'}
          </span>
        </ModalAlertBox>
      )}

      {alertaSocialH24 && (
        <ModalAlertBox
          variant="warning"
          role="alert"
          testId="alerta-seguimiento-social-h24"
          icon={<HeartHandshake size={22} aria-hidden="true" />}
          title="Seguimiento social requerido — posible derivación"
          action={
            !soloLectura && onVerIncidente && incidenteIdAlerta ? (
              <Button
                type="button"
                variant="primary"
                size="sm"
                icon={<HeartHandshake size={14} />}
                onClick={() => onVerIncidente(incidenteIdAlerta)}
              >
                Ver incidente y derivar
              </Button>
            ) : undefined
          }
        >
          <p className={styles.alertaParrafo}>
            El informe técnico final constata {alertaSocialH24.motivos.join(', ')}.
          </p>
          <p className={styles.alertaParrafoSinMargen}>
            Evalúe derivar el incidente a Asistencia Social (DGRD) para el
            levantamiento de Ficha FIBE.
          </p>
        </ModalAlertBox>
      )}

      <MisionContextoSection
        incidente={mision.incidente}
        prevencion={mision.prevencion}
        descripcionMision={mision.descripcion}
        tipoMision={mision.tipoMision}
        tieneContextoAlternativo={Boolean(
          mision.recuperacion || mision.eventoPrevencion
        )}
      />

      <MisionContextosAsociadosSection
        eventoAtp={mision.eventoAtp}
        eventoPrevencion={mision.eventoPrevencion}
        recuperacion={mision.recuperacion}
      />

      <MisionEquipoSection
        cuadrilla={mision.cuadrilla}
        patrulla={mision.patrulla}
      />

      <MisionTimeline
        misionId={mision.id}
        userId={userId}
        modo={tiempoRealHitos ? 'vivo' : 'estatico'}
        hitosEstaticos={mision.bitacoraTiempos || []}
        tipoMision={mision.tipoMision}
        onVerEnMapa={onVerEnMapa}
        onUbicarEnMapa={onUbicarEnMapa}
      />

      <MisionReportesSection
        key={`${mision.id}-${reporteDestacadoId || 'default'}`}
        reportes={mision.reportesTerreno || []}
        bitacora={mision.bitacoraTiempos || []}
        patrulla={mision.patrulla}
        cuadrilla={mision.cuadrilla}
        incidente={mision.incidente}
        reporteDestacadoId={reporteDestacadoId}
        seccionRef={seccionReportesRef}
      />

      {adjuntosDirectos.length > 0 && (
        <ModalSectionCard
          title={`Evidencias de la Misión (${adjuntosDirectos.length})`}
          icon={<Paperclip size={16} aria-hidden="true" />}
          accent="teal"
          ariaLabel="Evidencias directas de la misión"
        >
          <MisionEvidenciasGallery adjuntos={adjuntosDirectos} ocultarTitulo />
        </ModalSectionCard>
      )}
    </>
  );
};
