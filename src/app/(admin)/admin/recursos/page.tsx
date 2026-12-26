'use client';

import { useState, useCallback, useEffect } from 'react';
import type {
  CampoOrdenRecursos,
  FiltrosRecursosState,
  EstadoRecurso,
  RecursoItem,
} from '@/types/recurso';
import { toggleSortDirection } from '@/lib/utils/tableSortUtils';
import { useRecursos } from '@/hooks/useRecursos';
import { useAplicarCuadranteInicial } from '@/hooks/useCuadranteInicialUsuario';
import { useToast } from '@/components/ui/Toast';
import { useSimulatedSession } from '@/context/SimulatedSessionContext';
import RecursosHeader from '@/components/admin/recursos/RecursosHeader';
import RecursosFiltros from '@/components/admin/recursos/RecursosFiltros';
import RecursosTabla from '@/components/admin/recursos/RecursosTabla';
import RecursoEditarModal from '@/components/admin/recursos/RecursoEditarModal';
import RecursoEliminarModal from '@/components/admin/recursos/RecursoEliminarModal';
import Pagination from '@/components/common/Pagination';
import AccesoDenegadoState from '@/components/admin/recursos/AccesoDenegadoState';
import { toUserFriendlyErrorMessage } from '@/lib/utils/errorUtils';

