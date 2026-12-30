import React from 'react';
import { Package } from 'lucide-react';
import { ModalSectionCard, ModalSummaryBox } from '@/components/common/modal';
import type { RecursoItem } from '@/types/recurso';

interface RecursoDetalleResumenProps {
  recurso: RecursoItem;
}

export default function RecursoDetalleResumen({ recurso }: RecursoDetalleResumenProps) {
  return (
    <ModalSectionCard
      title="Resumen e Inventario"
      icon={<Package size={16} aria-hidden="true" />}
      accent="teal"
    >
      {recurso.descripcion && (
        <ModalSummaryBox title="Descripción">
          {recurso.descripcion}
        </ModalSummaryBox>
      )}

      {/* Tarjetas de stock */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))', gap: '10px' }}>
        <div style={{ padding: '10px', backgroundColor: 'var(--color-bg-light)', borderLeft: '3px solid var(--color-charcoal)' }}>
          <div style={{ fontSize: '11px', color: 'var(--color-charcoal)' }}>Stock Total</div>
          <div style={{ fontSize: '18px', fontWeight: 800, color: 'var(--color-primary-teal-dark)' }}>{recurso.cantidadInventario}</div>
        </div>
        <div style={{ padding: '10px', backgroundColor: 'var(--color-bg-light)', borderLeft: '3px solid #E3A008' }}>
          <div style={{ fontSize: '11px', color: 'var(--color-charcoal)' }}>En Uso</div>
          <div style={{ fontSize: '18px', fontWeight: 800, color: '#723B10' }}>{recurso.cantidadEnUso}</div>
        </div>
        <div style={{ padding: '10px', backgroundColor: 'var(--color-bg-light)', borderLeft: '3px solid var(--color-accent-mint)' }}>
          <div style={{ fontSize: '11px', color: 'var(--color-charcoal)' }}>Disponible</div>
          <div style={{ fontSize: '18px', fontWeight: 800, color: 'var(--color-primary-teal-dark)' }}>{recurso.cantidadDisponible}</div>
        </div>
        <div style={{ padding: '10px', backgroundColor: 'var(--color-bg-light)', borderLeft: '3px solid #E02424' }}>
          <div style={{ fontSize: '11px', color: 'var(--color-charcoal)' }}>Alerta Mín.</div>
          <div style={{ fontSize: '18px', fontWeight: 800, color: '#9B1C1C' }}>{recurso.cantidadMinima}</div>
        </div>
      </div>
    </ModalSectionCard>
  );
}
