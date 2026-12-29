'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Modal from '@/components/common/Modal';
import Button from '@/components/ui/Button';
import Chip from '@/components/ui/Chip';
import Input from '@/components/ui/Input';
import InlineNotice from '@/components/ui/InlineNotice';
import { useOptionalToast } from '@/components/ui/Toast';
import { CheckCircle2, XCircle } from 'lucide-react';
import { formatearEstado } from '@/lib/utils/estadoUtils';
import { formatearFechaHoraChile } from '@/lib/utils/timeUtils';
import { obtenerVarianteChipEstadoMision } from '@/lib/utils/chipVariants';
import {
  resolverIncidente,
  type MisionAbiertaResolucion,
  type ResolucionIncidenteData,
} from '@/services/incidentesService';
import { listarSolicitudesApoyo } from '@/services/solicitudesApoyoService';
import type { AsignacionTemporalDTO } from '@/types/solicitudApoyo';
import styles from './ModalResolverIncidente.module.css';

export interface MisionResolubleResumen {
  id: string;
  codigo: string;
  estado: string;
  tipoMision: string;
}

export interface IncidenteResoluble {
  id: string;
  codigo: string;
  direccion?: string | null;
  misiones?: MisionResolubleResumen[];
}

export interface ModalResolverIncidenteProps {
  isOpen: boolean;
  onClose: () => void;
  incidente: IncidenteResoluble | null;
  onSuccess: (data: ResolucionIncidenteData) => void;
  onConflicto?: (misionesAbiertas: MisionAbiertaResolucion[], mensaje: string) => void;
}

const ESTADOS_MISION_CERRADA = new Set(['COMPLETADA', 'CANCELADA', 'RECHAZADA']);

/**
 * HU-86 - Modal compartido de confirmación para declarar un incidente como RESUELTO.
 *
 * Se utiliza tanto desde la acción rápida de la tarjeta Kanban como desde el
 * drawer de detalle. El backend es la autoridad final: si existen misiones
 * abiertas, responde 409 y el modal muestra el detalle devuelto.
 */
