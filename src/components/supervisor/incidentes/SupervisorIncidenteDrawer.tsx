'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ClipboardCheck,
  Clock,
  Eye,
  FileText,
  Hash,
  History,
  Layers,
  Route,
  Shield,
} from 'lucide-react';
import { Chip } from '@/components/ui/Chip';
import {
  DetailDrawer,
  DetailSectionCard,
  DetailKeyValueGrid,
} from '@/components/common/drawer';
import { PageTabs, type PageTabItem } from '@/components/common/PageTabs';
import { IncidenteResumenSection } from '@/components/mando/drawer/IncidenteResumenSection';
import { IncidenteUbicacionSection } from '@/components/mando/drawer/IncidenteUbicacionSection';
import { IncidenteInformanteSection } from '@/components/mando/drawer/IncidenteInformanteSection';
import { IncidenteBitacoraSection } from '@/components/mando/drawer/IncidenteBitacoraSection';
import { IncidenteEvidenciasSection } from '@/components/mando/drawer/IncidenteEvidenciasSection';
import { IncidenteRecursosSection } from '@/components/mando/drawer/IncidenteRecursosSection';
import { IncidenteVinculacionesSection } from '@/components/mando/drawer/IncidenteVinculacionesSection';
import {
  incidentesService,
  type IncidenteDetalle,
  type IncidenteResumen,
} from '@/services/incidentesService';
import { normalizarNombreCuadrante } from '@/services/catalogosService';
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

