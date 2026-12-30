'use client';

import React from 'react';
import type {
  AsistenteSocialItem,
  CampoOrdenAsistentesSociales,
  EstadoOperativoPersonal,
  MetaAsistentesSociales,
} from '@/types/asistenteSocialPersonal';
import Pagination from '@/components/common/Pagination';
import TableCuadranteTag from '@/components/common/TableCuadranteTag';
import tableStyles from '@/components/common/StandardTable.module.css';
import SortableTableHeader, { type SortDirection } from '@/components/common/SortableTableHeader';
import Chip, { type ChipVariant } from '@/components/ui/Chip';
import { Phone, User } from 'lucide-react';
import AsistentesSocialesSkeleton from './AsistentesSocialesSkeleton';
import { formatearRutVisual } from '@/lib/validations/rut';
import {
  formatearTelefonoVisual,
  normalizarTelefonoParaEnvio,
} from '@/lib/validations/telefono';
import styles from './AsistentesSocialesTabla.module.css';

interface AsistentesSocialesTablaProps {
  asistentes: AsistenteSocialItem[];
  meta: MetaAsistentesSociales;
  onCambiarPagina: (nuevaPagina: number) => void;
  onCambiarLimite?: (nuevoLimite: number) => void;
  cargando?: boolean;
  ordenarPor?: CampoOrdenAsistentesSociales;
  orden?: SortDirection;
  onOrdenar?: (campo: CampoOrdenAsistentesSociales) => void;
}

function getEstadoConfig(estado: EstadoOperativoPersonal): {
  variante: ChipVariant;
  etiqueta: string;
} {
  switch (estado) {
    case 'disponible':
      return {
        variante: 'success',
        etiqueta: 'Disponible',
      };
    case 'en_mision':
      return {
        variante: 'warning',
        etiqueta: 'En Misión',
      };
    case 'descanso':
      return {
        variante: 'neutral',
        etiqueta: 'Descanso',
      };
    case 'licencia':
      return {
        variante: 'info',
        etiqueta: 'Licencia Médica',
      };
    case 'inactivo':
    default:
      return {
        variante: 'neutral',
        etiqueta: 'Inactivo',
      };
  }
}

export default function AsistentesSocialesTabla({
  asistentes,
  meta,
  onCambiarPagina,
  onCambiarLimite,
  cargando = false,
  ordenarPor,
  orden = 'asc',
  onOrdenar,
}: AsistentesSocialesTablaProps) {
  return (
    <div className={styles.container}>
      <div className={tableStyles.tableWrapper}>
        <table className={tableStyles.table}>
          <thead>
            <tr>
              <SortableTableHeader
                label="Nombre y Apellidos"
                field="apellidos"
                activeField={ordenarPor}
                direction={orden}
                onSort={onOrdenar}
              />
              <th>Cuadrante</th>
              <th>Teléfono Institucional</th>
              <SortableTableHeader
                label="Estado Operativo"
                field="estadoOperativo"
                activeField={ordenarPor}
                direction={orden}
                onSort={onOrdenar}
              />
              <th className={tableStyles.thCenter}>Casos FIBE Asignados</th>
            </tr>
          </thead>
          <tbody>
            {cargando ? (
              <AsistentesSocialesSkeleton filas={5} />
            ) : (
              asistentes.map((asistente) => {
                const configEstado = getEstadoConfig(asistente.estadoOperativo);

                return (
                  <tr key={asistente.usuarioId}>
                    {/* Nombre y Apellidos */}
                    <td>
                      <div className={styles.personalInfo}>
                        <div className={styles.personalIcon} aria-hidden="true">
                          <User size={18} />
                        </div>
                        <div className={styles.personalDetails}>
                          <span className={styles.personalNombre}>
                            {asistente.nombreCompleto}
                          </span>
                          <div className={styles.personalMeta}>
                            <span>RUT: {formatearRutVisual(asistente.rut)}</span>
                            <span>•</span>
                            <span>{asistente.email}</span>
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Cuadrante */}
                    <td>
                      <TableCuadranteTag
                        nombre={asistente.cuadranteNombre}
                        vacioTexto="Sin cuadrante asignado"
                      />
                    </td>

                    {/* Teléfono Institucional */}
                    <td>
                      {asistente.telefono ? (
                        <a
                          href={`tel:${normalizarTelefonoParaEnvio(asistente.telefono)}`}
                          className={styles.telefonoLink}
                          title={`Llamar a ${asistente.nombreCompleto}`}
                        >
                          <Phone size={14} style={{ flexShrink: 0 }} />
                          <span>{formatearTelefonoVisual(asistente.telefono)}</span>
                        </a>
                      ) : (
                        <span className={styles.telefonoVacio}>No registrado</span>
                      )}
                    </td>

                    {/* Estado Operativo (Badge institucional) */}
                    <td>
                      <Chip variant={configEstado.variante} size="md" dot>
                        {configEstado.etiqueta}
                      </Chip>
                    </td>

                    {/* Casos FIBE Asignados */}
                    <td className={styles.tdCenter}>
                      {asistente.casosFibeAsignados > 0 ? (
                        <span
                          className={styles.badgeCasosActivos}
                          title={`${asistente.casosFibeAsignados} ${asistente.casosFibeAsignados === 1 ? 'caso FIBE activo' : 'casos FIBE activos'}`}
                        >
                          {asistente.casosFibeAsignados}
                        </span>
                      ) : (
                        <span className={styles.badgeCasosCero} title="Sin casos asignados">
                          0
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Paginación */}
      {!cargando && meta.totalPaginas > 1 && (
        <Pagination
          paginaActual={meta.pagina}
          totalPaginas={meta.totalPaginas}
          onCambiarPagina={onCambiarPagina}
          totalItems={meta.total}
          limite={meta.limite}
          onCambiarLimite={onCambiarLimite || (() => {})}
          nombreEntidad="asistentes sociales"
        />
      )}
    </div>
  );
}
