'use client';

import React, { useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import {
  History,
  Clock,
  User,
  Cpu,
  MapPin,
  Map as MapIcon,
  ChevronUp,
  AlertTriangle,
  RefreshCw,
} from 'lucide-react';
import { ModalSectionCard } from '@/components/common/modal';
import Chip from '@/components/ui/Chip';
import Button from '@/components/ui/Button';
import { useMisionHitosTimeline } from '@/hooks/useMisionHitosTimeline';
import {
  adaptarBitacoraATimelineItems,
  formatearFechaHoraChileHito,
  formatearResponsableHito,
  obtenerEtiquetaHitoLegible,
  obtenerVarianteChipHito,
  tieneCoordenadasValidasHito,
} from '@/lib/utils/misionHitosUtils';
import type {
  CoordenadaHitoMapa,
  MisionBitacoraHito,
  MisionHitoTimelineItem,
} from '@/types/misiones';
import styles from './MisionTimeline.module.css';

const DynamicHitoMiniMapa = dynamic(() => import('../drawer/IncidenteMiniMapa'), {
  ssr: false,
  loading: () => (
    <div
      style={{
        height: '200px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'var(--color-bg-light, #ECEFF3)',
        color: 'var(--color-text-muted, #5F676E)',
        fontSize: '0.8125rem',
        border: '1px solid var(--border-color-neutral-dark, #CCD2D9)',
      }}
    >
      Cargando mapa de ubicación...
    </div>
  ),
});

export interface MisionTimelineProps {
  misionId: string;
  userId?: string;
  modo?: 'vivo' | 'estatico';
  hitosEstaticos?: MisionBitacoraHito[];
  tipoMision?: string | null;
  onVerEnMapa?: (coordenada: CoordenadaHitoMapa) => void;
  /** Compatibilidad H42: centra el mapa operativo sin marcador dedicado de timeline. */
  onUbicarEnMapa?: (latitud: number, longitud: number, etiqueta?: string) => void;
  onHitoRegistrado?: (hito: MisionHitoTimelineItem) => void;
  enabled?: boolean;
}

function obtenerClaseNodo(variante: ReturnType<typeof obtenerVarianteChipHito>): string {
  switch (variante) {
    case 'danger':
      return `${styles.timelineNode} ${styles.timelineNodeDanger}`;
    case 'success':
      return `${styles.timelineNode} ${styles.timelineNodeSuccess}`;
    case 'warning':
      return `${styles.timelineNode} ${styles.timelineNodeWarning}`;
    default:
      return styles.timelineNode;
  }
}

export const MisionTimeline: React.FC<MisionTimelineProps> = ({
  misionId,
  userId,
  modo = 'vivo',
  hitosEstaticos,
  tipoMision,
  onVerEnMapa,
  onUbicarEnMapa,
  onHitoRegistrado,
  enabled = true,
}) => {
  const esEstatico = modo === 'estatico';
  const { hitos: hitosVivo, cargando: cargandoVivo, error: errorVivo, conectado: conectadoVivo, recargar } =
    useMisionHitosTimeline({
      misionId,
      userId,
      enabled: enabled && !esEstatico,
      onHitoRegistrado,
    });

  const hitosAdaptados = useMemo(
    () =>
      esEstatico
        ? adaptarBitacoraATimelineItems(hitosEstaticos ?? [], misionId, tipoMision)
        : [],
    [esEstatico, hitosEstaticos, misionId, tipoMision]
  );

  const hitos = esEstatico ? hitosAdaptados : hitosVivo;
  const cargando = esEstatico ? false : cargandoVivo;
  const error = esEstatico ? null : errorVivo;
  const conectado = esEstatico ? false : conectadoVivo;

  // Respaldo inline cuando MisionTimeline se renderiza sin mapa principal externo
  const [hitoMapaAbiertoId, setHitoMapaAbiertoId] = useState<string | null>(null);

  return (
    <ModalSectionCard
      title="Línea de Tiempo Operativa"
      icon={<History size={16} aria-hidden="true" />}
      badge={hitos.length}
      testId="mision-timeline-section"
      ariaLabel="Línea de tiempo cronológica de hitos de la misión"
      actions={
        <div className={styles.sectionHeaderMeta}>
          <span className={styles.timezoneNote} title="Zona horaria oficial aplicada: America/Santiago">
            Hora local Chile (America/Santiago)
          </span>
          {conectado && !error && (
            <Chip
              variant="success"
              size="sm"
              icon={<span className={styles.liveDot} />}
              data-testid="mision-timeline-live-badge"
              title="Sincronización automática en tiempo real mediante Socket.io"
            >
              En vivo
            </Chip>
          )}
        </div>
      }
    >
        {cargando && (
          <div
            className={styles.loadingList}
            data-testid="mision-timeline-loading"
            role="status"
            aria-label="Cargando hitos cronológicos de la misión"
          >
            <div className={styles.skeletonItem} />
            <div className={styles.skeletonItem} />
            <div className={styles.skeletonItem} />
          </div>
        )}

        {!cargando && error && (
          <div
            className={styles.errorContainer}
            data-testid="mision-timeline-error"
            role="alert"
          >
            <div className={styles.errorMessageGroup}>
              <AlertTriangle size={18} aria-hidden="true" style={{ flexShrink: 0, marginTop: '2px' }} />
              <div>
                <span className={styles.errorTitle}>No fue posible cargar la línea de tiempo</span>
                <span>{error}</span>
              </div>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={recargar}
              icon={<RefreshCw size={13} />}
            >
              Reintentar
            </Button>
          </div>
        )}

        {!cargando && !error && hitos.length === 0 && (
          <div className={styles.emptyContainer} data-testid="mision-timeline-empty">
            <History size={30} color="var(--color-text-muted, #5F676E)" aria-hidden="true" />
            <p className={styles.emptyTitle}>Sin hitos registrados aún</p>
            <p className={styles.emptySubtitle}>
              Esta misión aún no registra hitos cronológicos. Los eventos de despacho, llegada a terreno y reportes aparecerán aquí automáticamente en tiempo real.
            </p>
          </div>
        )}

        {!cargando && !error && hitos.length > 0 && (
          <ol
            className={styles.timelineList}
            data-testid="mision-timeline-list"
            aria-label="Hitos cronológicos de la misión"
          >
            {hitos.map((hito) => {
              const variante = obtenerVarianteChipHito(hito.hito);
              const etiqueta = obtenerEtiquetaHitoLegible(hito);
              const fechaHora = formatearFechaHoraChileHito(hito);
              const responsable = formatearResponsableHito(hito.registradoPor);
              const conGps = tieneCoordenadasValidasHito(hito);
              const tieneAccionMapaExterna = Boolean(onVerEnMapa || onUbicarEnMapa);
              const miniMapaAbierto = !tieneAccionMapaExterna && hitoMapaAbiertoId === hito.id;

              const handleAccionMapa = () => {
                if (!conGps) return;
                if (onVerEnMapa) {
                  onVerEnMapa({
                    hitoId: hito.id,
                    misionId: hito.misionId,
                    etiqueta,
                    descripcion: hito.descripcion,
                    fechaHoraChile: fechaHora.completa,
                    latitud: hito.latitud,
                    longitud: hito.longitud,
                  });
                } else if (onUbicarEnMapa) {
                  onUbicarEnMapa(hito.latitud, hito.longitud, etiqueta);
                } else {
                  setHitoMapaAbiertoId((prev) => (prev === hito.id ? null : hito.id));
                }
              };

              return (
                <li
                  key={hito.id}
                  className={styles.timelineItem}
                  data-testid={`timeline-hito-${hito.id}`}
                >
                  <span className={obtenerClaseNodo(variante)} aria-hidden="true" />

                  <div className={styles.itemTopRow}>
                    <div className={styles.itemTagGroup}>
                      <Chip variant={variante} size="sm">
                        {etiqueta}
                      </Chip>
                    </div>

                    <time
                      className={styles.itemTimestamp}
                      dateTime={hito.creadoEn}
                      title={`Hora local Chile (${hito.zonaHoraria || 'America/Santiago'})`}
                      data-testid={`timeline-hito-fecha-${hito.id}`}
                    >
                      <Clock size={12} aria-hidden="true" />
                      <span>{fechaHora.completa}</span>
                    </time>
                  </div>

                  <p className={styles.itemDescription}>
                    {hito.descripcion?.trim() || 'Sin detalle descriptivo registrado.'}
                  </p>

                  <div className={styles.itemFooterRow}>
                    <div
                      className={styles.responsableInfo}
                      data-testid={`timeline-hito-responsable-${hito.id}`}
                    >
                      {responsable.esAutomatico ? (
                        <Cpu size={13} color="var(--color-text-muted, #5F676E)" aria-hidden="true" />
                      ) : (
                        <User size={13} color="var(--color-primary-teal, #1B6F7D)" aria-hidden="true" />
                      )}
                      <span
                        className={
                          responsable.esAutomatico
                            ? styles.responsableAutomatico
                            : styles.responsableNombre
                        }
                      >
                        {responsable.nombre}
                      </span>
                      {responsable.rol && (
                        <span className={styles.responsableRol}>({responsable.rol})</span>
                      )}
                    </div>

                    {conGps && (
                      <div className={styles.gpsGroup} data-testid={`timeline-hito-gps-${hito.id}`}>
                        <span className={styles.gpsCoordsText}>
                          <MapPin size={12} aria-hidden="true" />
                          <span>
                            {hito.latitud.toFixed(5)}, {hito.longitud.toFixed(5)}
                          </span>
                        </span>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={handleAccionMapa}
                          data-testid={`timeline-hito-mapa-btn-${hito.id}`}
                          aria-label={`Ver ubicación del hito ${etiqueta} en el mapa`}
                          icon={miniMapaAbierto ? <ChevronUp size={13} /> : <MapIcon size={13} />}
                        >
                          {miniMapaAbierto
                            ? 'Ocultar mapa'
                            : onVerEnMapa
                              ? 'Ver en mapa'
                              : onUbicarEnMapa
                                ? 'Ubicar en mapa'
                                : 'Ver en mapa'}
                        </Button>
                      </div>
                    )}
                  </div>

                  {miniMapaAbierto && conGps && (
                    <div
                      className={styles.inlineMapWrapper}
                      data-testid={`timeline-hito-minimapa-${hito.id}`}
                    >
                      <DynamicHitoMiniMapa
                        latitud={hito.latitud}
                        longitud={hito.longitud}
                        direccion={hito.descripcion || etiqueta}
                        codigo={etiqueta}
                      />
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        )}
    </ModalSectionCard>
  );
};

export default MisionTimeline;

