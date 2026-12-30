'use client';

import React from 'react';
import { Compass } from 'lucide-react';
import { Modal } from '@/components/common/modal';
import Chip from '@/components/ui/Chip';
import Pagination from '@/components/common/Pagination';
import { useMisiones } from '@/hooks/useMisiones';
import { toggleSortDirection } from '@/lib/utils/tableSortUtils';
import { MisionesFiltros } from './MisionesFiltros';
import { MisionesTabla, type CampoOrdenMisiones } from './MisionesTabla';

interface MisionesModalProps {
  isOpen: boolean;
  onClose: () => void;
  userId?: string;
  onSelectMision?: (misionId: string) => void;
}

export const MisionesModal: React.FC<MisionesModalProps> = ({
  isOpen,
  onClose,
  userId,
  onSelectMision,
}) => {
  const {
    misiones,
    meta,
    cargando,
    filtros,
    setFiltros,
    cambiarPagina,
    cambiarLimite,
    limpiarFiltros,
    recargar,
    hayFiltrosActivos,
  } = useMisiones(userId, isOpen);

  const handleOrdenar = (campo: CampoOrdenMisiones) => {
    const next = toggleSortDirection(
      (filtros.ordenarPor as CampoOrdenMisiones | undefined) ?? null,
      filtros.orden ?? 'desc',
      campo,
      ['prioridad']
    );
    setFiltros({ ordenarPor: next.field, orden: next.direction });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="2xl"
      icon={<Compass size={20} />}
      title="Misiones Operativas en Terreno"
      titleId="misiones-modal-title"
      closeButtonLabel="Cerrar modal de misiones"
      headerBadges={
        <Chip variant="inverse" size="sm">
          {meta.total} {meta.total === 1 ? 'misión' : 'misiones'}
        </Chip>
      }
    >
      {/* Filtros híbridos estandarizados */}
      <MisionesFiltros
        filtros={filtros}
        onFiltrosChange={setFiltros}
        onLimpiarFiltros={limpiarFiltros}
        onRefrescar={recargar}
        cargando={cargando}
      />

      {/* Listado / Tabla */}
      <MisionesTabla
        misiones={misiones}
        cargando={cargando}
        hayFiltrosActivos={hayFiltrosActivos}
        onLimpiarFiltros={limpiarFiltros}
        onSelectMision={onSelectMision}
        ordenarPor={
          filtros.ordenarPor === 'codigo' || filtros.ordenarPor === 'prioridad'
            ? filtros.ordenarPor
            : null
        }
        orden={filtros.orden ?? 'desc'}
        onOrdenar={handleOrdenar}
      />

      {/* Paginación */}
      <Pagination
        pagina={meta.page}
        totalPaginas={meta.totalPages}
        total={meta.total}
        limite={meta.limit}
        onCambiarPagina={cambiarPagina}
        onCambiarLimite={cambiarLimite}
        nombreEntidad="misiones"
      />
    </Modal>
  );
};

export default MisionesModal;
