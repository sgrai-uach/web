'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Button from '@/components/ui/Button';
import Chip from '@/components/ui/Chip';
import { Select } from '@/components/ui/Select';
import InlineNotice from '@/components/ui/InlineNotice';
import { LifeBuoy, Plus, RotateCw } from 'lucide-react';
import { listarSolicitudesApoyo } from '@/services/solicitudesApoyoService';
import type {
  EstadoSolicitudApoyo,
  SolicitudApoyoDTO,
  UrgenciaSolicitudApoyo,
} from '@/types/solicitudApoyo';
import { formatearFechaHoraChile } from '@/lib/utils/timeUtils';
import { ModalResolverSolicitudApoyo } from './ModalResolverSolicitudApoyo';
import { ModalCerrarSolicitudApoyo } from './ModalCerrarSolicitudApoyo';

interface SolicitudesApoyoViewProps {
  puedeGestionar: boolean;
  puedeCrear: boolean;
  esRestringidoACuadrante: boolean;
  onAbrirSolicitar?: () => void;
  refreshSignal?: number;
  onSeleccionarIncidente?: (incidenteId: string) => void;
}

const ESTADO_CONFIG: Record<
  EstadoSolicitudApoyo,
  { label: string; variant: 'warning' | 'info' | 'danger' | 'success' | 'neutral' }
> = {
  PENDIENTE: { label: 'Pendiente', variant: 'warning' },
  APROBADA: { label: 'Aprobada / Activa', variant: 'info' },
  RECHAZADA: { label: 'Rechazada', variant: 'danger' },
  COMPLETADA: { label: 'Finalizada', variant: 'success' },
  CANCELADA: { label: 'Cancelada', variant: 'neutral' },
};

const URGENCIA_CONFIG: Record<
  UrgenciaSolicitudApoyo,
  { label: string; variant: 'neutral' | 'info' | 'warning' | 'danger' }
> = {
  BAJA: { label: 'Baja', variant: 'neutral' },
  MEDIA: { label: 'Media', variant: 'info' },
  ALTA: { label: 'Alta', variant: 'warning' },
  CRITICA: { label: 'Crítica', variant: 'danger' },
};

const ESTADO_ASIG_LABEL: Record<string, string> = {
  ACTIVA: 'Asignada (en espera)',
  EN_CUADRILLA: 'En cuadrilla',
  DEVUELTA: 'Devuelta',
  DEVUELTA_PARCIAL: 'Devuelta parcial',
  CONSUMIDA: 'Consumida',
};

