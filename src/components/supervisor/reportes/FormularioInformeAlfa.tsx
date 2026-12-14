'use client';

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  FileDown,
  FileSpreadsheet,
  FileText,
  Home,
  Loader2,
  RotateCcw,
  ShieldCheck,
  Truck,
  Users,
} from 'lucide-react';
import Heading from '@/components/ui/Heading';
import Button from '@/components/ui/Button';
import Chip from '@/components/ui/Chip';
import { SegmentedButtonGroup } from '@/components/common/filters';
import { reportesService } from '@/services/reportesService';
import type { CatalogoItem } from '@/types/catalogos';
import type { EventoAtpResumen } from '@/types/eventoAtp';
import { validarRangoFechasFiltrosSupervisor } from '@/types/supervisorFiltros';
import {
  OPCIONES_FORMATO_REPORTE_SENAPRED,
  OPCIONES_PRESET_REPORTE_SENAPRED,
  calcularRangoPresetReporteSenapred,
  detectarPresetReporteDesdeFechas,
  type FormatoReporteSenapred,
  type PresetPeriodoReporte,
  type ResultadoExportacionSenapred,
} from '@/types/reportesSenapred';
import styles from './ReportesSenapred.module.css';

export interface FormularioInformeAlfaProps {
  delegaciones: CatalogoItem[];
  eventosAtp: EventoAtpResumen[];
  cargandoCatalogos?: boolean;
  errorCatalogoAtp?: string | null;
  fechaDesdeInicial: string;
  fechaHastaInicial: string;
  delegacionIdInicial?: string;
  eventoAtpIdInicial?: string;
}

