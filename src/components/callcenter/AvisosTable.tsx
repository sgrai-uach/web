'use client';

import React from 'react';
import type { AvisoItem } from '@/types/avisos';
import AvisosTableRow from './table/AvisosTableRow';
import AvisosTableEmpty from './table/AvisosTableEmpty';
import Pagination from '@/components/common/Pagination';
import tableStyles from '@/components/common/StandardTable.module.css';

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
}: AvisosTableProps) {
  return (
    <div className={tableStyles.tableCard}>
      <div className={tableStyles.tableScrollContainer}>
        <table className={tableStyles.table}>
          <thead>
            <tr>
              <th>Prioridad (Espera)</th>
              <th>Fecha y Hora</th>
              <th>Tipo Preliminar</th>
              <th>Canal Origen</th>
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
