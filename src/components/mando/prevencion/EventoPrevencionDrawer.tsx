'use client';

import React, { useEffect, useState } from 'react';
import LocationPickerMap from '@/components/maps/LocationPickerMap';
import {
  ShieldAlert,
  MapPin,
  Calendar,
  AlertTriangle,
  Compass,
  Truck,
  Users,
  Pencil,
  PackagePlus,
  ExternalLink,
  Package,
  CheckCircle2,
  FileCheck2,
} from 'lucide-react';
import {
  DetailDrawer,
  DetailAlertBanner,
  DetailKeyValueGrid,
  DetailSectionCard,
} from '@/components/common/drawer';
import Button from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { EventoAtpVinculoSection } from '@/components/eventos-atp/EventoAtpVinculoSection';
import ModalCerrarEventoPrevencion from './ModalCerrarEventoPrevencion';
import type {
  CerrarEventoPrevencionData,
  DetalleEventoPrevencionResponse,
  EventoPrevencionListItemDTO,
} from '@/types/evento-prevencion';
import { ESTADOS_PREVENCION } from '@/types/evento-prevencion';
import { obtenerEventoPrevencion } from '@/services/prevencionService';
import { consolidarRecursosPorId } from '@/lib/utils/prevencionUtils';
import {
  formatearEstado,
  formatearPrioridad,
  formatearTipoMision,
  formatearTipologia,
} from '@/lib/utils/estadoUtils';
import {
  obtenerVarianteChipEstadoPrevencion,
  obtenerVarianteChipPrioridad,
} from '@/lib/utils/chipVariants';
import styles from './EventoPrevencionDrawer.module.css';

interface EventoPrevencionDrawerProps {
  evento: EventoPrevencionListItemDTO | null;
  isOpen: boolean;
  onClose: () => void;
  puedeEditar?: boolean;
  puedeAsignar?: boolean;
  puedeCerrar?: boolean;
  hayModalAbierto?: boolean;
  onEditarEvento?: (evento: EventoPrevencionListItemDTO) => void;
  onEventoAtpCambiado?: (eventoAtpId: string | null) => void;
  onCierreExitoso?: (resultado: CerrarEventoPrevencionData) => void;
  onRecargar?: () => void;
}

function formatearFecha(fechaIso?: string | null): string {
  if (!fechaIso) return '—';
  try {
    const fecha = new Date(fechaIso);
    return new Intl.DateTimeFormat('es-CL', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      hourCycle: 'h23',
    }).format(fecha);
  } catch {
    return fechaIso;
  }
}

