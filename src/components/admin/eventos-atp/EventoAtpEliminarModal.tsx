'use client';

import React, { useCallback, useRef, useState } from 'react';
import { AlertTriangle, Trash2 } from 'lucide-react';
import Modal, { ModalAlertBox, ModalFooterActions, ModalKeyValueGrid, ModalSectionCard, ModalSummaryBox } from '@/components/common/modal';
import Button from '@/components/ui/Button';
import Chip, { type ChipVariant } from '@/components/ui/Chip';
import Heading from '@/components/ui/Heading';
import {
  eliminarEventoAtp,
  EventoAtpServiceError,
} from '@/services/eventosAtpService';
import {
  ESTADO_EVENTO_ATP_LABEL,
  type DependenciasActivasEventoAtp,
  type EventoAtpEliminable,
  type EventoAtpEliminadoPayload,
} from '@/types/eventoAtp';
import { formatearEstado, formatearTipoMision } from '@/lib/utils/estadoUtils';
import {
  obtenerVarianteChipEstadoIncidente,
  obtenerVarianteChipEstadoMision,
  obtenerVarianteChipEstadoPrevencion,
  obtenerVarianteChipEstadoSocial,
} from '@/lib/utils/chipVariants';
import styles from './EventoAtpEliminarModal.module.css';

export interface EventoAtpEliminarModalProps {
  isOpen: boolean;
  evento: EventoAtpEliminable | null;
  onClose: () => void;
  onEliminado: (payload: EventoAtpEliminadoPayload) => void;
}

type GrupoDependencias = keyof Pick<
  DependenciasActivasEventoAtp,
  | 'incidentes'
  | 'eventosPrevencion'
  | 'recuperaciones'
  | 'eventosAsistenciaSocial'
  | 'misiones'
>;

const GRUPOS_DEPENDENCIAS: Array<{
  clave: GrupoDependencias;
  titulo: string;
  testId: string;
  varianteEstado: (estado: string) => ChipVariant;
}> = [
  {
    clave: 'incidentes',
    titulo: 'Incidentes vinculados',
    testId: 'dependencias-incidentes',
    varianteEstado: (estado) => obtenerVarianteChipEstadoIncidente(estado),
  },
  {
    clave: 'eventosPrevencion',
    titulo: 'Eventos de prevención vinculados',
    testId: 'dependencias-prevencion',
    varianteEstado: (estado) => obtenerVarianteChipEstadoPrevencion(estado),
  },
  {
    clave: 'recuperaciones',
    titulo: 'Operaciones de recuperación vinculadas',
    testId: 'dependencias-recuperaciones',
    varianteEstado: (estado) => obtenerVarianteChipEstadoMision(estado),
  },
  {
    clave: 'eventosAsistenciaSocial',
    titulo: 'Eventos de asistencia social vinculados',
    testId: 'dependencias-asistencia-social',
    varianteEstado: (estado) => obtenerVarianteChipEstadoSocial(estado),
  },
  {
    clave: 'misiones',
    titulo: 'Misiones vinculadas',
    testId: 'dependencias-misiones',
    varianteEstado: (estado) => obtenerVarianteChipEstadoMision(estado),
  },
];

interface DependenciaOperacion {
  id: string;
  codigo: string;
  nombre?: string | null;
  estado?: string;
  tipoMision?: string;
}

interface DependenciasNormalizadas {
  incidentes: DependenciaOperacion[];
  eventosPrevencion: DependenciaOperacion[];
  recuperaciones: DependenciaOperacion[];
  eventosAsistenciaSocial: DependenciaOperacion[];
  misiones: DependenciaOperacion[];
  total: number;
}

/**
 * Normaliza el detalle de dependencias devuelto por la API para evitar fallos
 * de render ante cargas parciales (por ejemplo, sin `totales`).
 */
function normalizarDependencias(
  dependencias: DependenciasActivasEventoAtp | null | undefined
): DependenciasNormalizadas | null {
  if (!dependencias) return null;

  const normalizarLista = (lista: unknown): DependenciaOperacion[] =>
    Array.isArray(lista) ? (lista as DependenciaOperacion[]) : [];

  const incidentes = normalizarLista(dependencias.incidentes);
  const eventosPrevencion = normalizarLista(dependencias.eventosPrevencion);
  const recuperaciones = normalizarLista(dependencias.recuperaciones);
  const eventosAsistenciaSocial = normalizarLista(
    dependencias.eventosAsistenciaSocial
  );
  const misiones = normalizarLista(dependencias.misiones);

  const totalCalculado =
    incidentes.length +
    eventosPrevencion.length +
    recuperaciones.length +
    eventosAsistenciaSocial.length +
    misiones.length;

  const totalApi = dependencias.totales?.total;

  return {
    incidentes,
    eventosPrevencion,
    recuperaciones,
    eventosAsistenciaSocial,
    misiones,
    total:
      typeof totalApi === 'number' && Number.isFinite(totalApi)
        ? totalApi
        : totalCalculado,
  };
}

/**
 * Modal de confirmación y manejo del 409 Conflict para la baja lógica de un
 * Evento ATP (H63).
 */
