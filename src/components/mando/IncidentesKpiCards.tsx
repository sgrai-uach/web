'use client';

import React from 'react';
import { Select } from '@/components/ui/Select';
import {
  AlertCircle,
  Navigation,
  Clock,
  Activity,
  XCircle,
  CheckCircle2,
  Calendar,
  RotateCw,
  MapPin,
} from 'lucide-react';
import type { IncidentesKpisData, CuadranteOpcion } from '@/types/incidentesKpis';
import type { EstadoIncidente } from '@/services/incidentesService';
import Button from '@/components/ui/Button';
import Chip from '@/components/ui/Chip';
import styles from '@/styles/mando.module.css';

interface IncidentesKpiCardsProps {
  kpis: IncidentesKpisData | null;
  cargando: boolean;
  cuadranteId: string;
  onCuadranteChange: (cuadranteId: string) => void;
  cuadrantes: CuadranteOpcion[];
  onRefrescar: () => void;
  estadoSeleccionado: EstadoIncidente | null;
  onSelectEstado: (estado: EstadoIncidente) => void;
  conectado?: boolean;
  esRestringidoACuadrante?: boolean;
  cuadranteFijoNombre?: string | null;
  ocultarReportados?: boolean;
}

interface TarjetaConfig {
  estado: EstadoIncidente;
  campoContador: keyof NonNullable<IncidentesKpisData>['contadores'];
  titulo: string;
  descripcion: string;
  icon: React.ComponentType<{ size?: number; className?: string; color?: string }>;
  cardClass: string;
  colorHex: string;
}

const TARJETAS_CONFIG: TarjetaConfig[] = [
  {
    estado: 'REPORTADO',
    campoContador: 'reportado',
    titulo: 'Reportados',
    descripcion: 'Avisos reportados para verificación',
    icon: AlertCircle,
    cardClass: styles.kpiCardReportado,
    colorHex: '#B7950B',
  },
  {
    estado: 'DERIVADO_CUADRANTE',
    campoContador: 'derivadoCuadrante',
    titulo: 'Derivados a Cuadrante',
    descripcion: 'Derivados al cuadrante territorial',
    icon: Navigation,
    cardClass: styles.kpiCardDerivadoCuadrante,
    colorHex: '#2D5E6E',
  },
  {
    estado: 'VERIFICANDO',
    campoContador: 'verificando',
    titulo: 'En Verificación',
    descripcion: 'Patrullas evaluando en terreno',
    icon: Clock,
    cardClass: styles.kpiCardVerificando,
    colorHex: '#2980B9',
  },
  {
    estado: 'EN_ATENCION',
    campoContador: 'enAtencion',
    titulo: 'En Atención',
    descripcion: 'Cuadrillas activas en mitigación',
    icon: Activity,
    cardClass: styles.kpiCardEnAtencion,
    colorHex: '#E67E22',
  },
  {
    estado: 'RESUELTO',
    campoContador: 'resueltos',
    titulo: 'Resueltos',
    descripcion: 'Incidentes finalizados hoy',
    icon: CheckCircle2,
    cardClass: styles.kpiCardResuelto,
    colorHex: '#27AE60',
  },
  {
    estado: 'NO_ABORDABLE',
    campoContador: 'noAbordables',
    titulo: 'No Abordables',
    descripcion: 'Descartados o fuera de competencia',
    icon: XCircle,
    cardClass: styles.kpiCardNoAbordable,
    colorHex: '#5D6D7E',
  },
];

