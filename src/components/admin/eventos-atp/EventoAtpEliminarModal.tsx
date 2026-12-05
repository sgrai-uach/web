'use client';

import React, { useCallback, useState } from 'react';
import { AlertTriangle, Trash2 } from 'lucide-react';
import Modal from '@/components/common/Modal';
import Button from '@/components/ui/Button';
import InlineNotice from '@/components/ui/InlineNotice';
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
import styles from './EventoAtpEliminarModal.module.css';

export interface EventoAtpEliminarModalProps {
  isOpen: boolean;
  evento: EventoAtpEliminable | null;
  onClose: () => void;
  onEliminado: (payload: EventoAtpEliminadoPayload) => void;
}

const GRUPOS_DEPENDENCIAS: Array<{
  clave: keyof Pick<
    DependenciasActivasEventoAtp,
    | 'incidentes'
    | 'eventosPrevencion'
    | 'recuperaciones'
    | 'eventosAsistenciaSocial'
    | 'misiones'
  >;
  titulo: string;
  testId: string;
}> = [
  {
    clave: 'incidentes',
    titulo: 'Incidentes vinculados',
    testId: 'dependencias-incidentes',
  },
  {
    clave: 'eventosPrevencion',
    titulo: 'Eventos de prevención vinculados',
    testId: 'dependencias-prevencion',
  },
  {
    clave: 'recuperaciones',
    titulo: 'Operaciones de recuperación vinculadas',
    testId: 'dependencias-recuperaciones',
  },
  {
    clave: 'eventosAsistenciaSocial',
    titulo: 'Eventos de asistencia social vinculados',
    testId: 'dependencias-asistencia-social',
  },
  {
    clave: 'misiones',
    titulo: 'Misiones vinculadas',
    testId: 'dependencias-misiones',
  },
];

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
    useState<DependenciasActivasEventoAtp | null>(null);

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
    if (eliminando || dependencias) return;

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
          setDependencias(err.dependenciasActivas ?? null);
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
      setEliminando(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      title="Dar de baja Evento ATP"
      onClose={handleCerrar}
      maxWidth="620px"
      actions={
        <>
          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={handleCerrar}
            disabled={eliminando}
            data-testid="btn-cancelar-eliminar-evento-atp"
          >
            {dependencias ? 'Entendido' : 'Cancelar'}
          </Button>
          <Button
            type="button"
            variant="destructive"
            size="md"
            onClick={handleConfirmar}
            loading={eliminando}
            disabled={eliminando || Boolean(dependencias)}
            icon={<Trash2 size={16} />}
            data-testid="btn-confirmar-eliminar-evento-atp"
          >
            {eliminando ? 'Eliminando...' : 'Sí, dar de baja'}
          </Button>
        </>
      }
    >
      <div
        className={styles.content}
        data-testid="evento-atp-eliminar-modal"
      >
        <div className={styles.warningBanner} role="alert">
          <AlertTriangle size={20} aria-hidden="true" />
          <div>
            <strong>Baja lógica con protección de vínculos</strong>
            <p>
              El Evento ATP dejará de estar disponible para nuevas
              vinculaciones y consultas operativas. Si mantiene incidentes,
              prevenciones, recuperaciones, asistencias sociales o misiones
              vinculadas, la baja se bloqueará para evitar referencias
              huérfanas; desvincule esas entidades antes de reintentar.
            </p>
          </div>
        </div>

        <div className={styles.resumenCard}>
          <div className={styles.resumenRow}>
            <span className={styles.resumenLabel}>Evento ATP</span>
            <span className={styles.resumenValue}>
              <strong>{evento.codigo}</strong> · {evento.nombre}
            </span>
          </div>
          <div className={styles.resumenRow}>
            <span className={styles.resumenLabel}>Estado</span>
            <span className={styles.resumenValue}>
              {ESTADO_EVENTO_ATP_LABEL[evento.estado]}
            </span>
          </div>
        </div>

        {errorMensaje && (
          <InlineNotice
            variant={dependencias ? 'warning' : 'error'}
            title={
              dependencias
                ? 'Entidades vinculadas impiden la baja (HTTP 409)'
                : 'No fue posible dar de baja el Evento ATP'
            }
            onClose={() => {
              if (!eliminando) {
                setErrorMensaje(null);
                setDependencias(null);
              }
            }}
          >
            {errorMensaje}
          </InlineNotice>
        )}

        {dependencias && (
          <section
            className={styles.dependenciasSection}
            aria-label="Entidades vinculadas que impiden la baja"
          >
            <p className={styles.dependenciasIntro}>
              Para continuar, desvincule las siguientes entidades desde el
              detalle del Evento ATP:
            </p>

            {GRUPOS_DEPENDENCIAS.map((grupo) => {
              const items = dependencias[grupo.clave];
              if (items.length === 0) return null;

              return (
                <div
                  key={grupo.clave}
                  className={styles.dependenciaGrupo}
                  data-testid={grupo.testId}
                >
                  <h4>
                    {grupo.titulo} ({items.length})
                  </h4>
                  <ul>
                    {items.map((item) => (
                      <li key={item.id}>
                        <strong>{item.codigo}</strong>
                        {item.nombre ? ` · ${item.nombre}` : ''}
                        <span className={styles.estadoBadge}>
                          {item.estado}
                        </span>
                        {'tipoMision' in item && item.tipoMision ? (
                          <span className={styles.tipoMision}>
                            {item.tipoMision}
                          </span>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}

            <p className={styles.totalDependencias}>
              Total de entidades vinculadas: {dependencias.totales.total}
            </p>
          </section>
        )}
      </div>
    </Modal>
  );
}
