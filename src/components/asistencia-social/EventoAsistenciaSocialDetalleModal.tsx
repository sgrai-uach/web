'use client';

import React, { useEffect, useState } from 'react';
import { formatearRutVisual } from '@/lib/validations/rut';
import { formatearTelefonoVisual } from '@/lib/validations/telefono';
import {
  HeartHandshake,
  MapPin,
  Users,
  Home,
  User,
  Phone,
  FileText,
  Copy,
  Check,
  ExternalLink,
  Link as LinkIcon,
  Building2,
  Calendar,
  ShieldAlert,
  CheckCircle2,
  UserCheck,
  FileDown,
} from 'lucide-react';
import {
  descargarFichaFibePdf,
  AsistenciaSocialServiceError,
} from '@/services/asistenciaSocialService';
import Modal from '@/components/common/Modal';
import Button from '@/components/ui/Button';
import { formatearFechaHoraChile } from '@/lib/utils/timeUtils';
import Chip from '@/components/ui/Chip';
import Heading from '@/components/ui/Heading';
import {
  obtenerVarianteChipEstadoAsistenciaSocial,
  obtenerVarianteChipPrioridad,
} from '@/lib/utils/chipVariants';
import {
  TIPOS_AFECTACION_SOCIAL,
  NIVELES_COMPROMISO_VIVIENDA,
  NIVELES_DANO_VIVIENDA_FIBE,
  resumirIntegrantesSocial,
} from '@/types/asistenciaSocial';
import { normalizarDetallesEvaluacionSocial } from '@/lib/utils/asistenciaSocialIncidenteUtils';
import { VinculoEventoAtpPanel } from '@/components/eventos-atp/VinculoEventoAtpPanel';
import type {
  DetallesEvaluacionSocialDTO,
  PrioridadEventoSocial,
  TipoAfectacionSocial,
} from '@/types/asistenciaSocial';
import {
  AFECTACION_ENSERES_FIBE,
  AFECTACION_VIVIENDA_FIBE,
  DONDE_DUERME_FIBE,
  NECESIDADES_BASICAS_FIBE,
  OCUPACION_SITIO_FIBE,
  TIPOS_AYUDA_REDES_FIBE,
  TIPOS_VIVIENDA_FIBE,
  type DatosFichaFibe,
} from '@/types/fibe';

export interface DatosFichaAsistenciaSocial {
  id?: string;
  eventoAtpId?: string | null;
  codigo?: string;
  descripcion: string;
  tipoAfectacion: TipoAfectacionSocial | string;
  prioridad: PrioridadEventoSocial | string;
  personasAfectadas?: number | string;
  familiasAfectadas?: number | string;
  direccionTexto: string;
  latitud?: number | string | null;
  longitud?: number | string | null;
  cuadranteNombre?: string | null;
  incidenteId?: string | null;
  incidenteCodigo?: string | null;
  contactoNombre?: string | null;
  contactoTelefono?: string | null;
  contactoRut?: string | null;
  creadoPorNombre?: string | null;
  asignadoPorNombre?: string | null;
  asignadoEn?: string | null;
  creadoEn?: string | null;
  actualizadoEn?: string | null;
  estado?: string;
  fechaCierre?: string | null;
  observacionesCierre?: string | null;
  asistenteSocialNombre?: string | null;
  detallesEvaluacion?: DetallesEvaluacionSocialDTO | null;
  datosFibe?: DatosFichaFibe | null;
  folioFibe?: string | null;
  nivelDanoVivienda?: string | null;
  observacionesFibe?: string | null;
  fibeRegistradaEn?: string | null;
}

interface EventoAsistenciaSocialDetalleModalProps {
  isOpen: boolean;
  onClose: () => void;
  datos: DatosFichaAsistenciaSocial | null;
  esVistaPrevia?: boolean;
  onConfirmarGuardado?: () => void;
  guardando?: boolean;
  onEventoAtpCambiado?: (eventoAtpId: string | null) => void;
  puedeFinalizar?: boolean;
  onSolicitarFinalizar?: () => void;
}

const COMPROMISO_VIVIENDA_STYLES: Record<
  string,
  { bg: string; color: string; border: string; label: string }
> = {
  SIN_DANO: {
    bg: 'var(--color-success-bg, #E8F5E9)',
    color: 'var(--color-success, #2E7D32)',
    border: '1px solid #A5D6A7',
    label: 'Sin daño estructural',
  },
  LEVE: {
    bg: 'var(--color-info-bg, #E0F2F1)',
    color: 'var(--color-primary-teal, #1B6F7D)',
    border: '1px solid #80CBC4',
    label: 'Daño leve (habitable)',
  },
  MODERADO: {
    bg: 'var(--color-warning-bg, #FFF3E0)',
    color: 'var(--color-warning, #E65100)',
    border: '1px solid #FFB74D',
    label: 'Daño moderado (afectación parcial)',
  },
  GRAVE_INHABITABLE: {
    bg: 'var(--color-danger-bg, #FFEBEE)',
    color: 'var(--color-danger, #D32F2F)',
    border: '1px solid var(--color-danger, #D32F2F)',
    label: 'Daño grave / Inhabitable',
  },
};

function getPrioridadLabel(prioridad?: string | null): string {
  switch (prioridad) {
    case 'CRITICA':
      return 'Crítica';
    case 'ALTA':
      return 'Alta';
    case 'MEDIA':
      return 'Media';
    case 'BAJA':
      return 'Baja';
    default:
      return prioridad || 'Sin seleccionar';
  }
}

function getEstadoAsistenciaLabel(estado?: string | null): string {
  switch (estado) {
    case 'PENDIENTE':
      return 'Pendiente';
    case 'ASIGNADO':
      return 'Asignado';
    case 'EN_EVALUACION_FIBE':
      return 'En evaluación FIBE';
    case 'FINALIZADO':
      return 'Finalizado';
    case 'DESCARTADO':
      return 'Descartado';
    default:
      return estado ? estado.replace(/_/g, ' ') : 'Pendiente';
  }
}

