import type {
  NivelAlertaEventoAtp,
  TipoAmenazaEventoAtp,
} from '@/types/eventoAtp';

/**
 * Datos editables de un Evento ATP en el formulario web (H64).
 */
export interface EventoAtpEditableFormData {
  nombre: string;
  descripcion: string;
  tipoAmenaza: TipoAmenazaEventoAtp;
  nivelAlerta: NivelAlertaEventoAtp;
  fechaInicio: string;
  fechaTermino: string;
  delegacionIds: string[];
}

export interface EventoAtpEditableFormErrors {
  nombre?: string;
  descripcion?: string;
  tipoAmenaza?: string;
  nivelAlerta?: string;
  fechaInicio?: string;
  fechaTermino?: string;
  delegacionIds?: string;
  general?: string;
}

/**
 * Formato de fecha/hora local emitido por `<input type="datetime-local">`.
 */
const REGEX_FECHA_HORA_LOCAL = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/;

/**
 * Valida una fecha/hora local de formulario, rechazando textos arbitrarios,
 * fechas sin hora y fechas inexistentes que V8 podría normalizar en silencio.
 */
export function esFechaHoraLocalEventoAtpValida(valor: string): boolean {
  const coincidencia = REGEX_FECHA_HORA_LOCAL.exec(valor.trim());

  if (!coincidencia) return false;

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
 * Normaliza una fecha/hora local a ISO-8601 con zona horaria (instante UTC).
 */
export function aISOConZonaHoraria(valor: string): string {
  return new Date(valor).toISOString();
}

/**
 * Convierte un instante ISO-8601 a valor compatible con `datetime-local`.
 */
export function isoADatetimeLocal(valor?: string | null): string {
  if (!valor) return '';

  const fecha = new Date(valor);
  if (Number.isNaN(fecha.getTime())) return '';

  const pad = (numero: number) => String(numero).padStart(2, '0');

  return `${fecha.getFullYear()}-${pad(fecha.getMonth() + 1)}-${pad(
    fecha.getDate()
  )}T${pad(fecha.getHours())}:${pad(fecha.getMinutes())}`;
}

export function validarDatosEventoAtpEditable(
  datos: EventoAtpEditableFormData
): EventoAtpEditableFormErrors {
  const errores: EventoAtpEditableFormErrors = {};

  const nombre = datos.nombre.trim();
  if (!nombre || nombre.length < 3) {
    errores.nombre =
      'El nombre del evento es obligatorio y debe contener al menos 3 caracteres.';
  } else if (nombre.length > 150) {
    errores.nombre = 'El nombre del evento no puede superar los 150 caracteres.';
  }

  const descripcion = datos.descripcion.trim();
  if (!descripcion || descripcion.length < 10) {
    errores.descripcion =
      'La descripción es obligatoria y debe contener al menos 10 caracteres.';
  } else if (descripcion.length > 2000) {
    errores.descripcion = 'La descripción no puede superar los 2000 caracteres.';
  }

  if (!datos.tipoAmenaza) {
    errores.tipoAmenaza = 'Debe seleccionar un tipo de amenaza.';
  }

  if (!datos.nivelAlerta) {
    errores.nivelAlerta = 'Debe seleccionar un nivel de alerta.';
  }

  if (!esFechaHoraLocalEventoAtpValida(datos.fechaInicio)) {
    errores.fechaInicio = 'Debe indicar una fecha y hora de inicio válida.';
  }

  if (!esFechaHoraLocalEventoAtpValida(datos.fechaTermino)) {
    errores.fechaTermino = 'Debe indicar una fecha y hora de término válida.';
  } else if (
    esFechaHoraLocalEventoAtpValida(datos.fechaInicio) &&
    esFechaHoraLocalEventoAtpValida(datos.fechaTermino) &&
    Date.parse(datos.fechaTermino) < Date.parse(datos.fechaInicio)
  ) {
    errores.fechaTermino =
      'La fecha y hora de término debe ser mayor o igual a la fecha y hora de inicio.';
  }

  const delegacionesUnicas = new Set(datos.delegacionIds);
  if (delegacionesUnicas.size !== datos.delegacionIds.length) {
    errores.delegacionIds =
      'No se puede repetir una misma delegación en el evento.';
  }

  return errores;
}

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
  delegacionIds: 'Delegaciones afectadas',
  delegacion_ids: 'Delegaciones afectadas',
  estado: 'Estado del evento',
};

/**
 * Traduce el identificador técnico de un campo ATP a una etiqueta legible.
 */
export function traducirCampoEventoAtp(campo?: string): string {
  if (!campo) return '';
  return (
    ETIQUETAS_CAMPOS_ATP[campo] ||
    ETIQUETAS_CAMPOS_ATP[campo.toLowerCase()] ||
    campo
  );
}
