'use client';

import React, { useState, useCallback, useContext } from 'react';
import { useSearchParams } from 'next/navigation';
import { useSimulatedSession } from '@/context/SimulatedSessionContext';
import { AuthContext } from '@/context/AuthContext';
import { useEventosAsistenciaSocial } from '@/hooks/useEventosAsistenciaSocial';
import { useEventoAtpEliminadoSocket } from '@/hooks/useEventoAtpEliminadoSocket';
import AsistenciaSocialHeader from './AsistenciaSocialHeader';
import AsistenciaSocialFiltros from './AsistenciaSocialFiltros';
import AsistenciaSocialTabla from './AsistenciaSocialTabla';
import AsistenciaSocialEmptyState from './AsistenciaSocialEmptyState';
import AccesoDenegadoState from '@/components/common/AccesoDenegadoState';
import type {
  FiltrosEventosAsistenciaSocialState,
  PrioridadEventoSocial,
  EstadoEventoSocial,
} from '@/types/asistenciaSocial';

interface AsistenciaSocialClientProps {
  basePath?: string;
}

const ESTADOS_VALIDOS: EstadoEventoSocial[] = [
  'PENDIENTE',
  'ASIGNADO',
  'EN_EVALUACION_FIBE',
  'FINALIZADO',
  'DESCARTADO',
];