export default function EventoAsistenciaSocialDetalleModal({
  isOpen,
  onClose,
  datos,
  esVistaPrevia = false,
  onConfirmarGuardado,
  guardando = false,
  onEventoAtpCambiado,
  puedeFinalizar = false,
  onSolicitarFinalizar,
}: EventoAsistenciaSocialDetalleModalProps) {
  const [copiado, setCopiado] = useState(false);
  const [descargandoPdf, setDescargandoPdf] = useState(false);
  const [errorPdf, setErrorPdf] = useState<string | null>(null);
  const [eventoAtpIdActual, setEventoAtpIdActual] = useState<string | null>(
    datos?.eventoAtpId ?? null
  );

  useEffect(() => {
    queueMicrotask(() => {
      setEventoAtpIdActual(datos?.eventoAtpId ?? null);
    });
  }, [datos?.id, datos?.eventoAtpId]);

  if (!isOpen || !datos) return null;

  const tipoInfo = TIPOS_AFECTACION_SOCIAL.find((t) => t.value === datos.tipoAfectacion);
  const tipoLabel = tipoInfo?.label || (datos.tipoAfectacion ? datos.tipoAfectacion.replace(/_/g, ' ') : 'Sin especificar');
  const tieneCoordenadas =
    datos.latitud !== null &&
    datos.latitud !== undefined &&
    datos.latitud !== '' &&
    !isNaN(Number(datos.latitud)) &&
    datos.longitud !== null &&
    datos.longitud !== undefined &&
    datos.longitud !== '' &&
    !isNaN(Number(datos.longitud));

  const handleCopiarCoordenadas = async () => {
    if (!tieneCoordenadas) return;
    const texto = `${datos.latitud}, ${datos.longitud}`;
    try {
      await navigator.clipboard.writeText(texto);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      // Ignorar fallback
    }
  };

  const detallesNorm = normalizarDetallesEvaluacionSocial(datos.detallesEvaluacion);
  const familiasLista = detallesNorm?.familias ?? [];
  const tieneDesgloseFamilias = familiasLista.length > 0;
  const tieneFichaFibe = Boolean(
    datos.folioFibe ||
      datos.nivelDanoVivienda ||
      datos.observacionesFibe ||
      datos.estado === 'EN_EVALUACION_FIBE' ||
      datos.estado === 'FINALIZADO'
  );
  const totalPersonasMostrado =
    tieneFichaFibe && datos.personasAfectadas !== undefined && datos.personasAfectadas !== ''
      ? datos.personasAfectadas
      : tieneDesgloseFamilias
        ? detallesNorm?.nucleoFamiliarTotal ??
          familiasLista.reduce((acc, f) => acc + (Number(f.nucleoFamiliarTotal) || 0), 0)
        : datos.personasAfectadas !== undefined && datos.personasAfectadas !== ''
          ? datos.personasAfectadas
          : '0';
  const totalFamiliasMostrado = tieneDesgloseFamilias
    ? familiasLista.length
    : datos.familiasAfectadas !== undefined && datos.familiasAfectadas !== ''
      ? datos.familiasAfectadas
      : '0';

  const tieneContadoresVulnerables =
    tieneDesgloseFamilias ||
    (detallesNorm?.cantidadNinos ?? 0) > 0 ||
    (detallesNorm?.cantidadAdultosMayores ?? 0) > 0 ||
    (detallesNorm?.personasDiscapacitadas ?? 0) > 0 ||
    (detallesNorm?.personasElectrodependientes ?? 0) > 0 ||
    (detallesNorm?.mascotasAfectadas ?? 0) > 0;

  const compromisoInmuebleStyle = detallesNorm?.nivelCompromisoVivienda
    ? COMPROMISO_VIVIENDA_STYLES[detallesNorm.nivelCompromisoVivienda] || {
        bg: 'var(--color-bg-light, #ECEFF3)',
        color: 'var(--color-charcoal, #3B3F45)',
        border: '1px solid var(--border-color-neutral, #DFE3E8)',
        label:
          NIVELES_COMPROMISO_VIVIENDA.find(
            (n) => n.value === detallesNorm.nivelCompromisoVivienda
          )?.label || detallesNorm.nivelCompromisoVivienda,
      }
    : {
        bg: '#FFFFFF',
        color: 'var(--color-text-muted, #5F676E)',
        border: '1px solid var(--border-color-neutral, #DFE3E8)',
        label: 'No especificado',
      };

  const urlMapa = tieneCoordenadas
    ? `https://www.openstreetmap.org/?mlat=${datos.latitud}&mlon=${datos.longitud}#map=16/${datos.latitud}/${datos.longitud}`
    : null;

  const actions = (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', gap: '12px', flexWrap: 'wrap' }}>
      <Button
        type="button"
        variant="outline"
        size="md"
        onClick={onClose}
        disabled={guardando}
      >
        Cerrar Detalle
      </Button>

      {esVistaPrevia && onConfirmarGuardado && (
        <Button
          type="button"
          variant="primary"
          size="md"
          onClick={onConfirmarGuardado}
          disabled={guardando}
          style={{
            backgroundColor: 'var(--color-accent-mint, #4FAE9B)',
            color: 'var(--color-white, #FFFFFF)',
          }}
        >
          {guardando ? 'Guardando Evento...' : 'Confirmar y Guardar Evento'}
        </Button>
      )}

      {!esVistaPrevia && puedeFinalizar && onSolicitarFinalizar && (
        <Button
          type="button"
          variant="primary"
          size="md"
          onClick={onSolicitarFinalizar}
          disabled={guardando}
          icon={<CheckCircle2 size={16} />}
        >
          Finalizar Caso Social
        </Button>
      )}
    </div>
  );

  return (
    <Modal
      isOpen={isOpen}
      title={esVistaPrevia ? 'Detalle de Evento de Asistencia Social (Vista Previa)' : 'Detalle de Evento de Asistencia Social'}
      onClose={onClose}
      actions={actions}
      maxWidth="800px"
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5, 20px)' }}>
        {/* Encabezado del caso */}
        <div
          style={{
            padding: 'var(--space-4, 16px)',
            backgroundColor: 'var(--color-bg-light, #ECEFF3)',
            border: '1px solid var(--border-color-neutral, #DFE3E8)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            flexWrap: 'wrap',
            gap: '12px',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  color: 'var(--color-primary-teal, #1B6F7D)',
                  letterSpacing: '0.5px',
                }}
              >
                Código del Evento
              </span>
              {esVistaPrevia && (
                <span
                  style={{
                    backgroundColor: '#FEF3C7',
                    color: '#B45309',
                    fontSize: '11px',
                    fontWeight: 700,
                    padding: '2px 6px',
                    border: '1px solid #FDE68A',
                  }}
                >
                  Borrador en Pantalla
                </span>
              )}
            </div>
            <Heading as="h4" variant="h3" color="charcoal" noMargin>
              {datos.codigo || 'AS-BORRADOR'}
            </Heading>
            <div style={{ fontSize: '13px', color: 'var(--color-text-muted, #5F676E)', marginTop: '2px' }}>
              {tipoLabel}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
            <Chip
              variant={obtenerVarianteChipPrioridad(datos.prioridad)}
              size="md"
              icon={<ShieldAlert size={14} />}
            >
              {getPrioridadLabel(datos.prioridad)}
            </Chip>

            <Chip
              variant={obtenerVarianteChipEstadoAsistenciaSocial(datos.estado)}
              size="md"
            >
              {getEstadoAsistenciaLabel(datos.estado)}
            </Chip>
          </div>
        </div>

        {!esVistaPrevia && datos.id && (
          <div
            style={{
              padding: 'var(--space-4, 16px)',
              backgroundColor: 'var(--color-white, #FFFFFF)',
              border: '1px solid var(--border-color-neutral, #DFE3E8)',
            }}
          >
            <VinculoEventoAtpPanel
              tipoEntidad="EVENTO_ASISTENCIA_SOCIAL"
              entidadId={datos.id}
              eventoAtpId={eventoAtpIdActual}
              readOnly={datos.estado === 'FINALIZADO' || datos.estado === 'DESCARTADO'}
              onCambio={(nuevoEventoAtpId) => {
                setEventoAtpIdActual(nuevoEventoAtpId);
                onEventoAtpCambiado?.(nuevoEventoAtpId);
              }}
            />
          </div>
        )}

        {/* 1. Caracterización del Caso y Daño */}
        <div
          style={{
            padding: 'var(--space-4, 16px)',
            backgroundColor: 'var(--color-white, #FFFFFF)',
            border: '1px solid var(--border-color-neutral, #DFE3E8)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
            <HeartHandshake size={18} color="var(--color-primary-teal, #1B6F7D)" />
            <Heading as="h4" variant="h4" color="teal" noMargin>
              1. Caracterización del Caso y Daño
            </Heading>
          </div>

          <div style={{ marginBottom: '16px' }}>
            <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--color-text-muted, #5F676E)', textTransform: 'uppercase' }}>
              Descripción de la Excepcionalidad Social
            </span>
            <p
              style={{
                marginTop: '4px',
                fontSize: '14px',
                lineHeight: 1.5,
                color: 'var(--color-text-dark, #2B2B2B)',
                backgroundColor: 'var(--color-bg-light, #ECEFF3)',
                padding: '12px',
                borderLeft: '3px solid var(--color-primary-teal, #1B6F7D)',
                whiteSpace: 'pre-wrap',
              }}
            >
              {datos.descripcion || 'Sin descripción ingresada.'}
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px' }}>
            <div style={{ padding: '10px 12px', backgroundColor: 'var(--color-bg-light, #ECEFF3)', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Users size={20} color="var(--color-primary-teal, #1B6F7D)" />
              <div>
                <div style={{ fontSize: '11px', color: 'var(--color-text-muted, #5F676E)', fontWeight: 600 }}>
                  PERSONAS AFECTADAS
                </div>
                <div style={{ fontSize: '16px', fontWeight: 800, color: 'var(--color-text-dark, #2B2B2B)' }}>
                  {totalPersonasMostrado}
                </div>
              </div>
            </div>

            <div style={{ padding: '10px 12px', backgroundColor: 'var(--color-bg-light, #ECEFF3)', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Home size={20} color="var(--color-primary-teal, #1B6F7D)" />
              <div>
                <div style={{ fontSize: '11px', color: 'var(--color-text-muted, #5F676E)', fontWeight: 600 }}>
                  HOGARES / FAMILIAS
                </div>
                <div style={{ fontSize: '16px', fontWeight: 800, color: 'var(--color-text-dark, #2B2B2B)' }}>
                  {totalFamiliasMostrado}
                </div>
              </div>
            </div>

            <div style={{ padding: '10px 12px', backgroundColor: 'var(--color-bg-light, #ECEFF3)', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <LinkIcon size={20} color="var(--color-primary-teal, #1B6F7D)" />
              <div>
                <div style={{ fontSize: '11px', color: 'var(--color-text-muted, #5F676E)', fontWeight: 600 }}>
                  INCIDENTE VINCULADO
                </div>
                <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--color-text-dark, #2B2B2B)' }}>
                  {datos.incidenteCodigo
                    ? datos.incidenteCodigo
                    : datos.incidenteId
                    ? 'Incidente Asociado'
                    : 'Caso Independiente'}
                </div>
              </div>
            </div>

            <div style={{ padding: '10px 12px', backgroundColor: 'var(--color-bg-light, #ECEFF3)', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <UserCheck size={20} color="var(--color-primary-teal, #1B6F7D)" />
              <div>
                <div style={{ fontSize: '11px', color: 'var(--color-text-muted, #5F676E)', fontWeight: 600 }}>
                  ASISTENTE SOCIAL ASIGNADO
                </div>
                <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--color-text-dark, #2B2B2B)' }}>
                  {datos.asistenteSocialNombre || 'Sin asignar (Pendiente)'}
                </div>
                {datos.asignadoPorNombre && (
                  <div style={{ fontSize: '11px', color: 'var(--color-text-muted, #5F676E)', marginTop: '2px' }}>
                    Asignado por {datos.asignadoPorNombre}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div
            data-testid="ficha-desglose-demografico"
            style={{
              marginTop: '14px',
              padding: '12px',
              backgroundColor: 'var(--color-bg-light, #ECEFF3)',
              border: '1px solid var(--border-color-neutral, #DFE3E8)',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '8px',
              }}
            >
              <div
                style={{
                  fontSize: '11px',
                  fontWeight: 700,
                  color: 'var(--color-primary-teal-dark, #14505A)',
                  textTransform: 'uppercase',
                }}
              >
                Evaluación Preliminar y Condición Habitacional
              </div>

              {tieneDesgloseFamilias ? (
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: 700,
                    padding: '2px 8px',
                    backgroundColor: 'var(--color-info-bg, #E0F2F1)',
                    color: 'var(--color-primary-teal-dark, #14505A)',
                    border: '1px solid #80CBC4',
                  }}
                >
                  Desglose por Familia ({familiasLista.length}{' '}
                  {familiasLista.length === 1 ? 'hogar' : 'hogares'})
                </span>
              ) : (
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: 700,
                    padding: '2px 8px',
                    backgroundColor: '#FFFFFF',
                    color: 'var(--color-text-muted, #5F676E)',
                    border: '1px solid var(--border-color-neutral-dark, #CCD2D9)',
                  }}
                >
                  Estimación Aproximada (Sin desglose por familia)
                </span>
              )}
            </div>

            {tieneDesgloseFamilias ? (
              <div style={{ fontSize: '11px', color: 'var(--color-text-muted, #5F676E)' }}>
                Totales calculados desde el desglose familiar (aproximación descartada). Antecedentes preliminares; no constituyen una FIBE (Ficha Básica de Emergencias).
              </div>
            ) : (
              <div style={{ fontSize: '11px', color: 'var(--color-text-muted, #5F676E)' }}>
                Antecedentes preliminares; no constituyen una FIBE (Ficha Básica de Emergencias).
              </div>
            )}

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: '10px',
                backgroundColor: '#FFFFFF',
                border: '1px solid var(--border-color-neutral, #DFE3E8)',
                padding: '10px 12px',
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: '11px',
                    color: 'var(--color-text-muted, #5F676E)',
                    fontWeight: 600,
                    marginBottom: '4px',
                    textTransform: 'uppercase',
                  }}
                >
                  Compromiso Habitacional
                </div>
                <span
                  style={{
                    display: 'inline-block',
                    padding: '2px 8px',
                    fontSize: '11px',
                    fontWeight: 700,
                    backgroundColor: compromisoInmuebleStyle.bg,
                    color: compromisoInmuebleStyle.color,
                    border: compromisoInmuebleStyle.border,
                  }}
                >
                  {compromisoInmuebleStyle.label}
                </span>
              </div>

              <div>
                <div
                  style={{
                    fontSize: '11px',
                    color: 'var(--color-text-muted, #5F676E)',
                    fontWeight: 600,
                    marginBottom: '4px',
                    textTransform: 'uppercase',
                  }}
                >
                  Daños Materiales Estimados
                </div>
                <div
                  style={{
                    fontSize: '12px',
                    color: detallesNorm?.danosEstimados
                      ? 'var(--color-text-dark, #2B2B2B)'
                      : 'var(--color-text-muted, #5F676E)',
                    fontStyle: detallesNorm?.danosEstimados ? 'normal' : 'italic',
                  }}
                >
                  {detallesNorm?.danosEstimados || 'No especificados'}
                </div>
              </div>
            </div>

            {tieneContadoresVulnerables && (
              <div
                data-testid="ficha-resumen-grupos-vulnerables"
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
                  gap: '8px',
                }}
              >
                <div style={{ backgroundColor: '#FFFFFF', border: '1px solid var(--border-color-neutral, #DFE3E8)', padding: '8px 10px' }}>
                  <div style={{ fontSize: '10px', fontWeight: 700, color: 'var(--color-text-muted, #5F676E)', textTransform: 'uppercase' }}>
                    Niños / Adolescentes
                  </div>
                  <div style={{ fontSize: '14px', fontWeight: 800, color: 'var(--color-text-dark, #2B2B2B)' }}>
                    {detallesNorm?.cantidadNinos ?? 0}
                  </div>
                </div>
                <div style={{ backgroundColor: '#FFFFFF', border: '1px solid var(--border-color-neutral, #DFE3E8)', padding: '8px 10px' }}>
                  <div style={{ fontSize: '10px', fontWeight: 700, color: 'var(--color-text-muted, #5F676E)', textTransform: 'uppercase' }}>
                    Adultos Mayores
                  </div>
                  <div style={{ fontSize: '14px', fontWeight: 800, color: 'var(--color-text-dark, #2B2B2B)' }}>
                    {detallesNorm?.cantidadAdultosMayores ?? 0}
                  </div>
                </div>
                <div style={{ backgroundColor: '#FFFFFF', border: '1px solid var(--border-color-neutral, #DFE3E8)', padding: '8px 10px' }}>
                  <div style={{ fontSize: '10px', fontWeight: 700, color: 'var(--color-text-muted, #5F676E)', textTransform: 'uppercase' }}>
                    Discapacidad
                  </div>
                  <div style={{ fontSize: '14px', fontWeight: 800, color: 'var(--color-text-dark, #2B2B2B)' }}>
                    {detallesNorm?.personasDiscapacitadas ?? 0}
                  </div>
                </div>
                <div style={{ backgroundColor: '#FFFFFF', border: '1px solid var(--border-color-neutral, #DFE3E8)', padding: '8px 10px' }}>
                  <div style={{ fontSize: '10px', fontWeight: 700, color: 'var(--color-text-muted, #5F676E)', textTransform: 'uppercase' }}>
                    Electrodependientes
                  </div>
                  <div style={{ fontSize: '14px', fontWeight: 800, color: 'var(--color-text-dark, #2B2B2B)' }}>
                    {detallesNorm?.personasElectrodependientes ?? 0}
                  </div>
                </div>
                <div style={{ backgroundColor: '#FFFFFF', border: '1px solid var(--border-color-neutral, #DFE3E8)', padding: '8px 10px' }}>
                  <div style={{ fontSize: '10px', fontWeight: 700, color: 'var(--color-text-muted, #5F676E)', textTransform: 'uppercase' }}>
                    Mascotas Afectadas
                  </div>
                  <div style={{ fontSize: '14px', fontWeight: 800, color: 'var(--color-text-dark, #2B2B2B)' }}>
                    {detallesNorm?.mascotasAfectadas ?? 0}
                  </div>
                </div>
              </div>
            )}

            {tieneDesgloseFamilias && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {familiasLista.map((fam, idx) => {
                  const famStyle = fam.nivelCompromisoVivienda
                    ? COMPROMISO_VIVIENDA_STYLES[fam.nivelCompromisoVivienda] || {
                        bg: 'var(--color-bg-light, #ECEFF3)',
                        color: 'var(--color-primary-teal, #1B6F7D)',
                        border: '1px solid var(--border-color-neutral, #DFE3E8)',
                        label:
                          NIVELES_COMPROMISO_VIVIENDA.find(
                            (n) => n.value === fam.nivelCompromisoVivienda
                          )?.label || fam.nivelCompromisoVivienda,
                      }
                    : null;
                  return (
                    <div
                      key={fam.id || idx}
                      data-testid={`ficha-familia-item-${idx}`}
                      style={{
                        padding: '8px 10px',
                        backgroundColor: '#FFFFFF',
                        border: '1px solid var(--border-color-neutral, #DFE3E8)',
                        borderLeft: '3px solid var(--color-primary-teal, #1B6F7D)',
                        fontSize: '12px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '4px',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px' }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontWeight: 700 }}>
                          <Users size={13} color="var(--color-primary-teal, #1B6F7D)" />
                          <span>
                            Familia #{idx + 1}
                            {fam.referencia?.trim() ? ` — ${fam.referencia.trim()}` : ''}
                          </span>
                        </span>
                        {famStyle && (
                          <span
                            style={{
                              fontSize: '11px',
                              fontWeight: 700,
                              padding: '1px 6px',
                              backgroundColor: famStyle.bg,
                              color: famStyle.color,
                              border: famStyle.border,
                            }}
                          >
                            {famStyle.label}
                          </span>
                        )}
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 12px', color: 'var(--color-charcoal, #3B3F45)' }}>
                        <span>
                          <strong>Integrantes:</strong> {fam.nucleoFamiliarTotal}
                        </span>
                        {Array.isArray(fam.integrantes) && fam.integrantes.length > 0 && (
                          <span>
                            <strong>Sexo/Edad:</strong>{' '}
                            {(() => {
                              const r = resumirIntegrantesSocial(fam.integrantes);
                              return `Adultas ${r.adultasH}H/${r.adultasM}M · NNA ${r.nnaH}H/${r.nnaM}M`;
                            })()}
                          </span>
                        )}
                        <span>
                          <strong>Niños/Adolescentes:</strong> {fam.cantidadNinos ?? 0}
                        </span>
                        <span>
                          <strong>Adultos mayores:</strong> {fam.cantidadAdultosMayores ?? 0}
                        </span>
                        <span>
                          <strong>Discapacidad:</strong> {fam.personasDiscapacitadas ?? 0}
                        </span>
                        <span>
                          <strong>Electrodependientes:</strong> {fam.personasElectrodependientes ?? 0}
                        </span>
                        <span>
                          <strong>Mascotas:</strong> {fam.mascotasAfectadas ?? 0}
                        </span>
                      </div>
                      {(fam.contactoNombre?.trim() ||
                        fam.contactoTelefono?.trim() ||
                        fam.contactoRut?.trim()) && (
                        <div
                          style={{
                            marginTop: '4px',
                            paddingTop: '4px',
                            borderTop: '1px dashed var(--border-color-neutral, #DFE3E8)',
                            fontSize: '11px',
                            color: 'var(--color-text-muted, #5F676E)',
                            display: 'flex',
                            flexWrap: 'wrap',
                            gap: '4px 10px',
                          }}
                        >
                          <span>
                            <strong>Contacto preliminar:</strong>{' '}
                            {fam.contactoNombre?.trim() || 'Sin nombre'}
                          </span>
                          {fam.contactoTelefono?.trim() && (
                            <span>Tel: {fam.contactoTelefono.trim()}</span>
                          )}
                          {fam.contactoRut?.trim() && (
                            <span>RUT: {fam.contactoRut.trim()}</span>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* 2. Ubicación Georreferenciada */}
        <div
          style={{
            padding: 'var(--space-4, 16px)',
            backgroundColor: 'var(--color-white, #FFFFFF)',
            border: '1px solid var(--border-color-neutral, #DFE3E8)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
            <MapPin size={18} color="var(--color-primary-teal, #1B6F7D)" />
            <Heading as="h4" variant="h4" color="teal" noMargin>
              2. Ubicación Georreferenciada
            </Heading>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div>
              <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--color-text-muted, #5F676E)', textTransform: 'uppercase' }}>
                Dirección / Calle de Referencia
              </span>
              <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--color-text-dark, #2B2B2B)', marginTop: '2px' }}>
                {datos.direccionTexto || 'Sin dirección ingresada'}
              </div>
            </div>

            {datos.cuadranteNombre && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--color-charcoal, #3B3F45)' }}>
                <Building2 size={15} color="var(--color-primary-teal, #1B6F7D)" />
                <span><strong>Cuadrante Territorial:</strong> {datos.cuadranteNombre}</span>
              </div>
            )}

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '8px',
                padding: '10px 12px',
                backgroundColor: 'var(--color-bg-light, #ECEFF3)',
                fontSize: '13px',
              }}
            >
              <div>
                <span style={{ color: 'var(--color-text-muted, #5F676E)' }}>Coordenadas: </span>
                {tieneCoordenadas ? (
                  <span style={{ fontWeight: 700, color: 'var(--color-charcoal, #3B3F45)', fontFamily: 'monospace' }}>
                    {datos.latitud}, {datos.longitud}
                  </span>
                ) : (
                  <span style={{ fontStyle: 'italic', color: '#888' }}>No fijadas en el mapa</span>
                )}
              </div>

              {tieneCoordenadas && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleCopiarCoordenadas}
                    style={{ border: '1px solid var(--border-color-neutral, #DFE3E8)', padding: '3px 8px' }}
                  >
                    {copiado ? <Check size={13} color="green" /> : <Copy size={13} />}
                    <span style={{ marginLeft: '4px' }}>{copiado ? 'Copiado' : 'Copiar'}</span>
                  </Button>

                  {urlMapa && (
                    <a
                      href={urlMapa}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        fontSize: '12px',
                        color: 'var(--color-primary-teal, #1B6F7D)',
                        textDecoration: 'none',
                        fontWeight: 600,
                      }}
                    >
                      <ExternalLink size={13} />
                      <span>Ver mapa OSM</span>
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 3. Datos Preliminares de Contacto */}
        <div
          style={{
            padding: 'var(--space-4, 16px)',
            backgroundColor: 'var(--color-white, #FFFFFF)',
            border: '1px solid var(--border-color-neutral, #DFE3E8)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <User size={18} color="var(--color-primary-teal, #1B6F7D)" />
            <Heading as="h4" variant="h4" color="teal" noMargin>
              {tieneDesgloseFamilias
                ? '3. Datos Preliminares de Contacto por Familia'
                : '3. Datos Preliminares de Contacto'}
            </Heading>
          </div>

          <div
            style={{
              fontSize: '12px',
              color: 'var(--color-text-muted, #5F676E)',
              marginBottom: '12px',
            }}
          >
            Antecedentes preliminares de contacto; no corresponden a la FIBE formal (Ficha Básica de Emergencias).
          </div>

          {tieneDesgloseFamilias ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {familiasLista.map((fam, idx) => {
                const tieneContactoFam = Boolean(
                  fam.contactoNombre?.trim() ||
                    fam.contactoTelefono?.trim() ||
                    fam.contactoRut?.trim()
                );
                return (
                  <div
                    key={fam.id || idx}
                    data-testid={`detalle-contacto-familia-${idx}`}
                    style={{
                      padding: '10px 12px',
                      backgroundColor: 'var(--color-bg-light, #ECEFF3)',
                      border: '1px solid var(--border-color-neutral, #DFE3E8)',
                      borderLeft: '3px solid var(--color-primary-teal, #1B6F7D)',
                    }}
                  >
                    <div
                      style={{
                        fontSize: '12px',
                        fontWeight: 700,
                        color: 'var(--color-charcoal-dark, #24272B)',
                        marginBottom: '6px',
                      }}
                    >
                      Familia #{idx + 1}
                      {fam.referencia?.trim() ? ` — ${fam.referencia.trim()}` : ''}
                    </div>
                    {tieneContactoFam ? (
                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                          gap: '8px',
                          fontSize: '13px',
                        }}
                      >
                        <div>
                          <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--color-text-muted, #5F676E)', textTransform: 'uppercase' }}>
                            Nombre
                          </span>
                          <div style={{ fontWeight: 600 }}>
                            {fam.contactoNombre?.trim() || 'No especificado'}
                          </div>
                        </div>
                        <div>
                          <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--color-text-muted, #5F676E)', textTransform: 'uppercase' }}>
                            Teléfono
                          </span>
                          <div style={{ fontWeight: 600 }}>
                            {fam.contactoTelefono?.trim()
                              ? formatearTelefonoVisual(fam.contactoTelefono)
                              : 'No especificado'}
                          </div>
                        </div>
                        <div>
                          <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--color-text-muted, #5F676E)', textTransform: 'uppercase' }}>
                            RUT
                          </span>
                          <div style={{ fontWeight: 600 }}>
                            {fam.contactoRut?.trim()
                              ? formatearRutVisual(fam.contactoRut)
                              : 'No especificado'}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div style={{ fontSize: '12px', color: 'var(--color-text-muted, #5F676E)', fontStyle: 'italic' }}>
                        Sin contacto preliminar registrado
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
              <div>
                <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--color-text-muted, #5F676E)', textTransform: 'uppercase' }}>
                  Nombre de Contacto / Jefe Hogar
                </span>
                <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-text-dark, #2B2B2B)', marginTop: '2px' }}>
                  {datos.contactoNombre || 'No especificado'}
                </div>
              </div>

              <div>
                <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--color-text-muted, #5F676E)', textTransform: 'uppercase' }}>
                  Teléfono de Contacto
                </span>
                <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-text-dark, #2B2B2B)', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  {datos.contactoTelefono ? (
                    <>
                      <Phone size={13} color="var(--color-primary-teal, #1B6F7D)" />
                      <span>{formatearTelefonoVisual(datos.contactoTelefono)}</span>
                    </>
                  ) : (
                    'No especificado'
                  )}
                </div>
              </div>

              <div>
                <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--color-text-muted, #5F676E)', textTransform: 'uppercase' }}>
                  RUT
                </span>
                <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-text-dark, #2B2B2B)', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  {datos.contactoRut ? (
                    <>
                      <FileText size={13} color="var(--color-primary-teal, #1B6F7D)" />
                      <span>{formatearRutVisual(datos.contactoRut)}</span>
                    </>
                  ) : (
                    'No especificado'
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 4. Cierre del Caso Social (HU-72) */}
        {datos.estado === 'FINALIZADO' && (
          <div
            style={{
              padding: 'var(--space-4, 16px)',
              backgroundColor: 'var(--color-success-bg, #E8F5E9)',
              border: '1px solid #A5D6A7',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
              <CheckCircle2 size={18} color="var(--color-success, #2E7D32)" />
              <Heading as="h4" variant="h4" color="teal" noMargin>
                4. Cierre del Caso Social
              </Heading>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
              <div>
                <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--color-text-muted, #5F676E)', textTransform: 'uppercase' }}>
                  Fecha de Cierre
                </span>
                <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-text-dark, #2B2B2B)', marginTop: '2px' }}>
                  {datos.fechaCierre
                    ? formatearFechaHoraChile(datos.fechaCierre)
                    : 'Sin fecha registrada'}
                </div>
              </div>

              <div style={{ gridColumn: '1 / -1' }}>
                <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--color-text-muted, #5F676E)', textTransform: 'uppercase' }}>
                  Resumen de Dictamen Final
                </span>
                <p
                  style={{
                    marginTop: '4px',
                    marginBottom: 0,
                    fontSize: '13px',
                    lineHeight: 1.5,
                    color: 'var(--color-text-dark, #2B2B2B)',
                    whiteSpace: 'pre-wrap',
                  }}
                >
                  {datos.observacionesCierre || 'Sin observaciones de cierre registradas.'}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Ficha Básica de Emergencia (FIBE) — DGRD (HU-71) */}
        {(datos.folioFibe || datos.nivelDanoVivienda || datos.observacionesFibe) && (
          <div
            data-testid="ficha-fibe-oficial-detalle"
            style={{
              padding: '14px 16px',
              backgroundColor: 'var(--color-info-bg, #E0F2F1)',
              border: '1px solid var(--color-primary-teal, #1B6F7D)',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '8px',
              }}
            >
              <span
                style={{
                  fontSize: '12px',
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  color: 'var(--color-primary-teal-dark, #14505A)',
                  letterSpacing: '0.4px',
                }}
              >
                Ficha Básica de Emergencia (FIBE) — DGRD
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                {datos.fibeRegistradaEn && (
                  <span style={{ fontSize: '11px', color: 'var(--color-primary-teal-dark, #14505A)' }}>
                    Registrada el {formatearFechaHoraChile(datos.fibeRegistradaEn)}
                  </span>
                )}
                {!esVistaPrevia && datos.id && datos.folioFibe && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={descargandoPdf}
                    icon={<FileDown size={14} />}
                    onClick={async () => {
                      if (!datos.id) return;
                      setErrorPdf(null);
                      setDescargandoPdf(true);
                      try {
                        await descargarFichaFibePdf(datos.id, datos.folioFibe);
                      } catch (err: unknown) {
                        setErrorPdf(
                          err instanceof AsistenciaSocialServiceError
                            ? err.message
                            : 'No fue posible descargar el PDF de la Ficha FIBE.'
                        );
                      } finally {
                        setDescargandoPdf(false);
                      }
                    }}
                  >
                    {descargandoPdf ? 'Generando PDF...' : 'Descargar Ficha FIBE (PDF)'}
                  </Button>
                )}
              </div>
            </div>

            {errorPdf && (
              <div
                role="alert"
                style={{
                  padding: '8px 10px',
                  backgroundColor: 'var(--color-danger-bg, #FFEBEE)',
                  border: '1px solid var(--color-danger, #D32F2F)',
                  color: 'var(--color-danger, #D32F2F)',
                  fontSize: '12px',
                  fontWeight: 600,
                }}
              >
                {errorPdf}
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '12px' }}>
              <div>
                <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--color-primary-teal-dark, #14505A)', textTransform: 'uppercase' }}>
                  Folio Oficial FIBE
                </div>
                <div style={{ fontSize: '14px', fontWeight: 800, fontFamily: 'monospace', color: 'var(--color-text-dark, #2B2B2B)', marginTop: '2px' }}>
                  {datos.folioFibe || 'Sin folio'}
                </div>
              </div>

              <div>
                <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--color-primary-teal-dark, #14505A)', textTransform: 'uppercase' }}>
                  Integrantes Evaluados (FIBE)
                </div>
                <div style={{ fontSize: '14px', fontWeight: 800, color: 'var(--color-text-dark, #2B2B2B)', marginTop: '2px' }}>
                  {datos.personasAfectadas !== undefined && datos.personasAfectadas !== ''
                    ? datos.personasAfectadas
                    : '0'}
                </div>
              </div>

              <div>
                <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--color-primary-teal-dark, #14505A)', textTransform: 'uppercase' }}>
                  Nivel de Daño en Vivienda
                </div>
                <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--color-text-dark, #2B2B2B)', marginTop: '2px' }}>
                  {NIVELES_DANO_VIVIENDA_FIBE.find((n) => n.value === datos.nivelDanoVivienda)?.label ||
                    NIVELES_COMPROMISO_VIVIENDA.find((n) => n.value === datos.nivelDanoVivienda)?.label ||
                    datos.nivelDanoVivienda ||
                    'No especificado'}
                </div>
              </div>
            </div>

            {datos.observacionesFibe && (
              <div>
                <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--color-primary-teal-dark, #14505A)', textTransform: 'uppercase' }}>
                  Observaciones Sociales de Terreno
                </div>
                <div style={{ fontSize: '13px', color: 'var(--color-text-dark, #2B2B2B)', marginTop: '2px', lineHeight: 1.45 }}>
                  {datos.observacionesFibe}
                </div>
              </div>
            )}

            {datos.datosFibe && (
              <div
                data-testid="ficha-fibe-completa-detalle"
                style={{
                  marginTop: '6px',
                  paddingTop: '10px',
                  borderTop: '1px solid var(--color-primary-teal, #1B6F7D)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px',
                  fontSize: '12px',
                  color: 'var(--color-text-dark, #2B2B2B)',
                }}
              >
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '8px', backgroundColor: '#FFFFFF', padding: '10px', border: '1px solid var(--border-color-neutral, #DFE3E8)' }}>
                  <div>
                    <strong>1. Dirección del Hogar:</strong>{' '}
                    {datos.datosFibe.direccionHogar.calle} {datos.datosFibe.direccionHogar.numero},{' '}
                    {datos.datosFibe.direccionHogar.comuna} ({datos.datosFibe.direccionHogar.zona === 'URBANA' ? 'Urbana' : 'Rural'})
                    {datos.datosFibe.direccionHogar.utmEste && datos.datosFibe.direccionHogar.utmNorte
                      ? ` · UTM ${datos.datosFibe.direccionHogar.utmHuso ?? ''} E:${datos.datosFibe.direccionHogar.utmEste} N:${datos.datosFibe.direccionHogar.utmNorte}`
                      : ''}
                  </div>
                  <div>
                    <strong>2. Composición del Hogar:</strong>{' '}
                    {datos.datosFibe.composicionHogar.integrantes.length} integrante(s) ·{' '}
                    Embarazadas: {datos.datosFibe.composicionHogar.numeroEmbarazadas} ·{' '}
                    Enf. crónicos: {datos.datosFibe.composicionHogar.numeroEnfermosCronicos}
                  </div>
                  <div>
                    <strong>3. Necesidades Básicas (Top 3):</strong>{' '}
                    {datos.datosFibe.necesidadesEspeciales.necesidadesBasicasPrioritarias.length > 0
                      ? datos.datosFibe.necesidadesEspeciales.necesidadesBasicasPrioritarias
                          .map((n) => {
                            const lbl =
                              NECESIDADES_BASICAS_FIBE.find((c) => c.value === n.categoria)?.label ||
                              n.categoria;
                            return `${n.prioridad}° ${lbl}${n.tipoPanales ? ` (${n.tipoPanales === 'ADULTO' ? 'Adulto' : n.tipoPanales === 'AMBOS' ? 'Adulto y Niño' : 'Niño'})` : ''}`;
                          })
                          .join(', ')
                      : 'Sin prioridades declaradas'}
                  </div>
                  <div>
                    <strong>4. Vivienda y Servicios:</strong>{' '}
                    {TIPOS_VIVIENDA_FIBE.find((t) => t.value === datos.datosFibe?.informacionVivienda.tipoVivienda)?.label ||
                      datos.datosFibe.informacionVivienda.tipoVivienda}{' '}
                    ·{' '}
                    {OCUPACION_SITIO_FIBE.find((o) => o.value === datos.datosFibe?.informacionVivienda.ocupacionSitio)?.label ||
                      datos.datosFibe.informacionVivienda.ocupacionSitio}{' '}
                    · Duerme:{' '}
                    {DONDE_DUERME_FIBE.find((d) => d.value === datos.datosFibe?.informacionVivienda.dondeDuermeActualmente)?.label ||
                      datos.datosFibe.informacionVivienda.dondeDuermeActualmente}
                  </div>
                  <div>
                    <strong>5. Apreciación de Daño:</strong>{' '}
                    Enseres:{' '}
                    {AFECTACION_ENSERES_FIBE.find((e) => e.value === datos.datosFibe?.apreciacionDano.afectacionEnseres)?.label ||
                      datos.datosFibe.apreciacionDano.afectacionEnseres}{' '}
                    · Vivienda:{' '}
                    {AFECTACION_VIVIENDA_FIBE.find((v) => v.value === datos.datosFibe?.apreciacionDano.afectacionVivienda)?.label ||
                      datos.datosFibe.apreciacionDano.afectacionVivienda}{' '}
                    · Habitable: {datos.datosFibe.apreciacionDano.viviendaPuedeSerHabitada ? 'Sí' : 'No'}
                  </div>
                  <div>
                    <strong>6. Redes y Firmas:</strong>{' '}
                    Ayuda corto plazo: {datos.datosFibe.redesParticipacion.puedeRecibirAyudaCortoPlazo ? 'Sí' : 'No'}
                    {datos.datosFibe.redesParticipacion.tiposAyuda.length > 0
                      ? ` (${datos.datosFibe.redesParticipacion.tiposAyuda
                          .map((t) => TIPOS_AYUDA_REDES_FIBE.find((x) => x.value === t)?.label || t)
                          .join(', ')})`
                      : ''}
                    {' · '}Encuestado/a: {datos.datosFibe.firmas.encuestadoNombreCompleto} ({formatearRutVisual(datos.datosFibe.firmas.encuestadoRut)}) ·{' '}
                    Encuestador/a: {datos.datosFibe.firmas.encuestadorNombreCompleto}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 5. Trazabilidad Institucional */}
        <div
          style={{
            padding: '12px 16px',
            backgroundColor: 'var(--color-bg-light, #ECEFF3)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '8px',
            fontSize: '12px',
            color: 'var(--color-text-muted, #5F676E)',
          }}
        >
          <div>
            <strong>Registrado por: </strong>
            <span>{datos.creadoPorNombre || 'Usuario en sesión'}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Calendar size={13} />
              <span>
                <strong>Creado: </strong>
                {datos.creadoEn
                  ? formatearFechaHoraChile(datos.creadoEn)
                  : formatearFechaHoraChile(new Date().toISOString())}
              </span>
            </div>
            {datos.actualizadoEn && (
              <div>
                <strong>Última actualización: </strong>
                <span>{formatearFechaHoraChile(datos.actualizadoEn)}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}
