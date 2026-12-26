'use client';

import React, { useEffect, useState } from 'react';
import LocationPickerMap from '@/components/maps/LocationPickerMap';
import {
  X,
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
import Heading from '@/components/ui/Heading';
import Button from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { VinculoEventoAtpPanel } from '@/components/eventos-atp/VinculoEventoAtpPanel';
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

  // Manejo de tecla Escape para cerrar (aislado cuando hay un modal superior abierto)
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && isOpen && !hayModalAbierto && !modalCierreAbierto) {
        onClose();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, hayModalAbierto, modalCierreAbierto, onClose]);

  // Bloqueo de scroll en body mientras esté abierto
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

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

  return (
    <>
      <div
        className={styles.backdrop}
        onClick={onClose}
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-prevencion-title"
      >
      <aside
        className={styles.drawer}
        onClick={(e) => e.stopPropagation()}
        aria-label={`Detalle del evento de prevención ${evento.codigo}`}
      >
        {/* Cabecera del Drawer */}
        <header className={styles.header}>
          <div className={styles.headerTitleGroup}>
            <ShieldAlert size={22} color="var(--color-accent-mint, #4FAE9B)" aria-hidden="true" />
            <div className={styles.headerTitles}>
              <Heading as="h2" variant="h4" color="white" id="drawer-prevencion-title" noMargin>
                {evento.codigo}
              </Heading>
              <span className={styles.headerSubtitle}>
                {evento.nombre}
              </span>
            </div>
          </div>

          <Button
            variant="ghost"
            size="sm"
            type="button"
            onClick={onClose}
            className={styles.closeButton}
            title="Cerrar panel de detalle"
            aria-label="Cerrar panel lateral"
          >
            <X size={20} />
          </Button>
        </header>

        {/* Cuerpo del Drawer */}
        <div className={styles.body}>
          {/* Ficha Resumen de Estado */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '8px',
              flexWrap: 'wrap',
              padding: '12px 16px',
              backgroundColor: estadoCfg.bg,
              border: `1px solid ${estadoCfg.color}`,
            }}
          >
            <Chip variant={obtenerVarianteChipEstadoPrevencion(evento.estado)} size="md">
              Estado: {estadoCfg.label}
            </Chip>
            <Chip variant={obtenerVarianteChipPrioridad(evento.prioridad)} size="md">
              Prioridad: {formatearPrioridad(evento.prioridad)}
            </Chip>
          </div>

          {/* Barra de Acciones Operativas (H77 / HU-33) */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', flexWrap: 'wrap', gap: '8px' }}>
            {puedeAsignar && evento.estado !== 'COMPLETADA' && evento.estado !== 'CANCELADA' ? (
              <Button
                type="button"
                variant="teal"
                size="sm"
                href={`/eventos-atp/prevencion/${evento.id}`}
              >
                <PackagePlus size={14} style={{ marginRight: '6px' }} aria-hidden="true" />
                Asignar Patrulla y Recursos
              </Button>
            ) : (
              <Button
                type="button"
                variant="outline"
                size="sm"
                href={`/eventos-atp/prevencion/${evento.id}`}
              >
                <ExternalLink size={14} style={{ marginRight: '6px' }} aria-hidden="true" />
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
                >
                  <Pencil size={14} style={{ marginRight: '6px' }} aria-hidden="true" />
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
              >
                <CheckCircle2 size={14} style={{ marginRight: '6px' }} aria-hidden="true" />
                Finalizar Mitigación
              </Button>
            )}
          </div>

          {/* Sección 1: Información del Punto Crítico (o Fallback) */}
          <section className={styles.section} aria-labelledby="section-punto-critico-title">
            <div className={styles.sectionHeader}>
              <Heading as="h3" variant="h5" color="teal" noMargin id="section-punto-critico-title" className={styles.sectionTitle}>
                <AlertTriangle size={16} />
                <span>Punto Crítico Territorial</span>
              </Heading>
              {evento.puntoCritico && (
                <span className={styles.coordenadasPill}>
                  {evento.puntoCritico.codigo}
                </span>
              )}
            </div>

            {evento.puntoCritico ? (
              <div className={styles.infoGrid}>
                <div className={styles.infoFieldFull}>
                  <span className={styles.label}>Nombre Oficial</span>
                  <span className={styles.value}>{evento.puntoCritico.nombre}</span>
                </div>

                <div className={styles.infoField}>
                  <span className={styles.label}>Tipo de Riesgo</span>
                  <span className={styles.value}>
                    {evento.puntoCritico.tipoRiesgo
                      ? formatearTipologia(evento.puntoCritico.tipoRiesgo)
                      : 'No especificado'}
                  </span>
                </div>

                <div className={styles.infoField}>
                  <span className={styles.label}>Nivel de Prioridad</span>
                  <span className={styles.value}>
                    {formatearPrioridad(evento.puntoCritico.prioridad, 'Media')}
                  </span>
                </div>

                {evento.puntoCritico.descripcion && (
                  <div className={styles.infoFieldFull}>
                    <span className={styles.label}>Descripción de Vulnerabilidad</span>
                    <span className={styles.value}>{evento.puntoCritico.descripcion}</span>
                  </div>
                )}
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div className={styles.alertaFallback}>
                  <MapPin size={16} style={{ flexShrink: 0 }} />
                  <span>
                    <strong>Evento con coordenadas libres:</strong> Esta operación preventiva no fue asociada a un punto crítico formal del catálogo municipal.
                  </span>
                </div>

                <div className={styles.infoGrid}>
                  <div className={styles.infoField}>
                    <span className={styles.label}>Sector Referencial</span>
                    <span className={styles.value}>{evento.sector || 'Sin sector especificado'}</span>
                  </div>

                  <div className={styles.infoField}>
                    <span className={styles.label}>Dirección en Terreno</span>
                    <span className={styles.value}>{evento.direccionTexto || 'Sin dirección de referencia'}</span>
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* Sección 2: Georreferenciación y Cartografía PostGIS */}
          <section className={styles.section} aria-labelledby="section-geo-title">
            <div className={styles.sectionHeader}>
              <Heading as="h3" variant="h5" color="teal" noMargin id="section-geo-title" className={styles.sectionTitle}>
                <MapPin size={16} />
                <span>Georreferenciación PostGIS (EPSG:4326)</span>
              </Heading>
              <span className={styles.coordenadasPill}>
                {latitudFinal.toFixed(4)}, {longitudFinal.toFixed(4)}
              </span>
            </div>

            <div className={styles.infoGrid}>
              <div className={styles.infoField}>
                <span className={styles.label}>Cuadrante</span>
                <span className={styles.value}>{evento.cuadrante?.nombre || 'Sin cuadrante'}</span>
              </div>

              <div className={styles.infoField}>
                <span className={styles.label}>Geometría PostGIS</span>
                <span className={styles.value}>
                  {ubicacionGeoJsonFinal?.type || 'Point'} WGS84 ({origenCoordenadas})
                </span>
              </div>
            </div>

            {/* Mini-mapa interactivo en modo lectura */}
            <div className={styles.mapContainer}>
              <LocationPickerMap
                latitud={latitudFinal}
                longitud={longitudFinal}
                readOnly={true}
                height="220px"
                ariaLabel={`Ubicación geográfica del evento preventivo ${evento.codigo}`}
              />
            </div>
          </section>

          {/* Sección 3: Misión y Unidad Operativa a Cargo */}
          <section className={styles.section} aria-labelledby="section-mision-title">
            <div className={styles.sectionHeader}>
              <Heading as="h3" variant="h5" color="teal" noMargin id="section-mision-title" className={styles.sectionTitle}>
                <Compass size={16} />
                <span>Misión y Despacho Operativo</span>
              </Heading>
              {evento.mision && (
                <span className={styles.coordenadasPill}>
                  {evento.mision.codigo}
                </span>
              )}
            </div>

            {evento.mision ? (
              <div className={styles.infoGrid}>
                <div className={styles.infoFieldFull}>
                  <span className={styles.label}>Título de la Misión</span>
                  <span className={styles.value}>{evento.mision.titulo}</span>
                </div>

                <div className={styles.infoField}>
                  <span className={styles.label}>Tipo de Misión</span>
                  <span className={styles.value}>{formatearTipoMision(evento.mision.tipoMision)}</span>
                </div>

                <div className={styles.infoField}>
                  <span className={styles.label}>Estado de la Misión</span>
                  <span className={styles.value}>{formatearEstado(evento.mision.estado)}</span>
                </div>

                <div className={styles.infoField}>
                  <span className={styles.label}>Fecha Inicio</span>
                  <span className={styles.value}>{formatearFecha(evento.mision.fechaInicio)}</span>
                </div>

                <div className={styles.infoField}>
                  <span className={styles.label}>Fecha Cierre</span>
                  <span className={styles.value}>{formatearFecha(evento.mision.fechaCierre)}</span>
                </div>
              </div>
            ) : (
              <span className={styles.sinAsignar}>
                No se ha generado una misión operativa formal para este evento.
              </span>
            )}

            {/* Unidad Asignada (Patrulla / Cuadrilla) */}
            <div style={{ marginTop: '8px', borderTop: '1px solid var(--border-color-neutral, #DFE3E8)', paddingTop: '8px' }}>
              <span className={styles.label}>Unidad Asignada en Terreno</span>
              {evento.cuadrilla ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
                  <Users size={16} color="var(--color-primary-teal, #1B6F7D)" />
                  <div>
                    <span style={{ fontWeight: 600 }}>{evento.cuadrilla.nombre}</span>
                    <span style={{ fontSize: '12px', color: 'var(--color-text-muted, #5F676E)', marginLeft: '6px' }}>
                      (Cuadrilla • {formatearEstado(evento.cuadrilla.estado)})
                    </span>
                  </div>
                </div>
              ) : evento.patrulla ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
                  <Truck size={16} color="var(--color-primary-teal, #1B6F7D)" />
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
          </section>

          {/* Sección 4: Recursos Logísticos Asignados */}
          {recursosConsolidados.length > 0 && (
            <section className={styles.section} aria-labelledby="section-recursos-title">
              <div className={styles.sectionHeader}>
                <Heading as="h3" variant="h5" color="teal" noMargin id="section-recursos-title" className={styles.sectionTitle}>
                  <Package size={16} />
                  <span>Recursos Asignados ({recursosConsolidados.length})</span>
                </Heading>
              </div>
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
                    <span style={{ color: 'var(--color-primary-teal, #1B6F7D)', fontWeight: 700 }}>
                      {rec.cantidadAsignada} {rec.cantidadAsignada === 1 ? 'unidad' : 'unidades'}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Sección 5: Vinculación a Evento ATP */}
          <section className={styles.section} aria-labelledby="section-evento-atp-title">
            {evento.id && (
              <VinculoEventoAtpPanel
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
          </section>

          {/* Sección 5b: Conclusión Formal del Evento Preventivo (H78) */}
          {evento.estado === 'COMPLETADA' &&
            (evento.observacionesCierre || evento.fechaCierre) && (
              <section className={styles.section} aria-labelledby="section-cierre-prevencion-title">
                <div className={styles.sectionHeader}>
                  <Heading
                    as="h3"
                    variant="h5"
                    color="teal"
                    noMargin
                    id="section-cierre-prevencion-title"
                    className={styles.sectionTitle}
                  >
                    <FileCheck2 size={16} />
                    <span>Conclusión Formal de la Mitigación</span>
                  </Heading>
                  {evento.fechaCierre && (
                    <span className={styles.coordenadasPill}>
                      {formatearFecha(evento.fechaCierre)}
                    </span>
                  )}
                </div>

                {evento.observacionesCierre && (
                  <div className={styles.infoFieldFull}>
                    <span className={styles.label}>Resumen de Obras Concluidas</span>
                    <span className={styles.value} style={{ lineHeight: 1.5 }}>
                      {evento.observacionesCierre}
                    </span>
                  </div>
                )}

                <div className={styles.infoGrid}>
                  <div className={styles.infoField}>
                    <span className={styles.label}>Fecha de Cierre</span>
                    <span className={styles.value}>{formatearFecha(evento.fechaCierre)}</span>
                  </div>
                  <div className={styles.infoField}>
                    <span className={styles.label}>Cerrado Por</span>
                    <span className={styles.value}>
                      {evento.cerradoPorId ? 'Encargado de Operaciones' : '—'}
                    </span>
                  </div>
                </div>
              </section>
            )}

          {/* Sección 6: Instrucciones y Trazabilidad */}
          <section className={styles.section} aria-labelledby="section-trazabilidad-title">
            <div className={styles.sectionHeader}>
              <Heading as="h3" variant="h5" color="teal" noMargin id="section-trazabilidad-title" className={styles.sectionTitle}>
                <Calendar size={16} />
                <span>Instrucciones y Trazabilidad</span>
              </Heading>
            </div>

            {evento.descripcion && (
              <div className={styles.infoFieldFull}>
                <span className={styles.label}>Instrucciones de Mitigación</span>
                <span className={styles.value} style={{ lineHeight: 1.5 }}>
                  {evento.descripcion}
                </span>
              </div>
            )}

            <div className={styles.infoGrid} style={{ marginTop: '4px' }}>
              <div className={styles.infoField}>
                <span className={styles.label}>Fecha Estimada de Fin</span>
                <span className={styles.value}>{formatearFecha(evento.fechaEstimadaFin)}</span>
              </div>

              <div className={styles.infoField}>
                <span className={styles.label}>Fecha de Creación</span>
                <span className={styles.value}>{formatearFecha(evento.creadoEn)}</span>
              </div>

              <div className={styles.infoField}>
                <span className={styles.label}>Última Actualización</span>
                <span className={styles.value}>{formatearFecha(evento.actualizadoEn)}</span>
              </div>

              <div className={styles.infoField}>
                <span className={styles.label}>Última Edición Por</span>
                <span className={styles.value} style={{ fontFamily: evento.actualizadoPorId ? 'monospace' : undefined, fontSize: evento.actualizadoPorId ? '12px' : undefined }}>
                  {evento.actualizadoPorId || '—'}
                </span>
              </div>
            </div>
          </section>
        </div>
      </aside>
      </div>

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
