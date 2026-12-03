'use client';

import React, { useEffect, useMemo, useState } from 'react';
import type { FiltrosKanban } from '@/hooks/useIncidentesKanban';
import type { PrioridadIncidente } from '@/services/incidentesService';
import { obtenerTiposAfectacion } from '@/services/avisosService';
import { useCatalogos } from '@/hooks/useCatalogos';
import {
  FilterBar,
  FilterSearchInput,
  SegmentedButtonGroup,
  FilterSelect,
  ActiveFilterChips,
  type ActiveChipItem,
} from '@/components/common/filters';
import filterStyles from '@/components/common/filters/FilterComponents.module.css';
import { listarEventosAtp } from '@/services/eventosAtpService';
import type { EventoAtpResumen } from '@/types/eventoAtp';

interface KanbanFiltrosProps {
  filtros: FiltrosKanban;
  onFiltrosChange: (nuevosFiltros: FiltrosKanban) => void;
  onLimpiarFiltros?: () => void;
  onRecargar?: () => void;
  cargando?: boolean;
  onAbrirMisiones?: () => void;
  contadoresPorEstado?: Record<string, number>;
}

const OPCIONES_ESTADO = [
  { valor: 'TODOS', etiqueta: 'Todas las columnas' },
  { valor: 'REPORTADO', etiqueta: 'Reportado' },
  { valor: 'VERIFICANDO', etiqueta: 'Verificando' },
  { valor: 'EN_ATENCION', etiqueta: 'En Atención' },
  { valor: 'RESUELTO', etiqueta: 'Resuelto' },
  { valor: 'NO_ABORDABLE', etiqueta: 'No Abordable' },
] as const;

const OPCIONES_PRIORIDAD = [
  { valor: '', etiqueta: 'Todas las Prioridades' },
  { valor: 'CRITICA', etiqueta: 'Prioridad Crítica' },
  { valor: 'ALTA', etiqueta: 'Prioridad Alta' },
  { valor: 'MEDIA', etiqueta: 'Prioridad Media' },
  { valor: 'BAJA', etiqueta: 'Prioridad Baja' },
] as const;

const OPCIONES_AFECTACION_BASE = [
  { valor: '', etiqueta: 'Todos los Tipos de Afectación' },
] as const;

const OPCIONES_ORIGEN = [
  { valor: '', etiqueta: 'Todos los Canales' },
  { valor: 'WEB', etiqueta: 'Portal Web' },
  { valor: 'CHATBOT', etiqueta: 'Chatbot Municipal' },
  { valor: 'LLAMADA_TELEFONICA', etiqueta: 'Central Telefónica' },
  { valor: 'FUNCIONARIO_TERRENO', etiqueta: 'Funcionario en Terreno' },
] as const;

