'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, RefreshCw, RotateCcw, RotateCw } from 'lucide-react';
import Button from '@/components/ui/Button';
import Chip from '@/components/ui/Chip';
import InlineNotice from '@/components/ui/InlineNotice';
import Pagination from '@/components/common/Pagination';
import {
  ActiveFilterChips,
  FilterBar,
  FilterSearchInput,
  FilterSelect,
  SegmentedButtonGroup,
  type ActiveChipItem,
} from '@/components/common/filters';
import { listarSolicitudesApoyo } from '@/services/solicitudesApoyoService';
import type {
  EstadoSolicitudApoyo,
  SolicitudApoyoDTO,
  UrgenciaSolicitudApoyo,
} from '@/types/solicitudApoyo';
import { ModalResolverSolicitudApoyo } from './ModalResolverSolicitudApoyo';
import { ModalCerrarSolicitudApoyo } from './ModalCerrarSolicitudApoyo';
import {
  ESTADO_SOLICITUD_CONFIG,
  SolicitudesApoyoTabla,
  URGENCIA_SOLICITUD_CONFIG,
} from './SolicitudesApoyoTabla';
import styles from './SolicitudesApoyo.module.css';

interface SolicitudesApoyoViewProps {
  puedeGestionar: boolean;
  puedeCrear: boolean;
  esRestringidoACuadrante: boolean;
  onAbrirSolicitar?: () => void;
  refreshSignal?: number;
  onSeleccionarIncidente?: (incidenteId: string) => void;
}

const OPCIONES_ESTADO = [
  { valor: '', etiqueta: 'Todos los estados' },
  { valor: 'PENDIENTE', etiqueta: 'Pendiente' },
  { valor: 'APROBADA', etiqueta: 'Aprobada / Activa' },
  { valor: 'RECHAZADA', etiqueta: 'Rechazada' },
  { valor: 'COMPLETADA', etiqueta: 'Finalizada' },
  { valor: 'CANCELADA', etiqueta: 'Cancelada' },
] as const;

const OPCIONES_URGENCIA = [
  { valor: '', etiqueta: 'Todas las urgencias' },
  { valor: 'BAJA', etiqueta: 'Baja' },
  { valor: 'MEDIA', etiqueta: 'Media' },
  { valor: 'ALTA', etiqueta: 'Alta' },
  { valor: 'CRITICA', etiqueta: 'Crítica' },
] as const;

