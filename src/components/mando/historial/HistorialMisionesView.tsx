'use client';

import React, { useState } from 'react';
import { History, RotateCcw } from 'lucide-react';
import Heading from '@/components/ui/Heading';
import Button from '@/components/ui/Button';
import InlineNotice from '@/components/ui/InlineNotice';
import Pagination from '@/components/common/Pagination';
import AccesoDenegadoState from '@/components/common/AccesoDenegadoState';
import { useHistorialMisiones } from '@/hooks/useHistorialMisiones';
import { useAplicarCuadranteInicial } from '@/hooks/useCuadranteInicialUsuario';
import { validarRangoFechasSupervision } from '@/lib/utils/timeUtils';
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

  useAplicarCuadranteInicial({
    onAplicar: ({ cuadranteId, cuadranteNombre }) => {
      if (!filtros.cuadranteId && (!filtros.cuadrante || filtros.cuadrante === 'TODAS')) {
        setFiltros({
          cuadranteId,
          cuadrante: cuadranteNombre || 'TODAS',
        });
      }
    },
  });

  const [fechasDraft, setFechasDraft] = useState({
    fechaDesde: filtros.fechaDesde ?? '',
    fechaHasta: filtros.fechaHasta ?? '',
  });

  const errorRango = validarRangoFechasSupervision(
    fechasDraft.fechaDesde,
    fechasDraft.fechaHasta
  );

  const handleFechaChange = (campo: 'fechaDesde' | 'fechaHasta', valor: string) => {
    const siguiente = { ...fechasDraft, [campo]: valor };
    setFechasDraft(siguiente);
    if (validarRangoFechasSupervision(siguiente.fechaDesde, siguiente.fechaHasta)) {
      // No aplicar ni consultar un rango inválido; la tabla se oculta mientras el borrador sea inválido.
      return;
    }
    setFiltros({
      fechaDesde: siguiente.fechaDesde,
      fechaHasta: siguiente.fechaHasta,
    });
  };

  const handleLimpiarFiltros = () => {
    setFechasDraft({ fechaDesde: '', fechaHasta: '' });
    limpiarFiltros();
  };

  const hayFiltrosActivos = Boolean(
    filtros.busqueda.trim() ||
      (filtros.tipoMision && filtros.tipoMision !== 'TODOS') ||
      filtros.cuadranteId ||
      (filtros.cuadrante && filtros.cuadrante !== 'TODAS') ||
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

  const errorFatal = Boolean(error) && !cargando;
  const mostrarResultados = !errorRango && !errorFatal;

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
          {!errorRango && !(error && !cargando) && (
            <span className={styles.totalBadge}>
              {meta.total} {meta.total === 1 ? 'misión' : 'misiones'}
            </span>
          )}
        </div>

        <div className={styles.toolbarActions}>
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
        </div>
      </div>

      <HistorialMisionesFiltros
        filtros={filtros}
        fechasDraft={fechasDraft}
        errorRango={errorRango}
        onFechaChange={handleFechaChange}
        onFiltrosChange={setFiltros}
        onLimpiarFiltros={handleLimpiarFiltros}
        onRefrescar={recargar}
        cargando={cargando}
      />

      {errorRango && (
        <InlineNotice variant="warning" title="Rango de fechas inválido">
          {errorRango}
        </InlineNotice>
      )}

      {error && !cargando && (
        <InlineNotice variant="error" title="No fue posible cargar el historial">
          {error}
        </InlineNotice>
      )}

      {mostrarResultados && (
        <HistorialMisionesTabla
          misiones={misiones}
          cargando={cargando}
          hayFiltrosActivos={hayFiltrosActivos}
          onLimpiarFiltros={handleLimpiarFiltros}
          onSelectMision={onSelectMision}
        />
      )}

      {mostrarResultados && (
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
      )}
    </section>
  );
};

export default HistorialMisionesView;
