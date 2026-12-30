'use client';

import React, { useMemo } from 'react';
import { AlertCircle, Calendar } from 'lucide-react';
import type { FiltrosKanban } from '@/hooks/useIncidentesKanban';
import type { PrioridadIncidente } from '@/services/incidentesService';
import { obtenerTiposAfectacion } from '@/services/avisosService';
import { useCatalogos } from '@/hooks/useCatalogos';
import { formatearPrioridad } from '@/lib/utils/estadoUtils';
import {
  FilterBar,
  FilterSearchInput,
  SegmentedButtonGroup,
  FilterSelect,
  ActiveFilterChips,
  type ActiveChipItem,
} from '@/components/common/filters';
import filterStyles from '@/components/common/filters/FilterComponents.module.css';
import { useEventosAtpActivos } from '@/hooks/useEventosAtpActivos';

interface KanbanFiltrosProps {
  filtros: FiltrosKanban;
  onFiltrosChange: (nuevosFiltros: FiltrosKanban) => void;
  onLimpiarFiltros?: () => void;
  onRecargar?: () => void;
  cargando?: boolean;
  onAbrirMisiones?: () => void;
  contadoresPorEstado?: Record<string, number>;
  esRestringidoACuadrante?: boolean;
  ocultarReportados?: boolean;
  errorRangoFechas?: string | null;
}

