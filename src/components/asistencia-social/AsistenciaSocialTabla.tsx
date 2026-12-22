'use client';

import React, { useEffect, useState } from 'react';
import type {
  EventoAsistenciaSocialItem,
  PrioridadEventoSocial,
  EstadoEventoSocial,
} from '@/types/asistenciaSocial';
import { TIPOS_AFECTACION_SOCIAL } from '@/types/asistenciaSocial';
import Pagination from '@/components/common/Pagination';
import Button from '@/components/ui/Button';
import Chip from '@/components/ui/Chip';
import {
  obtenerVarianteChipEstadoAsistenciaSocial,
  obtenerVarianteChipPrioridad,
} from '@/lib/utils/chipVariants';
import { MapPin, Users, Phone, User, Calendar, Eye, UserCheck, CheckCircle2, FileCheck2, FileDown } from 'lucide-react';
import {
  descargarFichaFibePdf,
  AsistenciaSocialServiceError,
} from '@/services/asistenciaSocialService';
import EventoAsistenciaSocialDetalleModal from './EventoAsistenciaSocialDetalleModal';
import ModalAsignarAsistenteSocial from './ModalAsignarAsistenteSocial';
import ModalFinalizarCasoSocial from './ModalFinalizarCasoSocial';
import RegistrarFichaFibeModal from './RegistrarFichaFibeModal';

interface AsistenciaSocialTablaProps {
  eventos: EventoAsistenciaSocialItem[];
  eventosConocidos?: Record<string, EventoAsistenciaSocialItem>;
  meta: {
    total: number;
    pagina: number;
    limite: number;
    totalPaginas: number;
  };
  onCambiarPagina: (nuevaPagina: number) => void;
  onCambiarLimite?: (nuevoLimite: number) => void;
  cargando?: boolean;
  puedeAsignar?: boolean;
  puedeGestionarFibe?: boolean;
  esAdmin?: boolean;
  usuarioId?: string;
  onEventoActualizado?: (evento?: EventoAsistenciaSocialItem) => void;
  onModalAbiertoChange?: (abierto: boolean) => void;
}

function getPrioridadLabel(prioridad: PrioridadEventoSocial | string): string {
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
      return prioridad;
  }
}

function getEstadoAsistenciaLabel(estado: EstadoEventoSocial | string): string {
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
      return estado.replace(/_/g, ' ');
  }
}

function getTipoAfectacionLabel(tipo: string): string {
  const encontrado = TIPOS_AFECTACION_SOCIAL.find((t) => t.value === tipo);
  return encontrado ? encontrado.label : tipo;
}

