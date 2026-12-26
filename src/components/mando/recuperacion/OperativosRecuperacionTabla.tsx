'use client';

import React from 'react';
import { Calendar, Eye, Pencil } from 'lucide-react';
import { Chip } from '@/components/ui/Chip';
import SortableTableHeader from '@/components/common/SortableTableHeader';
import TableCuadranteTag from '@/components/common/TableCuadranteTag';
import tableStyles from '@/components/common/StandardTable.module.css';
import TableRowActions from '@/components/common/TableRowActions';
import { obtenerVarianteChipPrioridad } from '@/lib/utils/chipVariants';
import type {
  OperativoRecuperacionListadoItem,
  OrdenarPorRecuperacion,
  DireccionOrdenRecuperacion,
} from '@/types/recuperacion';
import {
  ETIQUETA_ESTADO_RECUPERACION,
  ETIQUETA_PRIORIDAD_RECUPERACION,
  VARIANTE_ESTADO_RECUPERACION,
  formatearFechaChilena,
} from './recuperacionLabels';
import styles from './OperativosRecuperacion.module.css';

export interface OperativosRecuperacionTablaProps {
  operativos: OperativoRecuperacionListadoItem[];
  selectedId: string | null;
  ordenarPor: OrdenarPorRecuperacion;
  orden: DireccionOrdenRecuperacion;
  onToggleOrden: (campo: OrdenarPorRecuperacion) => void;
  onSelectOperativo: (id: string) => void;
  puedeEditar?: boolean;
  cargandoEdicionId?: string | null;
  onEditarOperativo?: (id: string) => void;
}

export const OperativosRecuperacionTabla: React.FC<OperativosRecuperacionTablaProps> = ({
  operativos,
  selectedId,
  ordenarPor,
  orden,
  onToggleOrden,
  onSelectOperativo,
  puedeEditar = false,
  cargandoEdicionId = null,
  onEditarOperativo,
}) => {
  return (
    <div className={tableStyles.tableWrapper}>
      <table className={tableStyles.table} aria-label="Listado de operativos de recuperación">
        <thead>
          <tr>
            <SortableTableHeader
              label="Código"
              field="codigo"
              activeField={ordenarPor}
              direction={orden}
              onSort={onToggleOrden}
            />
            <SortableTableHeader
              label="Título / Sector"
              field="nombre"
              activeField={ordenarPor}
              direction={orden}
              onSort={onToggleOrden}
            />
            <th scope="col">Cuadrante</th>
            <SortableTableHeader
              label="Estado"
              field="estado"
              activeField={ordenarPor}
              direction={orden}
              onSort={onToggleOrden}
            />
            <SortableTableHeader
              label="Prioridad"
              field="prioridad"
              activeField={ordenarPor}
              direction={orden}
              onSort={onToggleOrden}
            />
            <th scope="col">Insumos Asignados</th>
            <SortableTableHeader
              label="Fecha de Registro"
              field="creadoEn"
              activeField={ordenarPor}
              direction={orden}
              onSort={onToggleOrden}
            />
            <th scope="col" className={tableStyles.thRight}>
              Acciones
            </th>
          </tr>
        </thead>
        <tbody>
          {operativos.map((item) => {
            const resumenTexto =
              item.recursosResumen && item.recursosResumen.length > 0
                ? item.recursosResumen
                    .map((r) => `${r.cantidadAsignada} ${r.nombre}`)
                    .join(', ')
                : null;

            const totalInsumos = item.cantidadInsumosAsignados ?? 0;
            const isSelected = selectedId === item.id;
            const esCerrado = item.estado === 'COMPLETADA' || item.estado === 'CANCELADA';

            const handleRowKeyDown = (e: React.KeyboardEvent<HTMLTableRowElement>) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectOperativo(item.id);
              }
            };

            return (
              <tr
                key={item.id}
                tabIndex={0}
                aria-label={`Operativo ${item.codigo}: ${item.nombre}`}
                className={`${tableStyles.rowInteractive} ${
                  isSelected ? tableStyles.rowSelected : ''
                }`.trim()}
                onClick={() => onSelectOperativo(item.id)}
                onKeyDown={handleRowKeyDown}
              >
                <td style={{ whiteSpace: 'nowrap' }}>
                  <span className={tableStyles.cellCode}>{item.codigo}</span>
                </td>
                <td>
                  <div
                    className={styles.tituloWrapper}
                    title={item.descripcion || item.nombre}
                  >
                    <span className={tableStyles.cellPrimaryDark}>{item.nombre}</span>
                    <span className={tableStyles.cellSecondary}>{item.sector}</span>
                  </div>
                </td>
                <td style={{ whiteSpace: 'nowrap' }}>
                  <TableCuadranteTag
                    nombre={item.cuadrante?.nombre}
                    vacioTexto="Sin cuadrante"
                  />
                </td>
                <td style={{ whiteSpace: 'nowrap' }}>
                  <Chip
                    variant={VARIANTE_ESTADO_RECUPERACION[item.estado] || 'neutral'}
                    size="md"
                    dot
                  >
                    {ETIQUETA_ESTADO_RECUPERACION[item.estado] || item.estado}
                  </Chip>
                </td>
                <td style={{ whiteSpace: 'nowrap' }}>
                  <Chip variant={obtenerVarianteChipPrioridad(item.prioridad)} size="md">
                    {ETIQUETA_PRIORIDAD_RECUPERACION[item.prioridad] || item.prioridad}
                  </Chip>
                </td>
                <td title={resumenTexto || undefined}>
                  <div className={styles.insumosCell}>
                    <span className={tableStyles.cellPrimaryDark}>
                      {totalInsumos} {totalInsumos === 1 ? 'unidad' : 'unidades'}
                    </span>
                    {resumenTexto && (
                      <span className={tableStyles.cellSecondary}>{resumenTexto}</span>
                    )}
                  </div>
                </td>
                <td style={{ whiteSpace: 'nowrap' }}>
                  <span className={tableStyles.cellMetaMuted}>
                    <Calendar size={12} aria-hidden="true" />
                    <span>{formatearFechaChilena(item.creadoEn)}</span>
                  </span>
                </td>
                <td className={tableStyles.actionsCell}>
                  <TableRowActions
                    mode="icon"
                    actions={[
                      {
                        id: 'detalle',
                        label: 'Detalle',
                        ariaLabel: `Ver detalle de ${item.codigo}`,
                        title: `Ver detalle de ${item.codigo}`,
                        icon: <Eye size={15} />,
                        tone: 'neutral',
                        onClick: () => onSelectOperativo(item.id),
                      },
                      ...(puedeEditar && onEditarOperativo
                        ? [
                            {
                              id: 'editar',
                              label: cargandoEdicionId === item.id ? 'Cargando...' : 'Editar',
                              ariaLabel: `Editar ${item.codigo}`,
                              title: esCerrado
                                ? 'No se permite editar operativos en estado COMPLETADA o CANCELADA.'
                                : `Editar ${item.codigo}`,
                              icon: <Pencil size={15} />,
                              tone: 'primary' as const,
                              disabled: esCerrado || Boolean(cargandoEdicionId),
                              onClick: () => onEditarOperativo(item.id),
                            },
                          ]
                        : []),
                    ]}
                  />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};