type TabSupervisorId = 'resumen' | 'operacion' | 'historial' | 'vinculaciones';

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
  const [tabActiva, setTabActiva] = useState<TabSupervisorId>('resumen');
  const requestSeqRef = useRef<number>(0);

  const incidenteId = incidenteResumen?.id ?? null;

  useEffect(() => {
    queueMicrotask(() => {
      setTabActiva('resumen');
    });
  }, [incidenteId]);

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
      })
      .catch(() => {
        if (!activo || seq !== requestSeqRef.current) return;
        setEstadoDetalle({
          id: incidenteId,
          detalle: null,
          error: 'Error inesperado al consultar el detalle del incidente.',
          retrySeq,
        });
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
  const estadoActual = detalle?.estado || incidenteResumen.estado;
  const prioridadActual = detalle?.prioridad || incidenteResumen.prioridad;
  const tipoActual = detalle?.tipoAfectacion || incidenteResumen.tipoAfectacion;
  const cuadranteNombre = detalle?.cuadrante?.nombre
    ? normalizarNombreCuadrante(detalle.cuadrante.nombre)
    : incidenteResumen.cuadranteNombre
      ? normalizarNombreCuadrante(incidenteResumen.cuadranteNombre)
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

  const totalVinculos =
    (detalle?.eventoAtpId ? 1 : 0) + (detalle?.eventoAsistenciaSocial ? 1 : 0);

  const tabsSupervisor: ReadonlyArray<PageTabItem<TabSupervisorId>> = [
    {
      id: 'resumen',
      label: 'Resumen',
      icon: <FileText size={14} />,
    },
    {
      id: 'operacion',
      label: 'Operación',
      icon: <Route size={14} />,
      badge: detalle?.misiones?.length ?? 0,
    },
    {
      id: 'historial',
      label: 'Historial',
      icon: <History size={14} />,
      badge: (detalle?.adjuntos?.length ?? 0) + bitacoraOrdenada.length,
    },
    {
      id: 'vinculaciones',
      label: 'Vinculaciones',
      icon: <Layers size={14} />,
      badge: totalVinculos,
    },
  ];

  return (
    <DetailDrawer
      isOpen
      onClose={onCerrar}
      size="lg"
      entityLabel="Incidente"
      entityIcon={<Hash size={12} aria-hidden="true" />}
      title={codigoMostrado}
      subtitle={`${formatearTipologia(tipoActual)} · ${cuadranteNombre} · ${tiempoTranscurrido.texto}`}
      titleId="supervisor-drawer-titulo"
      testId="supervisor-incidente-drawer"
      backdropTestId="supervisor-incidente-drawer-backdrop"
      closeButtonTestId="btn-cerrar-drawer-supervisor"
      titleTestId="supervisor-drawer-codigo"
      closeButtonLabel="Cerrar panel de detalle del incidente"
      loading={cargando}
      loadingTestId="drawer-cargando"
      loadingText={`Cargando detalle completo del incidente ${codigoMostrado}...`}
      error={error}
      errorTestId="drawer-error"
      onRetry={() => setRetrySeq((s) => s + 1)}
      headerActions={
        <Chip variant="solid-teal" size="sm" icon={<Eye size={12} />}>
          Solo lectura
        </Chip>
      }
      headerBadges={
        <>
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
        </>
      }
      tabs={
        detalle ? (
          <PageTabs
            variant="compact"
            ariaLabel="Secciones del detalle del incidente en solo lectura"
            tabs={tabsSupervisor}
            activeTab={tabActiva}
            onChange={setTabActiva}
            testId="supervisor-drawer-tabs"
          />
        ) : undefined
      }
      footerNote={
        <>
          <Clock size={14} aria-hidden="true" />
          <span>Vista informativa de solo lectura — sin acciones operativas</span>
        </>
      }
    >
      {detalle && (
        <div
          role="tabpanel"
          aria-label={`Pestaña ${tabActiva}`}
          style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4, 16px)' }}
        >
          {tabActiva === 'resumen' && (
            <>
              <IncidenteResumenSection
                detalle={detalle}
                cuadranteNombre={cuadranteNombre}
                tiempoTranscurrido={tiempoTranscurrido}
              />

              <IncidenteUbicacionSection
                detalle={detalle}
                mapaAbiertoPorDefecto
                titulo="Ubicación Geográfica (Solo Lectura)"
                testId="drawer-ubicacion-section"
                mapContainerTestId="supervisor-mapa-solo-lectura"
              />

              {mostrarSeccionReporteTecnico && (
                <DetailSectionCard
                  title={esCerrado ? 'Resumen Técnico y Cierre' : 'Evaluación Técnica en Terreno'}
                  icon={<ClipboardCheck size={16} />}
                  testId="drawer-reporte-tecnico-section"
                >
                  <DetailKeyValueGrid
                    items={[
                      ...(detalle.fechaCierre
                        ? [
                            {
                              label: 'Fecha de cierre',
                              value: formatearFechaHoraChile(detalle.fechaCierre),
                            },
                          ]
                        : []),
                      ...(detalle.estadoTerrenoFinal
                        ? [
                            {
                              label: 'Estado final del terreno',
                              value: (
                                <Chip
                                  variant={obtenerVarianteChipEstadoTerreno(
                                    detalle.estadoTerrenoFinal
                                  )}
                                  size="sm"
                                >
                                  {formatearEstadoTerreno(detalle.estadoTerrenoFinal)}
                                </Chip>
                              ),
                            },
                          ]
                        : []),
                      ...(typeof detalle.horasHombreRegistradas === 'number'
                        ? [
                            {
                              label: 'Horas hombre registradas',
                              value: formatearHorasHombre(detalle.horasHombreRegistradas),
                            },
                          ]
                        : []),
                      ...(detalle.dictamenTerreno
                        ? [
                            {
                              label: 'Dictamen de terreno',
                              value: (
                                <Chip
                                  variant={obtenerVarianteChipDictamen(detalle.dictamenTerreno)}
                                  size="sm"
                                >
                                  {formatearDictamenTerreno(detalle.dictamenTerreno)}
                                </Chip>
                              ),
                            },
                          ]
                        : []),
                    ]}
                  />

                  {detalle.motivoNoAbordable && (
                    <div
                      className={styles.reportDangerBox}
                      data-testid="drawer-motivo-no-abordable"
                    >
                      <span className={styles.dataLabel}>Motivo de No Abordable</span>
                      <span className={styles.dataValue}>{detalle.motivoNoAbordable}</span>
                    </div>
                  )}

                  {detalle.ultimoReporte && (
                    <div
                      className={styles.reportHighlightBox}
                      data-testid="drawer-ultimo-reporte"
                    >
                      <div className={styles.reportItemHeader}>
                        <strong className={styles.reportHeaderTitle}>
                          {detalle.ultimoReporte.etiquetaReporte ||
                            (detalle.ultimoReporte.origen === 'RECLASIFICACION'
                              ? 'Reclasificación en Terreno'
                              : 'Último Reporte Técnico')}
                        </strong>
                        <div className={styles.chipGroupInline}>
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

                      <p className={styles.reportBodyText}>{detalle.ultimoReporte.resumen}</p>

                      <DetailKeyValueGrid
                        items={[
                          {
                            label: 'Evaluador',
                            value:
                              detalle.ultimoReporte.evaluadorNombre || 'Personal de terreno',
                          },
                          {
                            label: 'Fecha del reporte',
                            value: formatearFechaHoraChile(detalle.ultimoReporte.creadoEn),
                          },
                          ...(typeof detalle.ultimoReporte.horasHombre === 'number'
                            ? [
                                {
                                  label: 'Horas hombre del reporte',
                                  value: formatearHorasHombre(
                                    detalle.ultimoReporte.horasHombre
                                  ),
                                },
                              ]
                            : []),
                          ...(detalle.ultimoReporte.prioridadAsignada
                            ? [
                                {
                                  label: 'Prioridad asignada',
                                  value: (
                                    <Chip
                                      variant={obtenerVarianteChipPrioridad(
                                        detalle.ultimoReporte.prioridadAsignada
                                      )}
                                      size="sm"
                                    >
                                      {formatearPrioridad(
                                        detalle.ultimoReporte.prioridadAsignada
                                      )}
                                    </Chip>
                                  ),
                                },
                              ]
                            : []),
                        ]}
                      />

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
                    <div
                      className={styles.reportList}
                      data-testid="drawer-historial-reportes"
                    >
                      <span className={styles.dataLabel}>
                        Historial de reportes de terreno ({reportesTerreno.length})
                      </span>
                      {reportesTerreno.map((rep) => (
                        <article key={rep.id} className={styles.reportItem}>
                          <div className={styles.reportItemHeader}>
                            <div className={styles.chipGroupInline}>
                              <Chip variant="teal" size="sm">
                                {rep.etiquetaReporte || `Reporte #${rep.versionReporte}`}
                              </Chip>
                              {rep.dictamen && (
                                <Chip
                                  variant={obtenerVarianteChipDictamen(rep.dictamen)}
                                  size="sm"
                                >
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
                            <span className={styles.reportTimestamp}>
                              {formatearFechaHoraChile(rep.creadoEn)}
                            </span>
                          </div>

                          <p className={styles.reportBodyText}>
                            {rep.accionesRealizadas || rep.resumenTecnico || rep.observaciones}
                          </p>

                          {rep.danosEstimados && (
                            <span className={styles.reportMetaText}>
                              Daños estimados: {rep.danosEstimados}
                            </span>
                          )}
                          <span className={styles.reportMetaText}>
                            Evaluador: {rep.evaluador?.nombre || 'No registrado'}
                          </span>
                        </article>
                      ))}
                    </div>
                  )}
                </DetailSectionCard>
              )}

              <IncidenteInformanteSection
                detalle={detalle}
                titulo="Informante y Responsables"
                mostrarRut
                testId="drawer-informante-section"
              />
            </>
          )}

          {tabActiva === 'operacion' && (
            <>
              <DetailSectionCard
                title="Misiones Asociadas"
                icon={<Shield size={16} />}
                badge={detalle.misiones?.length ?? 0}
                testId="drawer-misiones-readonly"
              >
                {Array.isArray(detalle.misiones) && detalle.misiones.length > 0 ? (
                  <div className={styles.missionList}>
                    {detalle.misiones.map((mision) => (
                      <article key={mision.id} className={styles.missionItem}>
                        <div className={styles.missionTopRow}>
                          <div className={styles.chipGroupInline}>
                            <strong className={styles.missionCode}>{mision.codigo}</strong>
                            <Chip variant="neutral" size="sm">
                              {formatearTipoMision(mision.tipoMision)}
                            </Chip>
                          </div>
                          <Chip
                            variant={obtenerVarianteChipEstadoMision(mision.estado)}
                            size="sm"
                          >
                            {formatearEstado(mision.estado)}
                          </Chip>
                        </div>

                        <span className={styles.missionTitle}>{mision.titulo}</span>

                        <DetailKeyValueGrid
                          items={[
                            {
                              label: 'Unidad asignada',
                              value:
                                mision.cuadrilla?.nombre ||
                                (mision.patrulla
                                  ? formatearNombrePatrulla(mision.patrulla.nombre)
                                  : 'Sin unidad asignada'),
                            },
                            {
                              label: 'Despacho',
                              value: formatearFechaHoraChile(mision.creadoEn),
                            },
                          ]}
                        />

                        {mision.justificacionRechazo && (
                          <div className={styles.reportDangerBox}>
                            <span className={styles.dataLabel}>
                              <AlertTriangle
                                size={12}
                                className={styles.inlineIcon}
                                aria-hidden="true"
                              />
                              Motivo de rechazo
                            </span>
                            <span className={styles.dataValue}>
                              {mision.justificacionRechazo}
                            </span>
                          </div>
                        )}
                      </article>
                    ))}
                  </div>
                ) : (
                  <p className={styles.emptyNoteText}>
                    No se han despachado misiones operativas para este incidente.
                  </p>
                )}
              </DetailSectionCard>

              {Array.isArray(detalle.recursosAsociados) &&
                detalle.recursosAsociados.length > 0 && (
                  <IncidenteRecursosSection recursos={detalle.recursosAsociados} />
                )}
            </>
          )}

          {tabActiva === 'historial' && (
            <>
              <IncidenteEvidenciasSection
                adjuntos={detalle.adjuntos}
                mostrarSiVacio
              />
              <IncidenteBitacoraSection
                bitacoraHitos={bitacoraOrdenada}
                mostrarSiVacio
                limiteInicial={10}
              />
            </>
          )}

          {tabActiva === 'vinculaciones' && (
            <IncidenteVinculacionesSection detalle={detalle} readOnly />
          )}
        </div>
      )}
    </DetailDrawer>
  );
};

export default SupervisorIncidenteDrawer;
