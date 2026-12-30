'use client';

import React, { useEffect, useRef, useState } from 'react';
import Button from '@/components/ui/Button';
import Heading from '@/components/ui/Heading';
import { useOptionalToast } from '@/components/ui/Toast';
import { formatearEstado } from '@/lib/utils/estadoUtils';
import SelectorEventoAtp from './SelectorEventoAtp';
import {
  desvincularEntidadesEventoAtp,
  vincularEntidadesEventoAtp,
  obtenerEventoAtp,
  EventoAtpServiceError,
} from '@/services/eventosAtpService';
import type {
  EstadoEventoAtp,
  TipoEntidadVinculable,
  VincularEntidadesInputParcial,
} from '@/types/eventoAtp';
import { usePuedeVincularEventoAtp } from '@/hooks/usePuedeVincularEventoAtp';

export interface VinculoEventoAtpPanelProps {
  tipoEntidad: TipoEntidadVinculable;
  entidadId: string;
  eventoAtpId: string | null;
  eventoAtpCodigo?: string | null;
  readOnly?: boolean;
  ocultarTitulo?: boolean;
  onCambio?: (nuevoEventoAtpId: string | null) => void;
}

const CLAVE_POR_TIPO: Record<
  TipoEntidadVinculable,
  keyof VincularEntidadesInputParcial
> = {
  INCIDENTE: 'incidenteIds',
  EVENTO_PREVENCION: 'eventoPrevencionIds',
  RECUPERACION: 'recuperacionIds',
  EVENTO_ASISTENCIA_SOCIAL: 'eventoAsistenciaSocialIds',
};

/**
 * Panel de vinculación/desvinculación de una entidad a un Evento ATP (H60).
 */
