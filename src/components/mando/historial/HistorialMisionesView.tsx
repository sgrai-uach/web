'use client';

import React from 'react';
import { History, RefreshCw, RotateCcw } from 'lucide-react';
import Heading from '@/components/ui/Heading';
import Button from '@/components/ui/Button';
import InlineNotice from '@/components/ui/InlineNotice';
import Pagination from '@/components/common/Pagination';
import AccesoDenegadoState from '@/components/common/AccesoDenegadoState';
import { useHistorialMisiones } from '@/hooks/useHistorialMisiones';
import { HistorialMisionesFiltros } from './HistorialMisionesFiltros';
import { HistorialMisionesTabla } from './HistorialMisionesTabla';
import styles from './HistorialMisiones.module.css';

interface HistorialMisionesViewProps {
  userId?: string;
  onSelectMision: (misionId: string) => void;
}

export const HistorialMisionesView: React.FC<HistorialMisionesViewProps> = ({
  userId,
  onSelectMision,
}) => {
  const {
    misiones,
    meta,
    cargando,
    error,
    esForbidden,
    filtros,
    setFiltros,
    cambiarPagina,
    cambiarLimite,
    limpiarFiltros,
    recargar,
  } = useHistorialMisiones(userId, true);

  const hayFiltrosActivos = Boolean(
    filtros.busqueda.trim() ||
      (filtros.tipoMision && filtros.tipoMision !== 'TODOS') ||
      filtros.fechaDesde ||
      filtros.fechaHasta
  );

  if (esForbidden) {
    return (
      <AccesoDenegadoState
        modulo="el Historial de Misiones Finalizadas"
        mensajePersonalizado="No posee el permiso requerido (misiones:leer) para consultar el historial de misiones finalizadas y sus informes técnicos. Esta vista está habilitada para los roles Encargado, Supervisor y Administrador."
        botonVolverHref="/gestion"
        botonVolverTexto="Volver al Inicio"
      />
    );
  }

  return (
    <section className={styles.container} aria-label="Historial de misiones finalizadas">
      <div className={styles.toolbarRow}>
        <div className={styles.toolbarTitleGroup}>
          <History size={24} color="var(--color-primary-teal, #1B6F7D)" aria-hidden="true" />
          <div>
            <Heading as="h2" variant="h3" color="teal">
              Historial / Misiones Finalizadas
            </Heading>
            <p className={styles.subtitle}>
              Consulte los informes técnicos de terreno, daños constatados y evidencias de las
              misiones cerradas.
            </p>
          </div>
          <span className={styles.totalBadge}>
            {meta.total} {meta.total === 1 ? 'misión' : 'misiones'}
          </span>
        </div>

        <div className={styles.toolbarActions}>
          <Button
            type="button"
            variant="outline"
            size="sm"
            icon={
              <RefreshCw
                size={14}
                className={cargando ? styles.spinIcon : undefined}
                aria-hidden="true"
              />
            }
            onClick={recargar}
            disabled={cargando}
          >
            Actualizar
          </Button>
          {hayFiltrosActivos && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              icon={<RotateCcw size={14} />}
              onClick={limpiarFiltros}
            >
              Limpiar filtros
            </Button>
          )}
        </div>
      </div>

      <HistorialMisionesFiltros
        filtros={filtros}
        onFiltrosChange={setFiltros}
        onLimpiarFiltros={limpiarFiltros}
        onRefrescar={recargar}
        cargando={cargando}
      />

      {error && !cargando && (
        <InlineNotice variant="error" title="No fue posible cargar el historial">
          {error}
        </InlineNotice>
      )}

      <HistorialMisionesTabla
        misiones={misiones}
        cargando={cargando}
        hayFiltrosActivos={hayFiltrosActivos}
        onLimpiarFiltros={limpiarFiltros}
        onSelectMision={onSelectMision}
      />

      <Pagination
        paginaActual={meta.page}
        totalPaginas={meta.totalPages}
        totalItems={meta.total}
        limite={meta.limit}
        opcionesLimite={[10, 20, 50]}
        nombreEntidad="misiones finalizadas"
        onCambiarPagina={cambiarPagina}
        onCambiarLimite={cambiarLimite}
      />
    </section>
  );
};

export default HistorialMisionesView;