export default function AsistenciaSocialTabla({
  eventos,
  eventosConocidos,
  meta,
  onCambiarPagina,
  onCambiarLimite,
  cargando = false,
  puedeAsignar = false,
  puedeGestionarFibe = false,
  esAdmin = false,
  usuarioId,
  onEventoActualizado,
  onModalAbiertoChange,
}: AsistenciaSocialTablaProps) {
  const [eventoSeleccionadoId, setEventoSeleccionadoId] = useState<string | null>(null);
  const [casoAFinalizar, setCasoAFinalizar] = useState<EventoAsistenciaSocialItem | null>(null);

  const [eventoParaAsignar, setEventoParaAsignar] = useState<EventoAsistenciaSocialItem | null>(null);
  const [eventoParaFibe, setEventoParaFibe] = useState<EventoAsistenciaSocialItem | null>(null);
  const [confirmacionMensaje, setConfirmacionMensaje] = useState<string | null>(null);
  const [ultimoEventoFibeGuardado, setUltimoEventoFibeGuardado] =
    useState<EventoAsistenciaSocialItem | null>(null);
  const [descargandoPdfId, setDescargandoPdfId] = useState<string | null>(null);
  const [errorPdf, setErrorPdf] = useState<string | null>(null);

  useEffect(() => {
    onModalAbiertoChange?.(
      Boolean(
        eventoSeleccionadoId ||
          casoAFinalizar ||
          eventoParaAsignar ||
          eventoParaFibe
      )
    );
  }, [
    eventoSeleccionadoId,
    casoAFinalizar,
    eventoParaAsignar,
    eventoParaFibe,
    onModalAbiertoChange,
  ]);

  const eventoSeleccionado = eventoSeleccionadoId
    ? eventosConocidos?.[eventoSeleccionadoId] ??
      eventos.find((e) => e.id === eventoSeleccionadoId) ??
      null
    : null;

  const handleAsignacionExitosa = (actualizado: EventoAsistenciaSocialItem) => {
    setUltimoEventoFibeGuardado(null);
    setConfirmacionMensaje(
      `Caso ${actualizado.codigo} asignado a ${actualizado.asistenteSocialNombre || 'asistente social'}.`
    );
    onEventoActualizado?.(actualizado);
  };

  const handleFibeRegistrada = (actualizado: EventoAsistenciaSocialItem) => {
    const estabaEnEvaluacion = eventoParaFibe?.estado === 'EN_EVALUACION_FIBE';
    setUltimoEventoFibeGuardado(actualizado);
    setConfirmacionMensaje(
      estabaEnEvaluacion
        ? `Ficha FIBE (${actualizado.folioFibe || 'actualizada'}) actualizada para el caso ${actualizado.codigo}.`
        : `Ficha FIBE (${actualizado.folioFibe || 'registrada'}) guardada para el caso ${actualizado.codigo}. Estado actualizado a En Evaluación FIBE.`
    );
    onEventoActualizado?.(actualizado);
  };

  const handleDescargarPdf = async (evento: EventoAsistenciaSocialItem) => {
    setErrorPdf(null);
    setDescargandoPdfId(evento.id);
    try {
      await descargarFichaFibePdf(evento.id, evento.folioFibe);
    } catch (err: unknown) {
      if (err instanceof AsistenciaSocialServiceError) {
        setErrorPdf(err.message);
      } else {
        setErrorPdf('No fue posible descargar el PDF de la Ficha FIBE.');
      }
    } finally {
      setDescargandoPdfId(null);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4, 16px)' }}>
      {confirmacionMensaje && (
        <div
          role="status"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            padding: '10px 14px',
            backgroundColor: 'var(--color-success-bg, #E8F5E9)',
            border: '1px solid var(--color-success, #2E7D32)',
            color: 'var(--color-success, #2E7D32)',
            fontSize: 'var(--font-size-sm, 13px)',
            fontWeight: 600,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CheckCircle2 size={16} />
            <span>{confirmacionMensaje}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {ultimoEventoFibeGuardado?.folioFibe && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handleDescargarPdf(ultimoEventoFibeGuardado)}
                disabled={descargandoPdfId === ultimoEventoFibeGuardado.id}
                icon={<FileDown size={14} />}
              >
                {descargandoPdfId === ultimoEventoFibeGuardado.id
                  ? 'Generando PDF...'
                  : 'Descargar FIBE (PDF)'}
              </Button>
            )}
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setConfirmacionMensaje(null);
                setUltimoEventoFibeGuardado(null);
              }}
            >
              Cerrar
            </Button>
          </div>
        </div>
      )}
      {errorPdf && (
        <div
          role="alert"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            padding: '10px 14px',
            backgroundColor: 'var(--color-danger-bg, #FFEBEE)',
            border: '1px solid var(--color-danger, #D32F2F)',
            color: 'var(--color-danger, #D32F2F)',
            fontSize: 'var(--font-size-sm, 13px)',
            fontWeight: 600,
          }}
        >
          <span>{errorPdf}</span>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setErrorPdf(null)}
          >
            Cerrar
          </Button>
        </div>
      )}
      <div
        style={{
          width: '100%',
          overflowX: 'auto',
          backgroundColor: '#FFFFFF',
          border: '1px solid var(--border-color-neutral, #DFE3E8)',
          boxShadow: 'var(--shadow-none)',
        }}
      >
        <table
          style={{
            width: '100%',
            borderCollapse: 'collapse',
            textAlign: 'left',
            fontSize: 'var(--font-size-sm, 13px)',
          }}
        >
          <thead>
            <tr
              style={{
                backgroundColor: 'var(--color-bg-light, #ECEFF3)',
                borderBottom: '2px solid var(--border-color-neutral-dark, #CCD2D9)',
                color: 'var(--color-charcoal, #3B3F45)',
                fontWeight: 700,
              }}
            >
              <th style={{ padding: '12px 16px' }}>Código / Prioridad</th>
              <th style={{ padding: '12px 16px' }}>Afectación</th>
              <th style={{ padding: '12px 16px' }}>Ubicación y Sector</th>
              <th style={{ padding: '12px 16px' }}>Afectados</th>
              <th style={{ padding: '12px 16px' }}>Contacto</th>
              <th style={{ padding: '12px 16px' }}>Estado</th>
              <th style={{ padding: '12px 16px' }}>Fecha Registro</th>
              <th style={{ padding: '12px 16px', textAlign: 'right' }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {cargando ? (
              <tr>
                <td colSpan={8} style={{ padding: '32px', textAlign: 'center', color: '#666' }}>
                  Cargando eventos de asistencia social...
                </td>
              </tr>
            ) : eventos.length === 0 ? (
              <tr>
                <td colSpan={8} style={{ padding: '32px', textAlign: 'center', color: '#666' }}>
                  No hay eventos registrados.
                </td>
              </tr>
            ) : (
              eventos.map((evento) => {
                return (
                  <tr
                    key={evento.id}
                    style={{
                      borderBottom: '1px solid var(--border-color-neutral, #DFE3E8)',
                      transition: 'background-color 0.15s ease',
                    }}
                  >
                    <td style={{ padding: '12px 16px', verticalAlign: 'top' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <span
                          style={{
                            fontWeight: 700,
                            fontFamily: 'monospace',
                            fontSize: '13px',
                            color: 'var(--color-charcoal-dark, #24272B)',
                          }}
                        >
                          {evento.codigo}
                        </span>
                        <Chip
                          variant={obtenerVarianteChipPrioridad(evento.prioridad)}
                          size="sm"
                          style={{ width: 'fit-content' }}
                        >
                          {getPrioridadLabel(evento.prioridad)}
                        </Chip>
                      </div>
                    </td>

                    <td style={{ padding: '12px 16px', verticalAlign: 'top', maxWidth: '240px' }}>
                      <div style={{ fontWeight: 600, color: 'var(--color-primary-teal, #1B6F7D)' }}>
                        {getTipoAfectacionLabel(evento.tipoAfectacion)}
                      </div>
                      <div
                        style={{
                          fontSize: '12px',
                          color: 'var(--color-text-muted, #5F676E)',
                          marginTop: '3px',
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                          lineHeight: 1.4,
                        }}
                        title={evento.descripcion}
                      >
                        {evento.descripcion}
                      </div>
                    </td>

                    <td style={{ padding: '12px 16px', verticalAlign: 'top', maxWidth: '200px' }}>
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '6px' }}>
                        <MapPin
                          size={14}
                          color="var(--color-primary-teal, #1B6F7D)"
                          style={{ flexShrink: 0, marginTop: '2px' }}
                        />
                        <div>
                          <div style={{ fontWeight: 600, color: '#2B2B2B' }}>
                            {evento.direccionTexto}
                          </div>
                          {evento.cuadranteNombre && (
                            <div style={{ fontSize: '11px', color: '#5F676E' }}>
                              {evento.cuadranteNombre}
                            </div>
                          )}
                          <div style={{ fontSize: '11px', color: '#888', fontFamily: 'monospace' }}>
                            {Number(evento.latitud).toFixed(4)}, {Number(evento.longitud).toFixed(4)}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td style={{ padding: '12px 16px', verticalAlign: 'top', whiteSpace: 'nowrap' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                        <Users size={14} color="#5F676E" />
                        <span>
                          <strong>{evento.personasAfectadas}</strong> pers. / <strong>{evento.familiasAfectadas}</strong> fam.
                        </span>
                      </div>
                    </td>

                    <td style={{ padding: '12px 16px', verticalAlign: 'top', minWidth: '150px' }}>
                      {(() => {
                        const familiasConContacto = (evento.detallesEvaluacion?.familias ?? []).filter(
                          (f) => f.contactoNombre?.trim() || f.contactoTelefono?.trim()
                        );
                        const nombreMostrar =
                          evento.contactoNombre ||
                          familiasConContacto[0]?.contactoNombre ||
                          null;
                        const telefonoMostrar =
                          evento.contactoTelefono ||
                          familiasConContacto[0]?.contactoTelefono ||
                          null;
                        const extraFamilias = Math.max(0, familiasConContacto.length - 1);

                        if (!nombreMostrar && !telefonoMostrar) {
                          return (
                            <span style={{ color: '#888', fontStyle: 'italic', fontSize: '12px' }}>
                              Sin contacto preliminar
                            </span>
                          );
                        }

                        return (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                            {nombreMostrar && (
                              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 600, flexWrap: 'wrap' }}>
                                <User size={13} color="#5F676E" />
                                <span>{nombreMostrar}</span>
                                {extraFamilias > 0 && (
                                  <span
                                    style={{
                                      fontSize: '10px',
                                      fontWeight: 700,
                                      padding: '1px 5px',
                                      backgroundColor: 'var(--color-info-bg, #E0F2F1)',
                                      color: 'var(--color-primary-teal-dark, #14505A)',
                                      border: '1px solid var(--color-primary-teal, #1B6F7D)',
                                    }}
                                  >
                                    (+{extraFamilias} fam.)
                                  </span>
                                )}
                              </div>
                            )}
                            {telefonoMostrar && (
                              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#5F676E', fontSize: '12px' }}>
                                <Phone size={12} color="#5F676E" />
                                <span>{telefonoMostrar}</span>
                              </div>
                            )}
                          </div>
                        );
                      })()}
                    </td>

                    <td style={{ padding: '12px 16px', verticalAlign: 'top', whiteSpace: 'nowrap' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', alignItems: 'flex-start' }}>
                        <Chip
                          variant={obtenerVarianteChipEstadoAsistenciaSocial(evento.estado)}
                          size="sm"
                        >
                          {getEstadoAsistenciaLabel(evento.estado)}
                        </Chip>
                        {evento.asistenteSocialNombre && (
                          <span style={{ fontSize: '11px', color: 'var(--color-text-muted, #5F676E)' }}>
                            Asig.: {evento.asistenteSocialNombre}
                          </span>
                        )}
                        {evento.folioFibe && (
                          <span
                            style={{
                              fontSize: '11px',
                              fontFamily: 'monospace',
                              fontWeight: 700,
                              color: 'var(--color-primary-teal-dark, #14505A)',
                            }}
                          >
                            FIBE: {evento.folioFibe}
                          </span>
                        )}
                      </div>
                    </td>

                    <td style={{ padding: '12px 16px', verticalAlign: 'top', whiteSpace: 'nowrap' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#5F676E', fontSize: '12px' }}>
                        <Calendar size={13} color="#5F676E" />
                        <span>
                          {new Date(evento.creadoEn).toLocaleDateString('es-CL', {
                            day: '2-digit',
                            month: '2-digit',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                      {evento.creadoPor?.nombre && (
                        <div style={{ fontSize: '11px', color: '#888', marginTop: '2px' }}>
                          Por: {evento.creadoPor.nombre}
                        </div>
                      )}
                    </td>

                    <td style={{ padding: '12px 16px', verticalAlign: 'top', textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', justifyContent: 'flex-end' }}>
                        {puedeGestionarFibe && evento.estado === 'EN_EVALUACION_FIBE' && (
                          <Button
                            type="button"
                            variant="primary"
                            size="sm"
                            onClick={() => setCasoAFinalizar(evento)}
                            style={{
                              padding: '4px 10px',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '5px',
                            }}
                            title={`Finalizar el caso social ${evento.codigo}`}
                          >
                            <CheckCircle2 size={14} />
                            <span>Finalizar</span>
                          </Button>
                        )}
                        {puedeAsignar && evento.estado === 'PENDIENTE' && (
                          <Button
                            type="button"
                            variant="primary"
                            size="sm"
                            onClick={() => setEventoParaAsignar(evento)}
                            style={{
                              padding: '4px 10px',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '5px',
                            }}
                            title={`Asignar asistente social a ${evento.codigo}`}
                          >
                            <UserCheck size={14} />
                            <span>Asignar Asistente</span>
                          </Button>
                        )}
                        {puedeGestionarFibe &&
                          (esAdmin || !usuarioId || evento.asistenteSocialId === usuarioId) &&
                          (evento.estado === 'ASIGNADO' ||
                            evento.estado === 'EN_EVALUACION_FIBE') && (
                            <Button
                              type="button"
                              variant="primary"
                              size="sm"
                              onClick={() => setEventoParaFibe(evento)}
                              icon={<FileCheck2 size={14} />}
                              title={
                                evento.estado === 'EN_EVALUACION_FIBE'
                                  ? `Editar Ficha FIBE de ${evento.codigo}`
                                  : `Registrar Ficha FIBE para ${evento.codigo}`
                              }
                            >
                              {evento.estado === 'EN_EVALUACION_FIBE'
                                ? 'Editar Ficha FIBE'
                                : 'Registrar Ficha FIBE'}
                            </Button>
                          )}
                        {Boolean(evento.folioFibe) && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => handleDescargarPdf(evento)}
                            disabled={descargandoPdfId === evento.id}
                            icon={<FileDown size={14} />}
                            title={`Descargar Ficha FIBE en PDF de ${evento.codigo}`}
                          >
                            {descargandoPdfId === evento.id ? 'Generando...' : 'PDF FIBE'}
                          </Button>
                        )}
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setEventoSeleccionadoId(evento.id)}
                          style={{
                            border: '1px solid var(--border-color-neutral, #DFE3E8)',
                            padding: '4px 10px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                          }}
                          title={`Ver detalle del evento ${evento.codigo}`}
                        >
                          <Eye size={14} color="var(--color-primary-teal, #1B6F7D)" />
                          <span>Ver Detalle</span>
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {meta.totalPaginas > 1 && (
        <Pagination
          paginaActual={meta.pagina}
          totalPaginas={meta.totalPaginas}
          onCambiarPagina={onCambiarPagina}
          totalItems={meta.total}
          limite={meta.limite}
          onCambiarLimite={onCambiarLimite || (() => { })}
          nombreEntidad="casos registrados"
        />
      )}

      {/* Modal Asignación de Asistente Social (H31) */}
      {eventoParaAsignar && (
        <ModalAsignarAsistenteSocial
          key={eventoParaAsignar.id}
          isOpen={true}
          onClose={() => setEventoParaAsignar(null)}
          evento={eventoParaAsignar}
          usuarioId={usuarioId}
          onAsignado={handleAsignacionExitosa}
        />
      )}

      {/* Modal Registro / Edición de Ficha FIBE (HU-71) */}
      {eventoParaFibe && (
        <RegistrarFichaFibeModal
          key={eventoParaFibe.id}
          isOpen={true}
          onClose={() => setEventoParaFibe(null)}
          evento={eventoParaFibe}
          usuarioId={usuarioId}
          onRegistrada={handleFibeRegistrada}
        />
      )}

      {/* Modal Ficha Técnica del Evento Seleccionado */}
      <EventoAsistenciaSocialDetalleModal
        isOpen={Boolean(eventoSeleccionado)}
        onClose={() => setEventoSeleccionadoId(null)}
        datos={
          eventoSeleccionado
            ? {
                id: eventoSeleccionado.id,
                eventoAtpId: eventoSeleccionado.eventoAtpId,
                codigo: eventoSeleccionado.codigo,
                descripcion: eventoSeleccionado.descripcion,
                tipoAfectacion: eventoSeleccionado.tipoAfectacion,
                prioridad: eventoSeleccionado.prioridad,
                personasAfectadas: eventoSeleccionado.personasAfectadas,
                familiasAfectadas: eventoSeleccionado.familiasAfectadas,
                direccionTexto: eventoSeleccionado.direccionTexto,
                latitud: eventoSeleccionado.latitud,
                longitud: eventoSeleccionado.longitud,
                cuadranteNombre: eventoSeleccionado.cuadranteNombre,
                incidenteId: eventoSeleccionado.incidenteId,
                contactoNombre: eventoSeleccionado.contactoNombre,
                contactoTelefono: eventoSeleccionado.contactoTelefono,
                contactoRut: eventoSeleccionado.contactoRut,
                creadoPorNombre: eventoSeleccionado.creadoPor?.nombre,
                asignadoPorNombre: eventoSeleccionado.asignadoPor?.nombre ?? null,
                asignadoEn: eventoSeleccionado.asignadoEn ?? null,
                creadoEn: eventoSeleccionado.creadoEn,
                actualizadoEn: eventoSeleccionado.actualizadoEn,
                estado: eventoSeleccionado.estado,
                fechaCierre: eventoSeleccionado.fechaCierre ?? null,
                observacionesCierre: eventoSeleccionado.observacionesCierre ?? null,
                asistenteSocialNombre: eventoSeleccionado.asistenteSocialNombre,
                detallesEvaluacion: eventoSeleccionado.detallesEvaluacion ?? null,
                datosFibe: eventoSeleccionado.datosFibe ?? null,
                folioFibe: eventoSeleccionado.folioFibe ?? null,
                nivelDanoVivienda: eventoSeleccionado.nivelDanoVivienda ?? null,
                observacionesFibe: eventoSeleccionado.observacionesFibe ?? null,
                fibeRegistradaEn: eventoSeleccionado.fibeRegistradaEn ?? null,
              }
            : null
        }
        onEventoAtpCambiado={(nuevoEventoAtpId) => {
          if (eventoSeleccionado) {
            const actualizado: EventoAsistenciaSocialItem = {
              ...eventoSeleccionado,
              eventoAtpId: nuevoEventoAtpId,
            };
            onEventoActualizado?.(actualizado);
          } else {
            onEventoActualizado?.();
          }
        }}
        puedeFinalizar={Boolean(
          puedeGestionarFibe &&
            eventoSeleccionado?.estado === 'EN_EVALUACION_FIBE'
        )}
        onSolicitarFinalizar={() => {
          if (eventoSeleccionado) {
            setCasoAFinalizar(eventoSeleccionado);
            setEventoSeleccionadoId(null);
          }
        }}
      />

      <ModalFinalizarCasoSocial
        key={casoAFinalizar?.id}
        isOpen={Boolean(casoAFinalizar)}
        caso={casoAFinalizar}
        onClose={() => setCasoAFinalizar(null)}
        onSuccess={(actualizado) => {
          setCasoAFinalizar(null);
          onEventoActualizado?.(actualizado);
        }}
      />
    </div>
  );
}
