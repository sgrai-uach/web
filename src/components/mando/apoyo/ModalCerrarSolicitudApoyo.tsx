'use client';

import React, { useEffect, useState } from 'react';
import Modal from '@/components/common/Modal';
import Button from '@/components/ui/Button';
import Chip from '@/components/ui/Chip';
import Input from '@/components/ui/Input';
import Textarea from '@/components/ui/Textarea';
import InlineNotice from '@/components/ui/InlineNotice';
import { RotateCcw } from 'lucide-react';
import { cerrarSolicitudApoyo } from '@/services/solicitudesApoyoService';
import type { SolicitudApoyoDTO } from '@/types/solicitudApoyo';
import { useOptionalToast } from '@/components/ui/Toast';

export interface ModalCerrarSolicitudApoyoProps {
  isOpen: boolean;
  solicitud: SolicitudApoyoDTO | null;
  onClose: () => void;
  onSuccess: (solicitud: SolicitudApoyoDTO) => void;
}

export const ModalCerrarSolicitudApoyo: React.FC<ModalCerrarSolicitudApoyoProps> = ({
  isOpen,
  solicitud,
  onClose,
  onSuccess,
}) => {
  const toast = useOptionalToast();
  const [devoluciones, setDevoluciones] = useState<Record<string, string>>({});
  const [observacion, setObservacion] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen || !solicitud) return;
    const iniciales: Record<string, string> = {};
    for (const asig of solicitud.asignaciones) {
      if (asig.esConsumible && ['ACTIVA', 'EN_CUADRILLA'].includes(asig.estado)) {
        const saldo = Math.max(0, asig.cantidadAsignada - asig.cantidadConsumida);
        iniciales[asig.id] = String(saldo);
      }
    }
    queueMicrotask(() => {
      setDevoluciones(iniciales);
      setObservacion('');
      setError(null);
    });
  }, [isOpen, solicitud]);

  if (!solicitud) return null;

  const asignacionesActivas = solicitud.asignaciones.filter((a) =>
    ['ACTIVA', 'EN_CUADRILLA'].includes(a.estado)
  );
  const esCancelacionPendiente = solicitud.estado === 'PENDIENTE';

  const handleConfirmar = async () => {
    if (enviando) return;
    setError(null);

    const payloadDevoluciones = [];
    for (const asig of asignacionesActivas) {
      if (asig.esConsumible) {
        const saldo = Math.max(0, asig.cantidadAsignada - asig.cantidadConsumida);
        const val = Number(devoluciones[asig.id] ?? saldo);
        if (!Number.isInteger(val) || val < 0 || val > saldo) {
          setError(
            `Para '${asig.recursoNombre}', la cantidad no utilizada que retorna debe ser un entero entre 0 y ${saldo}.`
          );
          return;
        }
        payloadDevoluciones.push({
          asignacionTemporalId: asig.id,
          cantidadNoUtilizada: val,
        });
      }
    }

    setEnviando(true);
    try {
      const res = await cerrarSolicitudApoyo(solicitud.id, {
        observacion: observacion.trim() || null,
        devoluciones: payloadDevoluciones,
      });
      toast?.showSuccess(
        esCancelacionPendiente
          ? `Solicitud ${res.codigo} cancelada.`
          : `Apoyo ${res.codigo} finalizado y retorno procesado.`,
        esCancelacionPendiente ? 'Solicitud Cancelada' : 'Retorno Registrado'
      );
      onSuccess(res);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo cerrar la solicitud.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      title={
        esCancelacionPendiente
          ? `Cancelar Solicitud ${solicitud.codigo}`
          : `Finalizar Apoyo y Devolver — ${solicitud.codigo}`
      }
      onClose={() => !enviando && onClose()}
      actions={
        <>
          <Button variant="outline" onClick={onClose} disabled={enviando}>
            Volver
          </Button>
          <Button
            variant={esCancelacionPendiente ? 'destructive' : 'primary'}
            onClick={() => void handleConfirmar()}
            loading={enviando}
            icon={<RotateCcw size={15} />}
          >
            {esCancelacionPendiente ? 'Confirmar Cancelación' : 'Confirmar Cierre y Retorno'}
          </Button>
        </>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {esCancelacionPendiente ? (
          <p style={{ margin: 0, fontSize: '0.85rem' }}>
            La solicitud aún no tiene recursos asignados. Al cancelarla se retirará de la bandeja
            centralizada y se notificará el cambio.
          </p>
        ) : (
          <>
            <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--color-text-dark, #2B2B2B)' }}>
              Los activos <strong>retornables</strong> volverán automáticamente a estado{' '}
              <strong>Disponible</strong> en su cuadrante de origen. Para insumos{' '}
              <strong>consumibles</strong>, indique exactamente cuántas unidades{' '}
              <strong>no se utilizaron</strong> y retornarán al cuadrante original.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {asignacionesActivas.map((asig) => {
                const saldo = Math.max(0, asig.cantidadAsignada - asig.cantidadConsumida);
                const noUtilizado = Math.max(
                  0,
                  Math.min(saldo, Math.floor(Number(devoluciones[asig.id] ?? saldo)))
                );
                const consumoFinal = asig.cantidadConsumida + (saldo - noUtilizado);

                return (
                  <div
                    key={asig.id}
                    style={{
                      padding: '12px',
                      border: '1px solid #CFD8DC',
                      backgroundColor: '#FFFFFF',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <strong style={{ fontSize: '0.86rem' }}>{asig.recursoNombre}</strong>
                      <Chip variant={asig.esConsumible ? 'warning' : 'info'} size="sm">
                        {asig.esConsumible ? 'Consumible' : 'Retornable'}
                      </Chip>
                    </div>
                    <div style={{ fontSize: '0.78rem', color: '#5F676E' }}>
                      Origen: <strong>{asig.cuadranteOrigenNombre}</strong> · Asignado:{' '}
                      <strong>{asig.cantidadAsignada}</strong>
                      {asig.esConsumible && (
                        <> · Reportado consumido en misión: <strong>{asig.cantidadConsumida}</strong></>
                      )}
                    </div>

                    {asig.esConsumible ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <label
                          htmlFor={`devolucion-${asig.id}`}
                          style={{ fontSize: '0.8rem', fontWeight: 700 }}
                        >
                          Cantidad no utilizada que retorna a {asig.cuadranteOrigenNombre} (0 a {saldo}) *
                        </label>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                          <Input
                            id={`devolucion-${asig.id}`}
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
                            style={{ width: '120px' }}
                          />
                          <span style={{ fontSize: '0.78rem', color: '#3B3C43' }}>
                            Consumo definitivo: <strong>{consumoFinal}</strong> · Retorna:{' '}
                            <strong>{noUtilizado}</strong>
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div style={{ fontSize: '0.78rem', color: '#1F4552', fontWeight: 600 }}>
                        Retorna íntegramente ({asig.cantidadAsignada} unidad) a{' '}
                        {asig.cuadranteOrigenNombre}.
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        )}

        <div>
          <label
            htmlFor="cerrar-apoyo-obs"
            style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '6px' }}
          >
            Observación de Cierre (Opcional)
          </label>
          <Textarea
            id="cerrar-apoyo-obs"
            rows={2}
            value={observacion}
            onChange={(e) => setObservacion(e.target.value)}
            placeholder="Estado del equipo o detalle de devolución..."
          />
        </div>

        {error && <InlineNotice variant="error">{error}</InlineNotice>}
      </div>
    </Modal>
  );
};
