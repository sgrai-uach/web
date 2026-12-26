'use client';

import React from 'react';
import { FileSearch, RotateCcw } from 'lucide-react';
import Button from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import EmptyState from '@/components/common/EmptyState';
import TableCuadranteTag from '@/components/common/TableCuadranteTag';
import type { IncidenteResumen } from '@/services/incidentesService';
import {
  obtenerVarianteChipEstadoIncidente,
  obtenerVarianteChipPrioridad,
} from '@/lib/utils/chipVariants';
import {
  formatearEstado,
  formatearPrioridad,
  formatearTipologia,
} from '@/lib/utils/estadoUtils';
import { normalizarNombreCuadrante } from '@/services/catalogosService';
import {
  calcularTiempoTranscurridoIncidente,
  formatearFechaHoraChile,
} from '@/lib/utils/timeUtils';
import tableStyles from '@/components/common/StandardTable.module.css';
import SortableTableHeader, { type SortDirection } from '@/components/common/SortableTableHeader';
import type { CampoOrdenIncidentesSupervisor } from '@/hooks/useIncidentesSupervisor';
import styles from './IncidentesSupervisor.module.css';

export interface IncidentesSupervisorTablaProps {
  incidentes: IncidenteResumen[];
  cargando: boolean;
  hayFiltrosActivos: boolean;
  incidenteSeleccionadoId: string | null;
  ahoraMs?: number;
  onSeleccionarIncidente: (incidente: IncidenteResumen) => void;
  onLimpiarFiltros: () => void;
  ordenarPor?: CampoOrdenIncidentesSupervisor;
  orden?: SortDirection;
  onOrdenar?: (campo: CampoOrdenIncidentesSupervisor) => void;
}

const SKELETON_FILAS = [0, 1, 2, 3, 4];

