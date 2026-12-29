'use client';

import React from 'react';
import {
  Activity,
  AlertTriangle,
  Car,
  CheckCircle2,
  Clock,
  Compass,
  ExternalLink,
  Eye,
  Pencil,
  ShieldAlert,
  Trash2,
  Users,
  XCircle,
} from 'lucide-react';
import Chip from '@/components/ui/Chip';
import TableCuadranteTag from '@/components/common/TableCuadranteTag';
import SortableTableHeader, { type SortDirection } from '@/components/common/SortableTableHeader';
import TableRowActions, { type TableRowActionItem } from '@/components/common/TableRowActions';
import tableStyles from '@/components/common/StandardTable.module.css';
import { formatearRutVisual } from '@/lib/validations/rut';
import { formatearTelefonoVisual } from '@/lib/validations/telefono';
import { obtenerVarianteChipEstadoPatrulla } from '@/lib/utils/chipVariants';
import { obtenerNombreCuadrante } from '@/lib/utils/cuadranteUtils';
import type { EstadoPatrullaEnum, PatrullaVerificadoraDTO } from '@/types/patrullas';
import styles from './PatrullasTabla.module.css';

export type CampoOrdenPatrullas = 'nombre' | 'estado';

export interface PatrullasTablaProps {
  patrullas: PatrullaVerificadoraDTO[];
  compact?: boolean;
  onVerDetalle?: (patrulla: PatrullaVerificadoraDTO) => void;
  onEditar?: (patrulla: PatrullaVerificadoraDTO) => void;
  puedeEditar?: boolean;
  onDesactivar?: (patrulla: PatrullaVerificadoraDTO) => void;
  puedeDesactivar?: boolean;
  onSelectMision?: (misionId: string) => void;
  onSelectIncidente?: (incidenteId: string) => void;
  ordenarPor?: CampoOrdenPatrullas;
  orden?: SortDirection;
  onOrdenar?: (campo: CampoOrdenPatrullas) => void;
}

const CONFIG_ESTADOS: Record<
  EstadoPatrullaEnum,
  {
    etiqueta: string;
    icono: React.ComponentType<{ size?: number }>;
  }
> = {
  DISPONIBLE: { etiqueta: 'Disponible', icono: CheckCircle2 },
  EN_VERIFICACION: { etiqueta: 'En Verificación', icono: Compass },
  EN_PREVENCION: { etiqueta: 'En Prevención', icono: ShieldAlert },
  EN_RECUPERACION: { etiqueta: 'En Recuperación', icono: Activity },
  EN_MISION: { etiqueta: 'En Misión', icono: Clock },
  NO_DISPONIBLE: { etiqueta: 'No Disponible', icono: XCircle },
};

const MSG_BLOQUEO_EDITAR =
  'No es posible editar la patrulla mientras se encuentre en verificación o en misión activa';
const MSG_BLOQUEO_DESACTIVAR =
  'No es posible desactivar la patrulla mientras se encuentre en verificación o en misión activa';

/**
 * Listado tabular estándar de Patrullas Verificadoras, homologado con CuadrillasTabla.
 */
