'use client';

import React from 'react';
import { Package, Trash2, Pencil } from 'lucide-react';
import type { RecursoItem } from '@/types/recurso';
import { Modal, ModalFooterActions } from '@/components/common/modal';
import Button from '@/components/ui/Button';
import Chip from '@/components/ui/Chip';
import { formatearEstado } from '@/lib/utils/estadoUtils';
import { obtenerVarianteChipEstadoRecurso } from '@/lib/utils/chipVariants';
import RecursoDetalleResumen from './detalle/RecursoDetalleResumen';
import RecursoDetalleSpecs from './detalle/RecursoDetalleSpecs';
import RecursoDetalleUbicacion from './detalle/RecursoDetalleUbicacion';

interface RecursoDetalleModalProps {
  recurso: RecursoItem | null;
  onCerrar: () => void;
  onEditar?: (recurso: RecursoItem) => void;
  onEliminar?: (recurso: RecursoItem) => void;
  puedeEliminar?: boolean;
}

export default function RecursoDetalleModal({
  recurso,
  onCerrar,
  onEditar,
  onEliminar,
  puedeEliminar = false,
}: RecursoDetalleModalProps) {
  if (!recurso) return null;

  const tieneAccionesFooter = (puedeEliminar && Boolean(onEliminar)) || Boolean(onEditar);

  const footerActions = tieneAccionesFooter ? (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', gap: '12px', flexWrap: 'wrap' }}>
      <div>
        {puedeEliminar && onEliminar && (
          <Button
            type="button"
            variant="destructive"
            size="md"
            onClick={() => {
              onCerrar();
              onEliminar(recurso);
            }}
            icon={<Trash2 size={16} aria-hidden="true" />}
            iconPosition="left"
          >
            Dar de baja recurso
          </Button>
        )}
      </div>

      {onEditar && (
        <ModalFooterActions>
          <Button
            type="button"
            variant="primary"
            size="md"
            onClick={() => {
              onEditar(recurso);
              onCerrar();
            }}
            icon={<Pencil size={15} aria-hidden="true" />}
          >
            Editar Recurso
          </Button>
        </ModalFooterActions>
      )}
    </div>
  ) : undefined;

  return (
    <Modal
      isOpen={Boolean(recurso)}
      icon={<Package size={20} />}
      eyebrow={recurso.tipo}
      title="Ficha Técnica de Inventario"
      subtitle={recurso.nombre}
      headerBadges={
        <Chip variant={obtenerVarianteChipEstadoRecurso(recurso.estado)} size="sm">
          {formatearEstado(recurso.estado)}
        </Chip>
      }
      bodySurface="light"
      onClose={onCerrar}
      footerActions={footerActions}
      size="lg"
    >
      <RecursoDetalleResumen recurso={recurso} />
      <RecursoDetalleSpecs detalles={recurso.detalles} />
      <RecursoDetalleUbicacion
        latitud={recurso.latitud}
        longitud={recurso.longitud}
      />
    </Modal>
  );
}

