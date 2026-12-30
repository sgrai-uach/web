import React from 'react';
import {
  MapPin,
  MapPinCheck,
  Car,
  CheckCircle2,
  Hourglass,
  ClipboardCheck,
  Ban,
  HardHat,
  AlertTriangle,
  HeartHandshake,
  Users,
} from 'lucide-react';
import { PrioridadAjustadaTooltip } from './PrioridadAjustadaTooltip';
import type {
  EstadoTrazabilidadNotificacion,
  IncidenteResumen,
} from '@/services/incidentesService';
import { type TipoUnidadTrazabilidad } from '@/lib/socket/trazabilidadConfig';
import {
  getMisionActivaPorIncidente,
  getTrazabilidadEstado,
  getTipoUnidadPorIncidente,
  getTipoUnidadPorMision,
} from '@/lib/socket/trazabilidadStore';
import { TrazabilidadLecturaBox } from './TrazabilidadLecturaBox';
import { obtenerNombreCuadrante } from '@/lib/utils/cuadranteUtils';
import {
  debeMostrarChipRequiereCuadrilla,
  formatearEstadoTerreno,
  formatearPrioridad,
  formatearTipologia,
} from '@/lib/utils/estadoUtils';
import { normalizarPrioridadIncidente } from '@/lib/utils/prioridadIncidente';
import { evaluarElegibilidadDerivacionSocial } from '@/lib/utils/asistenciaSocialIncidenteUtils';
import {
  obtenerVarianteChipEstadoTerreno,
  obtenerVarianteChipPrioridad,
} from '@/lib/utils/chipVariants';
import styles from '@/styles/mando.module.css';
import Heading from '@/components/ui/Heading';
import Button from '@/components/ui/Button';
import Chip from '@/components/ui/Chip';

interface IncidenteCardProps {
  incidente: IncidenteResumen;
  onClick: (incidente: IncidenteResumen) => void;
  onDerivarCuadrante?: (incidente: IncidenteResumen) => void;
  puedeDerivarCuadrante?: boolean;
  onAsignarPatrulla?: (incidente: IncidenteResumen) => void;
  puedeAsignarPatrulla?: boolean;
  onResolver?: (incidente: IncidenteResumen) => void;
  puedeResolver?: boolean;
  onDerivarAsistenciaSocial?: (incidente: IncidenteResumen) => void;
  puedeDerivarAsistenciaSocial?: boolean;
  trazabilidadNotificacion?: EstadoTrazabilidadNotificacion;
}

function obtenerClaseFondoPrioridad(prioridad?: string | null): string {
  switch ((prioridad || '').trim().toUpperCase()) {
    case 'CRITICA':
    case 'CRÍTICA':
      return styles.incidentePrioridadCritica;
    case 'ALTA':
      return styles.incidentePrioridadAlta;
    case 'MEDIA':
      return styles.incidentePrioridadMedia;
    case 'BAJA':
      return styles.incidentePrioridadBaja;
    default:
      return '';
  }
}