const OPCIONES_ESTADO = [
  { valor: 'TODOS', etiqueta: 'Todas las columnas' },
  { valor: 'REPORTADO', etiqueta: 'Reportado' },
  { valor: 'DERIVADO_CUADRANTE', etiqueta: 'Derivado a Cuadrante' },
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

const OPCIONES_ORDEN_NIVEL_AMENAZA = [
  { valor: 'prioridad', etiqueta: 'Nivel de amenaza (crítica primero, predeterminado)' },
  { valor: 'operativo', etiqueta: 'Orden operativo' },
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
  esRestringidoACuadrante = false,
  ocultarReportados = false,
  errorRangoFechas = null,
}) => {
  const { nombresCuadrantes } = useCatalogos();
  // Catálogo de Eventos ATP vigentes sincronizado en vivo (H63 + H64).
  const { eventos: eventosAtp } = useEventosAtpActivos({
    onEliminado: (payload) => {
      if (filtros.eventoAtpId === payload.id) {
        onFiltrosChange({ ...filtros, eventoAtpId: undefined });
      }
    },
  });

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
    return OPCIONES_ESTADO.filter(
      (opt) => !(ocultarReportados && opt.valor === 'REPORTADO')
    ).map((opt) => ({
      ...opt,
      contador: contadoresPorEstado ? contadoresPorEstado[opt.valor] ?? 0 : undefined,
    }));
  }, [contadoresPorEstado, ocultarReportados]);

  const handleBusquedaChange = (valor: string) => {
    onFiltrosChange({
      ...filtros,
      busqueda: valor,
    });
  };

  const handleCuadranteChange = (cuadrante: string) => {
    onFiltrosChange({
      ...filtros,
      cuadrante,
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

  const handleOrdenNivelAmenazaChange = (valor: string) => {
    onFiltrosChange({
      ...filtros,
      ordenNivelAmenaza: valor === 'prioridad' ? 'prioridad' : 'operativo',
    });
  };

  const handleFechaDesdeChange = (valor: string) => {
    const limpio = valor.trim() || undefined;
    onFiltrosChange({
      ...filtros,
      fechaDesde: limpio,
      ...(limpio ? { soloHoy: false } : {}),
    });
  };

  const handleFechaHastaChange = (valor: string) => {
    const limpio = valor.trim() || undefined;
    onFiltrosChange({
      ...filtros,
      fechaHasta: limpio,
      ...(limpio ? { soloHoy: false } : {}),
    });
  };

  const handleLimpiar = () => {
    if (onLimpiarFiltros) {
      onLimpiarFiltros();
    } else {
      onFiltrosChange({
        busqueda: '',
        cuadrante: 'TODAS',
        estado: 'TODOS',
        prioridad: '',
        tipoAfectacion: '',
        fuenteOrigen: '',
        cuadranteId: undefined,
        soloHoy: false,
        fechaDesde: undefined,
        fechaHasta: undefined,
        eventoAtpId: undefined,
      });
    }
  };

  const opcionesCuadrante = [
    { valor: 'TODAS', etiqueta: 'Todos los cuadrantes' },
    ...nombresCuadrantes.map((nombre) => ({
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

  if (!esRestringidoACuadrante && filtros.cuadrante && filtros.cuadrante !== 'TODAS') {
    chipsActivos.push({
      id: 'cuadrante',
      etiqueta: 'Cuadrante',
      valorVisible: filtros.cuadrante,
      onRemove: () => handleCuadranteChange('TODAS'),
      esCuadrante: true,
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
      valorVisible: formatearPrioridad(filtros.prioridad),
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

  if (filtros.fechaDesde) {
    chipsActivos.push({
      id: 'fechaDesde',
      etiqueta: 'Desde',
      valorVisible: filtros.fechaDesde,
      onRemove: () => handleFechaDesdeChange(''),
    });
  }

  if (filtros.fechaHasta) {
    chipsActivos.push({
      id: 'fechaHasta',
      etiqueta: 'Hasta',
      valorVisible: filtros.fechaHasta,
      onRemove: () => handleFechaHastaChange(''),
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

  if (filtros.ordenNivelAmenaza === 'operativo') {
    chipsActivos.push({
      id: 'ordenNivelAmenaza',
      etiqueta: 'Orden',
      valorVisible: 'Operativo',
      onRemove: () => handleOrdenNivelAmenazaChange('prioridad'),
    });
  }

  const errorFechaId = 'filtro-incidente-error-rango-fechas';

  return (
    <FilterBar
      titulo="Filtros del Tablero"
      storageKey="sgrai:filtros:mando:colapsado"
      totalFiltrosActivos={chipsActivos.length}
      pinnedContent={
        chipsActivos.length > 0 ? (
          <ActiveFilterChips
            chips={chipsActivos}
            onClearAll={handleLimpiar}
            clearAllText="Limpiar todos los filtros"
          />
        ) : undefined
      }
    >
      {/* Botonera de Estados para enfocar u ocultar columnas con contadores */}
      <div>
        <SegmentedButtonGroup
          label="Visualización de Columnas por Estado:"
          options={opcionesEstadoConContador}
          value={filtros.estado || 'TODOS'}
          onChange={handleEstadoChange}
          ariaLabel="Filtrar u ocultar columnas del Tablero Incidentes por estado"
        />
      </div>

      {/* Cuadrícula de Controles Estilo Imagen 2 con Nombres */}
      <div className={filterStyles.filterGridKanban}>
        <FilterSearchInput
          id="filtro-incidente-busqueda"
          label="Buscar incidente:"
          value={filtros.busqueda}
          onChange={handleBusquedaChange}
          placeholder="Código, calle o descripción..."
          debounceMs={300}
        />

        {!esRestringidoACuadrante && (
          <FilterSelect
            id="filtro-incidente-cuadrante"
            label="Cuadrante Territorial:"
            value={filtros.cuadrante || 'TODAS'}
            options={opcionesCuadrante}
            onChange={handleCuadranteChange}
          />
        )}

        <FilterSelect
          id="filtro-incidente-prioridad"
          label="Nivel de Prioridad:"
          value={filtros.prioridad || ''}
          options={OPCIONES_PRIORIDAD}
          onChange={handlePrioridadChange}
        />

        <FilterSelect
          id="filtro-incidente-orden"
          label="Ordenar por:"
          value={filtros.ordenNivelAmenaza ?? 'prioridad'}
          options={OPCIONES_ORDEN_NIVEL_AMENAZA}
          onChange={handleOrdenNivelAmenazaChange}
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

        <div className={filterStyles.filterField}>
          <label
            htmlFor="filtro-incidente-fecha-desde"
            className={filterStyles.filterDateLabel}
          >
            <Calendar size={12} aria-hidden="true" />
            <span>Fecha desde:</span>
          </label>
          <input
            id="filtro-incidente-fecha-desde"
            type="date"
            value={filtros.fechaDesde || ''}
            max={filtros.fechaHasta || undefined}
            onChange={(e) => handleFechaDesdeChange(e.target.value)}
            className={`${filterStyles.filterDateInput}${errorRangoFechas ? ` ${filterStyles.filterDateInputError}` : ''}`}
            aria-label="Fecha desde"
            aria-invalid={Boolean(errorRangoFechas)}
            aria-describedby={errorRangoFechas ? errorFechaId : undefined}
          />
        </div>

        <div className={filterStyles.filterField}>
          <label
            htmlFor="filtro-incidente-fecha-hasta"
            className={filterStyles.filterDateLabel}
          >
            <Calendar size={12} aria-hidden="true" />
            <span>Fecha hasta:</span>
          </label>
          <input
            id="filtro-incidente-fecha-hasta"
            type="date"
            value={filtros.fechaHasta || ''}
            min={filtros.fechaDesde || undefined}
            onChange={(e) => handleFechaHastaChange(e.target.value)}
            className={`${filterStyles.filterDateInput}${errorRangoFechas ? ` ${filterStyles.filterDateInputError}` : ''}`}
            aria-label="Fecha hasta"
            aria-invalid={Boolean(errorRangoFechas)}
            aria-describedby={errorRangoFechas ? errorFechaId : undefined}
          />
        </div>

        <div className={`${filterStyles.filterField} ${filterStyles.filterFieldEnd}`}>
          <label
            htmlFor="filtro-incidente-solo-hoy"
            className={`${filterStyles.soloHoyLabel}${filtros.soloHoy ? ` ${filterStyles.soloHoyLabelActive}` : ''}`}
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
                  ...(e.target.checked
                    ? { fechaDesde: undefined, fechaHasta: undefined }
                    : {}),
                })
              }
              aria-label="Filtrar incidentes solo de hoy"
            />
            <span>Solo hoy</span>
          </label>
        </div>
      </div>

      {errorRangoFechas && (
        <div
          id={errorFechaId}
          className={filterStyles.filterDateError}
          role="alert"
        >
          <AlertCircle size={15} aria-hidden="true" />
          <span>{errorRangoFechas}</span>
        </div>
      )}
    </FilterBar>
  );
};

export default KanbanFiltros;
