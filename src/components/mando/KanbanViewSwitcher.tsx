'use client';

import React from 'react';
import Button from '@/components/ui/Button';
import { Kanban, MapPin, ShieldAlert, PackageCheck, History } from 'lucide-react';
import styles from './KanbanViewSwitcher.module.css';

export type VistaCentroIncidentes =
  | 'kanban'
  | 'mapa'
  | 'prevencion'
  | 'recuperacion'
  | 'historial';

interface KanbanViewSwitcherProps {
  vistaActiva: VistaCentroIncidentes;
  onCambiarVista: (vista: VistaCentroIncidentes) => void;
  mostrarKanban?: boolean;
  mostrarMapa?: boolean;
  mostrarPrevencion?: boolean;
  mostrarRecuperacion?: boolean;
  mostrarHistorial?: boolean;
  className?: string;
}

export const KanbanViewSwitcher: React.FC<KanbanViewSwitcherProps> = ({
  vistaActiva,
  onCambiarVista,
  mostrarKanban = true,
  mostrarMapa = true,
  mostrarPrevencion = true,
  mostrarRecuperacion = true,
  mostrarHistorial = true,
  className = '',
}) => {
  return (
    <div className={`${styles.wrapper} ${className}`.trim()}>
      <div
        role="group"
        aria-label="Selector de visualización táctica"
        className={styles.group}
      >
        {mostrarKanban && (
          <Button
            type="button"
            variant={vistaActiva === 'kanban' ? 'secondary' : 'ghost'}
            size="sm"
            icon={<Kanban size={14} />}
            onClick={() => onCambiarVista('kanban')}
            aria-pressed={vistaActiva === 'kanban'}
            className={`${styles.tabButton} ${vistaActiva === 'kanban' ? styles.tabButtonActive : ''}`.trim()}
          >
            Tablero Incidentes
          </Button>
        )}

        {mostrarMapa && (
          <Button
            type="button"
            variant={vistaActiva === 'mapa' ? 'secondary' : 'ghost'}
            size="sm"
            icon={<MapPin size={14} />}
            onClick={() => onCambiarVista('mapa')}
            aria-pressed={vistaActiva === 'mapa'}
            className={`${styles.tabButton} ${vistaActiva === 'mapa' ? styles.tabButtonActive : ''}`.trim()}
          >
            Mapa Operativo
          </Button>
        )}

        {mostrarPrevencion && (
          <Button
            type="button"
            variant={vistaActiva === 'prevencion' ? 'secondary' : 'ghost'}
            size="sm"
            icon={<ShieldAlert size={14} />}
            onClick={() => onCambiarVista('prevencion')}
            aria-pressed={vistaActiva === 'prevencion'}
            className={`${styles.tabButton} ${vistaActiva === 'prevencion' ? styles.tabButtonActive : ''}`.trim()}
          >
            Eventos Preventivos
          </Button>
        )}

        {mostrarRecuperacion && (
          <Button
            type="button"
            variant={vistaActiva === 'recuperacion' ? 'secondary' : 'ghost'}
            size="sm"
            icon={<PackageCheck size={14} />}
            onClick={() => onCambiarVista('recuperacion')}
            aria-pressed={vistaActiva === 'recuperacion'}
            className={`${styles.tabButton} ${vistaActiva === 'recuperacion' ? styles.tabButtonActive : ''}`.trim()}
          >
            Recuperación
          </Button>
        )}

        {mostrarHistorial && (
          <Button
            type="button"
            variant={vistaActiva === 'historial' ? 'secondary' : 'ghost'}
            size="sm"
            icon={<History size={14} />}
            onClick={() => onCambiarVista('historial')}
            aria-pressed={vistaActiva === 'historial'}
            className={`${styles.tabButton} ${vistaActiva === 'historial' ? styles.tabButtonActive : ''}`.trim()}
          >
            Historial / Misiones Finalizadas
          </Button>
        )}
      </div>
    </div>
  );
};