export const SolicitudesApoyoView: React.FC<SolicitudesApoyoViewProps> = ({
  puedeGestionar,
  puedeCrear,
  esRestringidoACuadrante,
  onAbrirSolicitar,
  refreshSignal = 0,
  onSeleccionarIncidente,
}) => {
  const [rolCuadrante, setRolCuadrante] = useState<'SOLICITANTE' | 'CEDENTE' | 'TODOS'>(
    esRestringidoACuadrante ? 'SOLICITANTE' : 'TODOS'
  );
  const [estadoFiltro, setEstadoFiltro] = useState<EstadoSolicitudApoyo | ''>('');
  const [urgenciaFiltro, setUrgenciaFiltro] = useState<UrgenciaSolicitudApoyo | ''>('');
  const [busqueda, setBusqueda] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [meta, setMeta] = useState({
    total: 0,
    page: 1,
    limit: 20,
    totalPages: 1,
  });
  const [solicitudes, setSolicitudes] = useState<SolicitudApoyoDTO[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [solicitudAResolverId, setSolicitudAResolverId] = useState<string | null>(null);
  const [solicitudACerrar, setSolicitudACerrar] = useState<SolicitudApoyoDTO | null>(null);

  const cargar = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      const res = await listarSolicitudesApoyo({
        page,
        limit,
        estado: estadoFiltro,
        urgencia: urgenciaFiltro,
        busqueda,
        rolCuadrante: esRestringidoACuadrante ? rolCuadrante : 'TODOS',
      });
      setSolicitudes(res.data);
      setMeta({
        total: res.meta?.total ?? res.data.length,
        page: res.meta?.page ?? page,
        limit: res.meta?.limit ?? limit,
        totalPages: res.meta?.totalPages ?? 1,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar solicitudes de apoyo.');
    } finally {
      setCargando(false);
    }
  }, [page, limit, estadoFiltro, urgenciaFiltro, busqueda, esRestringidoACuadrante, rolCuadrante]);

  useEffect(() => {
    queueMicrotask(() => {
      void cargar();
    });
  }, [cargar, refreshSignal]);

  const handleLimpiarFiltros = useCallback(() => {
    setBusqueda('');
    setEstadoFiltro('');
    setUrgenciaFiltro('');
    if (esRestringidoACuadrante) {
      setRolCuadrante('SOLICITANTE');
    }
    setPage(1);
  }, [esRestringidoACuadrante]);

  const handleCambioRolCuadrante = useCallback((nuevoRol: 'SOLICITANTE' | 'CEDENTE') => {
    setRolCuadrante(nuevoRol);
    setPage(1);
  }, []);

  const activeChips = useMemo<ActiveChipItem[]>(() => {
    const chips: ActiveChipItem[] = [];

    if (busqueda.trim()) {
      chips.push({
        id: 'busqueda',
        etiqueta: 'Búsqueda',
        valorVisible: busqueda.trim(),
        onRemove: () => {
          setBusqueda('');
          setPage(1);
        },
      });
    }

    if (estadoFiltro) {
      chips.push({
        id: 'estado',
        etiqueta: 'Estado',
        valorVisible: ESTADO_SOLICITUD_CONFIG[estadoFiltro]?.label ?? estadoFiltro,
        onRemove: () => {
          setEstadoFiltro('');
          setPage(1);
        },
      });
    }

    if (urgenciaFiltro) {
      chips.push({
        id: 'urgencia',
        etiqueta: 'Urgencia',
        valorVisible: URGENCIA_SOLICITUD_CONFIG[urgenciaFiltro]?.label ?? urgenciaFiltro,
        onRemove: () => {
          setUrgenciaFiltro('');
          setPage(1);
        },
      });
    }

    if (esRestringidoACuadrante && rolCuadrante === 'CEDENTE') {
      chips.push({
        id: 'rolCuadrante',
        etiqueta: 'Ámbito',
        valorVisible: 'Recursos Cedidos Temporalmente',
        onRemove: () => {
          setRolCuadrante('SOLICITANTE');
          setPage(1);
        },
      });
    }

    return chips;
  }, [busqueda, estadoFiltro, urgenciaFiltro, esRestringidoACuadrante, rolCuadrante]);

  const pendientes = solicitudes.filter((s) => s.estado === 'PENDIENTE').length;
  const hayFiltrosActivos = activeChips.length > 0;

  return (
    <section className={styles.container} aria-label="Solicitudes de apoyo">
      <FilterBar
        titulo="Filtros de Solicitudes de Apoyo"
        storageKey="sgrai_filtros_solicitudes_apoyo"
        totalFiltrosActivos={activeChips.length}
        pinnedContent={
          hayFiltrosActivos ? (
            <ActiveFilterChips chips={activeChips} onClearAll={handleLimpiarFiltros} />
          ) : undefined
        }
        headerActions={
          <div className={styles.headerActions}>
            {pendientes > 0 && (
              <Chip variant="warning" size="sm">
                {pendientes} pendiente{pendientes === 1 ? '' : 's'}
              </Chip>
            )}
            {hayFiltrosActivos && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                icon={<RotateCcw size={14} />}
                onClick={handleLimpiarFiltros}
              >
                Limpiar filtros
              </Button>
            )}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void cargar()}
              disabled={cargando}
              icon={
                <RotateCw
                  size={14}
                  className={cargando ? styles.spinIcon : undefined}
                />
              }
            >
              Actualizar
            </Button>
            {puedeCrear && onAbrirSolicitar && (
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={onAbrirSolicitar}
                icon={<Plus size={14} />}
              >
                Solicitar Apoyo
              </Button>
            )}
          </div>
        }
      >
        <div className={styles.filterBodyStack}>
          {esRestringidoACuadrante && (
            <SegmentedButtonGroup<'SOLICITANTE' | 'CEDENTE'>
              label="Ámbito:"
              ariaLabel="Ámbito de solicitudes de apoyo"
              value={rolCuadrante === 'CEDENTE' ? 'CEDENTE' : 'SOLICITANTE'}
              onChange={handleCambioRolCuadrante}
              options={[
                { valor: 'SOLICITANTE', etiqueta: 'Mis Solicitudes' },
                { valor: 'CEDENTE', etiqueta: 'Recursos Cedidos Temporalmente' },
              ]}
            />
          )}

          <div className={styles.filtersGrid}>
            <FilterSearchInput
              id="apoyo-busqueda"
              label="Buscar:"
              value={busqueda}
              debounceMs={350}
              placeholder="Código (SAP-...), incidente o recurso"
              ariaLabel="Buscar solicitudes de apoyo"
              onChange={(nuevoValor) => {
                setBusqueda(nuevoValor);
                setPage(1);
              }}
            />

            <FilterSelect
              id="apoyo-estado"
              label="Estado:"
              value={estadoFiltro}
              ariaLabel="Filtrar por estado de solicitud"
              options={[...OPCIONES_ESTADO]}
              onChange={(nuevoValor) => {
                setEstadoFiltro(nuevoValor as EstadoSolicitudApoyo | '');
                setPage(1);
              }}
            />

            <FilterSelect
              id="apoyo-urgencia"
              label="Urgencia:"
              value={urgenciaFiltro}
              ariaLabel="Filtrar por urgencia de solicitud"
              options={[...OPCIONES_URGENCIA]}
              onChange={(nuevoValor) => {
                setUrgenciaFiltro(nuevoValor as UrgenciaSolicitudApoyo | '');
                setPage(1);
              }}
            />
          </div>
        </div>
      </FilterBar>

      {error && !cargando ? (
        <div className={styles.errorState} role="alert">
          <InlineNotice variant="error">{error}</InlineNotice>
          <div className={styles.errorActions}>
            <Button
              type="button"
              variant="outline"
              size="sm"
              icon={<RefreshCw size={14} />}
              onClick={() => void cargar()}
            >
              Reintentar
            </Button>
          </div>
        </div>
      ) : (
        <>
          <SolicitudesApoyoTabla
            solicitudes={solicitudes}
            cargando={cargando}
            hayFiltrosActivos={hayFiltrosActivos}
            puedeGestionar={puedeGestionar}
            puedeCrear={puedeCrear}
            esRestringidoACuadrante={esRestringidoACuadrante}
            rolCuadrante={rolCuadrante}
            onLimpiarFiltros={handleLimpiarFiltros}
            onAbrirSolicitar={onAbrirSolicitar}
            onSeleccionarIncidente={onSeleccionarIncidente}
            onEvaluar={(id) => setSolicitudAResolverId(id)}
            onCerrarOCancelar={(sol) => setSolicitudACerrar(sol)}
          />

          {!cargando && (
            <Pagination
              paginaActual={meta.page || page}
              totalPaginas={meta.totalPages}
              totalItems={meta.total}
              limite={meta.limit || limit}
              opcionesLimite={[10, 20, 50]}
              nombreEntidad="solicitudes de apoyo"
              onCambiarPagina={setPage}
              onCambiarLimite={(nuevoLimite) => {
                setLimit(nuevoLimite);
                setPage(1);
              }}
            />
          )}
        </>
      )}

      <ModalResolverSolicitudApoyo
        isOpen={Boolean(solicitudAResolverId)}
        solicitudId={solicitudAResolverId}
        onClose={() => setSolicitudAResolverId(null)}
        onSuccess={() => void cargar()}
      />

      <ModalCerrarSolicitudApoyo
        isOpen={Boolean(solicitudACerrar)}
        solicitud={solicitudACerrar}
        onClose={() => setSolicitudACerrar(null)}
        onSuccess={() => void cargar()}
      />
    </section>
  );
};
