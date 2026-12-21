'use client';

import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import AccesoDenegadoState from '@/components/admin/roles-permisos/AccesoDenegadoState';
import ConfirmarEliminarRolModal from '@/components/admin/roles-permisos/ConfirmarEliminarRolModal';
import CrearRolModal from '@/components/admin/roles-permisos/CrearRolModal';
import RolDetalleDrawer from '@/components/admin/roles-permisos/RolDetalleDrawer';
import RolesFiltros from '@/components/admin/roles-permisos/RolesFiltros';
import RolesGrid from '@/components/admin/roles-permisos/RolesGrid';
import RolesHeader, {
  USUARIOS_SIMULADOS,
} from '@/components/admin/roles-permisos/RolesHeader';
import RolesSkeleton from '@/components/admin/roles-permisos/RolesSkeleton';
import Button from '@/components/ui/Button';
import { useAuth } from '@/context/AuthContext';
import { useRolesPermisos } from '@/hooks/useRolesPermisos';
import type { RolItem } from '@/types/seguridad';

export default function RolesPermisosPage() {
  const { tienePermiso } = useAuth();
  const [modalCrearAbierto, setModalCrearAbierto] = useState(false);
  const [rolAEliminar, setRolAEliminar] = useState<RolItem | null>(null);

  const {
    usuarioActivo,
    setUsuarioActivo,
    roles,
    cargando,
    refrescando,
    creandoRol,
    eliminandoRol,
    errorRbac,
    rolSeleccionado,
    setRolSeleccionado,
    handleRolActualizado,
    handleCrearRol,
    handleEliminarRol,
    busqueda,
    setBusqueda,
    filtroTipo,
    setFiltroTipo,
    filtroEstado,
    setFiltroEstado,
    handleRefrescarManual,
    metricas,
    busquedaActiva,
    limpiarFiltros,
  } = useRolesPermisos();

  const puedeCrearRoles = tienePermiso('seguridad:roles:crear') || usuarioActivo.esAdmin;
  const puedeEliminarRoles = tienePermiso('seguridad:roles:eliminar') || usuarioActivo.esAdmin;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6, 24px)' }}>
      <RolesHeader
        usuarioActivo={usuarioActivo}
        onCambiarUsuario={(nuevo) => {
          setUsuarioActivo(nuevo);
          setRolSeleccionado(null);
        }}
        metricas={metricas}
        tieneAcceso={!errorRbac}
      />

      {errorRbac ? (
        <AccesoDenegadoState
          rolUsuario={usuarioActivo.rol}
          onCambiarAAdmin={() => setUsuarioActivo(USUARIOS_SIMULADOS[0])}
        />
      ) : (
        <>
          {puedeCrearRoles && (
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Button
                type="button"
                variant="primary"
                onClick={() => setModalCrearAbierto(true)}
              >
                <Plus size={16} aria-hidden="true" />
                Nuevo Rol
              </Button>
            </div>
          )}

          <RolesFiltros
            busqueda={busqueda}
            onBusquedaChange={setBusqueda}
            filtroTipo={filtroTipo}
            onFiltroTipoChange={setFiltroTipo}
            filtroEstado={filtroEstado}
            onFiltroEstadoChange={setFiltroEstado}
            onRefrescar={handleRefrescarManual}
            cargando={refrescando}
            contadoresTipo={{
              TODOS: metricas.totalPerfiles,
              SISTEMA: metricas.perfilesSistema,
              PERSONALIZADO: Math.max(0, metricas.totalPerfiles - metricas.perfilesSistema),
            }}
            contadoresEstado={{
              TODOS: metricas.totalPerfiles,
              CON_PERMISOS: metricas.perfilesConPermisos,
              SIN_PERMISOS: metricas.perfilesSinPermisos,
            }}
          />

          {cargando && roles.length === 0 ? (
            <RolesSkeleton />
          ) : (
            <RolesGrid
              roles={roles}
              onSeleccionarRol={(rol) => setRolSeleccionado(rol)}
              puedeEliminar={puedeEliminarRoles}
              onEliminarRol={(rol) => setRolAEliminar(rol)}
              busquedaActiva={busquedaActiva}
              onLimpiarFiltros={limpiarFiltros}
            />
          )}
        </>
      )}

      <RolDetalleDrawer
        rol={rolSeleccionado}
        usuarioId={usuarioActivo.id}
        onClose={() => setRolSeleccionado(null)}
        onRolActualizado={handleRolActualizado}
      />

      <CrearRolModal
        abierto={modalCrearAbierto}
        guardando={creandoRol}
        usuarioId={usuarioActivo.id}
        onCerrar={() => setModalCrearAbierto(false)}
        onConfirmar={handleCrearRol}
      />

      <ConfirmarEliminarRolModal
        rol={rolAEliminar}
        eliminando={eliminandoRol}
        onCerrar={() => setRolAEliminar(null)}
        onConfirmar={async (id) => {
          const ok = await handleEliminarRol(id);
          if (ok) setRolAEliminar(null);
        }}
      />
    </div>
  );
}
