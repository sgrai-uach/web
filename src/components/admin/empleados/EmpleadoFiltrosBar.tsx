'use client';

import React from 'react';
import { ArrowDownAZ, ArrowUpZA } from 'lucide-react';
import Button from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import type { CatalogoItem } from '@/types/empleados';
import type { EstadoFiltro } from '@/hooks/useEmpleados';
import { selectStyle, labelStyle } from './empleadoStyles';
import { SegmentedButtonGroup } from '@/components/common/filters/SegmentedButtonGroup';
import { FilterBar } from '@/components/common/filters/FilterBar';
import { ActiveFilterChips, type ActiveChipItem } from '@/components/common/filters/ActiveFilterChips';
import EmpleadoSearchInput from './EmpleadoSearchInput';

export interface EmpleadoFiltrosBarProps {
  termino?: string;
  setTermino?: (val: string) => void;
  cargando?: boolean;
  onFocusInput?: () => void;
  cuadranteFiltro: string;
  setCuadranteFiltro: (val: string) => void;
  rolFiltro: string;
  setRolFiltro: (val: string) => void;
  estadoFiltro?: EstadoFiltro;
  setEstadoFiltro?: (val: EstadoFiltro) => void;
  estadoOperativoFiltro?: string;
  setEstadoOperativoFiltro?: (val: string) => void;
  especialidadFiltro?: string;
  setEspecialidadFiltro?: (val: string) => void;
  cargoFiltro?: string;
  setCargoFiltro?: (val: string) => void;
  incluirInactivos?: boolean;
  setIncluirInactivos?: (val: boolean) => void;
  ordenarPor: string;
  setOrdenarPor: (val: string) => void;
  orden: 'asc' | 'desc';
  setOrden: (val: 'asc' | 'desc') => void;
  cuadrantes: CatalogoItem[];
  roles: CatalogoItem[];
  especialidades?: string[];
  onLimpiarFiltros?: () => void;
}

const OPCIONES_ESTADO_OPERATIVO = [
  { valor: '', etiqueta: 'Todos los estados' },
  { valor: 'disponible', etiqueta: 'Disponible' },
  { valor: 'en_mision', etiqueta: 'En Misión' },
  { valor: 'en_patrulla', etiqueta: 'En Patrulla' },
  { valor: 'descanso', etiqueta: 'Descanso' },
  { valor: 'licencia', etiqueta: 'Licencia' },
  { valor: 'inactivo', etiqueta: 'Inactivo' },
] as const;

