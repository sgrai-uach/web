'use client';

import React from 'react';
import { AlertTriangle, Trash2, AlertCircle } from 'lucide-react';
import type { PuntoCriticoItem } from '@/types/puntoCritico';
import Modal, { ModalAlertBox, ModalFooterActions, ModalKeyValueGrid, ModalSummaryBox } from '@/components/common/modal';
import Button from '@/components/ui/Button';

interface PuntoCriticoEliminarModalProps {
  punto: PuntoCriticoItem | null;
  isOpen: boolean;
  isSubmitting: boolean;
  errorBloqueo?: string | null;
  onClose: () => void;
  onConfirm: () => void;
}

export default function PuntoCriticoEliminarModal({
  punto,
  isOpen,
  isSubmitting,
  errorBloqueo,
  onClose,
  onConfirm,
}: PuntoCriticoEliminarModalProps) {
  if (!isOpen || !punto) return null;

  const footerActions = (
    <ModalFooterActions>
      <Button
        type="button"
        variant="secondary"
        onClick={onClose}
        disabled={isSubmitting}
      >
        Cancelar
      </Button>

      <Button
        type="button"
        variant="destructive"
        onClick={onConfirm}
        loading={isSubmitting}
        disabled={isSubmitting}
        icon={<Trash2 size={15} aria-hidden="true" />}
      >
        {isSubmitting ? 'Eliminando...' : 'Eliminar Punto Crítico'}
      </Button>
    </ModalFooterActions>
  );

  return (
    <Modal
      isOpen={isOpen}
      eyebrow={punto.codigo}
      title="Eliminar Punto Crítico"
      subtitle={punto.nombre}
      tone="danger"
      onClose={onClose}
      footerActions={footerActions}
      size="md"
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {/* Advertencia institucional sobre borrado lógico */}
        <ModalAlertBox
          variant="warning"
          icon={<AlertTriangle size={20} aria-hidden="true" />}
          title="¿Está seguro de eliminar este punto crítico?"
        >
          El punto dejará de estar visible en el mapa operativo y en el catálogo activo, pero se conservará su historial de intervenciones preventivas para auditoría institucional (SENAPRED).
        </ModalAlertBox>

        {/* Mensaje de Bloqueo por Misiones Activas (Error 409 Conflict) */}
        {errorBloqueo && (
          <ModalAlertBox
            variant="danger"
            role="alert"
            icon={<AlertCircle size={18} aria-hidden="true" />}
            title="Acción Bloqueada:"
          >
            {errorBloqueo}
          </ModalAlertBox>
        )}

        {/* Resumen del punto crítico seleccionado */}
        <ModalSummaryBox title={`${punto.codigo} · ${punto.nombre}`}>
          {punto.descripcion && (
            <p style={{ margin: '0 0 8px 0', fontSize: '12px', color: 'var(--color-text-muted, #5F676E)' }}>
              {punto.descripcion}
            </p>
          )}
          <ModalKeyValueGrid
            columns="auto"
            items={[
              { label: 'Riesgo', value: punto.tipoRiesgo || 'No especificado' },
              { label: 'Cuadrante', value: punto.cuadrante?.nombre || 'Central Comunal' },
              {
                label: 'Coordenadas',
                value: `${punto.latitud.toFixed(4)}, ${punto.longitud.toFixed(4)}`,
              },
            ]}
          />
        </ModalSummaryBox>
      </div>
    </Modal>
  );
}
