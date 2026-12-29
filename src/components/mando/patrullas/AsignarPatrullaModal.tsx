'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Car,
  Send,
  RefreshCw,
  AlertTriangle,
  MapPin,
  User,
  Users,
} from 'lucide-react';
import {
  Modal,
  ModalSummaryBox,
  ModalSectionCard,
  ModalAlertBox,
  ModalKeyValueGrid,
  ModalFooterActions,
} from '@/components/common/modal';
import Button from '@/components/ui/Button';
import Chip from '@/components/ui/Chip';
import Select from '@/components/ui/Select';
import { useToast, type ToastOptions } from '@/components/ui/Toast';
import { listarPatrullasDisponibles } from '@/services/patrullasService';
import { despacharPatrullaVerificadora } from '@/services/misionesService';
import { formatearPrioridad, formatearTipologia } from '@/lib/utils/estadoUtils';
import { obtenerVarianteChipPrioridad } from '@/lib/utils/chipVariants';
import type { PatrullaVerificadoraDTO } from '@/types/patrullas';
import type { DespacharPatrullaResponseData } from '@/types/misiones';
import styles from './AsignarPatrullaModal.module.css';

export interface IncidenteParaAsignacion {
  id: string;
  codigo: string;
  tipoAfectacion: string;
  direccion: string;
  prioridad: string;
}

export interface AsignarPatrullaModalProps {
  isOpen: boolean;
  onClose: () => void;
  incidente: IncidenteParaAsignacion | null;
  userId?: string;
  onAsignacionExitosa: (data: DespacharPatrullaResponseData) => void;
}