export const VinculoEventoAtpPanel: React.FC<VinculoEventoAtpPanelProps> = ({
  tipoEntidad,
  entidadId,
  eventoAtpId,
  eventoAtpCodigo,
  readOnly = false,
  ocultarTitulo = false,
  onCambio,
}) => {
  const puedeVincular = usePuedeVincularEventoAtp();
  const [seleccionado, setSeleccionado] = useState<string | null>(null);
  const [procesando, setProcesando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [codigoResuelto, setCodigoResuelto] = useState<{
    id: string;
    codigo: string;
    nombre: string;
    estado: EstadoEventoAtp;
  } | null>(null);
  const toast = useOptionalToast();
  const prevEntidadIdRef = useRef(entidadId);

  useEffect(() => {
    if (prevEntidadIdRef.current === entidadId) return;
    prevEntidadIdRef.current = entidadId;
    queueMicrotask(() => {
      setSeleccionado(null);
      setError(null);
    });
  }, [entidadId]);

  useEffect(() => {
    if (!eventoAtpId || eventoAtpCodigo) return;

    let activo = true;
    obtenerEventoAtp(eventoAtpId).then((res) => {
      if (activo && res.exito && res.datos) {
        setCodigoResuelto({
          id: eventoAtpId,
          codigo: res.datos.codigo,
          nombre: res.datos.nombre,
          estado: res.datos.estado,
        });
      }
    });

    return () => {
      activo = false;
    };
  }, [eventoAtpId, eventoAtpCodigo]);

  const detalleActual =
    codigoResuelto && codigoResuelto.id === eventoAtpId ? codigoResuelto : null;
  const codigoMostrar = eventoAtpCodigo ?? detalleActual?.codigo ?? null;
  const etiquetaActual = codigoMostrar
    ? [codigoMostrar, detalleActual?.nombre].filter(Boolean).join(' · ')
    : 'Evento ATP actual';
  const sufijoEstado =
    detalleActual?.estado && detalleActual.estado !== 'ACTIVO'
      ? ` (${formatearEstado(detalleActual.estado)})`
      : '';
  const eventoActual = eventoAtpId
    ? { id: eventoAtpId, label: `${etiquetaActual}${sufijoEstado}` }
    : null;

  const clave = CLAVE_POR_TIPO[tipoEntidad];

  const construirInput = (id: string): VincularEntidadesInputParcial => ({
    [clave]: [id],
  });

  const handleVincular = async () => {
    if (readOnly || !seleccionado) return;

    setProcesando(true);
    setError(null);

    try {
      await vincularEntidadesEventoAtp(
        seleccionado,
        construirInput(entidadId)
      );
      toast?.showSuccess?.('Entidad vinculada al Evento ATP exitosamente.');
      onCambio?.(seleccionado);
      setSeleccionado(null);
    } catch (err: unknown) {
      const msg =
        err instanceof EventoAtpServiceError
          ? err.message
          : 'No fue posible vincular la entidad al Evento ATP.';
      setError(msg);
      toast?.showError?.(msg);
    } finally {
      setProcesando(false);
    }
  };

  const handleDesvincular = async () => {
    if (readOnly || !eventoAtpId) return;

    setProcesando(true);
    setError(null);

    try {
      await desvincularEntidadesEventoAtp(
        eventoAtpId,
        construirInput(entidadId)
      );
      toast?.showSuccess?.('Entidad desvinculada del Evento ATP exitosamente.');
      setSeleccionado(null);
      onCambio?.(null);
    } catch (err: unknown) {
      const msg =
        err instanceof EventoAtpServiceError
          ? err.message
          : 'No fue posible desvincular la entidad del Evento ATP.';
      setError(msg);
      toast?.showError?.(msg);
    } finally {
      setProcesando(false);
    }
  };

  if (readOnly || !puedeVincular) {
    return (
      <section
        aria-label="Evento ATP vinculado"
        data-readonly={readOnly ? 'true' : undefined}
      >
        {readOnly && !ocultarTitulo && (
          <Heading as="h3" variant="h4" color="teal" noMargin>
            Evento ATP
          </Heading>
        )}
        <p style={{ margin: 0, fontSize: '13px', color: '#5F676E' }}>
          {eventoAtpId
            ? codigoMostrar
              ? `Vinculado al Evento ATP ${codigoMostrar}.`
              : 'Vinculado a un Evento ATP. El código no está disponible para su perfil.'
            : 'Sin Evento ATP vinculado.'}
          {readOnly ? ' Expediente archivado en modo solo lectura.' : ''}
        </p>
      </section>
    );
  }

  return (
    <section aria-label="Vinculación a Evento ATP">
      {!ocultarTitulo && (
        <Heading as="h3" variant="h4" color="teal" noMargin>
          Evento ATP
        </Heading>
      )}

      <div style={{ display: 'grid', gap: '12px' }}>
        <SelectorEventoAtp
          id={`selector-atp-${tipoEntidad.toLowerCase()}-${entidadId}`}
          label={
            eventoAtpId
              ? 'Evento ATP vinculado'
              : 'Vincular a Evento ATP activo'
          }
          value={seleccionado ?? eventoAtpId}
          onChange={(valor) => {
            setSeleccionado(valor);
            setError(null);
          }}
          eventoActual={eventoActual}
          permitirVacio={!eventoAtpId}
          disabled={procesando}
          error={error ?? undefined}
          helperText={
            eventoAtpId
              ? 'La opción seleccionada corresponde al Evento ATP actualmente vinculado. Selecciona otro Evento ATP activo para reasignar.'
              : 'Solo se muestran Eventos ATP en estado Activo.'
          }
        />

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <Button
            type="button"
            variant="primary"
            onClick={handleVincular}
            disabled={
              !seleccionado ||
              seleccionado === eventoAtpId ||
              procesando
            }
          >
            {eventoAtpId ? 'Reasignar Evento ATP' : 'Vincular Evento ATP'}
          </Button>

          {eventoAtpId && (
            <Button
              type="button"
              variant="secondary"
              onClick={handleDesvincular}
              disabled={procesando}
            >
              Desvincular
            </Button>
          )}
        </div>
      </div>
    </section>
  );
};

export default VinculoEventoAtpPanel;
