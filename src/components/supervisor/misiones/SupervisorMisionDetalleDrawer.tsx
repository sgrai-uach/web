'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  Clock,
  FileQuestion,
  Layers,
  Paperclip,
  ShieldAlert,
  ShieldCheck,
  X,
  Zap,
} from 'lucide-react';
import Button from '@/components/ui/Button';
import Chip from '@/components/ui/Chip';
import Heading from '@/components/ui/Heading';
import {
  DEFAULT_ENCARGADO_ID,
  obtenerDetalleMision,
} from '@/services/misionesService';
import type { AdjuntoEvidencia, MisionDetalleCompleto } from '@/types/misiones';
import {
  formatearEstado,
  formatearPrioridad,
  formatearTipoMision,
  formatearTipologia,
  formatearTipoRecurso,
} from '@/lib/utils/estadoUtils';
import {
  obtenerVarianteChipEstadoMision,
  obtenerVarianteChipPrioridad,
} from '@/lib/utils/chipVariants';
import { MisionSkeletonLoader } from '@/components/mando/mision/MisionSkeletonLoader';
import { MisionContextoSection } from '@/components/mando/mision/MisionContextoSection';
import { MisionEquipoSection } from '@/components/mando/mision/MisionEquipoSection';
import { MisionBitacoraSection } from '@/components/mando/mision/MisionBitacoraSection';
import { MisionReportesSection } from '@/components/mando/mision/MisionReportesSection';
import { MisionEvidenciasGallery } from '@/components/mando/mision/MisionEvidenciasGallery';
import styles from './SupervisorMisionDetalleDrawer.module.css';

interface SupervisorMisionDetalleDrawerProps {
  misionId: string | null;
  userId?: string;
  onCerrar: () => void;
}

function formatearFechaDrawer(iso?: string | null): string {
  if (!iso) return 'No registrado';
  const fecha = new Date(iso);
  if (Number.isNaN(fecha.getTime())) return iso;
  return fecha.toLocaleDateString('es-CL', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    hourCycle: 'h23',
  });
}

function obtenerVarianteAlertaAtp(nivel?: string | null): 'danger' | 'warning' | 'success' | 'neutral' {
  const norm = (nivel ?? '').trim().toUpperCase();
  if (norm === 'ROJA') return 'danger';
  if (norm === 'AMARILLA') return 'warning';
  if (norm === 'VERDE') return 'success';
  return 'neutral';
}

export const SupervisorMisionDetalleDrawer: React.FC<
  SupervisorMisionDetalleDrawerProps
