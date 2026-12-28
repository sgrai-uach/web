'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import Modal from '@/components/common/Modal';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import {
  construirTextoBusquedaRecurso,
  obtenerIdentificadorTecnicoRecurso,
} from '@/lib/utils/recursoSearch';
import Textarea from '@/components/ui/Textarea';
import InlineNotice from '@/components/ui/InlineNotice';
import { useOptionalToast } from '@/components/ui/Toast';
import { getRecursos } from '@/services/recursosService';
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
  type ItemRecursoSolicitadoPrevencion,
} from '@/types/evento-prevencion';
import type { RecursoItem } from '@/types/recurso';
import {
  Pencil,
  Calendar,
  Boxes,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import styles from './ModalEditarEventoPrevencion.module.css';

interface FilaRecursoEditForm {
  idTemporal: string;
  recursoId: string;
  cantidad: string;
}

export interface ModalEditarEventoPrevencionProps {
  isOpen: boolean;
  evento: EventoPrevencionListItemDTO | null;
  onClose: () => void;
  onSuccess?: (eventoActualizado: EventoPrevencionDTO) => void;
}

const ENTERO_POSITIVO_REGEX = /^\d+$/;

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

function normalizarRecursosParaComparar(
  recursos: Array<{ recursoId: string; cantidad: number }>
): string {
  return JSON.stringify(
    [...recursos]
      .filter((r) => r.recursoId)
      .sort((a, b) => a.recursoId.localeCompare(b.recursoId))
      .map((r) => ({ recursoId: r.recursoId, cantidad: r.cantidad }))
  );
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
  const [filasRecursos, setFilasRecursos] = useState<FilaRecursoEditForm[]>(() =>
    (evento?.recursos || []).map((rec, idx) => ({
      idTemporal: `rec-init-${rec.recursoId}-${idx}`,
      recursoId: rec.recursoId,
      cantidad: String(rec.cantidadAsignada),
    }))
  );

  const [inventario, setInventario] = useState<RecursoItem[]>([]);
  const [cargandoInventario, setCargandoInventario] = useState(Boolean(isOpen));

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [conflictoBloqueado, setConflictoBloqueado] = useState(false);
  const [errorServidor, setErrorServidor] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  // Cargar catálogo de recursos materiales desde bodega
  useEffect(() => {
    if (!isOpen) return;
    let activo = true;

    void (async () => {
      try {
        const res = await getRecursos({ pagina: 1, limite: 100 });
        if (activo && res?.data) {
          setInventario(res.data);
        }
      } catch {
        // Mantiene lista vacía si falla; los asignados siguen visibles con su nombre
      } finally {
        if (activo) setCargandoInventario(false);
      }
    })();

    return () => {
      activo = false;
    };
  }, [isOpen]);

  const opcionesInventario = useMemo(() => {
    const mapa = new Map<
      string,
      { id: string; nombre: string; stockInfo?: string; esIndividual: boolean; recurso?: RecursoItem }
    >();

    for (const item of inventario) {
      if (item.estado === 'NO_DISPONIBLE' || item.estado === 'EN_MANTENCION') {
        continue;
      }
      mapa.set(item.id, {
        id: item.id,
        nombre: item.nombre,
        stockInfo: `Disp: ${item.cantidadDisponible ?? 0}`,
        esIndividual: Boolean(item.esIndividual),
        recurso: item,
      });
    }

    if (evento?.recursos) {
      for (const rec of evento.recursos) {
        if (!mapa.has(rec.recursoId)) {
          const itemOriginal = inventario.find((i) => i.id === rec.recursoId);
          mapa.set(rec.recursoId, {
            id: rec.recursoId,
            nombre: rec.nombre,
            esIndividual: Boolean(itemOriginal?.esIndividual),
            recurso: itemOriginal,
          });
        }
      }
    }

    return Array.from(mapa.values());
  }, [inventario, evento]);

  const mapaOpcionesPorId = useMemo(() => {
    const map = new Map<string, { esIndividual: boolean }>();
    for (const op of opcionesInventario) {
      map.set(op.id, { esIndividual: op.esIndividual });
    }
    return map;
  }, [opcionesInventario]);

  if (!evento) return null;

  const bloqueadoPorEstado =
    evento.estado === 'COMPLETADA' ||
    evento.estado === 'CANCELADA' ||
    conflictoBloqueado;

  const limpiarErrorFila = (idx: number) => {
    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next.recursos;
      delete next[`recursos.${idx}.recursoId`];
      delete next[`recursos.${idx}.cantidad`];
      return next;
    });
  };

  const handleAgregarFilaRecurso = () => {
    if (bloqueadoPorEstado || isSubmitting) return;
    setFilasRecursos((prev) => [
      ...prev,
      {
        idTemporal: `rec-${Date.now()}-${Math.random()}`,
        recursoId: '',
        cantidad: '1',
      },
    ]);
    setErrorServidor(null);
  };

  const handleCambiarRecursoFila = (idx: number, idTemporal: string, recursoId: string) => {
    const info = mapaOpcionesPorId.get(recursoId);
    setFilasRecursos((prev) =>
      prev.map((fila) =>
        fila.idTemporal === idTemporal
          ? {
              ...fila,
              recursoId,
              cantidad: info?.esIndividual ? '1' : fila.cantidad,
            }
          : fila
      )
    );
    limpiarErrorFila(idx);
    setErrorServidor(null);
  };

  const handleCambiarCantidadFila = (idx: number, idTemporal: string, cantidad: string) => {
    setFilasRecursos((prev) =>
      prev.map((fila) => (fila.idTemporal === idTemporal ? { ...fila, cantidad } : fila))
    );
    limpiarErrorFila(idx);
    setErrorServidor(null);
  };

  const handleEliminarFilaRecurso = (idTemporal: string) => {
    if (bloqueadoPorEstado || isSubmitting) return;
    setFilasRecursos((prev) => prev.filter((fila) => fila.idTemporal !== idTemporal));
    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next.recursos;
      return next;
    });
    setErrorServidor(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingRef.current || isSubmitting || bloqueadoPorEstado) {
      return;
    }

    setErrorServidor(null);
    setFieldErrors({});

    const erroresFilas: Record<string, string> = {};
    for (let i = 0; i < filasRecursos.length; i++) {
      const fila = filasRecursos[i];
      if (!fila.recursoId) {
        erroresFilas[`recursos.${i}.recursoId`] = 'Seleccione un recurso material.';
      }
      const cantTrim = fila.cantidad.trim();
      if (!ENTERO_POSITIVO_REGEX.test(cantTrim) || Number(cantTrim) < 1) {
        erroresFilas[`recursos.${i}.cantidad`] =
          'Ingrese una cantidad entera mayor o igual a 1.';
      }
    }

    if (Object.keys(erroresFilas).length > 0) {
      setFieldErrors(erroresFilas);
      return;
    }

    const idsSeleccionados = filasRecursos.map((f) => f.recursoId);
    if (new Set(idsSeleccionados).size !== idsSeleccionados.length) {
      setFieldErrors({
        recursos:
          'No puede asignar el mismo recurso material más de una vez. Ajuste la cantidad en una sola fila.',
      });
      return;
    }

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

    const recursosActuales: ItemRecursoSolicitadoPrevencion[] = filasRecursos.map((f) => ({
      recursoId: f.recursoId,
      cantidad: Number(f.cantidad.trim()),
    }));
    const recursosIniciales = (evento.recursos || []).map((r) => ({
      recursoId: r.recursoId,
      cantidad: r.cantidadAsignada,
    }));

    if (
      normalizarRecursosParaComparar(recursosActuales) !==
      normalizarRecursosParaComparar(recursosIniciales)
    ) {
      payload.recursos = recursosActuales;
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

        <div className={styles.recursosHeader}>
          <div className={styles.sectionTitle} style={{ flex: 1, marginBottom: 0 }}>
            <Boxes size={16} />
            <span>Recursos Materiales Vinculados</span>
          </div>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={handleAgregarFilaRecurso}
            disabled={isSubmitting || bloqueadoPorEstado}
          >
            <Plus size={14} style={{ marginRight: '4px' }} />
            Agregar Recurso
          </Button>
        </div>

        {fieldErrors.recursos && (
          <span className={styles.fieldError}>{fieldErrors.recursos}</span>
        )}

        {filasRecursos.length === 0 ? (
          <div className={styles.emptyRecursos}>
            Sin recursos materiales asignados. Presione &quot;Agregar Recurso&quot; si requiere despachar insumos desde bodega.
          </div>
        ) : (
          <table className={styles.recursosTable}>
            <thead>
              <tr>
                <th>Recurso Material</th>
                <th style={{ width: '130px' }}>Cantidad</th>
                <th style={{ width: '64px', textAlign: 'center' }}>Quitar</th>
              </tr>
            </thead>
            <tbody>
              {filasRecursos.map((fila, idx) => {
                const esIndividual = Boolean(mapaOpcionesPorId.get(fila.recursoId)?.esIndividual);
                const errRecurso = fieldErrors[`recursos.${idx}.recursoId`];
                const errCantidad = fieldErrors[`recursos.${idx}.cantidad`];

                return (
                  <tr key={fila.idTemporal}>
                    <td>
                      <Select
                        aria-label="Recurso material"
                        searchable
                        searchPlaceholder="Buscar recurso por nombre, patente, serie o marca..."
                        value={fila.recursoId}
                        onChange={(e) =>
                          handleCambiarRecursoFila(idx, fila.idTemporal, e.target.value)
                        }
                        disabled={isSubmitting || cargandoInventario || bloqueadoPorEstado}
                        options={[
                          {
                            value: '',
                            label: cargandoInventario
                              ? 'Cargando inventario...'
                              : 'Seleccione un recurso...',
                          },
                          ...opcionesInventario.map((item) => {
                            const idTecnico = item.recurso
                              ? obtenerIdentificadorTecnicoRecurso(item.recurso)
                              : null;
                            const desc = [idTecnico, item.stockInfo].filter(Boolean).join(' · ');
                            return {
                              value: item.id,
                              label: item.nombre,
                              description: desc || undefined,
                              searchText: item.recurso
                                ? construirTextoBusquedaRecurso(item.recurso)
                                : item.nombre,
                            };
                          }),
                        ]}
                      />
                      {errRecurso && <span className={styles.rowError}>{errRecurso}</span>}
                    </td>
                    <td>
                      <input
                        aria-label="Cantidad de recurso"
                        type="text"
                        inputMode="numeric"
                        className={styles.cantidadInput}
                        value={esIndividual ? '1' : fila.cantidad}
                        onChange={(e) =>
                          handleCambiarCantidadFila(idx, fila.idTemporal, e.target.value)
                        }
                        disabled={isSubmitting || bloqueadoPorEstado || esIndividual}
                      />
                      {errCantidad && <span className={styles.rowError}>{errCantidad}</span>}
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEliminarFilaRecurso(fila.idTemporal)}
                        disabled={isSubmitting || bloqueadoPorEstado}
                        aria-label="Quitar recurso"
                      >
                        <Trash2 size={15} color="var(--color-danger, #D32F2F)" />
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </form>
    </Modal>
  );
};

export default ModalEditarEventoPrevencion;
