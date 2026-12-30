'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, ClipboardCheck, PackageCheck } from 'lucide-react';
import Modal, { ModalAlertBox, ModalFooterActions, ModalKeyValueGrid, ModalSectionCard, ModalSummaryBox } from '@/components/common/modal';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Textarea from '@/components/ui/Textarea';
import { useOptionalToast } from '@/components/ui/Toast';
import { cerrarEventoPrevencion, PrevencionServiceError } from '@/services/prevencionService';
import { cerrarEventoPrevencionSchema } from '@/lib/validations/eventoPrevencionSchema';
import { consolidarRecursosPorId } from '@/lib/utils/prevencionUtils';
import type {
  CerrarEventoPrevencionData,
  CerrarEventoPrevencionInputDTO,
  EventoPrevencionCierreResumen,
} from '@/types/evento-prevencion';
import styles from './ModalCerrarEventoPrevencion.module.css';

export interface ModalCerrarEventoPrevencionProps {
  isOpen: boolean;
  evento: EventoPrevencionCierreResumen;
  onClose: () => void;
  onSuccess: (resultado: CerrarEventoPrevencionData) => void;
  onConflictoEstado?: () => void;
  onNotFound?: () => void;
  userId?: string;
}

function construirConsumosIniciales(
  evento: EventoPrevencionCierreResumen
): Record<string, number> {
  const iniciales: Record<string, number> = {};
  for (const rec of consolidarRecursosPorId(evento.recursos ?? [])) {
    // Por defecto se restituye todo: el Encargado declara solo lo efectivamente consumido.
    iniciales[rec.recursoId] = 0;
  }
  return iniciales;
}

/**
 * Modal de cierre formal de un evento de prevención (H78).
 * Solicita el resumen de obras concluidas y el balance de consumo por recurso,
 * mostrando en tiempo real las unidades que se restituirán al inventario.
 */
