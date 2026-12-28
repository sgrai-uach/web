'use client';

import React from 'react';
import { PhoneCall } from 'lucide-react';
import type { AvisoItem, TipoIncidenteOpcion } from '@/types/avisos';
import { useAvisoDetalleModal } from '@/hooks/useAvisoDetalleModal';
import { Modal } from '@/components/common/modal';
import Chip from '@/components/ui/Chip';
import { formatearEstado } from '@/lib/utils/estadoUtils';
import { obtenerVarianteChipEstadoIncidente } from '@/lib/utils/chipVariants';
import AvisoDetalleInformante from './modal/AvisoDetalleInformante';
import AvisoDetalleUbicacion from './modal/AvisoDetalleUbicacion';
import AvisoDetalleEvidencia from './modal/AvisoDetalleEvidencia';
import AvisoDetalleVerificacionForm from './modal/AvisoDetalleVerificacionForm';
import AvisoDetalleDescarteForm from './modal/AvisoDetalleDescarteForm';

import { CATALOGO_TIPOS_INCIDENTE_DEFAULT } from '@/types/avisos';

export type { TipoIncidenteOpcion };
export const CATALOGO_TIPOS_INCIDENTE: TipoIncidenteOpcion[] = CATALOGO_TIPOS_INCIDENTE_DEFAULT;

interface AvisoDetalleModalProps {
  aviso: AvisoItem | null;
  operadorId: string;
  onClose: () => void;
  onAccionCompletada: () => void;
  onAccionLocalIniciada?: (avisoId: string) => void;
  onAccionLocalFallida?: (avisoId: string) => void;
}

function AvisoDetalleModalContent({
  aviso,
  operadorId,
  onClose,
  onAccionCompletada,
  onAccionLocalIniciada,
  onAccionLocalFallida,
}: {
  aviso: AvisoItem;
  operadorId: string;
  onClose: () => void;
  onAccionCompletada: () => void;
  onAccionLocalIniciada?: (avisoId: string) => void;
  onAccionLocalFallida?: (avisoId: string) => void;
}) {
  const m = useAvisoDetalleModal({
    aviso,
    operadorId,
    onClose,
    onAccionCompletada,
    onAccionLocalIniciada,
    onAccionLocalFallida,
  });
  const datosInf = m.detalle?.datosInformante || {};
  const adjuntos = m.detalle?.adjuntos || [];
  const busy = m.procesandoVerificacion || m.procesandoDescarte;

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      size="xl"
      maxWidth="920px"
      bodySurface="light"
      icon={<PhoneCall size={20} />}
      title={`Detalle de Aviso ${aviso.codigoSeguimiento}`}
      titleId="modal-titulo"
      busy={busy}
      closeButtonLabel="Cerrar detalle del aviso"
      headerBadges={
        <>
          <Chip variant={obtenerVarianteChipEstadoIncidente(aviso.estado)} size="sm">
            {formatearEstado(aviso.estado)}
          </Chip>
          <Chip variant="inverse" size="sm">
            {aviso.codigoSeguimiento}
          </Chip>
        </>
      }
    >
      {m.cargandoDetalle && !m.detalle && (
        <div style={{ padding: '1rem', backgroundColor: 'var(--color-white, #FFFFFF)', border: '1px solid var(--border-color-neutral, #DFE3E8)', fontSize: '0.875rem', color: 'var(--color-text-muted, #5F676E)', textAlign: 'center' }}>
          Cargando evidencia adjunta e información del informante...
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '1.25rem' }}>
        <AvisoDetalleInformante datosInf={datosInf} aviso={aviso} />
        <AvisoDetalleUbicacion aviso={aviso} datosInf={datosInf} />
      </div>

      <AvisoDetalleEvidencia adjuntos={adjuntos} />

      {!m.modoDescarte ? (
        <AvisoDetalleVerificacionForm
          tipoIncidenteId={m.tipoIncidenteId}
          onTipoIncidenteChange={m.setTipoIncidenteId}
          cargandoTipos={m.cargandoTipos}
          tiposDisponibles={m.tiposDisponibles}
          descripcionAjustada={m.descripcionAjustada}
          onDescripcionChange={m.setDescripcionAjustada}
          requiereAsistenciaSocial={m.requiereAsistenciaSocial}
          onRequiereAsistenciaSocialChange={m.setRequiereAsistenciaSocial}
          procesandoVerificacion={m.procesandoVerificacion}
          onVerificar={m.handleVerificar}
          onActivarDescarte={() => m.setModoDescarte(true)}
        />
      ) : (
        <AvisoDetalleDescarteForm
          motivoDescarte={m.motivoDescarte}
          onMotivoChange={m.setMotivoDescarte}
          procesandoDescarte={m.procesandoDescarte}
          onDescartar={m.handleDescartar}
          onCancelarDescarte={() => m.setModoDescarte(false)}
        />
      )}
    </Modal>
  );
}

export default function AvisoDetalleModal(props: AvisoDetalleModalProps) {
  if (!props.aviso) return null;
  return <AvisoDetalleModalContent key={props.aviso.id} {...props} aviso={props.aviso} />;
}
