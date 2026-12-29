'use client';

import React, { useCallback, useMemo } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Eye, MapPinOff } from 'lucide-react';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import PageTitleCard from '@/components/common/PageTitleCard';
import ConnectionStatusBadge from '@/components/common/ConnectionStatusBadge';
import AccesoDenegadoState from '@/components/common/AccesoDenegadoState';
import EmptyState from '@/components/common/EmptyState';
import Button from '@/components/ui/Button';
import Chip from '@/components/ui/Chip';
import InlineNotice from '@/components/ui/InlineNotice';
import MapaOperativoMando from '@/components/mando/MapaOperativoMando';
import { BarraFiltrosSupervisor } from '@/components/supervisor/BarraFiltrosSupervisor';
import { usePermisoMapaIntegral } from '@/hooks/usePermisoMapaIntegral';
import { useMapaIntegralSupervisor } from '@/hooks/useMapaIntegralSupervisor';
import { useFiltrosSupervisor } from '@/hooks/useFiltrosSupervisor';
import { OPCIONES_ESTADO_MAPA_SUPERVISOR } from '@/types/supervisorFiltros';
import { RUTA_INICIO_GESTION } from '@/lib/constants/routes';
import { parsearPuntoEnfocadoDesdeSearchParams } from '@/lib/maps/mapaLinks';
import { formatearTiempoRelativo } from '@/lib/utils/timeUtils';
import styles from './MapaIntegralSupervisor.module.css';

const ESTADOS_MAPA_PERMITIDOS = OPCIONES_ESTADO_MAPA_SUPERVISOR.map((op) => op.valor);

