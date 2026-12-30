'use client';

import React from 'react';
import { AlertTriangle, Trash2 } from 'lucide-react';
import { Modal, ModalAlertBox, ModalFooterActions } from '@/components/common/modal';
import Button from '@/components/ui/Button';
import type { RolItem } from '@/types/seguridad';

interface ConfirmarEliminarRolModalProps {
  rol: RolItem | null;
  eliminando: boolean;
  onCerrar: () => void;
  onConfirmar: (rolId: string) => Promise<void>;
}

export default function ConfirmarEliminarRolModal({
  rol,
  eliminando,
  onCerrar,
  onConfirmar,
}: ConfirmarEliminarRolModalProps) {
  if (!rol) return null;

  return (
    <Modal
      isOpen={Boolean(rol)}
      onClose={onCerrar}
      size="sm"
      tone="danger"
      icon={<AlertTriangle size={18} />}
      title="Confirmar Eliminación"
      titleId="eliminar-rol-title"
      busy={eliminando}
      closeButtonLabel="Cerrar"
      footerActions={
        <ModalFooterActions>
          <Button type="button" variant="outline" onClick={onCerrar} disabled={eliminando}>
            Cancelar
          </Button>
          <Button
            type="button"
            variant="destructive"
            loading={eliminando}
            disabled={eliminando}
            icon={<Trash2 size={16} aria-hidden="true" />}
            onClick={() => onConfirmar(rol.id)}
          >
            {eliminando ? 'Eliminando...' : 'Eliminar Rol'}
          </Button>
        </ModalFooterActions>
      }
    >
      <p style={{ margin: 0, lineHeight: 1.5 }}>
        ¿Está seguro de que desea eliminar el rol <strong>{rol.nombre}</strong>?
      </p>
      <ModalAlertBox variant="warning">
        Esta acción eliminará el perfil y sus asignaciones de permisos de forma permanente. Si el rol tiene usuarios asignados, deberá reasignarlos antes de eliminarlo.
      </ModalAlertBox>
    </Modal>
  );
}
