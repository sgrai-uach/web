'use client';

import React from 'react';
import type {
  IncidenteResumen,
  EstadoIncidente,
  PaginacionMeta,
  EstadoTrazabilidadNotificacion,
} from '@/services/incidentesService';
import Button from '@/components/ui/Button';
import Heading from '@/components/ui/Heading';
import { IncidenteCard } from './IncidenteCard';
import { seleccionarEstadoTrazabilidadMayor } from '@/lib/socket/trazabilidadConfig';
import styles from '@/styles/mando.module.css';

interface KanbanColumnProps {
  id?: string;
  estado: EstadoIncidente;
  titulo: string;
  incidentes: IncidenteResumen[];
  paginacion: PaginacionMeta | null;
  cargandoMas: boolean;
  resaltada?: boolean;
  onCargarMas: (estado: EstadoIncidente) => void;
  onSeleccionarIncidente: (incidente: IncidenteResumen) => void;
  onAsignarPatrulla?: (incidente: IncidenteResumen) => void;
  puedeAsignarPatrulla?: boolean;
  onDerivarCuadrante?: (incidente: IncidenteResumen) => void;
  puedeDerivarCuadrante?: boolean;
  onResolver?: (incidente: IncidenteResumen) => void;
  puedeResolver?: boolean;
  onDerivarAsistenciaSocial?: (incidente: IncidenteResumen) => void;
  puedeDerivarAsistenciaSocial?: boolean;
  trazabilidadPorIncidente?: Record<string, EstadoTrazabilidadNotificacion>;
  headerAction?: React.ReactNode;
}

export const KanbanColumn: React.FC<KanbanColumnProps> = ({
  id,
  estado,
  titulo,
  incidentes,
  paginacion,
  cargandoMas,
  resaltada = false,
  onCargarMas,
  onSeleccionarIncidente,
  onAsignarPatrulla,
  puedeAsignarPatrulla = true,
  onDerivarCuadrante,
  puedeDerivarCuadrante = false,
  onResolver,
  puedeResolver = false,
  onDerivarAsistenciaSocial,
  puedeDerivarAsistenciaSocial = true,
  trazabilidadPorIncidente,
  headerAction,
}) => {
  const getHeaderStyle = (est: EstadoIncidente) => {
    switch (est) {
      case 'REPORTADO':
        return styles.columnHeaderReportado;
      case 'DERIVADO_CUADRANTE':
        return styles.columnHeaderDerivadoCuadrante;
      case 'VERIFICANDO':
        return styles.columnHeaderVerificando;
      case 'EN_ATENCION':
        return styles.columnHeaderEnAtencion;
      case 'RESUELTO':
        return styles.columnHeaderResuelto;
      case 'NO_ABORDABLE':
      default:
        return styles.columnHeaderNoAbordable;
    }
  };

  const total = paginacion ? Math.max(paginacion.total, incidentes.length) : incidentes.length;

  return (
    <div
      id={id}
      className={`${styles.kanbanColumn} ${resaltada ? styles.columnaResaltada : ''}`}
      aria-label={`Columna ${titulo} con ${incidentes.length} incidentes visibles`}
    >
      <div className={`${styles.columnHeader} ${getHeaderStyle(estado)}`}>
        <Heading as="h3" variant="h3" className={styles.columnTitle} noMargin>
          {titulo}
        </Heading>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span className={styles.columnCounter} title={`Total registrados: ${total}`}>
            {incidentes.length} / {total}
          </span>
          {headerAction}
        </div>
      </div>

      <div className={styles.columnCardsList}>
        {incidentes.length === 0 ? (
          <div className={styles.columnEmptyMessage}>
            No hay incidentes en este estado
          </div>
        ) : (
          incidentes.map((incidente) => (
            <IncidenteCard
              key={incidente.id}
              incidente={incidente}
              onClick={onSeleccionarIncidente}
              onAsignarPatrulla={onAsignarPatrulla}
              puedeAsignarPatrulla={puedeAsignarPatrulla}
              onDerivarCuadrante={onDerivarCuadrante}
              puedeDerivarCuadrante={puedeDerivarCuadrante}
              onResolver={onResolver}
              puedeResolver={puedeResolver}
              onDerivarAsistenciaSocial={onDerivarAsistenciaSocial}
              puedeDerivarAsistenciaSocial={puedeDerivarAsistenciaSocial}
              trazabilidadNotificacion={seleccionarEstadoTrazabilidadMayor(
                incidente.trazabilidadNotificacion,
                trazabilidadPorIncidente?.[incidente.id]
              )}
            />
          ))
        )}

        {paginacion?.tieneSiguiente && (
          <div style={{ marginTop: '0.5rem' }}>
            <Button
              type="button"
              variant="outline"
              size="sm"
              fullWidth
              onClick={() => onCargarMas(estado)}
              disabled={cargandoMas}
            >
              {cargandoMas ? 'Cargando más...' : 'Cargar más casos'}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};
