'use client';

import React, { useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  Info,
  MapPin,
  Package,
  Clock,
  Pencil,
  CheckCircle2,
  Wrench,
} from 'lucide-react';
import {
  DetailDrawer,
  DetailAlertBanner,
  DetailKeyValueGrid,
  DetailSectionCard,
} from '@/components/common/drawer';
import Button from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { useOptionalToast } from '@/components/ui/Toast';
import { obtenerVarianteChipPrioridad } from '@/lib/utils/chipVariants';
import { formatearEstado } from '@/lib/utils/estadoUtils';
import { AuthContext } from '@/context/AuthContext';
import { SimulatedSessionContext } from '@/context/SimulatedSessionContext';
import { usePuedeEditarRecuperacion } from '@/hooks/usePuedeEditarRecuperacion';
import { usePuedeCerrarRecuperacion } from '@/hooks/usePuedeCerrarRecuperacion';
import { useRecuperacionSocket } from '@/hooks/useRecuperacionSocket';
import {
  obtenerDetalleOperativoRecuperacion,
  RecuperacionServiceError,
} from '@/services/recuperacionService';
import type {
  CerrarOperativoRecuperacionData,
  EditarOperativoRecuperacionData,
  OperativoRecuperacionDetalle,
} from '@/types/recuperacion';
import { EventoAtpVinculoSection } from '@/components/eventos-atp/EventoAtpVinculoSection';
import { ModalEditarOperativoRecuperacion } from './ModalEditarOperativoRecuperacion';
import { ModalCerrarOperativoRecuperacion } from './ModalCerrarOperativoRecuperacion';
import {
  ETIQUETA_ESTADO_RECUPERACION,
  ETIQUETA_PRIORIDAD_RECUPERACION,
  VARIANTE_ESTADO_RECUPERACION,
  formatearFechaChilena,
} from './recuperacionLabels';
import styles from './OperativoRecuperacionDrawer.module.css';
import tableStyles from '@/components/common/StandardTable.module.css';

export interface OperativoRecuperacionDrawerProps {
  operativoId: string | null;
  onCerrar: () => void;
  onOperativoActualizado?: () => void;
}

