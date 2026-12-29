'use client';

import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  RefreshCw,
  Search,
  UserCheck,
} from 'lucide-react';
import Modal, { ModalAlertBox, ModalFooterActions, ModalSectionCard } from '@/components/common/modal';
import Button from '@/components/ui/Button';
import Chip from '@/components/ui/Chip';
import Input from '@/components/ui/Input';
import { useAsistentesSociales } from '@/hooks/useAsistentesSociales';
import { formatearPrioridad } from '@/lib/utils/estadoUtils';
import { obtenerVarianteChipPrioridad } from '@/lib/utils/chipVariants';
import {
  asignarAsistenteSocial,
  AsistenciaSocialServiceError,
} from '@/services/asistenciaSocialService';
import {
  asignarAsistenteSocialSchema,
  type EventoAsistenciaSocialItem,
} from '@/types/asistenciaSocial';
import styles from './ModalAsignarAsistenteSocial.module.css';

interface ModalAsignarAsistenteSocialProps {
  isOpen: boolean;
  onClose: () => void;
  evento: EventoAsistenciaSocialItem | null;
  usuarioId?: string;
  onAsignado: (eventoActualizado: EventoAsistenciaSocialItem) => void;
}

export default function ModalAsignarAsistenteSocial({
  isOpen,
  onClose,
  evento,
  usuarioId,
  onAsignado,
}: ModalAsignarAsistenteSocialProps) {
  const [busqueda, setBusqueda] = useState('');
  const [busquedaDebounced, setBusquedaDebounced] = useState('');
  const [asistenteSeleccionadoId, setAsistenteSeleccionadoId] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [errorMensaje, setErrorMensaje] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setBusquedaDebounced(busqueda);
    }, 250);
    return () => clearTimeout(timer);
  }, [busqueda]);

  const { asistentes, cargando, error, recargar } = useAsistentesSociales({
    pagina: 1,
    limite: 50,
    estadoOperativo: 'disponible',
    busqueda: busquedaDebounced,
  });

  const disponibles = asistentes.filter(
    (a) => a.estadoOperativo === 'disponible' && (a.casosFibeAsignados ?? 0) === 0
  );
  const seleccionValida = Boolean(
    asistenteSeleccionadoId &&
      disponibles.some((a) => a.usuarioId === asistenteSeleccionadoId)
  );
  const asistenteSeleccionadoVigente = seleccionValida ? asistenteSeleccionadoId : '';
  if (!isOpen || !evento) return null;

  const handleConfirmar = async () => {
    setErrorMensaje(null);

    const validacion = asignarAsistenteSocialSchema.safeParse({
      asistenteSocialId: asistenteSeleccionadoVigente,
    });

    if (!validacion.success) {
      setErrorMensaje(
        validacion.error.issues[0]?.message || 'Debe seleccionar un asistente social disponible.'
      );
      return;
    }

    setGuardando(true);
    try {
      const actualizado = await asignarAsistenteSocial(
        evento.id,
        validacion.data.asistenteSocialId,
        usuarioId
      );
      onAsignado(actualizado);
      onClose();
    } catch (err: unknown) {
      if (err instanceof AsistenciaSocialServiceError) {
        setErrorMensaje(err.message);
        if (err.statusCode === 409) {
          setAsistenteSeleccionadoId('');
          void recargar();
        }
      } else {
        setErrorMensaje('Ocurrió un error inesperado al asignar el asistente social.');
      }
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      eyebrow={evento.codigo}
      title="Asignar Asistente Social"
      subtitle={`${evento.direccionTexto}${evento.cuadranteNombre ? ` (${evento.cuadranteNombre})` : ''}`}
      headerBadges={
        <Chip variant={obtenerVarianteChipPrioridad(evento.prioridad)} size="sm">
          Prioridad {formatearPrioridad(evento.prioridad)}
        </Chip>
      }
      onClose={guardando ? () => {} : onClose}
      size="lg"
      bodySurface="light"
      footerActions={
        <ModalFooterActions>
          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={onClose}
            disabled={guardando}
          >
            Cancelar
          </Button>
          <Button
            type="button"
            variant="primary"
            size="md"
            onClick={handleConfirmar}
            disabled={guardando || !seleccionValida}
            icon={<UserCheck size={16} />}
          >
            {guardando ? 'Asignando...' : 'Confirmar Asignación'}
          </Button>
        </ModalFooterActions>
      }
    >
      {errorMensaje && (
        <ModalAlertBox variant="danger" role="alert">
          {errorMensaje}
        </ModalAlertBox>
      )}

      <ModalSectionCard title="Profesionales Disponibles">
        <div className={styles.toolbar}>
          <div className={styles.searchWrapper}>
            <Input
              type="text"
              leftIcon={<Search size={15} />}
              placeholder="Buscar asistente social disponible por nombre o RUT..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              aria-label="Buscar asistente social disponible"
            />
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => recargar()}
            disabled={cargando || guardando}
            title="Actualizar nómina de disponibles"
          >
            <RefreshCw size={14} />
            <span>Actualizar</span>
          </Button>
        </div>

        <div className={styles.listaContainer} role="radiogroup" aria-label="Asistentes sociales disponibles">
          {cargando ? (
            <div className={styles.estadoMensaje}>
              Cargando profesionales disponibles...
            </div>
          ) : error ? (
            <ModalAlertBox
              variant="danger"
              role="alert"
              icon={<AlertCircle size={16} />}
              action={
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => void recargar()}
                >
                  Reintentar
                </Button>
              }
            >
              {error.message || 'No se pudo cargar la nómina de asistentes sociales.'}
            </ModalAlertBox>
          ) : disponibles.length === 0 ? (
          <div className={styles.estadoMensaje}>
            No hay asistentes sociales con estado disponible en este momento.
          </div>
        ) : (
          disponibles.map((asistente) => {
            const seleccionado = asistenteSeleccionadoVigente === asistente.usuarioId;
            return (
              <label
                key={asistente.usuarioId}
                className={`${styles.opcionCard} ${seleccionado ? styles.opcionCardSeleccionada : ''}`}
              >
                <input
                  type="radio"
                  name="asistenteSocialId"
                  value={asistente.usuarioId}
                  checked={seleccionado}
                  onChange={() => setAsistenteSeleccionadoId(asistente.usuarioId)}
                  className={styles.radioInput}
                />
                <div className={styles.opcionInfo}>
                  <div className={styles.opcionHeader}>
                    <span className={styles.nombreProfesional}>{asistente.nombreCompleto}</span>
                    <Chip variant="success" size="sm">
                      Disponible
                    </Chip>
                  </div>
                  <div className={styles.metaProfesional}>
                    <span>RUT: {asistente.rut}</span>
                    {asistente.cuadranteNombre && (
                      <span>Cuadrante: {asistente.cuadranteNombre}</span>
                    )}
                    <span>Fichas FIBE activas: {asistente.casosFibeAsignados}</span>
                  </div>
                </div>
              </label>
            );
          })
        )}
        </div>
      </ModalSectionCard>
    </Modal>
  );
}
