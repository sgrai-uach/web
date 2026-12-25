'use client';

import React from 'react';
import type { EmpleadoUsuario } from '@/types/empleados';
import Pagination from '@/components/common/Pagination';
import EmptyState from '@/components/common/EmptyState';
import Button from '@/components/ui/Button';
import TableCuadranteTag from '@/components/common/TableCuadranteTag';
import tableStyles from '@/components/common/StandardTable.module.css';
import BadgeEstadoOperativo from './BadgeEstadoOperativo';
import { Trash2, Shield, Phone, Mail, Pencil, UserX } from 'lucide-react';
import { formatearRutVisual } from '@/lib/validations/rut';
import { formatearTelefonoVisual } from '@/lib/validations/telefono';

interface EmpleadoTablaProps {
  empleados: EmpleadoUsuario[];
  cargando: boolean;
  paginaActual: number;
  totalPaginas: number;
  totalItems: number;
  limite: number;
  onCambiarPagina: (pagina: number) => void;
  onCambiarLimite: (limite: number) => void;
  usuarioSeleccionadoId?: string;
  onSelectUsuario: (usuario: EmpleadoUsuario) => void;
  onDarDeBaja?: (usuario: EmpleadoUsuario) => void;
  onLimpiarFiltros?: () => void;
}

export default function EmpleadoTabla({
  empleados,
  cargando,
  paginaActual,
  totalPaginas,
  totalItems,
  limite,
  onCambiarPagina,
  onCambiarLimite,
  usuarioSeleccionadoId,
  onSelectUsuario,
  onDarDeBaja,
  onLimpiarFiltros,
}: EmpleadoTablaProps) {
  return (
    <div className={tableStyles.tableCard}>
      <div className={tableStyles.tableScrollContainer}>
        <table className={tableStyles.table}>
          <thead>
            <tr>
              <th>RUT</th>
              <th>Nombre y apellidos</th>
              <th>Correo</th>
              <th>Teléfono</th>
              <th>Rol / Cargo</th>
              <th>Cuadrante</th>
              <th>Estado Operativo</th>
              <th className={tableStyles.thRight}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {cargando && empleados.length === 0 ? (
              <tr>
                <td colSpan={8} style={{ padding: 0 }}>
                  <div
                    data-testid="empleados-skeleton"
                    aria-busy="true"
                    aria-label="Cargando personal municipal"
                    style={{ padding: '1.5rem' }}
                  >
                    {[0, 1, 2, 3].map((fila) => (
                      <div
                        key={fila}
                        style={{
                          height: '2.25rem',
                          marginBottom: '0.5rem',
                          backgroundColor: 'var(--color-bg-light, #ECEFF3)',
                          borderRadius: '2px',
                          opacity: 1 - fila * 0.15,
                        }}
                      />
                    ))}
                  </div>
                </td>
              </tr>
            ) : empleados.length === 0 ? (
              <tr>
                <td colSpan={8} style={{ padding: 0 }}>
                  <EmptyState
                    icon={<UserX size={28} />}
                    title="No se encontraron funcionarios"
                    description="No hay resultados que coincidan con los filtros aplicados. Adjusta los criterios o limpia los filtros para ver el directorio completo."
                    action={
                      onLimpiarFiltros ? (
                        <button
                          type="button"
                          onClick={onLimpiarFiltros}
                          style={{
                            backgroundColor: 'var(--color-primary-teal, #1B6F7D)',
                            color: '#FFFFFF',
                            border: 'none',
                            padding: '0.5rem 0.875rem',
                            fontSize: '0.8125rem',
                            fontWeight: 700,
                            cursor: 'pointer',
                          }}
                        >
                          Limpiar filtros
                        </button>
                      ) : undefined
                    }
                  />
                </td>
              </tr>
            ) : (
              empleados.map((usr) => {
                const estaSeleccionado = usr.usuario_id === usuarioSeleccionadoId;
                const rolTexto = (usr.rol_nombre || usr.rol_codigo || '').trim();
                const cargoTexto = (usr.cargo || '').trim();
                const mostrarCargo =
                  Boolean(cargoTexto) &&
                  cargoTexto.toLowerCase() !== rolTexto.toLowerCase();
                return (
                  <tr
                    key={usr.usuario_id}
                    onClick={() => onSelectUsuario(usr)}
                    className={`${tableStyles.rowInteractive} ${
                      estaSeleccionado ? tableStyles.rowSelected : ''
                    }`.trim()}
                  >
                    {/* RUT */}
                    <td style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>
                      {formatearRutVisual(usr.rut)}
                    </td>

                    {/* Nombre y apellidos */}
                    <td style={{ minWidth: '165px' }}>
                      <div style={{ fontWeight: 700, color: 'var(--color-text-dark, #2B2B2B)' }}>
                        {usr.nombres} {usr.apellidos}
                      </div>
                      {!usr.usuario_activo && (
                        <div
                          style={{
                            fontSize: '0.7rem',
                            color: 'var(--color-danger, #D32F2F)',
                            marginTop: '0.15rem',
                            fontWeight: 700,
                          }}
                        >
                          FUNCIONARIO DADO DE BAJA
                        </div>
                      )}
                    </td>

                    {/* Correo */}
                    <td style={{ maxWidth: '195px' }}>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.35rem',
                          color: 'var(--color-text-dark, #2B2B2B)',
                          fontSize: '0.8125rem',
                          minWidth: 0,
                          maxWidth: '195px',
                        }}
                      >
                        <Mail size={13} style={{ color: '#64748B', flexShrink: 0 }} />
                        <span
                          title={usr.email}
                          style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                        >
                          {usr.email}
                        </span>
                      </div>
                    </td>

                    {/* Teléfono */}
                    <td style={{ whiteSpace: 'nowrap' }}>
                      {usr.telefono ? (
                        <span className={tableStyles.cellMetaMuted}>
                          <Phone size={12} style={{ flexShrink: 0 }} aria-hidden="true" />
                          <span>{formatearTelefonoVisual(usr.telefono)}</span>
                        </span>
                      ) : (
                        <span className={tableStyles.cellEmpty}>—</span>
                      )}
                    </td>

                    {/* Rol / Cargo */}
                    <td style={{ minWidth: '215px', maxWidth: '270px' }}>
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '6px' }}>
                        <Shield
                          size={13}
                          style={{ color: 'var(--color-primary-teal, #2D5E6E)', flexShrink: 0, marginTop: '2px' }}
                          aria-hidden="true"
                        />
                        <div className={tableStyles.cellStack}>
                          <span className={tableStyles.cellPrimaryDark}>
                            {rolTexto}
                          </span>
                          {mostrarCargo && (
                            <span className={tableStyles.cellSecondary}>
                              {cargoTexto}
                            </span>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Cuadrante */}
                    <td>
                      <TableCuadranteTag
                        nombre={usr.cuadrante_nombre}
                        vacioTexto="Sin cuadrante"
                      />
                    </td>

                    {/* Estado Operativo (disponibilidad actual) */}
                    <td>
                      <BadgeEstadoOperativo estado={usr.estado_operativo} />
                    </td>

                    {/* Botones de acción: Editar y Baja lógica */}
                    <td className={tableStyles.actionsCell}>
                      <div className={tableStyles.actionsGroup}>
                        <Button
                          type="button"
                          variant="primary"
                          size="sm"
                          icon={<Pencil size={14} />}
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectUsuario(usr);
                          }}
                          title={`Editar antecedentes de ${usr.nombres} ${usr.apellidos}`}
                          aria-label={`Editar antecedentes de ${usr.nombres} ${usr.apellidos}`}
                        >
                          Editar
                        </Button>

                        {usr.usuario_activo && onDarDeBaja && (
                          <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            icon={<Trash2 size={14} />}
                            onClick={(e) => {
                              e.stopPropagation();
                              onDarDeBaja(usr);
                            }}
                            title={`Dar de baja a ${usr.nombres} ${usr.apellidos}`}
                            aria-label={`Dar de baja a ${usr.nombres} ${usr.apellidos}`}
                          >
                            Eliminar
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {totalItems > 0 && (
        <Pagination
          paginaActual={paginaActual}
          totalPaginas={totalPaginas}
          totalItems={totalItems}
          limite={limite}
          onCambiarPagina={onCambiarPagina}
          onCambiarLimite={onCambiarLimite}
          nombreEntidad="personal municipal"
          opcionesLimite={[10, 20, 50]}
        />
      )}
    </div>
  );
}
