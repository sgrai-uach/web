'use client';

import React, { useState, useCallback } from 'react';
import {
  Trash2,
  AlertTriangle,
  Truck,
} from 'lucide-react';
import {
  Modal,
  ModalAlertBox,
  ModalSummaryBox,
  ModalSectionCard,
  ModalKeyValueGrid,
  ModalFooterActions,
} from '@/components/common/modal';
import Button from '@/components/ui/Button';
import Chip from '@/components/ui/Chip';
import { patrullasService } from '@/services/patrullasService';
import { formatearEstado } from '@/lib/utils/estadoUtils';
import type { PatrullaVerificadoraDTO } from '@/types/patrullas';
import styles from './PatrullaDesactivarModal.module.css';

export interface PatrullaDesactivarModalProps {
  isOpen: boolean;
  patrulla: PatrullaVerificadoraDTO | null;
  usuarioActivoId?: string;
  onClose: () => void;
  onPatrullaDesactivada: (patrulla: PatrullaVerificadoraDTO) => void;
}

export const PatrullaDesactivarModal: React.FC<PatrullaDesactivarModalProps> = ({
  isOpen,
  patrulla,
  usuarioActivoId,
  onClose,
  onPatrullaDesactivada,
}) => {
  const [desactivando, setDesactivando] = useState(false);
  const [errorMensaje, setErrorMensaje] = useState<string | null>(null);
  const [esConflicto, setEsConflicto] = useState(false);
  const [esNotFound, setEsNotFound] = useState(false);

  const patrullaIdActual = isOpen && patrulla?.id ? patrulla.id : null;
  const [prevPatrullaId, setPrevPatrullaId] = useState<string | null>(patrullaIdActual);

  // Limpieza reactiva durante el render al cambiar de patrulla o visibilidad (BUG-H85-WEB-05)
  if (patrullaIdActual !== prevPatrullaId) {
    setPrevPatrullaId(patrullaIdActual);
    setErrorMensaje(null);
    setEsConflicto(false);
    setEsNotFound(false);
  }

  const handleCerrar = useCallback(() => {
    if (desactivando) return;
    setErrorMensaje(null);
    setEsConflicto(false);
    setEsNotFound(false);
    onClose();
  }, [desactivando, onClose]);

  if (!isOpen || !patrulla) {
    return null;
  }

  const estaBloqueadaPorOperacion =
    patrulla.estado !== 'DISPONIBLE' || Boolean(patrulla.misionActiva);

  const cantIntegrantes = patrulla.integrantes?.length || 0;
  const tieneVehiculo = Boolean(patrulla.vehiculo?.nombre);

  const handleConfirmarDesactivacion = async () => {
    if (estaBloqueadaPorOperacion || esConflicto || esNotFound) return;

    setDesactivando(true);
    setErrorMensaje(null);
    setEsConflicto(false);
    setEsNotFound(false);

    try {
      const res = await patrullasService.desactivar(patrulla.id, usuarioActivoId);

      if (res.exito) {
        onPatrullaDesactivada(patrulla);
        handleCerrar();
      } else {
        if (res.esConflicto) {
          setEsConflicto(true);
          setErrorMensaje(
            res.mensaje ||
              'No es posible desactivar la patrulla mientras se encuentre en verificación o con misiones activas.'
          );
        } else if (res.codigoError === 404) {
          setEsNotFound(true);
          setErrorMensaje(
            res.mensaje ||
              'La patrulla verificadora solicitada ya fue dada de baja o no existe en el registro comunal.'
          );
        } else if (res.esForbidden) {
          setErrorMensaje(
            res.mensaje ||
              'No cuenta con los privilegios requeridos (recursos:eliminar) para desactivar patrullas.'
          );
        } else if (res.esNoAutorizado) {
          setErrorMensaje(
            res.mensaje ||
              'Sesión no autorizada o expirada. Por favor, vuelva a iniciar sesión.'
          );
        } else {
          setErrorMensaje(res.mensaje || 'Error al procesar la baja lógica de la patrulla.');
        }
      }
    } catch {
      setErrorMensaje('Ocurrió un error de conexión al comunicarse con el servidor municipal.');
    } finally {
      setDesactivando(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleCerrar}
      size="md"
      bodySurface="light"
      tone="danger"
      icon={<Trash2 size={20} />}
      title="Desactivar Patrulla Verificadora"
      titleId="modal-desactivar-patrulla-titulo"
      testId="patrulla-desactivar-modal"
      busy={desactivando}
      closeButtonLabel="Cerrar modal de desactivación"
      footerActions={
        <ModalFooterActions>
          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={handleCerrar}
            disabled={desactivando}
            data-testid="btn-cancelar-desactivar-patrulla"
          >
            Cancelar
          </Button>

          <Button
            type="button"
            variant="destructive"
            size="md"
            onClick={handleConfirmarDesactivacion}
            disabled={desactivando || estaBloqueadaPorOperacion || esConflicto || esNotFound}
            loading={desactivando}
            icon={<Trash2 size={16} />}
            data-testid="btn-confirmar-desactivar-patrulla"
          >
            {desactivando ? 'Desactivando...' : 'Sí, Desactivar Patrulla'}
          </Button>
        </ModalFooterActions>
      }
    >
      {/* Advertencia principal de baja lógica */}
      <ModalAlertBox
        variant="danger"
        icon={<AlertTriangle size={18} aria-hidden="true" />}
        title="Baja Lógica de Unidad Operativa:"
      >
        Al desactivar esta patrulla verificadora, se marcará como no disponible y se impedirá su selección para nuevos despachos o asignaciones en terreno.
      </ModalAlertBox>

      {/* Bloqueo preventivo en interfaz si se encuentra en operación */}
      {estaBloqueadaPorOperacion && (
        <ModalAlertBox
          variant="warning"
          testId="bloqueo-operativo-alerta"
          icon={<AlertTriangle size={18} aria-hidden="true" />}
          title="Acción Bloqueada por Estado Operativo:"
        >
          La patrulla se encuentra actualmente en estado <em>{formatearEstado(patrulla.estado)}</em>
          {patrulla.misionActiva?.codigo
            ? ` atendiendo la misión ${patrulla.misionActiva.codigo}`
            : ''}
          . Debe finalizar o liberar la misión activa en el Centro de Mando antes de darla de baja.
        </ModalAlertBox>
      )}

      {/* Mensaje de error / conflicto retornado por el backend */}
      {errorMensaje && (
        <ModalAlertBox
          variant={esConflicto ? 'warning' : 'danger'}
          role="alert"
          title={esConflicto ? 'Conflicto Operativo (HTTP 409)' : 'Error de Solicitud'}
          action={
            <Button type="button" variant="ghost" size="sm" onClick={() => setErrorMensaje(null)}>
              Ocultar
            </Button>
          }
        >
          {errorMensaje}
        </ModalAlertBox>
      )}

      {/* Ficha Resumen de la Patrulla */}
      <ModalSummaryBox
        title={patrulla.nombre}
        badges={
          patrulla.codigo ? (
            <Chip variant="neutral" size="sm">
              {patrulla.codigo}
            </Chip>
          ) : undefined
        }
        ariaLabel="Resumen de la patrulla a dar de baja"
      >
        <ModalKeyValueGrid
          items={[
            {
              label: 'Cuadrante',
              value: patrulla.cuadrante?.nombre || 'Sin cuadrante asignado',
            },
            {
              label: 'Funcionario Líder',
              value: patrulla.lider?.nombre || 'Sin funcionario líder asignado',
            },
          ]}
        />
      </ModalSummaryBox>

      {/* Liberación Inmediata de Recursos */}
      <ModalSectionCard
        title="Liberación Inmediata al Inventario Comunal"
        icon={<Truck size={16} />}
        accent="teal"
        ariaLabel="Liberación inmediata de recursos"
      >
        <ul className={styles.liberacionList}>
          <li>
            <strong>Vehículo institucional:</strong>{' '}
            {tieneVehiculo
              ? `${patrulla.vehiculo?.nombre} quedará liberado a disponibilidad inmediata.`
              : 'Sin vehículo asignado (no aplica liberación).'}
          </li>
          <li>
            <strong>Dotación de personal:</strong>{' '}
            {cantIntegrantes > 0
              ? `${cantIntegrantes} ${
                  cantIntegrantes === 1 ? 'funcionario quedará liberado' : 'funcionarios quedarán liberados'
                } a disponibilidad en el inventario municipal.`
              : 'Sin integrantes adicionales asignados.'}
          </li>
        </ul>
      </ModalSectionCard>

      {/* Nota de Auditoría Resumida SENAPRED (§3.7) */}
      <ModalAlertBox variant="neutral">
        <strong>Auditoría:</strong> Se preserva el historial de reportes técnicos y misiones para fines de auditoría SENAPRED.
      </ModalAlertBox>
    </Modal>
  );
};

export default PatrullaDesactivarModal;
