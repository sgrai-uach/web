'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Select } from '@/components/ui/Select';
import {
  AlertTriangle,
  CheckCircle2,
  FileDown,
  FileSpreadsheet,
  FileText,
  RefreshCw,
  RotateCcw,
} from 'lucide-react';
import Heading from '@/components/ui/Heading';
import Button from '@/components/ui/Button';
import Chip from '@/components/ui/Chip';
import { reportesService } from '@/services/reportesService';
import type { CatalogoItem } from '@/types/catalogos';
import type { EventoAtpResumen } from '@/types/eventoAtp';
import { validarRangoFechasFiltrosSupervisor } from '@/types/supervisorFiltros';
import {
  OPCIONES_FORMATO_REPORTE_SENAPRED,
  TIPOS_EVENTO_SENAPRED_COL1,
  TIPOS_EVENTO_SENAPRED_COL2,
  crearMatrizAfectacionVacia,
  type BorradorInformeAlfa,
  type DanoViviendasSenapred,
  type FormatoReporteSenapred,
  type MatrizAfectacionPersonas as MatrizAfectacionPersonasType,
  type ResultadoExportacionSenapred,
  type TipoEventoSenapred,
} from '@/types/reportesSenapred';
import { MatrizAfectacionPersonas } from './MatrizAfectacionPersonas';
import { formatearNivelAlerta } from '@/lib/utils/estadoUtils';
import styles from './ReportesSenapred.module.css';

export interface FormularioInformeAlfaProps {
  cuadrantes: CatalogoItem[];
  eventosAtp: EventoAtpResumen[];
  cargandoCatalogos?: boolean;
  errorCatalogoAtp?: string | null;
  onReintentarCatalogoAtp?: () => void;
  fechaDesdeInicial?: string;
  fechaHastaInicial?: string;
  cuadranteIdInicial?: string;
  eventoAtpIdInicial?: string;
}

