'use client';

import React from 'react';
import { Layers, ShieldCheck, Zap } from 'lucide-react';
import {
  ModalKeyValueGrid,
  ModalSectionCard,
  ModalSummaryBox,
} from '@/components/common/modal';
import Chip from '@/components/ui/Chip';
import tableStyles from '@/components/common/StandardTable.module.css';
import type {
  EventoAtpMisionResumen,
  EventoPrevencionMisionResumen,
  MisionDetalleCompleto,
} from '@/types/misiones';
import { formatearEstado, formatearTipoRecurso } from '@/lib/utils/estadoUtils';
import { obtenerVarianteChipEstadoPrevencion } from '@/lib/utils/chipVariants';
import { formatearFechaMision } from './MisionDetalleHeader';
import styles from '@/styles/mision-detalle.module.css';

function obtenerVarianteAlertaAtp(
  nivel?: string | null
): 'danger' | 'warning' | 'success' | 'neutral' {
  const norm = (nivel ?? '').trim().toUpperCase();
  if (norm === 'ROJA') return 'danger';
  if (norm === 'AMARILLA') return 'warning';
  if (norm === 'VERDE') return 'success';
  return 'neutral';
}

export interface MisionContextosAsociadosSectionProps {
  eventoAtp?: EventoAtpMisionResumen | null;
  eventoPrevencion?: EventoPrevencionMisionResumen | null;
  recuperacion?: MisionDetalleCompleto['recuperacion'] | null;
}

export const MisionContextosAsociadosSection: React.FC<
  MisionContextosAsociadosSectionProps