function formatearFechaChile(fechaStr?: string): string {
  if (!fechaStr) return 'Hoy';
  try {
    const [year, month, day] = fechaStr.split('-').map(Number);
    if (!year || !month || !day) return fechaStr;
    const fecha = new Date(year, month - 1, day);
    return new Intl.DateTimeFormat('es-CL', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(fecha);
  } catch {
    return fechaStr;
  }
}

export const IncidentesKpiCards: React.FC<IncidentesKpiCardsProps> = ({
  kpis,
  cargando,
  cuadranteId,
  onCuadranteChange,
  cuadrantes,
  onRefrescar,
  estadoSeleccionado,
  onSelectEstado,
  esRestringidoACuadrante = false,
  cuadranteFijoNombre = null,
  ocultarReportados = false,
}) => {
  const isMounted = React.useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const estaCargando = isMounted && cargando;
  const contadores = kpis?.contadores || {
    reportado: 0,
    derivadoCuadrante: 0,
    verificando: 0,
    enAtencion: 0,
    noAbordables: 0,
    resueltos: 0,
  };

  const fechaFormateada = formatearFechaChile(kpis?.fecha);
  const total = kpis?.total ?? Object.values(contadores).reduce((a, b) => a + b, 0);

  return (
    <section className={styles.kpiSection} aria-label="Panorama del día y KPIs de incidentes">
      <div className={styles.kpiHeaderBar}>
        <div className={styles.kpiTitleGroup}>
          <div className={styles.kpiTitleRow}>
            <h2 className={styles.kpiTitle}>
              <Calendar size={18} color="var(--color-primary-teal, #1B6F7D)" />
              Panorama del Día — Vista Rápida de Incidentes
            </h2>
            <Chip
              variant="neutral"
              size="md"
              title="Total de incidentes registrados en la jornada"
            >
              {total} {total === 1 ? 'caso total' : 'casos totales'}
            </Chip>
          </div>
          <p className={styles.kpiSubtitle}>
            Jornada de {fechaFormateada} (Zona Horaria: {kpis?.zonaHoraria || 'America/Santiago'}).
            Haz clic en una categoría para enfocar el tablero.
          </p>
        </div>

        <div className={styles.kpiControlsGroup}>
          {esRestringidoACuadrante ? (
            <Chip variant="info" size="md">
              {cuadranteFijoNombre || 'Cuadrante Asignado'}
            </Chip>
          ) : (
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <MapPin size={15} color="var(--color-primary-teal, #1B6F7D)" />
              <div style={{ minWidth: '220px' }}>
                <Select
                  id="kpis-selector-cuadrante"
                  aria-label="Filtrar KPIs por cuadrante territorial"
                  searchable
                  clearable
                  searchPlaceholder="Buscar cuadrante..."
                  value={cuadranteId}
                  onChange={(e) => onCuadranteChange(e.target.value)}
                  options={[
                    { value: '', label: 'Toda la Comuna (Valdivia)' },
                    ...cuadrantes.map((d) => ({ value: d.id, label: d.nombre })),
                  ]}
                />
              </div>
            </div>
          )}

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onRefrescar}
            disabled={estaCargando}
            suppressHydrationWarning
            aria-label="Actualizar contadores de incidentes"
            title="Actualizar datos"
          >
            <RotateCw size={13} className={estaCargando ? styles.spinner : undefined} />
            <span>{estaCargando ? 'Actualizando...' : 'Actualizar'}</span>
          </Button>
        </div>
      </div>

      <div className={styles.kpiGrid} role="region" aria-label="Tarjetas de estados de incidentes">
        {TARJETAS_CONFIG.filter(
          (tarjeta) => !(ocultarReportados && tarjeta.estado === 'REPORTADO')
        ).map((tarjeta) => {
          const IconComponent = tarjeta.icon;
          const cantidad = contadores[tarjeta.campoContador] ?? 0;
          const estaActiva = estadoSeleccionado === tarjeta.estado;

          return (
            <button
              key={tarjeta.estado}
              type="button"
              className={`${styles.kpiCard} ${tarjeta.cardClass} ${
                estaActiva ? styles.kpiCardActive : ''
              }`}
              onClick={() => onSelectEstado(tarjeta.estado)}
              aria-pressed={estaActiva}
              aria-label={`Filtrar por ${tarjeta.titulo}: ${cantidad} incidentes. ${tarjeta.descripcion}`}
            >
              <div className={styles.kpiCardTop}>
                <span className={styles.kpiCardLabel}>
                  <IconComponent size={16} color={tarjeta.colorHex} />
                  {tarjeta.titulo}
                </span>
                {estaActiva && <span className={styles.kpiActiveTag}>Enfocado</span>}
              </div>

              <div className={styles.kpiCardCount}>{cantidad}</div>

              <div className={styles.kpiCardFooter}>
                <span>{tarjeta.descripcion}</span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};