export const EventoPrevencionDrawer: React.FC<EventoPrevencionDrawerProps> = ({
  evento: eventoProp,
  isOpen,
  onClose,
  puedeEditar = false,
  puedeAsignar = false,
  puedeCerrar = false,
  hayModalAbierto = false,
  onEditarEvento,
  onEventoAtpCambiado,
  onCierreExitoso,
  onRecargar,
}) => {
  const [eventoAtpOverride, setEventoAtpOverride] = useState<{
    eventoId: string;
    valor: string | null;
    esperadoDesdeProp: string | null;
  } | null>(null);
  const [modalCierreAbierto, setModalCierreAbierto] = useState(false);
  const [detalleCargado, setDetalleCargado] = useState<{
    id: string;
    data: DetalleEventoPrevencionResponse | null;
  } | null>(null);
  const [cierreOverride, setCierreOverride] = useState<{
    eventoId: string;
    estado: EventoPrevencionListItemDTO['estado'];
    fechaCierre: string | null;
    observacionesCierre: string | null;
    cerradoPorId: string | null;
    patrulla?: EventoPrevencionListItemDTO['patrulla'];
    cuadrilla?: EventoPrevencionListItemDTO['cuadrilla'];
    mision?: EventoPrevencionListItemDTO['mision'];
  } | null>(null);

  // Hidratar el detalle completo del evento para disponer de esIndividual y metadatos de cierre (H78).
  useEffect(() => {
    if (!isOpen || !eventoProp?.id) return;

    const eventoId = eventoProp.id;
    let activo = true;

    obtenerEventoPrevencion(eventoId)
      .then((data) => {
        if (!activo) return;
        setDetalleCargado({ id: eventoId, data });
      })
      .catch(() => {
        if (!activo) return;
        setDetalleCargado({ id: eventoId, data: null });
      });

    return () => {
      activo = false;
    };
  }, [isOpen, eventoProp?.id]);

  if (!isOpen || !eventoProp) {
    return null;
  }

  const detalleDisponible =
    detalleCargado && detalleCargado.id === eventoProp.id ? detalleCargado.data : null;
  const cargandoDetalle = detalleCargado?.id !== eventoProp.id;
  const detalleMasReciente = Boolean(
    detalleDisponible &&
      Date.parse(detalleDisponible.actualizadoEn) > Date.parse(eventoProp.actualizadoEn)
  );
  const fuenteEstado = detalleMasReciente ? detalleDisponible! : eventoProp;
  const eventoConDetalle: EventoPrevencionListItemDTO = detalleDisponible
    ? {
        ...eventoProp,
        ...(detalleMasReciente ? detalleDisponible : {}),
        descripcion: eventoProp.descripcion ?? detalleDisponible.descripcion ?? null,
        sector: eventoProp.sector ?? detalleDisponible.sector ?? null,
        direccionTexto: eventoProp.direccionTexto ?? detalleDisponible.direccionTexto ?? null,
        puntoCritico: eventoProp.puntoCritico ?? detalleDisponible.puntoCritico ?? null,
        estado: fuenteEstado.estado,
        patrulla: fuenteEstado.patrulla ?? eventoProp.patrulla ?? null,
        cuadrilla: fuenteEstado.cuadrilla ?? eventoProp.cuadrilla ?? null,
        mision: fuenteEstado.mision ?? eventoProp.mision ?? null,
        recursos:
          detalleDisponible.recursosAsignados &&
          detalleDisponible.recursosAsignados.length > 0
            ? detalleDisponible.recursosAsignados
            : eventoProp.recursos ?? [],
        fechaCierre:
          fuenteEstado.fechaCierre ?? eventoProp.fechaCierre ?? detalleDisponible.fechaCierre ?? null,
        observacionesCierre:
          fuenteEstado.observacionesCierre ??
          eventoProp.observacionesCierre ??
          detalleDisponible.observacionesCierre ??
          null,
        cerradoPorId:
          fuenteEstado.cerradoPorId ??
          eventoProp.cerradoPorId ??
          detalleDisponible.cerradoPorId ??
          null,
        actualizadoPorId:
          fuenteEstado.actualizadoPorId ??
          eventoProp.actualizadoPorId ??
          detalleDisponible.actualizadoPorId ??
          null,
      }
    : eventoProp;

  // Reflejar de inmediato el cierre local mientras el listado se refresca por WebSocket.
  const evento: EventoPrevencionListItemDTO =
    cierreOverride &&
    cierreOverride.eventoId === eventoProp.id &&
    eventoProp.estado !== 'COMPLETADA' &&
    eventoProp.estado !== 'CANCELADA'
      ? {
          ...eventoConDetalle,
          estado: cierreOverride.estado,
          fechaCierre: cierreOverride.fechaCierre,
          observacionesCierre: cierreOverride.observacionesCierre,
          cerradoPorId: cierreOverride.cerradoPorId,
          patrulla: cierreOverride.patrulla ?? eventoConDetalle.patrulla,
          cuadrilla: cierreOverride.cuadrilla ?? eventoConDetalle.cuadrilla,
          mision: cierreOverride.mision ?? eventoConDetalle.mision,
        }
      : eventoConDetalle;

  const recursosConsolidados = consolidarRecursosPorId(evento.recursos ?? []);

  const estadoCfg =
    ESTADOS_PREVENCION.find((e) => e.valor === evento.estado) || {
      valor: evento.estado,
      label: evento.estado,
      color: '#5F676E',
      bg: '#ECEFF3',
    };

  // Coordenadas PostGIS: prioridad al punto crítico si existe, con fallback a las del evento
  const latitudFinal = evento.puntoCritico?.latitud ?? evento.latitud;
  const longitudFinal = evento.puntoCritico?.longitud ?? evento.longitud;
  const ubicacionGeoJsonFinal = evento.puntoCritico?.ubicacionGeoJson ?? evento.ubicacionGeoJson;
  const origenCoordenadas = evento.puntoCritico ? 'Punto Crítico' : 'Evento';

  const eventoAtpDesdeProp = evento.eventoAtpId ?? null;
  const eventoAtpIdActual =
    eventoAtpOverride &&
    eventoAtpOverride.eventoId === evento.id &&
    eventoAtpOverride.esperadoDesdeProp === eventoAtpDesdeProp
      ? eventoAtpOverride.valor
      : eventoAtpDesdeProp;

  const footerActions = (
    <>
      {puedeAsignar && evento.estado !== 'COMPLETADA' && evento.estado !== 'CANCELADA' ? (
        <Button
          type="button"
          variant="teal"
          size="sm"
          href={`/eventos-atp/prevencion/${evento.id}`}
          icon={<PackagePlus size={14} />}
        >
          Asignar Patrulla y Recursos
        </Button>
      ) : (
        <Button
          type="button"
          variant="outline"
          size="sm"
          href={`/eventos-atp/prevencion/${evento.id}`}
          icon={<ExternalLink size={14} />}
        >
          Ver Ficha Completa
        </Button>
      )}

      {puedeEditar &&
        onEditarEvento &&
        evento.estado !== 'COMPLETADA' &&
        evento.estado !== 'CANCELADA' && (
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => onEditarEvento(evento)}
            icon={<Pencil size={14} />}
          >
            Editar Preventivo
          </Button>
        )}

      {puedeCerrar && evento.estado === 'EN_EJECUCION' && (
        <Button
          type="button"
          variant="primary"
          size="sm"
          disabled={cargandoDetalle}
          onClick={() => setModalCierreAbierto(true)}
          icon={<CheckCircle2 size={14} />}
        >
          Finalizar Mitigación
        </Button>
      )}
    </>
  );

  return (
    <>
      <DetailDrawer
        isOpen={isOpen}
        onClose={onClose}
        size="lg"
        entityLabel="Evento de Prevención"
        entityIcon={<ShieldAlert size={12} aria-hidden="true" />}
        title={evento.codigo}
        subtitle={evento.nombre}
        titleId="drawer-prevencion-title"
        ariaLabel={`Detalle del evento de prevención ${evento.codigo}`}
        closeButtonLabel="Cerrar panel lateral"
        disableEscapeClose={hayModalAbierto || modalCierreAbierto}
        headerBadges={
          <>
            <Chip variant={obtenerVarianteChipEstadoPrevencion(evento.estado)} size="sm">
              Estado: {estadoCfg.label}
            </Chip>
            <Chip variant={obtenerVarianteChipPrioridad(evento.prioridad)} size="sm">
              Prioridad: {formatearPrioridad(evento.prioridad)}
            </Chip>
          </>
        }
        footerActions={footerActions}
      >
        {/* Sección 1: Información del Punto Crítico (o Fallback) */}
        <DetailSectionCard
          title="Punto Crítico Territorial"
          icon={<AlertTriangle size={16} aria-hidden="true" />}
          accent="teal"
          actions={
            evento.puntoCritico ? (
              <Chip variant="neutral" size="sm">
                {evento.puntoCritico.codigo}
              </Chip>
            ) : undefined
          }
        >
          {evento.puntoCritico ? (
            <DetailKeyValueGrid
              items={[
                {
                  label: 'Nombre Oficial',
                  value: evento.puntoCritico.nombre,
                  fullWidth: true,
                },
                {
                  label: 'Tipo de Riesgo',
                  value: evento.puntoCritico.tipoRiesgo
                    ? formatearTipologia(evento.puntoCritico.tipoRiesgo)
                    : 'No especificado',
                },
                {
                  label: 'Nivel de Prioridad',
                  value: formatearPrioridad(evento.puntoCritico.prioridad, 'Media'),
                },
                ...(evento.puntoCritico.descripcion
                  ? [
                      {
                        label: 'Descripción de Vulnerabilidad',
                        value: evento.puntoCritico.descripcion,
                        fullWidth: true,
                      },
                    ]
                  : []),
              ]}
            />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <DetailAlertBanner
                variant="warning"
                icon={<MapPin size={16} aria-hidden="true" />}
                title="Evento con coordenadas libres"
              >
                Esta operación preventiva no fue asociada a un punto crítico formal del catálogo municipal.
              </DetailAlertBanner>

              <DetailKeyValueGrid
                items={[
                  {
                    label: 'Sector Referencial',
                    value: evento.sector || 'Sin sector especificado',
                  },
                  {
                    label: 'Dirección en Terreno',
                    value: evento.direccionTexto || 'Sin dirección de referencia',
                  },
                ]}
              />
            </div>
          )}
        </DetailSectionCard>

        {/* Sección 2: Georreferenciación y Cartografía PostGIS */}
        <DetailSectionCard
          title="Georreferenciación PostGIS (EPSG:4326)"
          icon={<MapPin size={16} aria-hidden="true" />}
          accent="teal"
          actions={
            <Chip variant="neutral" size="sm">
              {latitudFinal.toFixed(4)}, {longitudFinal.toFixed(4)}
            </Chip>
          }
        >
          <DetailKeyValueGrid
            items={[
              {
                label: 'Cuadrante',
                value: evento.cuadrante?.nombre || 'Sin cuadrante',
              },
              {
                label: 'Geometría PostGIS',
                value: `${ubicacionGeoJsonFinal?.type || 'Point'} WGS84 (${origenCoordenadas})`,
              },
            ]}
          />

          <div className={styles.mapContainer}>
            <LocationPickerMap
              latitud={latitudFinal}
              longitud={longitudFinal}
              readOnly={true}
              height="220px"
              ariaLabel={`Ubicación geográfica del evento preventivo ${evento.codigo}`}
            />
          </div>
        </DetailSectionCard>

        {/* Sección 3: Misión y Unidad Operativa a Cargo */}
        <DetailSectionCard
          title="Misión y Despacho Operativo"
          icon={<Compass size={16} aria-hidden="true" />}
          accent="teal"
          actions={
            evento.mision ? (
              <Chip variant="neutral" size="sm">
                {evento.mision.codigo}
              </Chip>
            ) : undefined
          }
        >
          {evento.mision ? (
            <DetailKeyValueGrid
              items={[
                {
                  label: 'Título de la Misión',
                  value: evento.mision.titulo,
                  fullWidth: true,
                },
                {
                  label: 'Tipo de Misión',
                  value: formatearTipoMision(evento.mision.tipoMision),
                },
                {
                  label: 'Estado de la Misión',
                  value: formatearEstado(evento.mision.estado),
                },
                {
                  label: 'Fecha Inicio',
                  value: formatearFecha(evento.mision.fechaInicio),
                },
                {
                  label: 'Fecha Cierre',
                  value: formatearFecha(evento.mision.fechaCierre),
                },
              ]}
            />
          ) : (
            <span className={styles.sinAsignar}>
              No se ha generado una misión operativa formal para este evento.
            </span>
          )}

          <div style={{ marginTop: '4px', borderTop: '1px solid var(--border-color-neutral, #DFE3E8)', paddingTop: '8px' }}>
            <span className={styles.label}>Unidad Asignada en Terreno</span>
            {evento.cuadrilla ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
                <Users size={16} color="var(--color-primary-teal, #2D5E6E)" />
                <div>
                  <span style={{ fontWeight: 600 }}>{evento.cuadrilla.nombre}</span>
                  <span style={{ fontSize: '12px', color: 'var(--color-text-muted, #5F676E)', marginLeft: '6px' }}>
                    (Cuadrilla • {formatearEstado(evento.cuadrilla.estado)})
                  </span>
                </div>
              </div>
            ) : evento.patrulla ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
                <Truck size={16} color="var(--color-primary-teal, #2D5E6E)" />
                <div>
                  <span style={{ fontWeight: 600 }}>{evento.patrulla.nombre}</span>
                  <span style={{ fontSize: '12px', color: 'var(--color-text-muted, #5F676E)', marginLeft: '6px' }}>
                    (Patrulla • {formatearEstado(evento.patrulla.estado)})
                  </span>
                </div>
              </div>
            ) : (
              <span className={styles.sinAsignar} style={{ display: 'block', marginTop: '4px' }}>
                Sin patrulla ni cuadrilla asignada actualmente.
              </span>
            )}
          </div>
        </DetailSectionCard>

        {/* Sección 4: Recursos Logísticos Asignados */}
        {recursosConsolidados.length > 0 && (
          <DetailSectionCard
            title={`Recursos Asignados (${recursosConsolidados.length})`}
            icon={<Package size={16} aria-hidden="true" />}
            accent="teal"
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {recursosConsolidados.map((rec) => (
                <div
                  key={rec.recursoId}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '8px 12px',
                    backgroundColor: 'var(--color-bg-light, #ECEFF3)',
                    fontSize: '13px',
                  }}
                >
                  <span style={{ fontWeight: 600 }}>{rec.nombre}</span>
                  <span style={{ color: 'var(--color-primary-teal, #2D5E6E)', fontWeight: 700 }}>
                    {rec.cantidadAsignada} {rec.cantidadAsignada === 1 ? 'unidad' : 'unidades'}
                  </span>
                </div>
              ))}
            </div>
          </DetailSectionCard>
        )}

        {/* Sección 5: Vinculación a Evento ATP */}
        {evento.id && (
          <EventoAtpVinculoSection
            tipoEntidad="EVENTO_PREVENCION"
            entidadId={evento.id}
            eventoAtpId={eventoAtpIdActual}
            onCambio={(nuevoEventoAtpId) => {
              setEventoAtpOverride({
                eventoId: evento.id,
                valor: nuevoEventoAtpId,
                esperadoDesdeProp: eventoAtpDesdeProp,
              });
              onEventoAtpCambiado?.(nuevoEventoAtpId);
            }}
          />
        )}

        {/* Sección 5b: Conclusión Formal del Evento Preventivo (H78) */}
        {evento.estado === 'COMPLETADA' &&
          (evento.observacionesCierre || evento.fechaCierre) && (
            <DetailSectionCard
              title="Conclusión Formal de la Mitigación"
              icon={<FileCheck2 size={16} aria-hidden="true" />}
              accent="success"
              actions={
                evento.fechaCierre ? (
                  <Chip variant="neutral" size="sm">
                    {formatearFecha(evento.fechaCierre)}
                  </Chip>
                ) : undefined
              }
            >
              <DetailKeyValueGrid
                items={[
                  ...(evento.observacionesCierre
                    ? [
                        {
                          label: 'Resumen de Obras Concluidas',
                          value: evento.observacionesCierre,
                          fullWidth: true,
                        },
                      ]
                    : []),
                  {
                    label: 'Fecha de Cierre',
                    value: formatearFecha(evento.fechaCierre),
                  },
                  {
                    label: 'Cerrado Por',
                    value: evento.cerradoPorId ? 'Encargado de Operaciones' : '—',
                  },
                ]}
              />
            </DetailSectionCard>
          )}

        {/* Sección 6: Instrucciones y Trazabilidad */}
        <DetailSectionCard
          title="Instrucciones y Trazabilidad"
          icon={<Calendar size={16} aria-hidden="true" />}
          accent="teal"
        >
          <DetailKeyValueGrid
            items={[
              ...(evento.descripcion
                ? [
                    {
                      label: 'Instrucciones de Mitigación',
                      value: evento.descripcion,
                      fullWidth: true,
                    },
                  ]
                : []),
              {
                label: 'Fecha Estimada de Fin',
                value: formatearFecha(evento.fechaEstimadaFin),
              },
              {
                label: 'Fecha de Creación',
                value: formatearFecha(evento.creadoEn),
              },
              {
                label: 'Última Actualización',
                value: formatearFecha(evento.actualizadoEn),
              },
              {
                label: 'Última Edición Por',
                value: evento.actualizadoPorId || '—',
              },
            ]}
          />
        </DetailSectionCard>
      </DetailDrawer>

      {puedeCerrar && evento.estado === 'EN_EJECUCION' && (
        <ModalCerrarEventoPrevencion
          isOpen={modalCierreAbierto}
          evento={{
            id: evento.id,
            codigo: evento.codigo,
            nombre: evento.nombre,
            sector: evento.sector,
            estado: evento.estado,
            patrulla: evento.patrulla,
            cuadrilla: evento.cuadrilla,
            recursos: recursosConsolidados,
          }}
          onClose={() => setModalCierreAbierto(false)}
          onSuccess={(resultado) => {
            const patrullaActualizada =
              resultado.patrullaLiberada ??
              resultado.patrullasLiberadas?.[0] ??
              resultado.evento.patrulla ??
              null;
            const cuadrillaLiberada = resultado.cuadrillasLiberadas?.find(
              (c) => c.id === evento.cuadrilla?.id
            );
            const misionCerrada =
              resultado.misionesCerradas?.find((m) => m.id === evento.mision?.id) ??
              resultado.misionesCerradas?.[0];
            const misionEvento = resultado.evento.mision as
              | (NonNullable<typeof resultado.evento.mision> & {
                  fechaInicio?: string | null;
                  fechaCierre?: string | null;
                })
              | null;
            const misionActualizada = misionEvento
              ? {
                  ...misionEvento,
                  fechaInicio:
                    misionEvento.fechaInicio ?? evento.mision?.fechaInicio ?? null,
                  fechaCierre:
                    misionEvento.fechaCierre ?? evento.mision?.fechaCierre ?? null,
                }
              : misionCerrada && evento.mision
                ? {
                    ...evento.mision,
                    ...misionCerrada,
                  }
                : evento.mision;
            setCierreOverride({
              eventoId: evento.id,
              estado: resultado.evento.estado,
              fechaCierre: resultado.evento.fechaCierre ?? null,
              observacionesCierre: resultado.evento.observacionesCierre ?? null,
              cerradoPorId: resultado.evento.cerradoPorId ?? null,
              patrulla: patrullaActualizada,
              cuadrilla:
                cuadrillaLiberada && evento.cuadrilla
                  ? { ...evento.cuadrilla, ...cuadrillaLiberada }
                  : evento.cuadrilla,
              mision: misionActualizada,
            });
            setModalCierreAbierto(false);
            onCierreExitoso?.(resultado);
          }}
          onConflictoEstado={() => {
            setModalCierreAbierto(false);
            onRecargar?.();
            onClose();
          }}
          onNotFound={() => {
            setModalCierreAbierto(false);
            onRecargar?.();
            onClose();
          }}
        />
      )}
    </>
  );
};

export default EventoPrevencionDrawer;
