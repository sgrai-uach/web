'use client';

import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Car,
  CheckCircle2,
  HardHat,
  HeartHandshake,
} from 'lucide-react';
import Button from '@/components/ui/Button';
import Chip from '@/components/ui/Chip';
import { DetailAlertBanner } from '@/components/common/drawer';
import { evaluarElegibilidadDerivacionSocial } from '@/lib/utils/asistenciaSocialIncidenteUtils';
import {
  formatearEstado,
  formatearEstadoTerreno,
  formatearFechaHoraDrawer,
  formatearHorasHombre,
} from '@/lib/utils/estadoUtils';
import { obtenerVarianteChipEstadoTerreno } from '@/lib/utils/chipVariants';
import type {
  IncidenteDetalle,
  ReporteEvaluacionTerreno,
} from '@/services/incidentesService';
import styles from '@/styles/mando.module.css';

export interface IncidenteFooterNoticeProps {
  detalle: IncidenteDetalle;
  puedeDerivarSocial: boolean;
  misionCuadrillaCompletada: IncidenteDetalle['misiones'][number] | null;
  ultimoReporteCuadrilla: ReporteEvaluacionTerreno | null;
  mostrarBannerFaenasCompletadas: boolean;
  sinMisionesTacticas: boolean;
}

export const IncidenteFooterNotice: React.FC<IncidenteFooterNoticeProps> = ({
  detalle,
  puedeDerivarSocial,
  misionCuadrillaCompletada,
  ultimoReporteCuadrilla,
  mostrarBannerFaenasCompletadas,
  sinMisionesTacticas,
}) => {
  if (detalle.estado === 'RESUELTO') {
    const elegibilidadSocial = evaluarElegibilidadDerivacionSocial(detalle);

    if (elegibilidadSocial.yaDerivado && elegibilidadSocial.eventoSocial) {
      return (
        <DetailAlertBanner
          variant="info"
          compact
          testId="banner-derivacion-social-confirmada"
          icon={<HeartHandshake size={15} aria-hidden="true" />}
          title={
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <span>Derivado a Asistencia Social (FIBE / DGRD)</span>
              <Chip variant="solid-teal" size="sm">
                {elegibilidadSocial.eventoSocial.codigo ?? 'Asignado'}
              </Chip>
            </span>
          }
        >
          Profesional asignado:{' '}
          <strong>
            {elegibilidadSocial.eventoSocial.asistenteSocialNombre ||
              elegibilidadSocial.eventoSocial.asistenteSocialId ||
              'Asignado'}
          </strong>
        </DetailAlertBanner>
      );
    }

    if (
      elegibilidadSocial.tieneEventoPendiente &&
      elegibilidadSocial.eventoSocial &&
      puedeDerivarSocial
    ) {
      return (
        <DetailAlertBanner
          variant="warning"
          compact
          testId="banner-evento-social-pendiente"
          icon={<HeartHandshake size={15} aria-hidden="true" />}
          title={
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <span>Evento de Asistencia Social Pendiente</span>
              <Chip variant="warning" size="sm">
                {elegibilidadSocial.eventoSocial.codigo ?? 'Pendiente'}
              </Chip>
            </span>
          }
        >
          Evento social <strong>{elegibilidadSocial.eventoSocial.codigo}</strong> pendiente de asignación profesional para Ficha FIBE.
        </DetailAlertBanner>
      );
    }

    if (elegibilidadSocial.elegible && puedeDerivarSocial) {
      return (
        <DetailAlertBanner
          variant="warning"
          compact
          testId="banner-derivar-asistencia-social"
          icon={<HeartHandshake size={15} aria-hidden="true" />}
          title="Afectación social constatada — Pendiente derivación FIBE"
        >
          {elegibilidadSocial.personasAfectadas > 0
            ? `Se registraron ${elegibilidadSocial.personasAfectadas} persona(s) damnificada(s). `
            : ''}
          Deriva el caso a un profesional de la DGRD para levantamiento de Ficha FIBE.
        </DetailAlertBanner>
      );
    }

    return null;
  }

  if (detalle.estado === 'NO_ABORDABLE') {
    return null;
  }

  if (detalle.apoyoSolicitado) {
    return (
      <DetailAlertBanner
        variant={detalle.requiereCuadrillaAdicional ? 'danger' : 'warning'}
        role="alert"
        compact
        testId="banner-apoyo-solicitado"
        icon={<AlertTriangle size={15} aria-hidden="true" />}
        title={
          detalle.requiereCuadrillaAdicional
            ? 'Cuadrilla Adicional Solicitada en Terreno'
            : 'Apoyo Adicional Solicitado en Terreno'
        }
      >
        {detalle.detalleApoyoRequerido?.trim() ||
          'La cuadrilla en terreno solicitó refuerzos adicionales para continuar la atención.'}
      </DetailAlertBanner>
    );
  }

  if (mostrarBannerFaenasCompletadas) {
    return (
      <DetailAlertBanner
        variant="info"
        role="status"
        compact
        testId="banner-faenas-cuadrilla-completadas"
        icon={<HardHat size={15} aria-hidden="true" />}
        title="Faenas de cuadrilla finalizadas — Cuadrilla liberada"
        meta={
          misionCuadrillaCompletada?.fechaCierre
            ? `Cierre faena: ${formatearFechaHoraDrawer(misionCuadrillaCompletada.fechaCierre)}`
            : undefined
        }
        chips={
          ultimoReporteCuadrilla ? (
            <>
              <Chip
                variant={obtenerVarianteChipEstadoTerreno(ultimoReporteCuadrilla.estadoTerreno)}
                size="sm"
              >
                Terreno: {formatearEstadoTerreno(ultimoReporteCuadrilla.estadoTerreno)}
              </Chip>
              {typeof ultimoReporteCuadrilla.horasHombre === 'number' && (
                <Chip variant="neutral" size="sm">
                  {formatearHorasHombre(ultimoReporteCuadrilla.horasHombre)}
                </Chip>
              )}
            </>
          ) : undefined
        }
      >
        La cuadrilla volvió a estado <strong>Disponible</strong>. El incidente permanece{' '}
        <strong>En Atención</strong> para evaluación y decreto de resolución final del Encargado.
      </DetailAlertBanner>
    );
  }

  if (sinMisionesTacticas) {
    return (
      <DetailAlertBanner
        variant="warning"
        compact
        testId="aviso-sin-misiones-resolver"
        icon={<AlertTriangle size={15} aria-hidden="true" />}
        title="Sin misiones tácticas registradas"
      >
        No es posible declarar Resuelto este incidente hasta que se despache y cierre al menos una misión.
      </DetailAlertBanner>
    );
  }

  return null;
};