export const KanbanFiltros: React.FC<KanbanFiltrosProps> = ({
  filtros,
  onFiltrosChange,
  onLimpiarFiltros,
  contadoresPorEstado,
}) => {
  const { nombresDelegaciones } = useCatalogos();
  const [eventosAtp, setEventosAtp] = useState<EventoAtpResumen[]>([]);

  useEffect(() => {
    let activo = true;

    queueMicrotask(() => {
      if (!activo) return;
      listarEventosAtp({ estado: 'ACTIVO', limit: 100 }).then((res) => {
        if (activo) setEventosAtp(res.exito ? res.eventos : []);
      });
    });

    return () => {
      activo = false;
    };
  }, []);

  const [tiposAfectacion, setTiposAfectacion] = React.useState<string[]>([]);

  React.useEffect(() => {
    let activo = true;
    obtenerTiposAfectacion().then((tipos) => {
      if (!activo || !Array.isArray(tipos)) return;
      const nombres = tipos
        .map((t) =>
          typeof t === 'string'
            ? t
            : (t as unknown as { nombre?: string })?.nombre ?? ''
        )
        .filter((nombre): nombre is string => Boolean(nombre));
      setTiposAfectacion(nombres);
    });
    return () => {
      activo = false;
    };
  }, []);

  const opcionesEventoAtp = useMemo(
    () => [
      { valor: '', etiqueta: 'Todos los Eventos ATP' },
      ...eventosAtp.map((evento) => ({
        valor: evento.id,
        etiqueta: `${evento.codigo} · ${evento.nombre}`,
      })),
    ],
    [eventosAtp]
  );

  const opcionesAfectacion = React.useMemo(
    () => [
      ...OPCIONES_AFECTACION_BASE,
      ...tiposAfectacion.map((tipo) => ({ valor: tipo, etiqueta: tipo })),
    ],
    [tiposAfectacion]
  );

  const opcionesEstadoConContador = React.useMemo(() => {
    return OPCIONES_ESTADO.map((opt) => ({
      ...opt,
      contador: contadoresPorEstado ? contadoresPorEstado[opt.valor] ?? 0 : undefined,
    }));
  }, [contadoresPorEstado]);

  const handleBusquedaChange = (valor: string) => {
    onFiltrosChange({
      ...filtros,
      busqueda: valor,
    });
  };

  const handleDelegacionChange = (delegacion: string) => {
    onFiltrosChange({
      ...filtros,
      delegacion,
    });
  };

  const handleEstadoChange = (estado: string) => {
    onFiltrosChange({
      ...filtros,
      estado,
    });
  };

  const handlePrioridadChange = (prioridad: string) => {
    onFiltrosChange({
      ...filtros,
      prioridad: prioridad as PrioridadIncidente | '',
    });
  };

  const handleTipoChange = (tipoAfectacion: string) => {
    onFiltrosChange({
      ...filtros,
      tipoAfectacion,
    });
  };

  const handleOrigenChange = (fuenteOrigen: string) => {
    onFiltrosChange({
      ...filtros,
      fuenteOrigen,
    });
  };

  const handleLimpiar = () => {
    if (onLimpiarFiltros) {
      onLimpiarFiltros();
    } else {
      onFiltrosChange({
        busqueda: '',
        delegacion: 'TODAS',
        estado: 'TODOS',
        prioridad: '',
        tipoAfectacion: '',
        fuenteOrigen: '',
        delegacionId: undefined,
        soloHoy: false,
        eventoAtpId: undefined,
      });
    }
  };

  const opcionesDelegacion = [
    { valor: 'TODAS', etiqueta: 'Todas las delegaciones' },
    ...nombresDelegaciones.map((nombre) => ({
      valor: nombre,
      etiqueta: nombre,
    })),
  ];

  // Construir chips activos con nombres legibles
  const chipsActivos: ActiveChipItem[] = [];

  if (filtros.busqueda.trim()) {
    chipsActivos.push({
      id: 'busqueda',
      etiqueta: 'Búsqueda',
      valorVisible: `"${filtros.busqueda.trim()}"`,
      onRemove: () => handleBusquedaChange(''),
    });
  }

  if (filtros.delegacion && filtros.delegacion !== 'TODAS') {
    chipsActivos.push({
      id: 'delegacion',
      etiqueta: 'Delegación',
      valorVisible: filtros.delegacion,
      onRemove: () => handleDelegacionChange('TODAS'),
      esDelegacion: true,
    });
  }

  if (filtros.estado && filtros.estado !== 'TODOS') {
    const labelEstado = OPCIONES_ESTADO.find((e) => e.valor === filtros.estado)?.etiqueta || filtros.estado;
    chipsActivos.push({
      id: 'estado',
      etiqueta: 'Columna',
      valorVisible: labelEstado,
      onRemove: () => handleEstadoChange('TODOS'),
    });
  }

  if (filtros.prioridad) {
    chipsActivos.push({
      id: 'prioridad',
      etiqueta: 'Prioridad',
      valorVisible: filtros.prioridad,
      onRemove: () => handlePrioridadChange(''),
    });
  }

  if (filtros.tipoAfectacion) {
    chipsActivos.push({
      id: 'tipoAfectacion',
      etiqueta: 'Afectación',
      valorVisible: filtros.tipoAfectacion,
      onRemove: () => handleTipoChange(''),
    });
  }

  if (filtros.fuenteOrigen) {
    const labelOrigen = OPCIONES_ORIGEN.find((o) => o.valor === filtros.fuenteOrigen)?.etiqueta || filtros.fuenteOrigen;
    chipsActivos.push({
      id: 'fuenteOrigen',
      etiqueta: 'Origen',
      valorVisible: labelOrigen,
      onRemove: () => handleOrigenChange(''),
    });
  }

  if (filtros.eventoAtpId) {
    const match = eventosAtp.find((e) => e.id === filtros.eventoAtpId);
    chipsActivos.push({
      id: 'eventoAtp',
      etiqueta: 'Evento ATP',
      valorVisible: match ? match.codigo : filtros.eventoAtpId,
      onRemove: () =>
        onFiltrosChange({ ...filtros, eventoAtpId: undefined }),
    });
  }

  if (filtros.soloHoy) {
    chipsActivos.push({
      id: 'soloHoy',
      etiqueta: 'Jornada',
      valorVisible: 'Solo hoy',
      onRemove: () => onFiltrosChange({ ...filtros, soloHoy: false }),
    });
  }

  return (
    <FilterBar
      titulo="Filtros del Tablero"
      storageKey="sgrai:filtros:mando:colapsado"
      totalFiltrosActivos={chipsActivos.length}
    >
      {/* Botonera de Estados para enfocar u ocultar columnas con contadores */}
      <div>
        <SegmentedButtonGroup
          label="Visualización de Columnas por Estado:"
          options={opcionesEstadoConContador}
          value={filtros.estado || 'TODOS'}
          onChange={handleEstadoChange}
          ariaLabel="Filtrar u ocultar columnas del Kanban por estado"
        />
      </div>

      {/* Cuadrícula de Controles Estilo Imagen 2 con Nombres */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
          gap: '12px',
          alignItems: 'flex-end',
        }}
      >
        <FilterSearchInput
          id="filtro-incidente-busqueda"
          label="Buscar incidente:"
          value={filtros.busqueda}
          onChange={handleBusquedaChange}
          placeholder="Código, calle o descripción..."
          debounceMs={300}
        />

        <FilterSelect
          id="filtro-incidente-delegacion"
          label="Delegación Territorial:"
          value={filtros.delegacion || 'TODAS'}
          options={opcionesDelegacion}
          onChange={handleDelegacionChange}
        />

        <FilterSelect
          id="filtro-incidente-prioridad"
          label="Nivel de Prioridad:"
          value={filtros.prioridad || ''}
          options={OPCIONES_PRIORIDAD}
          onChange={handlePrioridadChange}
        />

        <FilterSelect
          id="filtro-incidente-tipo"
          label="Tipo de Afectación:"
          value={filtros.tipoAfectacion || ''}
          options={opcionesAfectacion}
          onChange={handleTipoChange}
        />

        <FilterSelect
          id="filtro-incidente-origen"
          label="Canal de Origen:"
          value={filtros.fuenteOrigen || ''}
          options={OPCIONES_ORIGEN}
          onChange={handleOrigenChange}
        />

        <FilterSelect
          id="filtro-incidente-evento-atp"
          label="Evento ATP:"
          value={filtros.eventoAtpId || ''}
          options={opcionesEventoAtp}
          onChange={(val) =>
            onFiltrosChange({ ...filtros, eventoAtpId: val || undefined })
          }
        />

        <div className={filterStyles.filterField} style={{ justifyContent: 'flex-end' }}>
          <label
            htmlFor="filtro-incidente-solo-hoy"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
              padding: '0 12px',
              backgroundColor: filtros.soloHoy ? 'var(--color-bg-light, #ECEFF3)' : 'var(--color-white, #FFFFFF)',
              color: 'var(--color-text-dark, #2B2B2B)',
              border: '1px solid var(--border-color-neutral-dark, #CCD2D9)',
              height: '38px',
              boxSizing: 'border-box',
              userSelect: 'none',
              width: '100%',
            }}
            title="Ver únicamente incidentes registrados en la jornada de hoy"
          >
            <input
              id="filtro-incidente-solo-hoy"
              type="checkbox"
              checked={Boolean(filtros.soloHoy)}
              onChange={(e) =>
                onFiltrosChange({
                  ...filtros,
                  soloHoy: e.target.checked,
                })
              }
              aria-label="Filtrar incidentes solo de hoy"
            />
            <span>Solo hoy</span>
          </label>
        </div>
      </div>

      {/* Barra de Chips Activos con nombres y botón de reseteo */}
      <ActiveFilterChips
        chips={chipsActivos}
        onClearAll={handleLimpiar}
        clearAllText="Limpiar todos los filtros"
      />
    </FilterBar>
  );
};

export default KanbanFiltros;
