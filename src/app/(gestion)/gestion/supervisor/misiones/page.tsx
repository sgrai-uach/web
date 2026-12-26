'use client';

import React, { Suspense, useCallback, useMemo, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { AlertTriangle, RotateCw } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useMisiones } from '@/hooks/useMisiones';
import { useFiltrosSupervisor } from '@/hooks/useFiltrosSupervisor';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import PageTitleCard from '@/components/common/PageTitleCard';
import Pagination from '@/components/common/Pagination';
import AccesoDenegadoState from '@/components/common/AccesoDenegadoState';
import { FilterSelect, type ActiveChipItem } from '@/components/common/filters';
import Chip from '@/components/ui/Chip';
import Button from '@/components/ui/Button';
import Heading from '@/components/ui/Heading';
import { BarraFiltrosSupervisor } from '@/components/supervisor/BarraFiltrosSupervisor';
import {
  SupervisorMisionesTabla,
  type CampoOrdenSupervisorMisiones,
} from '@/components/supervisor/misiones/SupervisorMisionesTabla';
import { toggleSortDirection } from '@/lib/utils/tableSortUtils';
import type { SortDirection } from '@/components/common/SortableTableHeader';
import { SupervisorMisionDetalleDrawer } from '@/components/supervisor/misiones/SupervisorMisionDetalleDrawer';
import { OPCIONES_ESTADO_MISIONES_SUPERVISOR } from '@/types/supervisorFiltros';
import styles from '@/components/supervisor/misiones/SupervisorMisiones.module.css';

const OPCIONES_TIPO_MISION = [
  { valor: 'TODOS', etiqueta: 'Todos los Tipos' },
  { valor: 'VERIFICACION', etiqueta: 'Verificación en Terreno' },
  { valor: 'ATENCION_CUADRILLA', etiqueta: 'Atención con Cuadrilla' },
  { valor: 'PREVENCION', etiqueta: 'Mitigación y Prevención' },
  { valor: 'RECUPERACION', etiqueta: 'Recuperación y Despeje' },
  { valor: 'ASISTENCIA_SOCIAL', etiqueta: 'Asistencia Social (FIBE)' },
] as const;

const TIPOS_MISION_VALIDOS = new Set<string>(
  OPCIONES_TIPO_MISION.map((op) => op.valor)
);

const ESTADOS_MISION_PERMITIDOS = OPCIONES_ESTADO_MISIONES_SUPERVISOR.map(
  (op) => op.valor
);

