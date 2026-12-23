'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useAplicarCuadranteInicial } from '@/hooks/useCuadranteInicialUsuario';
import { usePathname, useSearchParams } from 'next/navigation';
import { ShieldPlus, RefreshCw } from 'lucide-react';
import Heading from '@/components/ui/Heading';
import Button from '@/components/ui/Button';
import InlineNotice from '@/components/ui/InlineNotice';
import { useEstadoSesionEventoAtp } from '@/hooks/usePermisoEventoAtp';
import { usePuedeLeerPrevencion, usePuedeEditarPrevencion } from '@/hooks/usePuedeEditarPrevencion';
import { getCatalogos, CUADRANTES_FALLBACK } from '@/services/catalogosService';
import type { CatalogoItem } from '@/types/catalogos';
import type {
  FiltrosEventosPrevencionState,
  EstadoEventoPrevencion,
  EventoPrevencionListItemDTO,
} from '@/types/evento-prevencion';
import { useEventosPrevencion } from '@/hooks/useEventosPrevencion';
import { usePuedeAsignarMision } from '@/hooks/usePuedeAsignarMision';
import { usePuedeCerrarPrevencion } from '@/hooks/usePuedeCerrarPrevencion';
import Pagination from '@/components/common/Pagination';
import AccesoDenegadoState from '@/components/common/AccesoDenegadoState';
import EventosPrevencionFiltros from './EventosPrevencionFiltros';
import EventosPrevencionTabla from './EventosPrevencionTabla';
import EventoPrevencionDrawer from './EventoPrevencionDrawer';
import ModalEditarEventoPrevencion from './ModalEditarEventoPrevencion';
import styles from './EventosPrevencion.module.css';

export interface EventosPrevencionViewProps {
  onAbrirCrearPrevencion?: () => void;
  refreshKey?: number;
}

