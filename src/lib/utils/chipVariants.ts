import type { ChipVariant } from '@/components/ui/Chip';

/**
 * Mapeo semántico canónico para que un mismo estado o prioridad tenga
 * exactamente el mismo color de chip en sgrai-web y sgrai-pwa.
 */
export function obtenerVarianteChipEstadoIncidente(estado?: string | null): ChipVariant {
  const norm = (estado || '').trim().toUpperCase();
  switch (norm) {
    case 'REPORTADO':
      return 'neutral';
    case 'DERIVADO_CUADRANTE':
    case 'VERIFICANDO':
      return 'info';
    case 'EN_ATENCION':
      return 'warning';
    case 'RESUELTO':
      return 'success';
    case 'NO_ABORDABLE':
      return 'danger';
    default:
      return 'neutral';
  }
}

export function obtenerVarianteChipEstadoAsistenciaSocial(
  estado?: string | null
): ChipVariant {
  const norm = (estado || '').trim().toUpperCase();
  switch (norm) {
    case 'PENDIENTE':
      return 'neutral';
    case 'ASIGNADO':
      return 'teal';
    case 'EN_EVALUACION_FIBE':
      return 'info';
    case 'FINALIZADO':
      return 'success';
    case 'DESCARTADO':
      return 'danger';
    default:
      return 'neutral';
  }
}

export function obtenerVarianteChipEstadoMision(estado?: string | null): ChipVariant {
  const norm = (estado || '').trim().toUpperCase();
  switch (norm) {
    case 'DESPACHADA':
    case 'ASIGNADA':
      return 'teal';
    case 'EN_CURSO':
    case 'EN_RUTA':
    case 'EN_TERRENO':
    case 'EN_PROCESO':
      return 'warning';
    case 'COMPLETADA':
    case 'FINALIZADA':
    case 'CERRADA':
      return 'success';
    case 'RECHAZADA':
    case 'CANCELADA':
      return 'danger';
    case 'PLANIFICADA':
    default:
      return 'neutral';
  }
}

export function obtenerVarianteChipPrioridad(prioridad?: string | null): ChipVariant {
  const norm = (prioridad || '').trim().toUpperCase();
  switch (norm) {
    case 'BAJA':
      return 'success';
    case 'MEDIA':
      return 'info';
    case 'ALTA':
      return 'warning';
    case 'CRITICA':
    case 'CRÍTICA':
      return 'danger';
    default:
      return 'neutral';
  }
}

export function obtenerVarianteChipDictamen(dictamen?: string | null): ChipVariant {
  const norm = (dictamen || '').trim().toUpperCase();
  switch (norm) {
    case 'REQUIERE_CUADRILLA':
      return 'teal';
    case 'NO_ABORDABLE':
      return 'danger';
    default:
      return 'neutral';
  }
}

export function obtenerVarianteChipEstadoTerreno(estadoTerreno?: string | null): ChipVariant {
  const norm = (estadoTerreno || '').trim().toUpperCase();
  switch (norm) {
    case 'CONTROLADO':
    case 'ESTABLE':
    case 'FINALIZADO':
      return 'success';
    case 'REQUIERE_SEGUIMIENTO':
      return 'warning';
    case 'CRITICO':
    case 'INACCESIBLE':
      return 'danger';
    default:
      return 'neutral';
  }
}

export function obtenerVarianteChipEstadoPrevencion(estado?: string | null): ChipVariant {
  const norm = (estado || '').trim().toUpperCase();
  switch (norm) {
    case 'PLANIFICADA':
      return 'neutral';
    case 'EN_CURSO':
    case 'EN_EJECUCION':
      return 'warning';
    case 'COMPLETADA':
      return 'success';
    case 'CANCELADA':
      return 'danger';
    default:
      return 'neutral';
  }
}

export function obtenerVarianteChipEstadoSocial(estado?: string | null): ChipVariant {
  const norm = (estado || '').trim().toUpperCase();
  switch (norm) {
    case 'PENDIENTE':
      return 'warning';
    case 'ASIGNADO':
      return 'teal';
    case 'EN_EVALUACION_FIBE':
      return 'info';
    case 'FINALIZADO':
      return 'success';
    case 'DESCARTADO':
      return 'danger';
    default:
      return 'neutral';
  }
}

export function obtenerVarianteChipEstadoCuadrilla(estado?: string | null): ChipVariant {
  const norm = (estado || '').trim().toUpperCase();
  switch (norm) {
    case 'DISPONIBLE':
      return 'success';
    case 'EN_MISION':
      return 'warning';
    case 'NO_DISPONIBLE':
    default:
      return 'neutral';
  }
}

export function obtenerVarianteChipEstadoPatrulla(estado?: string | null): ChipVariant {
  const norm = (estado || '').trim().toUpperCase();
  switch (norm) {
    case 'DISPONIBLE':
      return 'success';
    case 'EN_VERIFICACION':
    case 'EN_MISION':
      return 'warning';
    case 'EN_PREVENCION':
      return 'teal';
    case 'EN_RECUPERACION':
      return 'info';
    case 'NO_DISPONIBLE':
    default:
      return 'danger';
  }
}

export function obtenerVarianteChipEstadoRecurso(estado?: string | null): ChipVariant {
  const norm = (estado || '').trim().toUpperCase();
  switch (norm) {
    case 'DISPONIBLE':
      return 'success';
    case 'ASIGNADO':
      return 'info';
    case 'EN_MANTENCION':
    case 'MANTENCION':
    case 'BAJO_STOCK':
      return 'warning';
    case 'NO_DISPONIBLE':
    case 'BAJA':
    default:
      return 'danger';
  }
}

export function obtenerVarianteChipCompromisoVivienda(compromiso?: string | null): ChipVariant {
  const norm = (compromiso || '').trim().toUpperCase();
  switch (norm) {
    case 'SIN_DANO':
    case 'NO_AFECTADA':
      return 'success';
    case 'LEVE':
    case 'DANO_MENOR':
      return 'info';
    case 'MODERADO':
    case 'DANO_MODERADO':
      return 'warning';
    case 'GRAVE_INHABITABLE':
    case 'DANO_MAYOR':
    case 'DESTRUIDA':
      return 'danger';
    default:
      return 'neutral';
  }
}