export const AsignarPatrullaModal: React.FC<AsignarPatrullaModalProps> = ({
  isOpen,
  onClose,
  incidente,
  userId,
  onAsignacionExitosa,
}) => {
  let showSuccess: (msg: string, title?: string, options?: ToastOptions) => void = () => {};
  let showError: (msg: string, title?: string, options?: ToastOptions) => void = () => {};
  try {
    const toast = useToast();
    showSuccess = toast.showSuccess;
    showError = toast.showError;
  } catch {
    // Modo fallback en pruebas unitarias fuera del ToastProvider
  }

  const [patrullas, setPatrullas] = useState<PatrullaVerificadoraDTO[]>([]);
  const [patrullaSeleccionadaId, setPatrullaSeleccionadaId] = useState<string>('');
  const [cargandoPatrullas, setCargandoPatrullas] = useState<boolean>(false);
  const [despachando, setDespachando] = useState<boolean>(false);
  const [errorMensaje, setErrorMensaje] = useState<string | null>(null);
  const [esConflicto, setEsConflicto] = useState<boolean>(false);
  const [esForbidden, setEsForbidden] = useState<boolean>(false);

  const cargarPatrullasDisponibles = useCallback(async (mantenerMensajeError: boolean = false) => {
    setCargandoPatrullas(true);
    if (!mantenerMensajeError) {
      setErrorMensaje(null);
      setEsConflicto(false);
      setEsForbidden(false);
    }

    try {
      const res = await listarPatrullasDisponibles(userId);
      if (res.esForbidden) {
        setEsForbidden(true);
        setErrorMensaje(
          'No cuenta con los permisos necesarios para consultar patrullas verificadoras.'
        );
        setPatrullas([]);
      } else if (res.exito) {
        const disponibles = (res.data || []).filter(
          (p) =>
            p.estado === 'DISPONIBLE' &&
            (p as unknown as { activo?: boolean }).activo !== false
        );
        setPatrullas(disponibles);
        if (disponibles.length > 0) {
          // Pre-seleccionar la primera patrulla disponible si no hay una seleccionada
          setPatrullaSeleccionadaId((prev) => {
            const existe = disponibles.some((p) => p.id === prev);
            return existe ? prev : disponibles[0].id;
          });
        } else {
          setPatrullaSeleccionadaId('');
        }
      } else {
        setErrorMensaje(res.mensaje || 'Error al obtener patrullas disponibles.');
        setPatrullas([]);
      }
    } catch {
      setErrorMensaje('Error de conexión al consultar patrullas disponibles.');
      setPatrullas([]);
    } finally {
      setCargandoPatrullas(false);
    }
  }, [userId]);

  useEffect(() => {
    if (isOpen && incidente) {
      queueMicrotask(() => {
        cargarPatrullasDisponibles();
      });
    } else {
      queueMicrotask(() => {
        setPatrullaSeleccionadaId('');
        setErrorMensaje(null);
        setEsConflicto(false);
        setEsForbidden(false);
      });
    }
  }, [isOpen, incidente, cargarPatrullasDisponibles]);

  // Cerrar con Escape
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !despachando) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, despachando, onClose]);

  const patrullaSeleccionada = useMemo(() => {
    return patrullas.find((p) => p.id === patrullaSeleccionadaId) || null;
  }, [patrullas, patrullaSeleccionadaId]);

  const handleDespachar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!incidente || !patrullaSeleccionadaId || despachando) return;

    setDespachando(true);
    setErrorMensaje(null);
    setEsConflicto(false);

    try {
      const res = await despacharPatrullaVerificadora(
        {
          incidenteId: incidente.id,
          patrullaId: patrullaSeleccionadaId,
          tipoMision: 'VERIFICACION',
          titulo: `Verificación: ${incidente.tipoAfectacion} - ${incidente.codigo}`,
          prioridad: (incidente.prioridad as 'BAJA' | 'MEDIA' | 'ALTA' | 'CRITICA') || 'MEDIA',
        },
        userId
      );

      if (res.esConflicto) {
        setEsConflicto(true);
        setErrorMensaje(
          'La patrulla seleccionada ya no se encuentra disponible. Por favor selecciona otra patrulla.'
        );
        showError(
          'La patrulla seleccionada ya no se encuentra disponible. Por favor selecciona otra patrulla.',
          'Conflicto de Disponibilidad'
        );
        // Refrescar lista de patrullas disponibles inmediatamente preservando el mensaje de conflicto
        await cargarPatrullasDisponibles(true);
        return;
      }

      if (res.esForbidden) {
        setEsForbidden(true);
        setErrorMensaje(
          res.mensaje || 'No cuenta con el permiso requerido (misiones:asignar) para despachar patrullas.'
        );
        showError(
          'No cuenta con el permiso requerido (misiones:asignar) para despachar patrullas.',
          'Acceso Denegado'
        );
        return;
      }

      if (res.exito && res.data) {
        showSuccess(
          `Misión ${res.data.mision.codigo} creada. Patrulla "${res.data.patrulla.nombre}" despachada al incidente ${incidente.codigo}.`,
          'Despacho Confirmado',
          {
            icon: 'patrulla',
            codeBadge: incidente.codigo,
            priorityBadge: incidente.prioridad,
            dedupKey: `despacho-patrulla:${res.data.mision.id}`,
            details: [
              { label: 'Patrulla', value: res.data.patrulla.nombre },
              { label: 'Misión', value: res.data.mision.codigo },
            ],
          }
        );
        onAsignacionExitosa(res.data);
        onClose();
      } else {
        setErrorMensaje(res.mensaje || 'Error al despachar la patrulla.');
        showError(res.mensaje || 'No se pudo completar el despacho.', 'Error de Despacho');
      }
    } catch {
      setErrorMensaje('Error inesperado de comunicación con el servidor.');
      showError('Error inesperado al conectar con el servidor.', 'Error de Conexión');
    } finally {
      setDespachando(false);
    }
  };

  if (!isOpen || !incidente) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Asignar Patrulla Verificadora"
      icon={<Car size={20} />}
      size="md"
      bodySurface="light"
      busy={despachando}
      closeButtonLabel="Cerrar ventana de asignación"
      titleId="asignar-patrulla-title"
      onSubmit={handleDespachar}
      footerActions={
        <ModalFooterActions>
          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={onClose}
            disabled={despachando}
          >
            Cancelar
          </Button>

          <Button
            type="submit"
            variant="primary"
            size="md"
            loading={despachando}
            icon={<Send size={15} aria-hidden="true" />}
            disabled={
              despachando ||
              cargandoPatrullas ||
              patrullas.length === 0 ||
              !patrullaSeleccionadaId ||
              esForbidden
            }
          >
            {despachando ? 'Despachando...' : 'Confirmar y Despachar'}
          </Button>
        </ModalFooterActions>
      }
    >
      {/* Ficha resumen del incidente */}
      <ModalSummaryBox
        title={`Incidente: ${incidente.codigo}`}
        badges={
          <Chip
            variant={obtenerVarianteChipPrioridad(incidente.prioridad)}
            size="sm"
          >
            Prioridad: {formatearPrioridad(incidente.prioridad)}
          </Chip>
        }
      >
        <ModalKeyValueGrid
          items={[
            {
              label: 'Tipo de Afectación',
              value: formatearTipologia(incidente.tipoAfectacion),
            },
            {
              label: 'Ubicación',
              value: incidente.direccion || 'Sin dirección especificada',
              title: incidente.direccion,
            },
          ]}
        />
      </ModalSummaryBox>

      {/* Mensajes de error / conflicto / permisos */}
      {esConflicto && (
        <ModalAlertBox
          variant="danger"
          icon={<AlertTriangle size={18} aria-hidden="true" />}
        >
          La patrulla seleccionada ya no se encuentra disponible. Por favor selecciona otra patrulla.
        </ModalAlertBox>
      )}

      {esForbidden && (
        <ModalAlertBox variant="danger">
          No cuenta con el permiso requerido (<code>misiones:asignar</code>) para despachar personal verificador.
        </ModalAlertBox>
      )}

      {!esConflicto && !esForbidden && errorMensaje && (
        <ModalAlertBox variant="danger">{errorMensaje}</ModalAlertBox>
      )}

      {/* Selector de patrulla disponible */}
      <div className={styles.formGroup}>
        <div className={styles.selectorHeader}>
          <label htmlFor="selector-patrulla-verificadora" className={styles.formLabel}>
            <Users size={16} aria-hidden="true" />
            <span>Patrulla Verificadora Disponible:</span>
          </label>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => cargarPatrullasDisponibles()}
            disabled={cargandoPatrullas || despachando}
            icon={<RefreshCw size={13} className={cargandoPatrullas ? 'animate-spin' : ''} />}
            title="Refrescar listado de patrullas disponibles"
          >
            Actualizar
          </Button>
        </div>

        {cargandoPatrullas ? (
          <div className={styles.loadingBanner}>
            Consultando patrullas en servicio disponible...
          </div>
        ) : patrullas.length === 0 ? (
          <ModalAlertBox variant="info">
            Actualmente no existen patrullas verificadoras en estado <strong>Disponible</strong>. Todas las unidades se encuentran asignadas o fuera de servicio.
          </ModalAlertBox>
        ) : (
          <Select
            id="selector-patrulla-verificadora"
            searchable
            searchPlaceholder="Buscar patrulla por nombre, cuadrante o líder..."
            value={patrullaSeleccionadaId}
            onChange={(e) => setPatrullaSeleccionadaId(e.target.value)}
            disabled={despachando}
            required
            options={patrullas.map((patrulla) => {
              const cuadranteNombre = patrulla.cuadrante?.nombre || 'Sin cuadrante';
              return {
                value: patrulla.id,
                label: patrulla.nombre,
                description: `${cuadranteNombre}${patrulla.lider ? ` (Líder: ${patrulla.lider.nombre})` : ''}`,
                searchText: [cuadranteNombre, patrulla.lider?.nombre].filter(Boolean).join(' '),
              };
            })}
          />
        )}
      </div>

      {/* Vista previa de datos de la patrulla seleccionada */}
      {patrullaSeleccionada && (
        <ModalSectionCard
          title="Detalles de la Dotación a Despachar"
          icon={<Car size={15} />}
          accent="teal"
        >
          <div className={styles.patrullaPreviewRow}>
            <MapPin size={14} color="var(--color-primary-teal)" aria-hidden="true" />
            <span>
              <strong>Cuadrante:</strong>{' '}
              {patrullaSeleccionada.cuadrante?.nombre || 'No informada'}
            </span>
          </div>
          <div className={styles.patrullaPreviewRow}>
            <User size={14} color="var(--color-primary-teal)" aria-hidden="true" />
            <span>
              <strong>Líder a cargo:</strong>{' '}
              {patrullaSeleccionada.lider?.nombre || 'No asignado'}
              {patrullaSeleccionada.lider?.telefono ? ` (${patrullaSeleccionada.lider.telefono})` : ''}
            </span>
          </div>
        </ModalSectionCard>
      )}
    </Modal>
  );
};
