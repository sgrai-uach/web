'use client';

import React, { useMemo, useState } from 'react';
import { Pencil, Plus, Power, RotateCcw, Tags, Trash2, X } from 'lucide-react';
import {
  ActiveFilterChips,
  FilterBar,
  FilterSearchInput,
  SegmentedButtonGroup,
  type ActiveChipItem,
} from '@/components/common/filters';
import EmptyState from '@/components/common/EmptyState';
import Modal from '@/components/common/Modal';
import SortableTableHeader, {
  type SortDirection,
} from '@/components/common/SortableTableHeader';
import tableStyles from '@/components/common/StandardTable.module.css';
import TableRowActions from '@/components/common/TableRowActions';
import Button from '@/components/ui/Button';
import Chip from '@/components/ui/Chip';
import Heading from '@/components/ui/Heading';
import {
  compararBooleano,
  compararTextoEsCl,
  toggleSortDirection,
} from '@/lib/utils/tableSortUtils';
import type {
  ActualizarTipoAfectacionPayload,
  CrearTipoAfectacionPayload,
  TipoAfectacionConfigItem,
} from '@/types/sistema';
import styles from './ConfiguracionSistema.module.css';

interface TiposAfectacionPanelProps {
  tipos: TipoAfectacionConfigItem[];
  cargando: boolean;
  puedeEditar: boolean;
  onCrear: (payload: CrearTipoAfectacionPayload) => Promise<boolean>;
  onActualizar: (id: string, payload: ActualizarTipoAfectacionPayload) => Promise<boolean>;
  onEliminar: (id: string) => Promise<boolean>;
}

type CampoOrdenTipo = 'nombre' | 'activo';

const OPCIONES_ESTADO = [
  { valor: 'TODOS', etiqueta: 'Todos' },
  { valor: 'ACTIVOS', etiqueta: 'Activos' },
  { valor: 'INACTIVOS', etiqueta: 'Inactivos' },
] as const;

