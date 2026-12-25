'use client';

import React from 'react';
import {
  HardHat,
  Pencil,
  Eye,
  Users,
  Wrench,
  X,
  Trash2,
} from 'lucide-react';
import type { CuadrillaItem, EstadoCuadrilla } from '@/types/cuadrilla';
import { formatearRutVisual } from '@/lib/validations/rut';
import Button from '@/components/ui/Button';
import Chip from '@/components/ui/Chip';
import TableCuadranteTag from '@/components/common/TableCuadranteTag';
import tableStyles from '@/components/common/StandardTable.module.css';

interface CuadrillasTablaProps {
  cuadrillas: CuadrillaItem[];
  cargando: boolean;
  onEditarCuadrilla: (cuadrilla: CuadrillaItem) => void;
  onVerDetalle: (cuadrilla: CuadrillaItem) => void;
  onDesactivarCuadrilla?: (cuadrilla: CuadrillaItem) => void;
  puedeEditar?: boolean;
  tieneFiltrosActivos?: boolean;
  onLimpiarFiltros?: () => void;
  puedeEliminar?: boolean;
}

/**
 * Renderiza el badge del estado operativo de la cuadrilla según el estándar semántico municipal.
 */
function BadgeEstadoCuadrilla({ estado }: { estado: EstadoCuadrilla }) {
  const est = (estado || '').toUpperCase();
  if (est === 'DISPONIBLE') {
    return (
      <Chip variant="success" size="md" dot>
        Disponible
      </Chip>
    );
  }

  if (est === 'EN_MISION' || est === 'EN_TRANSITO' || est === 'EN_OPERACION') {
    return (
      <Chip
        variant="warning"
        size="md"
        dot
        title="Cuadrilla desplegada en terreno cumpliendo una misión activa"
      >
        En misión
      </Chip>
    );
  }

  return (
    <Chip variant="neutral" size="md" dot>
      NO DISPONIBLE
    </Chip>
  );
}

