'use client';

import React, { useMemo, useState } from 'react';
import Modal from '@/components/common/Modal';
import Button from '@/components/ui/Button';
import Chip from '@/components/ui/Chip';
import InlineNotice from '@/components/ui/InlineNotice';
import { useOptionalToast } from '@/components/ui/Toast';
import { CheckCircle2 } from 'lucide-react';
import {
  resolverIncidente,
  type MisionAbiertaResolucion,
  type ResolucionIncidenteData,
} from '@/services/incidentesService';

export interface MisionResolubleResumen {
  id: string;
  codigo: string;
  estado: string;
  tipoMision: string;
}

export interface IncidenteResoluble {
  id: string;
  codigo: string;
  direccion?: string | null;
  misiones?: MisionResolubleResumen[];
}

export interface ModalResolverIncidenteProps {
  isOpen: boolean;
  onClose: () => void;
  incidente: IncidenteResoluble | null;
  onSuccess: (data: ResolucionIncidenteData) => void;
  onConflicto?: (misionesAbiertas: MisionAbiertaResolucion[], mensaje: string) => void;
}

const ESTADOS_MISION_CERRADA = new Set(['COMPLETADA', 'CANCELADA']);

/**
 * HU-86 - Modal compartido de confirmación para declarar un incidente como RESUELTO.
 *
 * Se utiliza tanto desde la acción rápida de la tarjeta Kanban como desde el
 * drawer de detalle. El backend es la autoridad final: si existen misiones
 * abiertas, responde 409 y el modal muestra el detalle devuelto.
 */
export const ModalResolverIncidente: React.FC<ModalResolverIncidenteProps> = ({
  isOpen,
  onClose,
  incidente,
  onSuccess,
  onConflicto,
}) => {
  const toast = useOptionalToast();
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [misionesAbiertas, setMisionesAbiertas] = useState<MisionAbiertaResolucion[]>([]);

  const handleClose = () => {
    if (enviando) return;
    setError(null);
    setMisionesAbiertas([]);
    onClose();
  };

  const misionesCerradas = useMemo(
    () =>
      (incidente?.misiones ?? []).filter((mision) =>
        ESTADOS_MISION_CERRADA.has(String(mision.estado).toUpperCase())
      ),
    [incidente]
  );

  const misionesActivas = useMemo(
    () =>
      (incidente?.misiones ?? []).filter(
        (mision) => !ESTADOS_MISION_CERRADA.has(String(mision.estado).toUpperCase())
      ),
    [incidente]
  );

  const misionesAbiertasMostradas =
    misionesAbiertas.length > 0 ? misionesAbiertas : misionesActivas;

  const handleConfirmar = async () => {
    if (!incidente || enviando) return;

    setEnviando(true);
    setError(null);
    setMisionesAbiertas([]);

    const resultado = await resolverIncidente(incidente.id);
    setEnviando(false);

    if (resultado.exito && resultado.datos) {
      toast?.showSuccess(
        `El incidente ${resultado.datos.codigo} fue declarado Resuelto y archivado en las estadísticas comunales.`,
        'Incidente Resuelto',
        {
          icon: 'incidente',
          codeBadge: resultado.datos.codigo,
          dedupKey: `resolucion-incidente:${resultado.datos.id}`,
          details: [
            {
              label: 'Fecha de cierre',
              value: new Date(resultado.datos.fechaCierre).toLocaleString('es-CL'),
            },
          ],
        }
      );
      setError(null);
      setMisionesAbiertas([]);
      onSuccess(resultado.datos);
      onClose();
      return;
    }

    const mensaje =
      resultado.mensaje || 'No fue posible declarar el incidente como Resuelto.';
    setError(mensaje);

    const abiertas = resultado.misionesAbiertas ?? [];
    if (abiertas.length > 0) {
      setMisionesAbiertas(abiertas);
      toast?.showWarning(mensaje, 'Resolución rechazada', {
        icon: 'incidente',
        codeBadge: incidente.codigo,
        dedupKey: `resolucion-conflicto:${incidente.id}:${abiertas
          .map((mision) => mision.codigo)
          .join('-')}`,
        details: abiertas.map((mision) => ({
          label: mision.codigo,
          value: mision.estado,
        })),
      });
    }

    onConflicto?.(abiertas, mensaje);
  };

  return (
    <Modal
      isOpen={isOpen}
      title="Declarar incidente como Resuelto"
      onClose={handleClose}
      actions={
        <>
          <Button variant="outline" onClick={handleClose} disabled={enviando}>
            Cancelar
          </Button>
          <Button
            variant="primary"
            onClick={handleConfirmar}
            loading={enviando}
            disabled={!incidente || enviando}
            icon={<CheckCircle2 size={16} />}
          >
            Confirmar y Resolver
          </Button>
        </>
      }
    >
      {incidente && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <div>
            <strong style={{ fontSize: '1rem', color: 'var(--color-primary-teal-dark, #14505A)' }}>
              {incidente.codigo}
            </strong>
            {incidente.direccion && (
              <p
                style={{
                  margin: '0.25rem 0 0',
                  fontSize: '0.8125rem',
                  color: 'var(--color-text-muted, #5F676E)',
                }}
              >
                {incidente.direccion}
              </p>
            )}
          </div>

          <p style={{ margin: 0, fontSize: '0.875rem', lineHeight: 1.45 }}>
            Esta acción cerrará el ciclo operativo del incidente, registrará la fecha de
            cierre y lo archivará en las estadísticas comunales. No podrá revertirse desde
            el tablero.
          </p>

          <InlineNotice variant="info" title="Validación previa">
            El sistema verificará que todas las misiones tácticas estén en estado{' '}
            <strong>COMPLETADA</strong> o <strong>CANCELADA</strong>. Si existe una misión
            abierta, la resolución será rechazada con <strong>409 Conflict</strong>.
          </InlineNotice>

          {misionesCerradas.length > 0 && (
            <div>
              <span
                style={{
                  display: 'block',
                  marginBottom: '0.35rem',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  color: 'var(--color-text-muted, #5F676E)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.02em',
                }}
              >
                Misiones cerradas ({misionesCerradas.length})
              </span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                {misionesCerradas.map((mision) => (
                  <Chip
                    key={mision.id}
                    variant="success"
                    size="sm"
                    icon={<CheckCircle2 size={11} />}
                  >
                    {mision.codigo} · {mision.estado}
                  </Chip>
                ))}
              </div>
            </div>
          )}

          {misionesAbiertasMostradas.length > 0 && (
            <InlineNotice variant="warning" title="Misiones abiertas">
              <ul style={{ margin: '0.25rem 0 0', paddingLeft: '1.1rem' }}>
                {misionesAbiertasMostradas.map((mision) => (
                  <li key={mision.id}>
                    {mision.codigo} — {mision.estado}
                  </li>
                ))}
              </ul>
            </InlineNotice>
          )}

          {error && (
            <InlineNotice variant="error" title="No se pudo resolver el incidente">
              {error}
            </InlineNotice>
          )}
        </div>
      )}
    </Modal>
  );
};

export default ModalResolverIncidente;