export default function TiposAfectacionPanel({
  tipos,
  cargando,
  puedeEditar,
  onCrear,
  onActualizar,
  onEliminar,
}: TiposAfectacionPanelProps) {
  const [busqueda, setBusqueda] = useState('');
  const [filtroEstado, setFiltroEstado] = useState<'TODOS' | 'ACTIVOS' | 'INACTIVOS'>('TODOS');
  const [ordenCampo, setOrdenCampo] = useState<CampoOrdenTipo>('nombre');
  const [ordenDir, setOrdenDir] = useState<SortDirection>('asc');
  const [modalAbierto, setModalAbierto] = useState(false);
  const [editando, setEditando] = useState<TipoAfectacionConfigItem | null>(null);
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [confirmarEliminar, setConfirmarEliminar] = useState<TipoAfectacionConfigItem | null>(null);
  const [confirmarToggle, setConfirmarToggle] = useState<TipoAfectacionConfigItem | null>(null);
  const [procesandoAccion, setProcesandoAccion] = useState(false);

  const handleConfirmarEliminar = async () => {
    if (!confirmarEliminar) return;
    setProcesandoAccion(true);
    const ok = await onEliminar(confirmarEliminar.id);
    setProcesandoAccion(false);
    if (ok) {
      setConfirmarEliminar(null);
    }
  };

  const handleConfirmarToggle = async () => {
    if (!confirmarToggle) return;
    setProcesandoAccion(true);
    const ok = await onActualizar(confirmarToggle.id, { activo: !confirmarToggle.activo });
    setProcesandoAccion(false);
    if (ok) {
      setConfirmarToggle(null);
    }
  };

  const handleSort = (campo: CampoOrdenTipo) => {
    const next = toggleSortDirection(ordenCampo, ordenDir, campo, ['activo']);
    setOrdenCampo(next.field);
    setOrdenDir(next.direction);
  };

  const tiposFiltrados = useMemo(() => {
    const filtrados = tipos.filter((t) => {
      if (filtroEstado === 'ACTIVOS' && !t.activo) return false;
      if (filtroEstado === 'INACTIVOS' && t.activo) return false;
      if (busqueda.trim()) {
        const q = busqueda.toLowerCase().trim();
        const matchNombre = t.nombre.toLowerCase().includes(q);
        const matchDesc = t.descripcion?.toLowerCase().includes(q) || false;
        if (!matchNombre && !matchDesc) return false;
      }
      return true;
    });

    return [...filtrados].sort((a, b) => {
      if (ordenCampo === 'activo') {
        const cmpEstado = compararBooleano(a.activo, b.activo, ordenDir);
        return cmpEstado !== 0 ? cmpEstado : compararTextoEsCl(a.nombre, b.nombre, 'asc');
      }
      return compararTextoEsCl(a.nombre, b.nombre, ordenDir);
    });
  }, [tipos, busqueda, filtroEstado, ordenCampo, ordenDir]);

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
    setNombre('');
    setDescripcion('');
    setModalAbierto(true);
  };

  const abrirEditar = (item: TipoAfectacionConfigItem) => {
    setEditando(item);
    setNombre(item.nombre);
    setDescripcion(item.descripcion ?? '');
    setModalAbierto(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (nombre.trim().length < 2) return;
    setGuardando(true);
    let ok = false;
    if (editando) {
      ok = await onActualizar(editando.id, {
        nombre: nombre.trim(),
        descripcion: descripcion.trim() || null,
      });
    } else {
      ok = await onCrear({
        nombre: nombre.trim(),
        descripcion: descripcion.trim() || null,
        activo: true,
      });
    }
    setGuardando(false);
    if (ok) {
      setModalAbierto(false);
      setEditando(null);
    }
  };

  return (
    <div className={styles.panelContainer}>
      <FilterBar
        titulo="Filtros de Tipos de Afectación"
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
                Nuevo Tipo de Afectación
              </Button>
            )}
          </div>
        }
      >
        <div className={styles.filtersRowCompact}>
          <div className={styles.searchCol}>
            <FilterSearchInput
              id="filtro-busqueda-tipos"
              label="Buscar:"
              value={busqueda}
              onChange={setBusqueda}
              placeholder="Buscar tipo de afectación..."
              ariaLabel="Buscar tipo de afectación"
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
            ariaLabel="Filtrar tipos de afectación por estado"
          />
        </div>
      </FilterBar>

      {cargando && tipos.length === 0 ? (
        <div className={styles.loadingBox} role="status" aria-live="polite">
          Cargando tipos de afectación...
        </div>
      ) : tiposFiltrados.length === 0 ? (
        <EmptyState
          icon={<Tags size={32} />}
          title="No se encontraron tipos de afectación"
          description="No se encontraron tipos de afectación con los criterios seleccionados."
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
          <table className={tableStyles.table} aria-label="Catálogo de tipos de afectación">
            <thead>
              <tr>
                <SortableTableHeader
                  label="Nombre"
                  field="nombre"
                  activeField={ordenCampo}
                  direction={ordenDir}
                  onSort={handleSort}
                />
                <th scope="col">Descripción</th>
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
              {tiposFiltrados.map((item) => (
                <tr key={item.id}>
                  <td>
                    <span className={tableStyles.cellPrimaryDark}>{item.nombre}</span>
                  </td>
                  <td>
                    {item.descripcion ? (
                      <span className={tableStyles.cellSecondary}>{item.descripcion}</span>
                    ) : (
                      <span className={tableStyles.cellEmpty}>—</span>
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
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modalAbierto && (
        <div
          className={styles.modalOverlay}
          onClick={(e) => {
            if (e.target === e.currentTarget && !guardando) setModalAbierto(false);
          }}
          role="dialog"
          aria-modal="true"
        >
          <div className={styles.modalBox}>
            <div className={styles.modalHeader}>
              <Heading as="h3" variant="h4" color="white" noMargin>
                {editando ? 'Editar Tipo de Afectación' : 'Nuevo Tipo de Afectación'}
              </Heading>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setModalAbierto(false)}
                disabled={guardando}
                aria-label="Cerrar"
                style={{ color: '#FFFFFF' }}
              >
                <X size={18} aria-hidden="true" />
              </Button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className={styles.modalBody}>
                <div>
                  <label htmlFor="tipo-afectacion-nombre" className={styles.fieldLabel}>
                    Nombre *
                  </label>
                  <input
                    id="tipo-afectacion-nombre"
                    type="text"
                    required
                    minLength={2}
                    maxLength={100}
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    placeholder="Ej: Marejada"
                    className={styles.textInput}
                  />
                </div>
                <div>
                  <label htmlFor="tipo-afectacion-desc" className={styles.fieldLabel}>
                    Descripción
                  </label>
                  <textarea
                    id="tipo-afectacion-desc"
                    rows={3}
                    maxLength={500}
                    value={descripcion}
                    onChange={(e) => setDescripcion(e.target.value)}
                    placeholder="Descripción del tipo de afectación..."
                    className={styles.textareaInput}
                  />
                </div>
              </div>

              <div className={styles.modalFooter}>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setModalAbierto(false)}
                  disabled={guardando}
                >
                  Cancelar
                </Button>
                <Button type="submit" variant="primary" disabled={guardando}>
                  {guardando ? 'Guardando...' : editando ? 'Guardar Cambios' : 'Crear Tipo'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      <Modal
        isOpen={Boolean(confirmarToggle)}
        title={confirmarToggle?.activo ? 'Confirmar desactivación' : 'Confirmar activación'}
        onClose={() => {
          if (!procesandoAccion) setConfirmarToggle(null);
        }}
        actions={
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', width: '100%' }}>
            <Button
              type="button"
              variant="outline"
              onClick={() => setConfirmarToggle(null)}
              disabled={procesandoAccion}
            >
              Cancelar
            </Button>
            <Button
              type="button"
              variant="primary"
              onClick={handleConfirmarToggle}
              disabled={procesandoAccion}
            >
              {procesandoAccion
                ? 'Actualizando...'
                : confirmarToggle?.activo
                  ? 'Confirmar Desactivación'
                  : 'Confirmar Activación'}
            </Button>
          </div>
        }
      >
        <p style={{ margin: 0, fontSize: '0.875rem', color: '#3B3F45' }}>
          ¿Está seguro de {confirmarToggle?.activo ? 'desactivar' : 'activar'} el tipo de afectación{' '}
          <strong>{confirmarToggle?.nombre}</strong>?
        </p>
      </Modal>

      <Modal
        isOpen={Boolean(confirmarEliminar)}
        title="Confirmar eliminación"
        onClose={() => {
          if (!procesandoAccion) setConfirmarEliminar(null);
        }}
        actions={
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', width: '100%' }}>
            <Button
              type="button"
              variant="outline"
              onClick={() => setConfirmarEliminar(null)}
              disabled={procesandoAccion}
            >
              Cancelar
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleConfirmarEliminar}
              disabled={procesandoAccion}
            >
              {procesandoAccion ? 'Eliminando...' : 'Eliminar Tipo'}
            </Button>
          </div>
        }
      >
        <p style={{ margin: 0, fontSize: '0.875rem', color: '#3B3F45' }}>
          ¿Está seguro de eliminar el tipo de afectación{' '}
          <strong>{confirmarEliminar?.nombre}</strong>? Esta acción no se puede deshacer.
        </p>
      </Modal>
    </div>
  );
}