> = ({ eventoAtp, eventoPrevencion, recuperacion }) => {
  if (!eventoAtp && !eventoPrevencion && !recuperacion) {
    return null;
  }

  return (
    <>
      {eventoAtp && (
        <div data-testid="drawer-evento-atp-section">
          <ModalSectionCard
            title={`Evento ATP Asociado (${eventoAtp.codigo})`}
            icon={<Zap size={16} aria-hidden="true" />}
            accent="teal"
          >
            <ModalKeyValueGrid
              columns="auto"
              items={[
                { label: 'Nombre', value: eventoAtp.nombre },
                {
                  label: 'Nivel de Alerta',
                  value: (
                    <Chip
                      variant={obtenerVarianteAlertaAtp(eventoAtp.nivelAlerta)}
                      size="sm"
                    >
                      Alerta {formatearEstado(eventoAtp.nivelAlerta)}
                    </Chip>
                  ),
                },
                {
                  label: 'Estado',
                  value: (
                    <Chip
                      variant={eventoAtp.estado === 'ACTIVO' ? 'warning' : 'neutral'}
                      size="sm"
                    >
                      {formatearEstado(eventoAtp.estado)}
                    </Chip>
                  ),
                },
              ]}
            />
          </ModalSectionCard>
        </div>
      )}

      {eventoPrevencion && (
        <div data-testid="drawer-evento-prevencion-section">
          <ModalSectionCard
            title={`Evento de Prevención (${eventoPrevencion.codigo})`}
            icon={<ShieldCheck size={16} aria-hidden="true" />}
            accent="teal"
          >
            <ModalKeyValueGrid
              columns="auto"
              items={[
                { label: 'Nombre', value: eventoPrevencion.nombre },
                ...(eventoPrevencion.sector
                  ? [{ label: 'Sector', value: eventoPrevencion.sector }]
                  : []),
                ...(eventoPrevencion.direccion
                  ? [{ label: 'Dirección', value: eventoPrevencion.direccion }]
                  : []),
                {
                  label: 'Cuadrante',
                  value: eventoPrevencion.cuadranteNombre || 'Sin cuadrante',
                },
                {
                  label: 'Estado',
                  value: (
                    <Chip
                      variant={obtenerVarianteChipEstadoPrevencion(
                        eventoPrevencion.estado
                      )}
                      size="sm"
                    >
                      {formatearEstado(eventoPrevencion.estado)}
                    </Chip>
                  ),
                },
                {
                  label: 'Coordenadas',
                  value: `${eventoPrevencion.latitud.toFixed(4)}, ${eventoPrevencion.longitud.toFixed(4)}`,
                },
              ]}
            />
            {eventoPrevencion.descripcion && (
              <ModalSummaryBox title="Descripción">
                {eventoPrevencion.descripcion}
              </ModalSummaryBox>
            )}
          </ModalSectionCard>
        </div>
      )}

      {recuperacion && (
        <div data-testid="drawer-recuperacion-section">
          <ModalSectionCard
            title={`Operativo de Recuperación (${recuperacion.codigo})`}
            icon={<Layers size={16} aria-hidden="true" />}
            accent="teal"
          >
            <ModalKeyValueGrid
              columns="auto"
              items={[
                ...(recuperacion.nombre
                  ? [{ label: 'Nombre', value: recuperacion.nombre }]
                  : []),
                { label: 'Sector', value: recuperacion.sector },
                {
                  label: 'Estado',
                  value: (
                    <Chip
                      variant={obtenerVarianteChipEstadoPrevencion(recuperacion.estado)}
                      size="sm"
                    >
                      {formatearEstado(recuperacion.estado)}
                    </Chip>
                  ),
                },
              ]}
            />

            {recuperacion.recursos && recuperacion.recursos.length > 0 && (
              <div data-testid="drawer-recuperacion-recursos">
                <div className={styles.subtituloSeccion}>
                  Recursos asignados al operativo ({recuperacion.recursos.length})
                </div>
                <div className={tableStyles.tableWrapper}>
                  <table className={`${tableStyles.table} ${tableStyles.tableCompact}`}>
                    <thead>
                      <tr>
                        <th>Recurso</th>
                        <th>Tipo</th>
                        <th className={tableStyles.thRight}>Cantidad</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recuperacion.recursos.map((rec) => (
                        <tr key={rec.recursoId}>
                          <td className={tableStyles.cellPrimaryDark}>{rec.nombre}</td>
                          <td>{formatearTipoRecurso(rec.esIndividual)}</td>
                          <td className={tableStyles.thRight}>{rec.cantidadAsignada}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {recuperacion.reportePatrulla && (
              <ModalSummaryBox
                title="Reporte de Cierre de Recuperación"
                testId="drawer-recuperacion-reporte"
              >
                <p className={styles.instruccionesTexto}>
                  {recuperacion.reportePatrulla.resumen}
                </p>
                <div className={styles.reporteMeta}>
                  {recuperacion.reportePatrulla.reportadoPor?.nombre && (
                    <span>
                      Reportado por:{' '}
                      <strong>
                        {recuperacion.reportePatrulla.reportadoPor.nombre}
                      </strong>
                    </span>
                  )}
                  {recuperacion.reportePatrulla.reportadoEn && (
                    <span>
                      Fecha:{' '}
                      {formatearFechaMision(recuperacion.reportePatrulla.reportadoEn)}
                    </span>
                  )}
                </div>
                {recuperacion.reportePatrulla.consumos &&
                  recuperacion.reportePatrulla.consumos.length > 0 && (
                    <div className={styles.consumosList}>
                      <span className={styles.dataLabel}>Insumos consumidos:</span>
                      <ul className={styles.consumosUl}>
                        {recuperacion.reportePatrulla.consumos.map((c) => {
                          const recMatch = recuperacion.recursos?.find(
                            (r) => r.recursoId === c.recursoId
                          );
                          return (
                            <li key={c.recursoId}>
                              {recMatch ? recMatch.nombre : c.recursoId}:{' '}
                              <strong>{c.cantidadConsumida}</strong>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  )}
              </ModalSummaryBox>
            )}
          </ModalSectionCard>
        </div>
      )}
    </>
  );
};
