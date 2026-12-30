import { describe, it, expect } from 'vitest';
import {
  obtenerVarianteChipEstadoIncidente,
  obtenerVarianteChipEstadoMision,
  obtenerVarianteChipPrioridad,
  obtenerVarianteChipEstadoPrevencion,
  obtenerVarianteChipEstadoAsistenciaSocial,
} from '../chipVariants';

describe('chipVariants utility', () => {
  describe('obtenerVarianteChipEstadoIncidente', () => {
    it('mapea correctamente los estados de incidente', () => {
      expect(obtenerVarianteChipEstadoIncidente('REPORTADO')).toBe('neutral');
      expect(obtenerVarianteChipEstadoIncidente('VERIFICANDO')).toBe('info');
      expect(obtenerVarianteChipEstadoIncidente('EN_ATENCION')).toBe('warning');
      expect(obtenerVarianteChipEstadoIncidente('RESUELTO')).toBe('success');
      expect(obtenerVarianteChipEstadoIncidente('NO_ABORDABLE')).toBe('danger');
      expect(obtenerVarianteChipEstadoIncidente(null)).toBe('neutral');
    });
  });

  describe('obtenerVarianteChipEstadoMision', () => {
    it('mapea correctamente los estados de misión', () => {
      expect(obtenerVarianteChipEstadoMision('DESPACHADA')).toBe('teal');
      expect(obtenerVarianteChipEstadoMision('ASIGNADA')).toBe('teal');
      expect(obtenerVarianteChipEstadoMision('EN_CURSO')).toBe('warning');
      expect(obtenerVarianteChipEstadoMision('COMPLETADA')).toBe('success');
      expect(obtenerVarianteChipEstadoMision('RECHAZADA')).toBe('danger');
      expect(obtenerVarianteChipEstadoMision('PLANIFICADA')).toBe('neutral');
    });
  });

  describe('obtenerVarianteChipPrioridad', () => {
    it('mapea correctamente las prioridades', () => {
      expect(obtenerVarianteChipPrioridad('BAJA')).toBe('success');
      expect(obtenerVarianteChipPrioridad('MEDIA')).toBe('info');
      expect(obtenerVarianteChipPrioridad('ALTA')).toBe('warning');
      expect(obtenerVarianteChipPrioridad('CRITICA')).toBe('danger');
      expect(obtenerVarianteChipPrioridad('CRÍTICA')).toBe('danger');
    });
  });

  describe('HU-72 obtenerVarianteChipEstadoAsistenciaSocial', () => {
    it('mapea los estados del caso social a variantes semánticas', () => {
      expect(obtenerVarianteChipEstadoAsistenciaSocial('PENDIENTE')).toBe('neutral');
      expect(obtenerVarianteChipEstadoAsistenciaSocial('ASIGNADO')).toBe('teal');
      expect(obtenerVarianteChipEstadoAsistenciaSocial('EN_EVALUACION_FIBE')).toBe('info');
      expect(obtenerVarianteChipEstadoAsistenciaSocial('FINALIZADO')).toBe('success');
      expect(obtenerVarianteChipEstadoAsistenciaSocial('DESCARTADO')).toBe('danger');
      expect(obtenerVarianteChipEstadoAsistenciaSocial(null)).toBe('neutral');
    });
  });

  describe('obtenerVarianteChipEstadoPrevencion (HU-76)', () => {
    it('mapea correctamente los estados operativos de prevención', () => {
      expect(obtenerVarianteChipEstadoPrevencion('PLANIFICADA')).toBe('neutral');
      expect(obtenerVarianteChipEstadoPrevencion('EN_CURSO')).toBe('warning');
      expect(obtenerVarianteChipEstadoPrevencion('EN_EJECUCION')).toBe('warning');
      expect(obtenerVarianteChipEstadoPrevencion('COMPLETADA')).toBe('success');
      expect(obtenerVarianteChipEstadoPrevencion('CANCELADA')).toBe('danger');
      expect(obtenerVarianteChipEstadoPrevencion(null)).toBe('neutral');
      expect(obtenerVarianteChipEstadoPrevencion(undefined)).toBe('neutral');
    });
  });
});
