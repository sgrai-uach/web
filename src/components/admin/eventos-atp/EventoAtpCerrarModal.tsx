'use client';

import React from 'react';
import { AlertTriangle } from 'lucide-react';
import Modal from '@/components/common/Modal';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import InlineNotice from '@/components/ui/InlineNotice';

export interface EventoAtpCerrarModalProps {
  isOpen: boolean;
  codigo: string;
  nombre: string;
  fechaTerminoReal: string;
  errorFechaTermino?: string;
  isSubmitting?: boolean;
  onChangeFechaTermino: (valor: string) => void;
  onCancel: () => void;
  onConfirm: () => void;
}

/**
 * Confirmación explícita del cierre oficial de un Evento ATP (H64).
 *
 * El cierre exige la fecha y hora real de término. Mientras el evento está
 * ACTIVO, la fecha del formulario es una estimación; al confirmar, este valor
 * pasa a ser la fecha oficial de finalización.
 */
export default function EventoAtpCerrarModal({
  isOpen,
  codigo,
  nombre,
  fechaTerminoReal,
  errorFechaTermino,
  isSubmitting = false,
  onChangeFechaTermino,
  onCancel,
  onConfirm,
}: EventoAtpCerrarModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      title="Finalizar Evento ATP"
      onClose={isSubmitting ? () => {} : onCancel}
      maxWidth="560px"
      actions={
        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '12px',
            width: '100%',
          }}
        >
          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Cancelar
          </Button>
          <Button
            type="button"
            variant="destructive"
            size="md"
            onClick={onConfirm}
            disabled={isSubmitting}
            data-testid="btn-confirmar-cierre-evento-atp"
          >
            {isSubmitting ? 'Finalizando...' : 'Confirmar cierre'}
          </Button>
        </div>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <InlineNotice variant="warning" title="Cierre oficial del evento">
          <div>
            El Evento ATP <strong>{codigo}</strong> · <strong>{nombre}</strong>{' '}
            quedará en estado <strong>FINALIZADO</strong>. No estará disponible
            para nuevas vinculaciones activas, pero conservará todas sus
            asociaciones históricas para auditoría y reportería.
          </div>
        </InlineNotice>

        <div
          style={{
            display: 'flex',
            gap: '10px',
            alignItems: 'flex-start',
            color: 'var(--color-text-muted, #5F676E)',
            fontSize: '13px',
          }}
        >
          <AlertTriangle size={18} aria-hidden="true" />
          <span>
            Esta acción es explícita e irreversible desde este formulario. Una
            vez finalizado, el evento queda en modo solo lectura.
          </span>
        </div>

        <Input
          id="evento-atp-fecha-termino-real"
          type="datetime-local"
          label="Fecha y hora real de término"
          value={fechaTerminoReal}
          onChange={(event) => onChangeFechaTermino(event.target.value)}
          requiredIndicator
          error={errorFechaTermino}
          helperText="Debe ser igual o posterior a la fecha y hora de inicio del evento."
        />
      </div>
    </Modal>
  );
}
