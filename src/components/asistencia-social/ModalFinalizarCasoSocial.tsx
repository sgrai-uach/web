'use client';

import React, { useEffect, useState } from 'react';
import Modal from '@/components/common/Modal';
import Button from '@/components/ui/Button';
import InlineNotice from '@/components/ui/InlineNotice';
import { useOptionalToast } from '@/components/ui/Toast';
import { CheckCircle2 } from 'lucide-react';
import {
  finalizarCasoSocial,
  AsistenciaSocialServiceError,
} from '@/services/asistenciaSocialService';
import type { EventoAsistenciaSocialItem } from '@/types/asistenciaSocial';

export interface CasoSocialFinalizable {
  id: string;
  codigo: string;
  direccionTexto?: string | null;
  personasAfectadas?: number;
  familiasAfectadas?: number;
}

export interface ModalFinalizarCasoSocialProps {
  isOpen: boolean;
  onClose: () => void;
  caso: CasoSocialFinalizable | null;
  usuarioId?: string;
  onSuccess: (data: EventoAsistenciaSocialItem) => void;
}

const MAX_OBSERVACIONES = 2000;

/**
 * HU-72 - Modal de confirmación para cerrar formalmente un caso de asistencia social.
 *
 * Solo debe abrirse para casos en estado EN_EVALUACION_FIBE. El backend es la
 * autoridad final: si el estado cambió, responde 409 y el error se muestra aquí.
 */
export default function ModalFinalizarCasoSocial({
  isOpen,
  onClose,
  caso,
  usuarioId,
  onSuccess,
}: ModalFinalizarCasoSocialProps) {
  const toast = useOptionalToast();
  const [observaciones, setObservaciones] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) {
      queueMicrotask(() => {
        setObservaciones('');
        setError(null);
        setEnviando(false);
      });
    }
  }, [isOpen]);

  const handleClose = () => {
    if (enviando) return;
    setObservaciones('');
    setError(null);
    onClose();
  };

  const handleConfirmar = async () => {
    if (!caso || enviando) return;

    setEnviando(true);
    setError(null);

    try {
      const actualizado = await finalizarCasoSocial(
        caso.id,
        observaciones,
        usuarioId
      );
      toast?.showSuccess(
        `El caso ${actualizado.codigo} fue finalizado y archivado como lectura.`,
        'Caso social finalizado'
      );
      onSuccess(actualizado);
      onClose();
    } catch (err: unknown) {
      const mensaje =
        err instanceof AsistenciaSocialServiceError
          ? err.message
          : 'No fue posible finalizar el caso social. Intente nuevamente.';
      setError(mensaje);
      toast?.showError(mensaje, 'No se pudo finalizar el caso');
    } finally {
      setEnviando(false);
    }
  };

  if (!caso) return null;

  const actions = (
    <div
      style={{
        display: 'flex',
        justifyContent: 'flex-end',
        gap: 'var(--space-2, 8px)',
        width: '100%',
        flexWrap: 'wrap',
      }}
    >
      <Button type="button" variant="outline" size="md" onClick={handleClose} disabled={enviando}>
        Cancelar
      </Button>
      <Button
        type="button"
        variant="primary"
        size="md"
        onClick={handleConfirmar}
        loading={enviando}
        icon={!enviando ? <CheckCircle2 size={16} /> : undefined}
      >
        {enviando ? 'Finalizando caso...' : 'Finalizar Caso Social'}
      </Button>
    </div>
  );

  return (
    <Modal
      isOpen={isOpen}
      title="Finalizar Caso Social"
      onClose={handleClose}
      actions={actions}
      maxWidth="600px"
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4, 16px)' }}>
        <div
          style={{
            padding: 'var(--space-4, 16px)',
            backgroundColor: 'var(--color-bg-light, #ECEFF3)',
            border: '1px solid var(--border-color-neutral, #DFE3E8)',
          }}
        >
          <div style={{ fontSize: '11px', fontWeight: 800, color: 'var(--color-text-muted, #5F676E)', textTransform: 'uppercase' }}>
            Caso social
          </div>
          <div style={{ fontSize: '18px', fontWeight: 800, fontFamily: 'monospace', color: 'var(--color-charcoal-dark, #24272B)' }}>
            {caso.codigo}
          </div>
          {caso.direccionTexto && (
            <div style={{ fontSize: '13px', color: 'var(--color-text-muted, #5F676E)', marginTop: '4px' }}>
              {caso.direccionTexto}
            </div>
          )}
          <div style={{ fontSize: '12px', color: 'var(--color-text-muted, #5F676E)', marginTop: '6px' }}>
            {caso.personasAfectadas ?? 0} personas afectadas · {caso.familiasAfectadas ?? 0} familias
          </div>
        </div>

        <InlineNotice variant="warning" title="Confirmación irreversible">
          Al finalizar, el caso quedará en estado <strong>FINALIZADO</strong> y archivado
          como lectura. No se modificarán los incidentes operativos vinculados.
        </InlineNotice>

        <div>
          <label
            htmlFor="observaciones-cierre-social"
            style={{
              display: 'block',
              fontSize: '12px',
              fontWeight: 700,
              color: 'var(--color-charcoal, #3B3F45)',
              marginBottom: '6px',
            }}
          >
            Resumen de dictamen final (opcional)
          </label>
          <textarea
            id="observaciones-cierre-social"
            value={observaciones}
            onChange={(event) => setObservaciones(event.target.value)}
            maxLength={MAX_OBSERVACIONES}
            rows={4}
            placeholder="Ej. Se entrega kit de emergencia y se deriva a DIDECO para seguimiento habitacional."
            disabled={enviando}
            style={{
              width: '100%',
              resize: 'vertical',
              padding: '10px 12px',
              fontSize: '13px',
              border: '1px solid var(--border-color-neutral, #DFE3E8)',
              fontFamily: 'inherit',
            }}
          />
          <div
            style={{
              marginTop: '4px',
              textAlign: 'right',
              fontSize: '11px',
              color: 'var(--color-text-muted, #5F676E)',
            }}
          >
            {observaciones.length}/{MAX_OBSERVACIONES}
          </div>
        </div>

        {error && (
          <InlineNotice variant="error" title="No se pudo finalizar el caso social">
            {error}
          </InlineNotice>
        )}
      </div>
    </Modal>
  );
}