export const IncidentesSupervisorTabla: React.FC<IncidentesSupervisorTablaProps> = ({
  incidentes,
  cargando,
  hayFiltrosActivos,
  incidenteSeleccionadoId,
  ahoraMs,
  onSeleccionarIncidente,
  onLimpiarFiltros,
  ordenarPor,
  orden = 'desc',
  onOrdenar,
}) => {
  if (!cargando && incidentes.length === 0) {
    return (
      <EmptyState
        icon={<FileSearch size={28} />}
        title={
          hayFiltrosActivos
            ? 'No se encontraron incidentes con los filtros aplicados'
            : 'No existen incidentes registrados en este período'
        }
        description={
          hayFiltrosActivos
            ? 'Ajusta los criterios de búsqueda, cuadrante, estado, prioridad o rango de fechas para visualizar registros comunales.'
            : 'Actualmente no hay incidentes activos ni cerrados dentro de la ventana temporal consultada.'
        }
        action={
          hayFiltrosActivos ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              icon={<RotateCcw size={14} />}
              onClick={onLimpiarFiltros}
            >
              Limpiar filtros
            </Button>
          ) : undefined
        }
      />
    );
  }

  return (
    <div
      className={tableStyles.tableScrollContainer}
      data-testid="tabla-incidentes-supervisor-wrapper"
    >
      <table
        className={`${tableStyles.table} ${styles.responsiveTable}`}
        aria-label="Listado comunal de incidentes en modo solo lectura"
      >
        <thead>
          <tr>
            <SortableTableHeader
              label="Código / Folio"
              field="codigo"
              activeField={ordenarPor}
              direction={orden}
              onSort={onOrdenar}
            />
            <th scope="col">Tipología</th>
            <SortableTableHeader
              label="Prioridad"
              field="prioridad"
              activeField={ordenarPor}
              direction={orden}
              onSort={onOrdenar}
            />
            <th scope="col">Cuadrante territorial</th>
            <SortableTableHeader
              label="Estado canónico"
              field="estado"
              activeField={ordenarPor}
              direction={orden}
              onSort={onOrdenar}
            />
            <SortableTableHeader
              label="Fecha y hora de creación"
              field="creadoEn"
              activeField={ordenarPor}
              direction={orden}
              onSort={onOrdenar}
            />
            <th scope="col">Tiempo transcurrido</th>
          </tr>
        </thead>
        <tbody>
          {cargando
            ? SKELETON_FILAS.map((idx) => (
                <tr key={`skeleton-${idx}`} aria-hidden="true" data-testid="skeleton-fila-incidente">
                  <td><div className={styles.skeletonBar} style={{ width: '110px' }} /></td>
                  <td><div className={styles.skeletonBar} style={{ width: '170px' }} /></td>
                  <td><div className={styles.skeletonBar} style={{ width: '72px' }} /></td>
                  <td><div className={styles.skeletonBar} style={{ width: '96px' }} /></td>
                  <td><div className={styles.skeletonBar} style={{ width: '104px' }} /></td>
                  <td><div className={styles.skeletonBar} style={{ width: '132px' }} /></td>
                  <td><div className={styles.skeletonBar} style={{ width: '88px' }} /></td>
                </tr>
              ))
            : incidentes.map((incidente) => {
                const seleccionado = incidente.id === incidenteSeleccionadoId;
                const tiempo = calcularTiempoTranscurridoIncidente(
                  {
                    estado: incidente.estado,
                    creadoEn: incidente.creadoEn,
                    fechaCierre: incidente.fechaCierre,
                    actualizadoEn: incidente.actualizadoEn,
                  },
                  ahoraMs
                );
                const cuadranteTexto = incidente.cuadranteNombre
                  ? normalizarNombreCuadrante(incidente.cuadranteNombre)
                  : 'Sin asignar';

                const handleKeyDown = (e: React.KeyboardEvent<HTMLTableRowElement>) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSeleccionarIncidente(incidente);
                  }
                };

                return (
                  <tr
                    key={incidente.id}
                    tabIndex={0}
                    aria-label={`Ver detalle del incidente ${incidente.codigo}, ${formatearTipologia(incidente.tipoAfectacion)}, estado ${formatearEstado(incidente.estado)}`}
                    aria-selected={seleccionado}
                    data-testid={`fila-incidente-${incidente.codigo}`}
                    className={`${tableStyles.rowInteractive} ${
                      seleccionado ? tableStyles.rowSelected : ''
                    }`.trim()}
                    onClick={() => onSeleccionarIncidente(incidente)}
                    onKeyDown={handleKeyDown}
                  >
                    <td data-label="Código / Folio">
                      <div
                        className={styles.folioCell}
                        title={
                          incidente.codigoSeguimiento
                            ? `Folio: ${incidente.codigo} · Código seguimiento: ${incidente.codigoSeguimiento}`
                            : `Folio: ${incidente.codigo}`
                        }
                      >
                        <span className={tableStyles.cellCode}>{incidente.codigo}</span>
                        {incidente.codigoSeguimiento &&
                          incidente.codigoSeguimiento !== incidente.codigo && (
                            <span className={styles.folioSub}>
                              Seg. {incidente.codigoSeguimiento}
                            </span>
                          )}
                      </div>
                    </td>

                    <td data-label="Tipología">
                      <div className={styles.tipologiaCell}>
                        <span className={styles.tipologiaTitle}>
                          {formatearTipologia(incidente.tipoAfectacion)}
                        </span>
                        {incidente.direccion && (
                          <span className={styles.direccionSub} title={incidente.direccion}>
                            {incidente.direccion}
                          </span>
                        )}
                      </div>
                    </td>

                    <td data-label="Prioridad">
                      <Chip
                        variant={obtenerVarianteChipPrioridad(incidente.prioridad)}
                        size="md"
                      >
                        {formatearPrioridad(incidente.prioridad)}
                      </Chip>
                    </td>

                    <td data-label="Cuadrante territorial">
                      <TableCuadranteTag
                        nombre={incidente.cuadranteNombre ? cuadranteTexto : null}
                        vacioTexto="Sin asignar"
                      />
                    </td>

                    <td data-label="Estado canónico">
                      <Chip
                        variant={obtenerVarianteChipEstadoIncidente(incidente.estado)}
                        size="md"
                        dot
                      >
                        {formatearEstado(incidente.estado)}
                      </Chip>
                    </td>

                    <td data-label="Fecha y hora de creación" className={styles.fechaCell}>
                      {formatearFechaHoraChile(incidente.creadoEn)}
                    </td>

                    <td data-label="Tiempo transcurrido">
                      <div
                        className={styles.tiempoCell}
                        data-testid={`tiempo-incidente-${incidente.codigo}`}
                      >
                        <span
                          className={`${styles.tiempoValor} ${
                            !tiempo.esCerrado ? styles.tiempoActivo : ''
                          }`.trim()}
                        >
                          {tiempo.texto}
                        </span>
                        <span className={styles.tiempoContexto}>
                          {tiempo.esCerrado ? 'Al cierre' : 'En curso'}
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}
        </tbody>
      </table>
    </div>
  );
};

export default IncidentesSupervisorTabla;
