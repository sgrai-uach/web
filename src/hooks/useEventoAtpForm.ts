'use client';

import { useCallback, useMemo, useRef, useState } from 'react';
import { useCatalogos } from '@/hooks/useCatalogos';
import { CUADRANTES_MUNICIPALES } from '@/hooks/usePuntosCriticos';
import { useToast } from '@/components/ui/Toast';
import {
  crearEventoAtp,
  EventoAtpServiceError,
} from '@/services/eventosAtpService';
import type { ApiFieldError } from '@/types/common';
import type {
  CrearEventoAtpInput,
  CuadranteEventoAtpOption,
  EventoAtpDetalle,
  NivelAlertaEventoAtp,
  TipoAmenazaEventoAtp,
} from '@/types/eventoAtp';

export interface EventoAtpFormData {
  codigo: string;
  nombre: string;
  descripcion: string;
  tipoAmenaza: TipoAmenazaEventoAtp;
  nivelAlerta: NivelAlertaEventoAtp;
  fechaInicio: string;
  fechaTermino: string;
  cuadranteIds: string[];
}

export interface EventoAtpFormErrors {
  codigo?: string;
  nombre?: string;
  descripcion?: string;
  tipoAmenaza?: string;
  nivelAlerta?: string;
  fechaInicio?: string;
  fechaTermino?: string;
  cuadranteIds?: string;
  general?: string;
}

const INITIAL_FORM_DATA: EventoAtpFormData = {
  codigo: '',
  nombre: '',
  descripcion: '',
  tipoAmenaza: 'METEOROLOGICA',
  nivelAlerta: 'VERDE',
  fechaInicio: '',
  fechaTermino: '',
  cuadranteIds: [],
};

/**
 * Etiquetas legibles de los campos para los mensajes de validación del servidor.
 * Se mantienen locales al módulo ATP para no alterar el diccionario global.
 */
const ETIQUETAS_CAMPOS_ATP: Record<string, string> = {
  codigo: 'Código identificador',
  nombre: 'Nombre del evento',
  descripcion: 'Descripción del evento',
  tipoAmenaza: 'Tipo de amenaza',
  tipo_amenaza: 'Tipo de amenaza',
  nivelAlerta: 'Nivel de alerta',
  nivel_alerta: 'Nivel de alerta',
  fechaInicio: 'Fecha y hora de inicio',
  fecha_inicio: 'Fecha y hora de inicio',
  fechaTermino: 'Fecha y hora de término',
  fecha_termino: 'Fecha y hora de término',
  cuadranteIds: 'Cuadrantes afectadas',
  cuadrante_ids: 'Cuadrantes afectadas',
};

/**
 * Formato de fecha/hora local emitido por `<input type="datetime-local">`.
 * Se exige una fecha y hora completas con fecha calendario real.
 */
const REGEX_FECHA_HORA_LOCAL = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/;

/**
 * Valida una fecha/hora local de formulario (formato `datetime-local`),
 * rechazando textos arbitrarios, fechas sin hora y fechas inexistentes
 * (por ejemplo `2026-02-30`), que en V8 sufren rollover silencioso.
 */
function esFechaValida(valor: string): boolean {
  const coincidencia = REGEX_FECHA_HORA_LOCAL.exec(valor.trim());

  if (!coincidencia) {
    return false;
  }

  const [, anio, mes, dia, hora, minuto] = coincidencia;

  const fecha = new Date(
    Number(anio),
    Number(mes) - 1,
    Number(dia),
    Number(hora),
    Number(minuto),
    0,
    0
  );

  return (
    fecha.getFullYear() === Number(anio) &&
    fecha.getMonth() === Number(mes) - 1 &&
    fecha.getDate() === Number(dia) &&
    fecha.getHours() === Number(hora) &&
    fecha.getMinutes() === Number(minuto)
  );
}

/**
 * Normaliza una fecha/hora local de formulario a ISO-8601 con zona horaria
 * (instante UTC), evitando el desfase horario al persistir en el backend.
 */
function aISOConZonaHoraria(valor: string): string {
  return new Date(valor).toISOString();
}

