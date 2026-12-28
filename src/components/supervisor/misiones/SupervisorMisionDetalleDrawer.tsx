'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  Clock,
  Compass,
  FileQuestion,
  Layers,
  Paperclip,
  ShieldAlert,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import {
  DetailDrawer,
  DetailAlertBanner,
  DetailKeyValueGrid,
  DetailSectionCard,
} from '@/components/common/drawer';
import Chip from '@/components/ui/Chip';
import Heading from '@/components/ui/Heading';
import tableStyles from '@/components/common/StandardTable.module.css';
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
    <DetailDrawer
      isOpen={Boolean(misionId)}
      onClose={onCerrar}
      size="lg"
      entityLabel="Misión Táctica"
      entityIcon={<Compass size={12} aria-hidden="true" />}
      title={mision ? tituloCabecera : 'Inspección de Misión Táctica'}
      titleId="supervisor-mision-drawer-titulo"
      backdropTestId="supervisor-mision-drawer"
      closeButtonLabel="Cerrar detalle"
      loading={cargando}
      loadingContent={<MisionSkeletonLoader />}
      headerBadges={
        mision ? (
          <>
            <Chip variant="inverse" size="sm">
              {mision.codigo}
            </Chip>
            <Chip variant="neutral" size="sm">
              {formatearTipoMision(mision.tipoMision)}
            </Chip>
            <Chip variant={obtenerVarianteChipEstadoMision(mision.estado)} size="sm">
              {formatearEstado(mision.estado)}
            </Chip>
            <Chip variant={obtenerVarianteChipPrioridad(mision.prioridad)} size="sm">
              {formatearPrioridad(mision.prioridad)}
            </Chip>
            <Chip variant="solid-teal" size="sm">
              Solo lectura
            </Chip>
          </>
        ) : undefined
      }
      headerMeta={
        mision ? (
          <>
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
          </>
        ) : undefined
      }
    >
      {error && (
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

      {!error && mision && (
        <>
          {(mision.estado === 'RECHAZADA' || Boolean(mision.justificacionRechazo)) && (
            <div data-testid="drawer-justificacion-rechazo">
              <DetailAlertBanner
                variant="danger"
                icon={<AlertTriangle size={18} aria-hidden="true" />}
                title="Justificación de Rechazo en Terreno"
              >
                {mision.justificacionRechazo || 'Sin justificación registrada.'}
              </DetailAlertBanner>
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
            <div data-testid="drawer-evento-atp-section">
              <DetailSectionCard
                title={`Evento ATP Asociado (${mision.eventoAtp.codigo})`}
                icon={<Zap size={16} aria-hidden="true" />}
                accent="teal"
              >
                <DetailKeyValueGrid
                  items={[
                    { label: 'Nombre', value: mision.eventoAtp.nombre },
                    {
                      label: 'Nivel de Alerta',
                      value: (
                        <Chip
                          variant={obtenerVarianteAlertaAtp(mision.eventoAtp.nivelAlerta)}
                          size="sm"
                        >
                          Alerta {formatearEstado(mision.eventoAtp.nivelAlerta)}
                        </Chip>
                      ),
                    },
                    {
                      label: 'Estado',
                      value: formatearEstado(mision.eventoAtp.estado),
                    },
                  ]}
                />
              </DetailSectionCard>
            </div>
          )}

          {mision.eventoPrevencion && (
            <div data-testid="drawer-evento-prevencion-section">
              <DetailSectionCard
                title={`Evento de Prevención (${mision.eventoPrevencion.codigo})`}
                icon={<ShieldCheck size={16} aria-hidden="true" />}
                accent="teal"
              >
                <DetailKeyValueGrid
                  items={[
                    { label: 'Nombre', value: mision.eventoPrevencion.nombre },
                    ...(mision.eventoPrevencion.sector
                      ? [{ label: 'Sector', value: mision.eventoPrevencion.sector }]
                      : []),
                    ...(mision.eventoPrevencion.direccion
                      ? [{ label: 'Dirección', value: mision.eventoPrevencion.direccion }]
                      : []),
                    {
                      label: 'Cuadrante',
                      value: mision.eventoPrevencion.cuadranteNombre || 'Sin cuadrante',
                    },
                    {
                      label: 'Estado',
                      value: formatearEstado(mision.eventoPrevencion.estado),
                    },
                    {
                      label: 'Coordenadas',
                      value: `${mision.eventoPrevencion.latitud.toFixed(4)}, ${mision.eventoPrevencion.longitud.toFixed(4)}`,
                    },
                  ]}
                />
                {mision.eventoPrevencion.descripcion && (
                  <div className={styles.reportePatrullaBox}>
                    <strong>Descripción:</strong> {mision.eventoPrevencion.descripcion}
                  </div>
                )}
              </DetailSectionCard>
            </div>
          )}

          {mision.recuperacion && (
            <div data-testid="drawer-recuperacion-section">
              <DetailSectionCard
                title={`Operativo de Recuperación (${mision.recuperacion.codigo})`}
                icon={<Layers size={16} aria-hidden="true" />}
                accent="teal"
              >
                <DetailKeyValueGrid
                  items={[
                    ...(mision.recuperacion.nombre
                      ? [{ label: 'Nombre', value: mision.recuperacion.nombre }]
                      : []),
                    { label: 'Código', value: mision.recuperacion.codigo },
                    { label: 'Sector', value: mision.recuperacion.sector },
                    {
                      label: 'Estado',
                      value: formatearEstado(mision.recuperacion.estado),
                    },
                  ]}
                />

                {mision.recuperacion.recursos && mision.recuperacion.recursos.length > 0 && (
                  <div data-testid="drawer-recuperacion-recursos">
                    <div className={styles.recSubtitulo}>Recursos asignados al operativo</div>
                    <div className={tableStyles.tableWrapper}>
                      <table className={`${tableStyles.table} ${tableStyles.tableCompact}`}>
                        <thead>
                          <tr>
                            <th>Recurso</th>
                            <th>Tipo</th>
                            <th className={tableStyles.thRight}>Cantidad</th>
                          </tr>
                        </thead>
                        <tbody>
                          {mision.recuperacion.recursos.map((rec) => (
                            <tr key={rec.recursoId}>
                              <td className={tableStyles.cellPrimaryDark}>{rec.nombre}</td>
                              <td>{formatearTipoRecurso(rec.esIndividual)}</td>
                              <td className={tableStyles.thRight}>{rec.cantidadAsignada}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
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
              </DetailSectionCard>
            </div>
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
            <DetailSectionCard
              title={`Evidencias de la Misión (${adjuntosDirectos.length})`}
              icon={<Paperclip size={16} aria-hidden="true" />}
              accent="teal"
            >
              <MisionEvidenciasGallery adjuntos={adjuntosDirectos} />
            </DetailSectionCard>
          )}
        </>
      )}
    </DetailDrawer>
  );
};

export default SupervisorMisionDetalleDrawer;
