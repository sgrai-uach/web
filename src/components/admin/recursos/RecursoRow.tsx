'use client';

import React from 'react';
import { Truck, Package, Eye, Pencil, Trash2 } from 'lucide-react';
import type { RecursoItem } from '@/types/recurso';
import { obtenerNombreCuadrante } from '@/lib/utils/cuadranteUtils';
import BadgeEstado from './BadgeEstado';
import TableCuadranteTag from '@/components/common/TableCuadranteTag';
import tableStyles from '@/components/common/StandardTable.module.css';
import TableRowActions from '@/components/common/TableRowActions';

interface RecursoRowProps {
  recurso: RecursoItem;
  indice: number;
  onSeleccionar: (recurso: RecursoItem) => void;
  onEditar?: (recurso: RecursoItem) => void;
  onEliminar?: (recurso: RecursoItem) => void;
  puedeEliminar?: boolean;
}

export default function RecursoRow({
  recurso,
  indice,
  onSeleccionar,
  onEditar,
  onEliminar,
  puedeEliminar = false,
}: RecursoRowProps) {
  const tieneBajoStock =
    recurso.estado === 'BAJO_STOCK' ||
    (recurso.cantidadMinima > 0 && recurso.cantidadDisponible <= recurso.cantidadMinima);
  void indice;

  return (
    <tr
      tabIndex={0}
      aria-label={`Ver ficha técnica de ${recurso.nombre}`}
      onClick={() => onSeleccionar(recurso)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSeleccionar(recurso);
        }
      }}
      className={tableStyles.rowInteractive}
    >
      {/* Nombre e Identificador */}
      <td>
        <div className={tableStyles.cellStack}>
          <span className={tableStyles.cellPrimary} style={{ fontSize: '14px' }}>
            {recurso.nombre}
          </span>
          {recurso.detalles?.patente && (
            <span style={{ fontSize: '12px', color: 'var(--color-primary-teal)', fontWeight: 600 }}>
              Patente: {String(recurso.detalles.patente)}
            </span>
          )}
          {recurso.descripcion && !recurso.detalles?.patente && (
            <span
              className={tableStyles.cellSecondary}
              style={{ maxWidth: '260px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
              title={recurso.descripcion}
            >
              {recurso.descripcion}
            </span>
          )}
        </div>
      </td>

      {/* Tipo / Clasificación */}
      <td>
        <div className={tableStyles.cellStack} style={{ alignItems: 'flex-start' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 600, padding: '3px 8px', backgroundColor: recurso.esIndividual ? '#E0F2FE' : '#F3F4F6', color: recurso.esIndividual ? '#0369A1' : '#374151', border: `1px solid ${recurso.esIndividual ? '#BAE6FD' : '#E5E7EB'}`, whiteSpace: 'nowrap' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center' }}>
              {recurso.esIndividual ? <Truck size={14} aria-hidden="true" /> : <Package size={14} aria-hidden="true" />}
            </span>
            <span>{recurso.tipo}</span>
          </span>
          {(recurso.clase || recurso.tipoRecurso) && (
            <span className={tableStyles.cellSecondary} style={{ fontSize: '11px', fontWeight: 600 }}>
              {[recurso.clase, recurso.tipoRecurso].filter(Boolean).join(' — ')}
            </span>
          )}
        </div>
      </td>

      {/* Disponibilidad y Stock */}
      <td>
        <div className={tableStyles.cellStack}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px', whiteSpace: 'nowrap' }}>
            <span style={{ fontSize: '14px', fontWeight: 800, color: tieneBajoStock ? '#D97706' : 'var(--color-primary-teal-dark)' }}>
              {recurso.cantidadDisponible} disp.
            </span>
            <span className={tableStyles.cellSecondary}>
              / {recurso.cantidadInventario} tot.
            </span>
          </div>
          <div className={tableStyles.cellSecondary} style={{ fontSize: '11px', whiteSpace: 'nowrap' }}>
            <span>{recurso.cantidadEnUso} en terreno</span>
            {recurso.cantidadMinima > 0 && (
              <span style={{ marginLeft: '4px', color: tieneBajoStock ? '#D97706' : undefined }}>
                &bull; Min: {recurso.cantidadMinima}
              </span>
            )}
          </div>
        </div>
      </td>

      {/* Procedencia Territorial */}
      <td>
        <TableCuadranteTag
          nombre={
            recurso.cuadrante
              ? obtenerNombreCuadrante(recurso.cuadrante.nombre || recurso.cuadrante.id, 'Reserva Central')
              : 'Reserva Central'
          }
          esComunal={!recurso.cuadrante}
        />
      </td>

      {/* Badge de Estado */}
      <td>
        <BadgeEstado estado={recurso.estado} />
      </td>

      {/* Acciones */}
      <td className={tableStyles.actionsCell}>
        <TableRowActions
          mode="icon"
          actions={[
            {
              id: 'detalle',
              label: 'Ver Ficha',
              ariaLabel: `Ver Ficha de ${recurso.nombre}`,
              title: `Ver Ficha técnica de ${recurso.nombre}`,
              icon: <Eye size={15} />,
              tone: 'neutral',
              onClick: () => onSeleccionar(recurso),
            },
            ...(onEditar
              ? [
                  {
                    id: 'editar',
                    label: 'Editar',
                    ariaLabel: `Editar ${recurso.nombre}`,
                    title: `Editar ${recurso.nombre}`,
                    icon: <Pencil size={15} />,
                    tone: 'primary' as const,
                    onClick: () => onEditar(recurso),
                  },
                ]
              : []),
            ...(puedeEliminar && onEliminar
              ? [
                  {
                    id: 'eliminar',
                    label: 'Eliminar',
                    ariaLabel: `Eliminar ${recurso.nombre}`,
                    title: `Dar de baja ${recurso.nombre}`,
                    icon: <Trash2 size={15} />,
                    tone: 'danger' as const,
                    onClick: () => onEliminar(recurso),
                  },
                ]
              : []),
          ]}
        />
      </td>
    </tr>
  );
}

