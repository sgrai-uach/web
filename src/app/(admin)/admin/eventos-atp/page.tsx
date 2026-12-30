'use client';

import React, { useCallback, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import PageTitleCard from '@/components/common/PageTitleCard';
import CommonAccesoDenegadoState from '@/components/common/AccesoDenegadoState';
import Pagination from '@/components/common/Pagination';
import Button from '@/components/ui/Button';
import InlineNotice from '@/components/ui/InlineNotice';
import { useOptionalToast } from '@/components/ui/Toast';
import EventosAtpFiltros from '@/components/admin/eventos-atp/EventosAtpFiltros';
import EventosAtpTabla from '@/components/admin/eventos-atp/EventosAtpTabla';
import EventosAtpEmptyState from '@/components/admin/eventos-atp/EventosAtpEmptyState';
import EventoAtpResumenDrawer from '@/components/admin/eventos-atp/EventoAtpResumenDrawer';
import EventoAtpEliminarModal from '@/components/admin/eventos-atp/EventoAtpEliminarModal';
import styles from '@/components/admin/eventos-atp/EventosAtpListado.module.css';
import { useEstadoSesionEventoAtp } from '@/hooks/usePermisoEventoAtp';
import { usePuedeLeerEventoAtp } from '@/hooks/usePuedeLeerEventoAtp';
import { usePuedeCrearEventoAtp } from '@/hooks/usePuedeCrearEventoAtp';
import { usePuedeEditarEventoAtp } from '@/hooks/usePuedeEditarEventoAtp';
import { usePuedeEliminarEventoAtp } from '@/hooks/usePuedeEliminarEventoAtp';
import { useEventoAtpActualizadoSocket } from '@/hooks/useEventoAtpActualizadoSocket';
import { useEventoAtpEliminadoSocket } from '@/hooks/useEventoAtpEliminadoSocket';
import { useEventosAtpListado } from '@/hooks/useEventosAtpListado';
import { toggleSortDirection } from '@/lib/utils/tableSortUtils';
import type { CampoOrdenEventosAtp } from '@/types/eventoAtp';
import type {
  EventoAtpActualizadoPayload,
  EventoAtpEliminadoPayload,
  EventoAtpResumen,
} from '@/types/eventoAtp';
import { RUTA_INICIO_GESTION } from '@/lib/constants/routes';

export default function EventosAtpPage() {
  const pathname = usePathname() || '';
  const { cargandoSesion, rolUsuario, userId } = useEstadoSesionEventoAtp();
  const puedeLeer = usePuedeLeerEventoAtp();
  const puedeCrear = usePuedeCrearEventoAtp();
  const puedeEditar = usePuedeEditarEventoAtp();
  const puedeEliminar = usePuedeEliminarEventoAtp();
  const toast = useOptionalToast();

  const basePath = pathname.startsWith('/gestion')
    ? '/gestion/admin/eventos-atp'
    : '/admin/eventos-atp';

  const puedeVer = !cargandoSesion && puedeLeer;
  const [eventoSeleccionado, setEventoSeleccionado] =
    useState<EventoAtpResumen | null>(null);
  const [eventoAEliminar, setEventoAEliminar] =
    useState<EventoAtpResumen | null>(null);

  const {
    eventos,
    meta,
    filtros,
    pagina,
    limite,
    cargando,
    error,
    codigoError,
    actualizarFiltro,
    limpiarFiltros,
    ordenar,
    cambiarPagina,
    cambiarLimite,
    refrescar,
  } = useEventosAtpListado({ enabled: puedeVer });

  const handleEventoActualizado = (
    actualizado: EventoAtpActualizadoPayload
  ) => {
    setEventoSeleccionado((prev) =>
      prev && prev.id === actualizado.id
        ? ({ ...prev, ...actualizado } as EventoAtpResumen)
        : prev
    );
    refrescar();
  };

  useEventoAtpActualizadoSocket({
    enabled: puedeVer,
    onActualizado: handleEventoActualizado,
  });

  const eliminacionesProcesadasRef = useRef<Set<string>>(new Set());

  /**
   * Refresca el listado tras una baja lógica y cierra los paneles asociados.
   *
   * El manejador es idempotente: la acción local y el eco del evento Socket.io
   * `evento_atp:eliminado` convergen en el mismo punto, de modo que el listado
   * se consulta una sola vez por cada Evento ATP eliminado.
   */
  const refrescarTrasEliminacion = useCallback(
    (eventoEliminado: EventoAtpEliminadoPayload) => {
      if (eliminacionesProcesadasRef.current.has(eventoEliminado.id)) return;
      eliminacionesProcesadasRef.current.add(eventoEliminado.id);

      setEventoSeleccionado((prev) =>
        prev?.id === eventoEliminado.id ? null : prev
      );
      setEventoAEliminar((prev) =>
        prev?.id === eventoEliminado.id ? null : prev
      );

      if (eventos.length === 1 && pagina > 1) {
        cambiarPagina(pagina - 1);
      } else {
        refrescar();
      }
    },
    [cambiarPagina, eventos.length, pagina, refrescar]
  );

  useEventoAtpEliminadoSocket({
    enabled: puedeVer,
    onEliminado: (payload) => {
      const propia =
        Boolean(userId) && payload.eliminadoPorId === userId;
      const yaProcesada = eliminacionesProcesadasRef.current.has(payload.id);

      refrescarTrasEliminacion(payload);

      // El eco de la baja ejecutada por el propio usuario no genera un aviso
      // adicional: el toast de éxito lo emite la acción local.
      if (propia || yaProcesada) return;

      toast?.showWarning(
        `El Evento ATP ${payload.codigo} fue dado de baja por otro usuario.`,
        'Evento ATP eliminado'
      );
    },
  });

  const handleEliminadoExitoso = (payload: EventoAtpEliminadoPayload) => {
    refrescarTrasEliminacion(payload);
    toast?.showSuccess(
      `El Evento ATP ${payload.codigo} fue dado de baja. Sus vínculos históricos se conservan para auditoría.`,
      'Evento ATP eliminado'
    );
  };

  const tieneFiltros =
    filtros.estado !== 'TODOS' ||
    filtros.tipoAmenaza !== '' ||
    filtros.fechaDesde !== '' ||
    filtros.fechaHasta !== '' ||
    filtros.busqueda.trim() !== '';

  if (cargandoSesion) {
    return null;
  }

  if (!puedeVer || codigoError === 403) {
    return (
      <div className={styles.page}>
        <Breadcrumbs
          items={[
            { label: 'Inicio', href: '/gestion' },
            { label: 'Eventos ATP' },
          ]}
        />
        <CommonAccesoDenegadoState
          rolUsuario={rolUsuario}
          modulo="el Catálogo de Eventos ATP"
          mensajePersonalizado="Se requiere el permiso 'eventos_atp:leer' o el rol Administrador para consultar el catálogo y el resumen de Eventos ATP."
          botonVolverHref={RUTA_INICIO_GESTION}
          botonVolverTexto="Volver al Panel de Administración"
        />
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <Breadcrumbs
        items={[
          { label: 'Inicio', href: '/' },
          { label: 'Administración' },
          { label: 'Eventos ATP' },
        ]}
      />

      <PageTitleCard
        title="Eventos de Alerta Temprana Preventiva"
        badge={
          !cargando && meta.total > 0
            ? `${meta.total} ${meta.total === 1 ? 'evento' : 'eventos'}`
            : undefined
        }
        description="Monitoree las alertas comunales, revise su vigencia y dimensione el volumen de incidentes, prevención, recuperación y asistencia social agrupados por evento."
        actionSlot={
          puedeCrear ? (
            <Button href={`${basePath}/nuevo`} variant="primary">
              + Nuevo Evento ATP
            </Button>
          ) : undefined
        }
      />

      <EventosAtpFiltros
        filtros={filtros}
        onCambiarEstado={(estado) => actualizarFiltro('estado', estado)}
        onCambiarTipoAmenaza={(tipoAmenaza) =>
          actualizarFiltro('tipoAmenaza', tipoAmenaza)
        }
        onCambiarFechaDesde={(fechaDesde) =>
          actualizarFiltro('fechaDesde', fechaDesde)
        }
        onCambiarFechaHasta={(fechaHasta) =>
          actualizarFiltro('fechaHasta', fechaHasta)
        }
        onCambiarBusqueda={(busqueda) =>
          actualizarFiltro('busqueda', busqueda)
        }
        onLimpiar={limpiarFiltros}
      />

      {error ? (
        <InlineNotice variant="error">
          <div className={styles.errorAction}>
            <span>{error}</span>
            <Button variant="secondary" size="sm" onClick={refrescar}>
              Reintentar
            </Button>
          </div>
        </InlineNotice>
      ) : null}

      {cargando ? (
        <p className={styles.loadingText}>Cargando Eventos ATP...</p>
      ) : error ? null : eventos.length === 0 && meta.total === 0 ? (
        <EventosAtpEmptyState
          tieneFiltros={tieneFiltros}
          puedeCrear={puedeCrear}
          hrefNuevo={`${basePath}/nuevo`}
          onLimpiarFiltros={limpiarFiltros}
        />
      ) : (
        <div className={styles.tableSection}>
          <EventosAtpTabla
            eventos={eventos}
            basePath={basePath}
            puedeEditar={puedeEditar}
            onSeleccionar={setEventoSeleccionado}
            onEliminar={puedeEliminar ? setEventoAEliminar : undefined}
            ordenarPor={filtros.ordenarPor}
            orden={filtros.orden}
            onOrdenar={(campo: CampoOrdenEventosAtp) => {
              const next = toggleSortDirection(
                filtros.ordenarPor ?? 'creadoEn',
                filtros.orden ?? 'desc',
                campo,
                ['creadoEn', 'fechaInicio', 'nivelAlerta']
              );
              ordenar(next.field, next.direction);
            }}
          />

          <Pagination
            paginaActual={pagina}
            totalPaginas={meta.totalPages}
            totalItems={meta.total}
            limite={limite}
            onCambiarPagina={cambiarPagina}
            onCambiarLimite={cambiarLimite}
            nombreEntidad="eventos ATP"
          />
        </div>
      )}

      <EventoAtpResumenDrawer
        evento={eventoSeleccionado}
        isOpen={eventoSeleccionado !== null}
        onClose={() => setEventoSeleccionado(null)}
        basePath={basePath}
        puedeEditar={puedeEditar}
      />

      <EventoAtpEliminarModal
        isOpen={eventoAEliminar !== null}
        evento={eventoAEliminar}
        onClose={() => setEventoAEliminar(null)}
        onEliminado={handleEliminadoExitoso}
      />
    </div>
  );
}
