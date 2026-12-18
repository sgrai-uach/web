'use client';

import React from 'react';
import { AlertTriangle } from 'lucide-react';
import Modal from '@/components/common/Modal';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import InlineNotice from '@/components/ui/InlineNotice';
import { traducirCampoEventoAtp } from '@/lib/validations/eventoAtp';
import type { ApiFieldError } from '@/types/common';
import styles from './EventoAtpCerrarModal.module.css';

export interface EventoAtpCerrarModalProps {
  isOpen: boolean;
  codigo: string;
  nombre: string;
  fechaTerminoReal: string;
  errorFechaTermino?: string;
  serverError?: string | null;
  serverFieldErrors?: ApiFieldError[];
  bloqueado?: boolean;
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
  serverError = null,
  serverFieldErrors = [],
  bloqueado = false,
  isSubmitting = false,
  onChangeFechaTermino,
  onCancel,
  onConfirm,
}: EventoAtpCerrarModalProps) {
  const confirmacionBloqueada = bloqueado || isSubmitting;

  return (
    <Modal
      isOpen={isOpen}
      title="Finalizar Evento ATP"
      onClose={isSubmitting ? () => {} : onCancel}
      maxWidth="560px"
      actions={
        <div className={styles.modalActions}>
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
            disabled={confirmacionBloqueada}
            data-testid="btn-confirmar-cierre-evento-atp"
          >
            {isSubmitting ? 'Finalizando...' : 'Confirmar cierre'}
          </Button>
        </div>
      }
    >
      <div className={styles.modalBody}>
        <InlineNotice variant="warning" title="Cierre oficial del evento">
          <div>
            El Evento ATP <strong>{codigo}</strong> · <strong>{nombre}</strong>{' '}
            quedará en estado <strong>FINALIZADO</strong>. No estará disponible
            para nuevas vinculaciones activas, pero conservará todas sus
            asociaciones históricas para auditoría y reportería.
          </div>
        </InlineNotice>

        {bloqueado ? (
          <InlineNotice
            variant="warning"
            title="El Evento ATP quedó en solo lectura"
          >
            <div>
              El Evento ATP fue finalizado o modificado por otro usuario durante
              el cierre. Cierre este diálogo para revisar el estado vigente.
            </div>
          </InlineNotice>
        ) : null}

        {serverError ? (
          <InlineNotice
            variant="error"
            title="No fue posible finalizar el Evento ATP"
          >
            <div className={styles.modalServerErrorText}>{serverError}</div>
            {serverFieldErrors.length > 0 ? (
              <div className={styles.modalServerErrorDetails}>
                <div className={styles.modalServerErrorTitle}>
                  Se detectaron los siguientes campos con errores:
                </div>
                <ul className={styles.modalServerErrorList}>
                  {serverFieldErrors.map((error, index) => (
                    <li
                      key={`${error.campo ?? 'campo'}-${index}`}
                      className={styles.modalServerErrorItem}
                    >
                      {error.campo ? (
                        <strong>
                          {traducirCampoEventoAtp(error.campo)}:{' '}
                        </strong>
                      ) : null}
                      {error.mensaje}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </InlineNotice>
        ) : null}

        <div className={styles.modalWarning}>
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
          disabled={confirmacionBloqueada}
          requiredIndicator
          error={errorFechaTermino}
          helperText="Debe ser igual o posterior a la fecha y hora de inicio del evento."
        />
      </div>
    </Modal>
  );
}