export default function AsistenciaSocialClient({
  basePath = '/gestion/asistente-social',
}: AsistenciaSocialClientProps) {
  const searchParams = useSearchParams();
  const { usuarioActivo, hasPermission } = useSimulatedSession();
  const auth = useContext(AuthContext);

  const tienePermisoCrear = auth
    ? !auth.cargando &&
      auth.estaAutenticado &&
      auth.tienePermiso('asistencia_social:crear')
    : hasPermission('asistencia_social:crear');

  const puedeCrear = tienePermisoCrear;
  const puedeAsignar = tienePermisoCrear;
  const userIdActivo = auth?.usuario?.id ?? usuarioActivo.id;
  const esAdmin = auth
    ? !auth.cargando &&
      auth.estaAutenticado &&
      (auth.usuario?.rolCodigo === 'ADMIN' ||
        auth.usuario?.rolCodigo === 'ADMINISTRADOR' ||
        auth.usuario?.rolNombre === 'Administrador')
    : usuarioActivo.rol === 'Administrador' || Boolean(usuarioActivo.esAdmin);

  const tienePermisoLectura = auth
    ? !auth.cargando &&
      auth.estaAutenticado &&
      (tienePermisoCrear || auth.tienePermiso('asistencia_social:leer'))
    : tienePermisoCrear ||
      usuarioActivo.rol === 'Asistente Social' ||
      hasPermission('asistencia_social:leer');

  const tienePermisoFibe =
    hasPermission('asistencia_social:fibe:gestionar') ||
    Boolean(auth?.tienePermiso && auth.tienePermiso('asistencia_social:fibe:gestionar'));

  const puedeGestionarFibe = tienePermisoFibe;

  const estadoParam = searchParams.get('estado');
  const estadoInicial: EstadoEventoSocial | undefined =
    estadoParam === 'TODOS'
      ? undefined
      : estadoParam && ESTADOS_VALIDOS.includes(estadoParam as EstadoEventoSocial)
        ? (estadoParam as EstadoEventoSocial)
        : undefined;

  const [filtros, setFiltros] = useState<FiltrosEventosAsistenciaSocialState>(() => ({
    pagina: 1,
    limite: 10,
    busqueda: '',
    delegacionId: undefined,
    prioridad: undefined,
    estado: estadoInicial,
  }));

  const { eventos, meta, cargando, recargar, actualizarEventoLocalmente } =
    useEventosAsistenciaSocial(filtros, userIdActivo);

  /**
   * Reacciona a la baja lógica de un Evento ATP (H63).
   *
   * - Si el evento eliminado era el filtro activo, se limpia el filtro y se
   *   reinicia la paginación (una sola consulta, disparada por el efecto del
   *   hook de listado).
   * - En cualquier otro caso se recarga la bandeja una única vez, preservando
   *   los datos ya cargados para evitar el parpadeo de estado vacío.
   */
  useEventoAtpEliminadoSocket({
    enabled: tienePermisoLectura,
    onEliminado: (payload) => {
      const filtroActivo = filtros.eventoAtpId === payload.id;

      if (filtroActivo) {
        setFiltros((prev) => ({
          ...prev,
          eventoAtpId: undefined,
          pagina: 1,
        }));
        return;
      }

      void recargar();
    },
  });

  const handleCambiarBusqueda = useCallback((busqueda: string) => {
    setFiltros((prev) => ({ ...prev, busqueda, pagina: 1 }));
  }, []);

  const handleCambiarDelegacion = useCallback((delegacionId?: string) => {
    setFiltros((prev) => ({ ...prev, delegacionId, pagina: 1 }));
  }, []);

  const handleCambiarPrioridad = useCallback((prioridad?: PrioridadEventoSocial) => {
    setFiltros((prev) => ({ ...prev, prioridad, pagina: 1 }));
  }, []);

  const handleCambiarEstado = useCallback((estado?: EstadoEventoSocial) => {
    setFiltros((prev) => ({ ...prev, estado, pagina: 1 }));
  }, []);

  const handleCambiarEventoAtp = useCallback((eventoAtpId?: string) => {
    setFiltros((prev) => ({ ...prev, eventoAtpId, pagina: 1 }));
  }, []);

  const handleLimpiarFiltros = useCallback(() => {
    setFiltros({
      pagina: 1,
      limite: 10,
      busqueda: '',
      delegacionId: undefined,
      prioridad: undefined,
      estado: undefined,
      eventoAtpId: undefined,
    });
  }, []);

  const handleCambiarPagina = useCallback((nuevaPagina: number) => {
    setFiltros((prev) => ({ ...prev, pagina: nuevaPagina }));
  }, []);

  if (!tienePermisoLectura) {
    return (
      <AccesoDenegadoState
        rolUsuario={usuarioActivo.rol}
        modulo="el Módulo de Asistencia Social"
        permisoRequerido="asistencia_social:leer"
        mensajePersonalizado="Se requieren credenciales de Encargado, Administrador o Asistente Social para revisar la bandeja de casos sociales."
        botonVolverHref="/gestion"
        botonVolverTexto="Volver a Operaciones"
      />
    );
  }

  const tieneFiltrosActivos =
    Boolean(filtros.busqueda) ||
    Boolean(filtros.delegacionId) ||
    Boolean(filtros.prioridad) ||
    Boolean(filtros.eventoAtpId) ||
    Boolean(filtros.estado);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6, 24px)' }}>
      {/* Header Institucional con Título y Acción Crear */}
      <AsistenciaSocialHeader
        totalCasos={meta.total}
        puedeCrear={puedeCrear}
        basePath={basePath}
      />

      {/* Barra de Filtros y Búsqueda */}
      <AsistenciaSocialFiltros
        filtros={filtros}
        onCambiarBusqueda={handleCambiarBusqueda}
        onCambiarDelegacion={handleCambiarDelegacion}
        onCambiarPrioridad={handleCambiarPrioridad}
        onCambiarEstado={handleCambiarEstado}
        onCambiarEventoAtp={handleCambiarEventoAtp}
        onLimpiarFiltros={handleLimpiarFiltros}
      />

      {/* Tabla de Eventos o Estado Vacío */}
      {!cargando && eventos.length === 0 ? (
        <AsistenciaSocialEmptyState
          tieneFiltros={tieneFiltrosActivos}
          onLimpiarFiltros={handleLimpiarFiltros}
          puedeCrear={puedeCrear}
          basePath={basePath}
        />
      ) : (
        <AsistenciaSocialTabla
          eventos={eventos}
          meta={meta}
          onCambiarPagina={handleCambiarPagina}
          cargando={cargando}
          puedeAsignar={puedeAsignar}
          puedeGestionarFibe={puedeGestionarFibe}
          esAdmin={esAdmin}
          usuarioId={userIdActivo}
          onEventoActualizado={(actualizado) => {
            if (actualizado) {
              actualizarEventoLocalmente(actualizado);
            } else {
              void recargar();
            }
          }}
        />
      )}
    </div>
  );
}
