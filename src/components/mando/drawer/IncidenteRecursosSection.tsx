'use client';

import React from 'react';
import { Truck } from 'lucide-react';
import Chip from '@/components/ui/Chip';
import { DetailSectionCard } from '@/components/common/drawer';
import tableStyles from '@/components/common/StandardTable.module.css';

export interface RecursoDesplegadoItem {
  recursoId: string;
  nombre: string;
  cantidadAsignadaTotal?: number;
  cantidadAsignada?: number;
  esIndividual?: boolean;
  cuadrillaNombre?: string | null;
  unidadNombre?: string | null;
}

interface IncidenteRecursosSectionProps {
  recursos: RecursoDesplegadoItem[];
  titulo?: string;
  mensajeVacio?: string;
  columnaUnidad?: string;
}

export const IncidenteRecursosSection: React.FC<IncidenteRecursosSectionProps> = ({
  recursos,
  titulo = 'Recursos Logísticos Desplegados',
  mensajeVacio = 'No hay vehículos, maquinaria ni insumos asignados a través de cuadrillas.',
  columnaUnidad = 'Cuadrilla',
}) => {
  return (
    <DetailSectionCard
      title={titulo}
      icon={<Truck size={16} />}
      badge={recursos.length}
    >
      {recursos.length === 0 ? (
        <p style={{ color: 'var(--color-text-muted, #5F676E)', fontSize: '0.85rem', margin: 0 }}>
          {mensajeVacio}
        </p>
      ) : (
        <div className={tableStyles.tableWrapper}>
          <table className={`${tableStyles.table} ${tableStyles.tableCompact}`}>
            <thead>
              <tr>
                <th>Recurso</th>
                <th className={tableStyles.thCenter}>Cant.</th>
                <th>Tipo</th>
                <th>{columnaUnidad}</th>
              </tr>
            </thead>
            <tbody>
              {recursos.map((rec, i) => {
                const cantidad = rec.cantidadAsignadaTotal ?? rec.cantidadAsignada ?? 0;
                const unidad = rec.unidadNombre || rec.cuadrillaNombre;
                return (
                  <tr key={`${rec.recursoId}-${i}`}>
                    <td>
                      <span className={tableStyles.cellPrimary}>{rec.nombre}</span>
                    </td>
                    <td className={tableStyles.thCenter}>
                      <strong>{cantidad}</strong>
                    </td>
                    <td>
                      <Chip variant={rec.esIndividual ? 'teal' : 'neutral'} size="sm">
                        {rec.esIndividual ? 'Individual' : 'Granel'}
                      </Chip>
                    </td>
                    <td>
                      <span className={unidad ? tableStyles.cellPrimaryDark : tableStyles.cellEmpty}>
                        {unidad || 'No especificada'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </DetailSectionCard>
  );
};
