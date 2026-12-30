'use client';

import React, { useState, useCallback, useContext } from 'react';
import { useSearchParams } from 'next/navigation';
import { useSimulatedSession } from '@/context/SimulatedSessionContext';
import { AuthContext } from '@/context/AuthContext';
import { usePermisosAsistenciaSocial } from '@/hooks/usePermisosAsistenciaSocial';
import { useEventosAsistenciaSocial } from '@/hooks/useEventosAsistenciaSocial';
import { useEventoAtpEliminadoSocket } from '@/hooks/useEventoAtpEliminadoSocket';
import AsistenciaSocialHeader from './AsistenciaSocialHeader';
import AsistenciaSocialFiltros from './AsistenciaSocialFiltros';
import AsistenciaSocialTabla from './AsistenciaSocialTabla';
import AsistenciaSocialEmptyState from './AsistenciaSocialEmptyState';
import AccesoDenegadoState from '@/components/common/AccesoDenegadoState';
import type {
  CampoOrdenAsistenciaSocial,
  FiltrosEventosAsistenciaSocialState,
  PrioridadEventoSocial,
  EstadoEventoSocial,
} from '@/types/asistenciaSocial';
import { toggleSortDirection } from '@/lib/utils/tableSortUtils';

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
  const { usuarioActivo } = useSimulatedSession();
  const auth = useContext(AuthContext);
  const permisos = usePermisosAsistenciaSocial();

  const {
    cargando: cargandoSesion,
    sesionLista,
    usuarioId: userIdActivo,
    esAdmin,
    puedeLeer: tienePermisoLectura,
    puedeCrear,
    puedeAsignar,
    puedeGestionarFibe,
  } = permisos;

  const estadoParam = searchParams.get('estado');
  const estadoInicial: EstadoEventoSocial | undefined =
    estadoParam === 'TODOS'
      ? undefined
      : estadoParam && ESTADOS_VALIDOS.includes(estadoParam as EstadoEventoSocial)
        ? (estadoParam as EstadoEventoSocial)
        : undefined;

  const [modalAbierto, setModalAbierto] = useState(false);
  const [filtros, setFiltros] = useState<FiltrosEventosAsistenciaSocialState>(() => ({
    pagina: 1,
    limite: 10,
    busqueda: '',
    cuadranteId: undefined,
    prioridad: undefined,
    estado: estadoInicial,
  }));

  const {
    eventos,
    eventosConocidos,
    meta,
    cargando,
    recargar,
    actualizarEventoLocalmente,
  } = useEventosAsistenciaSocial(filtros, userIdActivo ?? undefined);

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

  const handleCambiarCuadrante = useCallback((cuadranteId?: string) => {
    setFiltros((prev) => ({ ...prev, cuadranteId, pagina: 1 }));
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
      cuadranteId: undefined,
      prioridad: undefined,
      estado: undefined,
      eventoAtpId: undefined,
    });
  }, []);

  const handleCambiarPagina = useCallback((nuevaPagina: number) => {
    setFiltros((prev) => ({ ...prev, pagina: nuevaPagina }));
  }, []);

  const handleOrdenar = useCallback((campo: CampoOrdenAsistenciaSocial) => {
    setFiltros((prev) => {
      const next = toggleSortDirection(
        prev.ordenarPor ?? 'creadoEn',
        prev.orden ?? 'desc',
        campo,
        ['creadoEn', 'prioridad', 'personasAfectadas']
      );
      return {
        ...prev,
        ordenarPor: next.field,
        orden: next.direction,
        pagina: 1,
      };
    });
  }, []);

  if (cargandoSesion) {
    return (
      <div
        role="status"
        aria-live="polite"
        style={{
          padding: 'var(--space-6, 24px)',
          color: 'var(--color-text-muted, #5F676E)',
          fontSize: 'var(--font-size-sm, 13px)',
        }}
      >
        Cargando sesión y permisos de Asistencia Social...
      </div>
    );
  }

  if (!sesionLista || !tienePermisoLectura) {
    return (
      <AccesoDenegadoState
        rolUsuario={auth?.usuario?.rolNombre ?? usuarioActivo.rol}
        modulo="el Módulo de Asistencia Social"
        permisoRequerido="asistencia_social:leer"
        mensajePersonalizado="No cuenta con un permiso vigente para revisar la bandeja de casos sociales. Solicite asistencia_social:leer, asistencia_social:crear o asistencia_social:fibe:gestionar."
        botonVolverHref="/gestion"
        botonVolverTexto="Volver a Operaciones"
      />
    );
  }

  const tieneFiltrosActivos =
    Boolean(filtros.busqueda) ||
    Boolean(filtros.cuadranteId) ||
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
        onCambiarCuadrante={handleCambiarCuadrante}
        onCambiarPrioridad={handleCambiarPrioridad}
        onCambiarEstado={handleCambiarEstado}
        onCambiarEventoAtp={handleCambiarEventoAtp}
        onLimpiarFiltros={handleLimpiarFiltros}
      />

      {/* Tabla de Eventos o Estado Vacío */}
      {!cargando && eventos.length === 0 && !modalAbierto ? (
        <AsistenciaSocialEmptyState
          tieneFiltros={tieneFiltrosActivos}
          onLimpiarFiltros={handleLimpiarFiltros}
          puedeCrear={puedeCrear}
          basePath={basePath}
        />
      ) : (
        <AsistenciaSocialTabla
          eventos={eventos}
          eventosConocidos={eventosConocidos}
          meta={meta}
          onCambiarPagina={handleCambiarPagina}
          cargando={cargando}
          puedeAsignar={puedeAsignar}
          puedeGestionarFibe={puedeGestionarFibe}
          esAdmin={esAdmin}
          usuarioId={userIdActivo ?? undefined}
          ordenarPor={filtros.ordenarPor ?? 'creadoEn'}
          orden={filtros.orden ?? 'desc'}
          onOrdenar={handleOrdenar}
          onEventoActualizado={(actualizado) => {
            if (actualizado) {
              actualizarEventoLocalmente(actualizado);
            } else {
              void recargar();
            }
          }}
          onModalAbiertoChange={setModalAbierto}
        />
      )}
    </div>
  );
}
