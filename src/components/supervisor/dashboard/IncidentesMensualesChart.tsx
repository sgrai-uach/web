'use client';

import React, { useMemo, useState } from 'react';
import { BarChart3, Calendar, Inbox } from 'lucide-react';
import Heading from '@/components/ui/Heading';
import EmptyState from '@/components/common/EmptyState';
import Button from '@/components/ui/Button';
import { useContainerSize } from '@/hooks/useContainerSize';
import {
  CONFIG_ESTADOS_INCIDENTE,
  ModoGraficoMensualEnum,
  ORDEN_ESTADOS_INCIDENTE,
  PALETA_INSTITUCIONAL_SERIES,
} from '@/lib/constants/dashboardEnums';
import { pluralizar, type IncidenteMensualItem } from '@/types/dashboard';
import styles from './DashboardEstadistico.module.css';

export interface IncidentesMensualesChartProps {
  meses: IncidenteMensualItem[];
  estadoSeleccionado?: string;
  onSeleccionarEstado?: (estado: string) => void;
  onCambiarATrimestre?: () => void;
  onLimpiarFiltros?: () => void;
}

interface TooltipMensual {
  titulo: string;
  detalle: string;
}

interface SerieTipologiaMensual {
  clave: string;
  tipologia: string;
  color: string;
}

const CLAVE_OTRAS_TIPOLOGIAS = '__OTRAS__';

function normalizarClaveTipologia(valor: string): string {
  return valor.trim().toLocaleLowerCase('es');
}

