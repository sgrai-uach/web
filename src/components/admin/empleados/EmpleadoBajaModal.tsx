'use client';

import React from 'react';
import { AlertTriangle } from 'lucide-react';
import Modal, { ModalAlertBox, ModalFooterActions } from '@/components/common/modal';
import Button from '@/components/ui/Button';
import type { EmpleadoUsuario } from '@/types/empleados';
import { formatearRutVisual } from '@/lib/validations/rut';

interface EmpleadoBajaModalProps {
  empleado: EmpleadoUsuario | null;
  eliminando: boolean;
  onConfirmar: () => void;
  onCancelar: () => void;
}

/**
 * Modal accesible de confirmación para baja lógica de funcionarios (HU-13).
 * Reutiliza el componente común Modal y Button conforme a docs/ARCHITECTURE.md.
 * Impide la baja si el funcionario se encuentra actualmente en misión o patrulla activa.
 */
export default function EmpleadoBajaModal({
  empleado,
  eliminando,
  onConfirmar,
  onCancelar,
}: EmpleadoBajaModalProps) {
  if (!empleado) return null;

  const estaEnTerrenoActivo =
    empleado.estado_operativo === 'en_mision' ||
    empleado.estado_operativo === 'en_patrulla';

  const estadoTexto =
    empleado.estado_operativo === 'en_mision'
      ? 'En Misión'
      : empleado.estado_operativo === 'en_patrulla'
      ? 'En Patrulla'
      : empleado.estado_operativo;

  return (
    <Modal
      isOpen={Boolean(empleado)}
      eyebrow={`RUT ${formatearRutVisual(empleado.rut)}`}
      title="Confirmar Baja de Funcionario"
      subtitle={`${empleado.nombres} ${empleado.apellidos}`}
      tone="danger"
      onClose={onCancelar}
      size="md"
      footerActions={
        !estaEnTerrenoActivo ? (
          <ModalFooterActions>
            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={onCancelar}
              disabled={eliminando}
            >
              Cancelar
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="md"
              onClick={onConfirmar}
              loading={eliminando}
              disabled={eliminando}
            >
              {eliminando ? 'Dando de baja...' : 'Sí, dar de baja'}
            </Button>
          </ModalFooterActions>
        ) : undefined
      }
    >
      <p style={{ margin: '0 0 1rem 0', fontSize: '0.875rem', color: '#4B5563', lineHeight: 1.5 }}>
        ¿Está seguro de que desea dar de baja al empleado{' '}
        <strong>
          {empleado.nombres} {empleado.apellidos}
        </strong>{' '}
        (RUT: {formatearRutVisual(empleado.rut)})?
      </p>

      {estaEnTerrenoActivo ? (
        <ModalAlertBox
          variant="warning"
          role="alert"
          icon={<AlertTriangle size={20} />}
          title={`Acción Bloqueada: Funcionario en terreno activo (${estadoTexto})`}
        >
          El sistema impide la baja lógica de funcionarios que forman parte de una cuadrilla o patrulla
          desplegada en terreno. Para proceder, primero debe finalizarse o reasignarse la misión en curso.
        </ModalAlertBox>
      ) : (
        <ModalAlertBox variant="danger" title="Efectos de la baja lógica:">
          <ul style={{ margin: '0.35rem 0 0 1.25rem', padding: 0 }}>
            <li>El usuario no podrá volver a iniciar sesión en el sistema.</li>
            <li>Su estado operativo y disponibilidad territorial quedarán desactivados.</li>
            <li>Se conservará la integridad referencial de misiones e incidentes pasados.</li>
          </ul>
        </ModalAlertBox>
      )}
    </Modal>
  );
}
