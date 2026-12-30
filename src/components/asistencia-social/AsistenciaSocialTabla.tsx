'use client';

import React, { useEffect, useState } from 'react';
import type {
  CampoOrdenAsistenciaSocial,
  EventoAsistenciaSocialItem,
  PrioridadEventoSocial,
  EstadoEventoSocial,
} from '@/types/asistenciaSocial';
import { TIPOS_AFECTACION_SOCIAL } from '@/types/asistenciaSocial';
import Pagination from '@/components/common/Pagination';
import TableCuadranteTag from '@/components/common/TableCuadranteTag';
import tableStyles from '@/components/common/StandardTable.module.css';
import SortableTableHeader, { type SortDirection } from '@/components/common/SortableTableHeader';
import TableRowActions, { type TableRowActionItem } from '@/components/common/TableRowActions';
import Button from '@/components/ui/Button';
import Chip from '@/components/ui/Chip';
import {
  obtenerVarianteChipEstadoAsistenciaSocial,
  obtenerVarianteChipPrioridad,
} from '@/lib/utils/chipVariants';
import { formatearTipologia } from '@/lib/utils/estadoUtils';
import { MapPin, Users, Phone, User, Calendar, Eye, UserCheck, CheckCircle2, FileCheck2, FileDown } from 'lucide-react';
import {
  descargarFichaFibePdf,
  AsistenciaSocialServiceError,
} from '@/services/asistenciaSocialService';
import EventoAsistenciaSocialDetalleModal from './EventoAsistenciaSocialDetalleModal';
import ModalAsignarAsistenteSocial from './ModalAsignarAsistenteSocial';
import ModalFinalizarCasoSocial from './ModalFinalizarCasoSocial';
import RegistrarFichaFibeModal from './RegistrarFichaFibeModal';
import styles from './AsistenciaSocialTabla.module.css';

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
  ordenarPor?: CampoOrdenAsistenciaSocial;
  orden?: SortDirection;
  onOrdenar?: (campo: CampoOrdenAsistenciaSocial) => void;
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
  return encontrado ? encontrado.label : formatearTipologia(tipo);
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
  ordenarPor,
  orden = 'desc',
  onOrdenar,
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
      <div className={tableStyles.tableWrapper}>
        <table className={tableStyles.table}>
          <thead>
            <tr>
              <SortableTableHeader
                label="Código"
                field="codigo"
                activeField={ordenarPor}
                direction={orden}
                onSort={onOrdenar}
              />
              <th>Afectación</th>
              <SortableTableHeader
                label="Prioridad"
                field="prioridad"
                activeField={ordenarPor}
                direction={orden}
                onSort={onOrdenar}
              />
              <th>Ubicación y Sector</th>
              <SortableTableHeader
                label="Afectados"
                field="personasAfectadas"
                activeField={ordenarPor}
                direction={orden}
                onSort={onOrdenar}
              />
              <th>Contacto</th>
              <SortableTableHeader
                label="Estado"
                field="estado"
                activeField={ordenarPor}
                direction={orden}
                onSort={onOrdenar}
              />
              <SortableTableHeader
                label="Fecha Registro"
                field="creadoEn"
                activeField={ordenarPor}
                direction={orden}
                onSort={onOrdenar}
              />
              <th className={tableStyles.thRight}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {cargando ? (
              <tr>
                <td colSpan={9} style={{ padding: '32px', textAlign: 'center', color: '#666' }}>
                  Cargando eventos de asistencia social...
                </td>
              </tr>
            ) : eventos.length === 0 ? (
              <tr>
                <td colSpan={9} style={{ padding: '32px', textAlign: 'center', color: '#666' }}>
                  No hay eventos registrados.
                </td>
              </tr>
            ) : (
              eventos.map((evento) => {
                return (
                  <tr
                    key={evento.id}
                    className={tableStyles.rowInteractive}
                    tabIndex={0}
                    aria-label={`Ver detalle del caso social ${evento.codigo}`}
                    onClick={() => setEventoSeleccionadoId(evento.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setEventoSeleccionadoId(evento.id);
                      }
                    }}
                  >
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <span className={tableStyles.cellCode}>
                        {evento.codigo}
                      </span>
                    </td>

                    <td style={{ maxWidth: '200px' }}>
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

                    <td style={{ whiteSpace: 'nowrap' }}>
                      <Chip
                        variant={obtenerVarianteChipPrioridad(evento.prioridad)}
                        size="md"
                      >
                        {getPrioridadLabel(evento.prioridad)}
                      </Chip>
                    </td>

                    <td style={{ maxWidth: '190px' }}>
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
                            <div style={{ marginTop: '4px' }}>
                              <TableCuadranteTag nombre={evento.cuadranteNombre} />
                            </div>
                          )}
                        </div>
                      </div>
                    </td>

                    <td style={{ whiteSpace: 'nowrap' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                        <Users size={14} color="#5F676E" />
                        <span>
                          <strong>{evento.personasAfectadas}</strong> pers. / <strong>{evento.familiasAfectadas}</strong> fam.
                        </span>
                      </div>
                    </td>

                    <td style={{ minWidth: '135px' }}>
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
                              <div className={styles.contactoNombreRow}>
                                <User size={13} color="#5F676E" style={{ flexShrink: 0 }} aria-hidden="true" />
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

                    <td style={{ whiteSpace: 'nowrap' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', alignItems: 'flex-start' }}>
                        <Chip
                          variant={obtenerVarianteChipEstadoAsistenciaSocial(evento.estado)}
                          size="md"
                          dot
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

                    <td style={{ whiteSpace: 'nowrap' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#5F676E', fontSize: '12px' }}>
                        <Calendar size={13} color="#5F676E" />
                        <span>
                          {new Date(evento.creadoEn).toLocaleDateString('es-CL', {
                            day: '2-digit',
                            month: '2-digit',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                            hour12: false,
                          })}
                        </span>
                      </div>
                      {evento.creadoPor?.nombre && (
                        <div
                          title={`Por: ${evento.creadoPor.nombre}`}
                          style={{
                            fontSize: '11px',
                            color: '#888',
                            marginTop: '2px',
                            maxWidth: '165px',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          Por: {evento.creadoPor.nombre}
                        </div>
                      )}
                    </td>

                    <td className={tableStyles.actionsCell}>
                      {(() => {
                        const puedeFibe =
                          puedeGestionarFibe &&
                          (esAdmin || !usuarioId || evento.asistenteSocialId === usuarioId) &&
                          (evento.estado === 'ASIGNADO' ||
                            evento.estado === 'EN_EVALUACION_FIBE');
                        const mostrarAsignar = puedeAsignar && evento.estado === 'PENDIENTE';

                        const flujoPrimario: TableRowActionItem = mostrarAsignar
                          ? {
                              id: 'asignar',
                              label: 'Asignar',
                              ariaLabel: 'Asignar Asistente',
                              title: `Asignar asistente social a ${evento.codigo}`,
                              icon: <UserCheck size={14} />,
                              tone: 'primary',
                              showLabel: true,
                              minWidth: 96,
                              onClick: () => setEventoParaAsignar(evento),
                            }
                          : puedeFibe
                            ? {
                                id: 'fibe',
                                label:
                                  evento.estado === 'EN_EVALUACION_FIBE'
                                    ? 'Editar FIBE'
                                    : 'FIBE',
                                ariaLabel:
                                  evento.estado === 'EN_EVALUACION_FIBE'
                                    ? 'Editar Ficha FIBE'
                                    : 'Registrar Ficha FIBE',
                                title:
                                  evento.estado === 'EN_EVALUACION_FIBE'
                                    ? `Editar Ficha FIBE de ${evento.codigo}`
                                    : `Registrar Ficha FIBE para ${evento.codigo}`,
                                icon: <FileCheck2 size={14} />,
                                tone: 'primary',
                                showLabel: true,
                                minWidth: 96,
                                onClick: () => setEventoParaFibe(evento),
                              }
                            : {
                                id: 'flujo-deshabilitado',
                                label: evento.folioFibe ? 'FIBE' : 'Asignar',
                                ariaLabel: 'Acción de flujo no disponible',
                                title: 'Acción no disponible en el estado actual del caso',
                                icon: evento.folioFibe ? <FileCheck2 size={14} /> : <UserCheck size={14} />,
                                tone: 'primary',
                                showLabel: true,
                                minWidth: 96,
                                disabled: true,
                              };

                        const actions: TableRowActionItem[] = [
                          flujoPrimario,
                          ...(puedeGestionarFibe
                            ? [
                                {
                                  id: 'finalizar',
                                  label: 'Finalizar',
                                  ariaLabel: 'Finalizar',
                                  title:
                                    evento.estado !== 'EN_EVALUACION_FIBE'
                                      ? 'Solo disponible en estado En Evaluación FIBE'
                                      : `Finalizar el caso social ${evento.codigo}`,
                                  icon: <CheckCircle2 size={15} />,
                                  tone: 'teal' as const,
                                  disabled: evento.estado !== 'EN_EVALUACION_FIBE',
                                  onClick: () => setCasoAFinalizar(evento),
                                },
                              ]
                            : []),
                          {
                            id: 'pdf',
                            label: 'PDF FIBE',
                            ariaLabel: 'PDF FIBE',
                            title: !evento.folioFibe
                              ? 'Requiere Ficha FIBE registrada para descargar PDF'
                              : `Descargar Ficha FIBE en PDF de ${evento.codigo}`,
                            icon: <FileDown size={15} />,
                            tone: 'neutral',
                            disabled: !evento.folioFibe || descargandoPdfId === evento.id,
                            onClick: () => handleDescargarPdf(evento),
                          },
                          {
                            id: 'detalle',
                            label: 'Ver Detalle',
                            ariaLabel: 'Ver Detalle',
                            title: `Ver detalle del evento ${evento.codigo}`,
                            icon: <Eye size={15} />,
                            tone: 'neutral',
                            onClick: () => setEventoSeleccionadoId(evento.id),
                          },
                        ];

                        return <TableRowActions mode="icon" actions={actions} />;
                      })()}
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