export const ModalCerrarEventoPrevencion: React.FC<ModalCerrarEventoPrevencionProps> = ({
  isOpen,
  evento,
  onClose,
  onSuccess,
  onConflictoEstado,
  onNotFound,
  userId,
}) => {
  const toast = useOptionalToast();

  const [resumenCierre, setResumenCierre] = useState<string>('');
  const [consumosPorRecurso, setConsumosPorRecurso] = useState<Record<string, number>>(
    () => construirConsumosIniciales(evento)
  );
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [esConflictoEstado, setEsConflictoEstado] = useState<boolean>(false);
  const [esNotFound, setEsNotFound] = useState<boolean>(false);
  const [erroresCampos, setErroresCampos] = useState<Record<string, string>>({});
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null);
  const prevStateRef = useRef<{ isOpen: boolean; id: string }>({
    isOpen,
    id: evento.id,
  });

  useEffect(() => {
    const prev = prevStateRef.current;
    const debeReiniciar = isOpen && (!prev.isOpen || prev.id !== evento.id);
    prevStateRef.current = { isOpen, id: evento.id };

    if (!debeReiniciar) return;

    setResumenCierre('');
    setConsumosPorRecurso(construirConsumosIniciales(evento));
    setErroresCampos({});
    setErrorGeneral(null);
    setEsConflictoEstado(false);
    setEsNotFound(false);
  }, [isOpen, evento]);

  const recursos = useMemo(
    () => consolidarRecursosPorId(evento.recursos ?? []),
    [evento.recursos]
  );

  const resumenTotales = useMemo(() => {
    let asignado = 0;
    let consumido = 0;
    let devuelto = 0;

    for (const rec of recursos) {
      const consumoDeclarado = rec.esIndividual
        ? 0
        : (consumosPorRecurso[rec.recursoId] ?? 0);
      const cValido = Number.isFinite(consumoDeclarado)
        ? Math.max(0, Math.min(rec.cantidadAsignada, consumoDeclarado))
        : 0;
      asignado += rec.cantidadAsignada;
      consumido += cValido;
      devuelto += Math.max(0, rec.cantidadAsignada - cValido);
    }

    return { asignado, consumido, devuelto };
  }, [recursos, consumosPorRecurso]);

  const handleChangeConsumo = (recursoId: string, valorRaw: string) => {
    const parsed = valorRaw === '' ? 0 : Number.parseInt(valorRaw, 10);
    setConsumosPorRecurso((prev) => ({
      ...prev,
      [recursoId]: Number.isNaN(parsed) ? 0 : parsed,
    }));
    setErroresCampos((prev) => {
      if (!prev[`consumo_${recursoId}`]) return prev;
      const copia = { ...prev };
      delete copia[`consumo_${recursoId}`];
      return copia;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErroresCampos({});
    setErrorGeneral(null);

    const nuevosErrores: Record<string, string> = {};
    const consumosPayload: NonNullable<CerrarEventoPrevencionInputDTO['consumos']> = [];

    for (const rec of recursos) {
      const cantidadConsumida = rec.esIndividual
        ? 0
        : (consumosPorRecurso[rec.recursoId] ?? 0);
      if (!Number.isInteger(cantidadConsumida) || cantidadConsumida < 0) {
        nuevosErrores[`consumo_${rec.recursoId}`] =
          'La cantidad consumida debe ser un entero mayor o igual a 0.';
      } else if (cantidadConsumida > rec.cantidadAsignada) {
        nuevosErrores[`consumo_${rec.recursoId}`] =
          `No puede superar las ${rec.cantidadAsignada} unidades asignadas.`;
      } else {
        consumosPayload.push({
          recursoId: rec.recursoId,
          cantidadConsumida,
        });
      }
    }

    if (Object.keys(nuevosErrores).length > 0) {
      setErroresCampos(nuevosErrores);
      return;
    }

    const payload: CerrarEventoPrevencionInputDTO = {
      resumenCierre: resumenCierre.trim(),
      consumos: consumosPayload,
    };

    const validacion = cerrarEventoPrevencionSchema.safeParse(payload);
    if (!validacion.success) {
      const fieldErrs: Record<string, string> = {};
      for (const issue of validacion.error.issues) {
        if (issue.path[0] === 'consumos' && typeof issue.path[1] === 'number') {
          const item = consumosPayload[issue.path[1]];
          if (item && !fieldErrs[`consumo_${item.recursoId}`]) {
            fieldErrs[`consumo_${item.recursoId}`] = issue.message;
          }
          continue;
        }
        const pathKey = issue.path[0] ? String(issue.path[0]) : 'general';
        if (!fieldErrs[pathKey]) {
          fieldErrs[pathKey] = issue.message;
        }
      }
      setErroresCampos(fieldErrs);
      if (fieldErrs.general) {
        setErrorGeneral(fieldErrs.general);
      }
      return;
    }

    setIsSubmitting(true);
    try {
      const respuesta = await cerrarEventoPrevencion(
        evento.id,
        validacion.data,
        userId
      );

      const totalDevuelto = respuesta.data.recursosRestituidos.reduce(
        (acc, item) => acc + item.cantidadDevuelta,
        0
      );

      const detallesUnidades: string[] = [];
      const patrullasLiberadas =
        respuesta.data.patrullasLiberadas ??
        (respuesta.data.patrullaLiberada ? [respuesta.data.patrullaLiberada] : []);
      for (const patrulla of patrullasLiberadas) {
        detallesUnidades.push(
          `Patrulla "${patrulla.nombre}" liberada a Disponible.`
        );
      }
      for (const cuadrilla of respuesta.data.cuadrillasLiberadas) {
        detallesUnidades.push(`Cuadrilla "${cuadrilla.nombre}" liberada a Disponible.`);
      }

      toast?.showSuccess(
        `Evento ${evento.codigo} finalizado. Se restituyeron ${totalDevuelto} unidades al inventario.${
          detallesUnidades.length > 0 ? ` ${detallesUnidades.join(' ')}` : ''
        }`,
        'Mitigación Concluida'
      );

      onSuccess(respuesta.data);
      onClose();
    } catch (err: unknown) {
      if (err instanceof PrevencionServiceError) {
        if (err.fieldErrors && Object.keys(err.fieldErrors).length > 0) {
          const mapeados: Record<string, string> = {};
          for (const [clave, msg] of Object.entries(err.fieldErrors)) {
            const matchIdx = /^consumos\.(\d+)\./.exec(clave);
            if (matchIdx) {
              const idx = Number.parseInt(matchIdx[1], 10);
              const item = consumosPayload[idx];
              if (item) {
                mapeados[`consumo_${item.recursoId}`] = msg;
                continue;
              }
            }
            mapeados[clave] = msg;
          }
          setErroresCampos(mapeados);
        }
        if (err.statusCode === 409) {
          setEsConflictoEstado(true);
          onConflictoEstado?.();
        } else if (err.statusCode === 404) {
          setEsNotFound(true);
          onNotFound?.();
        }
        setErrorGeneral(err.message);
        toast?.showError(err.message, 'No se pudo finalizar la mitigación');
      } else {
        const msg =
          err instanceof Error
            ? err.message
            : 'Error inesperado al finalizar el evento de prevención.';
        setErrorGeneral(msg);
        toast?.showError(msg, 'Error');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      eyebrow={evento.codigo}
      title="Finalizar Mitigación del Evento Preventivo"
      subtitle={evento.nombre}
      tone="warning"
      bodySurface="light"
      onClose={onClose}
      onSubmit={handleSubmit}
      formNoValidate
      busy={isSubmitting}
      size="lg"
      footerActions={
        <ModalFooterActions>
          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Cancelar
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="md"
            disabled={isSubmitting || esConflictoEstado || esNotFound}
            icon={<CheckCircle2 size={15} />}
          >
            {isSubmitting ? 'Finalizando...' : 'Confirmar y Finalizar Mitigación'}
          </Button>
        </ModalFooterActions>
      }
    >
      <div className={styles.form}>
        <ModalSummaryBox title={`${evento.codigo} · ${evento.nombre}`}>
          <ModalKeyValueGrid
            columns="auto"
            items={[
              { label: 'Sector', value: evento.sector || 'Valdivia' },
              ...(evento.patrulla
                ? [
                    {
                      label: 'Patrulla asignada',
                      value: (
                        <span>
                          <strong>{evento.patrulla.nombre}</strong> (se liberará a DISPONIBLE)
                        </span>
                      ),
                    },
                  ]
                : []),
              ...(evento.cuadrilla
                ? [
                    {
                      label: 'Cuadrilla asignada',
                      value: (
                        <span>
                          <strong>{evento.cuadrilla.nombre}</strong> (se liberará a DISPONIBLE)
                        </span>
                      ),
                    },
                  ]
                : []),
            ]}
          />
        </ModalSummaryBox>

        <ModalAlertBox variant="info">
          Al confirmar, el evento pasará a estado <strong>Completada</strong>, las misiones
          preventivas se cerrarán con el hito <strong>Mitigación Concluida</strong>, las
          cuadrillas y patrullas volverán a <strong>Disponible</strong> y las herramientas no
          consumidas se restituirán automáticamente al inventario de bodega.
        </ModalAlertBox>

        {errorGeneral && <ModalAlertBox variant="danger" role="alert">{errorGeneral}</ModalAlertBox>}

        <ModalSectionCard
          title="Resumen de obras concluidas"
          icon={<ClipboardCheck size={16} aria-hidden="true" />}
          actions={
            <span className={styles.charCounter}>
              {resumenCierre.trim().length} / 2000 caracteres
            </span>
          }
        >
          <Textarea
            id="resumen-cierre-prevencion"
            aria-label="Resumen de obras concluidas"
            required
            rows={4}
            maxLength={2000}
            value={resumenCierre}
            onChange={(e) => setResumenCierre(e.target.value)}
            placeholder="Describe las faenas de mitigación completadas en el punto crítico (mínimo 10 caracteres)..."
            error={erroresCampos.resumenCierre}
            disabled={isSubmitting || esConflictoEstado || esNotFound}
          />
        </ModalSectionCard>

        <ModalSectionCard
          title="Balance de consumo y restitución de recursos"
          icon={<PackageCheck size={16} aria-hidden="true" />}
          badge={recursos.length}
        >
          <p className={styles.helperNote}>
            Indica cuántas unidades se consumieron o quedaron en terreno. La diferencia respecto
            a lo asignado se restituirá automáticamente al inventario disponible. Los activos
            individuales (vehículos, herramientas) se restituyen íntegros.
          </p>

          {recursos.length === 0 ? (
            <p className={styles.helperNote}>
              Este evento no registra herramientas ni insumos asignados.
            </p>
          ) : (
            <>
              <div className={styles.tableWrapper}>
                <table className={styles.consumosTable}>
                  <thead>
                    <tr>
                      <th>Herramienta / Insumo</th>
                      <th>Asignado</th>
                      <th>Consumido</th>
                      <th>A restituir</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recursos.map((rec) => {
                      const consumido = rec.esIndividual
                        ? 0
                        : (consumosPorRecurso[rec.recursoId] ?? 0);
                      const devuelto = Math.max(0, rec.cantidadAsignada - consumido);
                      const errorFila = erroresCampos[`consumo_${rec.recursoId}`];

                      return (
                        <tr key={rec.recursoId}>
                          <td>
                            <div>
                              {rec.nombre}
                              {rec.esIndividual && (
                                <span className={styles.activoTag}>Activo</span>
                              )}
                            </div>
                            {rec.esIndividual && (
                              <span className={styles.helperNote}>
                                Se restituye íntegro (no consumible)
                              </span>
                            )}
                            {errorFila && (
                              <span className={styles.errorText} role="alert">
                                {errorFila}
                              </span>
                            )}
                          </td>
                          <td>{rec.cantidadAsignada}</td>
                          <td style={{ width: '120px' }}>
                            <Input
                              aria-label={`Cantidad consumida de ${rec.nombre}`}
                              type="number"
                              min={0}
                              max={rec.esIndividual ? 0 : rec.cantidadAsignada}
                              step={1}
                              value={consumido}
                              onChange={(e) =>
                                handleChangeConsumo(rec.recursoId, e.target.value)
                              }
                              disabled={
                                isSubmitting ||
                                Boolean(rec.esIndividual) ||
                                esConflictoEstado ||
                                esNotFound
                              }
                            />
                          </td>
                          <td>
                            <span
                              className={`${styles.devolverBadge} ${
                                devuelto === 0 ? styles.devolverBadgeZero : ''
                              }`}
                            >
                              {devuelto} un.
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className={styles.summaryBar}>
                <span>
                  Total asignado: <strong>{resumenTotales.asignado}</strong> un.
                </span>
                <span>
                  Consumido: <strong>{resumenTotales.consumido}</strong> un.
                </span>
                <span>
                  A restituir a bodega: <strong>{resumenTotales.devuelto}</strong> un.
                </span>
              </div>
            </>
          )}
        </ModalSectionCard>
      </div>
    </Modal>
  );
};

export default ModalCerrarEventoPrevencion;