export const PatrullasTabla: React.FC<PatrullasTablaProps> = ({
  patrullas,
  compact = false,
  onVerDetalle,
  onEditar,
  puedeEditar = false,
  onDesactivar,
  puedeDesactivar = false,
  onSelectMision,
  onSelectIncidente,
  ordenarPor,
  orden = 'asc',
  onOrdenar,
}) => {
  const mostrarColumnaAcciones = Boolean(
    onVerDetalle || (onEditar && puedeEditar) || (onDesactivar && puedeDesactivar)
  );

  return (
    <div className={tableStyles.tableWrapper} data-testid="patrullas-tabla">
      <table
        className={`${tableStyles.table} ${compact ? tableStyles.tableCompact : ''}`.trim()}
      >
        <thead>
          <tr>
            {onOrdenar ? (
              <SortableTableHeader
                label="Patrulla Verificadora"
                field="nombre"
                activeField={ordenarPor}
                direction={orden}
                onSort={onOrdenar}
              />
            ) : (
              <th>Patrulla Verificadora</th>
            )}
            <th>Cuadrante Base</th>
            <th>Líder Responsable</th>
            <th>Dotación y Móvil</th>
            {onOrdenar ? (
              <SortableTableHeader
                label="Estado y Operación"
                field="estado"
                activeField={ordenarPor}
                direction={orden}
                onSort={onOrdenar}
              />
            ) : (
              <th>Estado y Operación</th>
            )}
            {mostrarColumnaAcciones && (
              <th className={tableStyles.thRight}>Acciones</th>
            )}
          </tr>
        </thead>
        <tbody>
          {patrullas.map((patrulla) => {
            const configEstado =
              CONFIG_ESTADOS[patrulla.estado] || CONFIG_ESTADOS.NO_DISPONIBLE;
            const IconoEstado = configEstado.icono;
            const cantIntegrantes = patrulla.integrantes?.length || 0;
            const misionActiva = patrulla.misionActiva;
            const tieneMision = Boolean(misionActiva && patrulla.estado !== 'DISPONIBLE');
            const estaBloqueada =
              patrulla.estado !== 'DISPONIBLE' || Boolean(patrulla.misionActiva);

            const nombreCuadrante = patrulla.cuadrante?.nombre
              ? patrulla.cuadrante.nombre.startsWith('DEL_')
                ? obtenerNombreCuadrante(patrulla.cuadrante.nombre)
                : patrulla.cuadrante.nombre
              : null;

            const patenteVehiculo = patrulla.vehiculo?.detalles?.patente
              ? String(patrulla.vehiculo.detalles.patente)
              : null;

            const acciones: TableRowActionItem[] = [];
            if (onVerDetalle) {
              acciones.push({
                id: 'detalle',
                label: 'Ver ficha',
                ariaLabel: `Ver ficha de patrulla ${patrulla.nombre}`,
                title: 'Ver ficha técnica completa de la patrulla',
                icon: <Eye size={15} />,
                tone: 'neutral',
                testId: `btn-ver-detalle-${patrulla.id}`,
                onClick: () => onVerDetalle(patrulla),
              });
            }
            if (onEditar && puedeEditar) {
              acciones.push({
                id: 'editar',
                label: 'Editar',
                ariaLabel: estaBloqueada ? MSG_BLOQUEO_EDITAR : 'Editar Patrulla',
                title: estaBloqueada
                  ? MSG_BLOQUEO_EDITAR
                  : 'Modificar cuadrante, vehículo o personal asignado',
                icon: <Pencil size={15} />,
                tone: 'primary',
                disabled: estaBloqueada,
                testId: `btn-editar-patrulla-${patrulla.id}`,
                onClick: () => onEditar(patrulla),
              });
            }
            if (onDesactivar && puedeDesactivar) {
              acciones.push({
                id: 'desactivar',
                label: 'Desactivar',
                ariaLabel: estaBloqueada ? MSG_BLOQUEO_DESACTIVAR : 'Desactivar Patrulla',
                title: estaBloqueada
                  ? MSG_BLOQUEO_DESACTIVAR
                  : 'Dar de baja lógica la patrulla y liberar recursos asignados',
                icon: <Trash2 size={15} />,
                tone: 'danger',
                disabled: estaBloqueada,
                testId: `btn-desactivar-patrulla-${patrulla.id}`,
                onClick: () => onDesactivar(patrulla),
              });
            }

            return (
              <tr
                key={patrulla.id}
                tabIndex={onVerDetalle ? 0 : undefined}
                aria-label={onVerDetalle ? `Ver ficha técnica de ${patrulla.nombre}` : undefined}
                onClick={onVerDetalle ? () => onVerDetalle(patrulla) : undefined}
                onKeyDown={
                  onVerDetalle
                    ? (e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onVerDetalle(patrulla);
                        }
                      }
                    : undefined
                }
                className={onVerDetalle ? tableStyles.rowInteractive : undefined}
                data-testid={`patrulla-row-${patrulla.id}`}
              >
                {/* Patrulla Verificadora */}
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
                      <Car size={18} aria-hidden="true" />
                    </div>
                    <div className={tableStyles.cellStack}>
                      {onVerDetalle ? (
                        <span
                          className={tableStyles.cellPrimary}
                          style={{ cursor: 'pointer' }}
                          role="button"
                          tabIndex={0}
                          onClick={(e) => {
                            e.stopPropagation();
                            onVerDetalle(patrulla);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              e.stopPropagation();
                              onVerDetalle(patrulla);
                            }
                          }}
                          aria-label={`Ver ficha técnica de ${patrulla.nombre}`}
                        >
                          {patrulla.nombre}
                        </span>
                      ) : (
                        <span className={tableStyles.cellPrimary}>{patrulla.nombre}</span>
                      )}
                      <span className={tableStyles.cellSecondary} style={{ fontSize: '11px' }}>
                        {patrulla.codigo
                          ? `Código: ${patrulla.codigo}`
                          : `ID: ${patrulla.id.substring(0, 8)}...`}
                      </span>
                    </div>
                  </div>
                </td>

                {/* Cuadrante Base */}
                <td>
                  <TableCuadranteTag
                    nombre={nombreCuadrante}
                    vacioTexto="Sin cuadrante"
                  />
                </td>

                {/* Líder Responsable */}
                <td>
                  <div className={tableStyles.cellStack}>
                    <span className={tableStyles.cellPrimaryDark}>
                      {patrulla.lider?.nombre || 'Sin líder asignado'}
                    </span>
                    {(patrulla.lider?.rut || patrulla.lider?.telefono) && (
                      <span className={tableStyles.cellSecondary}>
                        {patrulla.lider?.rut
                          ? `RUT: ${formatearRutVisual(patrulla.lider.rut)}`
                          : ''}
                        {patrulla.lider?.rut && patrulla.lider?.telefono ? ' · ' : ''}
                        {patrulla.lider?.telefono
                          ? formatearTelefonoVisual(patrulla.lider.telefono)
                          : ''}
                      </span>
                    )}
                  </div>
                </td>

                {/* Dotación y Móvil */}
                <td>
                  <div className={tableStyles.cellStack}>
                    <span className={tableStyles.cellMetaRow}>
                      <Users
                        size={14}
                        style={{ color: 'var(--color-primary-teal)' }}
                        aria-hidden="true"
                      />
                      <strong>{cantIntegrantes}</strong>{' '}
                      {cantIntegrantes === 1 ? 'funcionario' : 'funcionarios'}
                    </span>
                    <span className={tableStyles.cellMetaMuted}>
                      <Car size={13} aria-hidden="true" />
                      <span>
                        {patrulla.vehiculo?.nombre
                          ? `${patrulla.vehiculo.nombre}${patenteVehiculo ? ` (${patenteVehiculo})` : ''}`
                          : 'Despliegue pedestre'}
                      </span>
                    </span>
                  </div>
                </td>

                {/* Estado y Operación */}
                <td>
                  <div className={styles.estadoStack}>
                    <Chip
                      variant={obtenerVarianteChipEstadoPatrulla(patrulla.estado)}
                      size="sm"
                      icon={<IconoEstado size={12} aria-hidden="true" />}
                      data-testid={`badge-estado-${patrulla.estado.toLowerCase()}`}
                    >
                      {configEstado.etiqueta}
                    </Chip>

                    {tieneMision &&
                      misionActiva &&
                      Boolean(misionActiva.id || misionActiva.incidenteId) && (
                      <div
                        className={styles.misionResumen}
                        onClick={(e) => e.stopPropagation()}
                        onKeyDown={(e) => e.stopPropagation()}
                      >
                        <div className={styles.misionLinksRow}>
                          {misionActiva.id && (
                            <button
                              type="button"
                              className={styles.linkOperativo}
                              onClick={() => onSelectMision?.(misionActiva.id)}
                              title={`Ver detalle de la misión ${misionActiva.codigo}`}
                              data-testid={`link-mision-${misionActiva.codigo}`}
                            >
                              <span>{misionActiva.codigo}</span>
                              <ExternalLink size={10} aria-hidden="true" />
                            </button>
                          )}

                          {misionActiva.incidenteId && (
                            <button
                              type="button"
                              className={styles.linkOperativo}
                              onClick={() =>
                                onSelectIncidente?.(misionActiva.incidenteId as string)
                              }
                              title={`Ver detalle del incidente ${misionActiva.incidenteCodigo || ''}`}
                              data-testid={`link-incidente-${misionActiva.incidenteCodigo || 'inc'}`}
                            >
                              <AlertTriangle
                                size={10}
                                color="var(--color-warning, #E65100)"
                                aria-hidden="true"
                              />
                              <span>{misionActiva.incidenteCodigo || 'Incidente'}</span>
                              <ExternalLink size={10} aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </td>

                {/* Acciones */}
                {mostrarColumnaAcciones && (
                  <td className={tableStyles.actionsCell}>
                    <TableRowActions mode="icon" actions={acciones} />
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default PatrullasTabla;