export const SolicitudesApoyoView: React.FC<SolicitudesApoyoViewProps> = ({
  puedeGestionar,
  puedeCrear,
  esRestringidoACuadrante,
  onAbrirSolicitar,
  refreshSignal = 0,
  onSeleccionarIncidente,
}) => {
  const [rolCuadrante, setRolCuadrante] = useState<'SOLICITANTE' | 'CEDENTE' | 'TODOS'>(
    esRestringidoACuadrante ? 'SOLICITANTE' : 'TODOS'
  );
  const [estadoFiltro, setEstadoFiltro] = useState<EstadoSolicitudApoyo | ''>('');
  const [solicitudes, setSolicitudes] = useState<SolicitudApoyoDTO[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [solicitudAResolverId, setSolicitudAResolverId] = useState<string | null>(null);
  const [solicitudACerrar, setSolicitudACerrar] = useState<SolicitudApoyoDTO | null>(null);

  const cargar = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      const res = await listarSolicitudesApoyo({
        limit: 50,
        estado: estadoFiltro,
        rolCuadrante: esRestringidoACuadrante ? rolCuadrante : 'TODOS',
      });
      setSolicitudes(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar solicitudes de apoyo.');
    } finally {
      setCargando(false);
    }
  }, [estadoFiltro, esRestringidoACuadrante, rolCuadrante]);

  useEffect(() => {
    queueMicrotask(() => {
      void cargar();
    });
  }, [cargar, refreshSignal]);

  const pendientes = solicitudes.filter((s) => s.estado === 'PENDIENTE').length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
          padding: '12px 16px',
          backgroundColor: '#FFFFFF',
          border: '1px solid #CFD8DC',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <LifeBuoy size={18} color="var(--color-primary-teal, #2D5E6E)" />
          <strong style={{ fontSize: '0.95rem', color: 'var(--color-charcoal-dark, #24252A)' }}>
            {puedeGestionar
              ? 'Bandeja Centralizada de Solicitudes de Apoyo'
              : 'Solicitudes de Apoyo y Préstamos Temporales'}
          </strong>
          {pendientes > 0 && (
            <Chip variant="warning" size="sm">
              {pendientes} pendiente{pendientes === 1 ? '' : 's'}
            </Chip>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <div style={{ minWidth: '170px' }}>
            <Select
              aria-label="Filtrar por estado de solicitud"
              value={estadoFiltro}
              onChange={(e) => setEstadoFiltro(e.target.value as EstadoSolicitudApoyo | '')}
              options={[
                { value: '', label: 'Todos los estados' },
                { value: 'PENDIENTE', label: 'Pendiente' },
                { value: 'APROBADA', label: 'Aprobada / Activa' },
                { value: 'RECHAZADA', label: 'Rechazada' },
                { value: 'COMPLETADA', label: 'Finalizada' },
                { value: 'CANCELADA', label: 'Cancelada' },
              ]}
            />
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void cargar()}
            icon={<RotateCw size={14} />}
          >
            Actualizar
          </Button>
          {puedeCrear && onAbrirSolicitar && (
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={onAbrirSolicitar}
              icon={<Plus size={14} />}
            >
              Solicitar Apoyo
            </Button>
          )}
        </div>
      </div>

      {esRestringidoACuadrante && (
        <div style={{ display: 'flex', gap: '8px' }}>
          <Button
            type="button"
            size="sm"
            variant={rolCuadrante === 'SOLICITANTE' ? 'primary' : 'outline'}
            onClick={() => setRolCuadrante('SOLICITANTE')}
          >
            Mis Solicitudes
          </Button>
          <Button
            type="button"
            size="sm"
            variant={rolCuadrante === 'CEDENTE' ? 'primary' : 'outline'}
            onClick={() => setRolCuadrante('CEDENTE')}
          >
            Recursos Cedidos Temporalmente
          </Button>
        </div>
      )}

      {error && <InlineNotice variant="error">{error}</InlineNotice>}

      <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #CFD8DC', overflowX: 'auto' }}>
        {cargando ? (
          <div style={{ padding: '24px', textAlign: 'center', fontSize: '0.85rem', color: '#5F676E' }}>
            Cargando solicitudes de apoyo...
          </div>
        ) : solicitudes.length === 0 ? (
          <div style={{ padding: '28px', textAlign: 'center', fontSize: '0.85rem', color: '#5F676E' }}>
            No se encontraron solicitudes de apoyo con los filtros actuales.
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem' }}>
            <thead>
              <tr style={{ backgroundColor: '#F4F6F8', borderBottom: '2px solid #CFD8DC', textAlign: 'left' }}>
                <th style={{ padding: '10px 12px' }}>Código</th>
                <th style={{ padding: '10px 12px' }}>Incidente</th>
                <th style={{ padding: '10px 12px' }}>Solicitante</th>
                <th style={{ padding: '10px 12px' }}>Recurso Solicitado</th>
                <th style={{ padding: '10px 12px' }}>Urgencia</th>
                <th style={{ padding: '10px 12px' }}>Estado</th>
                <th style={{ padding: '10px 12px' }}>Asignaciones / Trazabilidad</th>
                <th style={{ padding: '10px 12px' }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {solicitudes.map((sol) => {
                const estCfg = ESTADO_CONFIG[sol.estado];
                const urgCfg = URGENCIA_CONFIG[sol.urgencia];
                const puedeCerrar =
                  sol.estado === 'APROBADA' &&
                  (puedeGestionar ||
                    (puedeCrear && (!esRestringidoACuadrante || rolCuadrante !== 'CEDENTE')));
                const puedeCancelar =
                  sol.estado === 'PENDIENTE' &&
                  (puedeGestionar || (puedeCrear && rolCuadrante !== 'CEDENTE'));

                return (
                  <tr key={sol.id} style={{ borderBottom: '1px solid #ECEFF3', verticalAlign: 'top' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 700, whiteSpace: 'nowrap' }}>
                      {sol.codigo}
                      <div style={{ fontSize: '0.7rem', color: '#78909C', fontWeight: 400 }}>
                        {formatearFechaHoraChile(sol.creadoEn)}
                      </div>
                    </td>
                    <td style={{ padding: '10px 12px' }}>
                      {onSeleccionarIncidente ? (
                        <button
                          type="button"
                          onClick={() => onSeleccionarIncidente(sol.incidenteId)}
                          style={{
                            background: 'none',
                            border: 'none',
                            padding: 0,
                            color: 'var(--color-primary-teal, #2D5E6E)',
                            fontWeight: 700,
                            cursor: 'pointer',
                            textDecoration: 'underline',
                          }}
                        >
                          {sol.incidenteCodigo}
                        </button>
                      ) : (
                        <strong>{sol.incidenteCodigo}</strong>
                      )}
                      <div style={{ fontSize: '0.73rem', color: '#5F676E' }}>
                        {sol.incidenteTipoAfectacion}
                      </div>
                    </td>
                    <td style={{ padding: '10px 12px' }}>
                      {sol.cuadranteSolicitanteNombre}
                      <div style={{ fontSize: '0.72rem', color: '#78909C' }}>
                        {sol.solicitadoPorNombre}
                      </div>
                    </td>
                    <td style={{ padding: '10px 12px' }}>
                      <strong>
                        {sol.cantidadSolicitada} × {sol.tipoRecurso}
                      </strong>
                      <div style={{ fontSize: '0.72rem', color: '#5F676E' }}>
                        {sol.claseRecurso}
                        {sol.duracionEstimadaHoras ? ` · ${sol.duracionEstimadaHoras} h est.` : ''}
                      </div>
                    </td>
                    <td style={{ padding: '10px 12px' }}>
                      <Chip variant={urgCfg.variant} size="sm">
                        {urgCfg.label}
                      </Chip>
                    </td>
                    <td style={{ padding: '10px 12px' }}>
                      <Chip variant={estCfg.variant} size="sm">
                        {estCfg.label}
                      </Chip>
                      {sol.estado === 'RECHAZADA' && sol.motivoRechazo && (
                        <div style={{ fontSize: '0.72rem', color: '#B71C1C', marginTop: '4px', maxWidth: '200px' }}>
                          Motivo: {sol.motivoRechazo}
                        </div>
                      )}
                    </td>
                    <td style={{ padding: '10px 12px', minWidth: '210px' }}>
                      {sol.asignaciones.length === 0 ? (
                        <span style={{ color: '#78909C', fontSize: '0.75rem' }}>Sin asignaciones</span>
                      ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                          {sol.asignaciones.map((a) => (
                            <div key={a.id} style={{ fontSize: '0.74rem', lineHeight: 1.3 }}>
                              <strong>{a.recursoNombre}</strong> ({a.cantidadAsignada}) — Origen:{' '}
                              {a.cuadranteOrigenNombre}
                              <div style={{ color: '#5F676E' }}>
                                {ESTADO_ASIG_LABEL[a.estado] ?? a.estado}
                                {a.esConsumible
                                  ? ` · Cons: ${a.cantidadConsumida} / Dev: ${a.cantidadDevuelta}`
                                  : ''}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </td>
                    <td style={{ padding: '10px 12px', whiteSpace: 'nowrap' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        {sol.estado === 'PENDIENTE' && puedeGestionar && (
                          <Button
                            type="button"
                            size="sm"
                            variant="primary"
                            onClick={() => setSolicitudAResolverId(sol.id)}
                          >
                            Evaluar y Resolver
                          </Button>
                        )}
                        {puedeCerrar && (
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => setSolicitudACerrar(sol)}
                          >
                            Finalizar Apoyo
                          </Button>
                        )}
                        {puedeCancelar && (
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={() => setSolicitudACerrar(sol)}
                          >
                            Cancelar
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      <ModalResolverSolicitudApoyo
        isOpen={Boolean(solicitudAResolverId)}
        solicitudId={solicitudAResolverId}
        onClose={() => setSolicitudAResolverId(null)}
        onSuccess={() => void cargar()}
      />

      <ModalCerrarSolicitudApoyo
        isOpen={Boolean(solicitudACerrar)}
        solicitud={solicitudACerrar}
        onClose={() => setSolicitudACerrar(null)}
        onSuccess={() => void cargar()}
      />
    </div>
  );
};