export const IncidentesMensualesChart: React.FC<IncidentesMensualesChartProps> = ({
  meses,
  estadoSeleccionado = '',
  onSeleccionarEstado,
  onCambiarATrimestre,
  onLimpiarFiltros,
}) => {
  const [modo, setModo] = useState<ModoGraficoMensualEnum>(ModoGraficoMensualEnum.ESTADO);
  const [tooltip, setTooltip] = useState<TooltipMensual | null>(null);
  const { ref: containerRef, size } = useContainerSize(540, 230);

  const totalPeriodo = useMemo(
    () => meses.reduce((acc, m) => acc + m.total, 0),
    [meses]
  );

  // Consolidar tipologías duplicadas por mes y calcular Top 5 + "Otras"
  const {
    tipologiasPorMesConsolidado,
    seriesTipologia,
  } = useMemo(() => {
    const mapaMeses = new Map<
      string,
      Array<{ clave: string; tipologia: string; cantidad: number }>
    >();
    const conteoGlobal = new Map<string, { tipologia: string; total: number }>();

    for (const mes of meses) {
      const mapaMes = new Map<string, { clave: string; tipologia: string; cantidad: number }>();
      for (const item of mes.porTipologia) {
        const nombre = item.tipologia.trim() || 'Sin tipología';
        const clave = normalizarClaveTipologia(nombre);
        const prevMes = mapaMes.get(clave);
        if (prevMes) {
          prevMes.cantidad += item.cantidad;
        } else {
          mapaMes.set(clave, { clave, tipologia: nombre, cantidad: item.cantidad });
        }

        const prevGlobal = conteoGlobal.get(clave);
        if (prevGlobal) {
          prevGlobal.total += item.cantidad;
        } else {
          conteoGlobal.set(clave, { tipologia: nombre, total: item.cantidad });
        }
      }
      const listaMes = Array.from(mapaMes.values()).sort(
        (a, b) => b.cantidad - a.cantidad || a.tipologia.localeCompare(b.tipologia, 'es')
      );
      mapaMeses.set(mes.mes, listaMes);
    }

    const top5: SerieTipologiaMensual[] = Array.from(conteoGlobal.entries())
      .sort(
        (a, b) =>
          b[1].total - a[1].total || a[1].tipologia.localeCompare(b[1].tipologia, 'es')
      )
      .slice(0, 5)
      .map(([clave, info], idx) => ({
        clave,
        tipologia: info.tipologia,
        color: PALETA_INSTITUCIONAL_SERIES[idx % 5],
      }));

    const clavesTop5 = new Set(top5.map((t) => t.clave));
    let requiereOtras = false;
    for (const mes of meses) {
      const itemsMes = mapaMeses.get(mes.mes) ?? [];
      let sumaTop5Mes = 0;
      let sumaFueraTop5Mes = 0;
      for (const item of itemsMes) {
        if (clavesTop5.has(item.clave)) {
          sumaTop5Mes += item.cantidad;
        } else {
          sumaFueraTop5Mes += item.cantidad;
        }
      }
      const remanente = Math.max(sumaFueraTop5Mes, Math.max(0, mes.total - sumaTop5Mes));
      if (remanente > 0) {
        requiereOtras = true;
        break;
      }
    }

    const series: SerieTipologiaMensual[] = requiereOtras
      ? [
          ...top5,
          {
            clave: CLAVE_OTRAS_TIPOLOGIAS,
            tipologia: 'Otras',
            color: PALETA_INSTITUCIONAL_SERIES[5],
          },
        ]
      : top5;

    return {
      tipologiasPorMesConsolidado: mapaMeses,
      seriesTipologia: series,
    };
  }, [meses]);

  if (meses.length === 0 || totalPeriodo === 0) {
    return (
      <article className={styles.panelCard}>
        <div className={styles.panelHeader}>
          <div className={styles.panelTitleGroup}>
            <div className={styles.panelTitleRow}>
              <BarChart3 size={18} color="var(--color-primary-teal, #1B6F7D)" aria-hidden="true" />
              <Heading as="h2" variant="h4" color="teal-dark" noMargin>
                Incidentes Mensuales
              </Heading>
            </div>
            <p className={styles.panelSubtitle}>
              Evolución mensual agrupada por estado o tipología
            </p>
          </div>
        </div>
        <EmptyState
          icon={<Inbox size={28} />}
          title="Sin incidentes en el período"
          description="No existen incidentes registrados para el rango de fechas o filtros seleccionados."
          action={
            onLimpiarFiltros ? (
              <Button variant="outline" size="sm" onClick={onLimpiarFiltros}>
                Limpiar Filtros
              </Button>
            ) : undefined
          }
        />
      </article>
    );
  }

  const esUnSoloMes = meses.length === 1;
  const mesUnico = esUnSoloMes ? meses[0] : null;
  const maxTotal = Math.max(...meses.map((m) => m.total), 1);

  const svgWidth = esUnSoloMes ? 200 : Math.max(360, size.width);
  const svgHeight = esUnSoloMes ? 210 : Math.max(220, size.height);
  const marginTop = 22;
  const marginBottom = 34;
  const marginLeft = 36;
  const marginRight = 14;
  const plotHeight = Math.max(80, svgHeight - marginTop - marginBottom);
  const plotWidth = Math.max(100, svgWidth - marginLeft - marginRight);
  const slotWidth = plotWidth / meses.length;
  const barWidth = esUnSoloMes
    ? 52
    : Math.min(46, Math.max(20, slotWidth * 0.54));

  const manejarToggleEstado = (estadoKey: string) => {
    if (!onSeleccionarEstado) return;
    onSeleccionarEstado(estadoSeleccionado === estadoKey ? '' : estadoKey);
  };

  const esModoEstadoInteractivo =
    modo === ModoGraficoMensualEnum.ESTADO && Boolean(onSeleccionarEstado);
  const yRatios = maxTotal < 2 ? [0, 1] : [0, 0.5, 1];
  const ariaLabelGrafico =
    modo === ModoGraficoMensualEnum.ESTADO
      ? 'Gráfico de barras apiladas de incidentes mensuales por estado'
      : 'Gráfico de barras apiladas de incidentes mensuales por tipología';

  const construirSegmentosTipologiaMes = (mesItem: IncidenteMensualItem) => {
    const itemsMes = tipologiasPorMesConsolidado.get(mesItem.mes) ?? [];
    const mapaCantidad = new Map(itemsMes.map((i) => [i.clave, i.cantidad]));
    const top5Series = seriesTipologia.filter((s) => s.clave !== CLAVE_OTRAS_TIPOLOGIAS);
    const otrasSerie = seriesTipologia.find((s) => s.clave === CLAVE_OTRAS_TIPOLOGIAS);

    const segmentos = top5Series.map((s) => ({
      id: s.clave,
      label: s.tipologia,
      color: s.color,
      valor: mapaCantidad.get(s.clave) ?? 0,
    }));

    if (otrasSerie) {
      const sumaTop5 = segmentos.reduce((acc, s) => acc + s.valor, 0);
      const sumaFueraTop5 = itemsMes
        .filter((i) => !top5Series.some((s) => s.clave === i.clave))
        .reduce((acc, i) => acc + i.cantidad, 0);
      const valorOtras = Math.max(sumaFueraTop5, Math.max(0, mesItem.total - sumaTop5));
      segmentos.push({
        id: CLAVE_OTRAS_TIPOLOGIAS,
        label: 'Otras',
        color: otrasSerie.color,
        valor: valorOtras,
      });
    }

    return segmentos;
  };

  return (
    <article className={styles.panelCard}>
      <div className={styles.panelHeader}>
        <div className={styles.panelTitleGroup}>
          <div className={styles.panelTitleRow}>
            <BarChart3 size={18} color="var(--color-primary-teal, #1B6F7D)" aria-hidden="true" />
            <Heading as="h2" variant="h4" color="teal-dark" noMargin>
              {modo === ModoGraficoMensualEnum.ESTADO
                ? 'Incidentes Mensuales por Estado'
                : 'Incidentes Mensuales por Tipología'}
            </Heading>
          </div>
          <p className={styles.panelSubtitle}>
            {pluralizar(totalPeriodo, 'incidente registrado', 'incidentes registrados')} en el
            período
          </p>
        </div>

        <div className={styles.panelTabs} role="group" aria-label="Agrupación mensual">
          <button
            type="button"
            className={`${styles.panelTabBtn} ${
              modo === ModoGraficoMensualEnum.ESTADO ? styles.panelTabActive : ''
            }`}
            aria-pressed={modo === ModoGraficoMensualEnum.ESTADO}
            onClick={() => setModo(ModoGraficoMensualEnum.ESTADO)}
          >
            Por estado
          </button>
          <button
            type="button"
            className={`${styles.panelTabBtn} ${
              modo === ModoGraficoMensualEnum.TIPOLOGIA ? styles.panelTabActive : ''
            }`}
            aria-pressed={modo === ModoGraficoMensualEnum.TIPOLOGIA}
            onClick={() => setModo(ModoGraficoMensualEnum.TIPOLOGIA)}
          >
            Por tipología
          </button>
        </div>
      </div>

      {modo === ModoGraficoMensualEnum.ESTADO ? (
        <ul className={styles.legendList} aria-label="Leyenda interactiva de estados">
          {ORDEN_ESTADOS_INCIDENTE.map((estadoKey) => {
            const cfg = CONFIG_ESTADOS_INCIDENTE[estadoKey];
            const activo = estadoSeleccionado === estadoKey;
            const atenuado = Boolean(estadoSeleccionado) && !activo;
            return (
              <li key={estadoKey}>
                {onSeleccionarEstado ? (
                  <button
                    type="button"
                    onClick={() => manejarToggleEstado(estadoKey)}
                    className={`${styles.legendBtn} ${
                      activo ? styles.legendBtnActive : ''
                    } ${atenuado ? styles.legendBtnMuted : ''}`.trim()}
                    aria-pressed={activo}
                    title={`Filtrar por estado ${cfg.label}`}
                  >
                    <span
                      className={styles.legendSwatch}
                      style={{ backgroundColor: cfg.color }}
                      aria-hidden="true"
                    />
                    <span>{cfg.label}</span>
                  </button>
                ) : (
                  <span className={styles.legendItem}>
                    <span
                      className={styles.legendSwatch}
                      style={{ backgroundColor: cfg.color }}
                      aria-hidden="true"
                    />
                    <span>{cfg.label}</span>
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <ul className={styles.legendList} aria-label="Leyenda de tipologías">
          {seriesTipologia.map((t) => (
            <li key={t.clave} className={styles.legendItem}>
              <span
                className={styles.legendSwatch}
                style={{ backgroundColor: t.color }}
                aria-hidden="true"
              />
              <span>{t.tipologia}</span>
            </li>
          ))}
        </ul>
      )}

      {esUnSoloMes && mesUnico ? (
        <div className={styles.singleMonthLayout}>
          <div className={styles.singleMonthChartBox}>
            {tooltip && (
              <div className={styles.chartTooltip} role="status">
                <div className={styles.chartTooltipTitle}>{tooltip.titulo}</div>
                <div>{tooltip.detalle}</div>
              </div>
            )}
            <svg
              viewBox={`0 0 ${svgWidth} ${svgHeight}`}
              className={styles.chartSvg}
              role="img"
              aria-label={ariaLabelGrafico}
            >
              {yRatios.map((ratio) => {
                const y = marginTop + plotHeight * (1 - ratio);
                return (
                  <g key={ratio}>
                    <line
                      x1={marginLeft}
                      y1={y}
                      x2={svgWidth - marginRight}
                      y2={y}
                      stroke="#DFE3E8"
                      strokeWidth="1"
                    />
                    <text
                      x={marginLeft - 6}
                      y={y + 4}
                      textAnchor="end"
                      fontSize="11"
                      fill="#5F676E"
                    >
                      {Math.round(maxTotal * ratio)}
                    </text>
                  </g>
                );
              })}

              {(() => {
                const x = marginLeft + (plotWidth - barWidth) / 2;
                const segmentos =
                  modo === ModoGraficoMensualEnum.ESTADO
                    ? ORDEN_ESTADOS_INCIDENTE.map((estadoKey) => ({
                        id: estadoKey,
                        label: CONFIG_ESTADOS_INCIDENTE[estadoKey].label,
                        color: CONFIG_ESTADOS_INCIDENTE[estadoKey].color,
                        valor: mesUnico.porEstado[estadoKey] ?? 0,
                      }))
                    : construirSegmentosTipologiaMes(mesUnico);

                const rects = segmentos.reduce<
                  Array<{
                    id: string;
                    label: string;
                    color: string;
                    valor: number;
                    y: number;
                    height: number;
                  }>
                >((acc, seg) => {
                  if (seg.valor <= 0) return acc;
                  const height = Math.max(3, (seg.valor / maxTotal) * plotHeight);
                  const prevTop = acc.length > 0 ? acc[acc.length - 1].y : marginTop + plotHeight;
                  acc.push({ ...seg, y: prevTop - height, height });
                  return acc;
                }, []);

                const topY = rects.length > 0 ? rects[rects.length - 1].y : marginTop + plotHeight;

                return (
                  <g>
                    {rects.map((r) => (
                      <rect
                        key={r.id}
                        x={x}
                        y={r.y}
                        width={barWidth}
                        height={r.height}
                        fill={r.color}
                        tabIndex={0}
                        className={
                          esModoEstadoInteractivo
                            ? styles.svgControlInteractivo
                            : styles.svgControlEstatico
                        }
                        role={esModoEstadoInteractivo ? 'button' : undefined}
                        aria-pressed={
                          esModoEstadoInteractivo ? estadoSeleccionado === r.id : undefined
                        }
                        aria-label={
                          esModoEstadoInteractivo
                            ? `${mesUnico.etiqueta}, ${r.label}: ${pluralizar(r.valor, 'incidente', 'incidentes')}. Activar para filtrar por estado`
                            : `${mesUnico.etiqueta}, ${r.label}: ${pluralizar(r.valor, 'incidente', 'incidentes')}`
                        }
                        onMouseEnter={() =>
                          setTooltip({
                            titulo: `${mesUnico.etiqueta} · ${r.label}`,
                            detalle: pluralizar(r.valor, 'incidente', 'incidentes'),
                          })
                        }
                        onMouseLeave={() => setTooltip(null)}
                        onFocus={() =>
                          setTooltip({
                            titulo: `${mesUnico.etiqueta} · ${r.label}`,
                            detalle: pluralizar(r.valor, 'incidente', 'incidentes'),
                          })
                        }
                        onBlur={() => setTooltip(null)}
                        onClick={() => {
                          if (esModoEstadoInteractivo) {
                            manejarToggleEstado(r.id);
                          }
                        }}
                        onKeyDown={(e) => {
                          if (
                            esModoEstadoInteractivo &&
                            (e.key === 'Enter' || e.key === ' ')
                          ) {
                            e.preventDefault();
                            manejarToggleEstado(r.id);
                          }
                        }}
                      />
                    ))}
                    <text
                      x={x + barWidth / 2}
                      y={Math.max(12, topY - 5)}
                      textAnchor="middle"
                      fontSize="12"
                      fontWeight="700"
                      fill="#2B2B2B"
                    >
                      {mesUnico.total}
                    </text>
                    <text
                      x={x + barWidth / 2}
                      y={svgHeight - 12}
                      textAnchor="middle"
                      fontSize="11"
                      fill="#5F676E"
                    >
                      {mesUnico.etiqueta}
                    </text>
                  </g>
                );
              })()}
            </svg>
          </div>

          <div className={styles.singleMonthBreakdown}>
            <div className={styles.singleMonthHeading}>
              Desglose de {mesUnico.etiqueta}
            </div>
            {modo === ModoGraficoMensualEnum.ESTADO
              ? ORDEN_ESTADOS_INCIDENTE.map((estadoKey) => {
                  const cfg = CONFIG_ESTADOS_INCIDENTE[estadoKey];
                  const val = mesUnico.porEstado[estadoKey] ?? 0;
                  const activo = estadoSeleccionado === estadoKey;
                  return (
                    <button
                      key={estadoKey}
                      type="button"
                      className={`${styles.singleMonthRow} ${styles.singleMonthRowBtn} ${
                        activo ? styles.singleMonthRowActive : ''
                      }`.trim()}
                      style={{ borderLeftColor: cfg.color }}
                      onClick={() => manejarToggleEstado(estadoKey)}
                    >
                      <span className={styles.singleMonthLabel}>{cfg.label}</span>
                      <span className={styles.singleMonthValue}>{val}</span>
                    </button>
                  );
                })
              : construirSegmentosTipologiaMes(mesUnico)
                  .filter((seg) => seg.valor > 0)
                  .map((item) => (
                    <div
                      key={item.id}
                      className={styles.singleMonthRow}
                      style={{ borderLeftColor: item.color }}
                    >
                      <span className={styles.singleMonthLabel}>{item.label}</span>
                      <span className={styles.singleMonthValue}>{item.valor}</span>
                    </div>
                  ))}

            {onCambiarATrimestre && (
              <div className={styles.singleMonthCta}>
                <Button variant="outline" size="sm" onClick={onCambiarATrimestre}>
                  <Calendar size={14} aria-hidden="true" />
                  <span>Ver últimos 3 meses</span>
                </Button>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className={styles.chartStage}>
          {tooltip && (
            <div className={styles.chartTooltip} role="status">
              <div className={styles.chartTooltipTitle}>{tooltip.titulo}</div>
              <div>{tooltip.detalle}</div>
            </div>
          )}
          <div ref={containerRef} className={styles.chartWrapper}>
            <svg
              viewBox={`0 0 ${svgWidth} ${svgHeight}`}
              className={styles.chartSvg}
              role="img"
              aria-label={ariaLabelGrafico}
            >
              {yRatios.map((ratio) => {
                const y = marginTop + plotHeight * (1 - ratio);
                return (
                  <g key={ratio}>
                    <line
                      x1={marginLeft}
                      y1={y}
                      x2={svgWidth - marginRight}
                      y2={y}
                      stroke="#DFE3E8"
                      strokeWidth="1"
                    />
                    <text
                      x={marginLeft - 6}
                      y={y + 4}
                      textAnchor="end"
                      fontSize="11"
                      fill="#5F676E"
                    >
                      {Math.round(maxTotal * ratio)}
                    </text>
                  </g>
                );
              })}

              {meses.map((mesItem, idx) => {
                const x = marginLeft + idx * slotWidth + (slotWidth - barWidth) / 2;
                const seriesMes =
                  modo === ModoGraficoMensualEnum.ESTADO
                    ? ORDEN_ESTADOS_INCIDENTE.map((estadoKey) => ({
                        id: estadoKey,
                        label: CONFIG_ESTADOS_INCIDENTE[estadoKey].label,
                        color: CONFIG_ESTADOS_INCIDENTE[estadoKey].color,
                        valor: mesItem.porEstado[estadoKey] ?? 0,
                      }))
                    : construirSegmentosTipologiaMes(mesItem);

                const rects = seriesMes.reduce<
                  Array<{
                    id: string;
                    label: string;
                    color: string;
                    valor: number;
                    y: number;
                    height: number;
                  }>
                >((acc, seg) => {
                  if (seg.valor <= 0) return acc;
                  const height = Math.max(2, (seg.valor / maxTotal) * plotHeight);
                  const prevTop = acc.length > 0 ? acc[acc.length - 1].y : marginTop + plotHeight;
                  acc.push({ ...seg, y: prevTop - height, height });
                  return acc;
                }, []);

                const topY = rects.length > 0 ? rects[rects.length - 1].y : marginTop + plotHeight;

                return (
                  <g key={mesItem.mes}>
                    {rects.map((r) => (
                      <rect
                        key={r.id}
                        x={x}
                        y={r.y}
                        width={barWidth}
                        height={r.height}
                        fill={r.color}
                        tabIndex={0}
                        className={
                          esModoEstadoInteractivo
                            ? styles.svgControlInteractivo
                            : styles.svgControlEstatico
                        }
                        role={esModoEstadoInteractivo ? 'button' : undefined}
                        aria-pressed={
                          esModoEstadoInteractivo ? estadoSeleccionado === r.id : undefined
                        }
                        aria-label={
                          esModoEstadoInteractivo
                            ? `${mesItem.etiqueta}, ${r.label}: ${pluralizar(r.valor, 'incidente', 'incidentes')}. Activar para filtrar por estado`
                            : `${mesItem.etiqueta}, ${r.label}: ${pluralizar(r.valor, 'incidente', 'incidentes')}`
                        }
                        onMouseEnter={() =>
                          setTooltip({
                            titulo: `${mesItem.etiqueta} · ${r.label}`,
                            detalle: pluralizar(r.valor, 'incidente', 'incidentes'),
                          })
                        }
                        onMouseLeave={() => setTooltip(null)}
                        onFocus={() =>
                          setTooltip({
                            titulo: `${mesItem.etiqueta} · ${r.label}`,
                            detalle: pluralizar(r.valor, 'incidente', 'incidentes'),
                          })
                        }
                        onBlur={() => setTooltip(null)}
                        onClick={() => {
                          if (esModoEstadoInteractivo) {
                            manejarToggleEstado(r.id);
                          }
                        }}
                        onKeyDown={(e) => {
                          if (
                            esModoEstadoInteractivo &&
                            (e.key === 'Enter' || e.key === ' ')
                          ) {
                            e.preventDefault();
                            manejarToggleEstado(r.id);
                          }
                        }}
                      />
                    ))}

                    {mesItem.total > 0 && (
                      <text
                        x={x + barWidth / 2}
                        y={Math.max(12, topY - 5)}
                        textAnchor="middle"
                        fontSize="11"
                        fontWeight="700"
                        fill="#2B2B2B"
                      >
                        {mesItem.total}
                      </text>
                    )}

                    <text
                      x={x + barWidth / 2}
                      y={svgHeight - 12}
                      textAnchor="middle"
                      fontSize="11"
                      fill="#5F676E"
                    >
                      {mesItem.etiqueta}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      )}
    </article>
  );
};

export default IncidentesMensualesChart;