export const IncidenteCard: React.FC<IncidenteCardProps> = ({
  incidente,
  onClick,
  onDerivarCuadrante,
  puedeDerivarCuadrante = false,
  onAsignarPatrulla,
  puedeAsignarPatrulla = true,
  onResolver,
  puedeResolver = false,
  onDerivarAsistenciaSocial,
  puedeDerivarAsistenciaSocial = true,
  trazabilidadNotificacion,
}) => {
  const misionActivaStore = getMisionActivaPorIncidente(incidente.id);
  const misionTrazabilidadId =
    misionActivaStore ?? incidente.trazabilidadMisionId ?? undefined;
  const elegibilidadSocial = evaluarElegibilidadDerivacionSocial(incidente);
  const estadoTrazabilidad =
    (misionActivaStore ? getTrazabilidadEstado(misionActivaStore) : undefined) ??
    trazabilidadNotificacion ??
    (misionTrazabilidadId ? getTrazabilidadEstado(misionTrazabilidadId) : undefined) ??
    incidente.trazabilidadNotificacion;
  const tipoUnidadTrazabilidad: TipoUnidadTrazabilidad | null =
    (misionActivaStore
      ? getTipoUnidadPorMision(misionActivaStore) ?? getTipoUnidadPorIncidente(incidente.id)
      : undefined) ??
    incidente.trazabilidadTipoUnidad ??
    (misionTrazabilidadId ? getTipoUnidadPorMision(misionTrazabilidadId) : undefined) ??
    getTipoUnidadPorIncidente(incidente.id) ??
    (incidente.estado === 'EN_ATENCION' ? 'CUADRILLA' : null);
  const estaVerificado = Boolean(incidente.verificado);
  const debeMostrarSinAcuse =
    (incidente.estado === 'VERIFICANDO' && !estaVerificado) ||
    Boolean(incidente.tieneMisionDespachada) ||
    (incidente.estado === 'EN_ATENCION' &&
      (Boolean(incidente.tieneMisionEnCurso) || Number(incidente.totalMisiones ?? 0) > 0));
  const tieneFaenasFinalizadas = Boolean(
    incidente.estado === 'EN_ATENCION' && incidente.faenasCuadrillaCompletadas
  );
  const tieneApoyoSolicitado = Boolean(incidente.apoyoSolicitado);
  const requiereCuadrillaAdicional = Boolean(
    tieneApoyoSolicitado && incidente.requiereCuadrillaAdicional
  );
  const apoyoSoloAmbar = Boolean(
    tieneApoyoSolicitado && !requiereCuadrillaAdicional
  );

  const puedeResolverIncidenteAqui = Boolean(
    puedeResolver &&
    onResolver &&
    incidente.estado === 'EN_ATENCION' &&
    (incidente.totalMisiones ?? 0) > 0 &&
    !incidente.tieneMisionDespachada &&
    !incidente.tieneMisionEnCurso
  );

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onClick(incidente);
    }
  };

  const prioridadFueModificadaManual = Boolean(
    (incidente.prioridadSugerida &&
      incidente.prioridadSugerida !== incidente.prioridad) ||
      incidente.justificacionPrioridad
  );

  const justificacionPrioridadTexto =
    incidente.justificacionPrioridad;

  const tooltipPrioridad = prioridadFueModificadaManual
    ? `Prioridad ajustada manualmente en terreno: ${formatearPrioridad(incidente.prioridad)}${
        incidente.prioridadSugerida
          ? ` (Sugerida por sistema: ${formatearPrioridad(incidente.prioridadSugerida)})`
          : ''
      }${justificacionPrioridadTexto ? `. Justificación: ${justificacionPrioridadTexto}` : ''}`
    : incidente.prioridadSugerida
      ? `Prioridad: ${formatearPrioridad(incidente.prioridad)} (Coincide con sugerencia del sistema)`
      : `Prioridad: ${formatearPrioridad(incidente.prioridad)}`;

  const totalReportes = Number(incidente.totalReportesTerreno ?? 0);
  const prioridadNormalizada = normalizarPrioridadIncidente(incidente.prioridad);
  const claseFondoPrioridad =
    prioridadNormalizada === 'CRITICA'
      ? styles.incidentePrioridadCritica
      : prioridadNormalizada === 'ALTA'
        ? styles.incidentePrioridadAlta
        : '';
  const colorTitulo =
    prioridadNormalizada === 'CRITICA' || prioridadNormalizada === 'ALTA'
      ? 'charcoal-dark'
      : 'charcoal';

  return (
    <div
      className={`${styles.incidenteCard} ${claseFondoPrioridad} ${estaVerificado ? styles.incidenteVerificado : ''} ${tieneFaenasFinalizadas ? styles.incidenteFaenasFinalizadas : ''} ${requiereCuadrillaAdicional ? styles.incidenteApoyoSolicitado : apoyoSoloAmbar ? styles.incidenteApoyoAmbar : ''}`}
      data-prioridad={prioridadNormalizada.toLowerCase()}
      onClick={() => onClick(incidente)}
      onKeyDown={handleKeyDown}
      role="button"
      tabIndex={0}
      aria-label={`Ver detalles del incidente ${incidente.codigo} tipo ${formatearTipologia(incidente.tipoAfectacion)} prioridad ${formatearPrioridad(incidente.prioridad)}`}
    >
      <div className={styles.cardTopRow}>
        <div className={styles.cardCodigoGroup}>
          <span className={styles.cardCodigo}>{incidente.codigo}</span>
          {incidente.codigoSeguimiento && (
            <span className={styles.cardCodigoSeguimiento}>
              Seg. {incidente.codigoSeguimiento}
            </span>
          )}
        </div>
        <div className={styles.cardPrioridadGroup}>
          {prioridadFueModificadaManual && (
            <PrioridadAjustadaTooltip
              prioridadActual={incidente.prioridad}
              prioridadSugerida={incidente.prioridadSugerida}
              motivo={justificacionPrioridadTexto || incidente.cambioPrioridadMotivo}
            />
          )}
          <Chip
            variant={obtenerVarianteChipPrioridad(incidente.prioridad)}
            size="sm"
            title={tooltipPrioridad}
          >
            {formatearPrioridad(incidente.prioridad)}
          </Chip>
        </div>
      </div>

      <Heading as="h4" variant="h4" color={colorTitulo} className={styles.cardTipoAfectacion} noMargin>
        {formatearTipologia(incidente.tipoAfectacion)}
      </Heading>

      <p className={styles.cardDireccion} title={incidente.direccion}>
        <MapPin size={14} aria-hidden="true" style={{ flexShrink: 0, marginTop: '2px' }} />
        <span>{incidente.direccion}</span>
      </p>

      {incidente.estado === 'NO_ABORDABLE' && incidente.motivoNoAbordable && (
        <div
          data-testid="card-motivo-no-abordable"
          title={incidente.motivoNoAbordable}
          style={{
            marginTop: '0.35rem',
            marginBottom: '0.4rem',
            padding: '5px 8px',
            backgroundColor: 'var(--color-danger-bg, #FFEBEE)',
            borderLeft: '3px solid var(--color-danger, #D32F2F)',
            fontSize: '0.75rem',
            color: 'var(--color-charcoal, #3B3F45)',
            lineHeight: 1.3,
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          <strong style={{ color: 'var(--color-danger, #D32F2F)' }}>Motivo:</strong>{' '}
          {incidente.motivoNoAbordable}
        </div>
      )}

      {tieneApoyoSolicitado && incidente.detalleApoyoRequerido && (
        <div
          data-testid="card-detalle-apoyo"
          title={incidente.detalleApoyoRequerido}
          style={{
            marginTop: '0.35rem',
            marginBottom: '0.4rem',
            padding: '5px 8px',
            backgroundColor: apoyoSoloAmbar
              ? 'var(--color-warning-bg, #FFF3E0)'
              : 'var(--color-danger-bg, #FFEBEE)',
            borderLeft: `3px solid ${
              apoyoSoloAmbar ? 'var(--color-warning, #E65100)' : 'var(--color-danger, #D32F2F)'
            }`,
            fontSize: '0.75rem',
            color: 'var(--color-charcoal, #3B3F45)',
            lineHeight: 1.3,
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          <strong
            style={{
              color: apoyoSoloAmbar
                ? 'var(--color-warning, #E65100)'
                : 'var(--color-danger, #D32F2F)',
            }}
          >
            {requiereCuadrillaAdicional ? 'Cuadrilla adicional:' : 'Apoyo requerido:'}
          </strong>{' '}
          {incidente.detalleApoyoRequerido}
        </div>
      )}

      <div className={styles.cardFooter}>
        <div className={styles.cardMetaTags}>
          {tieneApoyoSolicitado && (
            <Chip
              data-testid="badge-apoyo-solicitado"
              variant={apoyoSoloAmbar ? 'warning' : 'danger'}
              size="sm"
              icon={<AlertTriangle size={11} strokeWidth={2.3} />}
              title={
                incidente.detalleApoyoRequerido
                  ? `Apoyo adicional solicitado: ${incidente.detalleApoyoRequerido}`
                  : 'La cuadrilla en terreno solicitó apoyo adicional'
              }
            >
              Apoyo Solicitado
            </Chip>
          )}
          {requiereCuadrillaAdicional && (
            <Chip
              data-testid="badge-cuadrilla-adicional-solicitada"
              variant="danger"
              size="sm"
              icon={<AlertTriangle size={11} strokeWidth={2.3} />}
              title="La cuadrilla en terreno solicitó el despacho de una cuadrilla adicional"
            >
              Cuadrilla adicional solicitada
            </Chip>
          )}
          {incidente.requiereAsistenciaSocial && (
            <Chip
              variant="warning"
              size="sm"
              title="Este incidente requiere levantamiento de ficha FIBE"
            >
              FIBE
            </Chip>
          )}
          {elegibilidadSocial.personasAfectadas > 0 && (
            <Chip
              data-testid="badge-personas-afectadas"
              variant="warning"
              size="sm"
              icon={<Users size={11} strokeWidth={2.2} />}
              title={`${elegibilidadSocial.personasAfectadas} persona(s) damnificada(s) registrada(s)`}
            >
              {elegibilidadSocial.personasAfectadas}{' '}
              {elegibilidadSocial.personasAfectadas === 1 ? 'damnificado' : 'damnificados'}
            </Chip>
          )}
          {elegibilidadSocial.yaDerivado && elegibilidadSocial.eventoSocial && (
            <Chip
              data-testid="badge-derivado-fibe"
              variant="solid-teal"
              size="sm"
              icon={<HeartHandshake size={11} strokeWidth={2.2} />}
              title={
                elegibilidadSocial.eventoSocial.asistenteSocialNombre
                  ? `Derivado a Asistencia Social (${elegibilidadSocial.eventoSocial.asistenteSocialNombre})`
                  : 'Derivado a Asistencia Social para levantamiento de Ficha FIBE'
              }
            >
              Derivado FIBE
            </Chip>
          )}
          {elegibilidadSocial.tieneEventoPendiente && elegibilidadSocial.eventoSocial && (
            <Chip
              data-testid="badge-evento-social-pendiente"
              variant="warning"
              size="sm"
              icon={<HeartHandshake size={11} strokeWidth={2.2} />}
              title={`Evento de Asistencia Social ${elegibilidadSocial.eventoSocial.codigo} en estado Pendiente de asignación`}
            >
              FIBE Pendiente
            </Chip>
          )}
          {incidente.estado === 'NO_ABORDABLE' && (
            <Chip
              variant="danger"
              size="sm"
              icon={<Ban size={11} strokeWidth={2.2} />}
              title={
                incidente.motivoNoAbordable
                  ? `Declarado No Abordable en terreno: ${incidente.motivoNoAbordable}`
                  : 'Incidente declarado No Abordable en terreno'
              }
            >
              No Abordable
            </Chip>
          )}
          {debeMostrarChipRequiereCuadrilla(incidente) && (
            <Chip
              data-testid="badge-requiere-cuadrilla"
              variant="teal"
              size="sm"
              icon={<HardHat size={11} strokeWidth={2.2} />}
              title="Verificación cerrada con dictamen: Requiere despacho de cuadrilla"
            >
              Requiere Cuadrilla
            </Chip>
          )}
          {(incidente.reclasificadoEnTerreno || incidente.verificado) && (
            <Chip
              data-testid="badge-verificado"
              variant="success"
              size="sm"
              icon={<CheckCircle2 size={11} strokeWidth={2.2} />}
              title={
                incidente.reclasificadoEnTerreno
                  ? incidente.justificacionReclasificacion
                    ? `Tipología reclasificada en terreno: ${incidente.justificacionReclasificacion}${incidente.cambioPrioridadMotivo || incidente.justificacionPrioridad ? ` (Prioridad ajustada: ${formatearPrioridad(incidente.prioridad)})` : ''}`
                    : `Tipología rectificada por patrulla en terreno (Prioridad: ${formatearPrioridad(incidente.prioridad)})`
                  : incidente.justificacionPrioridad
                    ? `Evaluación en terreno con ajuste de prioridad: ${incidente.justificacionPrioridad} (Prioridad: ${formatearPrioridad(incidente.prioridad)})`
                    : `Tipología constatada en terreno sin modificaciones (Prioridad: ${formatearPrioridad(incidente.prioridad)})`
              }
            >
              Verificado
            </Chip>
          )}
          {incidente.estado === 'EN_ATENCION' && incidente.faenasCuadrillaCompletadas && (
            <Chip
              data-testid="badge-faenas-finalizadas"
              variant="success"
              size="sm"
              icon={<CheckCircle2 size={11} strokeWidth={2.2} />}
              title="La cuadrilla completó las faenas y envió su informe técnico final. Pendiente resolución final del incidente."
            >
              Faenas finalizadas
            </Chip>
          )}
          {incidente.estado === 'EN_ATENCION' &&
            incidente.faenasCuadrillaCompletadas &&
            incidente.estadoTerrenoFinal &&
            ['CRITICO', 'INACCESIBLE', 'REQUIERE_SEGUIMIENTO'].includes(
              incidente.estadoTerrenoFinal.trim().toUpperCase()
            ) && (
              <Chip
                data-testid="badge-estado-terreno-card"
                variant={obtenerVarianteChipEstadoTerreno(incidente.estadoTerrenoFinal)}
                size="sm"
                title={`Estado final del terreno reportado al cierre: ${formatearEstadoTerreno(incidente.estadoTerrenoFinal)}`}
              >
                Terreno: {formatearEstadoTerreno(incidente.estadoTerrenoFinal)}
              </Chip>
            )}
          {totalReportes > 0 && (
            <Chip
              data-testid="badge-total-reportes-terreno"
              variant={
                totalReportes > 1 &&
                !incidente.faenasCuadrillaCompletadas &&
                incidente.estado !== 'EN_ATENCION' &&
                incidente.estado !== 'RESUELTO'
                  ? 'teal'
                  : 'neutral'
              }
              size="sm"
              icon={<ClipboardCheck size={11} />}
              title={
                totalReportes > 1
                  ? incidente.faenasCuadrillaCompletadas ||
                    incidente.estado === 'EN_ATENCION' ||
                    incidente.estado === 'RESUELTO'
                    ? `Se han registrado ${totalReportes} reportes técnicos en terreno`
                    : `Se han recibido ${totalReportes} reportes de evaluación en terreno (último envío corresponde a Rectificación #${totalReportes})`
                  : 'Se ha recibido 1 reporte de evaluación inicial desde terreno'
              }
            >
              {totalReportes === 1
                ? '1 reporte'
                : incidente.faenasCuadrillaCompletadas ||
                    incidente.estado === 'EN_ATENCION' ||
                    incidente.estado === 'RESUELTO'
                  ? `${totalReportes} reportes`
                  : `${totalReportes} reportes · Rectificado`}
            </Chip>
          )}
          {incidente.totalMisiones > 0 && (
            <Chip variant="neutral" size="sm">
              {incidente.totalMisiones}{' '}
              {incidente.totalMisiones === 1 ? 'misión' : 'misiones'}
            </Chip>
          )}
          {(incidente.cuadrillaEnTerreno || incidente.estado === 'EN_ATENCION') && (
            <Chip
              data-testid={
                incidente.cuadrillaEnTerreno
                  ? 'badge-llegada-terreno'
                  : 'badge-sin-llegada-terreno'
              }
              variant={incidente.cuadrillaEnTerreno ? 'success' : 'warning'}
              size="sm"
              icon={
                incidente.cuadrillaEnTerreno ? (
                  <MapPinCheck size={11} strokeWidth={2.2} />
                ) : (
                  <Hourglass size={11} strokeWidth={2.2} />
                )
              }
              title={
                incidente.cuadrillaEnTerreno
                  ? 'La cuadrilla reportó su llegada física a terreno'
                  : 'La cuadrilla aún no ha reportado llegada a terreno'
              }
            >
              {incidente.cuadrillaEnTerreno ? 'En terreno' : 'Sin llegada a terreno'}
            </Chip>
          )}
        </div>

        <span className={styles.cardCuadrante}>
          {obtenerNombreCuadrante(incidente.cuadranteNombre, 'Sin cuadrante')}
        </span>
      </div>

      {(estadoTrazabilidad || debeMostrarSinAcuse) && (
        <TrazabilidadLecturaBox
          variante="card"
          estado={estadoTrazabilidad}
          tipoUnidad={tipoUnidadTrazabilidad}
          testId={
            estadoTrazabilidad
              ? `card-trazabilidad-${incidente.id}`
              : `card-trazabilidad-pendiente-${incidente.id}`
          }
        />
      )}

      {incidente.estado === 'REPORTADO' &&
        onDerivarCuadrante &&
        puedeDerivarCuadrante && (
        <div style={{ marginTop: '0.625rem', paddingTop: '0.5rem', borderTop: '1px solid rgba(36, 37, 42, 0.14)' }}>
          <Button
            type="button"
            variant="primary"
            size="sm"
            icon={<MapPin size={14} style={{ flexShrink: 0 }} aria-hidden="true" />}
            onClick={(e) => {
              e.stopPropagation();
              onDerivarCuadrante(incidente);
            }}
            style={{ width: '100%', justifyContent: 'center' }}
            title={`Seleccionar cuadrante y derivar el incidente ${incidente.codigo}`}
            aria-label={`Derivar a cuadrante el incidente ${incidente.codigo}`}
          >
            <span>Derivar a Cuadrante</span>
          </Button>
        </div>
      )}

      {incidente.estado === 'DERIVADO_CUADRANTE' &&
        (incidente.tieneMisionDespachada ||
          (!incidente.tieneMisionEnCurso && onAsignarPatrulla && puedeAsignarPatrulla)) && (
        <div style={{ marginTop: '0.625rem', paddingTop: '0.5rem', borderTop: '1px solid var(--border-color-neutral, #DFE3E8)' }}>
          {incidente.tieneMisionDespachada ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled
              icon={<Hourglass size={15} strokeWidth={2.25} style={{ flexShrink: 0 }} aria-hidden="true" />}
              style={{
                width: '100%',
                justifyContent: 'center',
                backgroundColor: 'var(--color-warning-bg, #FFF3E0)',
                color: 'var(--color-warning, #E65100)',
                cursor: 'not-allowed',
                borderColor: 'var(--color-warning-border, #FFE0B2)',
                fontWeight: 700,
                opacity: 1,
              }}
              title="La patrulla fue asignada y está a la espera de aceptar o rechazar en terreno"
              aria-label={`Confirmación pendiente para el incidente ${incidente.codigo}`}
            >
              <span>Confirmación Pendiente</span>
            </Button>
          ) : !incidente.tieneMisionEnCurso && onAsignarPatrulla && puedeAsignarPatrulla ? (
            <Button
              type="button"
              variant="primary"
              size="sm"
              icon={<Car size={14} style={{ flexShrink: 0 }} />}
              onClick={(e) => {
                e.stopPropagation();
                onAsignarPatrulla(incidente);
              }}
              style={{ width: '100%', justifyContent: 'center' }}
              title={`Asignar patrulla verificadora al incidente ${incidente.codigo}`}
              aria-label={`Asignar patrulla verificadora al incidente ${incidente.codigo}`}
            >
              <span>Asignar Patrulla</span>
            </Button>
          ) : null}
        </div>
      )}

      {puedeResolverIncidenteAqui && onResolver && (
        <div
          style={{
            marginTop: '0.625rem',
            paddingTop: '0.5rem',
            borderTop: '1px solid var(--border-color-neutral, #DFE3E8)',
          }}
        >
          <Button
            type="button"
            variant="primary"
            size="sm"
            icon={<CheckCircle2 size={14} style={{ flexShrink: 0 }} />}
            onClick={(e) => {
              e.stopPropagation();
              onResolver(incidente);
            }}
            style={{ width: '100%', justifyContent: 'center' }}
            title={`Declarar formalmente el incidente ${incidente.codigo} como Resuelto`}
            aria-label={`Resolver incidente ${incidente.codigo}`}
          >
            <span>Resolver incidente</span>
          </Button>
        </div>
      )}

      {incidente.estado === 'RESUELTO' &&
        (elegibilidadSocial.yaDerivado ||
          ((elegibilidadSocial.elegible || elegibilidadSocial.tieneEventoPendiente) &&
            onDerivarAsistenciaSocial &&
            puedeDerivarAsistenciaSocial)) && (
          <div
            style={{
              marginTop: '0.625rem',
              paddingTop: '0.5rem',
              borderTop: '1px solid var(--border-color-neutral, #DFE3E8)',
            }}
          >
            {elegibilidadSocial.yaDerivado && elegibilidadSocial.eventoSocial ? (
              <div
                data-testid="resumen-derivacion-social-card"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '0.75rem',
                  color: 'var(--color-primary-teal-dark, #14505A)',
                  fontWeight: 600,
                }}
              >
                <HeartHandshake size={13} style={{ flexShrink: 0 }} />
                <span>
                  {elegibilidadSocial.eventoSocial.asistenteSocialNombre
                    ? `Asistencia Social: ${elegibilidadSocial.eventoSocial.asistenteSocialNombre}`
                    : 'Derivado a Asistencia Social (FIBE)'}
                </span>
              </div>
            ) : elegibilidadSocial.tieneEventoPendiente && elegibilidadSocial.eventoSocial ? (
              <Button
                type="button"
                variant="primary"
                size="sm"
                icon={<HeartHandshake size={14} style={{ flexShrink: 0 }} />}
                onClick={(e) => {
                  e.stopPropagation();
                  onDerivarAsistenciaSocial?.(incidente);
                }}
                style={{ width: '100%', justifyContent: 'center' }}
                title={`Asignar asistente social al evento pendiente ${elegibilidadSocial.eventoSocial.codigo}`}
                aria-label={`Asignar Asistente Social al incidente ${incidente.codigo}`}
              >
                <span>Asignar Asistente Social</span>
              </Button>
            ) : (
              <Button
                type="button"
                variant="primary"
                size="sm"
                icon={<HeartHandshake size={14} style={{ flexShrink: 0 }} />}
                onClick={(e) => {
                  e.stopPropagation();
                  onDerivarAsistenciaSocial?.(incidente);
                }}
                style={{ width: '100%', justifyContent: 'center' }}
                title={`Derivar incidente ${incidente.codigo} a Asistencia Social para levantamiento FIBE`}
                aria-label={`Derivar incidente ${incidente.codigo} a Asistencia Social`}
              >
                <span>Derivar a Asistencia Social</span>
              </Button>
            )}
          </div>
        )}
    </div>
  );
};