function SupervisorMisionesContenido() {
  const { usuario, cargando: cargandoAuth, tienePermiso } = useAuth();
  const puedeLeerMisiones = !cargandoAuth && tienePermiso('misiones:leer');

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const {
    filtros: filtrosSupervisor,
    filtrosAplicados,
    errorRangoFechas,
    actualizarFiltro,
    limpiarFiltros: limpiarFiltrosUrl,
    hayFiltrosActivos: hayFiltrosSupervisorActivos,
  } = useFiltrosSupervisor({
    vista: 'misiones',
    estadosPermitidos: ESTADOS_MISION_PERMITIDOS,
    clavesExtrasAlLimpiar: ['tipoMision'],
  });

  const tipoMisionRaw = (searchParams.get('tipoMision') || '').trim().toUpperCase();
  const tipoMision =
    tipoMisionRaw && TIPOS_MISION_VALIDOS.has(tipoMisionRaw)
      ? tipoMisionRaw
      : 'TODOS';

  const pageRaw = Number.parseInt(searchParams.get('page') || '1', 10);
  const paginaUrl = Number.isInteger(pageRaw) && pageRaw >= 1 ? pageRaw : 1;

  const limitRaw = Number.parseInt(searchParams.get('limit') || '20', 10);
  const limiteUrl = [10, 20, 50].includes(limitRaw) ? limitRaw : 20;

  const [ordenarPor, setOrdenarPor] = useState<CampoOrdenSupervisorMisiones>('creadoEn');
  const [orden, setOrden] = useState<SortDirection>('desc');

  const manejarOrdenar = useCallback(
    (campo: CampoOrdenSupervisorMisiones) => {
      const next = toggleSortDirection(ordenarPor, orden, campo, ['creadoEn', 'prioridad']);
      setOrdenarPor(next.field);
      setOrden(next.direction);
      const params = new URLSearchParams(searchParams.toString());
      params.delete('page');
      const qs = params.toString();
      window.history.replaceState(null, '', qs ? `${pathname}?${qs}` : pathname);
    },
    [orden, ordenarPor, pathname, searchParams]
  );

  const filtrosExternosMisiones = useMemo(
    () => ({
      busqueda: filtrosAplicados.busqueda,
      estado: filtrosAplicados.estado || 'TODOS',
      tipoMision,
      cuadrante: 'TODAS',
      cuadranteId: filtrosAplicados.cuadranteId || undefined,
      fechaDesde: filtrosAplicados.fechaDesde || undefined,
      fechaHasta: filtrosAplicados.fechaHasta || undefined,
      eventoAtpId: filtrosAplicados.eventoAtpId || undefined,
      ordenarPor,
      orden,
      page: paginaUrl,
      limit: limiteUrl,
    }),
    [filtrosAplicados, tipoMision, ordenarPor, orden, paginaUrl, limiteUrl]
  );

  const {
    misiones,
    meta,
    cargando,
    error,
    codigoError,
    recargar,
  } = useMisiones(
    usuario?.id,
    puedeLeerMisiones && !errorRangoFechas,
    {
      initialLimit: limiteUrl,
      rooms: ['supervisor'],
      filtrosExternos: filtrosExternosMisiones,
    }
  );

  const [misionSeleccionadaId, setMisionSeleccionadaId] = useState<string | null>(null);

  const manejarCambioFiltro = useCallback(
    <K extends keyof typeof filtrosSupervisor>(
      campo: K,
      valor: (typeof filtrosSupervisor)[K]
    ) => {
      actualizarFiltro(campo, valor);
    },
    [actualizarFiltro]
  );

  const manejarCambioTipoMision = useCallback(
    (nuevoTipo: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (nuevoTipo && nuevoTipo !== 'TODOS') {
        params.set('tipoMision', nuevoTipo);
      } else {
        params.delete('tipoMision');
      }
      params.delete('page');
      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  const manejarCambiarPagina = useCallback(
    (nuevaPagina: number) => {
      const paginaNormalizada = Math.max(1, Math.trunc(nuevaPagina));
      const params = new URLSearchParams(searchParams.toString());
      if (paginaNormalizada > 1) {
        params.set('page', String(paginaNormalizada));
      } else {
        params.delete('page');
      }
      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  const manejarCambiarLimite = useCallback(
    (nuevoLimite: number) => {
      const params = new URLSearchParams(searchParams.toString());
      params.set('limit', String(nuevoLimite));
      params.delete('page');
      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  const limpiarTodosLosFiltros = useCallback(() => {
    limpiarFiltrosUrl();
  }, [limpiarFiltrosUrl]);

  const chipsAdicionales: ActiveChipItem[] = useMemo(() => {
    if (tipoMision === 'TODOS') return [];
    const etiqueta =
      OPCIONES_TIPO_MISION.find((op) => op.valor === tipoMision)?.etiqueta ||
      tipoMision;
    return [
      {
        id: 'tipoMision',
        etiqueta: 'Tipo',
        valorVisible: etiqueta,
        onRemove: () => manejarCambioTipoMision('TODOS'),
      },
    ];
  }, [manejarCambioTipoMision, tipoMision]);

  const hayFiltrosActivos = hayFiltrosSupervisorActivos || tipoMision !== 'TODOS';

  if (cargandoAuth) {
    return (
      <div className={styles.pageContainer}>
        <div className={styles.loadingAuthState} role="status">
          Verificando permisos de supervisión...
        </div>
      </div>
    );
  }

  if (!tienePermiso('misiones:leer') || codigoError === 403) {
    return (
      <div className={styles.pageContainer}>
        <AccesoDenegadoState
          rolUsuario={usuario?.rolNombre}
          modulo="la Supervisión de Misiones Tácticas"
          permisoRequerido="misiones:leer"
          botonVolverHref="/gestion"
          botonVolverTexto="Volver al Portal de Gestión"
        />
      </div>
    );
  }

  return (
    <div className={styles.pageContainer}>
      <Breadcrumbs
        items={[
          { label: 'Gestión', href: '/gestion' },
          { label: 'Supervisión', href: '/gestion' },
          { label: 'Misiones Tácticas' },
        ]}
      />

      <PageTitleCard
        title="Supervisión de Misiones Tácticas"
        badge={
          <Chip variant="solid-teal" size="md">
            Solo lectura
          </Chip>
        }
        description="Consulta consolidada de misiones desplegadas en la comuna, su unidad asignada, hitos de bitácora e informes técnicos de terreno."
      />

      <BarraFiltrosSupervisor
        vista="misiones"
        titulo="Filtros de Misiones Tácticas"
        filtros={filtrosSupervisor}
        onCambioFiltro={manejarCambioFiltro}
        onLimpiarFiltros={limpiarTodosLosFiltros}
        opcionesEstado={OPCIONES_ESTADO_MISIONES_SUPERVISOR}
        errorRangoFechas={errorRangoFechas}
        placeholderBusqueda="Buscar por código MIS-, incidente, prevención, recuperación, Evento ATP o unidad..."
        cargando={cargando}
        onRefrescar={() => void recargar()}
        chipsAdicionales={chipsAdicionales}
        hayFiltrosAdicionalesActivos={tipoMision !== 'TODOS'}
        filtrosAdicionales={
          <FilterSelect
            id="supervisor-misiones-tipo"
            label="Tipo de Misión:"
            value={tipoMision}
            onChange={manejarCambioTipoMision}
            options={OPCIONES_TIPO_MISION}
            ariaLabel="Tipo de Misión"
          />
        }
      />

      {error && codigoError !== 403 ? (
        <div className={styles.errorStateBox} role="alert" data-testid="supervisor-misiones-error">
          <AlertTriangle size={32} color="var(--color-danger, #D32F2F)" aria-hidden="true" />
          <Heading as="h3" variant="h4" color="charcoal-dark" noMargin>
            No fue posible cargar las misiones
          </Heading>
          <p className={styles.errorStateText}>{error}</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void recargar()}
          >
            <RotateCw size={14} aria-hidden="true" />
            <span>Reintentar</span>
          </Button>
        </div>
      ) : (
        <>
          <SupervisorMisionesTabla
            misiones={misiones}
            cargando={cargando}
            hayFiltrosActivos={hayFiltrosActivos}
            onLimpiarFiltros={limpiarTodosLosFiltros}
            onSeleccionarMision={(id) => setMisionSeleccionadaId(id)}
            ordenarPor={ordenarPor}
            orden={orden}
            onOrdenar={manejarOrdenar}
          />

          <Pagination
            pagina={meta.page}
            totalPaginas={meta.totalPages}
            total={meta.total}
            limite={meta.limit}
            onCambiarPagina={manejarCambiarPagina}
            onCambiarLimite={manejarCambiarLimite}
            opcionesLimite={[10, 20, 50]}
            nombreEntidad="misiones"
          />
        </>
      )}
      <SupervisorMisionDetalleDrawer
        key={misionSeleccionadaId ?? 'closed'}
        misionId={misionSeleccionadaId}
        userId={usuario?.id}
        onCerrar={() => setMisionSeleccionadaId(null)}
      />
    </div>
  );
}

export default function SupervisorMisionesPage() {
  return (
    <Suspense
      fallback={
        <div className={styles.pageContainer}>
          <div className={styles.loadingAuthState} role="status">
            Cargando vista de supervisión de misiones...
          </div>
        </div>
      }
    >
      <SupervisorMisionesContenido />
    </Suspense>
  );
}