export default function EmpleadoFiltrosBar({
  termino = '',
  setTermino,
  cargando = false,
  onFocusInput,
  cuadranteFiltro,
  setCuadranteFiltro,
  rolFiltro,
  setRolFiltro,
  estadoFiltro = 'todos',
  setEstadoFiltro,
  estadoOperativoFiltro = '',
  setEstadoOperativoFiltro,
  especialidadFiltro = '',
  setEspecialidadFiltro,
  cargoFiltro = '',
  setCargoFiltro,
  incluirInactivos = false,
  setIncluirInactivos,
  ordenarPor,
  setOrdenarPor,
  orden,
  setOrden,
  cuadrantes,
  roles,
  especialidades = [],
  onLimpiarFiltros,
}: EmpleadoFiltrosBarProps) {
  // Opciones de segmentación rápida para el Encargado (Patrullas y Asistentes Sociales)
  const rolPatrulla = roles.find((r) => /patrulla/i.test(r.nombre) || /patrulla/i.test(r.codigo))?.id;
  const rolAsistente = roles.find((r) => /social/i.test(r.nombre) || /asistente/i.test(r.codigo))?.id;
  const rolCuadrilla = roles.find((r) => /cuadrilla/i.test(r.nombre) || /delegado/i.test(r.codigo))?.id;

  const quickRoleOptions = [
    { valor: '', etiqueta: 'Todos los Funcionarios' },
    ...(rolPatrulla ? [{ valor: rolPatrulla, etiqueta: 'Patrullas Verificadoras' }] : []),
    ...(rolAsistente ? [{ valor: rolAsistente, etiqueta: 'Asistentes Sociales' }] : []),
    ...(rolCuadrilla ? [{ valor: rolCuadrilla, etiqueta: 'Cuadrillas Operativas' }] : []),
  ];

  const chipsActivos: ActiveChipItem[] = [];

  if (termino && termino.trim() !== '' && setTermino) {
    chipsActivos.push({
      id: 'busqueda',
      etiqueta: 'Búsqueda',
      valorVisible: `"${termino.trim()}"`,
      onRemove: () => setTermino(''),
    });
  }

  if (cuadranteFiltro && cuadranteFiltro.trim() !== '') {
    const cuadranteEncontrado = cuadrantes.find((c) => c.id === cuadranteFiltro);
    chipsActivos.push({
      id: 'cuadrante',
      etiqueta: 'Cuadrante',
      valorVisible: cuadranteEncontrado ? cuadranteEncontrado.nombre : cuadranteFiltro,
      onRemove: () => setCuadranteFiltro(''),
      esCuadrante: true,
    });
  }

  if (rolFiltro && rolFiltro.trim() !== '') {
    const rolEncontrado = roles.find((r) => r.id === rolFiltro);
    chipsActivos.push({
      id: 'rol',
      etiqueta: 'Rol',
      valorVisible: rolEncontrado ? rolEncontrado.nombre : rolFiltro,
      onRemove: () => setRolFiltro(''),
    });
  }

  if (estadoFiltro && estadoFiltro !== 'todos' && setEstadoFiltro) {
    chipsActivos.push({
      id: 'estado',
      etiqueta: 'Estado',
      valorVisible: estadoFiltro === 'activo' ? 'Solo Activos' : 'Inactivos (Baja)',
      onRemove: () => setEstadoFiltro('todos'),
    });
  }

  if (estadoOperativoFiltro && estadoOperativoFiltro.trim() !== '' && setEstadoOperativoFiltro) {
    const estadoOp = OPCIONES_ESTADO_OPERATIVO.find((o) => o.valor === estadoOperativoFiltro);
    chipsActivos.push({
      id: 'estadoOperativo',
      etiqueta: 'Estado Operativo',
      valorVisible: estadoOp ? estadoOp.etiqueta : estadoOperativoFiltro,
      onRemove: () => setEstadoOperativoFiltro(''),
    });
  }

  if (especialidadFiltro && especialidadFiltro.trim() !== '' && setEspecialidadFiltro) {
    chipsActivos.push({
      id: 'especialidad',
      etiqueta: 'Especialidad',
      valorVisible: especialidadFiltro,
      onRemove: () => setEspecialidadFiltro(''),
    });
  }

  if (cargoFiltro && cargoFiltro.trim() !== '' && setCargoFiltro) {
    chipsActivos.push({
      id: 'cargo',
      etiqueta: 'Cargo',
      valorVisible: cargoFiltro,
      onRemove: () => setCargoFiltro(''),
    });
  }

  if (incluirInactivos && setIncluirInactivos) {
    chipsActivos.push({
      id: 'incluirInactivos',
      etiqueta: 'Inactivos',
      valorVisible: 'Incluidos',
      onRemove: () => setIncluirInactivos(false),
    });
  }

  return (
    <FilterBar
      titulo="Filtros de Personal y Cuadrillas"
      storageKey="sgrai:filtros:personal:colapsado"
      totalFiltrosActivos={chipsActivos.length}
      pinnedContent={
        chipsActivos.length > 0 ? (
          <ActiveFilterChips
            chips={chipsActivos}
            onClearAll={onLimpiarFiltros || (() => {})}
            clearAllText="Limpiar filtros de personal"
          />
        ) : undefined
      }
    >
      {/* Búsqueda integrada dentro del componente de filtros */}
      {setTermino && (
        <EmpleadoSearchInput
          termino={termino}
          setTermino={setTermino}
          cargando={cargando}
          onFocusInput={onFocusInput || (() => {})}
        />
      )}

      {/* Botonera segmentada para selección rápida de perfiles operativos de terreno */}
      {quickRoleOptions.length > 1 && (
        <SegmentedButtonGroup
          label="Perfiles Operativos Prioritarios:"
          options={quickRoleOptions}
          value={rolFiltro}
          onChange={(val) => setRolFiltro(val)}
          ariaLabel="Selección rápida de patrullas o asistentes sociales"
        />
      )}

      {/* Cuadrícula de filtros de atributos */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
          gap: '0.75rem',
        }}
      >
        {setEstadoFiltro && (
          <div>
            <label htmlFor="filtro-estado" style={labelStyle}>
              Estado
            </label>
            <select
              id="filtro-estado"
              value={estadoFiltro}
              onChange={(e) => setEstadoFiltro(e.target.value as EstadoFiltro)}
              style={selectStyle}
            >
              <option value="todos">Todos los estados</option>
              <option value="activo">Solo Activos</option>
              <option value="inactivo">Inactivos (Baja)</option>
            </select>
          </div>
        )}

        <div>
          <label htmlFor="filtro-cuadrante" style={labelStyle}>
            Filtrar por Cuadrante
          </label>
          <Select
            id="filtro-cuadrante"
            searchable
            clearable
            searchPlaceholder="Buscar cuadrante..."
            value={cuadranteFiltro}
            onChange={(e) => setCuadranteFiltro(e.target.value)}
            options={[
              { value: '', label: 'Todos los cuadrantes' },
              ...cuadrantes.map((d) => ({ value: d.id, label: d.nombre })),
            ]}
          />
        </div>

        <div>
          <label htmlFor="filtro-rol" style={labelStyle}>
            Filtrar por Rol
          </label>
          <Select
            id="filtro-rol"
            searchable
            clearable
            searchPlaceholder="Buscar rol..."
            value={rolFiltro}
            onChange={(e) => setRolFiltro(e.target.value)}
            options={[
              { value: '', label: 'Todos los roles' },
              ...roles.map((r) => ({ value: r.id, label: r.nombre })),
            ]}
          />
        </div>

        {setEstadoOperativoFiltro && (
          <div>
            <label htmlFor="filtro-estado-operativo" style={labelStyle}>
              Estado Operativo
            </label>
            <select
              id="filtro-estado-operativo"
              value={estadoOperativoFiltro}
              onChange={(e) => setEstadoOperativoFiltro(e.target.value)}
              style={selectStyle}
            >
              {OPCIONES_ESTADO_OPERATIVO.map((opc) => (
                <option key={opc.valor} value={opc.valor}>
                  {opc.etiqueta}
                </option>
              ))}
            </select>
          </div>
        )}

        {setEspecialidadFiltro && especialidades.length > 0 && (
          <div>
            <label htmlFor="filtro-especialidad" style={labelStyle}>
              Especialidad
            </label>
            <Select
              id="filtro-especialidad"
              searchable
              clearable
              searchPlaceholder="Buscar especialidad..."
              value={especialidadFiltro}
              onChange={(e) => setEspecialidadFiltro(e.target.value)}
              options={[
                { value: '', label: 'Todas las especialidades' },
                ...especialidades.map((esp) => ({ value: esp, label: esp })),
              ]}
            />
          </div>
        )}

        {setCargoFiltro && (
          <div>
            <label htmlFor="filtro-cargo" style={labelStyle}>
              Cargo
            </label>
            <input
              id="filtro-cargo"
              type="text"
              value={cargoFiltro}
              onChange={(e) => setCargoFiltro(e.target.value)}
              placeholder="Filtrar por cargo..."
              style={selectStyle}
            />
          </div>
        )}

        {setIncluirInactivos && (
          <div>
            <span style={labelStyle}>Funcionarios dados de baja</span>
            <label
              htmlFor="filtro-incluir-inactivos"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                fontSize: '0.8125rem',
                color: 'var(--color-text-dark, #2B2B2B)',
                cursor: 'pointer',
              }}
            >
              <input
                id="filtro-incluir-inactivos"
                type="checkbox"
                checked={incluirInactivos}
                onChange={(e) => setIncluirInactivos(e.target.checked)}
              />
              <span>Incluir funcionarios inactivos</span>
            </label>
          </div>
        )}

        <div>
          <label htmlFor="ordenar-por" style={labelStyle}>
            Ordenar lista por
          </label>
          <div style={{ display: 'flex', gap: '0.35rem' }}>
            <select
              id="ordenar-por"
              value={ordenarPor}
              onChange={(e) => setOrdenarPor(e.target.value)}
              style={{ ...selectStyle, flex: 1 }}
            >
              <option value="apellidos">Apellidos</option>
              <option value="nombres">Nombres</option>
              <option value="rut">RUT</option>
            </select>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setOrden(orden === 'asc' ? 'desc' : 'asc')}
              title={`Orden: ${orden === 'asc' ? 'Ascendente (A-Z)' : 'Descendente (Z-A)'}`}
            >
              {orden === 'asc' ? <ArrowDownAZ size={16} /> : <ArrowUpZA size={16} />}
              <span>{orden === 'asc' ? 'A-Z' : 'Z-A'}</span>
            </Button>
          </div>
        </div>
      </div>
    </FilterBar>
  );
}
