'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import {
  AlertTriangle,
  ClipboardCheck,
  Clock,
  Eye,
  FileText,
  Hash,
  HeartHandshake,
  History,
  Loader2,
  MapPin,
  RefreshCw,
  Shield,
  UserRound,
  X,
} from 'lucide-react';
import Button from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import Heading from '@/components/ui/Heading';
import InlineNotice from '@/components/ui/InlineNotice';
import { DrawerSectionHeader } from '@/components/mando/drawer/DrawerSectionHeader';
import { IncidenteBitacoraSection } from '@/components/mando/drawer/IncidenteBitacoraSection';
import { IncidenteEvidenciasSection } from '@/components/mando/drawer/IncidenteEvidenciasSection';
import { IncidenteRecursosSection } from '@/components/mando/drawer/IncidenteRecursosSection';
import {
  incidentesService,
  type IncidenteDetalle,
  type IncidenteResumen,
} from '@/services/incidentesService';
import { normalizarNombreDelegacion } from '@/services/catalogosService';
import {
  obtenerVarianteChipDictamen,
  obtenerVarianteChipEstadoIncidente,
  obtenerVarianteChipEstadoMision,
  obtenerVarianteChipEstadoTerreno,
  obtenerVarianteChipPrioridad,
} from '@/lib/utils/chipVariants';
import {
  formatearCantidadMaterial,
  formatearDictamenTerreno,
  formatearEstado,
  formatearEstadoTerreno,
  formatearFuenteOrigen,
  formatearHorasHombre,
  formatearNombrePatrulla,
  formatearPrioridad,
  formatearTipoMision,
  formatearTipologia,
  normalizarMaterialesConsumidos,
} from '@/lib/utils/estadoUtils';
import {
  calcularTiempoTranscurridoIncidente,
  esEstadoIncidenteCerrado,
  formatearFechaHoraChile,
} from '@/lib/utils/timeUtils';
import styles from './IncidentesSupervisor.module.css';

