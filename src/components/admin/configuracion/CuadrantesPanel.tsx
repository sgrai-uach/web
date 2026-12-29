'use client';

import React, { useMemo, useState } from 'react';
import { Map as MapIcon, Pencil, Plus, Power, RotateCcw, Trash2 } from 'lucide-react';
import {
  ActiveFilterChips,
  FilterBar,
  FilterSearchInput,
  SegmentedButtonGroup,
  type ActiveChipItem,
} from '@/components/common/filters';
import EmptyState from '@/components/common/EmptyState';
import Modal, { ModalAlertBox, ModalFooterActions } from '@/components/common/modal';
import SortableTableHeader, {
  type SortDirection,
} from '@/components/common/SortableTableHeader';
import tableStyles from '@/components/common/StandardTable.module.css';
import TableRowActions from '@/components/common/TableRowActions';
import Button from '@/components/ui/Button';
import Chip from '@/components/ui/Chip';
import CuadranteFormModal from './CuadranteFormModal';
import {
  crearSwatchTexturaSvgHtml,
  TEXTURAS_CUADRANTE_CONFIG,
} from '@/lib/maps/cuadrantePatterns';
import {
  compararBooleano,
  compararNumero,
  compararTextoEsCl,
  toggleSortDirection,
} from '@/lib/utils/tableSortUtils';
import type {
  ActualizarCuadrantePayload,
  CrearCuadrantePayload,
  CuadranteConfigItem,
} from '@/types/sistema';
import styles from './ConfiguracionSistema.module.css';

interface CuadrantesPanelProps {
  cuadrantes: CuadranteConfigItem[];
  cargando: boolean;
  puedeEditar: boolean;
  onCrear: (payload: CrearCuadrantePayload) => Promise<boolean>;
  onActualizar: (id: string, payload: ActualizarCuadrantePayload) => Promise<boolean>;
  onEliminar: (id: string) => Promise<boolean>;
}

type CampoOrdenCuadrante = 'codigo' | 'nombre' | 'delimitacion' | 'activo';

const OPCIONES_ESTADO = [
  { valor: 'TODOS', etiqueta: 'Todos' },
  { valor: 'ACTIVOS', etiqueta: 'Activos' },
  { valor: 'INACTIVOS', etiqueta: 'Inactivos' },
] as const;