export default function RecursosPage() {
  const { showError, showSuccess } = useToast();
  const { usuarioActivo, cambiarUsuarioPorId, hasPermission, isMounted } = useSimulatedSession();
  const [recursoAEditar, setRecursoAEditar] = useState<RecursoItem | null>(null);
  const [recursoAEliminar, setRecursoAEliminar] = useState<RecursoItem | null>(null);
  const puedeCrear = Boolean(isMounted && hasPermission('recursos:crear'));
  const puedeEditar = Boolean(isMounted && hasPermission('recursos:editar'));

  const [filtros, setFiltros] = useState<FiltrosRecursosState>({
    pagina: 1,
    limite: 10,
    busqueda: '',
    estado: undefined,
    cuadranteId: undefined,
    esIndividual: undefined,
  });

  useAplicarCuadranteInicial({
    onAplicar: ({ cuadranteId }) => {
      setFiltros((prev) => (prev.cuadranteId ? prev : { ...prev, cuadranteId, pagina: 1 }));
    },
  });

  const {
    recursos,
    meta,
    cargando,
    error,
    statusCode,
    actualizarRecursoEnLista,
    removerRecursoDeLista,
  } = useRecursos(filtros, usuarioActivo.id);

  const puedeEliminar = Boolean(
    isMounted &&
      (usuarioActivo.rol === 'Administrador' ||
        Boolean(usuarioActivo.esAdmin) ||
        (hasPermission ? hasPermission('recursos:eliminar') : false))
  );

  const handleEliminacionExitosa = useCallback(
    (recursoEliminado: RecursoItem) => {
      removerRecursoDeLista(recursoEliminado.id);
      showSuccess(
        `El recurso "${recursoEliminado.nombre}" ha sido dado de baja exitosamente del inventario activo.`,
        'Baja de Recurso Confirmada'
      );
    },
    [removerRecursoDeLista, showSuccess]
  );

  const handleGuardadoExitoso = useCallback(
    (recursoActualizado: RecursoItem) => {
      actualizarRecursoEnLista(recursoActualizado);
      showSuccess(
        `El recurso "${recursoActualizado.nombre}" ha sido actualizado exitosamente.`,
        'Recurso Actualizado'
      );
    },
    [actualizarRecursoEnLista, showSuccess]
  );

  useEffect(() => {
    if (error && statusCode !== 403) {
      showError(toUserFriendlyErrorMessage(error), 'Error al cargar recursos');
    }
  }, [error, statusCode, showError]);

  const handleCambiarBusqueda = useCallback((busqueda: string) => {
    setFiltros((prev) => ({ ...prev, busqueda, pagina: 1 }));
  }, []);

  const handleCambiarEstado = useCallback((estado?: EstadoRecurso) => {
    setFiltros((prev) => ({ ...prev, estado, pagina: 1 }));
  }, []);

  const handleCambiarCuadrante = useCallback((cuadrante?: string) => {
    setFiltros((prev) => ({
      ...prev,
      cuadranteNombre: cuadrante,
      cuadranteId: undefined,
      pagina: 1,
    }));
  }, []);

  const handleCambiarEsIndividual = useCallback((esIndividual?: boolean) => {
    setFiltros((prev) => ({ ...prev, esIndividual, pagina: 1 }));
  }, []);

  const handleLimpiarFiltros = useCallback(() => {
    setFiltros({
      pagina: 1,
      limite: 10,
      busqueda: '',
      estado: undefined,
      cuadranteId: undefined,
      cuadranteNombre: undefined,
      esIndividual: undefined,
    });
  }, []);

  const handleCambiarPagina = useCallback((nuevaPagina: number) => {
    setFiltros((prev) => ({ ...prev, pagina: nuevaPagina }));
  }, []);

  const handleCambiarLimite = useCallback((nuevoLimite: number) => {
    setFiltros((prev) => ({ ...prev, limite: nuevoLimite, pagina: 1 }));
  }, []);

  const handleOrdenar = useCallback((campo: CampoOrdenRecursos) => {
    setFiltros((prev) => {
      const next = toggleSortDirection(
        prev.ordenarPor ?? 'creadoEn',
        prev.orden ?? 'desc',
        campo,
        ['creadoEn', 'cantidadDisponible']
      );
      return {
        ...prev,
        ordenarPor: next.field,
        orden: next.direction,
        pagina: 1,
      };
    });
  }, []);

  const esFiltroActivo =
    Boolean(filtros.busqueda && filtros.busqueda.trim() !== '') ||
    Boolean(filtros.estado) ||
    Boolean(filtros.cuadranteId) ||
    filtros.esIndividual !== undefined;

  if (statusCode === 403) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6, 24px)' }}>
        <RecursosHeader
          totalRecursos={0}
          usuarioActivoId={usuarioActivo.id}
          onCambiarUsuario={cambiarUsuarioPorId}
          tieneAcceso={false}
          puedeCrear={false}
        />
        <AccesoDenegadoState
          rolUsuario={usuarioActivo.rol}
        />
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6, 24px)' }}>
      <RecursosHeader
        totalRecursos={meta.total}
        usuarioActivoId={usuarioActivo.id}
        onCambiarUsuario={cambiarUsuarioPorId}
        tieneAcceso={true}
        puedeCrear={puedeCrear}
      />

      <RecursosFiltros
        busqueda={filtros.busqueda || ''}
        estado={filtros.estado}
        cuadranteId={filtros.cuadranteId}
        cuadranteNombre={filtros.cuadranteNombre}
        esIndividual={filtros.esIndividual}
        onCambiarBusqueda={handleCambiarBusqueda}
        onCambiarEstado={handleCambiarEstado}
        onCambiarCuadrante={handleCambiarCuadrante}
        onCambiarEsIndividual={handleCambiarEsIndividual}
        onLimpiarFiltros={handleLimpiarFiltros}
        contadoresTipo={{
          total: meta.total,
          individual: recursos.filter((r) => r.esIndividual).length,
          granel: recursos.filter((r) => !r.esIndividual).length,
        }}
      />

      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <RecursosTabla
          recursos={recursos}
          cargando={cargando}
          esFiltroActivo={esFiltroActivo}
          onLimpiarFiltros={handleLimpiarFiltros}
          onEditarRecurso={puedeEditar ? setRecursoAEditar : undefined}
          onEliminarRecurso={setRecursoAEliminar}
          puedeCrear={puedeCrear}
          puedeEditar={puedeEditar}
          puedeEliminar={puedeEliminar}
          ordenarPor={filtros.ordenarPor ?? 'creadoEn'}
          orden={filtros.orden ?? 'desc'}
          onOrdenar={handleOrdenar}
        />

        <Pagination
          pagina={meta.pagina}
          limite={meta.limite}
          total={meta.total}
          totalPaginas={meta.totalPaginas}
          onCambiarPagina={handleCambiarPagina}
          onCambiarLimite={handleCambiarLimite}
          nombreEntidad="recursos registrados"
        />
      </div>

      {/* Modal Interactivo de Edición de Recurso */}
      <RecursoEditarModal
        isOpen={Boolean(recursoAEditar && puedeEditar)}
        recurso={recursoAEditar}
        usuarioActivoId={usuarioActivo.id}
        onCerrar={() => setRecursoAEditar(null)}
        onGuardadoExitoso={handleGuardadoExitoso}
      />

      {/* Modal Interactivo de Confirmación de Baja Lógica */}
      <RecursoEliminarModal
        isOpen={Boolean(recursoAEliminar && puedeEliminar)}
        recurso={recursoAEliminar}
        usuarioActivoId={usuarioActivo.id}
        onCerrar={() => setRecursoAEliminar(null)}
        onEliminacionExitosa={handleEliminacionExitosa}
      />
    </div>
  );
}
