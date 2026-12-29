'use client';

import React, { useMemo } from 'react';
import { History, Kanban, LifeBuoy, MapPin, PackageCheck, ShieldAlert } from 'lucide-react';
import PageTabs, { type PageTabItem } from '@/components/common/PageTabs';

export type VistaCentroMando =
  | 'kanban'
  | 'mapa'
  | 'apoyo'
  | 'prevencion'
  | 'recuperacion'
  | 'historial';

export type VistaCentroIncidentes = VistaCentroMando;

interface CentroMandoTabsProps {
  vistaActiva: VistaCentroMando;
  onCambiarVista: (vista: VistaCentroMando) => void;
  mostrarKanban?: boolean;
  mostrarMapa?: boolean;
  mostrarApoyo?: boolean;
  mostrarPrevencion?: boolean;
  mostrarRecuperacion?: boolean;
  mostrarHistorial?: boolean;
  className?: string;
}

export const CentroMandoTabs: React.FC<CentroMandoTabsProps> = ({
  vistaActiva,
  onCambiarVista,
  mostrarKanban = true,
  mostrarMapa = true,
  mostrarApoyo = false,
  mostrarPrevencion = true,
  mostrarRecuperacion = true,
  mostrarHistorial = true,
  className = '',
}) => {
  const tabs = useMemo<PageTabItem<VistaCentroMando>[]>(() => {
    const lista: PageTabItem<VistaCentroMando>[] = [];

    if (mostrarKanban) {
      lista.push({
        id: 'kanban',
        label: 'Tablero Incidentes',
        icon: <Kanban size={15} />,
      });
    }
    if (mostrarMapa) {
      lista.push({
        id: 'mapa',
        label: 'Mapa Operativo',
        icon: <MapPin size={15} />,
      });
    }
    if (mostrarApoyo) {
      lista.push({
        id: 'apoyo',
        label: 'Solicitudes de Apoyo',
        icon: <LifeBuoy size={15} />,
      });
    }
    if (mostrarPrevencion) {
      lista.push({
        id: 'prevencion',
        label: 'Eventos Preventivos',
        icon: <ShieldAlert size={15} />,
      });
    }
    if (mostrarRecuperacion) {
      lista.push({
        id: 'recuperacion',
        label: 'Recuperación',
        icon: <PackageCheck size={15} />,
      });
    }
    if (mostrarHistorial) {
      lista.push({
        id: 'historial',
        label: 'Historial / Misiones Finalizadas',
        icon: <History size={15} />,
      });
    }

    return lista;
  }, [
    mostrarKanban,
    mostrarMapa,
    mostrarApoyo,
    mostrarPrevencion,
    mostrarRecuperacion,
    mostrarHistorial,
  ]);

  return (
    <PageTabs<VistaCentroMando>
      tabs={tabs}
      activeTab={vistaActiva}
      onChange={onCambiarVista}
      ariaLabel="Selector de visualización táctica"
      variant="page"
      wrap
      className={className}
    />
  );
};
