'use client';

import React, { useMemo } from 'react';
import { Check, Edit3, Shield } from 'lucide-react';
import {
  DetailDrawer,
  DetailSectionCard,
} from '@/components/common/drawer';
import Button from '@/components/ui/Button';
import Chip from '@/components/ui/Chip';
import { agruparPermisosPorModulo } from '@/services/seguridadService';
import type { RolItem } from '@/types/seguridad';
import PermisosAgrupados from './PermisosAgrupados';
import SinPermisosState from './SinPermisosState';
import RolDetalleInfo from './drawer/RolDetalleInfo';
import InlineNotice from '@/components/ui/InlineNotice';
import { useGestionPermisos } from '@/hooks/useGestionPermisos';

interface RolDetalleDrawerProps {
  rol: RolItem | null;
  usuarioId: string;
  onClose: () => void;
  onRolActualizado?: () => void;
}

export default function RolDetalleDrawer({
  rol,
  usuarioId,
  onClose,
  onRolActualizado,
}: RolDetalleDrawerProps) {
  const {
    modoEdicion,
    activarModoEdicion,
    cancelarEdicion,
    cargandoCatalogo,
    guardando,
    seleccionados,
    permisosBloqueados,
    implicadoPor,
    modulosAgrupados,
    agregadosCount,
    revocadosCount,
    tieneCambios,
    togglePermiso,
    marcarModulo,
    desmarcarModulo,
    guardarCambios,
  } = useGestionPermisos({
    rol,
    usuarioId,
    onExito: onRolActualizado,
  });

  const permisosAgrupadosLectura = useMemo(() => {
    if (!rol || !rol.permisos) return {};
    return agruparPermisosPorModulo(rol.permisos);
  }, [rol]);

  const tienePermisosLectura = Boolean(
    rol && rol.cantidadPermisos > 0 && rol.permisos.length > 0
  );

  const handleCerrar = () => {
    if (guardando) return;
    if (modoEdicion) cancelarEdicion();
    onClose();
  };

  const totalPermisosActuales = modoEdicion
    ? seleccionados.size
    : rol?.cantidadPermisos ?? 0;

  const footerNote = modoEdicion ? (
    <span>
      <strong>Total activos: {seleccionados.size}</strong>
      {tieneCambios && (
        <span>
          {' '}
          ({agregadosCount > 0 ? `+${agregadosCount}` : ''}
          {agregadosCount > 0 && revocadosCount > 0 ? ', ' : ''}
          {revocadosCount > 0 ? `-${revocadosCount}` : ''})
        </span>
      )}
    </span>
  ) : undefined;

  const footerActions = modoEdicion ? (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={guardando}
        onClick={cancelarEdicion}
      >
        Cancelar
      </Button>
      <Button
        type="button"
        variant="primary"
        size="sm"
        loading={guardando}
        disabled={!tieneCambios || guardando}
        onClick={guardarCambios}
        icon={<Check size={14} />}
      >
        Guardar Cambios
      </Button>
    </>
  ) : (
    <Button
      type="button"
      variant="primary"
      size="sm"
      onClick={activarModoEdicion}
      title="Asignar o revocar permisos a este perfil"
      icon={<Edit3 size={14} />}
    >
      Modificar Permisos
    </Button>
  );

  return (
    <DetailDrawer
      isOpen={Boolean(rol)}
      onClose={handleCerrar}
      size="lg"
      entityLabel="Auditoría y Gestión de Perfil"
      entityIcon={<Shield size={12} aria-hidden="true" />}
      title={rol?.nombre || ''}
      titleId="drawer-title"
      busy={guardando}
      closeButtonLabel="Cerrar panel de detalle"
      headerBadges={
        rol ? (
          <>
            <Chip
              variant={modoEdicion ? 'info' : 'inverse'}
              size="sm"
            >
              {modoEdicion ? 'Modo Edición' : 'Modo Lectura'}
            </Chip>
            <Chip variant="inverse" size="sm">
              {totalPermisosActuales}{' '}
              {totalPermisosActuales === 1 ? 'permiso' : 'permisos'}
            </Chip>
          </>
        ) : undefined
      }
      footerNote={footerNote}
      footerActions={footerActions}
    >
      {rol && (
        <>
          <RolDetalleInfo rol={rol} onRolActualizado={onRolActualizado} />

          {!rol.esGlobal &&
            (modoEdicion
              ? Object.values(modulosAgrupados)
                  .flat()
                  .some(
                    (p) =>
                      p.codigo === 'solicitudes_apoyo:gestionar' && seleccionados.has(p.id)
                  )
              : rol.permisos.some((p) => p.codigo === 'solicitudes_apoyo:gestionar')) && (
              <InlineNotice variant="info" title="Recomendación sobre Solicitudes de Apoyo">
                El permiso <strong>Recibir y resolver solicitudes de apoyo</strong> está
                recomendado para roles con <strong>Alcance Global</strong>, ya que requiere
                evaluar disponibilidad, carga activa y proximidad en todos los cuadrantes.
              </InlineNotice>
            )}

          <DetailSectionCard
            title={`Matriz de Permisos (${totalPermisosActuales})`}
            icon={<Shield size={16} aria-hidden="true" />}
            accent="teal"
          >
            {modoEdicion ? (
              cargandoCatalogo ? (
                <div
                  style={{
                    padding: '2rem',
                    textAlign: 'center',
                    color: 'var(--color-text-muted, #5F676E)',
                  }}
                >
                  Cargando catálogo completo de permisos...
                </div>
              ) : (
                <PermisosAgrupados
                  permisosPorModulo={modulosAgrupados}
                  modoEdicion={true}
                  seleccionados={seleccionados}
                  permisosBloqueados={permisosBloqueados}
                  implicadoPor={implicadoPor}
                  onToggle={togglePermiso}
                  onMarcarModulo={marcarModulo}
                  onDesmarcarModulo={desmarcarModulo}
                />
              )
            ) : tienePermisosLectura ? (
              <PermisosAgrupados permisosPorModulo={permisosAgrupadosLectura} />
            ) : (
              <SinPermisosState
                nombreRol={rol.nombre}
                onAsignarPermisos={activarModoEdicion}
              />
            )}
          </DetailSectionCard>
        </>
      )}
    </DetailDrawer>
  );
}