export const FormularioInformeAlfa: React.FC<FormularioInformeAlfaProps> = ({
  delegaciones,
  eventosAtp,
  cargandoCatalogos = false,
  errorCatalogoAtp = null,
  fechaDesdeInicial,
  fechaHastaInicial,
  delegacionIdInicial = '',
  eventoAtpIdInicial = '',
}) => {
  const [fechaDesde, setFechaDesde] = useState(fechaDesdeInicial);
  const [fechaHasta, setFechaHasta] = useState(fechaHastaInicial);
  const [delegacionId, setDelegacionId] = useState(delegacionIdInicial);
  const [eventoAtpId, setEventoAtpId] = useState(eventoAtpIdInicial);
  const [formato, setFormato] = useState<FormatoReporteSenapred>('pdf');

  const [exportando, setExportando] = useState(false);
  const [resultado, setResultado] = useState<ResultadoExportacionSenapred | null>(
    null
  );

  const presetActivo = useMemo(
    () => detectarPresetReporteDesdeFechas(fechaDesde, fechaHasta),
    [fechaDesde, fechaHasta]
  );

  const eventoAtpFueraDeCatalogo = useMemo(
    () =>
      Boolean(
        eventoAtpId &&
          !cargandoCatalogos &&
          !eventosAtp.some((atp) => atp.id === eventoAtpId)
      ),
    [eventoAtpId, cargandoCatalogos, eventosAtp]
  );

  const errorValidacion = useMemo(() => {
    if (!fechaDesde.trim() || !fechaHasta.trim()) {
      return 'Debe indicar tanto la fecha de inicio como la fecha de término del período.';
    }
    return validarRangoFechasFiltrosSupervisor(fechaDesde, fechaHasta);
  }, [fechaDesde, fechaHasta]);

  const manejarCambioPreset = (nuevoPreset: PresetPeriodoReporte) => {
    if (nuevoPreset === 'personalizado') {
      if (typeof document !== 'undefined') {
        document.getElementById('senapred-fecha-desde')?.focus();
      }
      return;
    }

    const rango = calcularRangoPresetReporteSenapred(nuevoPreset);
    setFechaDesde(rango.fechaDesde);
    setFechaHasta(rango.fechaHasta);
    setResultado(null);
  };

  const manejarRestablecer = () => {
    const rangoDefecto = calcularRangoPresetReporteSenapred('mes_actual');
    setFechaDesde(rangoDefecto.fechaDesde);
    setFechaHasta(rangoDefecto.fechaHasta);
    setDelegacionId('');
    setEventoAtpId('');
    setFormato('pdf');
    setResultado(null);
  };

  const manejarExportar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (errorValidacion || exportando) {
      return;
    }

    setExportando(true);
    setResultado(null);

    try {
      const res = await reportesService.exportarInformeAlfa37g({
        fechaDesde: fechaDesde.trim(),
        fechaHasta: fechaHasta.trim(),
        delegacionId: delegacionId || undefined,
        eventoAtpId: eventoAtpId || undefined,
        formato,
      });

      setResultado(res);
    } catch {
      setResultado({
        exito: false,
        mensaje: 'Ocurrió un error inesperado al exportar el Informe Alfa 37G.',
        codigoError: 500,
      });
    } finally {
      setExportando(false);
    }
  };

  return (
    <div className={styles.layoutGrid}>
      <section className={styles.card} aria-labelledby="titulo-form-alfa37g">
        <div className={styles.cardHeader}>
          <div className={styles.cardHeaderTitle}>
            <FileText size={20} color="var(--color-primary-teal, #1B6F7D)" aria-hidden="true" />
            <Heading as="h2" variant="h3" color="teal-dark" noMargin id="titulo-form-alfa37g">
              Generar Informe Alfa (SENAPRED — 37G)
            </Heading>
          </div>
          <Chip variant="teal" size="sm">
            Estándar 37G
          </Chip>
        </div>

        <form className={styles.form} onSubmit={manejarExportar} noValidate>
          <div className={styles.presetRow}>
            <SegmentedButtonGroup
              id="senapred-preset-periodo"
              label="Período rápido:"
              options={OPCIONES_PRESET_REPORTE_SENAPRED}
              value={presetActivo}
              onChange={manejarCambioPreset}
              ariaLabel="Atajos de rango temporal para el Informe Alfa"
            />
          </div>

          <div className={styles.fieldsGrid}>
            <div className={styles.fieldGroup}>
              <label htmlFor="senapred-fecha-desde" className={styles.label}>
                Fecha desde
                <span className={styles.requiredMark} aria-hidden="true">
                  *
                </span>
              </label>
              <input
                id="senapred-fecha-desde"
                name="fechaDesde"
                type="date"
                required
                className={styles.input}
                value={fechaDesde}
                onChange={(e) => {
                  setFechaDesde(e.target.value);
                  setResultado(null);
                }}
              />
            </div>

            <div className={styles.fieldGroup}>
              <label htmlFor="senapred-fecha-hasta" className={styles.label}>
                Fecha hasta
                <span className={styles.requiredMark} aria-hidden="true">
                  *
                </span>
              </label>
              <input
                id="senapred-fecha-hasta"
                name="fechaHasta"
                type="date"
                required
                className={styles.input}
                value={fechaHasta}
                onChange={(e) => {
                  setFechaHasta(e.target.value);
                  setResultado(null);
                }}
              />
            </div>
          </div>

          <div className={styles.fieldsGrid}>
            <div className={styles.fieldGroup}>
              <label htmlFor="senapred-delegacion" className={styles.label}>
                Delegación municipal (opcional)
              </label>
              <select
                id="senapred-delegacion"
                name="delegacionId"
                className={styles.select}
                value={delegacionId}
                disabled={cargandoCatalogos}
                onChange={(e) => {
                  setDelegacionId(e.target.value);
                  setResultado(null);
                }}
              >
                <option value="">Todas las delegaciones comunales</option>
                {delegaciones.map((del) => (
                  <option key={del.id} value={del.id}>
                    {del.nombre}
                  </option>
                ))}
              </select>
              <p className={styles.helperText}>
                Permite acotar el consolidado a una delegación territorial específica.
              </p>
            </div>

            <div className={styles.fieldGroup}>
              <label htmlFor="senapred-evento-atp" className={styles.label}>
                Evento ATP asociado (opcional)
              </label>
              <select
                id="senapred-evento-atp"
                name="eventoAtpId"
                className={styles.select}
                value={eventoAtpId}
                disabled={cargandoCatalogos}
                onChange={(e) => {
                  setEventoAtpId(e.target.value);
                  setResultado(null);
                }}
              >
                <option value="">Consolidado general (sin filtro ATP)</option>
                {eventoAtpFueraDeCatalogo && (
                  <option value={eventoAtpId}>
                    Evento ATP precargado ({eventoAtpId.slice(0, 8)}… — fuera de catálogo)
                  </option>
                )}
                {eventosAtp.map((atp) => (
                  <option key={atp.id} value={atp.id}>
                    {atp.codigo} · {atp.nombre}
                  </option>
                ))}
              </select>
              <p className={styles.helperText}>
                Exporta únicamente los eventos y recursos vinculados a una alerta ATP.
              </p>
              {errorCatalogoAtp && (
                <div className={styles.warningNotice} role="status">
                  <AlertTriangle size={14} aria-hidden="true" />
                  <span>{errorCatalogoAtp}</span>
                </div>
              )}
              {eventoAtpFueraDeCatalogo && (
                <div className={styles.warningNotice} role="status">
                  <AlertTriangle size={14} aria-hidden="true" />
                  <span>
                    El Evento ATP precargado desde la URL no figura en los primeros 100 registros del catálogo.
                  </span>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setEventoAtpId('');
                      setResultado(null);
                    }}
                  >
                    Quitar filtro ATP
                  </Button>
                </div>
              )}
            </div>
          </div>

          <div className={styles.fieldGroup}>
            <span className={styles.label}>Formato de salida</span>
            <div className={styles.formatGrid} role="radiogroup" aria-label="Formato de archivo">
              {OPCIONES_FORMATO_REPORTE_SENAPRED.map((op) => {
                const seleccionado = formato === op.valor;
                return (
                  <button
                    key={op.valor}
                    type="button"
                    role="radio"
                    aria-checked={seleccionado}
                    onClick={() => {
                      setFormato(op.valor);
                      setResultado(null);
                    }}
                    className={`${styles.formatOption} ${
                      seleccionado ? styles.formatOptionActive : ''
                    }`.trim()}
                  >
                    <span className={styles.formatOptionHeader}>
                      {op.valor === 'pdf' ? (
                        <FileText size={16} aria-hidden="true" />
                      ) : (
                        <FileSpreadsheet size={16} aria-hidden="true" />
                      )}
                      <span>{op.etiqueta}</span>
                    </span>
                    <span className={styles.formatOptionDesc}>{op.descripcion}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {errorValidacion && (
            <div className={styles.errorBanner} role="alert">
              <AlertTriangle size={18} aria-hidden="true" />
              <span>{errorValidacion}</span>
            </div>
          )}

          {resultado && !resultado.exito && (
            <div className={styles.errorBanner} role="alert">
              <AlertTriangle size={18} aria-hidden="true" />
              <div className={styles.errorBannerBody}>
                <span>{resultado.mensaje}</span>
                {resultado.erroresCampo && resultado.erroresCampo.length > 0 && (
                  <ul className={styles.errorFieldList}>
                    {resultado.erroresCampo.map((err, idx) => (
                      <li key={`${err.campo}-${idx}`}>
                        {err.campo ? <strong>{err.campo}: </strong> : null}
                        {err.mensaje}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}

          {resultado?.exito && (
            <div className={styles.successCard} role="status">
              <div className={styles.successHeader}>
                <CheckCircle2 size={18} aria-hidden="true" />
                <span>{resultado.mensaje}</span>
              </div>
              <div className={styles.successMeta}>
                <div>
                  <strong>Archivo:</strong>{' '}
                  <span className={styles.metaValue}>{resultado.nombreArchivo}</span>
                </div>
                <div>
                  <strong>Folio Auditoría:</strong>{' '}
                  <span className={styles.metaValue}>
                    {resultado.auditoriaId || 'Registrado'}
                  </span>
                </div>
                <div>
                  <strong>Período:</strong> {fechaDesde} al {fechaHasta}
                </div>
                <div>
                  <strong>Formato:</strong> {(resultado.formato || formato).toUpperCase()}
                </div>
              </div>
            </div>
          )}

          <div className={styles.actionsBar}>
            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={exportando || Boolean(errorValidacion)}
              icon={
                exportando ? (
                  <Loader2 size={16} className={styles.spinIcon} />
                ) : (
                  <FileDown size={16} />
                )
              }
            >
              {exportando ? 'Generando Informe Alfa 37G...' : 'Exportar SENAPRED'}
            </Button>

            <Button
              type="button"
              variant="outline"
              size="md"
              disabled={exportando}
              onClick={manejarRestablecer}
              icon={<RotateCcw size={15} />}
            >
              Restablecer filtros
            </Button>
          </div>
        </form>
      </section>

      <aside className={styles.card} aria-labelledby="titulo-alcance-alfa37g">
        <div className={styles.cardHeader}>
          <div className={styles.cardHeaderTitle}>
            <ShieldCheck size={20} color="var(--color-primary-teal, #1B6F7D)" aria-hidden="true" />
            <Heading as="h2" variant="h3" color="teal-dark" noMargin id="titulo-alcance-alfa37g">
              Estructura del Informe Alfa 37G
            </Heading>
          </div>
        </div>

        <ul className={styles.infoList}>
          <li className={styles.infoItem}>
            <div className={styles.infoIcon}>
              <Building2 size={16} aria-hidden="true" />
            </div>
            <div>
              <Heading as="h3" variant="h5" color="charcoal-dark" noMargin className={styles.infoTitle}>
                Resumen Comunal de Eventos
              </Heading>
              <p className={styles.infoDesc}>
                Total de incidentes por estado ICS, prioridad, tipología, delegación municipal y
                operativos de prevención y recuperación.
              </p>
            </div>
          </li>

          <li className={styles.infoItem}>
            <div className={styles.infoIcon}>
              <Users size={16} aria-hidden="true" />
            </div>
            <div>
              <Heading as="h3" variant="h5" color="charcoal-dark" noMargin className={styles.infoTitle}>
                Catastro de Personas y Familias
              </Heading>
              <p className={styles.infoDesc}>
                Personas afectadas, familias, niños, adultos mayores, discapacidad,
                electrodependientes y fichas FIBE sin doble conteo.
              </p>
            </div>
          </li>

          <li className={styles.infoItem}>
            <div className={styles.infoIcon}>
              <Home size={16} aria-hidden="true" />
            </div>
            <div>
              <Heading as="h3" variant="h5" color="charcoal-dark" noMargin className={styles.infoTitle}>
                Evaluación Habitacional SENAPRED
              </Heading>
              <p className={styles.infoDesc}>
                Clasificación oficial de viviendas en Sin daño, Daño Menor (habitable), Daño Mayor
                (no habitable) y Destruida / Inhabitable.
              </p>
            </div>
          </li>

          <li className={styles.infoItem}>
            <div className={styles.infoIcon}>
              <Truck size={16} aria-hidden="true" />
            </div>
            <div>
              <Heading as="h3" variant="h5" color="charcoal-dark" noMargin className={styles.infoTitle}>
                Recursos Tácticos y Cuadrillas
              </Heading>
              <p className={styles.infoDesc}>
                Misiones desplegadas, cuadrillas movilizadas, horas-hombre registradas, patrullas
                verificadoras e insumos logísticos consumidos.
              </p>
            </div>
          </li>
        </ul>

        <div className={styles.auditNotice}>
          <strong>Trazabilidad obligatoria:</strong> Cada exportación queda registrada en la tabla
          de auditoría municipal con usuario solicitante, fecha/hora exacta, filtros aplicados y
          folio verificable.
        </div>
      </aside>
    </div>
  );
};