export const FormularioInformeAlfa: React.FC<FormularioInformeAlfaProps> = ({
  cuadrantes,
  eventosAtp,
  cargandoCatalogos = false,
  errorCatalogoAtp = null,
  onReintentarCatalogoAtp,
  fechaDesdeInicial = '',
  fechaHastaInicial = '',
  cuadranteIdInicial = '',
  eventoAtpIdInicial = '',
}) => {
  const [eventoAtpId, setEventoAtpId] = useState(eventoAtpIdInicial);
  const [cuadranteId, setCuadranteId] = useState(cuadranteIdInicial);
  const [fechaDesde, setFechaDesde] = useState(fechaDesdeInicial);
  const [fechaHasta, setFechaHasta] = useState(fechaHastaInicial);
  const [formato, setFormato] = useState<FormatoReporteSenapred>('pdf');

  // Estado del borrador y campos editables de las 10 secciones del Informe ALFA
  const requestIdRef = useRef(0);
  const [borradorBase, setBorradorBase] = useState<BorradorInformeAlfa | null>(null);
  const [cargandoBorrador, setCargandoBorrador] = useState(false);
  const [errorBorrador, setErrorBorrador] = useState<string | null>(null);

  const [numeroInforme, setNumeroInforme] = useState('');
  const [contacto, setContacto] = useState('');
  const [fechaOcurrencia, setFechaOcurrencia] = useState('');
  const [horaOcurrencia, setHoraOcurrencia] = useState('');
  const [tipoEvento, setTipoEvento] = useState<TipoEventoSenapred>('METEOROLOGICO');
  const [tipoEventoOtro, setTipoEventoOtro] = useState('');
  const [afectacionPersonas, setAfectacionPersonas] =
    useState<MatrizAfectacionPersonasType>(() => crearMatrizAfectacionVacia());
  const [danoViviendas, setDanoViviendas] = useState<DanoViviendasSenapred>({
    danoMenor: 0,
    danoMayor: 0,
    destruida: 0,
  });
  const [decisiones, setDecisiones] = useState('');
  const [recursosInvolucrados, setRecursosInvolucrados] = useState('');
  const [evaluacionNecesidades, setEvaluacionNecesidades] = useState('');
  const [observaciones, setObservaciones] = useState('');
  const [responsableNombre, setResponsableNombre] = useState('');

  const [exportando, setExportando] = useState(false);
  const [resultado, setResultado] = useState<ResultadoExportacionSenapred | null>(null);

  const eventoAtpFueraDeCatalogo = useMemo(
    () =>
      Boolean(
        eventoAtpId &&
          !cargandoCatalogos &&
          !eventosAtp.some((atp) => atp.id === eventoAtpId)
      ),
    [eventoAtpId, cargandoCatalogos, eventosAtp]
  );

  const errorRangoFechas = useMemo(() => {
    if (fechaDesde && fechaHasta) {
      return validarRangoFechasFiltrosSupervisor(fechaDesde, fechaHasta);
    }
    return null;
  }, [fechaDesde, fechaHasta]);

  const errorValidacion = useMemo(() => {
    if (!eventoAtpId.trim()) {
      return 'Debe seleccionar un Evento ATP para generar el Informe ALFA oficial.';
    }
    if (errorRangoFechas) {
      return errorRangoFechas;
    }
    if (!numeroInforme.trim()) {
      return 'El número de informe (N°) es obligatorio (ej. 36 A/2026).';
    }
    if (!fechaOcurrencia.trim() || !horaOcurrencia.trim()) {
      return 'La fecha y hora de ocurrencia del evento son obligatorias.';
    }
    if (tipoEvento === 'OTRO' && !tipoEventoOtro.trim()) {
      return 'Debe especificar el tipo de evento cuando selecciona la opción Otro.';
    }
    if (!responsableNombre.trim()) {
      return 'La identificación del responsable del informe es obligatoria.';
    }
    return null;
  }, [
    eventoAtpId,
    errorRangoFechas,
    numeroInforme,
    fechaOcurrencia,
    horaOcurrencia,
    tipoEvento,
    tipoEventoOtro,
    responsableNombre,
  ]);

  const errorBannerVisible = useMemo(() => {
    if (errorRangoFechas) {
      return errorRangoFechas;
    }
    if (!eventoAtpId.trim() || cargandoBorrador || !borradorBase) {
      return null;
    }
    return errorValidacion;
  }, [errorRangoFechas, eventoAtpId, cargandoBorrador, borradorBase, errorValidacion]);

  const limpiarBorradorActual = useCallback(() => {
    setBorradorBase(null);
    setNumeroInforme('');
    setContacto('');
    setFechaOcurrencia('');
    setHoraOcurrencia('');
    setTipoEvento('METEOROLOGICO');
    setTipoEventoOtro('');
    setAfectacionPersonas(crearMatrizAfectacionVacia());
    setDanoViviendas({ danoMenor: 0, danoMayor: 0, destruida: 0 });
    setDecisiones('');
    setRecursosInvolucrados('');
    setEvaluacionNecesidades('');
    setObservaciones('');
    setResponsableNombre('');
  }, []);

  const aplicarBorrador = useCallback((b: BorradorInformeAlfa) => {
    setBorradorBase(b);
    setNumeroInforme(b.numeroInformeSugerido);
    setContacto(b.identificacion.contacto);
    setFechaOcurrencia(b.ocurrencia.fecha);
    setHoraOcurrencia(b.ocurrencia.hora);
    setTipoEvento(b.tipoEvento);
    setTipoEventoOtro(b.tipoEventoOtro ?? '');
    setAfectacionPersonas(b.afectacionPersonas);
    setDanoViviendas(b.danoViviendas);
    setDecisiones(b.decisiones);
    setRecursosInvolucrados(b.recursosInvolucrados);
    setEvaluacionNecesidades(b.evaluacionNecesidades);
    setObservaciones(b.observaciones);
    setResponsableNombre(b.responsable.identificacion);
  }, []);

  const cargarBorrador = useCallback(
    async (atpId: string, delId: string, desde: string, hasta: string) => {
      const reqId = ++requestIdRef.current;

      if (!atpId.trim()) {
        limpiarBorradorActual();
        setErrorBorrador(null);
        setCargandoBorrador(false);
        return;
      }

      if (desde && hasta && validarRangoFechasFiltrosSupervisor(desde, hasta)) {
        return;
      }

      setCargandoBorrador(true);
      setErrorBorrador(null);

      const res = await reportesService.obtenerBorradorInformeAlfa({
        eventoAtpId: atpId.trim(),
        cuadranteId: delId || undefined,
        fechaDesde: desde || undefined,
        fechaHasta: hasta || undefined,
      });

      if (reqId !== requestIdRef.current) {
        return;
      }

      setCargandoBorrador(false);

      if (!res.exito || !res.data) {
        limpiarBorradorActual();
        setErrorBorrador(res.mensaje);
        return;
      }

      aplicarBorrador(res.data);
    },
    [aplicarBorrador, limpiarBorradorActual]
  );

  useEffect(() => {
    if (!eventoAtpId.trim()) {
      return;
    }
    const timer = setTimeout(() => {
      void cargarBorrador(eventoAtpId, cuadranteId, fechaDesde, fechaHasta);
    }, 0);
    return () => {
      clearTimeout(timer);
      requestIdRef.current += 1;
    };
  }, [eventoAtpId, cuadranteId, fechaDesde, fechaHasta, cargarBorrador]);

  const manejarRestablecer = () => {
    setCuadranteId('');
    setFechaDesde('');
    setFechaHasta('');
    setFormato('pdf');
    setResultado(null);
    if (borradorBase) {
      aplicarBorrador(borradorBase);
    }
  };

  const manejarExportar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      errorValidacion ||
      exportando ||
      cargandoBorrador ||
      Boolean(errorBorrador) ||
      !borradorBase
    ) {
      return;
    }

    setExportando(true);
    setResultado(null);

    try {
      const res = await reportesService.emitirInformeAlfaSenapred({
        eventoAtpId: eventoAtpId.trim(),
        formato,
        ...(cuadranteId ? { cuadranteId } : {}),
        ...(fechaDesde ? { fechaDesde } : {}),
        ...(fechaHasta ? { fechaHasta } : {}),
        numeroInforme: numeroInforme.trim(),
        contacto: contacto.trim(),
        fechaOcurrencia: fechaOcurrencia.trim(),
        horaOcurrencia: horaOcurrencia.trim(),
        tipoEvento,
        tipoEventoOtro: tipoEvento === 'OTRO' ? tipoEventoOtro.trim() : null,
        afectacionPersonas,
        danoViviendas,
        decisiones: decisiones.trim(),
        recursosInvolucrados: recursosInvolucrados.trim(),
        evaluacionNecesidades: evaluacionNecesidades.trim(),
        observaciones: observaciones.trim(),
        responsableNombre: responsableNombre.trim(),
      });

      setResultado(res);
    } catch {
      setResultado({
        exito: false,
        mensaje: 'Ocurrió un error inesperado al emitir el Informe ALFA oficial.',
        codigoError: 500,
      });
    } finally {
      setExportando(false);
    }
  };

  const totalViviendas =
    (danoViviendas.danoMenor || 0) +
    (danoViviendas.danoMayor || 0) +
    (danoViviendas.destruida || 0);

  return (
    <div className={styles.singleColumnLayout}>
      <section className={styles.card} aria-labelledby="titulo-form-alfa37g">
        <div className={styles.cardHeader}>
          <div className={styles.cardHeaderTitle}>
            <FileText size={20} color="var(--color-primary-teal, #1B6F7D)" aria-hidden="true" />
            <Heading as="h2" variant="h3" color="teal-dark" noMargin id="titulo-form-alfa37g">
              Informe ALFA — Sistema de Evaluación de Daños y Necesidades (SENAPRED)
            </Heading>
          </div>
          <Chip variant="teal" size="sm">
            Formato Oficial
          </Chip>
        </div>

        <form className={styles.form} onSubmit={manejarExportar} noValidate>
          {/* BLOQUE VINCULACIÓN EVENTO ATP (OBLIGATORIO) */}
          <div className={styles.atpSelectorBox}>
            <div className={styles.fieldsGrid}>
              <div className={styles.fieldGroup}>
                <label htmlFor="senapred-evento-atp" className={styles.label}>
                  Evento ATP vinculado
                  <span className={styles.requiredMark} aria-hidden="true">
                    *
                  </span>
                </label>
                <Select
                  id="senapred-evento-atp"
                  name="eventoAtpId"
                  searchable
                  searchPlaceholder="Buscar Evento ATP por código o nombre..."
                  required
                  value={eventoAtpId}
                  disabled={cargandoCatalogos || cargandoBorrador}
                  onChange={(e) => {
                    const nextAtp = e.target.value;
                    requestIdRef.current += 1;
                    limpiarBorradorActual();
                    setErrorBorrador(null);
                    setEventoAtpId(nextAtp);
                    setResultado(null);
                  }}
                  options={[
                    { value: '', label: 'Seleccione un Evento ATP...' },
                    ...(eventoAtpFueraDeCatalogo
                      ? [
                          {
                            value: eventoAtpId,
                            label: `Evento ATP precargado (${eventoAtpId.slice(0, 8)}…)`,
                          },
                        ]
                      : []),
                    ...eventosAtp.map((atp) => ({
                      value: atp.id,
                      label: `${atp.codigo} · ${atp.nombre}`,
                      description: formatearNivelAlerta(atp.nivelAlerta),
                    })),
                  ]}
                />
                <p className={styles.helperText}>
                  Obligatorio. Consolida los incidentes, fichas FIBE, familias y recursos del evento.
                </p>
              </div>

              <div className={styles.fieldGroup}>
                <label htmlFor="senapred-cuadrante" className={styles.label}>
                  Cuadrante municipal (corte opcional)
                </label>
                <Select
                  id="senapred-cuadrante"
                  name="cuadranteId"
                  searchable
                  clearable
                  searchPlaceholder="Buscar cuadrante..."
                  value={cuadranteId}
                  disabled={cargandoCatalogos || cargandoBorrador}
                  onChange={(e) => {
                    setCuadranteId(e.target.value);
                    setResultado(null);
                  }}
                  options={[
                    { value: '', label: 'Todos los cuadrantes comunales' },
                    ...cuadrantes.map((del) => ({ value: del.id, label: del.nombre })),
                  ]}
                />
              </div>
            </div>

            <div className={styles.fieldsGrid} style={{ marginTop: '12px' }}>
              <div className={styles.fieldGroup}>
                <label htmlFor="senapred-fecha-desde" className={styles.label}>
                  Corte fecha desde (opcional)
                </label>
                <input
                  id="senapred-fecha-desde"
                  name="fechaDesde"
                  type="date"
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
                  Corte fecha hasta (opcional)
                </label>
                <input
                  id="senapred-fecha-hasta"
                  name="fechaHasta"
                  type="date"
                  className={styles.input}
                  value={fechaHasta}
                  onChange={(e) => {
                    setFechaHasta(e.target.value);
                    setResultado(null);
                  }}
                />
              </div>
            </div>

            {errorCatalogoAtp && (
              <div
                className={styles.warningNotice}
                role="status"
                style={{ marginTop: '10px', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <AlertTriangle size={14} aria-hidden="true" />
                  <span>{errorCatalogoAtp}</span>
                </div>
                {onReintentarCatalogoAtp && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={cargandoCatalogos}
                    onClick={onReintentarCatalogoAtp}
                    icon={<RefreshCw size={13} />}
                  >
                    Reintentar carga
                  </Button>
                )}
              </div>
            )}

            {eventoAtpFueraDeCatalogo && (
              <div
                className={styles.warningNotice}
                role="status"
                style={{ marginTop: '10px', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}
              >
                <span>
                  El Evento ATP seleccionado no figura en el catálogo activo cargado.
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    requestIdRef.current += 1;
                    limpiarBorradorActual();
                    setErrorBorrador(null);
                    setEventoAtpId('');
                    setResultado(null);
                  }}
                >
                  Limpiar selección ATP
                </Button>
              </div>
            )}

            {eventoAtpId && (
              <div className={styles.draftActionsRow}>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={cargandoBorrador}
                  onClick={() => cargarBorrador(eventoAtpId, cuadranteId, fechaDesde, fechaHasta)}
                  icon={<RefreshCw size={14} />}
                >
                  {cargandoBorrador ? 'Consolidando datos SGRAI...' : 'Recargar borrador desde SGRAI'}
                </Button>
                {borradorBase && (
                  <span className={styles.helperText}>
                    Incidentes: {borradorBase.referenciaSgrai.totalIncidentes} · FIBE registradas:{' '}
                    {borradorBase.referenciaSgrai.casosFibeRegistrados} · Pendientes:{' '}
                    {borradorBase.referenciaSgrai.casosFibePendientes}
                  </span>
                )}
              </div>
            )}
          </div>

          {errorBorrador && (
            <div
              className={styles.errorBanner}
              role="alert"
              style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <AlertTriangle size={18} aria-hidden="true" />
                <span>{errorBorrador}</span>
              </div>
              {eventoAtpId && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={cargandoBorrador}
                  onClick={() =>
                    void cargarBorrador(eventoAtpId, cuadranteId, fechaDesde, fechaHasta)
                  }
                  icon={<RefreshCw size={13} />}
                >
                  Reintentar borrador
                </Button>
              )}
            </div>
          )}

          {eventoAtpId && borradorBase && !errorBorrador && (
            <>
              {/* SECCIONES 1 Y 2: IDENTIFICACIÓN Y OCURRENCIA */}
              <div className={styles.sectionPanel}>
                <Heading as="h3" variant="h4" color="teal-dark" noMargin>
                  1. Identificación y 2. Ocurrencia del Evento
                </Heading>
                <p className={styles.helperText}>
                  Región: De Los Ríos · Provincia: Valdivia · Comuna: Valdivia · Fuente: Dirección de Gestión de Riesgos de Desastres - Municipalidad de Valdivia
                </p>

                <div className={styles.fourColsGrid}>
                  <div className={styles.fieldGroup}>
                    <label htmlFor="alfa-numero" className={styles.label}>
                      N° de Informe ALFA
                      <span className={styles.requiredMark}>*</span>
                    </label>
                    <input
                      id="alfa-numero"
                      type="text"
                      maxLength={30}
                      placeholder="Ej. 36 A/2026"
                      className={styles.input}
                      value={numeroInforme}
                      onChange={(e) => setNumeroInforme(e.target.value)}
                    />
                  </div>

                  <div className={styles.fieldGroup}>
                    <label htmlFor="alfa-contacto" className={styles.label}>
                      Contacto (Nombre - Teléfono)
                    </label>
                    <input
                      id="alfa-contacto"
                      type="text"
                      maxLength={160}
                      className={styles.input}
                      value={contacto}
                      onChange={(e) => setContacto(e.target.value)}
                    />
                  </div>

                  <div className={styles.fieldGroup}>
                    <label htmlFor="alfa-fecha-evento" className={styles.label}>
                      Fecha ocurrencia
                      <span className={styles.requiredMark}>*</span>
                    </label>
                    <input
                      id="alfa-fecha-evento"
                      type="text"
                      maxLength={30}
                      placeholder="Ej. 7/7/2026"
                      className={styles.input}
                      value={fechaOcurrencia}
                      onChange={(e) => setFechaOcurrencia(e.target.value)}
                    />
                  </div>

                  <div className={styles.fieldGroup}>
                    <label htmlFor="alfa-hora-evento" className={styles.label}>
                      Hora ocurrencia
                      <span className={styles.requiredMark}>*</span>
                    </label>
                    <input
                      id="alfa-hora-evento"
                      type="text"
                      maxLength={20}
                      placeholder="Ej. 05:00"
                      className={styles.input}
                      value={horaOcurrencia}
                      onChange={(e) => setHoraOcurrencia(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* SECCIÓN 3: TIPO DE EVENTO */}
              <div className={styles.sectionPanel}>
                <Heading as="h3" variant="h4" color="teal-dark" noMargin>
                  3. Tipo de Evento
                </Heading>
                <div className={styles.tipoEventoGrid} role="radiogroup" aria-label="Tipo de evento SENAPRED">
                  <div className={styles.tipoEventoCol}>
                    {TIPOS_EVENTO_SENAPRED_COL1.map((item) => (
                      <label key={item.valor} className={styles.tipoEventoOption}>
                        <input
                          type="radio"
                          name="tipoEventoSenapred"
                          value={item.valor}
                          checked={tipoEvento === item.valor}
                          onChange={() => setTipoEvento(item.valor)}
                        />
                        <span>{item.etiqueta}</span>
                      </label>
                    ))}
                  </div>
                  <div className={styles.tipoEventoCol}>
                    {TIPOS_EVENTO_SENAPRED_COL2.map((item) => (
                      <label key={item.valor} className={styles.tipoEventoOption}>
                        <input
                          type="radio"
                          name="tipoEventoSenapred"
                          value={item.valor}
                          checked={tipoEvento === item.valor}
                          onChange={() => setTipoEvento(item.valor)}
                        />
                        <span>{item.etiqueta}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {tipoEvento === 'OTRO' && (
                  <div className={styles.fieldGroup} style={{ marginTop: '8px' }}>
                    <label htmlFor="alfa-tipo-otro" className={styles.label}>
                      Especificar otro tipo de evento
                      <span className={styles.requiredMark}>*</span>
                    </label>
                    <input
                      id="alfa-tipo-otro"
                      type="text"
                      maxLength={120}
                      className={styles.input}
                      value={tipoEventoOtro}
                      onChange={(e) => setTipoEventoOtro(e.target.value)}
                    />
                  </div>
                )}
              </div>

              {/* SECCIÓN 4: AFECTACIÓN A PERSONAS */}
              <div className={styles.sectionPanel}>
                <Heading as="h3" variant="h4" color="teal-dark" noMargin>
                  4. Afectación a Personas
                </Heading>
                <MatrizAfectacionPersonas
                  matriz={afectacionPersonas}
                  onChange={setAfectacionPersonas}
                  referenciaSgrai={borradorBase?.referenciaSgrai}
                  disabled={exportando}
                />
              </div>

              {/* SECCIÓN 5: DAÑO A VIVIENDAS */}
              <div className={styles.sectionPanel}>
                <div className={styles.sectionHeaderInline}>
                  <Heading as="h3" variant="h4" color="teal-dark" noMargin>
                    5. Daño a Viviendas
                  </Heading>
                  <Chip variant="neutral" size="sm">
                    Total viviendas afectadas: {totalViviendas}
                  </Chip>
                </div>
                <div className={styles.threeColsGrid}>
                  <div className={styles.fieldGroup}>
                    <label htmlFor="alfa-viv-menor" className={styles.label}>
                      Daño Menor
                    </label>
                    <input
                      id="alfa-viv-menor"
                      type="number"
                      min={0}
                      max={999999}
                      className={styles.input}
                      value={danoViviendas.danoMenor ?? 0}
                      onChange={(e) =>
                        setDanoViviendas((prev) => ({
                          ...prev,
                          danoMenor: Math.max(0, Math.trunc(Number(e.target.value) || 0)),
                        }))
                      }
                    />
                  </div>
                  <div className={styles.fieldGroup}>
                    <label htmlFor="alfa-viv-mayor" className={styles.label}>
                      Daño Mayor
                    </label>
                    <input
                      id="alfa-viv-mayor"
                      type="number"
                      min={0}
                      max={999999}
                      className={styles.input}
                      value={danoViviendas.danoMayor ?? 0}
                      onChange={(e) =>
                        setDanoViviendas((prev) => ({
                          ...prev,
                          danoMayor: Math.max(0, Math.trunc(Number(e.target.value) || 0)),
                        }))
                      }
                    />
                  </div>
                  <div className={styles.fieldGroup}>
                    <label htmlFor="alfa-viv-destruida" className={styles.label}>
                      Destruida
                    </label>
                    <input
                      id="alfa-viv-destruida"
                      type="number"
                      min={0}
                      max={999999}
                      className={styles.input}
                      value={danoViviendas.destruida ?? 0}
                      onChange={(e) =>
                        setDanoViviendas((prev) => ({
                          ...prev,
                          destruida: Math.max(0, Math.trunc(Number(e.target.value) || 0)),
                        }))
                      }
                    />
                  </div>
                </div>
              </div>

              {/* SECCIONES 6, 7, 8 Y 9 */}
              <div className={styles.sectionPanel}>
                <Heading as="h3" variant="h4" color="teal-dark" noMargin>
                  6. Decisiones, 7. Recursos, 8. Necesidades y 9. Observaciones
                </Heading>

                <div className={styles.fieldGroup}>
                  <div className={styles.textareaHeader}>
                    <label htmlFor="alfa-decisiones" className={styles.label}>
                      6. Decisiones: Acciones y soluciones inmediatas
                    </label>
                    {borradorBase && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setDecisiones(borradorBase.decisiones)}
                      >
                        Restaurar sugerido
                      </Button>
                    )}
                  </div>
                  <textarea
                    id="alfa-decisiones"
                    rows={2}
                    maxLength={1000}
                    className={styles.textarea}
                    value={decisiones}
                    onChange={(e) => setDecisiones(e.target.value)}
                  />
                </div>

                <div className={styles.fieldsGrid}>
                  <div className={styles.fieldGroup}>
                    <div className={styles.textareaHeader}>
                      <label htmlFor="alfa-recursos" className={styles.label}>
                        7. Recursos Involucrados (Humano - Material)
                      </label>
                      {borradorBase && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            setRecursosInvolucrados(borradorBase.recursosInvolucrados)
                          }
                        >
                          Restaurar
                        </Button>
                      )}
                    </div>
                    <textarea
                      id="alfa-recursos"
                      rows={3}
                      maxLength={1000}
                      className={styles.textarea}
                      value={recursosInvolucrados}
                      onChange={(e) => setRecursosInvolucrados(e.target.value)}
                    />
                  </div>

                  <div className={styles.fieldGroup}>
                    <div className={styles.textareaHeader}>
                      <label htmlFor="alfa-necesidades" className={styles.label}>
                        8. Evaluación de Necesidades
                      </label>
                      {borradorBase && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            setEvaluacionNecesidades(borradorBase.evaluacionNecesidades)
                          }
                        >
                          Restaurar
                        </Button>
                      )}
                    </div>
                    <textarea
                      id="alfa-necesidades"
                      rows={3}
                      maxLength={1000}
                      placeholder="Ej. 41 kit de aseo y desinfección - 41 cajas de alimento..."
                      className={styles.textarea}
                      value={evaluacionNecesidades}
                      onChange={(e) => setEvaluacionNecesidades(e.target.value)}
                    />
                  </div>
                </div>

                <div className={styles.fieldGroup}>
                  <div className={styles.textareaHeader}>
                    <label htmlFor="alfa-observaciones" className={styles.label}>
                      9. Observaciones
                    </label>
                    {borradorBase && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setObservaciones(borradorBase.observaciones)}
                      >
                        Restaurar sugerido
                      </Button>
                    )}
                  </div>
                  <textarea
                    id="alfa-observaciones"
                    rows={2}
                    maxLength={1000}
                    className={styles.textarea}
                    value={observaciones}
                    onChange={(e) => setObservaciones(e.target.value)}
                  />
                </div>
              </div>

              {/* SECCIÓN 10 Y FORMATO DE SALIDA */}
              <div className={styles.sectionPanel}>
                <Heading as="h3" variant="h4" color="teal-dark" noMargin>
                  10. Responsable del Informe y Formato de Emisión
                </Heading>

                <div className={styles.fieldGroup}>
                  <label htmlFor="alfa-responsable" className={styles.label}>
                    Identificación del responsable
                    <span className={styles.requiredMark}>*</span>
                  </label>
                  <input
                    id="alfa-responsable"
                    type="text"
                    maxLength={150}
                    className={styles.input}
                    value={responsableNombre}
                    onChange={(e) => setResponsableNombre(e.target.value)}
                  />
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
              </div>
            </>
          )}

          {errorBannerVisible && (
            <div className={styles.errorBanner} role="alert">
              <AlertTriangle size={18} aria-hidden="true" />
              <span>{errorBannerVisible}</span>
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
                  <strong>N° Informe:</strong>{' '}
                  <span className={styles.metaValue}>{resultado.numeroInforme || numeroInforme}</span>
                </div>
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
              disabled={
                exportando ||
                cargandoBorrador ||
                Boolean(errorBorrador) ||
                !borradorBase ||
                Boolean(errorValidacion)
              }
              icon={<FileDown size={16} />}
            >
              {exportando ? 'Generando Informe ALFA...' : 'Exportar Informe ALFA'}
            </Button>

            <Button
              type="button"
              variant="outline"
              size="md"
              disabled={exportando || cargandoBorrador}
              onClick={manejarRestablecer}
              icon={<RotateCcw size={15} />}
            >
              Restablecer borrador
            </Button>
          </div>
        </form>
      </section>
    </div>
  );
};