> = ({ misionId, userId = DEFAULT_ENCARGADO_ID, onCerrar }) => {
  const [mision, setMision] = useState<MisionDetalleCompleto | null>(null);
  const [cargando, setCargando] = useState<boolean>(Boolean(misionId));
  const [error, setError] = useState<string | null>(null);
  const [codigoError, setCodigoError] = useState<number | undefined>(undefined);

  useEffect(() => {
    if (!misionId) {
      queueMicrotask(() => {
        setMision(null);
        setCargando(false);
        setError(null);
        setCodigoError(undefined);
      });
      return;
    }
    let activo = true;

    queueMicrotask(() => {
      if (!activo) return;
      setMision(null);
      setCargando(true);
      setError(null);
      setCodigoError(undefined);
    });

    void (async () => {
      const res = await obtenerDetalleMision(misionId, userId);
      if (!activo) return;
      if (res.exito && res.datos) {
        setMision(res.datos);
      } else {
        setMision(null);
        setError(res.mensaje);
        setCodigoError(res.codigoError);
      }
      setCargando(false);
    })();

    return () => {
      activo = false;
    };
  }, [misionId, userId]);

  useEffect(() => {
    if (!misionId) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCerrar();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [misionId, onCerrar]);

  const adjuntosDirectos = useMemo<AdjuntoEvidencia[]>(() => {
    if (!mision) return [];
    const idsEnReportes = new Set(
      (mision.reportesTerreno ?? []).flatMap((rep) =>
        (rep.adjuntos ?? []).map((adj) => adj.id)
      )
    );
    return (mision.adjuntos ?? []).filter((adj) => !idsEnReportes.has(adj.id));
  }, [mision]);

  if (!misionId) return null;

  const tituloCabecera =
    mision &&
    mision.tipoMision === 'VERIFICACION' &&
    mision.incidente?.tipoAfectacion &&
    mision.incidente?.codigo
      ? `Verificación: ${formatearTipologia(mision.incidente.tipoAfectacion)} - ${mision.incidente.codigo}`
      : mision?.titulo || 'Detalle de Misión';

  return (
    <div
      className={styles.backdrop}
      onClick={onCerrar}
      role="dialog"
      aria-modal="true"
      aria-labelledby="supervisor-mision-drawer-titulo"
      data-testid="supervisor-mision-drawer"
    >
      <aside className={styles.drawer} onClick={(e) => e.stopPropagation()}>
        <header className={styles.header}>
          <div className={styles.headerInfo}>
            {mision ? (
              <>
                <div className={styles.headerBadges}>
                  <span className={styles.codigoBadge}>{mision.codigo}</span>
                  <Chip variant="neutral" size="md">
                    {formatearTipoMision(mision.tipoMision)}
                  </Chip>
                  <Chip variant={obtenerVarianteChipEstadoMision(mision.estado)} size="md">
                    {formatearEstado(mision.estado)}
                  </Chip>
                  <Chip variant={obtenerVarianteChipPrioridad(mision.prioridad)} size="md">
                    {formatearPrioridad(mision.prioridad)}
                  </Chip>
                  <Chip variant="solid-teal" size="md">
                    Solo lectura
                  </Chip>
                </div>

                <h2 className={styles.headerTitle} id="supervisor-mision-drawer-titulo">
                  {tituloCabecera}
                </h2>

                <div className={styles.headerMeta}>
                  <span className={styles.metaItem}>
                    <Calendar size={13} aria-hidden="true" />
                    <span>Creada: {formatearFechaDrawer(mision.creadoEn)}</span>
                  </span>
                  <span className={styles.metaItem}>
                    <Clock size={13} aria-hidden="true" />
                    <span>
                      Inicio: {mision.fechaInicio ? formatearFechaDrawer(mision.fechaInicio) : 'Sin iniciar'}
                    </span>
                  </span>
                  {mision.fechaCierre && (
                    <span className={styles.metaItem}>
                      <Clock size={13} aria-hidden="true" />
                      <span>Cierre: {formatearFechaDrawer(mision.fechaCierre)}</span>
                    </span>
                  )}
                </div>
              </>
            ) : (
              <h2 className={styles.headerTitle} id="supervisor-mision-drawer-titulo">
                Inspección de Misión Táctica
              </h2>
            )}
          </div>

          <button
            type="button"
            className={styles.closeButton}
            onClick={onCerrar}
            aria-label="Cerrar panel de detalle"
            title="Cerrar (Esc)"
          >
            <X size={22} aria-hidden="true" />
          </button>
        </header>

        <div className={styles.body}>
          {cargando && <MisionSkeletonLoader />}

          {!cargando && error && (
            <div className={styles.errorState} role="alert">
              {codigoError === 403 ? (
                <ShieldAlert size={40} color="var(--color-danger, #D32F2F)" />
              ) : codigoError === 404 ? (
                <FileQuestion size={40} color="var(--color-warning, #E65100)" />
              ) : (
                <AlertTriangle size={40} color="var(--color-danger, #D32F2F)" />
              )}
              <Heading as="h3" variant="h4" color="charcoal-dark" noMargin>
                {codigoError === 403
                  ? 'Acceso Restringido'
                  : codigoError === 404
                    ? 'Misión No Encontrada'
                    : 'Error al consultar la misión'}
              </Heading>
              <p className={styles.errorText}>{error}</p>
            </div>
          )}

          {!cargando && !error && mision && (
            <>
              {(mision.estado === 'RECHAZADA' || Boolean(mision.justificacionRechazo)) && (
                <div
                  className={styles.rechazoBanner}
                  role="alert"
                  data-testid="drawer-justificacion-rechazo"
                >
                  <AlertTriangle size={20} className={styles.rechazoIcon} aria-hidden="true" />
                  <div>
                    <span className={styles.rechazoTitulo}>
                      Justificación de Rechazo en Terreno
                    </span>
                    <div className={styles.rechazoTexto}>
                      {mision.justificacionRechazo || 'Sin justificación registrada.'}
                    </div>
                  </div>
                </div>
              )}

              <MisionContextoSection
                incidente={mision.incidente}
                prevencion={mision.prevencion}
                descripcionMision={mision.descripcion}
                tipoMision={mision.tipoMision}
                tieneContextoAlternativo={Boolean(mision.recuperacion || mision.eventoPrevencion)}
              />

              {mision.eventoAtp && (
                <section
                  className={styles.cardBloque}
                  aria-label="Evento ATP asociado"
                  data-testid="drawer-evento-atp-section"
                >
                  <div className={styles.cardHeader}>
                    <Zap size={18} color="var(--color-primary-teal, #1B6F7D)" aria-hidden="true" />
                    <Heading as="h3" variant="h4" color="teal" noMargin>
                      Evento ATP Asociado ({mision.eventoAtp.codigo})
                    </Heading>
                  </div>
                  <div className={styles.recGrid}>
                    <div className={styles.recItem}>
                      <span className={styles.recLabel}>Nombre</span>
                      <span className={styles.recValor}>{mision.eventoAtp.nombre}</span>
                    </div>
                    <div className={styles.recItem}>
                      <span className={styles.recLabel}>Nivel de Alerta</span>
                      <span className={styles.recValor}>
                        <Chip
                          variant={obtenerVarianteAlertaAtp(mision.eventoAtp.nivelAlerta)}
                          size="sm"
                        >
                          Alerta {formatearEstado(mision.eventoAtp.nivelAlerta)}
                        </Chip>
                      </span>
                    </div>
                    <div className={styles.recItem}>
                      <span className={styles.recLabel}>Estado</span>
                      <span className={styles.recValor}>
                        {formatearEstado(mision.eventoAtp.estado)}
                      </span>
                    </div>
                  </div>
                </section>
              )}

              {mision.eventoPrevencion && (
                <section
                  className={styles.cardBloque}
                  aria-label="Evento de prevención asociado"
                  data-testid="drawer-evento-prevencion-section"
                >
                  <div className={styles.cardHeader}>
                    <ShieldCheck size={18} color="var(--color-primary-teal, #1B6F7D)" aria-hidden="true" />
                    <Heading as="h3" variant="h4" color="teal" noMargin>
                      Evento de Prevención ({mision.eventoPrevencion.codigo})
                    </Heading>
                  </div>
                  <div className={styles.recGrid}>
                    <div className={styles.recItem}>
                      <span className={styles.recLabel}>Nombre</span>
                      <span className={styles.recValor}>{mision.eventoPrevencion.nombre}</span>
                    </div>
                    {mision.eventoPrevencion.sector && (
                      <div className={styles.recItem}>
                        <span className={styles.recLabel}>Sector</span>
                        <span className={styles.recValor}>{mision.eventoPrevencion.sector}</span>
                      </div>
                    )}
                    {mision.eventoPrevencion.direccion && (
                      <div className={styles.recItem}>
                        <span className={styles.recLabel}>Dirección</span>
                        <span className={styles.recValor}>{mision.eventoPrevencion.direccion}</span>
                      </div>
                    )}
                    <div className={styles.recItem}>
                      <span className={styles.recLabel}>Cuadrante</span>
                      <span className={styles.recValor}>
                        {mision.eventoPrevencion.cuadranteNombre || 'Sin cuadrante'}
                      </span>
                    </div>
                    <div className={styles.recItem}>
                      <span className={styles.recLabel}>Estado</span>
                      <span className={styles.recValor}>
                        {formatearEstado(mision.eventoPrevencion.estado)}
                      </span>
                    </div>
                    <div className={styles.recItem}>
                      <span className={styles.recLabel}>Coordenadas</span>
                      <span className={styles.recValor}>
                        {mision.eventoPrevencion.latitud.toFixed(4)},{' '}
                        {mision.eventoPrevencion.longitud.toFixed(4)}
                      </span>
                    </div>
                  </div>
                  {mision.eventoPrevencion.descripcion && (
                    <div className={styles.reportePatrullaBox}>
                      <strong>Descripción:</strong> {mision.eventoPrevencion.descripcion}
                    </div>
                  )}
                </section>
              )}

              {mision.recuperacion && (
                <section
                  className={styles.cardBloque}
                  aria-label="Operativo de recuperación asociado"
                  data-testid="drawer-recuperacion-section"
                >
                  <div className={styles.cardHeader}>
                    <Layers size={18} color="var(--color-primary-teal, #1B6F7D)" aria-hidden="true" />
                    <Heading as="h3" variant="h4" color="teal" noMargin>
                      Operativo de Recuperación ({mision.recuperacion.codigo})
                    </Heading>
                  </div>
                  <div className={styles.recGrid}>
                    {mision.recuperacion.nombre && (
                      <div className={styles.recItem}>
                        <span className={styles.recLabel}>Nombre</span>
                        <span className={styles.recValor}>{mision.recuperacion.nombre}</span>
                      </div>
                    )}
                    <div className={styles.recItem}>
                      <span className={styles.recLabel}>Código</span>
                      <span className={styles.recValor}>{mision.recuperacion.codigo}</span>
                    </div>
                    <div className={styles.recItem}>
                      <span className={styles.recLabel}>Sector</span>
                      <span className={styles.recValor}>{mision.recuperacion.sector}</span>
                    </div>
                    <div className={styles.recItem}>
                      <span className={styles.recLabel}>Estado</span>
                      <span className={styles.recValor}>
                        {formatearEstado(mision.recuperacion.estado)}
                      </span>
                    </div>
                  </div>

                  {mision.recuperacion.recursos && mision.recuperacion.recursos.length > 0 && (
                    <div data-testid="drawer-recuperacion-recursos">
                      <div className={styles.recSubtitulo}>Recursos asignados al operativo</div>
                      <table className={styles.recTable}>
                        <thead>
                          <tr>
                            <th className={styles.recTh}>Recurso</th>
                            <th className={styles.recTh}>Tipo</th>
                            <th className={styles.recTh}>Cantidad</th>
                          </tr>
                        </thead>
                        <tbody>
                          {mision.recuperacion.recursos.map((rec) => (
                            <tr key={rec.recursoId}>
                              <td className={styles.recTd}>{rec.nombre}</td>
                              <td className={styles.recTd}>
                                {formatearTipoRecurso(rec.esIndividual)}
                              </td>
                              <td className={styles.recTd}>{rec.cantidadAsignada}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {mision.recuperacion.reportePatrulla && (
                    <div className={styles.reportePatrullaBox} data-testid="drawer-recuperacion-reporte">
                      <div>
                        <strong>Reporte de Cierre de Recuperación:</strong>{' '}
                        {mision.recuperacion.reportePatrulla.resumen}
                      </div>
                      <div className={styles.reporteMeta}>
                        {mision.recuperacion.reportePatrulla.reportadoPor?.nombre && (
                          <span>
                            Reportado por:{' '}
                            <strong>{mision.recuperacion.reportePatrulla.reportadoPor.nombre}</strong>
                          </span>
                        )}
                        {mision.recuperacion.reportePatrulla.reportadoEn && (
                          <span>
                            Fecha:{' '}
                            {formatearFechaDrawer(mision.recuperacion.reportePatrulla.reportadoEn)}
                          </span>
                        )}
                      </div>
                      {mision.recuperacion.reportePatrulla.consumos &&
                        mision.recuperacion.reportePatrulla.consumos.length > 0 && (
                          <div className={styles.consumosList}>
                            <span className={styles.recLabel}>Insumos consumidos:</span>
                            <ul className={styles.consumosUl}>
                              {mision.recuperacion.reportePatrulla.consumos.map((c) => {
                                const recMatch = mision.recuperacion?.recursos?.find(
                                  (r) => r.recursoId === c.recursoId
                                );
                                return (
                                  <li key={c.recursoId}>
                                    {recMatch ? recMatch.nombre : c.recursoId}:{' '}
                                    <strong>{c.cantidadConsumida}</strong>
                                  </li>
                                );
                              })}
                            </ul>
                          </div>
                        )}
                    </div>
                  )}
                </section>
              )}

              <MisionEquipoSection
                cuadrilla={mision.cuadrilla}
                patrulla={mision.patrulla}
              />

              <MisionBitacoraSection bitacora={mision.bitacoraTiempos || []} />

              <MisionReportesSection
                reportes={mision.reportesTerreno || []}
                bitacora={mision.bitacoraTiempos || []}
                patrulla={mision.patrulla}
                cuadrilla={mision.cuadrilla}
                incidente={mision.incidente}
              />

              {adjuntosDirectos.length > 0 && (
                <section className={styles.cardBloque} aria-label="Evidencias directas de la misión">
                  <div className={styles.cardHeader}>
                    <Paperclip size={18} color="var(--color-primary-teal, #1B6F7D)" />
                    <Heading as="h3" variant="h4" color="teal" noMargin>
                      Evidencias de la Misión ({adjuntosDirectos.length})
                    </Heading>
                  </div>
                  <MisionEvidenciasGallery adjuntos={adjuntosDirectos} />
                </section>
              )}
            </>
          )}
        </div>

        <footer className={styles.footer}>
          <Button type="button" variant="secondary" size="md" onClick={onCerrar}>
            Cerrar detalle
          </Button>
        </footer>
      </aside>
    </div>
  );
};

export default SupervisorMisionDetalleDrawer;