export default function MapaIntegralSupervisorClient() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { cargandoSesion, tienePermiso, rolUsuario } = usePermisoMapaIntegral();
  const puntoEnfocado = useMemo(
    () => parsearPuntoEnfocadoDesdeSearchParams(searchParams),
    [searchParams]
  );

  const handleLimpiarPuntoEnfocado = useCallback(() => {
    const params = new URLSearchParams(searchParams?.toString() ?? '');
    params.delete('lat');
    params.delete('lng');
    params.delete('etiqueta');
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }, [pathname, router, searchParams]);

  const {
    filtros: filtrosSupervisor,
    filtrosAplicados,
    errorRangoFechas,
    actualizarFiltro,
    limpiarFiltros,
    hayFiltrosActivos,
  } = useFiltrosSupervisor({
    vista: 'mapa',
    estadosPermitidos: ESTADOS_MAPA_PERMITIDOS,
    clavesExtrasAlLimpiar: ['lat', 'lng', 'etiqueta'],
  });

  const {
    incidentes,
    puntosCriticos,
    recursos,
    unidadesTerreno,
    limitesCuadrantes,
    cuadrantesCatalogo,
    cargandoInicial,
    recargando,
    esForbidden,
    erroresPorCapa,
    truncadoPorCapa,
    estadoConexion,
    ultimaActualizacion,
    refrescarTodo,
  } = useMapaIntegralSupervisor({
    enabled: !cargandoSesion && tienePermiso && !errorRangoFechas,
    cuadranteId: filtrosAplicados.cuadranteId || undefined,
    estado: filtrosAplicados.estado || undefined,
    fechaDesde: filtrosAplicados.fechaDesde || undefined,
    fechaHasta: filtrosAplicados.fechaHasta || undefined,
    eventoAtpId: filtrosAplicados.eventoAtpId || undefined,
    busqueda: filtrosAplicados.busqueda || undefined,
  });

  if (cargandoSesion) {
    return (
      <div className={styles.pageContainer}>
        <Breadcrumbs
          items={[
            { label: 'Inicio', href: RUTA_INICIO_GESTION },
            { label: 'Mapa Integral' },
          ]}
        />
        <div className={styles.loadingSessionCard} role="status" aria-live="polite">
          Validando privilegios de acceso cartográfico...
        </div>
      </div>
    );
  }

  if (!tienePermiso || esForbidden) {
    return (
      <div className={styles.pageContainer}>
        <Breadcrumbs
          items={[
            { label: 'Inicio', href: RUTA_INICIO_GESTION },
            { label: 'Mapa Integral' },
          ]}
        />
        <AccesoDenegadoState
          rolUsuario={rolUsuario}
          modulo="el Mapa Integral Comunal"
          permisoRequerido="geolocalizacion:mapa:leer"
          botonVolverHref={RUTA_INICIO_GESTION}
          botonVolverTexto="Volver al Portal de Gestión"
        />
      </div>
    );
  }

  const totalElementos =
    incidentes.length +
    puntosCriticos.length +
    recursos.length +
    unidadesTerreno.length;

  return (
    <div className={styles.pageContainer}>
      <Breadcrumbs
        items={[
          { label: 'Inicio', href: RUTA_INICIO_GESTION },
          { label: 'Estratégico' },
          { label: 'Mapa Integral' },
        ]}
      />

      <PageTitleCard
        title="Mapa Integral Comunal"
        badge={
          <div className={styles.headerBadges}>
            <Chip variant="info" size="md" icon={<Eye size={13} />}>
              Solo lectura
            </Chip>
            <Chip variant="neutral" size="md">
              {totalElementos} {totalElementos === 1 ? 'elemento geolocalizado' : 'elementos geolocalizados'}
            </Chip>
            <ConnectionStatusBadge connected={estadoConexion === 'en_vivo'} />
          </div>
        }
        description="Visión geoespacial consolidada de incidentes activos, puntos críticos comunales, recursos individuales disponibles, unidades en terreno y límites de las cuatro Cuadrantes."
        actionSlot={
          ultimaActualizacion ? (
            <div className={styles.actionMeta}>
              <span className={styles.lastSyncText}>
                Última sincronización: {formatearTiempoRelativo(ultimaActualizacion)}
              </span>
            </div>
          ) : undefined
        }
      />

      <BarraFiltrosSupervisor
        vista="mapa"
        titulo="Filtros del Mapa Integral"
        filtros={filtrosSupervisor}
        onCambioFiltro={actualizarFiltro}
        onLimpiarFiltros={limpiarFiltros}
        opcionesEstado={OPCIONES_ESTADO_MAPA_SUPERVISOR}
        errorRangoFechas={errorRangoFechas}
        placeholderBusqueda="Buscar incidentes por código, folio, dirección, afectación o descripción..."
        cargando={cargandoInicial || recargando}
        onRefrescar={() => void refrescarTodo()}
      />

      {!cargandoInicial &&
      !recargando &&
      !errorRangoFechas &&
      hayFiltrosActivos &&
      totalElementos === 0 &&
      Object.keys(erroresPorCapa).length === 0 ? (
        <EmptyState
          icon={<MapPinOff size={28} aria-hidden="true" />}
          title="Sin elementos cartográficos coincidentes"
          description="No se encontraron incidentes, puntos críticos, recursos ni unidades en terreno que coincidan con los filtros seleccionados."
          action={
            <Button type="button" variant="outline" size="sm" onClick={limpiarFiltros}>
              Limpiar Filtros
            </Button>
          }
        />
      ) : (
        <>
          {!cargandoInicial &&
            !recargando &&
            !errorRangoFechas &&
            hayFiltrosActivos &&
            incidentes.length === 0 &&
            totalElementos > 0 &&
            !erroresPorCapa.incidentes && (
              <InlineNotice
                variant="info"
                title="Sin incidentes coincidentes con los filtros aplicados"
              >
                No se encontraron incidentes activos para los criterios seleccionados (0
                incidentes). Las demás capas cartográficas continúan visibles en el mapa.
              </InlineNotice>
            )}

          <MapaOperativoMando
            readOnly
            modoIntegral
            telemetriaHabilitada={true}
            incidentes={incidentes}
            puntosCriticos={puntosCriticos}
            recursos={recursos}
            limitesCuadrantes={limitesCuadrantes}
            unidadesTerrenoExternas={unidadesTerreno}
            estadoConexionExterna={estadoConexion}
            cargandoCapas={cargandoInicial}
            recargandoCapas={recargando}
            truncadoPorCapa={truncadoPorCapa}
            erroresPorCapa={erroresPorCapa}
            cuadrantesCatalogo={cuadrantesCatalogo}
            cuadranteIdFiltro={filtrosAplicados.cuadranteId}
            puntoEnfocado={puntoEnfocado}
            onLimpiarPuntoEnfocado={handleLimpiarPuntoEnfocado}
            onRefrescar={() => {
              void refrescarTodo();
            }}
            height="620px"
          />
        </>
      )}
    </div>
  );
}

