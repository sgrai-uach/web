'use client';

import React, { useState, useCallback } from 'react';
import { Trash2, AlertTriangle, AlertCircle, ShieldAlert, Package, Truck } from 'lucide-react';
import {
  Modal,
  ModalSummaryBox,
  ModalAlertBox,
  ModalKeyValueGrid,
  ModalFooterActions,
} from '@/components/common/modal';
import Chip from '@/components/ui/Chip';
import Button from '@/components/ui/Button';
import type { RecursoItem } from '@/types/recurso';
import { eliminarRecurso, RecursoServiceError } from '@/services/recursosService';

export interface RecursoEliminarModalProps {
  isOpen: boolean;
  recurso: RecursoItem | null;
  usuarioActivoId: string;
  onCerrar: () => void;
  onEliminacionExitosa: (recurso: RecursoItem) => void;
}

export default function RecursoEliminarModal({
  isOpen,
  recurso,
  usuarioActivoId,
  onCerrar,
  onEliminacionExitosa,
}: RecursoEliminarModalProps) {
  const [eliminando, setEliminando] = useState(false);
  const [errorMensaje, setErrorMensaje] = useState<string | null>(null);
  const [esConflictoOperativo, setEsConflictoOperativo] = useState(false);

  const handleCerrar = useCallback(() => {
    if (eliminando) return;
    setErrorMensaje(null);
    setEsConflictoOperativo(false);
    setEliminando(false);
    onCerrar();
  }, [eliminando, onCerrar]);

  if (!isOpen || !recurso) {
    return null;
  }

  const handleConfirmarEliminacion = async () => {
    setEliminando(true);
    setErrorMensaje(null);
    setEsConflictoOperativo(false);

    try {
      await eliminarRecurso(recurso.id, usuarioActivoId);
      onEliminacionExitosa(recurso);
      handleCerrar();
    } catch (err: unknown) {
      if (err instanceof RecursoServiceError) {
        const status = err.apiError.statusCode;
        if (status === 409) {
          setEsConflictoOperativo(true);
          setErrorMensaje(
            err.apiError.message ||
              `El recurso "${recurso.nombre}" tiene unidades actualmente desplegadas en terreno o misiones activas y no puede ser dado de baja.`
          );
        } else if (status === 403) {
          setErrorMensaje('Acceso denegado: Se requiere perfil de Administrador para dar de baja recursos.');
        } else if (status === 404) {
          setErrorMensaje('El recurso ya no existe o fue dado de baja previamente.');
        } else {
          setErrorMensaje(err.apiError.message || 'Error al procesar la baja del recurso.');
        }
      } else if (err instanceof Error) {
        setErrorMensaje(err.message);
      } else {
        setErrorMensaje('Ocurrió un error inesperado al procesar la solicitud.');
      }
    } finally {
      setEliminando(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleCerrar}
      size="md"
      tone="danger"
      icon={<Trash2 size={20} />}
      title="Confirmar Baja de Recurso"
      titleId="modal-eliminar-recurso-titulo"
      busy={eliminando}
      closeButtonLabel="Cerrar modal"
      footerActions={
        <ModalFooterActions>
          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={handleCerrar}
            disabled={eliminando}
          >
            {esConflictoOperativo ? 'Entendido / Cerrar' : 'Cancelar'}
          </Button>

          {!esConflictoOperativo && (
            <Button
              type="button"
              variant="destructive"
              size="md"
              onClick={handleConfirmarEliminacion}
              loading={eliminando}
              disabled={eliminando}
              icon={<Trash2 size={16} aria-hidden="true" />}
              iconPosition="left"
            >
              Sí, dar de baja recurso
            </Button>
          )}
        </ModalFooterActions>
      }
    >
      <p style={{ margin: 0, lineHeight: 1.5 }}>
        ¿Está seguro de que desea dar de baja el siguiente recurso del inventario operativo municipal?
      </p>

      <ModalSummaryBox
        title={recurso.nombre}
        badges={
          <Chip
            variant={recurso.esIndividual ? 'info' : 'neutral'}
            size="sm"
            icon={
              recurso.esIndividual ? (
                <Truck size={12} aria-hidden="true" />
              ) : (
                <Package size={12} aria-hidden="true" />
              )
            }
          >
            {recurso.tipo}
          </Chip>
        }
      >
        <ModalKeyValueGrid
          columns="auto"
          items={[
            { label: 'Stock total', value: recurso.cantidadInventario },
            { label: 'Disponibles', value: recurso.cantidadDisponible },
            { label: 'En uso en terreno', value: recurso.cantidadEnUso },
            {
              label: 'Procedencia',
              value: recurso.cuadrante ? recurso.cuadrante.nombre : 'Reserva Central',
              fullWidth: true,
            },
          ]}
        />
      </ModalSummaryBox>

      <ModalAlertBox
        variant="warning"
        icon={<ShieldAlert size={18} aria-hidden="true" />}
      >
        El recurso se retirará del inventario activo. El historial de misiones pasadas e incidentes asociados se mantendrá para auditoría y trazabilidad SENAPRED.
      </ModalAlertBox>

      {errorMensaje && (
        <ModalAlertBox
          variant="danger"
          role="alert"
          icon={
            esConflictoOperativo ? (
              <AlertTriangle size={20} aria-hidden="true" />
            ) : (
              <AlertCircle size={20} aria-hidden="true" />
            )
          }
          title={
            esConflictoOperativo
              ? 'Bloqueo Operativo (Recurso en uso):'
              : 'Error al dar de baja:'
          }
        >
          {errorMensaje}
        </ModalAlertBox>
      )}
    </Modal>
  );
}
