'use client';

import React, { useEffect, useState } from 'react';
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
} from 'lucide-react';
import Modal from '@/components/common/Modal';
import Button from '@/components/ui/Button';
import Heading from '@/components/ui/Heading';
import { TIPOS_AFECTACION_SOCIAL } from '@/types/asistenciaSocial';
import { VinculoEventoAtpPanel } from '@/components/eventos-atp/VinculoEventoAtpPanel';
import type { PrioridadEventoSocial, TipoAfectacionSocial } from '@/types/asistenciaSocial';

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
  delegacionNombre?: string | null;
  incidenteId?: string | null;
  incidenteCodigo?: string | null;
  contactoNombre?: string | null;
  contactoTelefono?: string | null;
  contactoRut?: string | null;
  creadoPorNombre?: string | null;
  creadoEn?: string | null;
  estado?: string;
  fechaCierre?: string | null;
  observacionesCierre?: string | null;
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

const PRIORIDAD_STYLES: Record<string, { bg: string; color: string; border: string; label: string }> = {
  CRITICA: {
    bg: 'var(--color-danger-bg, #FFEBEE)',
    color: 'var(--color-danger, #D32F2F)',
    border: '1px solid var(--color-danger, #D32F2F)',
    label: 'Crítica — Inminente',
  },
  ALTA: {
    bg: 'var(--color-warning-bg, #FFF3E0)',
    color: 'var(--color-warning, #E65100)',
    border: '1px solid #FFB74D',
    label: 'Alta — Daño severo',
  },
  MEDIA: {
    bg: 'var(--color-info-bg, #E0F2F1)',
    color: 'var(--color-primary-teal, #1B6F7D)',
    border: '1px solid var(--color-accent-mint, #4FAE9B)',
    label: 'Media — Moderada',
  },
  BAJA: {
    bg: 'var(--color-bg-light, #ECEFF3)',
    color: 'var(--color-charcoal, #3B3F45)',
    border: '1px solid var(--border-color-neutral, #DFE3E8)',
    label: 'Baja — Preventiva',
  },
};

const ESTADO_ESTILOS: Record<string, { bg: string; color: string; border: string }> = {
  PENDIENTE: { bg: '#FFF8E1', color: '#F57F17', border: '1px solid #FFE082' },
  ASIGNADO: {
    bg: 'var(--color-info-bg, #E0F2F1)',
    color: 'var(--color-primary-teal, #1B6F7D)',
    border: '1px solid #80CBC4',
  },
  EN_EVALUACION_FIBE: { bg: '#E8EAF6', color: '#283593', border: '1px solid #9FA8DA' },
  FINALIZADO: {
    bg: 'var(--color-success-bg, #E8F5E9)',
    color: 'var(--color-success, #2E7D32)',
    border: '1px solid #A5D6A7',
  },
  DESCARTADO: {
    bg: 'var(--color-bg-light, #ECEFF3)',
    color: 'var(--color-text-muted, #5F676E)',
    border: '1px solid #DFE3E8',
  },
};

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
  const prioridadInfo = PRIORIDAD_STYLES[datos.prioridad] || {
    bg: 'var(--color-bg-light, #ECEFF3)',
    color: 'var(--color-text-muted, #5F676E)',
    border: '1px solid var(--border-color-neutral, #DFE3E8)',
    label: datos.prioridad || 'Sin seleccionar',
  };
  const estadoInfo =
    ESTADO_ESTILOS[datos.estado ?? 'PENDIENTE'] ?? ESTADO_ESTILOS.PENDIENTE;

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
        Cerrar Ficha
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
      title={esVistaPrevia ? 'Ficha de Evento Social (Vista Previa)' : 'Ficha de Asistencia Social FIBE'}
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
            {/* Badge de Prioridad */}
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                padding: '4px 10px',
                fontSize: '12px',
                fontWeight: 700,
                backgroundColor: prioridadInfo.bg,
                color: prioridadInfo.color,
                border: prioridadInfo.border,
                textTransform: 'uppercase',
              }}
            >
              <ShieldAlert size={14} />
              {prioridadInfo.label}
            </span>

            {/* Badge de Estado */}
            <span
              style={{
                display: 'inline-block',
                padding: '4px 10px',
                fontSize: '12px',
                fontWeight: 700,
                backgroundColor: estadoInfo.bg,
                color: estadoInfo.color,
                border: estadoInfo.border,
                textTransform: 'uppercase',
              }}
            >
              {datos.estado ? datos.estado.replace(/_/g, ' ') : 'PENDIENTE FIBE'}
            </span>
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
                  {datos.personasAfectadas !== undefined && datos.personasAfectadas !== ''
                    ? datos.personasAfectadas
                    : '0'}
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
                  {datos.familiasAfectadas !== undefined && datos.familiasAfectadas !== ''
                    ? datos.familiasAfectadas
                    : '0'}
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

            {datos.delegacionNombre && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--color-charcoal, #3B3F45)' }}>
                <Building2 size={15} color="var(--color-primary-teal, #1B6F7D)" />
                <span><strong>Delegación Territorial:</strong> {datos.delegacionNombre}</span>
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
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
            <User size={18} color="var(--color-primary-teal, #1B6F7D)" />
            <Heading as="h4" variant="h4" color="teal" noMargin>
              3. Datos Preliminares de Contacto
            </Heading>
          </div>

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
                    <span>{datos.contactoTelefono}</span>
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
                    <span>{datos.contactoRut}</span>
                  </>
                ) : (
                  'No especificado'
                )}
              </div>
            </div>
          </div>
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
                    ? new Date(datos.fechaCierre).toLocaleString('es-CL')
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
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Calendar size={13} />
            <span>
              {datos.creadoEn
                ? new Date(datos.creadoEn).toLocaleString('es-CL')
                : new Date().toLocaleString('es-CL')}
            </span>
          </div>
        </div>
      </div>
    </Modal>
  );
}