export function useEventoAtpForm() {
  const { showSuccess, showError } = useToast();

  const { catalogos, cargando: cargandoCatalogos } = useCatalogos();

  /**
   * Guarda síncrona de envío: impide el doble submit (doble Enter o dos
   * pulsaciones rápidas) antes de que React aplique `disabled={isSubmitting}`.
   */
  const submittingRef = useRef(false);

  const [formData, setFormData] =
    useState<EventoAtpFormData>(INITIAL_FORM_DATA);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [serverFieldErrors, setServerFieldErrors] = useState<ApiFieldError[]>(
    []
  );
  const [createdEvento, setCreatedEvento] = useState<EventoAtpDetalle | null>(
    null
  );

  const cuadrantes = useMemo<CuadranteEventoAtpOption[]>(() => {
    if (catalogos?.cuadrantes && catalogos.cuadrantes.length > 0) {
      return catalogos.cuadrantes;
    }
    return CUADRANTES_MUNICIPALES;
  }, [catalogos?.cuadrantes]);

  const clientErrors = useMemo<EventoAtpFormErrors>(() => {
    const errs: EventoAtpFormErrors = {};

    const codigo = formData.codigo.trim();
    if (codigo) {
      if (codigo.length < 3) {
        errs.codigo = 'El código debe tener al menos 3 caracteres.';
      } else if (codigo.length > 30) {
        errs.codigo = 'El código no puede superar los 30 caracteres.';
      } else if (!/^[A-Za-z0-9-]+$/.test(codigo)) {
        errs.codigo =
          'El código solo puede contener letras, números y guiones.';
      }
    }

    const nombre = formData.nombre.trim();
    if (!nombre || nombre.length < 3) {
      errs.nombre =
        'El nombre del evento es obligatorio y debe contener al menos 3 caracteres.';
    } else if (nombre.length > 150) {
      errs.nombre = 'El nombre del evento no puede superar los 150 caracteres.';
    }

    const descripcion = formData.descripcion.trim();
    if (!descripcion || descripcion.length < 10) {
      errs.descripcion =
        'La descripción es obligatoria y debe contener al menos 10 caracteres.';
    } else if (descripcion.length > 2000) {
      errs.descripcion = 'La descripción no puede superar los 2000 caracteres.';
    }

    if (!formData.tipoAmenaza) {
      errs.tipoAmenaza = 'Debe seleccionar un tipo de amenaza.';
    }

    if (!formData.nivelAlerta) {
      errs.nivelAlerta = 'Debe seleccionar un nivel de alerta.';
    }

    if (!esFechaValida(formData.fechaInicio)) {
      errs.fechaInicio = 'Debe indicar una fecha y hora de inicio válida.';
    }

    if (!esFechaValida(formData.fechaTermino)) {
      errs.fechaTermino = 'Debe indicar una fecha y hora de término válida.';
    } else if (
      esFechaValida(formData.fechaInicio) &&
      esFechaValida(formData.fechaTermino) &&
      Date.parse(formData.fechaTermino) < Date.parse(formData.fechaInicio)
    ) {
      errs.fechaTermino =
        'La fecha y hora de término debe ser mayor o igual a la fecha y hora de inicio.';
    }

    return errs;
  }, [formData]);

  const serverFieldErrorMap = useMemo<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    serverFieldErrors.forEach((err) => {
      if (err.campo && err.mensaje) {
        map[err.campo] = err.mensaje;
      }
    });
    return map;
  }, [serverFieldErrors]);

  const isValid = Object.keys(clientErrors).length === 0;
  const totalCuadrantes = cuadrantes.length;
  const todasSeleccionadas =
    totalCuadrantes > 0 &&
    formData.cuadranteIds.length === totalCuadrantes;

  const handleFieldChange = useCallback(
    <K extends keyof EventoAtpFormData>(
      field: K,
      value: EventoAtpFormData[K]
    ) => {
      setFormData((prev) => ({ ...prev, [field]: value }));
      setServerError(null);
      setServerFieldErrors([]);
    },
    []
  );

  const handleBlur = useCallback((field: string) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  }, []);

  const toggleCuadrante = useCallback((cuadranteId: string) => {
    setFormData((prev) => {
      const seleccionada = prev.cuadranteIds.includes(cuadranteId);
      return {
        ...prev,
        cuadranteIds: seleccionada
          ? prev.cuadranteIds.filter((id) => id !== cuadranteId)
          : [...prev.cuadranteIds, cuadranteId],
      };
    });
    setServerError(null);
    setServerFieldErrors([]);
  }, []);

  const seleccionarTodasCuadrantes = useCallback(() => {
    setFormData((prev) => ({
      ...prev,
      cuadranteIds: cuadrantes.map((cuadrante) => cuadrante.id),
    }));
    setServerError(null);
    setServerFieldErrors([]);
  }, [cuadrantes]);

  const limpiarCuadrantes = useCallback(() => {
    setFormData((prev) => ({ ...prev, cuadranteIds: [] }));
    setServerError(null);
    setServerFieldErrors([]);
  }, []);

  const handleReset = useCallback(() => {
    setFormData(INITIAL_FORM_DATA);
    setTouched({});
    setServerError(null);
    setServerFieldErrors([]);
    setCreatedEvento(null);
  }, []);

  const handleSubmit = useCallback(
    async (event?: React.FormEvent) => {
      if (event) event.preventDefault();

      // Guarda síncrona: descarta envíos concurrentes mientras hay una
      // petición en vuelo (doble Enter o doble pulsación rápida).
      if (submittingRef.current) {
        return;
      }

      setTouched({
        codigo: true,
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

      submittingRef.current = true;
      setIsSubmitting(true);
      setServerError(null);
      setServerFieldErrors([]);

      try {
        const codigo = formData.codigo.trim();
        const payload: CrearEventoAtpInput = {
          codigo: codigo ? codigo.toUpperCase() : undefined,
          nombre: formData.nombre.trim(),
          descripcion: formData.descripcion.trim(),
          tipoAmenaza: formData.tipoAmenaza,
          nivelAlerta: formData.nivelAlerta,
          fechaInicio: aISOConZonaHoraria(formData.fechaInicio),
          fechaTermino: aISOConZonaHoraria(formData.fechaTermino),
          cuadranteIds: formData.cuadranteIds,
        };

        const nuevoEvento = await crearEventoAtp(payload);

        setCreatedEvento(nuevoEvento);
        showSuccess(
          `Evento ATP ${nuevoEvento.codigo} registrado exitosamente.`,
          'Registro Exitoso'
        );
      } catch (err: unknown) {
        if (err instanceof EventoAtpServiceError) {
          const mensaje =
            err.message || 'Datos de creación del Evento ATP inválidos.';
          setServerError(mensaje);
          setServerFieldErrors(err.apiError.errors || err.apiError.detalles || []);
          showError(mensaje, 'Error al guardar');
        } else {
          const mensaje =
            (err as Error)?.message ||
            'Ocurrió un error inesperado al registrar el Evento ATP.';
          setServerError(mensaje);
          setServerFieldErrors([]);
          showError(mensaje, 'Error al guardar');
        }
      } finally {
        submittingRef.current = false;
        setIsSubmitting(false);
      }
    },
    [isValid, formData, showError, showSuccess]
  );

  return {
    formData,
    touched,
    clientErrors,
    serverFieldErrors,
    serverFieldErrorMap,
    isValid,
    isSubmitting,
    serverError,
    createdEvento,
    cuadrantes,
    cargandoCatalogos,
    todasSeleccionadas,
    handleFieldChange,
    handleBlur,
    toggleCuadrante,
    seleccionarTodasCuadrantes,
    limpiarCuadrantes,
    handleReset,
    handleSubmit,
  };
}

/**
 * Traduce el identificador técnico de un campo del módulo ATP a una etiqueta legible.
 */
export function traducirCampoEventoAtp(campo?: string): string {
  if (!campo) return '';
  return ETIQUETAS_CAMPOS_ATP[campo] || ETIQUETAS_CAMPOS_ATP[campo.toLowerCase()] || campo;
}
