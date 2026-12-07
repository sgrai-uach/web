'use client';

import React, { useState, useRef } from 'react';
import Modal from '@/components/common/Modal';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Textarea from '@/components/ui/Textarea';
import InlineNotice from '@/components/ui/InlineNotice';
import { useOptionalToast } from '@/components/ui/Toast';
import {
  editarEventoPrevencion,
  PrevencionServiceError,
} from '@/services/prevencionService';
import { editarEventoPrevencionSchema } from '@/lib/validations/eventoPrevencionSchema';
import { formatearEstado } from '@/lib/utils/estadoUtils';
import {
  PRIORIDADES_PREVENCION,
  type EventoPrevencionListItemDTO,
  type EventoPrevencionDTO,
  type PrioridadEventoPrevencion,
  type EditarEventoPrevencionPayload,
} from '@/types/evento-prevencion';
import {
  Pencil,
  Calendar,
  X,
} from 'lucide-react';
import styles from './ModalEditarEventoPrevencion.module.css';

export interface ModalEditarEventoPrevencionProps {
  isOpen: boolean;
  evento: EventoPrevencionListItemDTO | null;
  onClose: () => void;
  onSuccess?: (eventoActualizado: EventoPrevencionDTO) => void;
}

/**
 * Convierte una fecha ISO 8601 a valor compatible con <input type="datetime-local">
 * en la zona horaria local del navegador (YYYY-MM-DDTHH:mm).
 */