const DynamicIncidenteMiniMapa = dynamic(
  () => import('@/components/mando/drawer/IncidenteMiniMapa'),
  {
    ssr: false,
    loading: () => (
      <div
        style={{
          height: '220px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: 'var(--color-bg-light, #ECEFF3)',
          color: 'var(--color-text-muted, #5F676E)',
          fontSize: '0.8125rem',
          border: '1px solid var(--border-color-neutral-dark, #CCD2D9)',
        }}
      >
        Cargando mapa de solo lectura...
      </div>
    ),
  }
);

export interface SupervisorIncidenteDrawerProps {
  incidenteResumen: IncidenteResumen | null;
  ahoraMs?: number;
  onCerrar: () => void;
}

export const SupervisorIncidenteDrawer: React.FC<SupervisorIncidenteDrawerProps> = ({
  incidenteResumen,
  ahoraMs,
  onCerrar,
}) => {
  const [estadoDetalle, setEstadoDetalle] = useState<{
    id: string | null;
    detalle: IncidenteDetalle | null;
    error: string | null;
    retrySeq: number;
  }>({
    id: null,
    detalle: null,
    error: null,
    retrySeq: 0,
  });
  const [retrySeq, setRetrySeq] = useState<number>(0);
  const requestSeqRef = useRef<number>(0);

  const incidenteId = incidenteResumen?.id ?? null;

  // Cargar detalle completo GET /api/incidentes/{id}
  useEffect(() => {
    if (!incidenteId) {
      return;
    }

    const seq = ++requestSeqRef.current;
    let activo = true;

    void Promise.resolve()
      .then(() => incidentesService.obtenerDetalle(incidenteId))
      .then((res) => {
        if (!activo || seq !== requestSeqRef.current) return;
        if (res.exito && res.datos) {
          setEstadoDetalle({
            id: incidenteId,
            detalle: res.datos,
            error: null,
            retrySeq,
          });
        } else {
          setEstadoDetalle({
            id: incidenteId,
            detalle: null,
            error: res.mensaje || 'No fue posible cargar el detalle del incidente.',
            retrySeq,
          });
        }
      });

    return () => {
      activo = false;
    };
  }, [incidenteId, retrySeq]);

  const estaResueltoParaActual =
    Boolean(incidenteId) &&
    estadoDetalle.id === incidenteId &&
    estadoDetalle.retrySeq === retrySeq;
  const cargando = Boolean(incidenteId) && !estaResueltoParaActual;
  const detalle = estaResueltoParaActual ? estadoDetalle.detalle : null;
  const error = estaResueltoParaActual ? estadoDetalle.error : null;

  // Cierre accesible por tecla Escape y enfoque inicial
  useEffect(() => {
    if (!incidenteId) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCerrar();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [incidenteId, onCerrar]);

  const bitacoraOrdenada = useMemo(() => {
    if (!detalle?.bitacoraHitos || detalle.bitacoraHitos.length === 0) {
      return [];
    }
    return [...detalle.bitacoraHitos].sort((a, b) => {
      const tA = Date.parse(a.creadoEn);
      const tB = Date.parse(b.creadoEn);
      if (Number.isNaN(tA) || Number.isNaN(tB)) return 0;
      return tA - tB;
    });
  }, [detalle]);

  const reportesTerreno = useMemo(() => {
    if (!detalle?.reportesEvaluacionTerreno) return [];
    return [...detalle.reportesEvaluacionTerreno].sort((a, b) => {
      const tA = Date.parse(a.creadoEn);
      const tB = Date.parse(b.creadoEn);
      if (Number.isNaN(tA) || Number.isNaN(tB)) return 0;
      return tB - tA;
    });
  }, [detalle]);

  const materialesUltimoReporte = useMemo(
    () => normalizarMaterialesConsumidos(detalle?.ultimoReporte?.materialesConsumidos),
    [detalle]
  );

  if (!incidenteResumen) {
    return null;
  }

  const codigoMostrado = detalle?.codigo || incidenteResumen.codigo;
  const codigoSeguimiento = detalle?.codigoSeguimiento || incidenteResumen.codigoSeguimiento;
  const estadoActual = detalle?.estado || incidenteResumen.estado;
  const prioridadActual = detalle?.prioridad || incidenteResumen.prioridad;
  const tipoActual = detalle?.tipoAfectacion || incidenteResumen.tipoAfectacion;
  const delegacionNombre = detalle?.delegacion?.nombre
    ? normalizarNombreDelegacion(detalle.delegacion.nombre)
    : incidenteResumen.delegacionNombre
      ? normalizarNombreDelegacion(incidenteResumen.delegacionNombre)
      : 'Sin asignar';

  const tiempoTranscurrido = calcularTiempoTranscurridoIncidente(
    {
      estado: estadoActual,
      creadoEn: detalle?.creadoEn || incidenteResumen.creadoEn,
      fechaCierre: detalle?.fechaCierre ?? incidenteResumen.fechaCierre,
      actualizadoEn: detalle?.actualizadoEn || incidenteResumen.actualizadoEn,
    },
    ahoraMs
  );

  const latitud = detalle?.latitud ?? incidenteResumen.latitud;
  const longitud = detalle?.longitud ?? incidenteResumen.longitud;
  const tieneCoordenadasValidas =
    typeof latitud === 'number' &&
    typeof longitud === 'number' &&
    Number.isFinite(latitud) &&
    Number.isFinite(longitud);

  const esCerrado = esEstadoIncidenteCerrado(estadoActual);
  const mostrarSeccionReporteTecnico = Boolean(
    esCerrado ||
      detalle?.ultimoReporte ||
      detalle?.estadoTerrenoFinal ||
      detalle?.horasHombreRegistradas != null ||
      detalle?.dictamenTerreno ||
      detalle?.motivoNoAbordable ||
      reportesTerreno.length > 0
  );

  return (
    <div
      className={styles.drawerBackdrop}
      data-testid="supervisor-incidente-drawer-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onCerrar();
        }
      }}
    >
      <aside
        className={styles.drawerPanel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="supervisor-drawer-titulo"
        data-testid="supervisor-incidente-drawer"
      >
        {/* Cabecera fija */}
        <header className={styles.drawerHeader}>
          <div className={styles.drawerHeaderMain}>
            <div className={styles.drawerTitleRow}>
              <span className={styles.drawerEyebrow}>
                <Hash size={12} aria-hidden="true" />
                <span>Incidente</span>
              </span>
              <Heading
                as="h2"
                variant="h3"
                color="white"
                noMargin
                id="supervisor-drawer-titulo"
                data-testid="supervisor-drawer-codigo"
              >
                {codigoMostrado}
              </Heading>
              <Chip variant="solid-teal" size="sm" icon={<Eye size={12} />}>
                Solo lectura
              </Chip>
            </div>

            <div className={styles.drawerBadges}>
              <Chip variant={obtenerVarianteChipEstadoIncidente(estadoActual)} size="sm">
                Estado: {formatearEstado(estadoActual)}
              </Chip>
              <Chip variant={obtenerVarianteChipPrioridad(prioridadActual)} size="sm">
                Prioridad: {formatearPrioridad(prioridadActual)}
              </Chip>
              {detalle?.requiereAsistenciaSocial && (
                <Chip variant="warning" size="sm">
                  Requiere FIBE
                </Chip>
              )}
            </div>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            className={styles.drawerCloseBtn}
            onClick={onCerrar}
            aria-label="Cerrar panel de detalle del incidente"
            data-testid="btn-cerrar-drawer-supervisor"
          >
            <X size={20} aria-hidden="true" />
          </Button>
        </header>

        {/* Cuerpo scrollable */}
        <div className={styles.drawerBody}>
          {cargando ? (
            <div className={styles.loadingBox} role="status" aria-live="polite" data-testid="drawer-cargando">
              <Loader2 size={24} className={styles.spinner} aria-hidden="true" />
              <span>Cargando detalle completo del incidente {codigoMostrado}...</span>
            </div>
          ) : error ? (
            <div className={styles.drawerCard} data-testid="drawer-error">
              <InlineNotice variant="error" title="Error al cargar el detalle">
                {error}
              </InlineNotice>
              <div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  icon={<RefreshCw size={14} />}
                  onClick={() => setRetrySeq((s) => s + 1)}
                >
                  Reintentar
                </Button>
              </div>
            </div>
          ) : detalle ? (
            <>
              {/* 1. Resumen General */}
              <section className={styles.drawerCard} aria-label="Resumen general del incidente">
                <DrawerSectionHeader
                  icono={<FileText size={16} />}
                  titulo="Resumen del Incidente"
                />
                <div className={styles.dataGrid}>
                  <div className={styles.dataField}>
                    <span className={styles.dataLabel}>Código / Folio</span>
                    <span className={styles.dataValue}>
                      <strong>{detalle.codigo}</strong>
                      {codigoSeguimiento ? ` (Seg. ${codigoSeguimiento})` : ''}
                    </span>
                  </div>
                  <div className={styles.dataField}>
                    <span className={styles.dataLabel}>Tipología del siniestro</span>
                    <span className={styles.dataValue}>{formatearTipologia(tipoActual)}</span>
                  </div>
                  <div className={styles.dataField}>
                    <span className={styles.dataLabel}>Delegación territorial</span>
                    <span className={styles.dataValue}>{delegacionNombre}</span>
                  </div>
                  <div className={styles.dataField}>
                    <span className={styles.dataLabel}>Canal de ingreso</span>
                    <span className={styles.dataValue}>
                      {formatearFuenteOrigen(detalle.fuenteOrigen)}
                    </span>
                  </div>
                  <div className={styles.dataField}>
                    <span className={styles.dataLabel}>Fecha y hora de creación</span>
                    <span className={styles.dataValue}>
                      {formatearFechaHoraChile(detalle.creadoEn)}
                    </span>
                  </div>
                  <div className={styles.dataField}>
                    <span className={styles.dataLabel}>
                      {tiempoTranscurrido.esCerrado ? 'Duración total al cierre' : 'Tiempo transcurrido'}
                    </span>
                    <span className={styles.dataValue} data-testid="drawer-tiempo-transcurrido">
                      <strong>{tiempoTranscurrido.texto}</strong>
                      {detalle.fechaCierre
                        ? ` · Cierre: ${formatearFechaHoraChile(detalle.fechaCierre)}`
                        : ''}
                    </span>
                  </div>
                  {typeof detalle.personasAfectadas === 'number' && (
                    <div className={styles.dataField}>
                      <span className={styles.dataLabel}>Personas afectadas</span>
                      <span className={styles.dataValue}>{detalle.personasAfectadas}</span>
                    </div>
                  )}
                  {detalle.descripcion && (
                    <div className={`${styles.dataField} ${styles.dataFieldFull}`}>
                      <span className={styles.dataLabel}>Descripción inicial</span>
                      <span className={styles.dataValue}>{detalle.descripcion}</span>
                    </div>
                  )}
                </div>
              </section>

              {/* 2. Ubicación Geográfica y Mapa de Solo Lectura */}
              <section
                className={styles.drawerCard}
                aria-label="Ubicación geográfica en mapa de solo lectura"
                data-testid="drawer-ubicacion-section"
              >
                <DrawerSectionHeader
                  icono={<MapPin size={16} />}
                  titulo="Ubicación Geográfica (Solo Lectura)"
                />
                <div className={styles.dataGrid}>
                  <div className={`${styles.dataField} ${styles.dataFieldFull}`}>
                    <span className={styles.dataLabel}>Dirección / Referencia</span>
                    <span className={styles.dataValue}>{detalle.direccion || 'No especificada'}</span>
                  </div>
                  <div className={styles.dataField}>
                    <span className={styles.dataLabel}>Delegación</span>
                    <span className={styles.dataValue}>
                      {delegacionNombre}
                      {detalle.delegacion?.descripcion ? ` — ${detalle.delegacion.descripcion}` : ''}
                    </span>
                  </div>
                  <div className={styles.dataField}>
                    <span className={styles.dataLabel}>Coordenadas GPS</span>
                    <span className={styles.dataValue}>
                      {tieneCoordenadasValidas
                        ? `${latitud.toFixed(5)}, ${longitud.toFixed(5)}`
                        : 'Sin coordenadas registradas'}
                    </span>
                  </div>
                </div>

                {tieneCoordenadasValidas && (
                  <div
                    className={styles.mapContainer}
                    data-testid="supervisor-mapa-solo-lectura"
                  >
                    <DynamicIncidenteMiniMapa
                      latitud={latitud}
                      longitud={longitud}
                      direccion={detalle.direccion || ''}
                      codigo={detalle.codigo}
                      prioridad={detalle.prioridad}
                    />
                  </div>
                )}
              </section>

              {/* 3. Reporte Técnico y Cierre */}
              {mostrarSeccionReporteTecnico && (
                <section
                  className={styles.drawerCard}
                  aria-label="Resumen del reporte técnico y cierre"
                  data-testid="drawer-reporte-tecnico-section"
                >
                  <DrawerSectionHeader
                    icono={<ClipboardCheck size={16} />}
                    titulo={esCerrado ? 'Resumen Técnico y Cierre' : 'Evaluación Técnica en Terreno'}
                  />

                  <div className={styles.dataGrid}>
                    {detalle.fechaCierre && (
                      <div className={styles.dataField}>
                        <span className={styles.dataLabel}>Fecha de cierre</span>
                        <span className={styles.dataValue}>
                          {formatearFechaHoraChile(detalle.fechaCierre)}
                        </span>
                      </div>
                    )}
                    {detalle.estadoTerrenoFinal && (
                      <div className={styles.dataField}>
                        <span className={styles.dataLabel}>Estado final del terreno</span>
                        <span className={styles.dataValue}>
                          <Chip
                            variant={obtenerVarianteChipEstadoTerreno(detalle.estadoTerrenoFinal)}
                            size="sm"
                          >
                            {formatearEstadoTerreno(detalle.estadoTerrenoFinal)}
                          </Chip>
                        </span>
                      </div>
                    )}
                    {typeof detalle.horasHombreRegistradas === 'number' && (
                      <div className={styles.dataField}>
                        <span className={styles.dataLabel}>Horas hombre registradas</span>
                        <span className={styles.dataValue}>
                          {formatearHorasHombre(detalle.horasHombreRegistradas)}
                        </span>
                      </div>
                    )}
                    {detalle.dictamenTerreno && (
                      <div className={styles.dataField}>
                        <span className={styles.dataLabel}>Dictamen de terreno</span>
                        <span className={styles.dataValue}>
                          <Chip
                            variant={obtenerVarianteChipDictamen(detalle.dictamenTerreno)}
                            size="sm"
                          >
                            {formatearDictamenTerreno(detalle.dictamenTerreno)}
                          </Chip>
                        </span>
                      </div>
                    )}
                  </div>

                  {detalle.motivoNoAbordable && (
                    <div className={styles.reportDangerBox} data-testid="drawer-motivo-no-abordable">
                      <span className={styles.dataLabel}>Motivo de No Abordable</span>
                      <span className={styles.dataValue}>{detalle.motivoNoAbordable}</span>
                    </div>
                  )}

                  {detalle.ultimoReporte && (
                    <div className={styles.reportHighlightBox} data-testid="drawer-ultimo-reporte">
                      <div className={styles.reportItemHeader}>
                        <strong style={{ fontSize: '0.85rem', color: 'var(--color-primary-teal-dark, #14505A)' }}>
                          {detalle.ultimoReporte.etiquetaReporte ||
                            (detalle.ultimoReporte.origen === 'RECLASIFICACION'
                              ? 'Reclasificación en Terreno'
                              : 'Último Reporte Técnico')}
                        </strong>
                        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                          {detalle.ultimoReporte.misionCodigo && (
                            <Chip variant="neutral" size="sm">
                              {detalle.ultimoReporte.misionCodigo}
                            </Chip>
                          )}
                          {detalle.ultimoReporte.esRectificacion && (
                            <Chip variant="warning" size="sm">
                              Rectificación
                            </Chip>
                          )}
                          {detalle.ultimoReporte.estadoTerreno && (
                            <Chip
                              variant={obtenerVarianteChipEstadoTerreno(
                                detalle.ultimoReporte.estadoTerreno
                              )}
                              size="sm"
                            >
                              {formatearEstadoTerreno(detalle.ultimoReporte.estadoTerreno)}
                            </Chip>
                          )}
                        </div>
                      </div>

                      <p style={{ margin: 0, fontSize: '0.8125rem', lineHeight: 1.5 }}>
                        {detalle.ultimoReporte.resumen}
                      </p>

                      <div className={styles.dataGrid}>
                        <div className={styles.dataField}>
                          <span className={styles.dataLabel}>Evaluador</span>
                          <span className={styles.dataValue}>
                            {detalle.ultimoReporte.evaluadorNombre || 'Personal de terreno'}
                          </span>
                        </div>
                        <div className={styles.dataField}>
                          <span className={styles.dataLabel}>Fecha del reporte</span>
                          <span className={styles.dataValue}>
                            {formatearFechaHoraChile(detalle.ultimoReporte.creadoEn)}
                          </span>
                        </div>
                        {typeof detalle.ultimoReporte.horasHombre === 'number' && (
                          <div className={styles.dataField}>
                            <span className={styles.dataLabel}>Horas hombre del reporte</span>
                            <span className={styles.dataValue}>
                              {formatearHorasHombre(detalle.ultimoReporte.horasHombre)}
                            </span>
                          </div>
                        )}
                        {detalle.ultimoReporte.prioridadAsignada && (
                          <div className={styles.dataField}>
                            <span className={styles.dataLabel}>Prioridad asignada</span>
                            <span className={styles.dataValue}>
                              <Chip
                                variant={obtenerVarianteChipPrioridad(
                                  detalle.ultimoReporte.prioridadAsignada
                                )}
                                size="sm"
                              >
                                {formatearPrioridad(detalle.ultimoReporte.prioridadAsignada)}
                              </Chip>
                            </span>
                          </div>
                        )}
                      </div>

                      {materialesUltimoReporte.length > 0 && (
                        <div>
                          <span className={styles.dataLabel}>Materiales consumidos</span>
                          <ul className={styles.materialList}>
                            {materialesUltimoReporte.map((mat, idx) => (
                              <li key={`${mat.recursoId}-${idx}`}>
                                <strong>{mat.nombre || 'Recurso'}</strong>:{' '}
                                {formatearCantidadMaterial(mat.cantidad, mat.unidad)}
                                {mat.observacion ? ` (${mat.observacion})` : ''}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}

                  {reportesTerreno.length > 0 && (
                    <div className={styles.reportList} data-testid="drawer-historial-reportes">
                      <span className={styles.dataLabel}>
                        Historial de reportes de terreno ({reportesTerreno.length})
                      </span>
                      {reportesTerreno.map((rep) => (
                        <article key={rep.id} className={styles.reportItem}>
                          <div className={styles.reportItemHeader}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                              <Chip variant="teal" size="sm">
                                {rep.etiquetaReporte || `Reporte #${rep.versionReporte}`}
                              </Chip>
                              {rep.dictamen && (
                                <Chip variant={obtenerVarianteChipDictamen(rep.dictamen)} size="sm">
                                  {formatearDictamenTerreno(rep.dictamen)}
                                </Chip>
                              )}
                              {rep.estadoTerreno && (
                                <Chip
                                  variant={obtenerVarianteChipEstadoTerreno(rep.estadoTerreno)}
                                  size="sm"
                                >
                                  {formatearEstadoTerreno(rep.estadoTerreno)}
                                </Chip>
                              )}
                            </div>
                            <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted, #5F676E)' }}>
                              {formatearFechaHoraChile(rep.creadoEn)}
                            </span>
                          </div>

                          <p style={{ margin: 0, fontSize: '0.8125rem', lineHeight: 1.45 }}>
                            {rep.accionesRealizadas || rep.resumenTecnico || rep.observaciones}
                          </p>

                          {rep.danosEstimados && (
                            <span style={{ fontSize: '0.78rem', color: 'var(--color-text-muted, #5F676E)' }}>
                              Daños estimados: {rep.danosEstimados}
                            </span>
                          )}
                          <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted, #5F676E)' }}>
                            Evaluador: {rep.evaluador?.nombre || 'No registrado'}
                          </span>
                        </article>
                      ))}
                    </div>
                  )}
                </section>
              )}

              {/* 4. Bitácora Cronológica de Hitos */}
              <section className={styles.drawerCard} aria-label="Bitácora cronológica de hitos">
                {bitacoraOrdenada.length > 0 ? (
                  <IncidenteBitacoraSection bitacoraHitos={bitacoraOrdenada} />
                ) : (
                  <>
                    <DrawerSectionHeader
                      icono={<History size={16} />}
                      titulo="Bitácora Operativa del Incidente (0)"
                    />
                    <p
                      style={{
                        margin: 0,
                        fontSize: '0.8125rem',
                        color: 'var(--color-text-muted, #5F676E)',
                      }}
                    >
                      Aún no se registran hitos operativos en la bitácora de este incidente.
                    </p>
                  </>
                )}
              </section>

              {/* 5. Misiones Asociadas (Solo Lectura) */}
              {Array.isArray(detalle.misiones) && detalle.misiones.length > 0 && (
                <section
                  className={styles.drawerCard}
                  aria-label="Misiones asociadas en modo solo lectura"
                  data-testid="drawer-misiones-readonly"
                >
                  <DrawerSectionHeader
                    icono={<Shield size={16} />}
                    titulo={`Misiones Asociadas (${detalle.misiones.length})`}
                  />
                  <div className={styles.missionList}>
                    {detalle.misiones.map((mision) => (
                      <article key={mision.id} className={styles.missionItem}>
                        <div className={styles.missionTopRow}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                            <strong style={{ fontSize: '0.82rem', color: 'var(--color-primary-teal-dark, #14505A)' }}>
                              {mision.codigo}
                            </strong>
                            <Chip variant="neutral" size="sm">
                              {formatearTipoMision(mision.tipoMision)}
                            </Chip>
                          </div>
                          <Chip variant={obtenerVarianteChipEstadoMision(mision.estado)} size="sm">
                            {formatearEstado(mision.estado)}
                          </Chip>
                        </div>

                        <span style={{ fontSize: '0.8125rem', color: 'var(--color-text-dark, #2B2B2B)' }}>
                          {mision.titulo}
                        </span>

                        <div className={styles.dataGrid}>
                          <div className={styles.dataField}>
                            <span className={styles.dataLabel}>Unidad asignada</span>
                            <span className={styles.dataValue}>
                              {mision.cuadrilla?.nombre ||
                                (mision.patrulla
                                  ? formatearNombrePatrulla(mision.patrulla.nombre)
                                  : 'Sin unidad asignada')}
                            </span>
                          </div>
                          <div className={styles.dataField}>
                            <span className={styles.dataLabel}>Despacho</span>
                            <span className={styles.dataValue}>
                              {formatearFechaHoraChile(mision.creadoEn)}
                            </span>
                          </div>
                        </div>

                        {mision.justificacionRechazo && (
                          <div className={styles.reportDangerBox}>
                            <span className={styles.dataLabel}>
                              <AlertTriangle size={12} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
                              Motivo de rechazo
                            </span>
                            <span className={styles.dataValue}>{mision.justificacionRechazo}</span>
                          </div>
                        )}
                      </article>
                    ))}
                  </div>
                </section>
              )}

              {/* 6. Recursos Asociados (Solo Lectura) */}
              {Array.isArray(detalle.recursosAsociados) && detalle.recursosAsociados.length > 0 && (
                <section className={styles.drawerCard} aria-label="Recursos logísticos asociados">
                  <IncidenteRecursosSection recursos={detalle.recursosAsociados} />
                </section>
              )}

              {/* 7. Asistencia Social (FIBE) */}
              {detalle.eventoAsistenciaSocial && (
                <section className={styles.drawerCard} aria-label="Seguimiento de asistencia social FIBE">
                  <DrawerSectionHeader
                    icono={<HeartHandshake size={16} />}
                    titulo="Asistencia Social (DGRD — FIBE)"
                  />
                  <div className={styles.dataGrid}>
                    <div className={styles.dataField}>
                      <span className={styles.dataLabel}>Código evento social</span>
                      <span className={styles.dataValue}>
                        <strong>{detalle.eventoAsistenciaSocial.codigo}</strong>
                      </span>
                    </div>
                    <div className={styles.dataField}>
                      <span className={styles.dataLabel}>Estado</span>
                      <span className={styles.dataValue}>
                        <Chip variant="info" size="sm">
                          {formatearEstado(detalle.eventoAsistenciaSocial.estado)}
                        </Chip>
                      </span>
                    </div>
                    <div className={styles.dataField}>
                      <span className={styles.dataLabel}>Asistente social</span>
                      <span className={styles.dataValue}>
                        {detalle.eventoAsistenciaSocial.asistenteSocialNombre || 'Sin asignar'}
                      </span>
                    </div>
                    {detalle.eventoAsistenciaSocial.actualizadoEn && (
                      <div className={styles.dataField}>
                        <span className={styles.dataLabel}>Última actualización</span>
                        <span className={styles.dataValue}>
                          {formatearFechaHoraChile(detalle.eventoAsistenciaSocial.actualizadoEn)}
                        </span>
                      </div>
                    )}
                  </div>
                </section>
              )}

              {/* 8. Evidencias y Adjuntos */}
              {Array.isArray(detalle.adjuntos) && detalle.adjuntos.length > 0 && (
                <section className={styles.drawerCard} aria-label="Evidencias multimedia">
                  <IncidenteEvidenciasSection adjuntos={detalle.adjuntos} />
                </section>
              )}

              {/* 9. Informante y Responsables (respetando enmascaramiento PII del backend) */}
              <section
                className={styles.drawerCard}
                aria-label="Información del informante y responsables"
                data-testid="drawer-informante-section"
              >
                <DrawerSectionHeader
                  icono={<UserRound size={16} />}
                  titulo="Informante y Responsables"
                />
                <div className={styles.dataGrid}>
                  <div className={styles.dataField}>
                    <span className={styles.dataLabel}>Nombre informante</span>
                    <span className={styles.dataValue}>
                      {detalle.informante?.nombre || 'Anónimo / No registrado'}
                    </span>
                  </div>
                  <div className={styles.dataField}>
                    <span className={styles.dataLabel}>RUT informante</span>
                    <span className={styles.dataValue}>
                      {detalle.informante?.rut || 'No registrado'}
                    </span>
                  </div>
                  <div className={styles.dataField}>
                    <span className={styles.dataLabel}>Teléfono contacto</span>
                    <span className={styles.dataValue}>
                      {detalle.informante?.telefono || 'No registrado'}
                    </span>
                  </div>
                  <div className={styles.dataField}>
                    <span className={styles.dataLabel}>Registrado por</span>
                    <span className={styles.dataValue}>
                      {detalle.creadoPor?.nombre || 'Sistema / Portal Ciudadano'}
                    </span>
                  </div>
                  <div className={styles.dataField}>
                    <span className={styles.dataLabel}>Encargado asignado</span>
                    <span className={styles.dataValue}>
                      {detalle.encargado?.nombre || 'Sin encargado designado'}
                    </span>
                  </div>
                </div>
              </section>
            </>
          ) : null}
        </div>

        {/* Pie del drawer */}
        <footer className={styles.drawerFooter}>
          <span className={styles.drawerFooterNote}>
            <Clock size={14} aria-hidden="true" />
            <span>Vista informativa de solo lectura — sin acciones operativas</span>
          </span>
          <Button type="button" variant="outline" size="sm" onClick={onCerrar}>
            Cerrar detalle
          </Button>
        </footer>
      </aside>
    </div>
  );
};

export default SupervisorIncidenteDrawer;
