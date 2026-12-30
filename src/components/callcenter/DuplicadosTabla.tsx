'use client';

import React, { useMemo, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import EmptyState from '@/components/common/EmptyState';
import SortableTableHeader, {
  type SortDirection,
} from '@/components/common/SortableTableHeader';
import tableStyles from '@/components/common/StandardTable.module.css';
import Chip from '@/components/ui/Chip';
import { obtenerVarianteChipEstadoIncidente } from '@/lib/utils/chipVariants';
import { formatearEstado, formatearTipologia } from '@/lib/utils/estadoUtils';
import {
  compararNumero,
  compararTextoEsCl,
  toggleSortDirection,
} from '@/lib/utils/tableSortUtils';
import type { DuplicadoItem } from '@/types/incidente-manual';

interface DuplicadosTablaProps {
  coincidencias: DuplicadoItem[];
}

type CampoOrdenDuplicado = 'codigo' | 'tipoAfectacion' | 'distanciaMetros' | 'estado';

export default function DuplicadosTabla({ coincidencias }: DuplicadosTablaProps) {
  const [ordenCampo, setOrdenCampo] = useState<CampoOrdenDuplicado>('distanciaMetros');
  const [ordenDir, setOrdenDir] = useState<SortDirection>('asc');

  const handleSort = (campo: CampoOrdenDuplicado) => {
    const next = toggleSortDirection(ordenCampo, ordenDir, campo);
    setOrdenCampo(next.field);
    setOrdenDir(next.direction);
  };

  const coincidenciasOrdenadas = useMemo(() => {
    return [...coincidencias].sort((a, b) => {
      switch (ordenCampo) {
        case 'codigo':
          return compararTextoEsCl(a.codigo, b.codigo, ordenDir);
        case 'tipoAfectacion':
          return compararTextoEsCl(a.tipoAfectacion, b.tipoAfectacion, ordenDir);
        case 'estado':
          return compararTextoEsCl(
            formatearEstado(a.estado),
            formatearEstado(b.estado),
            ordenDir
          );
        case 'distanciaMetros':
        default:
          return compararNumero(a.distanciaMetros, b.distanciaMetros, ordenDir);
      }
    });
  }, [coincidencias, ordenCampo, ordenDir]);

  if (coincidencias.length === 0) {
    return (
      <div style={{ marginBottom: '20px' }}>
        <EmptyState
          icon={<AlertTriangle size={28} />}
          title="Sin incidentes coincidentes"
          description="No se encontraron detalles específicos de incidentes coincidentes cercanos."
        />
      </div>
    );
  }

  return (
    <div className={tableStyles.tableWrapper} style={{ marginBottom: '20px' }}>
      <table className={tableStyles.table} aria-label="Incidentes coincidentes cercanos">
        <thead>
          <tr>
            <SortableTableHeader
              label="Código"
              field="codigo"
              activeField={ordenCampo}
              direction={ordenDir}
              onSort={handleSort}
            />
            <SortableTableHeader
              label="Tipo"
              field="tipoAfectacion"
              activeField={ordenCampo}
              direction={ordenDir}
              onSort={handleSort}
            />
            <th scope="col">Dirección</th>
            <SortableTableHeader
              label="Distancia"
              field="distanciaMetros"
              activeField={ordenCampo}
              direction={ordenDir}
              onSort={handleSort}
            />
            <SortableTableHeader
              label="Estado"
              field="estado"
              activeField={ordenCampo}
              direction={ordenDir}
              onSort={handleSort}
            />
          </tr>
        </thead>
        <tbody>
          {coincidenciasOrdenadas.map((item, idx) => (
            <tr key={item.id || idx}>
              <td style={{ whiteSpace: 'nowrap' }}>
                <span className={tableStyles.cellCode}>{item.codigo}</span>
              </td>
              <td>
                <span className={tableStyles.cellPrimaryDark}>{formatearTipologia(item.tipoAfectacion)}</span>
              </td>
              <td style={{ maxWidth: '220px', wordBreak: 'break-word' }}>
                <span className={tableStyles.cellSecondary}>{item.direccion}</span>
              </td>
              <td style={{ whiteSpace: 'nowrap' }}>
                <span className={tableStyles.cellPrimaryDark}>
                  {typeof item.distanciaMetros === 'number' && !Number.isNaN(item.distanciaMetros)
                    ? `${Math.round(item.distanciaMetros)} m`
                    : '—'}
                </span>
              </td>
              <td style={{ whiteSpace: 'nowrap' }}>
                <Chip
                  variant={obtenerVarianteChipEstadoIncidente(item.estado)}
                  size="md"
                  dot
                >
                  {formatearEstado(item.estado)}
                </Chip>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
