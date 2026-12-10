'use client';

import React from 'react';
import { SearchX, Siren } from 'lucide-react';
import EmptyState from '@/components/common/EmptyState';
import Button from '@/components/ui/Button';

export interface EventosAtpEmptyStateProps {
  tieneFiltros: boolean;
  puedeCrear: boolean;
  hrefNuevo: string;
  onLimpiarFiltros: () => void;
}

/**
 * Estado vacío institucional para el listado de Eventos ATP (H62).
 */
export default function EventosAtpEmptyState({
  tieneFiltros,
  puedeCrear,
  hrefNuevo,
  onLimpiarFiltros,
}: EventosAtpEmptyStateProps) {
  if (tieneFiltros) {
    return (
      <EmptyState
        icon={<SearchX size={28} aria-hidden="true" />}
        title="Sin eventos coincidentes"
        description="No se encontraron Eventos ATP con los filtros aplicados. Ajuste el estado, la amenaza, el rango de vigencia o la búsqueda textual."
        action={
          <Button variant="secondary" onClick={onLimpiarFiltros}>
            Limpiar filtros
          </Button>
        }
      />
    );
  }

  return (
    <EmptyState
      icon={<Siren size={28} aria-hidden="true" />}
      title="Aún no hay Eventos ATP registrados"
      description="Cuando se registre un Evento de Alerta Temprana Preventiva aparecerá en este listado con su estado, nivel de alerta y entidades asociadas."
      action={
        puedeCrear ? (
          <Button href={hrefNuevo} variant="primary">
            + Nuevo Evento ATP
          </Button>
        ) : undefined
      }
    />
  );
}
