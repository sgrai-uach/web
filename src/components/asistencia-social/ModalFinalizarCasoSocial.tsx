'use client';

import React, { useEffect, useState } from 'react';
import Modal, { ModalAlertBox, ModalFooterActions, ModalSummaryBox } from '@/components/common/modal';
import Button from '@/components/ui/Button';
import Chip from '@/components/ui/Chip';
import Textarea from '@/components/ui/Textarea';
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
      const actualizado = await finalizarCasoSocial(caso.id, observaciones);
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

  const footerActions = (
    <ModalFooterActions>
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
    </ModalFooterActions>
  );

  return (
    <Modal
      isOpen={isOpen}
      eyebrow={caso.codigo}
      title="Finalizar Caso Social"
      subtitle={caso.direccionTexto || undefined}
      headerBadges={
        <Chip variant="neutral" size="sm">
          {`${caso.personasAfectadas ?? 0} personas · ${caso.familiasAfectadas ?? 0} familias`}
        </Chip>
      }
      tone="warning"
      onClose={handleClose}
      footerActions={footerActions}
      size="md"
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4, 16px)' }}>
        <ModalSummaryBox title="Caso social">
          <div style={{ fontSize: '18px', fontWeight: 800, fontFamily: 'monospace', color: 'var(--color-charcoal-dark, #24252A)' }}>
            {caso.codigo}
          </div>
          <div style={{ fontSize: '12px', color: 'var(--color-text-muted, #5F676E)', marginTop: '4px' }}>
            {caso.personasAfectadas ?? 0} personas afectadas · {caso.familiasAfectadas ?? 0} familias
          </div>
        </ModalSummaryBox>

        <ModalAlertBox variant="warning" title="Confirmación irreversible">
          Al finalizar, el caso quedará en estado <strong>Finalizado</strong> y archivado
          como lectura. No se modificarán los incidentes operativos vinculados.
        </ModalAlertBox>

        <Textarea
          id="observaciones-cierre-social"
          label="Resumen de dictamen final (opcional)"
          value={observaciones}
          onChange={(event) => setObservaciones(event.target.value)}
          maxLength={MAX_OBSERVACIONES}
          rows={4}
          placeholder="Ej. Se completa la evaluación FIBE en terreno y se consolida el expediente en el archivo DGRD."
          disabled={enviando}
          helperText={`${observaciones.length}/${MAX_OBSERVACIONES}`}
        />

        {error && (
          <ModalAlertBox variant="danger" role="alert" title="No se pudo finalizar el caso social">
            {error}
          </ModalAlertBox>
        )}
      </div>
    </Modal>
  );
}
