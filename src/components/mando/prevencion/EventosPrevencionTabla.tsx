'use client';

import React from 'react';
import {
  ShieldAlert,
  MapPin,
  Eye,
  Calendar,
  Pencil,
  PackagePlus,
  Users,
  Shield,
} from 'lucide-react';
import Button from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import EmptyState from '@/components/common/EmptyState';
import SortableTableHeader, {
  type SortDirection,
} from '@/components/common/SortableTableHeader';
import TableCuadranteTag from '@/components/common/TableCuadranteTag';
import tableStyles from '@/components/common/StandardTable.module.css';
import TableRowActions from '@/components/common/TableRowActions';
import {
  obtenerVarianteChipEstadoPrevencion,
  obtenerVarianteChipPrioridad,
} from '@/lib/utils/chipVariants';
import { formatearPrioridad } from '@/lib/utils/estadoUtils';
import type {
  CampoOrdenPrevencion,
  EventoPrevencionListItemDTO,
} from '@/types/evento-prevencion';
import { ESTADOS_PREVENCION } from '@/types/evento-prevencion';
import styles from './EventosPrevencion.module.css';

interface EventosPrevencionTablaProps {
  eventos: EventoPrevencionListItemDTO[];
  eventoSeleccionadoId?: string | null;
  onSeleccionarEvento: (evento: EventoPrevencionListItemDTO) => void;
  puedeEditar?: boolean;
  puedeAsignar?: boolean;
  onEditarEvento?: (evento: EventoPrevencionListItemDTO) => void;
  cargando?: boolean;
  tieneFiltrosActivos?: boolean;
  onLimpiarFiltros?: () => void;
  ordenarPor?: CampoOrdenPrevencion | null;
  orden?: SortDirection;
  onOrdenar?: (campo: CampoOrdenPrevencion) => void;
}