export const ModalResolverIncidente: React.FC<ModalResolverIncidenteProps> = ({
  isOpen,
  onClose,
  incidente,
  onSuccess,
  onConflicto,
}) => {
  const toast = useOptionalToast();
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [misionesAbiertas, setMisionesAbiertas] = useState<MisionAbiertaResolucion[]>([]);
  const [asignacionesActivas, setAsignacionesActivas] = useState<AsignacionTemporalDTO[]>([]);
  const [devoluciones, setDevoluciones] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!isOpen || !incidente?.id) {
      queueMicrotask(() => {
        setAsignacionesActivas([]);
        setDevoluciones({});
      });
      return;
    }
    let activo = true;
    listarSolicitudesApoyo({ incidenteId: incidente.id, estado: 'APROBADA', limit: 50 })
      .then((res) => {
        if (!activo) return;
        const todas = res.data.flatMap((s) =>
          s.asignaciones.filter((a) => ['ACTIVA', 'EN_CUADRILLA'].includes(a.estado))
        );
        setAsignacionesActivas(todas);
        const ini: Record<string, string> = {};
        for (const a of todas) {
          if (a.esConsumible) {
            ini[a.id] = String(Math.max(0, a.cantidadAsignada - a.cantidadConsumida));
          }
        }
        setDevoluciones(ini);
      })
      .catch(() => {
        if (activo) setAsignacionesActivas([]);
      });
    return () => {
      activo = false;
    };
  }, [isOpen, incidente?.id]);

  const handleClose = () => {
    if (enviando) return;
    setError(null);
    setMisionesAbiertas([]);
    onClose();
  };

  const misionesCerradas = useMemo(
    () =>
      (incidente?.misiones ?? []).filter((mision) =>
        ESTADOS_MISION_CERRADA.has(String(mision.estado).toUpperCase())
      ),
    [incidente]
  );

  const misionesActivas = useMemo(
    () =>
      (incidente?.misiones ?? []).filter(
        (mision) => !ESTADOS_MISION_CERRADA.has(String(mision.estado).toUpperCase())
      ),
    [incidente]
  );

  const misionesAbiertasMostradas =
    misionesAbiertas.length > 0 ? misionesAbiertas : misionesActivas;

  const handleConfirmar = async () => {
    if (!incidente || enviando) return;

    const devolucionesPayload = [];
    for (const asig of asignacionesActivas) {
      if (asig.esConsumible) {
        const saldo = Math.max(0, asig.cantidadAsignada - asig.cantidadConsumida);
        const val = Number(devoluciones[asig.id] ?? saldo);
        if (!Number.isInteger(val) || val < 0 || val > saldo) {
          setError(
            `Para '${asig.recursoNombre}', ingrese una cantidad no utilizada entre 0 y ${saldo}.`
          );
          return;
        }
        devolucionesPayload.push({
          asignacionTemporalId: asig.id,
          cantidadNoUtilizada: val,
        });
      }
    }

    setEnviando(true);
    setError(null);
    setMisionesAbiertas([]);

    const resultado =
      devolucionesPayload.length > 0
        ? await resolverIncidente(incidente.id, undefined, devolucionesPayload)
        : await resolverIncidente(incidente.id);
    setEnviando(false);

    if (resultado.exito && resultado.datos) {
      toast?.showSuccess(
        `El incidente ${resultado.datos.codigo} fue declarado Resuelto y archivado en las estadísticas comunales.`,
        'Incidente Resuelto',
        {
          icon: 'incidente',
          codeBadge: resultado.datos.codigo,
          dedupKey: `resolucion-incidente:${resultado.datos.id}`,
          details: [
            {
              label: 'Fecha de cierre',
              value: formatearFechaHoraChile(resultado.datos.fechaCierre),
            },
          ],
        }
      );
      setError(null);
      setMisionesAbiertas([]);
      onSuccess(resultado.datos);
      onClose();
      return;
    }

    const mensaje =
      resultado.mensaje || 'No fue posible declarar el incidente como Resuelto.';
    setError(mensaje);

    const abiertas = resultado.misionesAbiertas ?? [];
    if (abiertas.length > 0) {
      setMisionesAbiertas(abiertas);
      toast?.showWarning(mensaje, 'Resolución rechazada', {
        icon: 'incidente',
        codeBadge: incidente.codigo,
        dedupKey: `resolucion-conflicto:${incidente.id}:${abiertas
          .map((mision) => mision.codigo)
          .join('-')}`,
        details: abiertas.map((mision) => ({
          label: mision.codigo,
          value: formatearEstado(mision.estado),
        })),
      });
    }

    onConflicto?.(abiertas, mensaje);
  };

  return (
    <Modal
      isOpen={isOpen}
      title="Declarar incidente como Resuelto"
      onClose={handleClose}
      actions={
        <>
          <Button variant="outline" onClick={handleClose} disabled={enviando}>
            Cancelar
          </Button>
          <Button
            variant="primary"
            onClick={handleConfirmar}
            loading={enviando}
            disabled={!incidente || enviando}
            icon={<CheckCircle2 size={16} />}
          >
            Confirmar y Resolver
          </Button>
        </>
      }
    >
      {incidente && (
        <div className={styles.contenedor}>
          <div className={styles.encabezado}>
            <strong className={styles.codigoIncidente}>{incidente.codigo}</strong>
            {incidente.direccion && (
              <p className={styles.direccion}>{incidente.direccion}</p>
            )}
          </div>

          <p className={styles.descripcion}>
            Esta acción cerrará el ciclo operativo del incidente, registrará la fecha de
            cierre y lo archivará en las estadísticas comunales. No podrá revertirse desde
            el tablero.
          </p>

          <InlineNotice variant="info" title="Validación previa">
            El sistema verificará que todas las misiones tácticas estén en estado{' '}
            <strong>Completada</strong> o <strong>Cancelada</strong>. Las misiones
            históricas en estado <strong>Rechazada</strong> no bloquean la resolución.
          </InlineNotice>

          {asignacionesActivas.length > 0 && (
            <div
              style={{
                border: '1px solid #CFD8DC',
                padding: '12px',
                backgroundColor: '#F4F9F9',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
              }}
            >
              <strong style={{ fontSize: '0.84rem', color: '#1F4552' }}>
                Retorno automático de recursos en préstamo temporal ({asignacionesActivas.length})
              </strong>
              {asignacionesActivas.map((asig) => {
                const saldo = Math.max(0, asig.cantidadAsignada - asig.cantidadConsumida);
                const noUsado = Math.max(
                  0,
                  Math.min(saldo, Math.floor(Number(devoluciones[asig.id] ?? saldo)))
                );
                return (
                  <div
                    key={asig.id}
                    style={{
                      padding: '8px',
                      border: '1px solid #CFD8DC',
                      backgroundColor: '#FFFFFF',
                      fontSize: '0.78rem',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '4px',
                    }}
                  >
                    <div>
                      <strong>{asig.recursoNombre}</strong> — Origen: {asig.cuadranteOrigenNombre} (
                      {asig.esConsumible ? 'Consumible' : 'Retornable'})
                    </div>
                    {asig.esConsumible ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <label htmlFor={`res-dev-${asig.id}`}>
                          No utilizados que retornan (0 a {saldo}):
                        </label>
                        <Input
                          id={`res-dev-${asig.id}`}
                          type="number"
                          min={0}
                          max={saldo}
                          step={1}
                          value={devoluciones[asig.id] ?? String(saldo)}
                          onChange={(e) =>
                            setDevoluciones((prev) => ({
                              ...prev,
                              [asig.id]: e.target.value,
                            }))
                          }
                          style={{ width: '90px' }}
                        />
                        <span style={{ color: '#5F676E' }}>
                          Consumo final: <strong>{asig.cantidadConsumida + (saldo - noUsado)}</strong>
                        </span>
                      </div>
                    ) : (
                      <div style={{ color: '#1F4552' }}>
                        Retornará íntegramente a <strong>Disponible</strong> en {asig.cuadranteOrigenNombre}.
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
          {misionesCerradas.length > 0 && (
            <div className={styles.seccionMisiones}>
              <span className={styles.tituloSeccion}>
                Misiones cerradas ({misionesCerradas.length})
              </span>
              <div className={styles.listaChips}>
                {misionesCerradas.map((mision) => (
                  <Chip
                    key={mision.id}
                    variant={obtenerVarianteChipEstadoMision(mision.estado)}
                    size="sm"
                    icon={
                      mision.estado.toUpperCase() === 'RECHAZADA' ? (
                        <XCircle size={11} />
                      ) : (
                        <CheckCircle2 size={11} />
                      )
                    }
                  >
                    {mision.codigo} · {formatearEstado(mision.estado)}
                  </Chip>
                ))}
              </div>
            </div>
          )}

          {misionesAbiertasMostradas.length > 0 && (
            <InlineNotice variant="warning" title="Misiones abiertas">
              <ul className={styles.listaMisiones}>
                {misionesAbiertasMostradas.map((mision) => (
                  <li key={mision.id}>
                    {mision.codigo} — {formatearEstado(mision.estado)}
                  </li>
                ))}
              </ul>
            </InlineNotice>
          )}

          {error && (
            <InlineNotice variant="error" title="No se pudo resolver el incidente">
              {error}
            </InlineNotice>
          )}
        </div>
      )}
    </Modal>
  );
};

export default ModalResolverIncidente;
