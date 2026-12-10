'use client';

import React, { useContext, useEffect, useState } from 'react';
import { Eye, Loader2, RefreshCw } from 'lucide-react';
import { AuthContext } from '@/context/AuthContext';
import { usePuedeLeerIncidentesSupervisor } from '@/hooks/usePermisosMando';
import { useCatalogos } from '@/hooks/useCatalogos';
import {
  OPCIONES_LIMITE_SUPERVISOR,
  useIncidentesSupervisor,
} from '@/hooks/useIncidentesSupervisor';
import {
  incidentesService,
  type IncidenteResumen,
} from '@/services/incidentesService';
import PageTitleCard from '@/components/common/PageTitleCard';
import Pagination from '@/components/common/Pagination';
import AccesoDenegadoState from '@/components/common/AccesoDenegadoState';
import Button from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import InlineNotice from '@/components/ui/InlineNotice';
import { IncidentesSupervisorFiltros } from './IncidentesSupervisorFiltros';
import { IncidentesSupervisorTabla } from './IncidentesSupervisorTabla';
import { SupervisorIncidenteDrawer } from './SupervisorIncidenteDrawer';
import styles from './IncidentesSupervisor.module.css';

export interface IncidentesSupervisorViewProps {
  /** Timestamp de referencia inyectable para pruebas deterministas de tiempo transcurrido */
  ahoraMsOverride?: number;
}

export const IncidentesSupervisorView: React.FC<IncidentesSupervisorViewProps> = ({
  ahoraMsOverride,
}) => {
  const auth = useContext(AuthContext);
  const puedeLeer = usePuedeLeerIncidentesSupervisor();
  const cargandoSesion = Boolean(auth?.cargando);

  const { delegaciones } = useCatalogos();
  const [tiposAfectacion, setTiposAfectacion] = useState<string[]>([]);
  const [incidenteSeleccionado, setIncidenteSeleccionado] = useState<IncidenteResumen | null>(null);
  const [ahoraMsState, setAhoraMsState] = useState<number>(() => ahoraMsOverride ?? Date.now());

  const {
    incidentes,
    meta,
    filtros,
    setFiltros,
    limpiarFiltros,
    setPage,
    setLimit,
    cargando,
    error,
    errorRangoFechas,
    esForbidden,
    hayFiltrosActivos,
    usaVentanaPorDefecto,
    recargar,
  } = useIncidentesSupervisor({
    enabled: !cargandoSesion && puedeLeer,
  });

  // Catálogo de tipologías para el selector de filtro opcional
  useEffect(() => {
    if (cargandoSesion || !puedeLeer) return;
    let activo = true;
    void incidentesService.obtenerTiposAfectacion().then((tipos) => {
      if (activo && tipos.length > 0) {
        setTiposAfectacion(tipos);
      }
    });
    return () => {
      activo = false;
    };
  }, [cargandoSesion, puedeLeer]);

  // Refresco periódico cada 60 s del reloj para incidentes activos (solo si no hay override de pruebas)
  useEffect(() => {
    if (typeof ahoraMsOverride === 'number') return;
    const intervalId = setInterval(() => {
      setAhoraMsState(Date.now());
    }, 60000);
    return () => clearInterval(intervalId);
  }, [ahoraMsOverride]);

  const ahoraMs = ahoraMsOverride ?? ahoraMsState;

  if (cargandoSesion) {
    return (
      <div className={styles.pageContainer}>
        <div className={styles.loadingBox} role="status" aria-live="polite">
          <Loader2 size={24} className={styles.spinner} aria-hidden="true" />
          <span>Verificando permisos de supervisión...</span>
        </div>
      </div>
    );
  }

  if (!puedeLeer || esForbidden) {
    return (
      <div className={styles.pageContainer}>
        <AccesoDenegadoState
          rolUsuario={auth?.usuario?.rolNombre}
          modulo="el Listado Comunal de Incidentes"
          permisoRequerido="incidentes:leer"
          mensajePersonalizado="No posee el permiso requerido (incidentes:leer) para consultar el listado comunal de incidentes en modo supervisión."
          botonVolverHref="/gestion"
          botonVolverTexto="Volver al Inicio"
        />
      </div>
    );
  }

  return (
    <div className={styles.pageContainer} data-testid="vista-incidentes-supervisor">
      <PageTitleCard
        title="Listado Comunal de Incidentes"
        badge={
          <div className={styles.headerBadges}>
            <Chip variant="info" size="sm" icon={<Eye size={12} />}>
              Solo lectura
            </Chip>
            <Chip variant="neutral" size="sm" data-testid="badge-total-incidentes">
              {meta.total} {meta.total === 1 ? 'incidente' : 'incidentes'}
            </Chip>
          </div>
        }
        description="Consulta fidedigna del estado y avance de las emergencias comunales de Valdivia. Prioriza incidentes activos sobre cerrados y no permite alteraciones operativas."
        actionSlot={
          <div className={styles.headerActions}>
            <Button
              type="button"
              variant="outline"
              size="sm"
              icon={<RefreshCw size={14} />}
              onClick={recargar}
              disabled={cargando || Boolean(errorRangoFechas)}
              data-testid="btn-actualizar-incidentes-supervisor"
            >
              Actualizar
            </Button>
          </div>
        }
      />

      <IncidentesSupervisorFiltros
        filtros={filtros}
        delegaciones={delegaciones}
        tiposAfectacion={tiposAfectacion}
        errorRangoFechas={errorRangoFechas}
        usaVentanaPorDefecto={usaVentanaPorDefecto}
        onFiltrosChange={setFiltros}
        onLimpiarFiltros={limpiarFiltros}
      />

      {error && !esForbidden && !cargando ? (
        <section
          className={styles.errorStateBox}
          aria-label="Error al cargar el listado de incidentes"
          data-testid="error-listado-supervisor"
        >
          <InlineNotice variant="error" title="No fue posible cargar el listado">
            {error}
          </InlineNotice>
          <div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              icon={<RefreshCw size={14} />}
              onClick={recargar}
              data-testid="btn-reintentar-listado-supervisor"
            >
              Reintentar
            </Button>
          </div>
        </section>
      ) : (
        <section className={styles.tableSection} aria-label="Resultados de incidentes comunales">
          <IncidentesSupervisorTabla
            incidentes={incidentes}
            cargando={cargando}
            hayFiltrosActivos={hayFiltrosActivos}
            incidenteSeleccionadoId={incidenteSeleccionado?.id ?? null}
            ahoraMs={ahoraMs}
            onSeleccionarIncidente={setIncidenteSeleccionado}
            onLimpiarFiltros={limpiarFiltros}
          />

          {!cargando && meta.total > 0 && (
            <Pagination
              paginaActual={meta.page}
              totalPaginas={meta.totalPages}
              totalItems={meta.total}
              limite={meta.limit}
              opcionesLimite={OPCIONES_LIMITE_SUPERVISOR}
              onCambiarPagina={setPage}
              onCambiarLimite={setLimit}
              nombreEntidad="incidentes"
            />
          )}
        </section>
      )}

      <SupervisorIncidenteDrawer
        incidenteResumen={incidenteSeleccionado}
        ahoraMs={ahoraMs}
        onCerrar={() => setIncidenteSeleccionado(null)}
      />
    </div>
  );
};

export default IncidentesSupervisorView;