export default function EventoAtpEliminarModal({
  isOpen,
  evento,
  onClose,
  onEliminado,
}: EventoAtpEliminarModalProps) {
  const [eliminando, setEliminando] = useState(false);
  const [errorMensaje, setErrorMensaje] = useState<string | null>(null);
  const [dependencias, setDependencias] =
    useState<DependenciasNormalizadas | null>(null);

  /**
   * Guarda síncrona de la petición en curso: evita el doble envío ante clics
   * rápidos, porque el estado de React todavía no se ha atualizado.
   */
  const eliminandoRef = useRef(false);

  const eventoIdActual = isOpen ? evento?.id ?? null : null;
  const [prevEventoId, setPrevEventoId] = useState<string | null>(
    eventoIdActual
  );

  if (eventoIdActual !== prevEventoId) {
    setPrevEventoId(eventoIdActual);
    setErrorMensaje(null);
    setDependencias(null);
  }

  const handleCerrar = useCallback(() => {
    if (eliminando) return;
    setErrorMensaje(null);
    setDependencias(null);
    onClose();
  }, [eliminando, onClose]);

  if (!isOpen || !evento) {
    return null;
  }

  const handleConfirmar = async () => {
    if (eliminandoRef.current || dependencias) return;

    eliminandoRef.current = true;
    setEliminando(true);
    setErrorMensaje(null);
    setDependencias(null);

    try {
      const payload = await eliminarEventoAtp(evento.id);
      onEliminado(payload);
      setErrorMensaje(null);
      setDependencias(null);
      onClose();
    } catch (err: unknown) {
      if (err instanceof EventoAtpServiceError) {
        if (err.statusCode === 409) {
          setDependencias(normalizarDependencias(err.dependenciasActivas));
        }
        setErrorMensaje(
          err.message ||
            'No fue posible dar de baja el Evento ATP. Intente nuevamente.'
        );
      } else {
        setErrorMensaje(
          'No fue posible dar de baja el Evento ATP. Intente nuevamente.'
        );
      }
    } finally {
      eliminandoRef.current = false;
      setEliminando(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      eyebrow={evento.codigo}
      title="Dar de baja Evento ATP"
      subtitle={evento.nombre}
      tone="danger"
      onClose={handleCerrar}
      size="lg"
      bodySurface="light"
      footerActions={
        !dependencias ? (
          <ModalFooterActions>
            <Button
              type="button"
              variant="outline"
              size="md"
              onClick={handleCerrar}
              disabled={eliminando}
              data-testid="btn-cancelar-eliminar-evento-atp"
            >
              Cancelar
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="md"
              onClick={handleConfirmar}
              loading={eliminando}
              disabled={eliminando}
              icon={<Trash2 size={16} />}
              data-testid="btn-confirmar-eliminar-evento-atp"
            >
              {eliminando ? 'Eliminando...' : 'Sí, dar de baja'}
            </Button>
          </ModalFooterActions>
        ) : undefined
      }
    >
      <div
        className={styles.content}
        data-testid="evento-atp-eliminar-modal"
      >
        <ModalAlertBox
          variant="warning"
          role="alert"
          icon={<AlertTriangle size={20} aria-hidden="true" />}
          title="Baja lógica con protección de historial"
        >
          El Evento ATP dejará de estar disponible para nuevas vinculaciones
          y consultas operativas. La baja se bloqueará únicamente si mantiene
          operaciones activas en curso; los incidentes y operaciones ya
          cerrados se conservan como historial para auditoría y reportería
          SENAPRED.
        </ModalAlertBox>

        <ModalSummaryBox title="Resumen del Evento ATP">
          <ModalKeyValueGrid
            columns="auto"
            items={[
              {
                label: 'Evento ATP',
                value: (
                  <span>
                    <strong>{evento.codigo}</strong> · {evento.nombre}
                  </span>
                ),
              },
              {
                label: 'Estado',
                value: ESTADO_EVENTO_ATP_LABEL[evento.estado],
              },
            ]}
          />
        </ModalSummaryBox>

        {errorMensaje && (
          <ModalAlertBox
            variant={dependencias ? 'warning' : 'danger'}
            role="alert"
            title={
              dependencias
                ? 'Operaciones activas impiden la baja (HTTP 409)'
                : 'No fue posible dar de baja el Evento ATP'
            }
            action={
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  if (!eliminando) {
                    setErrorMensaje(null);
                  }
                }}
                aria-label="Cerrar notificación"
              >
                Cerrar notificación
              </Button>
            }
          >
            {errorMensaje}
          </ModalAlertBox>
        )}

        {dependencias && (
          <ModalSectionCard
            accent="danger"
            ariaLabel="Operaciones activas que impiden la baja"
          >
            <p className={styles.dependenciasIntro}>
              Para continuar, resuelva o desvincule las siguientes operaciones
              activas desde el detalle del Evento ATP:
            </p>

            {GRUPOS_DEPENDENCIAS.map((grupo) => {
              const items = dependencias[grupo.clave] ?? [];
              if (items.length === 0) return null;

              return (
                <div
                  key={grupo.clave}
                  className={styles.dependenciaGrupo}
                  data-testid={grupo.testId}
                >
                  <Heading
                    as="h4"
                    variant="h4"
                    color="charcoal-dark"
                    noMargin
                    className={styles.dependenciaGrupoTitulo}
                  >
                    {grupo.titulo} ({items.length})
                  </Heading>
                  <ul>
                    {items.map((item) => (
                      <li key={item.id}>
                        <strong>{item.codigo}</strong>
                        {item.nombre ? ` · ${item.nombre}` : ''}
                        <Chip
                          variant={grupo.varianteEstado(item.estado ?? '')}
                          size="sm"
                          className={styles.estadoChip}
                        >
                          {formatearEstado(item.estado, 'Sin estado')}
                        </Chip>
                        {'tipoMision' in item && item.tipoMision ? (
                          <span className={styles.tipoMision}>
                            {formatearTipoMision(item.tipoMision)}
                          </span>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}

            <p className={styles.totalDependencias}>
              Total de operaciones activas: {dependencias.total}
            </p>
          </ModalSectionCard>
        )}
      </div>
    </Modal>
  );
}
