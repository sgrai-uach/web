'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Car } from 'lucide-react';
import { Modal, ModalAlertBox, ModalKeyValueGrid, ModalSectionCard, ModalSummaryBox } from '@/components/common/modal';
import ConnectionStatusBadge from '@/components/common/ConnectionStatusBadge';
import Button from '@/components/ui/Button';
import Chip from '@/components/ui/Chip';
import Pagination from '@/components/common/Pagination';
import EmptyState from '@/components/common/EmptyState';
import CommonAccesoDenegadoState from '@/components/common/AccesoDenegadoState';
import { useOptionalToast } from '@/components/ui/Toast';
import { usePatrullas } from '@/hooks/usePatrullas';
import { toggleSortDirection } from '@/lib/utils/tableSortUtils';
import type { SortDirection } from '@/components/common/SortableTableHeader';
import PatrullaDetalleDrawer from '@/components/admin/patrullas/PatrullaDetalleDrawer';
import type { PatrullaVerificadoraDTO } from '@/types/patrullas';
import { PatrullasFiltros } from './PatrullasFiltros';
import { PatrullasTabla, type CampoOrdenPatrullas } from './PatrullasTabla';
import { PatrullasSkeleton } from './PatrullasSkeleton';
import styles from './PanelPatrullas.module.css';

export interface PanelPatrullasModalProps {
  isOpen: boolean;
  onClose: () => void;
  userId?: string;
  onSelectMision?: (misionId: string) => void;
  onSelectIncidente?: (incidenteId: string) => void;
}

