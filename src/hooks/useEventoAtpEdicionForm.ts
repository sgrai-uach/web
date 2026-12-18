'use client';

import { useCallback, useMemo, useRef, useState } from 'react';
import { useCatalogos } from '@/hooks/useCatalogos';
import { DELEGACIONES_MUNICIPALES } from '@/hooks/usePuntosCriticos';
import { useToast } from '@/components/ui/Toast';
import {
  actualizarEventoAtp,
  EventoAtpServiceError,
} from '@/services/eventosAtpService';
import type { ApiFieldError } from '@/types/common';
import type {
  ActualizarEventoAtpInput,
  DelegacionEventoAtpOption,
  EstadoEventoAtpEditable,
  EventoAtpDetalle,
  EventoAtpDetalleCompleto,
} from '@/types/eventoAtp';
import {
  aISOConZonaHoraria,
  isoADatetimeLocal,
  validarDatosEventoAtpEditable,
  type EventoAtpEditableFormData,
  type EventoAtpEditableFormErrors,
} from '@/lib/validations/eventoAtp';

function construirFormData(
  evento: EventoAtpDetalleCompleto
): EventoAtpEditableFormData {
  return {
    nombre: evento.nombre,
    descripcion: evento.descripcion,
    tipoAmenaza: evento.tipoAmenaza,
    nivelAlerta: evento.nivelAlerta,
    fechaInicio: isoADatetimeLocal(evento.fechaInicio),
    fechaTermino: isoADatetimeLocal(evento.fechaTermino),
    delegacionIds: evento.delegaciones.map((delegacion) => delegacion.id),
  };
}

export interface UseEventoAtpEdicionFormOptions {
  evento: EventoAtpDetalleCompleto;
  onUpdated: (evento: EventoAtpDetalle) => void;
}