export interface IncidenteFooterActionsProps {
  detalle: IncidenteDetalle;
  puedeDerivarCuadrante: boolean;
  derivandoCuadrante: boolean;
  onDerivarCuadrante: () => void;
  puedeAsignarPatrulla: boolean;
  tieneMisionDespachada: boolean;
  onAsignarPatrulla: () => void;
  puedeDespacharCuadrilla: boolean;
  onDespacharCuadrilla: () => void;
  mostrarAccionResolver: boolean;
  puedeResolverIncidente: boolean;
  onAbrirResolver: () => void;
  puedeCrearEventoFibe: boolean;
  tieneEventoSocialActivo: boolean;
  puedeDerivarSocial: boolean;
  onAbrirDerivarSocial: () => void;
}

export const IncidenteFooterActions: React.FC<IncidenteFooterActionsProps> = ({
  detalle,
  puedeDerivarCuadrante,
  derivandoCuadrante,
  onDerivarCuadrante,
  puedeAsignarPatrulla,
  tieneMisionDespachada,
  onAsignarPatrulla,
  puedeDespacharCuadrilla,
  onDespacharCuadrilla,
  mostrarAccionResolver,
  puedeResolverIncidente,
  onAbrirResolver,
  puedeCrearEventoFibe,
  tieneEventoSocialActivo,
  puedeDerivarSocial,
  onAbrirDerivarSocial,
}) => {
  const elegibilidadSocial =
    detalle.estado === 'RESUELTO'
      ? evaluarElegibilidadDerivacionSocial(detalle)
      : null;

  const apoyoActivo = Boolean(detalle.apoyoSolicitado);
  const apoyoCuadrillaRojo = Boolean(apoyoActivo && detalle.requiereCuadrillaAdicional);
  const apoyoAmbar = Boolean(apoyoActivo && !detalle.requiereCuadrillaAdicional);

  return (
    <>
      {elegibilidadSocial?.yaDerivado && elegibilidadSocial.eventoSocial && (
        <Button
          href={`/gestion/asistente-social?estado=${encodeURIComponent(
            elegibilidadSocial.eventoSocial.estado || 'ASIGNADO'
          )}`}
          variant="outline"
          size="sm"
          icon={<ArrowRight size={14} />}
          iconPosition="right"
        >
          Ver en Panel Asistencia Social
        </Button>
      )}

      {elegibilidadSocial &&
        !elegibilidadSocial.yaDerivado &&
        elegibilidadSocial.tieneEventoPendiente &&
        puedeDerivarSocial && (
          <Button
            type="button"
            variant="primary"
            size="sm"
            icon={<HeartHandshake size={14} />}
            onClick={onAbrirDerivarSocial}
          >
            Asignar Asistente Social
          </Button>
        )}

      {elegibilidadSocial &&
        !elegibilidadSocial.yaDerivado &&
        !elegibilidadSocial.tieneEventoPendiente &&
        elegibilidadSocial.elegible &&
        puedeDerivarSocial && (
          <Button
            type="button"
            variant="primary"
            size="sm"
            icon={<HeartHandshake size={14} />}
            onClick={onAbrirDerivarSocial}
          >
            Derivar a Asistencia Social
          </Button>
        )}

      {detalle.requiereAsistenciaSocial &&
        detalle.estado !== 'RESUELTO' &&
        !tieneEventoSocialActivo &&
        puedeCrearEventoFibe && (
          <Button
            href={`/gestion/asistente-social/nuevo?incidenteId=${detalle.id}`}
            variant="secondary"
            size="sm"
            icon={<HeartHandshake size={14} />}
            title="Crear evento de asistencia social (FIBE) precargado con este incidente"
          >
            Crear Evento FIBE
          </Button>
        )}

      {detalle.estado === 'REPORTADO' && puedeDerivarCuadrante && (
        <div data-testid="barra-derivar-cuadrante">
          <Button
            type="button"
            variant="teal"
            size="sm"
            disabled={derivandoCuadrante}
            onClick={onDerivarCuadrante}
          >
            {derivandoCuadrante ? 'Derivando...' : 'Derivar a Cuadrante'}
          </Button>
        </div>
      )}

      {detalle.estado === 'DERIVADO_CUADRANTE' &&
        !tieneMisionDespachada &&
        puedeAsignarPatrulla && (
          <Button
            type="button"
            variant="primary"
            size="sm"
            icon={<Car size={14} />}
            onClick={onAsignarPatrulla}
            title="Asignar y despachar patrulla verificadora"
          >
            Despachar Patrulla Verificadora
          </Button>
        )}

      {puedeDespacharCuadrilla && (
        <div
          data-testid="barra-tactica-despacho-cuadrilla"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}
        >
          {apoyoCuadrillaRojo && (
            <Chip
              data-testid="badge-cuadrilla-adicional-despacho"
              variant="danger"
              size="sm"
              icon={<AlertTriangle size={11} strokeWidth={2.2} />}
            >
              Cuadrilla adicional solicitada
            </Chip>
          )}
          {apoyoAmbar && (
            <Chip
              data-testid="badge-apoyo-adicional-despacho"
              variant="warning"
              size="sm"
              icon={<AlertTriangle size={11} strokeWidth={2.2} />}
            >
              Apoyo adicional solicitado
            </Chip>
          )}
          <Button
            type="button"
            variant={
              apoyoCuadrillaRojo
                ? 'destructive'
                : mostrarAccionResolver && puedeResolverIncidente
                  ? 'outline'
                  : 'primary'
            }
            size="sm"
            onClick={onDespacharCuadrilla}
            className={apoyoAmbar ? styles.btnWarningSolid : undefined}
            icon={<HardHat size={15} />}
            title={
              detalle.estado === 'EN_ATENCION'
                ? 'Despachar cuadrilla adicional con misión de apoyo táctico'
                : 'Despachar cuadrilla operativa a este incidente'
            }
            aria-label="Despachar Cuadrilla Operativa"
          >
            Despachar Cuadrilla
          </Button>
        </div>
      )}

      {mostrarAccionResolver && (
        <div data-testid="barra-resolver-incidente">
          <Button
            type="button"
            variant="primary"
            size="sm"
            icon={<CheckCircle2 size={15} />}
            onClick={onAbrirResolver}
            disabled={!puedeResolverIncidente}
            title={
              puedeResolverIncidente
                ? 'Declarar formalmente el incidente como Resuelto'
                : 'Todas las misiones tácticas deben estar Completadas o Canceladas'
            }
            aria-label="Resolver incidente"
          >
            Resolver incidente
          </Button>
        </div>
      )}
    </>
  );
};

export function formatearNotaMisionesAbiertas(
  misionesAbiertas: IncidenteDetalle['misiones']
): React.ReactNode {
  if (misionesAbiertas.length === 0) return undefined;
  return (
    <span style={{ color: 'var(--color-warning, #E65100)', fontWeight: 600 }}>
      Existen {misionesAbiertas.length} misión(es) abierta(s):{' '}
      {misionesAbiertas
        .map((m) => `${m.codigo} (${formatearEstado(m.estado)})`)
        .join(' · ')}
    </span>
  );
}
