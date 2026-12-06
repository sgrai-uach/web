'use client';

import React from 'react';
import { FileSearch, RotateCcw } from 'lucide-react';
import Button from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import EmptyState from '@/components/common/EmptyState';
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
import { normalizarNombreDelegacion } from '@/services/catalogosService';
import {
  calcularTiempoTranscurridoIncidente,
  formatearFechaHoraChile,
} from '@/lib/utils/timeUtils';
import styles from './IncidentesSupervisor.module.css';

export interface IncidentesSupervisorTablaProps {
  incidentes: IncidenteResumen[];
  cargando: boolean;
  hayFiltrosActivos: boolean;
  incidenteSeleccionadoId: string | null;
  ahoraMs?: number;
  onSeleccionarIncidente: (incidente: IncidenteResumen) => void;
  onLimpiarFiltros: () => void;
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
            ? 'Ajusta los criterios de búsqueda, delegación, estado, prioridad o rango de fechas para visualizar registros comunales.'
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
    <div className={styles.tableWrapper} data-testid="tabla-incidentes-supervisor-wrapper">
      <table
        className={styles.table}
        aria-label="Listado comunal de incidentes en modo solo lectura"
      >
        <thead>
          <tr>
            <th scope="col">Código / Folio</th>
            <th scope="col">Tipología</th>
            <th scope="col">Prioridad</th>
            <th scope="col">Delegación territorial</th>
            <th scope="col">Estado canónico</th>
            <th scope="col">Fecha y hora de creación</th>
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
                const delegacionTexto = incidente.delegacionNombre
                  ? normalizarNombreDelegacion(incidente.delegacionNombre)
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
                    role="button"
                    aria-label={`Ver detalle del incidente ${incidente.codigo}, ${formatearTipologia(incidente.tipoAfectacion)}, estado ${formatearEstado(incidente.estado)}`}
                    aria-pressed={seleccionado}
                    data-testid={`fila-incidente-${incidente.codigo}`}
                    className={`${styles.tableRowInteractive} ${
                      seleccionado ? styles.tableRowSelected : ''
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
                        <span className={styles.folioCode}>{incidente.codigo}</span>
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
                        size="sm"
                      >
                        {formatearPrioridad(incidente.prioridad)}
                      </Chip>
                    </td>

                    <td data-label="Delegación territorial">
                      <span className={styles.delegacionText}>{delegacionTexto}</span>
                    </td>

                    <td data-label="Estado canónico">
                      <Chip
                        variant={obtenerVarianteChipEstadoIncidente(incidente.estado)}
                        size="sm"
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