export default function CuadrantesPanel({
  cuadrantes,
  cargando,
  puedeEditar,
  onCrear,
  onActualizar,
  onEliminar,
}: CuadrantesPanelProps) {
  const [busqueda, setBusqueda] = useState('');
  const [filtroEstado, setFiltroEstado] = useState<'TODOS' | 'ACTIVOS' | 'INACTIVOS'>('TODOS');
  const [ordenCampo, setOrdenCampo] = useState<CampoOrdenCuadrante>('codigo');
  const [ordenDir, setOrdenDir] = useState<SortDirection>('asc');
  const [modalAbierto, setModalAbierto] = useState(false);
  const [editando, setEditando] = useState<CuadranteConfigItem | null>(null);
  const [confirmarEliminar, setConfirmarEliminar] = useState<CuadranteConfigItem | null>(null);
  const [confirmarToggle, setConfirmarToggle] = useState<CuadranteConfigItem | null>(null);
  const [eliminando, setEliminando] = useState(false);
  const [actualizandoEstado, setActualizandoEstado] = useState(false);

  const handleSort = (campo: CampoOrdenCuadrante) => {
    const next = toggleSortDirection(ordenCampo, ordenDir, campo, [
      'delimitacion',
      'activo',
    ]);
    setOrdenCampo(next.field);
    setOrdenDir(next.direction);
  };

  const cuadrantesFiltrados = useMemo(() => {
    const filtrados = cuadrantes.filter((c) => {
      if (filtroEstado === 'ACTIVOS' && !c.activo) return false;
      if (filtroEstado === 'INACTIVOS' && c.activo) return false;
      if (busqueda.trim()) {
        const q = busqueda.toLowerCase().trim();
        const matchNombre = c.nombre.toLowerCase().includes(q);
        const matchCodigo = c.codigo.toLowerCase().includes(q);
        const matchDir = c.direccion?.toLowerCase().includes(q) || false;
        if (!matchNombre && !matchCodigo && !matchDir) return false;
      }
      return true;
    });

    return [...filtrados].sort((a, b) => {
      switch (ordenCampo) {
        case 'nombre':
          return compararTextoEsCl(a.nombre, b.nombre, ordenDir);
        case 'delimitacion': {
          const cmp = compararNumero(a.coordenadas.length, b.coordenadas.length, ordenDir);
          return cmp !== 0 ? cmp : compararTextoEsCl(a.codigo, b.codigo, 'asc');
        }
        case 'activo': {
          const cmp = compararBooleano(a.activo, b.activo, ordenDir);
          return cmp !== 0 ? cmp : compararTextoEsCl(a.codigo, b.codigo, 'asc');
        }
        case 'codigo':
        default:
          return compararTextoEsCl(a.codigo, b.codigo, ordenDir);
      }
    });
  }, [cuadrantes, busqueda, filtroEstado, ordenCampo, ordenDir]);

  const limpiarFiltros = () => {
    setBusqueda('');
    setFiltroEstado('TODOS');
  };

  const chipsActivos = useMemo<ActiveChipItem[]>(() => {
    const chips: ActiveChipItem[] = [];
    if (busqueda.trim()) {
      chips.push({
        id: 'busqueda',
        etiqueta: 'Búsqueda',
        valorVisible: `"${busqueda.trim()}"`,
        onRemove: () => setBusqueda(''),
      });
    }
    if (filtroEstado !== 'TODOS') {
      chips.push({
        id: 'estado',
        etiqueta: 'Estado',
        valorVisible: filtroEstado === 'ACTIVOS' ? 'Activos' : 'Inactivos',
        onRemove: () => setFiltroEstado('TODOS'),
      });
    }
    return chips;
  }, [busqueda, filtroEstado]);

  const abrirCrear = () => {
    setEditando(null);
    setModalAbierto(true);
  };

  const abrirEditar = (item: CuadranteConfigItem) => {
    setEditando(item);
    setModalAbierto(true);
  };

  const handleConfirmarEliminar = async () => {
    if (!confirmarEliminar) return;
    setEliminando(true);
    const ok = await onEliminar(confirmarEliminar.id);
    setEliminando(false);
    if (ok) {
      setConfirmarEliminar(null);
    }
  };

  const handleConfirmarToggle = async () => {
    if (!confirmarToggle) return;
    setActualizandoEstado(true);
    const ok = await onActualizar(confirmarToggle.id, { activo: !confirmarToggle.activo });
    setActualizandoEstado(false);
    if (ok) {
      setConfirmarToggle(null);
    }
  };

  return (
    <div className={styles.panelContainer}>
      <FilterBar
        titulo="Filtros de Cuadrantes"
        totalFiltrosActivos={chipsActivos.length}
        pinnedContent={
          chipsActivos.length > 0 ? (
            <ActiveFilterChips chips={chipsActivos} onClearAll={limpiarFiltros} />
          ) : undefined
        }
        headerActions={
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            {chipsActivos.length > 0 && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                icon={<RotateCcw size={14} />}
                onClick={limpiarFiltros}
              >
                Limpiar filtros
              </Button>
            )}
            {puedeEditar && (
              <Button
                type="button"
                variant="primary"
                size="sm"
                icon={<Plus size={14} />}
                onClick={abrirCrear}
              >
                Nuevo Cuadrante
              </Button>
            )}
          </div>
        }
      >
        <div className={styles.filtersRowCompact}>
          <div className={styles.searchCol}>
            <FilterSearchInput
              id="filtro-busqueda-cuadrantes"
              label="Buscar:"
              value={busqueda}
              onChange={setBusqueda}
              placeholder="Buscar cuadrante por nombre, código o sector..."
              ariaLabel="Buscar cuadrante"
              debounceMs={150}
            />
          </div>

          <SegmentedButtonGroup
            label="Estado:"
            options={OPCIONES_ESTADO}
            value={filtroEstado}
            onChange={(val) =>
              setFiltroEstado(val as 'TODOS' | 'ACTIVOS' | 'INACTIVOS')
            }
            ariaLabel="Filtrar cuadrantes por estado"
          />
        </div>
      </FilterBar>

      {cargando && cuadrantes.length === 0 ? (
        <div className={styles.loadingBox} role="status" aria-live="polite">
          Cargando cuadrantes...
        </div>
      ) : cuadrantesFiltrados.length === 0 ? (
        <EmptyState
          icon={<MapIcon size={32} />}
          title="No se encontraron cuadrantes"
          description="No se encontraron cuadrantes con los criterios seleccionados."
          action={
            chipsActivos.length > 0 ? (
              <Button type="button" variant="outline" size="sm" onClick={limpiarFiltros}>
                Limpiar filtros
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className={tableStyles.tableWrapper}>
          <table className={tableStyles.table} aria-label="Cuadrantes territoriales">
            <thead>
              <tr>
                <th scope="col">Color / Textura</th>
                <SortableTableHeader
                  label="Código"
                  field="codigo"
                  activeField={ordenCampo}
                  direction={ordenDir}
                  onSort={handleSort}
                />
                <SortableTableHeader
                  label="Nombre"
                  field="nombre"
                  activeField={ordenCampo}
                  direction={ordenDir}
                  onSort={handleSort}
                />
                <SortableTableHeader
                  label="Delimitación"
                  field="delimitacion"
                  activeField={ordenCampo}
                  direction={ordenDir}
                  onSort={handleSort}
                />
                <SortableTableHeader
                  label="Estado"
                  field="activo"
                  activeField={ordenCampo}
                  direction={ordenDir}
                  onSort={handleSort}
                />
                {puedeEditar && (
                  <th scope="col" className={tableStyles.thRight}>
                    Acciones
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {cuadrantesFiltrados.map((item) => {
                const texturaCfg = TEXTURAS_CUADRANTE_CONFIG[item.textura];
                return (
                  <tr key={item.id}>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <div className={styles.swatchCell}>
                        <span
                          dangerouslySetInnerHTML={{
                            __html: crearSwatchTexturaSvgHtml(item.color, item.textura, 20),
                          }}
                        />
                        <span className={tableStyles.cellSecondary}>
                          {texturaCfg?.etiqueta ?? item.textura}
                        </span>
                      </div>
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <span className={tableStyles.cellCode}>{item.codigo}</span>
                    </td>
                    <td>
                      <div className={tableStyles.cellStack}>
                        <span className={tableStyles.cellPrimaryDark}>{item.nombre}</span>
                        {item.direccion && (
                          <span className={tableStyles.cellSecondary}>{item.direccion}</span>
                        )}
                      </div>
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      {item.coordenadas.length >= 4 ? (
                        <Chip variant="info" size="md">
                          {item.coordenadas.length} coordenadas
                        </Chip>
                      ) : (
                        <Chip variant="warning" size="md">
                          Sin delimitar
                        </Chip>
                      )}
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <Chip variant={item.activo ? 'success' : 'neutral'} size="md" dot>
                        {item.activo ? 'Activo' : 'Inactivo'}
                      </Chip>
                    </td>
                    {puedeEditar && (
                      <td className={tableStyles.actionsCell}>
                        <TableRowActions
                          mode="icon"
                          actions={[
                            {
                              id: 'editar',
                              label: 'Editar',
                              ariaLabel: `Editar ${item.nombre}`,
                              title: `Editar ${item.nombre}`,
                              icon: <Pencil size={15} />,
                              tone: 'primary',
                              onClick: () => abrirEditar(item),
                            },
                            {
                              id: 'toggle',
                              label: item.activo ? 'Desactivar' : 'Activar',
                              ariaLabel: item.activo
                                ? `Desactivar ${item.nombre}`
                                : `Activar ${item.nombre}`,
                              title: item.activo ? 'Desactivar' : 'Activar',
                              icon: <Power size={15} />,
                              tone: item.activo ? 'warning' : 'success',
                              onClick: () => setConfirmarToggle(item),
                            },
                            {
                              id: 'eliminar',
                              label: 'Eliminar',
                              ariaLabel: `Eliminar ${item.nombre}`,
                              title: `Eliminar ${item.nombre}`,
                              icon: <Trash2 size={15} />,
                              tone: 'danger',
                              onClick: () => setConfirmarEliminar(item),
                            },
                          ]}
                        />
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {modalAbierto && (
        <CuadranteFormModal
          key={editando?.id ?? 'nuevo-cuadrante'}
          editando={editando}
          otrosCuadrantes={cuadrantes}
          onClose={() => {
            setModalAbierto(false);
            setEditando(null);
          }}
          onCrear={onCrear}
          onActualizar={onActualizar}
        />
      )}

      <Modal
        isOpen={Boolean(confirmarToggle)}
        size="sm"
        tone={confirmarToggle?.activo ? 'warning' : 'institutional'}
        eyebrow={confirmarToggle?.codigo}
        title={confirmarToggle?.activo ? 'Confirmar desactivación' : 'Confirmar activación'}
        onClose={() => {
          if (!actualizandoEstado) setConfirmarToggle(null);
        }}
        footerActions={
          <ModalFooterActions>
            <Button
              type="button"
              variant="outline"
              onClick={() => setConfirmarToggle(null)}
              disabled={actualizandoEstado}
            >
              Cancelar
            </Button>
            <Button
              type="button"
              variant="primary"
              onClick={handleConfirmarToggle}
              disabled={actualizandoEstado}
            >
              {actualizandoEstado
                ? 'Actualizando...'
                : confirmarToggle?.activo
                  ? 'Confirmar Desactivación'
                  : 'Confirmar Activación'}
            </Button>
          </ModalFooterActions>
        }
      >
        <p style={{ margin: 0, fontSize: '0.875rem', color: '#3B3F45' }}>
          ¿Está seguro de {confirmarToggle?.activo ? 'desactivar' : 'activar'} el cuadrante{' '}
          <strong>{confirmarToggle?.nombre}</strong> (<code>{confirmarToggle?.codigo}</code>)?
        </p>
      </Modal>

      <Modal
        isOpen={Boolean(confirmarEliminar)}
        size="sm"
        tone="danger"
        eyebrow={confirmarEliminar?.codigo}
        title="Confirmar eliminación"
        onClose={() => {
          if (!eliminando) setConfirmarEliminar(null);
        }}
        footerActions={
          <ModalFooterActions>
            <Button
              type="button"
              variant="outline"
              onClick={() => setConfirmarEliminar(null)}
              disabled={eliminando}
            >
              Cancelar
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleConfirmarEliminar}
              disabled={eliminando}
            >
              {eliminando ? 'Eliminando...' : 'Eliminar Cuadrante'}
            </Button>
          </ModalFooterActions>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <p style={{ margin: 0, fontSize: '0.875rem', color: '#3B3F45' }}>
            ¿Está seguro de eliminar el cuadrante <strong>{confirmarEliminar?.nombre}</strong> (
            <code>{confirmarEliminar?.codigo}</code>)?
          </p>
          {confirmarEliminar && confirmarEliminar.totalReferencias > 0 && (
            <ModalAlertBox variant="warning">
              Este cuadrante tiene <strong>{confirmarEliminar.totalReferencias}</strong>{' '}
              registro(s) asociado(s), por lo que el sistema bloqueará su eliminación física y
              deberá desactivarlo en su lugar.
            </ModalAlertBox>
          )}
        </div>
      </Modal>
    </div>
  );
}