export const OperativoRecuperacionDrawer: React.FC<OperativoRecuperacionDrawerProps> = ({
  operativoId,
  onCerrar,
  onOperativoActualizado,
}) => {
  const toast = useOptionalToast();
  const auth = useContext(AuthContext);
  const simulated = useContext(SimulatedSessionContext);
  const activeUserId = auth?.estaAutenticado
    ? auth.usuario?.id
    : simulated?.usuarioActivo?.id;
  const puedeEditar = usePuedeEditarRecuperacion();
  const puedeCerrar = usePuedeCerrarRecuperacion();
  const [modalEditarAbierto, setModalEditarAbierto] = useState(false);
  const [modalCerrarAbierto, setModalCerrarAbierto] = useState(false);
  const [reloadNonce, setReloadNonce] = useState(0);
  const [estadoCarga, setEstadoCarga] = useState<{
    id: string | null;
    detalle: OperativoRecuperacionDetalle | null;
    error: string | null;
  }>({ id: null, detalle: null, error: null });

  const onCerrarRef = useRef(onCerrar);
  const toastRef = useRef(toast);

  useEffect(() => {
    onCerrarRef.current = onCerrar;
  }, [onCerrar]);

  useEffect(() => {
    toastRef.current = toast;
  }, [toast]);

  const handleCerrarDrawer = useCallback(() => {
    setModalEditarAbierto(false);
    setModalCerrarAbierto(false);
    onCerrarRef.current();
  }, []);

  const cargando = Boolean(operativoId) && estadoCarga.id !== operativoId;
  const detalle =
    operativoId && estadoCarga.id === operativoId ? estadoCarga.detalle : null;
  const error =
    operativoId && estadoCarga.id === operativoId ? estadoCarga.error : null;

  const esEstadoBloqueado =
    detalle?.estado === 'COMPLETADA' || detalle?.estado === 'CANCELADA';
  const puedeDeclararConcluido =
    puedeCerrar && detalle?.estado === 'EN_EJECUCION';
  const mostrarBalanceCierre =
    detalle?.estado === 'COMPLETADA' ||
    (detalle?.recursos ?? []).some(
      (r) =>
        r.cantidadConsumida !== null && r.cantidadConsumida !== undefined
    );

  useEffect(() => {
    queueMicrotask(() => {
      setModalEditarAbierto(false);
      setModalCerrarAbierto(false);
    });
  }, [operativoId]);

  useEffect(() => {
    if (modalCerrarAbierto && detalle && detalle.estado !== 'EN_EJECUCION') {
      queueMicrotask(() => setModalCerrarAbierto(false));
    }
  }, [modalCerrarAbierto, detalle]);

  useEffect(() => {
    if (!operativoId) return;

    let activo = true;

    obtenerDetalleOperativoRecuperacion(operativoId)
      .then((data) => {
        if (!activo) return;
        setEstadoCarga({ id: operativoId, detalle: data, error: null });
      })
      .catch((err: unknown) => {
        if (!activo) return;
        if (err instanceof RecuperacionServiceError && err.statusCode === 404) {
          toastRef.current?.showError(
            err.message || 'El operativo de recuperación solicitado no fue encontrado.'
          );
          setModalEditarAbierto(false);
          setModalCerrarAbierto(false);
          onCerrarRef.current();
          return;
        }
        setEstadoCarga({
          id: operativoId,
          detalle: null,
          error:
            err instanceof Error
              ? err.message
              : 'No fue posible cargar el detalle del operativo de recuperación.',
        });
      });

    return () => {
      activo = false;
    };
  }, [operativoId, reloadNonce]);

  useRecuperacionSocket({
    enabled: Boolean(operativoId),
    onRecuperacionActualizada: useCallback(
      (actualizado: EditarOperativoRecuperacionData) => {
        if (actualizado.id === operativoId) {
          setReloadNonce((prev) => prev + 1);
        }
      },
      [operativoId]
    ),
    onEventoAtpVinculado: useCallback(() => {
      setReloadNonce((prev) => prev + 1);
    }, []),
  });

  const handleEdicionExitosa = (actualizado: EditarOperativoRecuperacionData) => {
    setEstadoCarga((prev) => {
      if (!prev.detalle || prev.id !== actualizado.id) return prev;
      return {
        ...prev,
        detalle: {
          ...prev.detalle,
          descripcion: actualizado.descripcion,
          fechaEstimadaFin: actualizado.fechaEstimadaFin,
          actualizadoPorId: actualizado.actualizadoPorId,
          actualizadoEn: actualizado.actualizadoEn,
          patrulla: actualizado.patrulla,
          mision: actualizado.mision,
          recursos: actualizado.recursos,
        },
      };
    });
    setReloadNonce((prev) => prev + 1);
    onOperativoActualizado?.();
  };

  const handleCierreExitoso = (resultado: CerrarOperativoRecuperacionData) => {
    const evento = resultado.evento;
    setEstadoCarga((prev) => {
      if (!prev.detalle || prev.id !== evento.id) return prev;
      return {
        ...prev,
        detalle: {
          ...prev.detalle,
          estado: evento.estado,
          fechaCierre: evento.fechaCierre,
          observacionesCierre: evento.observacionesCierre,
          cerradoPorId: evento.cerradoPorId,
          actualizadoEn: evento.actualizadoEn,
          patrulla: evento.patrulla,
          mision: evento.mision,
          recursos: evento.recursos,
        },
      };
    });
    setReloadNonce((prev) => prev + 1);
    onOperativoActualizado?.();
  };

  if (!operativoId) return null;

  const footerNote =
    !cargando && !error && detalle && (puedeEditar || puedeDeclararConcluido) ? (
      <span>
        {esEstadoBloqueado
          ? 'Edición bloqueada: el operativo está finalizado o cancelado.'
          : puedeDeclararConcluido
          ? 'Operativo en ejecución: puedes concluirlo o ajustar planificación.'
          : 'Planificación activa editable'}
      </span>
    ) : undefined;

  const footerActions =
    !cargando && !error && detalle && (puedeEditar || puedeDeclararConcluido) ? (
      <>
        {puedeEditar && (
          <Button
            type="button"
            variant={puedeDeclararConcluido ? 'outline' : 'primary'}
            size="sm"
            disabled={esEstadoBloqueado}
            title={
              esEstadoBloqueado
                ? 'No se permite editar operativos en estado Completada o Cancelada.'
                : 'Editar planificación del operativo'
            }
            onClick={() => setModalEditarAbierto(true)}
            icon={<Pencil size={14} />}
          >
            Editar Planificación
          </Button>
        )}

        {puedeDeclararConcluido && (
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => setModalCerrarAbierto(true)}
            icon={<CheckCircle2 size={14} />}
          >
            {detalle.reportePatrulla
              ? 'Confirmar Cierre'
              : 'Declarar Concluido'}
          </Button>
        )}
      </>
    ) : undefined;

  return (
    <>
      <DetailDrawer
        isOpen={Boolean(operativoId)}
        onClose={handleCerrarDrawer}
        size="lg"
        entityLabel="Operativo de Recuperación"
        entityIcon={<Wrench size={12} aria-hidden="true" />}
        title={detalle?.codigo || 'Operativo de Recuperación'}
        subtitle={detalle?.nombre || 'Cargando detalle...'}
        ariaLabel="Detalle de operativo de recuperación"
        closeButtonLabel="Cerrar panel de detalle"
        disableEscapeClose={modalEditarAbierto || modalCerrarAbierto}
        loading={cargando}
        loadingText="Cargando información del operativo..."
        error={error}
        headerBadges={
          detalle ? (
            <>
              <Chip
                variant={VARIANTE_ESTADO_RECUPERACION[detalle.estado] || 'neutral'}
                size="sm"
              >
                {ETIQUETA_ESTADO_RECUPERACION[detalle.estado] || detalle.estado}
              </Chip>
              <Chip
                variant={obtenerVarianteChipPrioridad(detalle.prioridad)}
                size="sm"
              >
                {ETIQUETA_PRIORIDAD_RECUPERACION[detalle.prioridad] || detalle.prioridad}
              </Chip>
            </>
          ) : undefined
        }
        footerNote={footerNote}
        footerActions={footerActions}
      >
        {detalle && (
          <>
            {/* Bloque 1: Detalles generales */}
            <DetailSectionCard
              title="Detalles generales"
              icon={<Info size={16} aria-hidden="true" />}
              accent="teal"
            >
              {detalle.descripcion && (
                <div className={styles.descripcionBox}>{detalle.descripcion}</div>
              )}

              <DetailKeyValueGrid
                items={[
                  { label: 'Sector', value: detalle.sector },
                  {
                    label: 'Registrado por',
                    value: detalle.creadoPor ? detalle.creadoPor.nombre : '—',
                  },
                  {
                    label: 'Fecha de registro',
                    value: formatearFechaChilena(detalle.creadoEn),
                  },
                  {
                    label: 'Fecha estimada de término',
                    value: formatearFechaChilena(detalle.fechaEstimadaFin),
                  },
                  {
                    label: 'Fecha de cierre',
                    value: formatearFechaChilena(detalle.fechaCierre),
                  },
                  {
                    label: 'Última actualización',
                    value: formatearFechaChilena(detalle.actualizadoEn),
                  },
                  ...(detalle.actualizadoPorId
                    ? [
                        {
                          label: 'Actualizado por (ID)',
                          value: detalle.actualizadoPorId,
                        },
                      ]
                    : []),
                ]}
              />

              {detalle.estado === 'EN_EJECUCION' && detalle.reportePatrulla && (
                <DetailAlertBanner
                  variant="info"
                  title="Reporte de cierre recibido desde terreno"
                  meta={formatearFechaChilena(detalle.reportePatrulla.reportadoEn)}
                >
                  {detalle.reportePatrulla.resumen}
                </DetailAlertBanner>
              )}

              {(detalle.estado === 'COMPLETADA' || detalle.observacionesCierre) && (
                <DetailAlertBanner
                  variant="success"
                  icon={<CheckCircle2 size={15} aria-hidden="true" />}
                  title="Conclusión formal del operativo"
                  meta={`Cierre: ${formatearFechaChilena(detalle.fechaCierre)}`}
                >
                  {detalle.observacionesCierre || 'Operativo concluido formalmente.'}
                </DetailAlertBanner>
              )}
            </DetailSectionCard>

            {detalle.id && (
              <EventoAtpVinculoSection
                tipoEntidad="RECUPERACION"
                entidadId={detalle.id}
                eventoAtpId={detalle.eventoAtpId ?? null}
                onCambio={() => {
                  setReloadNonce((prev) => prev + 1);
                  onOperativoActualizado?.();
                }}
              />
            )}

            {/* Bloque 2: Cuadrante y Misión asignada */}
            <DetailSectionCard
              title="Cuadrante y Misión asignada"
              icon={<MapPin size={16} aria-hidden="true" />}
              accent="teal"
            >
              <DetailKeyValueGrid
                items={[
                  {
                    label: 'Cuadrante',
                    value: detalle.cuadrante?.nombre || 'Sin cuadrante asignado',
                  },
                  {
                    label: 'Misión asociada',
                    value: detalle.mision
                      ? `${detalle.mision.codigo} (${formatearEstado(detalle.mision.estado)})`
                      : 'Sin misión asociada',
                  },
                  {
                    label: 'Patrulla asignada',
                    value: detalle.patrulla
                      ? `${detalle.patrulla.nombre} (${formatearEstado(detalle.patrulla.estado)})`
                      : 'Sin patrulla asignada',
                  },
                ]}
              />
            </DetailSectionCard>

            {/* Bloque 3: Listado tabular de recursos/insumos */}
            <DetailSectionCard
              title={`Recursos e insumos asignados (${(detalle.recursos ?? []).length})`}
              icon={<Package size={16} aria-hidden="true" />}
              accent="teal"
            >
              {(detalle.recursos ?? []).length === 0 ? (
                <p className={styles.infoLabel}>No hay insumos registrados en este operativo.</p>
              ) : (
                <div className={tableStyles.tableWrapper}>
                  <table className={`${tableStyles.table} ${tableStyles.tableCompact}`}>
                    <thead>
                      <tr>
                        <th>Recurso</th>
                        <th className={tableStyles.thCenter}>
                          {mostrarBalanceCierre ? 'Asignado' : 'Cantidad asignada'}
                        </th>
                        {mostrarBalanceCierre && (
                          <>
                            <th className={tableStyles.thCenter}>Consumido</th>
                            <th className={tableStyles.thCenter}>Devuelto a bodega</th>
                            <th>Reintegro</th>
                          </>
                        )}
                      </tr>
                    </thead>
                    <tbody>
                      {(detalle.recursos ?? []).map((rec) => (
                        <tr key={rec.recursoId}>
                          <td>
                            <span className={tableStyles.cellPrimary}>{rec.nombre}</span>
                          </td>
                          <td className={tableStyles.thCenter}>{rec.cantidadAsignada}</td>
                          {mostrarBalanceCierre && (
                            <>
                              <td className={tableStyles.thCenter}>
                                {rec.cantidadConsumida !== null &&
                                rec.cantidadConsumida !== undefined
                                  ? rec.cantidadConsumida
                                  : '—'}
                              </td>
                              <td className={tableStyles.thCenter}>
                                {rec.cantidadDevuelta !== null &&
                                rec.cantidadDevuelta !== undefined
                                  ? rec.cantidadDevuelta
                                  : '—'}
                              </td>
                              <td>
                                {rec.devueltoEn
                                  ? formatearFechaChilena(rec.devueltoEn)
                                  : '—'}
                              </td>
                            </>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </DetailSectionCard>

            {/* Bloque 4: Línea de tiempo cronológica */}
            <DetailSectionCard
              title={`Historial del operativo (${(detalle.historial ?? []).length})`}
              icon={<Clock size={16} aria-hidden="true" />}
              accent="teal"
            >
              {(detalle.historial ?? []).length === 0 ? (
                <p className={styles.infoLabel}>Sin hitos registrados.</p>
              ) : (
                <div className={styles.timeline}>
                  {(detalle.historial ?? []).map((hito) => (
                    <div key={hito.id} className={styles.timelineItem}>
                      <div className={styles.timelineHeader}>
                        <span className={styles.timelineTitle}>{hito.titulo}</span>
                        <span className={styles.timelineDate}>
                          {formatearFechaChilena(hito.creadoEn)}
                        </span>
                      </div>
                      {hito.descripcion && (
                        <span className={styles.timelineDesc}>{hito.descripcion}</span>
                      )}
                      <span className={styles.timelineAutor}>
                        Por: {hito.registradoPor?.nombre || 'Sistema'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </DetailSectionCard>
          </>
        )}
      </DetailDrawer>

      {detalle && (
        <>
          <ModalEditarOperativoRecuperacion
            key={operativoId}
            isOpen={modalEditarAbierto}
            operativo={detalle}
            userId={activeUserId}
            onClose={() => setModalEditarAbierto(false)}
            onSuccess={handleEdicionExitosa}
          />
          <ModalCerrarOperativoRecuperacion
            key={`cerrar-${operativoId}`}
            isOpen={modalCerrarAbierto}
            operativo={detalle}
            userId={activeUserId}
            onClose={() => setModalCerrarAbierto(false)}
            onSuccess={handleCierreExitoso}
            onConflictoEstado={() => {
              setReloadNonce((prev) => prev + 1);
              onOperativoActualizado?.();
            }}
            onNotFound={() => {
              onOperativoActualizado?.();
              handleCerrarDrawer();
            }}
          />
        </>
      )}
    </>
  );
};
