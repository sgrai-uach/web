'use client';

import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { Modal, ModalAlertBox, ModalFooterActions } from '@/components/common/modal';
import Button from '@/components/ui/Button';
import DuplicadosTabla from './DuplicadosTabla';
import type { DuplicadoItem } from '@/types/incidente-manual';

interface DuplicadosModalProps {
  isOpen: boolean;
  coincidencias: DuplicadoItem[];
  mensaje?: string;
  enviando?: boolean;
  onOmitir: () => void;
  onContinuar: () => void;
}

export default function DuplicadosModal({
  isOpen,
  coincidencias,
  mensaje,
  enviando = false,
  onOmitir,
  onContinuar,
}: DuplicadosModalProps) {
  if (!isOpen) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onOmitir}
      size="lg"
      maxWidth="680px"
      tone="warning"
      icon={<AlertTriangle size={20} />}
      title="Posible Incidente Duplicado Detectado"
      titleId="modal-duplicados-titulo"
      busy={enviando}
      closeOnBackdropClick={false}
      closeButtonLabel="Omitir y cerrar"
      footerActions={
        <ModalFooterActions>
          <Button variant="secondary" onClick={onOmitir} disabled={enviando}>
            Omitir reporte
          </Button>

          <Button variant="primary" onClick={onContinuar} loading={enviando} disabled={enviando}>
            {enviando ? 'Guardando...' : 'Continuar de todos modos'}
          </Button>
        </ModalFooterActions>
      }
    >
      <p style={{ margin: 0, fontSize: '14px', color: 'var(--color-text-dark, #2B2B2B)', lineHeight: 1.5 }}>
        {mensaje ||
          'Se han registrado los siguientes incidentes o avisos similares en la misma zona durante las últimas 24 horas:'}
      </p>

      <DuplicadosTabla coincidencias={coincidencias} />

      <ModalAlertBox variant="info" title="¿Cómo deseas proceder?">
        <ul style={{ margin: '4px 0 0 18px', padding: 0 }}>
          <li>
            <strong>Omitir reporte:</strong> Cancela este nuevo registro para no duplicar asignaciones al Encargado.
          </li>
          <li>
            <strong>Continuar de todos modos:</strong> Registra un nuevo incidente formal independiente en el sistema.
          </li>
        </ul>
      </ModalAlertBox>
    </Modal>
  );
}
