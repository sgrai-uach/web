'use client';

import React from 'react';
import type { AvisoItem, CampoOrdenAvisos } from '@/types/avisos';
import AvisosTableRow from './table/AvisosTableRow';
import AvisosTableEmpty from './table/AvisosTableEmpty';
import Pagination from '@/components/common/Pagination';
import tableStyles from '@/components/common/StandardTable.module.css';
import SortableTableHeader, { type SortDirection } from '@/components/common/SortableTableHeader';

interface AvisosTableProps {
  avisos: AvisoItem[];
  cargando: boolean;
  paginaActual: number;
  totalPaginas: number;
  totalItems: number;
  limite: number;
  hayFiltrosActivos?: boolean;
  onLimpiarFiltros?: () => void;
  onCambiarPagina: (pagina: number) => void;
  onCambiarLimite: (limite: number) => void;
  onSeleccionarAviso: (aviso: AvisoItem) => void;
  ordenarPor?: CampoOrdenAvisos;
  orden?: SortDirection;
  onOrdenar?: (campo: CampoOrdenAvisos) => void;
}

export default function AvisosTable({
  avisos,
  cargando,
  paginaActual,
  totalPaginas,
  totalItems,
  limite,
  hayFiltrosActivos = false,
  onLimpiarFiltros,
  onCambiarPagina,
  onCambiarLimite,
  onSeleccionarAviso,
  ordenarPor,
  orden = 'desc',
  onOrdenar,
}: AvisosTableProps) {
  return (
    <div className={tableStyles.tableCard}>
      <div className={tableStyles.tableScrollContainer}>
        <table className={tableStyles.table}>
          <thead>
            <tr>
              <th>Prioridad (Espera)</th>
              <SortableTableHeader
                label="Fecha y Hora"
                field="creadoEn"
                activeField={ordenarPor}
                direction={orden}
                onSort={onOrdenar}
              />
              <th>Tipo Preliminar</th>
              <SortableTableHeader
                label="Canal Origen"
                field="origenReporte"
                activeField={ordenarPor}
                direction={orden}
                onSort={onOrdenar}
              />
              <th>Descripción del Aviso</th>
              <th>Ubicación / Cuadrante</th>
              <th className={tableStyles.thRight}>Acción</th>
            </tr>
          </thead>
          <tbody>
            {cargando && avisos.length === 0 ? (
              <AvisosTableEmpty cargando={true} />
            ) : avisos.length === 0 ? (
              <AvisosTableEmpty
                cargando={false}
                hayFiltrosActivos={hayFiltrosActivos}
                onLimpiarFiltros={onLimpiarFiltros}
              />
            ) : (
              avisos.map((aviso, idx) => (
                <AvisosTableRow
                  key={aviso.id}
                  aviso={aviso}
                  idx={idx}
                  onSeleccionarAviso={onSeleccionarAviso}
                />
              ))
            )}
          </tbody>
        </table>
      </div>

      {avisos.length > 0 && (
        <Pagination
          paginaActual={paginaActual}
          totalPaginas={totalPaginas}
          totalItems={totalItems}
          limite={limite}
          onCambiarPagina={onCambiarPagina}
          onCambiarLimite={onCambiarLimite}
          nombreEntidad="avisos"
        />
      )}
    </div>
  );
}