export function useEventoAtpEdicionForm({
  evento,
  onUpdated,
}: UseEventoAtpEdicionFormOptions) {
  const { showSuccess, showError } = useToast();
  const { catalogos, cargando: cargandoCatalogos } = useCatalogos();

  const submittingRef = useRef(false);

  const [formData, setFormData] = useState<EventoAtpEditableFormData>(() =>
    construirFormData(evento)
  );
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [estadoSeleccionado, setEstadoSeleccionado] =
    useState<EstadoEventoAtpEditable>('ACTIVO');
  const [modalCierreAbierto, setModalCierreAbierto] = useState(false);
  const [fechaTerminoReal, setFechaTerminoReal] = useState('');
  const [errorFechaTerminoReal, setErrorFechaTerminoReal] = useState<
    string | undefined
  >();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [serverFieldErrors, setServerFieldErrors] = useState<ApiFieldError[]>(
    []
  );
  const [bloqueado, setBloqueado] = useState(
    evento.estado === 'FINALIZADO' || evento.estado === 'CANCELADO'
  );

  const delegaciones = useMemo<DelegacionEventoAtpOption[]>(() => {
    if (catalogos?.delegaciones && catalogos.delegaciones.length > 0) {
      return catalogos.delegaciones;
    }
    return DELEGACIONES_MUNICIPALES;
  }, [catalogos?.delegaciones]);

  const clientErrors = useMemo<EventoAtpEditableFormErrors>(
    () => validarDatosEventoAtpEditable(formData),
    [formData]
  );

  const serverFieldErrorMap = useMemo<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    serverFieldErrors.forEach((error) => {
      if (error.campo && error.mensaje) {
        map[error.campo] = error.mensaje;
      }
    });
    return map;
  }, [serverFieldErrors]);

  const isValid = Object.keys(clientErrors).length === 0;
  const totalDelegaciones = delegaciones.length;
  const todasSeleccionadas =
    totalDelegaciones > 0 &&
    formData.delegacionIds.length === totalDelegaciones;

  const limpiarErroresServidor = useCallback(() => {
    setServerError(null);
    setServerFieldErrors([]);
  }, []);

  const handleFieldChange = useCallback(
    <K extends keyof EventoAtpEditableFormData>(
      field: K,
      value: EventoAtpEditableFormData[K]
    ) => {
      setFormData((prev) => ({ ...prev, [field]: value }));
      limpiarErroresServidor();
    },
    [limpiarErroresServidor]
  );

  const handleBlur = useCallback((field: string) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  }, []);

  const toggleDelegacion = useCallback(
    (delegacionId: string) => {
      setFormData((prev) => {
        const seleccionada = prev.delegacionIds.includes(delegacionId);
        return {
          ...prev,
          delegacionIds: seleccionada
            ? prev.delegacionIds.filter((id) => id !== delegacionId)
            : [...prev.delegacionIds, delegacionId],
        };
      });
      limpiarErroresServidor();
    },
    [limpiarErroresServidor]
  );

  const seleccionarTodasDelegaciones = useCallback(() => {
    setFormData((prev) => ({
      ...prev,
      delegacionIds: delegaciones.map((delegacion) => delegacion.id),
    }));
    limpiarErroresServidor();
  }, [delegaciones, limpiarErroresServidor]);

  const limpiarDelegaciones = useCallback(() => {
    setFormData((prev) => ({ ...prev, delegacionIds: [] }));
    limpiarErroresServidor();
  }, [limpiarErroresServidor]);

  const abrirModalCierre = useCallback(() => {
    setFechaTerminoReal(formData.fechaTermino);
    setErrorFechaTerminoReal(undefined);
    setServerError(null);
    setServerFieldErrors([]);
    setModalCierreAbierto(true);
    setEstadoSeleccionado('FINALIZADO');
  }, [formData.fechaTermino]);

  const cancelarCierre = useCallback(() => {
    setModalCierreAbierto(false);
    setEstadoSeleccionado('ACTIVO');
    setErrorFechaTerminoReal(undefined);
  }, []);

  const handleFechaTerminoRealChange = useCallback((valor: string) => {
    setFechaTerminoReal(valor);
    setErrorFechaTerminoReal(undefined);
  }, []);

  const handleEstadoChange = useCallback(
    (estado: EstadoEventoAtpEditable) => {
      if (estado === 'FINALIZADO') {
        abrirModalCierre();
        return;
      }

      setEstadoSeleccionado('ACTIVO');
      setModalCierreAbierto(false);
    },
    [abrirModalCierre]
  );

  const construirPayload = useCallback(
    (override?: { estado?: EstadoEventoAtpEditable; fechaTermino?: string }) => {
      const fechaTermino = override?.fechaTermino ?? formData.fechaTermino;
      const payload: ActualizarEventoAtpInput = {
        nombre: formData.nombre.trim(),
        descripcion: formData.descripcion.trim(),
        tipoAmenaza: formData.tipoAmenaza,
        nivelAlerta: formData.nivelAlerta,
        fechaInicio: aISOConZonaHoraria(formData.fechaInicio),
        fechaTermino: aISOConZonaHoraria(fechaTermino),
        delegacionIds: formData.delegacionIds,
      };

      if (override?.estado) {
        payload.estado = override.estado;
      }

      return payload;
    },
    [formData]
  );

  const ejecutarActualizacion = useCallback(
    async (payload: ActualizarEventoAtpInput) => {
      if (submittingRef.current) return;

      submittingRef.current = true;
      setIsSubmitting(true);
      limpiarErroresServidor();

      try {
        const actualizado = await actualizarEventoAtp(evento.id, payload);
        showSuccess(
          `Evento ATP ${actualizado.codigo} actualizado exitosamente.`,
          'Evento ATP actualizado'
        );
        setModalCierreAbierto(false);
        onUpdated(actualizado);
      } catch (err: unknown) {
        if (err instanceof EventoAtpServiceError) {
          const mensaje =
            err.message || 'No fue posible actualizar el Evento ATP.';
          setServerError(mensaje);
          setServerFieldErrors(
            err.apiError.errors || err.apiError.detalles || []
          );
          if (
            err.statusCode === 409 ||
            /no está ACTIVO|no admite|FINALIZADO|CANCELADO/i.test(mensaje)
          ) {
            setBloqueado(true);
          }
          showError(mensaje, 'Error al actualizar');
        } else if (err instanceof Error) {
          setServerError(err.message);
          showError(err.message, 'Error al actualizar');
        } else {
          const mensaje =
            'Ocurrió un error inesperado al actualizar el Evento ATP.';
          setServerError(mensaje);
          showError(mensaje, 'Error al actualizar');
        }
      } finally {
        submittingRef.current = false;
        setIsSubmitting(false);
      }
    },
    [evento.id, limpiarErroresServidor, onUpdated, showError, showSuccess]
  );

  const handleSubmit = useCallback(
    async (event?: React.FormEvent) => {
      if (event) event.preventDefault();
      if (bloqueado) return;

      setTouched({
        nombre: true,
        descripcion: true,
        tipoAmenaza: true,
        nivelAlerta: true,
        fechaInicio: true,
        fechaTermino: true,
      });

      if (!isValid) {
        showError(
          'Por favor corrija los campos marcados antes de guardar.',
          'Formulario Incompleto'
        );
        return;
      }

      if (estadoSeleccionado === 'FINALIZADO') {
        abrirModalCierre();
        return;
      }

      await ejecutarActualizacion(construirPayload());
    },
    [
      abrirModalCierre,
      bloqueado,
      construirPayload,
      ejecutarActualizacion,
      isValid,
      showError,
      estadoSeleccionado,
    ]
  );

  const handleConfirmarCierre = useCallback(async () => {
    if (!fechaTerminoReal.trim()) {
      setErrorFechaTerminoReal(
        'Debe ingresar la fecha y hora real de término.'
      );
      return;
    }

    setTouched({
      nombre: true,
      descripcion: true,
      tipoAmenaza: true,
      nivelAlerta: true,
      fechaInicio: true,
      fechaTermino: true,
    });

    const erroresCierre = validarDatosEventoAtpEditable({
      ...formData,
      fechaTermino: fechaTerminoReal,
    });

    if (erroresCierre.fechaTermino) {
      setErrorFechaTerminoReal(erroresCierre.fechaTermino);
      return;
    }

    const erroresRestantes = Object.keys(erroresCierre).filter(
      (campo) => campo !== 'fechaTermino'
    );
    if (erroresRestantes.length > 0) {
      const mensaje =
        'Corrija los datos del formulario antes de finalizar el evento.';
      setErrorFechaTerminoReal(mensaje);
      showError(mensaje, 'Formulario Incompleto');
      return;
    }

    setErrorFechaTerminoReal(undefined);
    await ejecutarActualizacion(
      construirPayload({
        estado: 'FINALIZADO',
        fechaTermino: fechaTerminoReal,
      })
    );
  }, [
    construirPayload,
    ejecutarActualizacion,
    fechaTerminoReal,
    formData,
    showError,
  ]);

  return {
    formData,
    touched,
    clientErrors,
    serverFieldErrorMap,
    serverFieldErrors,
    serverError,
    isValid,
    isSubmitting,
    bloqueado,
    estadoSeleccionado,
    modalCierreAbierto,
    fechaTerminoReal,
    errorFechaTerminoReal,
    delegaciones,
    cargandoCatalogos,
    todasSeleccionadas,
    handleFieldChange,
    handleBlur,
    toggleDelegacion,
    seleccionarTodasDelegaciones,
    limpiarDelegaciones,
    handleEstadoChange,
    handleFechaTerminoRealChange,
    handleSubmit,
    handleConfirmarCierre,
    cancelarCierre,
  };
}