export const PanelPatrullasModal: React.FC<PanelPatrullasModalProps> = ({
  isOpen,
  onClose,
  userId,
  onSelectMision,
  onSelectIncidente,
}) => {
  const {
    patrullas,
    meta,
    cargando,
    error,
    esForbidden,
    conectado,
    ultimoEvento,
    filtros,
    setFiltros,
    cambiarPagina,
    cambiarLimite,
    limpiarFiltros,
    recargar,
    hayFiltrosActivos,
    dotacionResumen,
  } = usePatrullas({ userId, enabled: isOpen });

  const [patrullaDetalleRaw, setPatrullaDetalle] =
    useState<PatrullaVerificadoraDTO | null>(null);
  const [ordenarPor, setOrdenarPor] = useState<CampoOrdenPatrullas>('nombre');
  const [orden, setOrden] = useState<SortDirection>('asc');

  const patrullaDetalle = useMemo(() => {
    if (!patrullaDetalleRaw) return null;
    const enLista = patrullas.find((p) => p.id === patrullaDetalleRaw.id);
    if (!enLista) return patrullaDetalleRaw;
    return {
      ...patrullaDetalleRaw,
      estado: enLista.estado,
      misionActiva: enLista.misionActiva,
    };
  }, [patrullas, patrullaDetalleRaw]);

  const patrullasOrdenadas = useMemo(() => {
    const copia = [...patrullas];
    copia.sort((a, b) => {
      const valA = ordenarPor === 'estado' ? a.estado : a.nombre;
      const valB = ordenarPor === 'estado' ? b.estado : b.nombre;
      const cmp = valA.localeCompare(valB, 'es', { sensitivity: 'base' });
      return orden === 'asc' ? cmp : -cmp;
    });
    return copia;
  }, [patrullas, ordenarPor, orden]);

  const handleOrdenar = (campo: CampoOrdenPatrullas) => {
    const next = toggleSortDirection(ordenarPor, orden, campo, ['nombre', 'estado']);
    setOrdenarPor(next.field);
    setOrden(next.direction);
  };

  const toast = useOptionalToast();
  const ultimoEventoRef = useRef<string | null>(null);

  useEffect(() => {
    if (isOpen && ultimoEvento && ultimoEvento !== ultimoEventoRef.current) {
      ultimoEventoRef.current = ultimoEvento;
      toast?.showInfo(ultimoEvento, 'Actualización de Patrullas', {
        icon: 'patrulla',
      });
    }
  }, [isOpen, ultimoEvento, toast]);

  return (
    <>
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        size="2xl"
        bodySurface="light"
        icon={<Car size={20} />}
        title="Patrullas Verificadoras en Terreno"
        titleId="patrullas-modal-title"
        closeButtonLabel="Cerrar modal de patrullas"
        disableEscapeClose={Boolean(patrullaDetalle)}
        headerBadges={
          <>
            <Chip variant="inverse" size="sm">
              {meta.total} {meta.total === 1 ? 'patrulla' : 'patrullas'}
            </Chip>
            <ConnectionStatusBadge connected={conectado} size="sm" />
          </>
        }
      >
        {esForbidden ? (
          <CommonAccesoDenegadoState
            modulo="las Patrullas Verificadoras del Centro de Mando"
            mensajePersonalizado="No cuenta con el permiso requerido (misiones:leer) para visualizar la dotación y estado de patrullas verificadoras."
            botonVolverTexto="Cerrar Panel"
            onReintentar={onClose}
          />
        ) : (
          <>
            {/* Barra de Resumen de Dotación */}
            <ModalSummaryBox
              title="Resumen de Dotación"
              ariaLabel="Resumen de dotación de patrullas"
            >
              <ModalKeyValueGrid
                columns="auto"
                items={[
                  { label: 'Total registradas', value: <strong>{dotacionResumen.total}</strong> },
                  {
                    label: 'Disponibles',
                    value: (
                      <strong style={{ color: 'var(--color-success, #2E7D32)' }}>
                        {dotacionResumen.disponibles}
                      </strong>
                    ),
                  },
                  {
                    label: 'En Misión / Verificación',
                    value: (
                      <strong style={{ color: 'var(--color-warning, #E65100)' }}>
                        {dotacionResumen.enMision}
                      </strong>
                    ),
                  },
                  ...(dotacionResumen.noDisponibles > 0
                    ? [
                        {
                          label: 'No disponibles',
                          value: (
                            <strong style={{ color: 'var(--color-danger, #D32F2F)' }}>
                              {dotacionResumen.noDisponibles}
                            </strong>
                          ),
                        },
                      ]
                    : []),
                ]}
              />
            </ModalSummaryBox>

            <ModalSectionCard title="Listado de Patrullas Verificadoras">
              {/* Filtros */}
              <PatrullasFiltros
              filtros={filtros}
              onFiltrosChange={setFiltros}
              onLimpiarFiltros={limpiarFiltros}
              onRefrescar={recargar}
              cargando={cargando}
            />

            {/* Error si ocurre y no es forbidden */}
            {error && !esForbidden && (
              <ModalAlertBox variant="danger" role="alert">{error}</ModalAlertBox>
            )}

            {/* Estados de Lista: Carga, Vacío o Tabla */}
            {cargando ? (
              <PatrullasSkeleton cantidad={4} />
            ) : patrullas.length === 0 ? (
              <EmptyState
                icon={<Car size={36} color="var(--color-primary-teal, #2D5E6E)" />}
                title={hayFiltrosActivos ? 'No se encontraron patrullas' : 'No hay patrullas registradas'}
                description={
                  hayFiltrosActivos
                    ? 'No existen patrullas verificadoras que coincidan con los filtros seleccionados.'
                    : 'Actualmente no se registran patrullas verificadoras activas en el sistema municipal.'
                }
                action={
                  hayFiltrosActivos ? (
                    <Button type="button" variant="secondary" size="sm" onClick={limpiarFiltros}>
                      Limpiar Filtros
                    </Button>
                  ) : undefined
                }
              />
            ) : (
              <PatrullasTabla
                patrullas={patrullasOrdenadas}
                compact
                onVerDetalle={(p) => setPatrullaDetalle(p)}
                onSelectMision={onSelectMision}
                onSelectIncidente={onSelectIncidente}
                ordenarPor={ordenarPor}
                orden={orden}
                onOrdenar={handleOrdenar}
              />
            )}

            {/* Paginación */}
            <Pagination
              pagina={meta.page}
              totalPaginas={meta.totalPages}
              total={meta.total}
              limite={meta.limit}
              onCambiarPagina={cambiarPagina}
              onCambiarLimite={cambiarLimite}
              opcionesLimite={[10, 20, 50]}
              nombreEntidad="patrullas"
            />
            </ModalSectionCard>
          </>
        )}
      </Modal>

      <PatrullaDetalleDrawer
        patrulla={patrullaDetalle}
        onClose={() => setPatrullaDetalle(null)}
        puedeEditar={false}
        puedeDesactivar={false}
        onSelectMision={onSelectMision}
        onSelectIncidente={onSelectIncidente}
      />
    </>
  );
};

export default PanelPatrullasModal;
