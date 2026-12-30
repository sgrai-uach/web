'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import Select from '@/components/ui/Select';
import { listarEventosAtp } from '@/services/eventosAtpService';
import { getSocket } from '@/lib/socket/client';
import { suscribirSalasSocket } from '@/lib/socket/roomManager';
import type { EventoAtpResumen } from '@/types/eventoAtp';

export interface EventoAtpActualOpcion {
  id: string;
  label: string;
}

export interface SelectorEventoAtpProps {
  id?: string;
  label?: string;
  value?: string | null;
  onChange: (eventoAtpId: string | null) => void;
  onEventosCargados?: (eventos: EventoAtpResumen[]) => void;
  /**
   * Permite mostrar como opción el Evento ATP ya vinculado aunque no venga en
   * el catálogo de ACTIVOS (por ejemplo, si quedó fuera de la primera página
   * o pasó a FINALIZADO/CANCELADO).
   */
  eventoActual?: EventoAtpActualOpcion | null;
  disabled?: boolean;
  error?: string;
  helperText?: string;
  placeholder?: string;
  permitirVacio?: boolean;
}

/**
 * Selector reutilizable de Eventos ATP ACTIVOS (H60).
 *
 * Solo lista eventos en estado ACTIVO, ya que el backend rechaza cualquier
 * vinculación a un evento finalizado o cancelado.
 */
export const SelectorEventoAtp: React.FC<SelectorEventoAtpProps> = ({
  id = 'selector-evento-atp',
  label = 'Evento ATP',
  value,
  onChange,
  onEventosCargados,
  eventoActual,
  disabled = false,
  error,
  helperText,
  placeholder = 'Sin Evento ATP vinculado',
  permitirVacio = true,
}) => {
  const [eventos, setEventos] = useState<EventoAtpResumen[]>([]);
  const [cargando, setCargando] = useState(false);
  const [refreshNonce, setRefreshNonce] = useState(0);
  const onEventosCargadosRef = useRef(onEventosCargados);

  useEffect(() => {
    onEventosCargadosRef.current = onEventosCargados;
  }, [onEventosCargados]);

  useEffect(() => {
    let activo = true;

    queueMicrotask(() => {
      if (!activo) return;
      setCargando(true);
      listarEventosAtp({ estado: 'ACTIVO', limit: 100 })
        .then((res) => {
          if (!activo) return;
          const lista = res.exito ? res.eventos : [];
          setEventos(lista);
          onEventosCargadosRef.current?.(lista);
        })
        .finally(() => {
          if (activo) setCargando(false);
        });
    });

    return () => {
      activo = false;
    };
  }, [refreshNonce]);

  // Refresca el catálogo cuando otro usuario crea, edita, finaliza o elimina un Evento ATP.
  useEffect(() => {
    if (typeof window === 'undefined') return;

    try {
      const socket = getSocket();
      if (!socket || typeof socket.on !== 'function') return;

      if (!socket.connected && typeof socket.connect === 'function') {
        socket.connect();
      }

      const desuscribirSalas = suscribirSalasSocket(socket, [
        {
          sala: 'admin',
          eventosJoin: ['join', 'unirse'],
          eventosLeave: ['leave', 'salir'],
        },
        {
          sala: 'encargado',
          eventosJoin: ['join', 'unirse'],
          eventosLeave: ['leave', 'salir'],
        },
        {
          sala: 'supervisor',
          eventosJoin: ['join', 'unirse'],
          eventosLeave: ['leave', 'salir'],
        },
        {
          sala: 'mapa',
          eventosJoin: ['join', 'unirse'],
          eventosLeave: ['leave', 'salir'],
        },
      ]);

      const refrescar = () => setRefreshNonce((prev) => prev + 1);

      socket.on('evento_atp:creado', refrescar);
      socket.on('evento_atp:actualizado', refrescar);
      socket.on('evento_atp:eliminado', refrescar);

      return () => {
        socket.off('evento_atp:creado', refrescar);
        socket.off('evento_atp:actualizado', refrescar);
        socket.off('evento_atp:eliminado', refrescar);
        desuscribirSalas();
      };
    } catch {
      return;
    }
  }, []);

  const opciones = useMemo(() => {
    const lista = eventos.map((evento) => ({
      value: evento.id,
      label: `${evento.codigo} · ${evento.nombre}`,
    }));

    const actual =
      eventoActual && !lista.some((opcion) => opcion.value === eventoActual.id)
        ? [{ value: eventoActual.id, label: eventoActual.label }]
        : [];

    if (permitirVacio) {
      return [
        { value: '', label: cargando ? 'Cargando Eventos ATP...' : placeholder },
        ...actual,
        ...lista,
      ];
    }

    return [...actual, ...lista];
  }, [eventos, cargando, permitirVacio, placeholder, eventoActual]);

  return (
    <Select
      id={id}
      label={label}
      searchable
      clearable={permitirVacio}
      searchPlaceholder="Buscar Evento ATP por código o nombre..."
      value={value ?? ''}
      onChange={(event) => onChange(event.target.value || null)}
      disabled={disabled || cargando}
      error={error}
      helperText={
        helperText ??
        'Solo se muestran Eventos ATP en estado Activo.'
      }
      options={opciones}
    />
  );
};

export default SelectorEventoAtp;