const ESTADOS_VALIDOS: EstadoEventoPrevencion[] = ['PLANIFICADA', 'EN_EJECUCION', 'COMPLETADA', 'CANCELADA'];
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export const EventosPrevencionView: React.FC<EventosPrevencionViewProps> = ({
  onAbrirCrearPrevencion,
  refreshKey,
}) => {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { cargandoSesion, rolUsuario } = useEstadoSesionEventoAtp();

  const puedeLeer = usePuedeLeerPrevencion();
  const puedeEditar = usePuedeEditarPrevencion();

  const puedeAsignarHook = usePuedeAsignarMision();
  const puedeAsignar = Boolean(!cargandoSesion && puedeAsignarHook);
  const puedeCerrarHook = usePuedeCerrarPrevencion();
  const puedeCerrar = Boolean(!cargandoSesion && puedeCerrarHook);

  const [eventoAEditar, setEventoAEditar] = useState<EventoPrevencionListItemDTO | null>(null);

  // Cuadrantes para el selector
  const [cuadrantes, setCuadrantes] = useState<CatalogoItem[]>(CUADRANTES_FALLBACK);

  useEffect(() => {
    if (cargandoSesion || !puedeLeer) return;

    let activo = true;
    async function cargarCuadrantes() {
      try {
        const cat = await getCatalogos();
        if (activo && cat.cuadrantes && cat.cuadrantes.length > 0) {
          setCuadrantes(cat.cuadrantes);
        }
      } catch {
        // Mantiene fallback si falla
      }
    }
    cargarCuadrantes();
    return () => {
      activo = false;
    };
  }, [cargandoSesion, puedeLeer]);

  // Extraer filtros iniciales desde URL con validación estricta
  const initialFiltros = React.useMemo<Partial<FiltrosEventosPrevencionState>>(() => {
    const pageUrl = parseInt(searchParams?.get('page') || '1', 10);
    const limitUrl = parseInt(searchParams?.get('limit') || '20', 10);
    const busquedaUrl = searchParams?.get('q') || '';
    const rawCuadrante = searchParams?.get('cuadranteId') || undefined;
    const cuadranteUrl = rawCuadrante && UUID_REGEX.test(rawCuadrante) ? rawCuadrante : undefined;
    const rawEstado = searchParams?.get('estado') as EstadoEventoPrevencion;
    const estadoUrl = rawEstado && ESTADOS_VALIDOS.includes(rawEstado) ? rawEstado : undefined;
    const rawEventoAtp = searchParams?.get('eventoAtpId') || undefined;
    const eventoAtpUrl = rawEventoAtp && UUID_REGEX.test(rawEventoAtp) ? rawEventoAtp : undefined;

    return {
      pagina: Number.isNaN(pageUrl) || pageUrl < 1 ? 1 : pageUrl,
      limite: Number.isNaN(limitUrl) || limitUrl < 1 ? 20 : Math.min(limitUrl, 100),
      busqueda: busquedaUrl,
      cuadranteId: cuadranteUrl,
      estado: estadoUrl,
      eventoAtpId: eventoAtpUrl,
    };
  }, [searchParams]);

  const {
    eventos,
    meta,
    cargando,
    error,
    esForbidden,
    eventoSeleccionado,
    setEventoSeleccionado,
    filtros,
    cambiarBusqueda,
    cambiarCuadrante,
    cambiarEstado,
    cambiarEventoAtp,
    cambiarPagina,
    cambiarLimite,
    limpiarFiltros,
    recargar,
    hayFiltrosActivos,
  } = useEventosPrevencion({
    initialFiltros,
    autoLoad: Boolean(!cargandoSesion && puedeLeer),
  });

  useAplicarCuadranteInicial({
    tieneFiltroEnUrl: Boolean(initialFiltros.cuadranteId),
    onAplicar: ({ cuadranteId }) => {
      cambiarCuadrante(cuadranteId);
    },
  });

  // Reaccionar a refreshKey del padre si se gatilla una actualización
  const refreshKeyPrevRef = useRef<number | undefined>(refreshKey);
  useEffect(() => {
    if (refreshKey !== undefined && refreshKeyPrevRef.current !== undefined && refreshKey > refreshKeyPrevRef.current) {
      recargar();
    }
    refreshKeyPrevRef.current = refreshKey;
  }, [refreshKey, recargar]);

  // Sincronizar URL de forma suave (replaceState) conforme al estándar H34
  const ultimaUrlRef = useRef<string>('');
  useEffect(() => {
    if (typeof window === 'undefined' || cargandoSesion || !puedeLeer) return;

    const params = new URLSearchParams(searchParams?.toString() || '');
    params.set('tab', 'prevencion');

    if (filtros.busqueda.trim()) {
      params.set('q', filtros.busqueda.trim());
    } else {
      params.delete('q');
    }

    if (filtros.cuadranteId) {
      params.set('cuadranteId', filtros.cuadranteId);
    } else {
      params.delete('cuadranteId');
    }

    if (filtros.estado) {
      params.set('estado', filtros.estado);
    } else {
      params.delete('estado');
    }

    if (filtros.eventoAtpId) {
      params.set('eventoAtpId', filtros.eventoAtpId);
    } else {
      params.delete('eventoAtpId');
    }

    if (filtros.pagina > 1) {
      params.set('page', String(filtros.pagina));
    } else {
      params.delete('page');
    }

    if (filtros.limite !== 20) {
      params.set('limit', String(filtros.limite));
    } else {
      params.delete('limit');
    }

    const nuevoQuery = params.toString();
    const nuevaUrl = nuevoQuery ? `${pathname}?${nuevoQuery}` : pathname;

    if (nuevaUrl !== ultimaUrlRef.current && window.location.pathname + window.location.search !== nuevaUrl) {
      ultimaUrlRef.current = nuevaUrl;
      window.history.replaceState(null, '', nuevaUrl);
    }
  }, [pathname, searchParams, filtros, cargandoSesion, puedeLeer]);

  // Renderizar estado neutro Fail-Closed mientras el contexto de sesión/permisos está cargando
  if (cargandoSesion) {
    return null;
  }

  // Si no tiene permisos, mostrar Acceso Denegado
  if (!puedeLeer || esForbidden) {
    return (
      <div className={styles.container}>
        <AccesoDenegadoState
          modulo="Eventos Preventivos de Mitigación"
          permisoRequerido="prevencion:eventos:leer"
          rolUsuario={rolUsuario}
          mensajePersonalizado="No posee permisos suficientes para supervisar los eventos preventivos en puntos críticos comunales."
        />
      </div>
    );
  }

  return (
    <section className={styles.container} aria-label="Listado de eventos de prevención">
      <div className={styles.toolbarRow}>
        <div className={styles.toolbarTitleGroup}>
          <Heading as="h2" variant="h3" color="teal">
            Eventos y Operativos de Prevención
          </Heading>
        </div>

        <div className={styles.toolbarActions}>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              void recargar();
            }}
            disabled={cargando}
          >
            <RefreshCw
              size={14}
              style={{ marginRight: '6px' }}
              className={cargando ? styles.spinIcon : undefined}
              aria-hidden="true"
            />
            <span>Actualizar</span>
          </Button>

          {onAbrirCrearPrevencion && puedeEditar && (
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={onAbrirCrearPrevencion}
            >
              <ShieldPlus size={14} style={{ marginRight: '6px' }} aria-hidden="true" />
              <span>Nuevo Evento de Prevención</span>
            </Button>
          )}
        </div>
      </div>

      {/* Barra de Filtros H34 */}
      <EventosPrevencionFiltros
        busqueda={filtros.busqueda}
        cuadranteId={filtros.cuadranteId}
        estado={filtros.estado}
        eventoAtpId={filtros.eventoAtpId}
        cuadrantes={cuadrantes}
        onBusquedaChange={cambiarBusqueda}
        onCuadranteChange={cambiarCuadrante}
        onEstadoChange={cambiarEstado}
        onEventoAtpChange={cambiarEventoAtp}
        onLimpiar={limpiarFiltros}
        totalResultados={meta.total}
        onCrearNuevo={onAbrirCrearPrevencion}
      />

      {/* Mensaje de error con reintento si ocurre */}
      {error && !esForbidden && (
        <InlineNotice variant="error">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', width: '100%' }}>
            <span>{error}</span>
            <Button variant="destructive" size="sm" onClick={recargar}>
              Reintentar
            </Button>
          </div>
        </InlineNotice>
      )}

      {/* Tabla Operativa (no renderizar estado vacío debajo de un error de carga) */}
      {(!error || esForbidden) && (
        <EventosPrevencionTabla
          eventos={eventos}
          eventoSeleccionadoId={eventoSeleccionado?.id}
          onSeleccionarEvento={(ev) => setEventoSeleccionado(ev)}
          puedeEditar={puedeEditar}
          puedeAsignar={puedeAsignar}
          onEditarEvento={(ev) => setEventoAEditar(ev)}
          cargando={cargando}
          tieneFiltrosActivos={hayFiltrosActivos}
          onLimpiarFiltros={limpiarFiltros}
        />
      )}

      {/* Paginación H34 */}
      {!cargando && !error && meta.total > 0 && (
        <div className={styles.paginationWrapper}>
          <Pagination
            pagina={meta.page}
            totalPaginas={meta.totalPages}
            total={meta.total}
            limite={meta.limit}
            onCambiarPagina={cambiarPagina}
            onCambiarLimite={cambiarLimite}
            opcionesLimite={[10, 20, 50]}
            nombreEntidad="eventos preventivos"
          />
        </div>
      )}

      {/* Drawer Lateral Desplegable PostGIS */}
      <EventoPrevencionDrawer
        evento={eventoSeleccionado}
        isOpen={Boolean(eventoSeleccionado)}
        onClose={() => setEventoSeleccionado(null)}
        puedeEditar={puedeEditar}
        puedeAsignar={puedeAsignar}
        puedeCerrar={puedeCerrar}
        hayModalAbierto={Boolean(eventoAEditar)}
        onEditarEvento={(ev) => setEventoAEditar(ev)}
        onEventoAtpCambiado={(nuevoEventoAtpId) => {
          setEventoSeleccionado((prev) =>
            prev ? { ...prev, eventoAtpId: nuevoEventoAtpId } : null
          );
          void recargar();
        }}
        onCierreExitoso={(resultado) => {
          setEventoSeleccionado((prev) => {
            if (!prev) return null;
            const patrullaLiberada =
              resultado.patrullaLiberada ??
              resultado.patrullasLiberadas?.[0] ??
              resultado.evento.patrulla ??
              null;
            const cuadrillaLiberada = resultado.cuadrillasLiberadas?.find(
              (c) => c.id === prev.cuadrilla?.id
            );
            const misionCerrada =
              resultado.misionesCerradas?.find((m) => m.id === prev.mision?.id) ??
              resultado.misionesCerradas?.[0];
            const misionEvento = resultado.evento.mision as
              | (NonNullable<typeof resultado.evento.mision> & {
                  fechaInicio?: string | null;
                  fechaCierre?: string | null;
                })
              | null;
            return {
              ...prev,
              estado: resultado.evento.estado,
              fechaCierre: resultado.evento.fechaCierre ?? null,
              observacionesCierre: resultado.evento.observacionesCierre ?? null,
              cerradoPorId: resultado.evento.cerradoPorId ?? null,
              patrulla: patrullaLiberada
                ? prev.patrulla
                  ? { ...prev.patrulla, ...patrullaLiberada }
                  : patrullaLiberada
                : prev.patrulla,
              cuadrilla:
                cuadrillaLiberada && prev.cuadrilla
                  ? { ...prev.cuadrilla, ...cuadrillaLiberada }
                  : prev.cuadrilla,
              mision: misionEvento
                ? {
                    ...misionEvento,
                    fechaInicio:
                      misionEvento.fechaInicio ?? prev.mision?.fechaInicio ?? null,
                    fechaCierre:
                      misionEvento.fechaCierre ?? prev.mision?.fechaCierre ?? null,
                  }
                : misionCerrada && prev.mision
                  ? { ...prev.mision, ...misionCerrada }
                  : prev.mision,
              actualizadoEn: resultado.evento.actualizadoEn ?? prev.actualizadoEn,
            };
          });
          void recargar();
        }}
        onRecargar={() => {
          void recargar();
        }}
      />

      {/* Modal de Edición de Evento Preventivo (H77) */}
      {eventoAEditar && (
        <ModalEditarEventoPrevencion
          key={eventoAEditar.id}
          isOpen={Boolean(eventoAEditar)}
          evento={eventoAEditar}
          onClose={() => setEventoAEditar(null)}
          onSuccess={(actualizado) => {
            setEventoSeleccionado((prev) =>
              prev && prev.id === actualizado.id
                ? {
                    ...prev,
                    nombre: actualizado.nombre,
                    descripcion: actualizado.descripcion,
                    prioridad: actualizado.prioridad,
                    estado: actualizado.estado,
                    fechaEstimadaFin: actualizado.fechaEstimadaFin ?? null,
                    recursos: actualizado.recursos ?? prev.recursos,
                    actualizadoEn: actualizado.actualizadoEn,
                    actualizadoPorId: actualizado.actualizadoPorId ?? null,
                  }
                : prev
            );
            void recargar();
          }}
        />
      )}
    </section>
  );
};

export default EventosPrevencionView;
