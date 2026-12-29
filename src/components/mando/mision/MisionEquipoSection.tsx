'use client';

import React from 'react';
import { Box, Shield, Truck, Users } from 'lucide-react';
import { ModalKeyValueGrid, ModalSectionCard } from '@/components/common/modal';
import Chip, { type ChipVariant } from '@/components/ui/Chip';
import tableStyles from '@/components/common/StandardTable.module.css';
import type {
  CuadrillaMisionDetalle,
  PatrullaMisionDetalle,
  RecursoAsignadoMision,
} from '@/types/misiones';
import {
  formatearCantidadMaterial,
  formatearEstado,
  formatearTipoRecurso,
} from '@/lib/utils/estadoUtils';
import {
  obtenerVarianteChipEstadoCuadrilla,
  obtenerVarianteChipEstadoPatrulla,
} from '@/lib/utils/chipVariants';
import styles from '@/styles/mision-detalle.module.css';

interface MisionEquipoSectionProps {
  cuadrilla: CuadrillaMisionDetalle | null;
  patrulla: PatrullaMisionDetalle | null;
}

interface UnidadOperativaBloqueProps {
  etiquetaUnidad: string;
  icono: React.ReactNode;
  nombre: string;
  estado: string;
  varianteEstado: ChipVariant;
  cuadranteNombre?: string | null;
  etiquetaResponsable: string;
  responsable?: { nombre: string; email: string } | null;
  textoSinResponsable: string;
  recursos: RecursoAsignadoMision[];
  mostrarEstadoVacioRecursos?: boolean;
}

const UnidadOperativaBloque: React.FC<UnidadOperativaBloqueProps> = ({
  etiquetaUnidad,
  icono,
  nombre,
  estado,
  varianteEstado,
  cuadranteNombre,
  etiquetaResponsable,
  responsable,
  textoSinResponsable,
  recursos,
  mostrarEstadoVacioRecursos = false,
}) => {
  return (
    <div>
      <ModalKeyValueGrid
        columns="auto"
        items={[
          {
            label: etiquetaUnidad,
            value: (
              <span className={styles.unidadNombreRow}>
                {icono}
                <span>{nombre}</span>
              </span>
            ),
          },
          {
            label: 'Estado Operativo',
            value: (
              <Chip variant={varianteEstado} size="sm">
                {formatearEstado(estado)}
              </Chip>
            ),
          },
          {
            label: 'Cuadrante',
            value: cuadranteNombre || 'Sin cuadrante',
          },
          {
            label: etiquetaResponsable,
            value: responsable ? (
              <span className={styles.responsableBloque}>
                <strong>{responsable.nombre}</strong>
                {responsable.email && (
                  <small className={styles.textoSecundario}>{responsable.email}</small>
                )}
              </span>
            ) : (
              textoSinResponsable
            ),
          },
        ]}
      />

      {(recursos.length > 0 || mostrarEstadoVacioRecursos) && (
        <div className={styles.recursosBloque}>
          <span className={`${styles.dataLabel} ${styles.inlineIconText}`}>
            <Box size={14} aria-hidden="true" />
            <span>Recursos Materiales y Vehículos ({recursos.length}):</span>
          </span>

          {recursos.length > 0 ? (
            <div className={tableStyles.tableWrapper}>
              <table className={`${tableStyles.table} ${tableStyles.tableCompact}`}>
                <thead>
                  <tr>
                    <th>Recurso</th>
                    <th>Tipo</th>
                    <th className={tableStyles.thRight}>Cantidad Asignada</th>
                  </tr>
                </thead>
                <tbody>
                  {recursos.map((rec) => (
                    <tr key={rec.id}>
                      <td className={tableStyles.cellPrimaryDark}>{rec.nombre}</td>
                      <td>{formatearTipoRecurso(rec.esIndividual, rec.tipo)}</td>
                      <td className={`${tableStyles.thRight} ${styles.cellBold}`}>
                        {rec.unidad
                          ? formatearCantidadMaterial(rec.cantidadAsignada, rec.unidad)
                          : rec.cantidadAsignada}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className={styles.textoVacioDiscreto}>
              No se registran recursos materiales o vehículos específicos asignados.
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export const MisionEquipoSection: React.FC<MisionEquipoSectionProps> = ({
  cuadrilla,
  patrulla,
}) => {
  return (
    <ModalSectionCard
      title="Unidad y Recursos Asignados"
      icon={<Users size={16} aria-hidden="true" />}
    >
      {cuadrilla && (
        <UnidadOperativaBloque
          etiquetaUnidad="Cuadrilla Operativa"
          icono={<Truck size={15} color="var(--color-primary-teal, #2D5E6E)" aria-hidden="true" />}
          nombre={cuadrilla.nombre}
          estado={cuadrilla.estado}
          varianteEstado={obtenerVarianteChipEstadoCuadrilla(cuadrilla.estado)}
          cuadranteNombre={cuadrilla.cuadranteNombre}
          etiquetaResponsable="Delegado a Cargo"
          responsable={cuadrilla.delegado}
          textoSinResponsable="Sin delegado asignado"
          recursos={cuadrilla.recursos ?? []}
          mostrarEstadoVacioRecursos
        />
      )}

      {patrulla && (
        <UnidadOperativaBloque
          etiquetaUnidad="Patrulla Verificadora"
          icono={<Shield size={15} color="var(--color-primary-teal, #2D5E6E)" aria-hidden="true" />}
          nombre={patrulla.nombre}
          estado={patrulla.estado}
          varianteEstado={obtenerVarianteChipEstadoPatrulla(patrulla.estado)}
          cuadranteNombre={patrulla.cuadranteNombre}
          etiquetaResponsable="Líder de Patrulla"
          responsable={patrulla.lider}
          textoSinResponsable="Sin líder asignado"
          recursos={patrulla.recursos ?? []}
        />
      )}

      {!cuadrilla && !patrulla && (
        <p className={styles.textoVacioDiscreto}>
          Esta misión aún no tiene cuadrilla o patrulla asignada formalmente.
        </p>
      )}
    </ModalSectionCard>
  );
};