function isoToLocalDatetimeInput(isoString?: string | null): string {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

export const ModalEditarEventoPrevencion: React.FC<ModalEditarEventoPrevencionProps> = ({
  isOpen,
  evento,
  onClose,
  onSuccess,
}) => {
  const toast = useOptionalToast();
  const submittingRef = useRef(false);

  const [nombre, setNombre] = useState(() => evento?.nombre || '');
  const [prioridad, setPrioridad] = useState<PrioridadEventoPrevencion>(
    () => evento?.prioridad || 'MEDIA'
  );
  const [descripcion, setDescripcion] = useState(() => evento?.descripcion || '');
  const [fechaEstimadaFinLocal, setFechaEstimadaFinLocal] = useState(() =>
    isoToLocalDatetimeInput(evento?.fechaEstimadaFin)
  );

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [conflictoBloqueado, setConflictoBloqueado] = useState(false);
  const [errorServidor, setErrorServidor] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  if (!evento) return null;

  const bloqueadoPorEstado =
    evento.estado === 'COMPLETADA' ||
    evento.estado === 'CANCELADA' ||
    conflictoBloqueado;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingRef.current || isSubmitting || bloqueadoPorEstado) {
      return;
    }

    setErrorServidor(null);
    setFieldErrors({});

    const payload: EditarEventoPrevencionPayload = {};

    const nombreTrim = nombre.trim();
    if (nombreTrim !== (evento.nombre || '')) {
      payload.nombre = nombreTrim;
    }

    if (prioridad !== evento.prioridad) {
      payload.prioridad = prioridad;
    }

    const descTrim = descripcion.trim();
    if (descTrim !== (evento.descripcion || '').trim()) {
      payload.descripcion = descTrim;
    }

    const fechaInicialLocal = isoToLocalDatetimeInput(evento.fechaEstimadaFin);
    if (fechaEstimadaFinLocal !== fechaInicialLocal) {
      if (!fechaEstimadaFinLocal) {
        payload.fechaEstimadaFin = null;
      } else {
        const parsedDate = new Date(fechaEstimadaFinLocal);
        if (Number.isNaN(parsedDate.getTime())) {
          setFieldErrors({ fechaEstimadaFin: 'Ingrese una fecha y hora válida.' });
          return;
        }
        payload.fechaEstimadaFin = parsedDate.toISOString();
      }
    }

    const validacion = editarEventoPrevencionSchema.safeParse(payload);
    if (!validacion.success) {
      const nuevosErrores: Record<string, string> = {};
      let mensajeGeneral: string | null = null;

      for (const issue of validacion.error.issues) {
        const pathKey = issue.path.length > 0 ? issue.path.map(String).join('.') : null;
        if (pathKey) {
          nuevosErrores[pathKey] = issue.message;
        } else {
          mensajeGeneral = issue.message;
        }
      }

      setFieldErrors(nuevosErrores);
      if (mensajeGeneral) {
        setErrorServidor(mensajeGeneral);
      }
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);
    try {
      const actualizado = await editarEventoPrevencion(evento.id, validacion.data);
      toast?.showToast({
        type: 'success',
        message: `Evento preventivo ${actualizado.codigo || evento.codigo} actualizado exitosamente.`,
      });
      onSuccess?.(actualizado);
      onClose();
    } catch (err: unknown) {
      if (err instanceof PrevencionServiceError) {
        setErrorServidor(err.message);
        if (err.statusCode === 409 && err.tipoConflicto === 'ESTADO_BLOQUEADO') {
          setConflictoBloqueado(true);
        }
        if (err.fieldErrors) {
          setFieldErrors(err.fieldErrors);
        }
      } else {
        setErrorServidor(
          err instanceof Error
            ? err.message
            : 'Error inesperado al actualizar el evento de prevención.'
        );
      }
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      title={`Editar Preventivo — ${evento.codigo}`}
      onClose={isSubmitting ? () => {} : onClose}
      maxWidth="720px"
      actions={
        <div className={styles.actionsFooter}>
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Cancelar
          </Button>
          <Button
            type="submit"
            form="form-editar-evento-prevencion"
            variant="primary"
            disabled={isSubmitting || bloqueadoPorEstado}
          >
            {isSubmitting ? 'Guardando cambios...' : 'Guardar Cambios'}
          </Button>
        </div>
      }
    >
      <form
        id="form-editar-evento-prevencion"
        onSubmit={handleSubmit}
        className={styles.formContainer}
        noValidate
      >
        <div className={styles.bannerResumen}>
          <span className={styles.bannerCodigo}>
            Código: {evento.codigo}
          </span>
          <span className={styles.bannerEstado}>
            Estado actual: {formatearEstado(evento.estado)}
          </span>
        </div>

        {errorServidor && (
          <InlineNotice variant="error">
            {errorServidor}
          </InlineNotice>
        )}

        <div className={styles.sectionTitle}>
          <Pencil size={16} />
          <span>Planificación y Prioridad Territorial</span>
        </div>

        <div className={styles.gridTwoCols}>
          <Input
            id="edit-prevencion-nombre"
            label="Nombre del Evento Preventivo"
            value={nombre}
            onChange={(e) => {
              setNombre(e.target.value);
              setFieldErrors((prev) => ({ ...prev, nombre: '' }));
              setErrorServidor(null);
            }}
            error={fieldErrors.nombre}
            disabled={isSubmitting || bloqueadoPorEstado}
            required
          />

          <Select
            id="edit-prevencion-prioridad"
            label="Prioridad Operativa"
            value={prioridad}
            onChange={(e) => {
              setPrioridad(e.target.value as PrioridadEventoPrevencion);
              setFieldErrors((prev) => ({ ...prev, prioridad: '' }));
              setErrorServidor(null);
            }}
            options={PRIORIDADES_PREVENCION.map((p) => ({
              value: p.valor,
              label: p.label,
            }))}
            error={fieldErrors.prioridad}
            disabled={isSubmitting || bloqueadoPorEstado}
          />
        </div>

        <Textarea
          id="edit-prevencion-descripcion"
          label="Descripción de Tareas Planificadas"
          value={descripcion}
          onChange={(e) => {
            setDescripcion(e.target.value);
            setFieldErrors((prev) => ({ ...prev, descripcion: '' }));
            setErrorServidor(null);
          }}
          rows={4}
          error={fieldErrors.descripcion}
          disabled={isSubmitting || bloqueadoPorEstado}
          required
        />

        <div className={styles.sectionTitle}>
          <Calendar size={16} />
          <span>Fecha Estimada de Finalización</span>
        </div>

        <div className={styles.fieldGroup}>
          <label htmlFor="edit-prevencion-fecha-fin" className={styles.fieldLabel}>
            Fecha y hora estimada de término (opcional)
          </label>
          <div className={styles.dateInputRow}>
            <input
              id="edit-prevencion-fecha-fin"
              type="datetime-local"
              className={styles.dateInput}
              value={fechaEstimadaFinLocal}
              onChange={(e) => {
                setFechaEstimadaFinLocal(e.target.value);
                setFieldErrors((prev) => ({ ...prev, fechaEstimadaFin: '' }));
                setErrorServidor(null);
              }}
              disabled={isSubmitting || bloqueadoPorEstado}
            />
            {fechaEstimadaFinLocal && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setFechaEstimadaFinLocal('');
                  setFieldErrors((prev) => ({ ...prev, fechaEstimadaFin: '' }));
                }}
                disabled={isSubmitting || bloqueadoPorEstado}
                aria-label="Limpiar fecha estimada de finalización"
              >
                <X size={14} style={{ marginRight: '4px' }} />
                Limpiar
              </Button>
            )}
          </div>
          {fieldErrors.fechaEstimadaFin ? (
            <span className={styles.fieldError}>{fieldErrors.fechaEstimadaFin}</span>
          ) : (
            <span className={styles.fieldHint}>
              Se enviará en formato estándar UTC (ISO 8601) o vacío para despejar la fecha.
            </span>
          )}
        </div>

        <InlineNotice variant="info">
          La asignación y ajuste de recursos materiales se gestiona desde el flujo de misión y patrulla (<strong>HU-33</strong>, opción <strong>Asignar</strong> en el listado o detalle del evento).
        </InlineNotice>
      </form>
    </Modal>
  );
};

export default ModalEditarEventoPrevencion;
