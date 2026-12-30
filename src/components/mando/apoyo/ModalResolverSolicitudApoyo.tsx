'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Modal from '@/components/common/Modal';
import Button from '@/components/ui/Button';
import Chip from '@/components/ui/Chip';
import Input from '@/components/ui/Input';
import Textarea from '@/components/ui/Textarea';
import InlineNotice from '@/components/ui/InlineNotice';
import { CheckCircle2, MapPin, XCircle } from 'lucide-react';
import {
  aprobarSolicitudApoyo,
  obtenerCandidatosSolicitud,
  rechazarSolicitudApoyo,
} from '@/services/solicitudesApoyoService';
import type {
  CuadranteCandidatoDTO,
  SolicitudApoyoDTO,
} from '@/types/solicitudApoyo';
import { useOptionalToast } from '@/components/ui/Toast';
import { formatearPrioridad } from '@/lib/utils/estadoUtils';
import { obtenerVarianteChipPrioridad } from '@/lib/utils/chipVariants';

export interface ModalResolverSolicitudApoyoProps {
  isOpen: boolean;
  solicitudId: string | null;
  onClose: () => void;
  onSuccess: (solicitud: SolicitudApoyoDTO) => void;
}

const ETIQUETA_CARGA = {
  BAJA: { label: 'Carga baja', variant: 'success' as const },
  MEDIA: { label: 'Carga media', variant: 'warning' as const },
  ALTA: { label: 'Carga alta', variant: 'danger' as const },
};