export default function CuadrillasTabla({
  cuadrillas,
  cargando,
  onEditarCuadrilla,
  onVerDetalle,
  onDesactivarCuadrilla,
  puedeEditar = true,
  tieneFiltrosActivos = false,
  onLimpiarFiltros,
  puedeEliminar = true,
}: CuadrillasTablaProps) {
  if (cargando) {
    return (
      <div
        style={{
          backgroundColor: 'var(--color-white)',
          border: '1px solid var(--border-color-neutral)',
          padding: '48px',
          textAlign: 'center',
          color: 'var(--color-text-muted)',
          fontSize: '14px',
        }}
      >
        <HardHat size={36} style={{ color: 'var(--color-primary-teal)', marginBottom: '12px', animation: 'spin 2s linear infinite' }} />
        <p style={{ margin: 0 }}>Cargando cuadrillas operativas...</p>
      </div>
    );
  }

  if (!cuadrillas || cuadrillas.length === 0) {
    return (
      <div
        style={{
          backgroundColor: 'var(--color-white)',
          border: '1px solid var(--border-color-neutral)',
          padding: '48px 24px',
          textAlign: 'center',
        }}
      >
        <HardHat size={40} style={{ color: 'var(--color-text-muted)', marginBottom: '12px' }} />
        <p style={{ margin: '0 0 6px 0', fontSize: '15px', fontWeight: 600, color: 'var(--color-charcoal)' }}>
          No se encontraron cuadrillas operativas
        </p>
        <p style={{ margin: 0, fontSize: '13px', color: 'var(--color-text-muted)' }}>
          No hay registros coincidentes con los filtros seleccionados.
        </p>
        {tieneFiltrosActivos && onLimpiarFiltros && (
          <div style={{ marginTop: '16px' }}>
            <Button variant="secondary" size="sm" onClick={onLimpiarFiltros} icon={<X size={14} />}>
              Limpiar filtros
            </Button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={tableStyles.tableWrapper}>
      <table className={tableStyles.table}>
        <thead>
          <tr>
            <th>Cuadrilla Operativa</th>
            <th>Cuadrante Base</th>
            <th>Delegado Responsable</th>
            <th>Dotación</th>
            <th>Estado</th>
            <th className={tableStyles.thRight}>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {cuadrillas.map((cuadrilla) => {
            const estadoNorm = (cuadrilla.estado || '').toUpperCase();
            const bloqueadaPorMision =
              estadoNorm === 'EN_MISION' || estadoNorm === 'EN_TRANSITO' || estadoNorm === 'EN_OPERACION';
            const estaInactiva = cuadrilla.activo === false || estadoNorm === 'NO_DISPONIBLE';
            const cantTrabajadores = cuadrilla.trabajadores?.length ?? cuadrilla.totalTrabajadores ?? 0;
            const cantRecursos = cuadrilla.recursos?.length ?? cuadrilla.totalRecursos ?? 0;

            return (
              <tr
                key={cuadrilla.id}
                onClick={() => onVerDetalle(cuadrilla)}
                className={tableStyles.rowInteractive}
              >
                {/* Nombre de la Cuadrilla */}
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div
                      style={{
                        width: '32px',
                        height: '32px',
                        backgroundColor: 'var(--color-bg-light, #ECEFF3)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'var(--color-primary-teal)',
                        flexShrink: 0,
                      }}
                    >
                      <HardHat size={18} />
                    </div>
                    <div className={tableStyles.cellStack}>
                      <span
                        onClick={() => onVerDetalle(cuadrilla)}
                        className={tableStyles.cellPrimary}
                        style={{ cursor: 'pointer', textDecoration: 'none' }}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            onVerDetalle(cuadrilla);
                          }
                        }}
                        aria-label={`Ver ficha técnica de ${cuadrilla.nombre}`}
                        title="Haga clic para consultar la ficha técnica y dotación completa"
                      >
                        {cuadrilla.nombre}
                      </span>
                      <span className={tableStyles.cellSecondary} style={{ fontSize: '11px' }}>
                        ID: {cuadrilla.id.substring(0, 8)}...
                      </span>
                    </div>
                  </div>
                </td>

                {/* Cuadrante Base */}
                <td>
                  <TableCuadranteTag
                    nombre={cuadrilla.cuadrante?.nombre}
                    vacioTexto="Sin cuadrante"
                  />
                </td>

                {/* Delegado Responsable */}
                <td>
                  <div className={tableStyles.cellStack}>
                    <span className={tableStyles.cellPrimaryDark}>
                      {cuadrilla.delegado?.nombre || 'Sin delegado asignado'}
                    </span>
                    {cuadrilla.delegado?.rut && (
                      <span className={tableStyles.cellSecondary}>
                        RUT: {formatearRutVisual(cuadrilla.delegado.rut)}
                      </span>
                    )}
                  </div>
                </td>

                {/* Dotación Operativa */}
                <td>
                  <div className={tableStyles.cellStack}>
                    <span className={tableStyles.cellMetaRow}>
                      <Users size={14} style={{ color: 'var(--color-primary-teal)' }} aria-hidden="true" />
                      <strong>{cantTrabajadores}</strong> {cantTrabajadores === 1 ? 'operario' : 'operarios'}
                    </span>
                    <span className={tableStyles.cellMetaMuted}>
                      <Wrench size={13} aria-hidden="true" />
                      <strong>{cantRecursos}</strong> {cantRecursos === 1 ? 'recurso' : 'recursos'}
                    </span>
                  </div>
                </td>

                {/* Estado */}
                <td>
                  <BadgeEstadoCuadrilla estado={cuadrilla.estado} />
                </td>

                {/* Acciones */}
                <td className={tableStyles.actionsCell}>
                  <div className={tableStyles.actionsGroup}>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        onVerDetalle(cuadrilla);
                      }}
                      title="Ver dotación completa de la cuadrilla"
                      aria-label={`Ver detalle de cuadrilla ${cuadrilla.nombre}`}
                      icon={<Eye size={14} />}
                    >
                      Detalle
                    </Button>

                    {puedeEditar && !estaInactiva && (
                      <div
                        style={{ display: 'inline-block' }}
                        title={
                          bloqueadaPorMision
                            ? 'No se puede editar una cuadrilla que se encuentra actualmente en misión activa en terreno'
                            : 'Modificar datos, delegado y dotación de la cuadrilla'
                        }
                      >
                        <Button
                          variant="primary"
                          size="sm"
                          disabled={bloqueadaPorMision}
                          onClick={(e) => {
                            e.stopPropagation();
                            onEditarCuadrilla(cuadrilla);
                          }}
                          aria-label={`Editar cuadrilla ${cuadrilla.nombre}`}
                          icon={<Pencil size={14} />}
                          style={{
                            opacity: bloqueadaPorMision ? 0.6 : 1,
                            cursor: bloqueadaPorMision ? 'not-allowed' : 'pointer',
                          }}
                        >
                          Editar
                        </Button>
                      </div>
                    )}

                    {puedeEliminar && !estaInactiva && onDesactivarCuadrilla && (
                      <div
                        style={{ display: 'inline-block' }}
                        title={
                          bloqueadaPorMision
                            ? 'No se puede desactivar una cuadrilla que se encuentra actualmente en misión activa en terreno'
                            : 'Desactivar y retirar de servicio operativo la cuadrilla'
                        }
                      >
                        <Button
                          variant="destructive"
                          size="sm"
                          disabled={bloqueadaPorMision}
                          onClick={() => onDesactivarCuadrilla(cuadrilla)}
                          aria-label={`Desactivar cuadrilla ${cuadrilla.nombre}`}
                          icon={<Trash2 size={14} />}
                          style={{
                            opacity: bloqueadaPorMision ? 0.6 : 1,
                            cursor: bloqueadaPorMision ? 'not-allowed' : 'pointer',
                          }}
                        >
                          Desactivar
                        </Button>
                      </div>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