function formatearFecha(fechaIso?: string | null): string {
  if (!fechaIso) return '—';
  try {
    const fecha = new Date(fechaIso);
    return new Intl.DateTimeFormat('es-CL', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(fecha);
  } catch {
    return fechaIso;
  }
}

export const EventosPrevencionTabla: React.FC<EventosPrevencionTablaProps> = ({
  eventos,
  eventoSeleccionadoId,
  onSeleccionarEvento,
  puedeEditar = false,
  puedeAsignar = false,
  onEditarEvento,
  cargando,
  tieneFiltrosActivos,
  onLimpiarFiltros,
  ordenarPor = null,
  orden = 'desc',
  onOrdenar,
}) => {
  if (cargando) {
    return (
      <div className={styles.loadingSkeleton} role="status" aria-live="polite">
        Cargando eventos preventivos en terreno...
      </div>
    );
  }

  if (eventos.length === 0) {
    return (
      <EmptyState
        icon={<ShieldAlert size={32} />}
        title="No se encontraron eventos u operativos de prevención"
        description="No hay registros que coincidan con los criterios de filtrado seleccionados."
        action={
          tieneFiltrosActivos && onLimpiarFiltros ? (
            <Button type="button" variant="outline" size="sm" onClick={onLimpiarFiltros}>
              Limpiar filtros
            </Button>
          ) : undefined
        }
      />
    );
  }

  return (
    <div className={tableStyles.tableWrapper}>
      <table
        className={tableStyles.table}
        aria-label="Listado de eventos de prevención en puntos críticos"
      >
        <thead>
          <tr>
            <SortableTableHeader
              label="Código"
              field="codigo"
              activeField={ordenarPor}
              direction={orden}
              onSort={onOrdenar}
            />
            <th scope="col">Punto Crítico</th>
            <SortableTableHeader
              label="Prioridad"
              field="prioridad"
              activeField={ordenarPor}
              direction={orden}
              onSort={onOrdenar}
            />
            <th scope="col">Cuadrante</th>
            <SortableTableHeader
              label="Estado"
              field="estado"
              activeField={ordenarPor}
              direction={orden}
              onSort={onOrdenar}
            />
            <th scope="col">Unidad a Cargo</th>
            <SortableTableHeader
              label="Fechas"
              field="creadoEn"
              activeField={ordenarPor}
              direction={orden}
              onSort={onOrdenar}
            />
            <th scope="col" className={tableStyles.thRight}>
              Acciones
            </th>
          </tr>
        </thead>
        <tbody>
          {eventos.map((ev) => {
            const isSelected = eventoSeleccionadoId === ev.id;
            const esCerrado = ev.estado === 'COMPLETADA' || ev.estado === 'CANCELADA';
            const estadoCfg =
              ESTADOS_PREVENCION.find((e) => e.valor === ev.estado) || {
                valor: ev.estado,
                label: ev.estado,
                color: '#5F676E',
                bg: '#ECEFF3',
              };

            return (
              <tr
                key={ev.id}
                tabIndex={0}
                aria-label={`Ver detalle del evento preventivo ${ev.codigo}`}
                onClick={() => onSeleccionarEvento(ev)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSeleccionarEvento(ev);
                  }
                }}
                className={`${tableStyles.rowInteractive} ${
                  isSelected ? tableStyles.rowSelected : ''
                }`.trim()}
              >
                {/* Código de prevención */}
                <td>
                  <div className={tableStyles.cellStack}>
                    <span className={tableStyles.cellCode}>{ev.codigo}</span>
                    <span className={tableStyles.cellPrimaryDark}>{ev.nombre}</span>
                  </div>
                </td>

                {/* Punto crítico asociado */}
                <td>
                  {ev.puntoCritico ? (
                    <div className={tableStyles.cellStack}>
                      <span className={tableStyles.cellPrimaryDark}>
                        {ev.puntoCritico.nombre}
                      </span>
                      <span className={tableStyles.cellSecondary}>
                        {ev.puntoCritico.codigo}
                      </span>
                    </div>
                  ) : (
                    <span className={tableStyles.cellMetaMuted}>
                      <MapPin size={12} aria-hidden="true" />
                      <span>{ev.sector || 'Coordenadas libres'}</span>
                    </span>
                  )}
                </td>

                {/* Prioridad */}
                <td style={{ whiteSpace: 'nowrap' }}>
                  <Chip variant={obtenerVarianteChipPrioridad(ev.prioridad)} size="md">
                    {formatearPrioridad(ev.prioridad)}
                  </Chip>
                </td>

                {/* Cuadrante territorial */}
                <td style={{ whiteSpace: 'nowrap' }}>
                  <TableCuadranteTag
                    nombre={ev.cuadrante?.nombre}
                    vacioTexto="Sin cuadrante"
                  />
                </td>

                {/* Estado operativo */}
                <td style={{ whiteSpace: 'nowrap' }}>
                  <Chip variant={obtenerVarianteChipEstadoPrevencion(ev.estado)} size="md" dot>
                    {estadoCfg.label}
                  </Chip>
                </td>

                {/* Unidad Operativa a Cargo */}
                <td style={{ whiteSpace: 'nowrap' }}>
                  {ev.cuadrilla ? (
                    <div className={tableStyles.cellStack}>
                      <span className={tableStyles.cellMetaRow}>
                        <Users
                          size={13}
                          color="var(--color-primary-teal, #2D5E6E)"
                          aria-hidden="true"
                        />
                        <span>{ev.cuadrilla.nombre}</span>
                      </span>
                      <span className={tableStyles.cellSecondary}>Cuadrilla</span>
                    </div>
                  ) : ev.patrulla ? (
                    <div className={tableStyles.cellStack}>
                      <span className={tableStyles.cellMetaRow}>
                        <Shield
                          size={13}
                          color="var(--color-primary-teal, #2D5E6E)"
                          aria-hidden="true"
                        />
                        <span>{ev.patrulla.nombre}</span>
                      </span>
                      <span className={tableStyles.cellSecondary}>Patrulla</span>
                    </div>
                  ) : (
                    <span className={tableStyles.cellEmpty}>Sin asignar</span>
                  )}
                </td>

                {/* Fechas de creación y ejecución */}
                <td style={{ whiteSpace: 'nowrap' }}>
                  <div className={tableStyles.cellStack}>
                    <span className={tableStyles.cellMetaMuted}>
                      <Calendar size={12} aria-hidden="true" />
                      <span>{formatearFecha(ev.creadoEn)}</span>
                    </span>
                    {ev.mision?.fechaInicio && (
                      <span className={tableStyles.cellSecondary}>
                        Inicio: {formatearFecha(ev.mision.fechaInicio)}
                      </span>
                    )}
                  </div>
                </td>

                {/* Acciones */}
                <td className={tableStyles.actionsCell}>
                  <TableRowActions
                    mode="icon"
                    actions={[
                      {
                        id: 'detalle',
                        label: 'Detalle',
                        ariaLabel: `Ver detalle de ${ev.codigo}`,
                        title: `Abrir panel de detalle para ${ev.codigo}`,
                        icon: <Eye size={15} />,
                        tone: 'neutral',
                        onClick: () => onSeleccionarEvento(ev),
                      },
                      ...(puedeAsignar
                        ? [
                            {
                              id: 'asignar',
                              label: 'Asignar',
                              ariaLabel: `Asignar recursos a ${ev.codigo}`,
                              title: esCerrado
                                ? 'No se permite asignar recursos a eventos en estado COMPLETADA o CANCELADA.'
                                : `Asignar patrulla y recursos a ${ev.codigo}`,
                              icon: <PackagePlus size={15} />,
                              tone: 'teal' as const,
                              href: esCerrado ? undefined : `/eventos-atp/prevencion/${ev.id}`,
                              disabled: esCerrado,
                            },
                          ]
                        : []),
                      ...(puedeEditar && onEditarEvento
                        ? [
                            {
                              id: 'editar',
                              label: 'Editar',
                              ariaLabel: `Editar ${ev.codigo}`,
                              title: esCerrado
                                ? 'No se permite editar eventos en estado COMPLETADA o CANCELADA.'
                                : `Editar ${ev.codigo}`,
                              icon: <Pencil size={15} />,
                              tone: 'primary' as const,
                              disabled: esCerrado,
                              onClick: () => onEditarEvento(ev),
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

export default EventosPrevencionTabla;