export const ModalResolverSolicitudApoyo: React.FC<ModalResolverSolicitudApoyoProps> = ({
  isOpen,
  solicitudId,
  onClose,
  onSuccess,
}) => {
  const toast = useOptionalToast();
  const [modo, setModo] = useState<'APROBAR' | 'RECHAZAR'>('APROBAR');
  const [cargando, setCargando] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [solicitud, setSolicitud] = useState<SolicitudApoyoDTO | null>(null);
  const [cuadrantes, setCuadrantes] = useState<CuadranteCandidatoDTO[]>([]);
  const [seleccion, setSeleccion] = useState<Record<string, number>>({});
  const [observacion, setObservacion] = useState('');
  const [motivoRechazo, setMotivoRechazo] = useState('');

  useEffect(() => {
    if (!isOpen || !solicitudId) return;
    let activo = true;
    queueMicrotask(() => {
      if (!activo) return;
      setModo('APROBAR');
      setSeleccion({});
      setObservacion('');
      setMotivoRechazo('');
      setError(null);
      setCargando(true);
    });

    obtenerCandidatosSolicitud(solicitudId)
      .then((res) => {
        if (!activo) return;
        setSolicitud(res.solicitud);
        setCuadrantes(res.cuadrantes);
      })
      .catch((err) => {
        if (!activo) return;
        setError(err instanceof Error ? err.message : 'No se pudieron cargar los candidatos.');
      })
      .finally(() => {
        if (!activo) return;
        setCargando(false);
      });
    return () => {
      activo = false;
    };
  }, [isOpen, solicitudId]);

  const totalSeleccionado = useMemo(
    () => Object.values(seleccion).reduce((acc, v) => acc + (v > 0 ? v : 0), 0),
    [seleccion]
  );

  const toggleRecurso = (recursoId: string, maxDisp: number, esIndividual: boolean) => {
    setSeleccion((prev) => {
      if (prev[recursoId] !== undefined) {
        const next = { ...prev };
        delete next[recursoId];
        return next;
      }
      const restante = solicitud ? Math.max(1, solicitud.cantidadSolicitada - totalSeleccionado) : 1;
      const defaultCant = esIndividual ? 1 : Math.min(maxDisp, restante);
      return { ...prev, [recursoId]: defaultCant };
    });
  };

  const cambiarCantidad = (recursoId: string, raw: string, maxDisp: number) => {
    const val = Math.max(1, Math.min(maxDisp, Math.floor(Number(raw) || 1)));
    setSeleccion((prev) => ({ ...prev, [recursoId]: val }));
  };

  const handleAprobar = async () => {
    if (!solicitud || enviando) return;
    const asignaciones = Object.entries(seleccion)
      .filter(([, cant]) => cant > 0)
      .map(([recursoId, cantidad]) => ({ recursoId, cantidad }));

    if (asignaciones.length === 0) {
      setError('Seleccione al menos un recurso desde un cuadrante o bodega central.');
      return;
    }

    setEnviando(true);
    setError(null);
    try {
      const res = await aprobarSolicitudApoyo(solicitud.id, {
        asignaciones,
        observacion: observacion.trim() || null,
      });
      toast?.showSuccess(
        `Solicitud ${res.codigo} aprobada. Se notificó a ambos líderes de cuadrante.`,
        'Asignación Temporal Registrada'
      );
      onSuccess(res);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo aprobar la solicitud.');
    } finally {
      setEnviando(false);
    }
  };

  const handleRechazar = async () => {
    if (!solicitud || enviando) return;
    if (motivoRechazo.trim().length < 10) {
      setError('El motivo del rechazo debe contener al menos 10 caracteres.');
      return;
    }

    setEnviando(true);
    setError(null);
    try {
      const res = await rechazarSolicitudApoyo(solicitud.id, motivoRechazo.trim());
      toast?.showWarning(
        `Solicitud ${res.codigo} rechazada y notificada al solicitante.`,
        'Solicitud Rechazada'
      );
      onSuccess(res);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo rechazar la solicitud.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      title={solicitud ? `Evaluar Solicitud ${solicitud.codigo}` : 'Evaluar Solicitud de Apoyo'}
      onClose={() => !enviando && onClose()}
      maxWidth="780px"
      actions={
        <>
          <Button variant="outline" onClick={onClose} disabled={enviando}>
            Cancelar
          </Button>
          {modo === 'APROBAR' ? (
            <Button
              variant="primary"
              onClick={() => void handleAprobar()}
              loading={enviando}
              disabled={cargando || totalSeleccionado === 0}
              icon={<CheckCircle2 size={15} />}
            >
              Aprobar y Asignar ({totalSeleccionado})
            </Button>
          ) : (
            <Button
              variant="destructive"
              onClick={() => void handleRechazar()}
              loading={enviando}
              disabled={cargando || motivoRechazo.trim().length < 10}
              icon={<XCircle size={15} />}
            >
              Confirmar Rechazo
            </Button>
          )}
        </>
      }
    >
      {cargando ? (
        <div style={{ padding: '24px', textAlign: 'center', fontSize: '0.88rem', color: '#5F676E' }}>
          Evaluando disponibilidad, carga activa y proximidad en todos los cuadrantes...
        </div>
      ) : solicitud ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div
            style={{
              padding: '12px',
              backgroundColor: 'var(--color-bg-light, #ECEFF3)',
              border: '1px solid #CFD8DC',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: '8px',
              fontSize: '0.82rem',
            }}
          >
            <div>
              <strong>Solicitante:</strong> {solicitud.cuadranteSolicitanteNombre}
            </div>
            <div>
              <strong>Incidente:</strong> {solicitud.incidenteCodigo}
            </div>
            <div>
              <strong>Requerimiento:</strong> {solicitud.cantidadSolicitada} × {solicitud.tipoRecurso} ({solicitud.claseRecurso})
            </div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <strong>Urgencia:</strong>
              <Chip variant={obtenerVarianteChipPrioridad(solicitud.urgencia)} size="sm">
                {formatearPrioridad(solicitud.urgencia)}
              </Chip>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            <Button
              type="button"
              size="sm"
              variant={modo === 'APROBAR' ? 'primary' : 'outline'}
              onClick={() => setModo('APROBAR')}
            >
              Aprobar y Asignar Origen
            </Button>
            <Button
              type="button"
              size="sm"
              variant={modo === 'RECHAZAR' ? 'destructive' : 'outline'}
              onClick={() => setModo('RECHAZAR')}
            >
              Rechazar con Motivo
            </Button>
          </div>

          {modo === 'APROBAR' ? (
            <>
              <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted, #5F676E)' }}>
                Cantidad solicitada: <strong>{solicitud.cantidadSolicitada}</strong> · Seleccionado:{' '}
                <strong>{totalSeleccionado}</strong>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '340px', overflowY: 'auto' }}>
                {cuadrantes.length === 0 ? (
                  <InlineNotice variant="warning">
                    No existen recursos disponibles en otros cuadrantes en este momento.
                  </InlineNotice>
                ) : (
                  cuadrantes.map((cuad) => {
                    const cargaCfg = ETIQUETA_CARGA[cuad.nivelCarga];
                    return (
                      <div
                        key={cuad.cuadranteId ?? 'bodega'}
                        style={{
                          border: '1px solid #CFD8DC',
                          backgroundColor: '#FFFFFF',
                        }}
                      >
                        <div
                          style={{
                            padding: '8px 12px',
                            backgroundColor: '#F4F6F8',
                            borderBottom: '1px solid #CFD8DC',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            flexWrap: 'wrap',
                            gap: '8px',
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.84rem' }}>
                            <strong>{cuad.cuadranteNombre}</strong>
                            <Chip variant={cargaCfg.variant} size="sm">
                              {cargaCfg.label}
                            </Chip>
                            {cuad.distanciaPromedioKm !== null && (
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', fontSize: '0.75rem', color: '#5F676E' }}>
                                <MapPin size={12} /> {cuad.distanciaPromedioKm.toFixed(1)} km
                              </span>
                            )}
                          </div>
                          {!cuad.esBodegaCentral && (
                            <span style={{ fontSize: '0.74rem', color: '#5F676E' }}>
                              {cuad.incidentesActivos} incidentes activos ({cuad.incidentesCriticos} críticos) · {cuad.cuadrillasEnMision}/{cuad.cuadrillasTotales} cuadrillas en misión
                            </span>
                          )}
                        </div>

                        {cuad.recursos.length === 0 ? (
                          <div style={{ padding: '10px 12px', fontSize: '0.78rem', color: '#78909C' }}>
                            Sin recursos disponibles en este sector.
                          </div>
                        ) : (
                          <div>
                            {cuad.recursos.map((rec) => {
                              const checked = seleccion[rec.id] !== undefined;
                              return (
                                <div
                                  key={rec.id}
                                  style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    gap: '10px',
                                    padding: '8px 12px',
                                    borderBottom: '1px solid #ECEFF3',
                                    backgroundColor: checked ? '#E0F2F1' : '#FFFFFF',
                                    fontSize: '0.8rem',
                                  }}
                                >
                                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', flex: 1 }}>
                                    <input
                                      type="checkbox"
                                      checked={checked}
                                      onChange={() =>
                                        toggleRecurso(rec.id, rec.cantidadDisponible, rec.esIndividual)
                                      }
                                    />
                                    <span>
                                      <strong>{rec.nombre}</strong>
                                      <span style={{ color: '#5F676E', marginLeft: '6px' }}>
                                        ({rec.esConsumible ? 'Consumible' : 'Retornable'} · Disp: {rec.cantidadDisponible}
                                        {rec.distanciaKm !== null ? ` · ${rec.distanciaKm.toFixed(1)} km` : ''})
                                      </span>
                                    </span>
                                  </label>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                    <Chip
                                      variant={
                                        rec.coincidencia === 'EXACTA'
                                          ? 'success'
                                          : rec.coincidencia === 'CLASE'
                                            ? 'info'
                                            : 'neutral'
                                      }
                                      size="sm"
                                    >
                                      {rec.coincidencia === 'EXACTA'
                                        ? 'Coincidencia exacta'
                                        : rec.coincidencia === 'CLASE'
                                          ? 'Misma clase'
                                          : 'Compatible'}
                                    </Chip>
                                    {checked && !rec.esIndividual && (
                                      <Input
                                        type="number"
                                        min={1}
                                        max={rec.cantidadDisponible}
                                        value={String(seleccion[rec.id])}
                                        onChange={(e) =>
                                          cambiarCantidad(rec.id, e.target.value, rec.cantidadDisponible)
                                        }
                                        aria-label={`Cantidad para ${rec.nombre}`}
                                        style={{ width: '76px' }}
                                      />
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>

              <div>
                <label
                  htmlFor="aprobar-observacion"
                  style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '6px' }}
                >
                  Observación (Opcional)
                </label>
                <Textarea
                  id="aprobar-observacion"
                  rows={2}
                  value={observacion}
                  onChange={(e) => setObservacion(e.target.value)}
                  placeholder="Indicaciones de retiro o coordinación entre sectores..."
                />
              </div>
            </>
          ) : (
            <div>
              <label
                htmlFor="rechazar-motivo"
                style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '6px' }}
              >
                Motivo del Rechazo (mínimo 10 caracteres) *
              </label>
              <Textarea
                id="rechazar-motivo"
                rows={4}
                value={motivoRechazo}
                onChange={(e) => setMotivoRechazo(e.target.value)}
                placeholder="Explique por qué no es posible asignar el recurso solicitado..."
              />
            </div>
          )}

          {error && <InlineNotice variant="error">{error}</InlineNotice>}
        </div>
      ) : null}
    </Modal>
  );
};
